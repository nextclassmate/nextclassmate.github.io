// NextClassmate: schickt Push-Nachrichten vom Admin-Board aufs Handy.
// Aufgerufen wird sie alle 5 Minuten von der Datenbank (supabase/admin-board.sql) und beim Einschalten im Board.
// „Verify JWT“ muss für diese Funktion aus sein. Das ist in Ordnung: Ein Aufruf von außen kann nichts auslösen
// oder lesen, denn ob es etwas zu melden gibt, wer es bekommt und was drinsteht, entscheidet allein die Datenbank.
// Secrets musst du keine anlegen.
import webpush from 'npm:web-push@3.6.7';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const CORS = { 'Access-Control-Allow-Origin': 'https://nextclassmate.github.io', 'Access-Control-Allow-Headers': 'apikey, content-type', 'Access-Control-Allow-Methods': 'POST' };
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
    const oeffentlich = await db('_admin_push_schluessel', { neu_oeffentlich: neu.publicKey, neu_privat: neu.privateKey });
    const post = await db('_admin_push_holen');
    if (post) {
      webpush.setVapidDetails('https://nextclassmate.github.io', post.oeffentlich, post.privat);
      await Promise.all(post.sendungen.map(async (s: any) => {
        try {
          const a = webpush.generateRequestDetails(s.abo, JSON.stringify({ titel: s.titel, text: s.text, ziel: s.ziel }), { TTL: 43200 });
          const r = await fetch(a.endpoint, { method: 'POST', headers: a.headers as Record<string, string>, body: a.body as BodyInit });
          if (r.status === 404 || r.status === 410) await db('_admin_push_weg', { adresse: s.abo.endpoint }); // Gerät hat Push ausgeschaltet
          else if (!r.ok) console.error('Push abgelehnt', r.status, await r.text());
        } catch (e) { console.error('Push fehlgeschlagen', e); }
      }));
    }
    return antwort({ oeffentlich });
  } catch (e) {
    console.error(e);
    return antwort({ fehler: 'Server' }, 500);
  }
});
