/* NextClassmate – Admin-Board
   Holt alle Zahlen über die Server-Funktion admin_board (supabase/admin-board.sql).
   Ob jemand sie sehen darf, entscheidet allein der Server.
   Texte von Nutzern kommen immer über textContent auf die Seite, nie als HTML. */
'use strict';
if (window.top !== window.self) { document.documentElement.hidden = true; throw new Error('Das Board läuft nicht in einem fremden Rahmen'); }

const CFG = window.KLASSLY_CONFIG;
const SITZUNG = 'schulplaner.admin'; // beginnt mit schulplaner., wird also von „Alle Daten löschen“ mit entfernt
const $ = (id) => document.getElementById(id);
const de = (n) => Number(n).toLocaleString('de-DE', { maximumFractionDigits: 1 });
const zahlwort = (n, eins, viele) => `${de(n)} ${n === 1 ? eins : viele}`;

function el(tag, attrs = {}, ...kinder) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'style') n.style.cssText = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kinder.flat().filter((x) => x != null && x !== false));
  return n;
}
function svg(tag, attrs = {}, ...kinder) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...kinder);
  return n;
}

/* ---------- Server und Anmeldung ---------- */
class ServerFehler extends Error { constructor(status, code) { super(code || String(status)); this.status = status; this.code = code; } }
async function server(pfad, body, token) {
  let res;
  try {
    res = await fetch(CFG.supabaseUrl + pfad, {
      method: 'POST', body: JSON.stringify(body), cache: 'no-store',
      headers: { apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    });
  } catch (e) { throw new ServerFehler(0, 'offline'); }
  const daten = await res.json().catch(() => null);
  if (!res.ok) throw new ServerFehler(res.status, daten?.error_code || daten?.code);
  return daten;
}
const sitzung = () => { try { return JSON.parse(localStorage.getItem(SITZUNG)); } catch (e) { return null; } };
const merken = (s, name) => localStorage.setItem(SITZUNG, JSON.stringify({ name, access: s.access_token, refresh: s.refresh_token, bis: Date.now() + (s.expires_in || 3600) * 1000 }));
async function zugang() {
  const s = sitzung();
  if (!s) throw new ServerFehler(401, 'keine_sitzung');
  if (s.bis - Date.now() > 60000) return s.access;
  let neu;
  try { neu = await server('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh }); }
  catch (e) { throw e.status === 400 || e.status === 403 ? new ServerFehler(401, 'keine_sitzung') : e; }
  merken(neu, s.name);
  return neu.access_token;
}
async function abmelden(text = '') {
  const s = sitzung();
  localStorage.removeItem(SITZUNG);
  daten = null; widgetSkript = ''; widgetText = ''; pushText = '';
  $('inhalt').replaceChildren();
  $('board').hidden = true; $('tor').hidden = false;
  $('tor-fehler').textContent = text;
  if (s) server('/auth/v1/logout?scope=local', {}, s.access).catch(() => {});
}
$('tor-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('tor-name').value.trim().toLowerCase(), knopf = e.target.querySelector('button');
  knopf.disabled = true; $('tor-fehler').textContent = '';
  try {
    merken(await server('/auth/v1/token?grant_type=password', { email: `${name}@${CFG.authDomain || 'klassly.local'}`, password: $('tor-pw').value }), name);
    $('tor-pw').value = '';
    await laden();
  } catch (err) {
    $('tor-fehler').textContent = err.code === 'offline' ? 'Keine Verbindung. Bist du online?'
      : err.status === 429 ? 'Zu viele Versuche. Warte ein paar Minuten.'
        : 'Benutzername oder Passwort stimmt nicht.';
  } finally { knopf.disabled = false; }
});

/* ---------- Laden ---------- */
let daten = null, tage = 7, seite = 'uebersicht', verlauf = null, suche = '', anfrage = 0;
async function laden() {
  const nr = ++anfrage;
  $('neu-laden').classList.add('dreht');
  try {
    const [neu] = await Promise.all([zugang().then((t) => server('/rest/v1/rpc/admin_board', { tage }, t)), zettelLaden()]);
    if (nr !== anfrage) return;
    daten = neu;
    // Am ersten Tag gibt es bei den Konten nur einen Punkt, dann sind die Geräte aufschlussreicher
    verlauf ??= Object.keys(neu.konten_tage).length > 1 ? 'konten' : 'geraete';
    $('meldung').hidden = true;
    $('tor').hidden = true; $('board').hidden = false;
    zeichnen();
  } catch (e) {
    if (nr !== anfrage) return;
    if (e.status === 401 || e.code === 'PGRST301' || e.code === 'PGRST303') return abmelden('Bitte melde dich neu an.');
    if (e.code === '42501') return abmelden('Dieses Konto hat keinen Zugang zum Admin-Board.');
    if (e.code === 'PGRST202') return abmelden('Das Board ist auf dem Server noch nicht eingerichtet. Führ zuerst admin-board.sql in Supabase aus.');
    const text = e.code === 'offline' ? 'Keine Verbindung zum Server.' : 'Der Server antwortet gerade nicht richtig. Versuch es gleich nochmal.';
    if (!daten) { $('board').hidden = true; $('tor').hidden = false; $('tor-fehler').textContent = text; return; }
    $('meldung').textContent = `${text} Du siehst den Stand von vorhin.`;
    $('meldung').hidden = false;
  } finally { if (nr === anfrage) $('neu-laden').classList.remove('dreht'); }
}

/* ---------- Namen und Daten lesbar machen ---------- */
const BEREICH = { today: 'Heute', wissen: 'Lernen', ueben: 'Üben', timetable: 'Stundenplan', homework: 'Plan', grades: 'Noten', font: 'Meine Schrift', rewards: 'Belohnungen', fokus: 'Fokus-Timer', probieren: 'Ausprobieren', ki: 'KI-Bot', schnell: 'Morgen Test?', lernplan: 'Lernplan', rekorde: 'Lern-Rekorde', spick: 'Spickzettel', lerntyp: 'Wie lernst du?', cards: 'Karteikarten', werkzeuge: 'Tools', klasse: 'Klasse', deutsch: 'Deutsch', englisch: 'Englisch', geschichte: 'Geschichte', religion: 'Religion', physik: 'Physik', informatik: 'Informatik', politik: 'Politik', franzoesisch: 'Französisch', spanisch: 'Spanisch', latein: 'Latein', kunst: 'Kunst', sport: 'Sport', tages: 'Tageschallenge', chemie: 'Chemie', bio: 'Biologie', spiele: 'Spiele', mathe: 'Mathe', geo: 'Geografie', music: 'Musik', calc: 'Rechner', settings: 'Einstellungen' };
const SPIEL = { 'arcade-snake': 'Schlange', 'arcade-fly': 'Nico fliegt', 'arcade-tower': 'Bücherturm', 'arcade-brick': 'Steine' };
const grossAnfang = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const bereich = (s) => BEREICH[s] || grossAnfang(String(s || 'Unbekannt'));
const spiel = (s) => SPIEL[s] || (/^arcade-memo/.test(s) ? 'Paare finden' : s.split(/[-_]/).map(grossAnfang).join(' '));
const datum = (iso) => new Date(`${iso}T12:00:00Z`); // Mittag, damit keine Zeitumstellung den Tag verschiebt
const iso = (d) => d.toISOString().slice(0, 10);
const plus = (tag, n) => { const d = datum(tag); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const kurz = (tag, opt) => datum(tag).toLocaleDateString('de-DE', { timeZone: 'UTC', ...opt });
const lang = (tag) => kurz(tag, { day: 'numeric', month: 'long', year: 'numeric' });
function her(tag) {
  const n = Math.round((datum(daten.heute) - datum(tag)) / 864e5);
  return n <= 0 ? 'Heute' : n === 1 ? 'Gestern' : n < 30 ? `Vor ${n} Tagen` : n < 60 ? 'Vor 1 Monat' : `Vor ${Math.floor(n / 30)} Monaten`;
}
// Bis 30 Tage gibt es einen Punkt pro Tag, darüber hinaus Wochen und Monate, sonst wird es unlesbar
function abschnitte() {
  const breite = tage <= 30 ? 1 : tage <= 90 ? 7 : 30, von = plus(daten.heute, 1 - tage), liste = [];
  for (let ende = tage; ende > 0; ende -= breite) {
    const start = Math.max(0, ende - breite);
    liste.unshift({ ab: start, tage: Array.from({ length: ende - start }, (_, i) => plus(von, start + i)) });
  }
  return liste.map((a) => {
    const t = a.tage[0];
    return { ...a, kurz: tage <= 7 ? kurz(t, { weekday: 'short' }) : tage > 90 ? kurz(t, { month: 'short' }) : kurz(t, { day: 'numeric', month: 'numeric' }),
      lang: a.tage.length === 1 ? kurz(t, { weekday: 'long', day: 'numeric', month: 'long' }) : `${kurz(t, { day: 'numeric', month: 'short' })} bis ${kurz(a.tage.at(-1), { day: 'numeric', month: 'short' })}` };
  });
}
const schnitt = (l) => { const w = l.filter((x) => x != null); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : null; };

/* ---------- Bausteine ---------- */
function tipp(e, text) {
  const t = $('tipp');
  if (!text) { t.hidden = true; return; }
  t.textContent = text; t.hidden = false;
  const halb = t.offsetWidth / 2 + 8;
  t.style.left = `${Math.min(innerWidth - halb, Math.max(halb, e.clientX))}px`;
  t.style.top = `${Math.max(t.offsetHeight + 16, e.clientY)}px`;
}
const mitTipp = (n, text) => { n.addEventListener('pointermove', (e) => tipp(e, text)); n.addEventListener('pointerleave', () => tipp()); return n; };
const kachel = (farbe, titel, rechts, ...rest) => el('section', { class: `k ${farbe}` }, el('h2', {}, titel, rechts), ...rest);
const mehr = (ziel, text = 'Alle') => el('button', { onclick: () => gehe(ziel) }, text, uiIcon('chevron-right'));
const leer = (text) => el('p', { class: 'leer' }, text);

// Weiche Kurve, die nie über die echten Werte hinausschießt. Lücken (null) bleiben Lücken.
function kurve(punkte) {
  let d = '';
  punkte.forEach((p, i) => {
    if (!p) return;
    const v = punkte[i - 1];
    if (!v) { d += `M${p[0]},${p[1]}`; return; }
    const m = (v[0] + p[0]) / 2;
    d += `C${m},${v[1]} ${m},${p[1]} ${p[0]},${p[1]}`;
  });
  return d;
}
function linienBild(teile, jetzt, vorher, einheit) {
  const box = el('div', { class: 'linie', role: 'img', 'aria-label': `Verlauf: ${teile.map((t, i) => `${t.lang} ${jetzt[i] == null ? 'keine Zahl' : de(jetzt[i])}`).join(', ')}` });
  const malen = () => {
    const B = box.clientWidth, H = box.clientHeight;
    if (!B || !H) return;
    const max = Math.max(1, Math.ceil(Math.max(...jetzt, ...vorher))), oben = 10, unten = H - 24, links = 26, rechts = B - 14;
    const x = (i) => links + (teile.length < 2 ? 0 : i * (rechts - links) / (teile.length - 1)), y = (v) => unten - v / max * (unten - oben);
    const pkt = (l) => l.map((v, i) => (v == null ? null : [x(i), y(v)]));
    const s = svg('svg', { 'aria-hidden': 'true' });
    for (const v of max > 1 ? [0, max / 2, max] : [0, 1]) {
      s.append(svg('line', { x1: links, x2: rechts, y1: y(v), y2: y(v), stroke: '#fff', 'stroke-opacity': '.16' }));
      if (Number.isInteger(v)) s.append(svg('text', { x: links - 8, y: y(v) + 4, 'text-anchor': 'end' }, String(v)));
    }
    const schritt = Math.ceil(teile.length / Math.max(2, Math.floor((rechts - links) / 52)));
    teile.forEach((t, i) => { if ((teile.length - 1 - i) % schritt === 0) s.append(svg('text', { x: x(i), y: H - 4, 'text-anchor': 'middle' }, t.kurz)); });
    s.append(svg('path', { d: kurve(pkt(vorher)), fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '1 5', 'stroke-linecap': 'round', 'stroke-opacity': '.75' }));
    s.append(svg('path', { d: kurve(pkt(jetzt)), fill: 'none', stroke: '#fff', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
    // Einzelne Werte ohne Nachbarn hätten sonst keine sichtbare Linie
    pkt(jetzt).forEach((p, i, l) => { if (p && !l[i - 1] && !l[i + 1]) s.append(svg('circle', { cx: p[0], cy: p[1], r: 4.5, fill: '#fff' })); });
    const strich = svg('line', { y1: oben, y2: unten, stroke: '#fff', 'stroke-opacity': '.5', visibility: 'hidden' });
    const punkt = svg('circle', { r: 5, fill: '#fff', stroke: '#74155c', 'stroke-width': 2, visibility: 'hidden' });
    s.append(strich, punkt);
    box.replaceChildren(s);
    box.onpointermove = (e) => {
      const i = Math.max(0, Math.min(teile.length - 1, Math.round((e.clientX - box.getBoundingClientRect().left - links) / ((rechts - links) / Math.max(1, teile.length - 1)))));
      strich.setAttribute('x1', x(i)); strich.setAttribute('x2', x(i)); strich.setAttribute('visibility', 'visible');
      if (jetzt[i] == null) punkt.setAttribute('visibility', 'hidden');
      else { punkt.setAttribute('cx', x(i)); punkt.setAttribute('cy', y(jetzt[i])); punkt.setAttribute('visibility', 'visible'); }
      tipp(e, `${teile[i].lang}\n${jetzt[i] == null ? 'noch nicht gezählt' : `${de(jetzt[i])} ${einheit}`}${vorher[i] == null ? '' : `, davor ${de(vorher[i])}`}`);
    };
    box.onpointerleave = () => { tipp(); strich.setAttribute('visibility', 'hidden'); punkt.setAttribute('visibility', 'hidden'); };
  };
  new ResizeObserver(malen).observe(box);
  return box;
}
function saeulen(liste) {
  const max = Math.max(1, ...liste.map((x) => x.wert));
  return el('div', { class: 'saeulen' }, liste.map((x) => mitTipp(el('div', {},
    el('div', { class: 's' }, x.wert ? el('b', {}, de(x.wert)) : null, el('i', { style: `height:${x.wert / max * 78}%` })), el('span', { class: 'n' }, x.name)), x.tipp)));
}
const FARBEN = ['#2f6fe0', '#c2410c', '#0f8a5f', '#8b3fd1', '#c02650', '#0b7f93'];
const farbe = (name) => FARBEN[[...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % FARBEN.length];
const person = (p) => el('li', {}, el('span', { class: 'kopfbild', style: `--c:${farbe(p.name)}`, 'aria-hidden': 'true' }, p.name.charAt(0).toUpperCase()),
  el('div', {}, el('strong', {}, `${p.name}${p.ich ? ' (du)' : ''}`), el('small', {}, `Dabei seit ${lang(p.seit)}`)),
  el('span', { class: `pille${p.zuletzt === daten.heute ? ' an' : ''}` }, her(p.zuletzt)));

// Namen der Lernzettel stehen in der App-Datei wissen/index.json, der Server kennt nur die Kürzel
let zettelNamen = null;
async function zettelLaden() {
  if (zettelNamen) return;
  zettelNamen = {};
  try { for (const z of await (await fetch('../wissen/index.json')).json()) zettelNamen[`${z.f}/${z.i}`] = z.t; } catch (e) { zettelNamen = null; }
}
const zettel = (id) => { const [fach, kuerzel = ''] = String(id).split('/'); return `${zettelNamen?.[id] || grossAnfang(kuerzel.replace(/-/g, ' '))} (${bereich(fach)})`; };
const PREMIUM_NAME = { landschaft: 'Heute als Landschaft', heft: 'Karten aus deinem Heft', monat: 'Monatsrückblick', lernplan: 'Lernplan', rekorde: 'Lern-Rekorde', spick: 'Spickzettel', probe: 'Probearbeit', fehler: 'Fehler-Finder', szenen: 'Neue Hintergründe', noten: 'Mehr aus deinen Noten', scan: 'Scannen ohne Grenze', nachhilfe: 'Üben nach schlechter Note', widgets: 'Widgets' };
const SQL_ALT = 'Für diese Zahl braucht der Server ein Update. Führ die neue admin-board.sql einmal in Supabase aus.';
const wiederText = (w) => (w.alt ? `${Math.round(w.da / w.alt * 100)} %` : '–');

/* ---------- Kacheln ---------- */
function verlaufKachel() {
  const teile = abschnitte(), k = daten.konten_tage, g = daten.geraete_tage, konten = verlauf === 'konten';
  const wert = (tag) => (konten ? k[tag] ?? null : g[tag] || 0);
  const jetzt = teile.map((t) => schnitt(t.tage.map(wert)));
  // Die Statistik wird nach 12 Monaten gelöscht, ein Jahr davor gibt es also nichts zum Vergleichen
  const vorher = teile.map((t) => (tage > 180 ? null : schnitt(t.tage.map((d) => wert(plus(d, -tage))))));
  const hatVorher = vorher.some((v) => v), alle = teile.flatMap((t) => t.tage), mittel = schnitt(alle.map(wert)) || 0;
  const einheit = konten ? 'aktiv' : 'Geräte';
  const knopf = (id, text) => el('button', { 'aria-pressed': String(verlauf === id), onclick: () => { verlauf = id; zeichnen(); } }, text);
  return kachel('lila', 'Aktive Nutzer', el('div', { class: 'umschalter' }, knopf('konten', 'Konten'), knopf('geraete', 'Geräte')),
    el('p', { class: 'gross' }, de(mittel), el('small', {}, `${konten ? 'Konten' : 'Geräte'} am Tag im Schnitt${hatVorher ? `, davor ${de(schnitt(vorher))}` : ''}`)),
    hatVorher ? el('div', { class: 'legende' }, el('span', {}, el('i'), `Letzte ${tage} Tage`), el('span', { class: 'alt' }, el('i'), `${tage} Tage davor`)) : null,
    linienBild(teile, jetzt, vorher, einheit),
    el('p', { class: 'fuss' }, konten ? 'Alle mit Konto. Gezählt wird erst, seit das Board eingerichtet ist.' : 'Auch ohne Konto, aber nur Geräte, die der Statistik zugestimmt haben.'));
}
function kontenKachel() {
  const k = daten.konten, stufen = [['Gerade aktiv', k.jetzt], ['Heute', k.heute], ['In den letzten 7 Tagen', k.woche], ['In den letzten 30 Tagen', k.monat]];
  return kachel('blau', 'Konten', mehr('nutzer'), el('p', { class: 'gross' }, de(k.gesamt), el('small', {}, 'insgesamt')),
    el('div', { class: 'stufen' }, stufen.map(([n, v]) => el('div', { style: 'display:block;margin:0' }, el('div', {}, n, el('b', {}, de(v))), el('u', {}, el('i', { style: `width:${k.gesamt ? v / k.gesamt * 100 : 0}%` }))))));
}
function spieleKachel() {
  const l = daten.spiele;
  return kachel('gruen', 'Beliebteste Spiele', mehr('nutzung'), l.length ? [el('p', { class: 'gross' }, spiel(l[0].name)), el('p', {}, `${zahlwort(l[0].konten, 'Konto hat', 'Konten haben')} hier einen Bestwert`),
    saeulen(l.slice(0, 4).map((x) => ({ name: spiel(x.name), wert: x.konten, tipp: `${spiel(x.name)}\n${zahlwort(x.konten, 'Konto', 'Konten')}` })))] : leer('Noch hat niemand mit Konto ein Spiel gespielt.'));
}
function leuteKachel() {
  return kachel('grau', 'Zuletzt dabei', mehr('nutzer', `Alle ${daten.liste.length}`), el('ul', { class: 'leute' }, daten.liste.slice(0, 4).map(person)));
}
function bereicheKachel() {
  const l = daten.bereiche, summe = l.reduce((a, x) => a + x.anzahl, 0);
  if (!summe) return kachel('gelb', 'Was benutzt wird', null, leer('Noch keine Zahlen. Hier zählen nur Geräte, die der Statistik zugestimmt haben.'));
  const teile = l.slice(0, 3).map((x) => ({ name: bereich(x.name), wert: x.anzahl })), rest = summe - teile.reduce((a, x) => a + x.wert, 0);
  if (rest) teile.push({ name: 'Andere', wert: rest });
  const toene = ['#fff6df', '#a51d0d', '#4a2203', '#c96c0a'], R = 42, U = 2 * Math.PI * R;
  let start = 0;
  const bild = svg('svg', { viewBox: '0 0 112 112', role: 'img', 'aria-label': 'Anteile der Bereiche' });
  teile.forEach((t, i) => {
    const len = t.wert / summe * U, luecke = teile.length > 1 ? 2 : 0;
    bild.append(mitTipp(svg('circle', { cx: 56, cy: 56, r: R, fill: 'none', stroke: toene[i], 'stroke-width': 17, 'stroke-dasharray': `${Math.max(.5, len - luecke)} ${U}`, 'stroke-dashoffset': -start, transform: 'rotate(-90 56 56)' }), `${t.name}\n${de(t.wert)}-mal geöffnet`));
    start += len;
  });
  bild.append(svg('text', { x: 56, y: 58, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#381a02' }, de(summe)), svg('text', { x: 56, y: 71, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#381a02' }, 'geöffnet'));
  return kachel('gelb', 'Was benutzt wird', mehr('nutzung'), el('div', { class: 'ring' }, bild,
    el('ul', {}, teile.map((t, i) => el('li', {}, el('i', { style: `background:${toene[i]}` }), t.name, el('b', {}, `${Math.round(t.wert / summe * 100)} %`))))));
}
function neueKachel() {
  const alle = abschnitte(), k = daten.konten, proSaeule = Math.ceil(alle.length / 7), gruppen = [];
  for (let i = alle.length; i > 0; i -= proSaeule) gruppen.unshift(alle.slice(Math.max(0, i - proSaeule), i));
  return kachel('dunkel', 'Neue Konten', null, el('p', { class: 'gross' }, de(k.neu), el('small', {}, `davor ${de(k.neu_vorher)}`)),
    saeulen(gruppen.map((g) => {
      const t = g.flatMap((a) => a.tage), wert = t.reduce((a, d) => a + (daten.neu_tage[d] || 0), 0);
      return { name: g[0].kurz, wert, tipp: `${t.length === 1 ? g[0].lang : `${kurz(t[0], { day: 'numeric', month: 'short' })} bis ${kurz(t.at(-1), { day: 'numeric', month: 'short' })}`}\n${zahlwort(wert, 'neues Konto', 'neue Konten')}` };
    })),
    daten.wieder?.alt ? el('p', { class: 'fuss' }, `Nach einer Woche noch da: ${wiederText(daten.wieder)}`) : null);
}
const tabelle = (kopf, zeilen) => el('table', {}, el('thead', {}, el('tr', {}, kopf.map((k) => el('th', { scope: 'col' }, k)))), el('tbody', {}, zeilen.map((z) => el('tr', {}, z.map((x) => el('td', {}, x))))));

/* ---------- Seiten ---------- */
const SEITEN = {
  uebersicht: { name: 'Übersicht', icon: 'layout-grid', c: '#fff', t: '#1c4fd6', bau: () => el('div', { class: 'kacheln' }, verlaufKachel(), kontenKachel(), spieleKachel(), leuteKachel(), bereicheKachel(), neueKachel()) },
  nutzer: { name: 'Nutzer', icon: 'users', c: '#2f6fe0', bau: nutzerSeite },
  nutzung: { name: 'Nutzung', icon: 'chart-column', c: '#d6409f', bau: nutzungSeite },
  feedback: { name: 'Feedback', icon: 'message-square', c: '#e07b12', anzahl: () => daten.feedback.length, bau: () => eintraege('Feedback aus der App', daten.feedback, (f) => [el('p', {}, f.text), el('small', {}, `${lang(f.tag)} · ${bereich(f.bereich)} · Version ${f.version || '?'}`)], 'Noch kein Feedback. Es kommt ohne Namen an.') },
  fehler: { name: 'Fehler', icon: 'bug', c: '#7c4ddb', anzahl: () => daten.fehler.length, bau: () => eintraege(`Fehler in den letzten ${tage} Tagen`, daten.fehler, (f) => [el('code', {}, f.text), el('small', {}, `${f.anzahl}-mal · zuletzt ${lang(f.zuletzt)} · Version ${f.version || '?'}`)], 'Keine Fehler in diesem Zeitraum.') },
  meldungen: { name: 'Meldungen', icon: 'flag', c: '#d92d45', anzahl: () => daten.meldungen.length, bau: () => eintraege('Gemeldete Beiträge', daten.meldungen, (m) => [el('p', {}, el('b', {}, m.grund), m.notiz ? `: ${m.notiz}` : ''), el('p', {}, `„${m.text || ''}“ von ${m.von || 'unbekannt'}`), el('small', {}, lang(m.tag))], 'Keine Meldungen. Die Klasse mit dem Chat ist in der App gerade ausgeblendet.') },
  handy: { name: 'Aufs Handy', icon: 'smartphone', c: '#0f8a5f', bau: () => el('div', {}, pushKachel(), widgetSeite()) },
};
const eintraege = (titel, liste, zeile, nichts) => kachel('grau', titel, null, liste.length ? el('ul', { class: 'eintraege' }, liste.map((x) => el('li', {}, zeile(x)))) : leer(nichts));
function nutzerSeite() {
  const ul = el('ul', { class: 'leute viele' });
  const fuellen = () => { const l = daten.liste.filter((p) => p.name.includes(suche.trim().toLowerCase())); ul.replaceChildren(...(l.length ? l.map(person) : [el('li', {}, 'Niemand gefunden.')])); };
  fuellen();
  return el('div', {}, kachel('grau', `${zahlwort(daten.konten.gesamt, 'Konto', 'Konten')}`, null,
    el('input', { class: 'suche', id: 'suche', type: 'search', placeholder: 'Benutzername suchen', 'aria-label': 'Benutzername suchen', value: suche, oninput: (e) => { suche = e.target.value; fuellen(); } }), ul),
  el('p', { class: 'hinweis' }, 'Wer die App ohne Konto benutzt, taucht hier nicht auf. Pro Person siehst du nur den Tag, nicht die Uhrzeit. Noten, Hausaufgaben und andere Einträge zeigt das Board nicht.'));
}
function nutzungSeite() {
  const tageListe = Array.from({ length: Math.min(tage, 30) }, (_, i) => plus(daten.heute, -i));
  return el('div', {}, el('div', { class: 'zwei' },
    kachel('grau', 'Bereiche', null, daten.bereiche.length ? tabelle(['Bereich', 'Geräte', 'Geöffnet'], daten.bereiche.map((b) => [bereich(b.name), de(b.geraete), de(b.anzahl)])) : leer('Noch keine Zahlen in diesem Zeitraum.')),
    kachel('grau', 'Spiele und Übungen (gesamt)', null, daten.spiele.length ? tabelle(['Spiel', 'Konten mit Bestwert'], daten.spiele.map((s) => [spiel(s.name), de(s.konten)])) : leer('Noch keine Bestwerte.')),
    kachel('grau', 'Tag für Tag', null, tabelle(['Tag', 'Aktive Konten', 'Geräte', 'Neue Konten'], tageListe.map((t) => [kurz(t, { weekday: 'short', day: 'numeric', month: 'numeric' }), daten.konten_tage[t] == null ? 'nicht gezählt' : de(daten.konten_tage[t]), de(daten.geraete_tage[t] || 0), de(daten.neu_tage[t] || 0)]))),
    kachel('grau', 'Wer kommt wieder?', null, !daten.wieder ? leer(SQL_ALT) : !daten.wieder.alt ? leer('Noch ist kein Konto älter als eine Woche.')
      : [el('p', { class: 'gross' }, wiederText(daten.wieder), el('small', {}, `${de(daten.wieder.da)} von ${zahlwort(daten.wieder.alt, 'Konto', 'Konten')}`)), el('p', {}, 'wurden eine Woche nach dem Anlegen oder später noch benutzt.'), el('p', { class: 'fuss' }, 'Zählt alle Konten, die mindestens eine Woche alt sind, egal welcher Zeitraum oben gewählt ist.')]),
    kachel('grau', 'Beliebteste Lernzettel', null, !daten.zettel ? leer(SQL_ALT) : daten.zettel.length ? tabelle(['Lernzettel', 'Geräte'], daten.zettel.map((z) => [zettel(z.name), de(z.geraete)])) : leer('Noch keine Zahlen. Gezählt wird erst ab Version 8.6 und nur mit Zustimmung.')),
    kachel('grau', 'Interesse an Premium', null, el('p', { class: 'gross' }, de(daten.premium), el('small', {}, daten.premium === 1 ? 'Konto will Bescheid bekommen' : 'Konten wollen Bescheid bekommen')), el('p', { class: 'fuss' }, 'Zählt nur Konten. Wer ohne Konto auf „Sag mir Bescheid“ tippt, ist nicht dabei.')),
    kachel('grau', 'Angetippte Premium-Funktionen', null, !daten.premium_was ? leer(SQL_ALT) : daten.premium_was.length ? tabelle(['Funktion', 'Geräte'], daten.premium_was.map((x) => [PREMIUM_NAME[x.name] || grossAnfang(x.name), de(x.geraete)])) : leer('Noch keine Zahlen. Gezählt wird erst ab Version 8.6 und nur mit Zustimmung.')),
    kachel('grau', 'Technik', null, tabelle(['App-Version', 'Geräte'], daten.versionen.map((v) => [v.name, de(v.geraete)])), el('p', { class: 'fuss' }, `Die Datenbank ist ${de(daten.speicher / 1048576)} MB groß.`))),
  el('p', { class: 'hinweis' }, 'Bereiche, Lernzettel, Premium-Funktionen, Geräte und Versionen zählen nur Geräte, die in der App der Statistik zugestimmt haben. In Wirklichkeit sind es also mehr. Unter 16-Jährige werden nie gezählt.'));
}

/* ---------- Push-Nachrichten ---------- */
let pushText = '', pushAbo = null;
const kannPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const bytes = (b64) => Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
if (kannPush) {
  navigator.serviceWorker.register('sw.js').then((r) => r.pushManager.getSubscription()).then((a) => { pushAbo = a; if (daten) zeichnen(); }).catch(() => {});
}
// Ruft die Edge Function. Ohne Anmeldung, genau wie die Datenbank es später macht: Klappt es hier, klappt es auch dort.
async function pushFunktion() {
  try { return (await server('/functions/v1/admin-push', {})).oeffentlich; }
  catch (e) {
    throw new Error(e.status === 404 || e.code === 'offline' ? 'Die Funktion „admin-push“ fehlt noch in Supabase.' : e.status === 401 ? 'Schalte bei der Funktion „admin-push“ in Supabase noch „Verify JWT“ aus.' : 'Die Funktion „admin-push“ antwortet nicht richtig. Versuch es gleich nochmal.');
  }
}
async function pushAn(knopf) {
  knopf.disabled = true; pushText = '';
  try {
    // Safari zeigt die Erlaubnis-Frage nur direkt nach dem Tippen, deshalb kommt sie zuerst
    if (await Notification.requestPermission() !== 'granted') throw new Error('Mitteilungen sind nicht erlaubt. Du kannst sie in den Einstellungen vom iPhone unter „NC Admin“ einschalten.');
    const schluessel = await pushFunktion();
    await navigator.serviceWorker.register('sw.js');
    const reg = await navigator.serviceWorker.ready;
    const abo = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(schluessel) });
    await server('/rest/v1/rpc/admin_push_an', { abo: abo.toJSON() }, await zugang());
    pushAbo = abo; daten.push.geraete ||= 1;
    await pushFunktion();
    pushText = 'Push ist an. Gleich kommt eine Nachricht zur Probe.';
  } catch (e) { pushText = e instanceof ServerFehler || e instanceof DOMException ? 'Das hat nicht geklappt. Versuch es gleich nochmal.' : e.message; }
  zeichnen();
}
async function pushAus(knopf) {
  knopf.disabled = true;
  try {
    await server('/rest/v1/rpc/admin_push_aus', { ziel: pushAbo.endpoint }, await zugang());
    await pushAbo.unsubscribe(); pushAbo = null; pushText = 'Push ist auf diesem Gerät aus.';
  } catch (e) { pushText = 'Das Ausschalten hat nicht geklappt. Versuch es gleich nochmal.'; }
  zeichnen();
}
function pushKachel() {
  const inhalt = daten.push === undefined ? leer(SQL_ALT)
    : !kannPush ? leer('Auf dem iPhone geht das nur in der App vom Homebildschirm: Öffne diese Seite in Safari, tipp auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Öffne das neue Symbol „NC Admin“, melde dich dort an und komm hierher zurück.')
      : el('div', {}, el('p', {}, 'Du bekommst eine Nachricht bei neuem Feedback, Meldungen und Fehlern. Neue Konten kommen einmal am Tag ab 18 Uhr zusammen. Von 22 bis 7 Uhr ist Ruhe.'),
        pushAbo ? el('button', { class: 'knopf still', onclick: (e) => pushAus(e.currentTarget) }, uiIcon('bell'), 'Push ausschalten')
          : el('button', { class: 'knopf', onclick: (e) => pushAn(e.currentTarget) }, uiIcon('bell'), 'Push einschalten'),
        daten.push.takt ? null : el('p', { class: 'fuss' }, 'In Supabase sind „pg_cron“ und „pg_net“ noch aus. Schalte beide unter Database, Extensions ein und führ admin-board.sql nochmal aus, sonst kommen keine Nachrichten.'));
  return kachel('grau', 'Push-Nachrichten', null, inhalt, el('p', { role: 'status' }, pushText), el('p', { class: 'fuss' }, 'In den Nachrichten stehen nur Anzahlen, keine Namen und keine Texte.'));
}

/* ---------- Widget für den Homebildschirm ---------- */
let widgetSkript = '', widgetText = '';
async function widgetNeu(knopf) {
  knopf.disabled = true; widgetText = '';
  try {
    const vorlage = await fetch('widget.js?v=2').then((r) => { if (!r.ok) throw new ServerFehler(r.status); return r.text(); });
    const schluessel = await server('/rest/v1/rpc/admin_widget_schluessel', { an: true }, await zugang());
    widgetSkript = vorlage.replace('%SERVER%', CFG.supabaseUrl).replace('%OEFFENTLICH%', CFG.supabaseAnonKey).replace('%SCHLUESSEL%', schluessel);
    daten.widget = new Date().toISOString();
  } catch (e) { widgetText = e.code === 'PGRST202' ? SQL_ALT : 'Das hat nicht geklappt. Versuch es gleich nochmal.'; }
  zeichnen();
}
async function widgetSperren(knopf) {
  knopf.disabled = true;
  try { await server('/rest/v1/rpc/admin_widget_schluessel', { an: false }, await zugang()); daten.widget = null; widgetSkript = ''; widgetText = 'Der Schlüssel ist gesperrt. Das Widget bekommt keine Zahlen mehr.'; }
  catch (e) { widgetText = 'Das Sperren hat nicht geklappt. Versuch es gleich nochmal.'; }
  zeichnen();
}
async function widgetKopieren() {
  try { await navigator.clipboard.writeText(widgetSkript); widgetText = 'Kopiert. Weiter mit Schritt 3.'; }
  catch (e) { widgetText = 'Kopieren ging nicht. Lade die Seite neu und versuch es nochmal.'; }
  zeichnen();
}
function widgetSeite() {
  if (daten.widget === undefined) return kachel('grau', 'Widget', null, leer(SQL_ALT));
  const erster = widgetSkript ? el('button', { class: 'knopf', onclick: widgetKopieren }, uiIcon('copy'), 'Skript kopieren')
    : el('button', { class: 'knopf', onclick: (e) => widgetNeu(e.currentTarget) }, uiIcon('smartphone'), daten.widget ? 'Neues Skript erstellen' : 'Skript erstellen');
  return el('div', {}, kachel('grau', 'Zahlen auf dem Homebildschirm', null,
    el('ol', { class: 'schritte' },
      el('li', {}, 'Lade die kostenlose App ', el('a', { href: 'https://apps.apple.com/de/app/scriptable/id1405459188', target: '_blank', rel: 'noopener' }, 'Scriptable'), ' auf dein iPhone.'),
      el('li', {}, widgetSkript ? 'Das Skript ist fertig. Kopier es:' : 'Erstell hier dein Skript und kopier es:', el('div', {}, erster)),
      el('li', {}, 'Öffne Scriptable, tipp oben rechts auf das Plus, füg das Skript ein und tipp unten rechts auf Abspielen. Jetzt siehst du die Zahlen. Nenn das Skript oben „NC Admin“.'),
      el('li', {}, 'Halte den Homebildschirm gedrückt, tipp auf „Bearbeiten“, „Widget hinzufügen“ und such Scriptable. Wähl eine Größe.'),
      el('li', {}, 'Halte das neue Widget gedrückt, tipp auf „Widget bearbeiten“ und wähl bei „Script“ dein „NC Admin“.')),
    el('p', { role: 'status' }, widgetText),
    daten.widget && !widgetSkript ? el('p', { class: 'fuss' }, `Dein Schlüssel ist vom ${lang(daten.widget.slice(0, 10))}. Ein neues Skript ersetzt ihn, dann musst du es in Scriptable auch neu einfügen.`) : null,
    daten.widget ? el('div', {}, el('button', { class: 'knopf still', onclick: (e) => widgetSperren(e.currentTarget) }, uiIcon('lock'), 'Schlüssel sperren')) : null),
  el('p', { class: 'hinweis' }, 'Im Skript steckt ein eigener Schlüssel, nicht dein Passwort. Er kann nur Zahlen lesen, keine Namen und kein Feedback. Schick das Skript trotzdem niemandem. Das iPhone entscheidet selbst, wann es ein Widget auffrischt, meistens etwa alle 15 bis 30 Minuten.'));
}

/* ---------- Zeichnen ---------- */
function gehe(ziel) { if (location.hash === `#${ziel}`) return; location.hash = ziel; }
function ausHash() { const h = location.hash.slice(1); seite = Object.hasOwn(SEITEN, h) ? h : 'uebersicht'; }
addEventListener('hashchange', () => { ausHash(); if (daten) { zeichnen(); scrollTo(0, 0); } });
function zeichnen() {
  tipp();
  const h = new Date().getHours(), name = sitzung()?.name || '';
  $('gruss').textContent = seite === 'uebersicht' ? `${h < 5 ? 'Gute Nacht' : h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend'}, ${name}` : SEITEN[seite].name;
  $('zeitraum').replaceChildren(...[[7, '7 Tage'], [30, '30 Tage'], [90, '90 Tage'], [365, '12 Monate']].map(([n, t]) => el('button', { 'aria-pressed': String(n === tage), onclick: () => { tage = n; daten.tage === n ? zeichnen() : (markiere(n), laden()); } }, t)));
  const knopf = (dock) => ([id, s]) => {
    const n = s.anzahl?.() || 0;
    return el('button', { 'aria-current': id === seite ? 'page' : null, 'aria-label': dock ? s.name + (n ? `, ${n}` : '') : null, title: dock ? s.name : null, style: dock ? `--c:${s.c}${s.t ? `;--t:${s.t}` : ''}` : null, onclick: () => gehe(id) },
      uiIcon(s.icon), dock ? null : s.name, n ? el('span', { class: 'zahl' }, n > 99 ? '99+' : String(n)) : null);
  };
  $('seiten').replaceChildren(...Object.entries(SEITEN).map(knopf(false)));
  $('dock').replaceChildren(...Object.entries(SEITEN).map(knopf(true)));
  const j = daten.konten.jetzt, g = daten.geraete.jetzt;
  $('live').className = `live${j || g ? ' an' : ''}`;
  $('live').replaceChildren(el('i'), el('div', {}, el('b', {}, j ? `${zahlwort(j, 'Konto', 'Konten')} gerade aktiv` : 'Gerade niemand mit Konto'), el('small', {}, `Letzte 15 Minuten, Stand ${new Date(daten.stand).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr`)));
  $('inhalt').replaceChildren(SEITEN[seite].bau());
}
const markiere = (n) => [...$('zeitraum').children].forEach((b, i) => b.setAttribute('aria-pressed', String([7, 30, 90, 365][i] === n)));

$('neu-laden').append(uiIcon('refresh-cw')); $('abmelden').append(uiIcon('log-out'));
$('neu-laden').addEventListener('click', () => laden());
$('abmelden').addEventListener('click', () => abmelden());
// Jede Minute auffrischen, solange die Seite offen ist und niemand gerade sucht
setInterval(() => { if (daten && !document.hidden && document.activeElement?.id !== 'suche') laden(); }, 60000);
document.addEventListener('visibilitychange', () => { if (daten && !document.hidden) laden(); });

ausHash();
if (sitzung()) laden(); else $('tor').hidden = false;
