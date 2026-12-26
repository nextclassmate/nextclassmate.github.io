/* NextClassmate – Hinweis, wenn etwas nicht geladen werden konnte: Nico mit Funkbögen statt nur Text.
   Unterscheidet, ob das Internet fehlt oder nur die Datei. Kommt das Netz zurück, geht es von allein weiter. */
'use strict';
// HEAD geht am Service Worker vorbei, deshalb antwortet hier nur das echte Netz
async function netzDa() {
  if (navigator.onLine === false) return false;
  const stopp = new AbortController(), t = setTimeout(() => stopp.abort(), 5000);
  try { await fetch('manifest.webmanifest', { method: 'HEAD', cache: 'no-store', signal: stopp.signal }); return true; } catch (e) { return false; } finally { clearTimeout(t); }
}
const NETZ_BOEGEN = '<svg viewBox="0 0 340 330" aria-hidden="true"><path d="M104 110a86 86 0 0 1 132 0"/><path d="M81 91a116 116 0 0 1 178 0"/><path d="M58 72a146 146 0 0 1 224 0"/></svg>';
// was: Satzanfang wie „Der Rechner“, mehrere: true bei Mehrzahl, nochmal: lädt neu, fehler: true, wenn es sicher nicht am Netz liegt
function netzHinweis({ was, mehrere = false, nochmal, fehler = false }) {
  const kann = mehrere ? 'können' : 'kann', wurde = mehrere ? 'wurden' : 'wurde';
  const ZUSTAND = {
    prueft: ['denkt', 'Einen Moment', 'Die Verbindung wird geprüft.'],
    offline: ['schlaeft', 'Kein Internet', `${was} ${kann} gerade nicht geladen werden. Sobald du wieder Netz hast, geht es von allein weiter.`],
    fehler: ['denkt', 'Das hat nicht geklappt', fehler ? `${was} ${kann} gerade nicht angezeigt werden. An deinem Internet liegt es nicht.` : `Dein Internet geht, aber ${was[0].toLowerCase()}${was.slice(1)} ${wurde} nicht geladen.`],
    da: ['jubelt', 'Wieder online', 'Es geht gleich weiter.'],
  };
  const bild = el('div', { class: 'netz-bild' }), titel = el('h2'), text = el('p'), knoepfe = el('div', { class: 'netz-knoepfe' });
  const box = el('div', { class: 'netz' }, bild, el('div', { role: 'status' }, titel, text), knoepfe);
  const zeige = (z) => {
    if (box.dataset.netz === z) return;
    const [pose, t, p] = ZUSTAND[z];
    box.dataset.netz = z; titel.textContent = t; text.textContent = p;
    bild.innerHTML = NETZ_BOEGEN; bild.append(nicoBild(pose));
    if (z === 'offline') bild.append(...['z', 'z', 'z'].map((x) => el('i', { 'aria-hidden': 'true' }, x)));
    if (z === 'fehler') bild.append(el('i', { 'aria-hidden': 'true' }, '?'));
    knoepfe.hidden = z === 'prueft' || z === 'da';
    knoepfe.replaceChildren(...[el('button', { type: 'button', class: 'btn primary', onclick: tippen }, 'Nochmal versuchen'),
      z === 'fehler' && el('button', { type: 'button', class: 'btn', onclick: () => location.reload() }, 'App neu laden')].filter(Boolean));
  };
  let laeuft = false;
  const weg = () => !box.isConnected;
  async function pruefen() { // true: Netz ist da
    if (laeuft) return false;
    laeuft = true;
    const da = await netzDa();
    laeuft = false;
    return da;
  }
  async function tippen() {
    if (box.dataset.netz === 'fehler') { nochmal(); return; }
    if (await pruefen()) zurueck();
    else if (!weg()) text.textContent = 'Immer noch kein Internet. Schau nach, ob WLAN oder mobile Daten an sind.';
  }
  function zurueck() {
    aus(); zeige('da');
    setTimeout(() => { if (!weg() && box.offsetParent) nochmal(); else if (!weg()) zeige('fehler'); }, 1300);
  }
  const schauen = async () => { if (weg()) { aus(); return; } if (box.dataset.netz === 'offline' && box.offsetParent && await pruefen() && !weg()) zurueck(); };
  let takt = 0;
  const aus = () => { clearInterval(takt); removeEventListener('online', schauen); };
  const warten = () => { zeige('offline'); takt = setInterval(schauen, 5000); addEventListener('online', schauen); };
  if (fehler) zeige('fehler');
  else if (navigator.onLine === false) warten();
  else { zeige('prueft'); netzDa().then((da) => (da ? zeige('fehler') : warten())); }
  return box;
}
