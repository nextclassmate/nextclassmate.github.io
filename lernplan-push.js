/* NextClassmate – Lernplan: Erinnerungen. Zwei Wege:
   Kalender: eine Datei mit einem Termin je Lerntag, entsteht auf dem Gerät, geht für alle.
   Push (ab 16, Schalter MIT_LERNPUSH in config.js): nachmittags, und abends noch einmal, wenn etwas offen ist. Der Server kennt nur die Adresse,
   die der Browser dafür vergibt, die zwei Uhrzeiten und die Tage, an denen noch etwas offen ist. Fach und Themen bleiben hier, sw.js setzt den Text ein.
   Server: supabase/lernplan-push.sql und supabase/functions/lernplan-push. Auf iPad und iPhone geht Push nur vom Home-Bildschirm aus. */
'use strict';

const LPE_KEY = 'schulplaner.lernpush', LPE_ZEITEN = [[14, 15, 16, 17], [18, 19]];
let lpE = (() => { try { return JSON.parse(localStorage.getItem(LPE_KEY)); } catch (e) { return null; } })(); // { geheim, uhr1, uhr2, stand } oder null = aus
const lpeMerken = () => { if (lpE) localStorage.setItem(LPE_KEY, JSON.stringify(lpE)); else localStorage.removeItem(LPE_KEY); };
const lpeDarf = () => MIT_LERNPUSH && ACCOUNTS_READY && localStorage.getItem('schulplaner.age') === 'ok';
const lpeKann = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const lpErinnernAn = () => Boolean(lpE && lpeDarf() && lpeKann() && Notification.permission === 'granted');

/* ---------- Server ---------- */
const lpeBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function lpeAbo(neu = false) {
  const reg = await navigator.serviceWorker.ready; let abo = await reg.pushManager.getSubscription();
  if (abo && neu) { await abo.unsubscribe(); abo = null; }
  return abo || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: lpeBytes((await sb('/functions/v1/lernplan-push', { method: 'POST', body: {} })).oeffentlich) });
}
// Schickt nur, was der Server zum Erinnern braucht: Adresse, Uhrzeiten und die Tage mit offenen Aufgaben
async function lpeSenden(tage) {
  const schick = async (abo) => sb('/rest/v1/rpc/lernplan_push_an', { method: 'POST', body: { adresse: abo.endpoint, geheim: lpE.geheim, uhr1: lpE.uhr1, uhr2: lpE.uhr2, tage } });
  const abo = await lpeAbo();
  try { await schick(abo); } catch (e) { if (e.code !== '42501') throw e; await schick(await lpeAbo(true)); } // Adresse gehört noch zu einer früheren Anmeldung: eine neue holen
  if (lpE) { lpE.stand = JSON.stringify([tage, lpE.uhr1, lpE.uhr2]); lpeMerken(); }
}
const lpeOffen = (p) => Object.keys(p.tage).filter((t) => t >= p.heute && p.tage[t].some((a) => !a.fertig)).sort();

// Läuft nach jeder Änderung am Plan. Der Text für heute und die nächsten Tage liegt im Speicher des Geräts, damit sw.js ihn ohne offene App findet
let lpeUhr = 0, lpeText = '';
function lpErinnernAbgleich(p) {
  if (!lpErinnernAn()) return;
  const texte = Object.fromEntries(Object.entries(p.tage).map(([t, l]) => { const o = l.filter((a) => !a.fertig), namen = [...new Set(o.map((a) => (a.e.subject ? `${a.e.subject}: ${a.t}` : a.t)))]; return [t, { min: lpSumme(o), text: namen.slice(0, 3).join(', ') + (namen.length > 3 ? ` und ${namen.length - 3} mehr` : '') }]; })), neu = JSON.stringify(texte);
  if (neu !== lpeText && 'caches' in window) { lpeText = neu; caches.open('nc-lernplan').then((c) => c.put('./lernplan-heute.json', new Response(neu, { headers: { 'Content-Type': 'application/json' } }))).catch(() => { lpeText = ''; }); }
  const tage = lpeOffen(p); clearTimeout(lpeUhr);
  if (lpE.stand !== JSON.stringify([tage, lpE.uhr1, lpE.uhr2])) lpeUhr = setTimeout(() => { if (lpErinnernAn()) lpeSenden(tage).catch(() => { /* offline: beim nächsten Mal */ }); }, 1200);
}
async function lpErinnernWeg() {
  const alt = lpE; if (!alt) return true;
  clearTimeout(lpeUhr); lpeText = '';
  let abo = null;
  try { abo = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); } catch (e) { /* kein Push */ }
  // Erst auf dem Server löschen. Klappt das nicht, gilt die Adresse nach dem Abmelden trotzdem nicht mehr, und der Server löscht sie beim nächsten Versuch
  let sauber = true; if (abo) { try { await sb('/rest/v1/rpc/lernplan_push_aus', { method: 'POST', body: { adresse: abo.endpoint, geheim: alt.geheim }, keepalive: true }); } catch (e) { sauber = false; } await abo.unsubscribe().catch(() => {}); }
  lpE = null; lpeMerken(); if ('caches' in window) await caches.delete('nc-lernplan').catch(() => {});
  return sauber;
}

/* ---------- Kalender ---------- */
function lpKalender(uhr, nur = '') {
  const p = lpPlan(), stempel = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), belegt = {}, zwei = (n) => String(n).padStart(2, '0');
  const termine = p.tests.flatMap((e) => Object.entries(p.tage).sort().flatMap(([t, l]) => {
    const seine = l.filter((a) => a.e === e && !a.fertig), min = lpSumme(seine); if (!min) return [];
    const ab = uhr * 60 + (belegt[t] || 0), titel = `Lernen für ${lpName(e)}`; belegt[t] = (belegt[t] || 0) + min; if (nur && e.id !== nur) return [];
    return ['BEGIN:VEVENT', `UID:lernplan-${e.id}-${t}@nextclassmate`, `DTSTAMP:${stempel}`, `DTSTART:${icsDay(t)}T${zwei(Math.floor(ab / 60))}${zwei(ab % 60)}00`, `DURATION:PT${e.lerntage?.length ? e.min || 30 : min}M`, `SUMMARY:${icsEsc(titel)}`,
      `DESCRIPTION:${icsEsc(`Was heute dran ist, steht in deinem Lernplan. ${lpWas(e)} am ${lpDatum(e.date)}.`)}`, `URL:${location.origin}${location.pathname}#lernplan`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(titel)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'];
  }));
  if (!termine.length) { toast('Im Plan ist nichts mehr offen'); return; }
  icsAuf(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NextClassmate//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...termine, 'END:VCALENDAR'].join('\r\n'), 'Lernplan.ics', 'Kalender-Datei geladen. Öffne sie, um die Lerntage einzutragen.');
}

/* ---------- Fenster ---------- */
function lpErinnernAuf(kalender = false) {
  const oben = el('section', {}), hin = el('p', { class: 'np-klein', role: 'status' }), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let uhr = [lpE?.uhr1 || 16, lpE?.uhr2 || 19];
  const zeit = (i, titel) => el('label', { class: 'np-feld' }, el('span', {}, titel), el('select', { onchange: (e) => { uhr[i] = +e.target.value; if (lpE) { [lpE.uhr1, lpE.uhr2] = uhr; lpeMerken(); lpErinnernAbgleich(lpPlan()); } } }, LPE_ZEITEN[i].map((h) => el('option', { value: h, selected: h === uhr[i] }, `${h}:00 Uhr`))));
  const zeiten = () => el('div', { class: 'lpe-zeiten' }, zeit(0, 'Nachmittags'), zeit(1, 'Abends, wenn noch etwas offen ist'));
  const an = async (e) => {
    const k = e.currentTarget; k.disabled = true; hin.textContent = '';
    try {
      if (await Notification.requestPermission() !== 'granted') { zeig(); return; }
      lpE = { geheim: Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join(''), uhr1: uhr[0], uhr2: uhr[1] };
      await lpeSenden(lpeOffen(lpPlan())); clearTimeout(lpeUhr);
      notify('Erinnerung ist an', `Bis zum Test melden wir uns um ${uhr[0]} Uhr. Abends um ${uhr[1]} Uhr nur, wenn noch etwas offen ist.`, 'lernplan').catch(() => {});
    } catch (err) { lpE = null; lpeMerken(); hin.textContent = navigator.onLine ? 'Das hat nicht geklappt. Versuch es später noch mal oder nimm den Kalender.' : 'Du bist gerade offline. Versuch es mit Internet noch mal.'; }
    zeig(); if (currentView === 'lernplan') renderLernplan();
  };
  const aus = async (e) => { e.currentTarget.disabled = true; hin.textContent = (await lpErinnernWeg()) ? 'Die Erinnerung ist aus, deine Angaben sind vom Server gelöscht.' : 'Die Erinnerung ist aus. Der Server war nicht erreichbar, er löscht deine Angaben spätestens nach dem letzten Lerntag.'; zeig(); if (currentView === 'lernplan') renderLernplan(); };
  const zeig = () => {
    if (!lpeDarf()) { oben.hidden = true; return; }
    const titel = el('h3', {}, 'Push-Nachricht');
    if (!lpeKann()) oben.replaceChildren(titel, ...(ios && !isStandalone() ? [el('p', {}, 'Auf iPad und iPhone geht das nur, wenn NextClassmate auf dem Home-Bildschirm liegt:'), el('ol', {}, ['Tippe in Safari auf das Teilen-Symbol.', 'Wähle „Zum Home-Bildschirm“.', 'Öffne NextClassmate von dort und tippe wieder auf „Erinnern“.'].map((t) => el('li', {}, t)))]
      : [el('p', {}, ios ? 'Dafür brauchst du iPadOS oder iOS 16.4 oder neuer.' : 'Dieser Browser kann keine Push-Nachrichten.')]));
    else if (Notification.permission === 'denied') oben.replaceChildren(titel, el('p', {}, 'Mitteilungen sind für NextClassmate gesperrt. Du kannst sie in den Einstellungen deines Geräts unter „Mitteilungen“ wieder erlauben.'));
    else if (lpErinnernAn()) oben.replaceChildren(titel, el('p', {}, 'An jedem Lerntag kommt eine Nachricht. Hast du alles abgehakt, bleibt es still.'), zeiten(), el('button', { type: 'button', class: 'btn', onclick: aus }, 'Ausschalten'));
    else oben.replaceChildren(titel, el('p', {}, 'An jedem Lerntag kommt eine Nachricht, abends noch eine, wenn etwas offen ist.'), zeiten(), el('button', { type: 'button', class: 'btn primary', onclick: an }, uiIcon('bell'), 'Jeden Tag erinnern'),
      el('p', { class: 'np-klein' }, 'Dafür speichern wir die Adresse, die dein Browser vergibt, die Uhrzeiten und deine Lerntage. Fach, Themen und Name bleiben auf deinem Gerät. ', el('a', { href: 'rechtliches.html#lern-erinnerung' }, 'Mehr dazu')));
  };
  zeig(); if (kalender) oben.hidden = true;
  npDialog(kalender ? 'Lerntage in den Kalender' : 'An den Lernplan erinnern', 'np-erinnern', el('div', { class: 'np-in lpe' }, oben, hin,
    el('section', {}, !kalender && el('h3', {}, 'Im Kalender'), el('p', {}, 'Alle Lerntage auf einmal in deinen Kalender, jeder mit Erinnerung. Dort steht nur, dass du lernst. Was genau dran ist, zeigt dir der Lernplan, auch wenn er sich anpasst. Änderst du deine Lerntage, trag sie neu ein und lösch die alten.'),
      el('label', { class: 'np-feld' }, el('span', {}, 'Uhrzeit'), el('select', { onchange: (e) => { lpnUhr = +e.target.value; } }, [13, 14, 15, 16, 17, 18, 19].map((h) => el('option', { value: h, selected: h === lpnUhr }, `${h}:00 Uhr`)))),
      el('button', { type: 'button', class: lpeDarf() && !kalender ? 'btn' : 'btn primary', onclick: () => lpKalender(lpnUhr) }, uiIcon('calendar-days'), 'In den Kalender eintragen'))));
}
