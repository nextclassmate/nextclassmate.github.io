// NextClassmate: erinnert an den Lernplan. Schickt leere Push-Nachrichten, den Text setzt das Gerät selbst ein (sw.js).
// Aufgerufen wird sie jede volle Stunde von der Datenbank (supabase/lernplan-push.sql) und beim Einschalten in der App.
// „Verify JWT“ muss für diese Funktion aus sein. Das ist in Ordnung: Ein Aufruf von außen bekommt nur den öffentlichen Schlüssel.
// Wer wann erinnert wird, entscheidet allein die Datenbank, und jede Erinnerung geht nur einmal raus. Secrets musst du keine anlegen.
import webpush from 'npm:web-push@3.6.7';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'apikey, content-type, authorization', 'Access-Control-Allow-Methods': 'POST' };
const antwort = (daten: unknown, status = 200) => new Response(JSON.stringify(daten), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

async function db(name: string, werte: Record<string, unknown> = {}) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${name}`, {
    method: 'POST', body: JSON.stringify(werte),
    // Alte Schlüssel (eyJ…) sind Ausweise und müssen zusätzlich als Bearer mit
    headers: { apikey: KEY, 'Content-Type': 'application/json', ...(KEY.startsWith('eyJ') && { Authorization: `Bearer ${KEY}` }) },
  });
  if (!r.ok) throw new Error(`${name}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return antwort({ fehler: 'nur POST' }, 405);
  try {
    // Beim allerersten Aufruf entsteht das Schlüsselpaar. Der private Teil verlässt den Server nie.
    const neu = webpush.generateVAPIDKeys();
    const s = await db('_lernplan_push_schluessel', { neu_oeffentlich: neu.publicKey, neu_privat: neu.privateKey });
    webpush.setVapidDetails('https://nextclassmate.github.io', s.oeffentlich, s.privat);
    for (let runde = 0; runde < 40; runde++) {
      const adressen: string[] = await db('_lernplan_push_holen');
      if (!adressen.length) break;
      const weg: string[] = [];
      await Promise.all(adressen.map(async (endpoint) => {
        try {
          const a = webpush.generateRequestDetails({ endpoint } as any, null, { TTL: 7200, topic: 'lernplan' });
          const r = await fetch(a.endpoint, { method: 'POST', headers: a.headers as Record<string, string> });
          if (r.status === 404 || r.status === 410) weg.push(endpoint); // Gerät hat Push ausgeschaltet
          else if (!r.ok) console.error('Push abgelehnt', r.status, new URL(endpoint).host);
        } catch (e) { console.error('Push fehlgeschlagen', (e as Error).message); }
      }));
      if (weg.length) await db('_lernplan_push_weg', { adressen: weg });
    }
    return antwort({ oeffentlich: s.oeffentlich });
  } catch (e) {
    console.error(e);
    return antwort({ fehler: 'Server' }, 500);
  }
});
