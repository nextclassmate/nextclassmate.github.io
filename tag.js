/* NextClassmate – „Heute“: Alle Angaben zum Tag kommen aus tagBild(). Gezeichnet wird der Kopf in fluessig.js, mit Premium wahlweise als Landschaft (landschaft.js). */
'use strict';

// Restzeit: unter 100 Minuten als Minuten, sonst als Stunden wie 2:15
const restZeit = (m) => (m < 100 ? [String(m), m === 1 ? 'Minute' : 'Minuten'] : [`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, 'Stunden']);

/* ---------- Was der Kopf zeigt ---------- */
function tagBild(now, offen) {
  const s = dayStatus(now), mins = nowMinutes(), tag = [];
  if (s.d) s.d = s.d.replace(/ · /g, '\u00a0· ').replace(/\b(Fr|Hr)\. /g, '$1.\u00a0');
  // Gleiche Fächer direkt hintereinander zählen als ein Block
  (s.tag || []).forEach((x) => { const v = tag[tag.length - 1]; if (v && sameSubject(v.n, x.n)) v.b = x.b; else tag.push({ ...x }); });
  tag.forEach((x) => { x.war = mins >= x.b; x.jetzt = !x.war && mins >= x.a && s.art !== 'gleich'; x.p = x.war ? 1 : Math.max(0, (mins - x.a) / (x.b - x.a)); });
  // In der Pause und vor der Schule ist schon die nächste Stunde hervorgehoben
  if (['gleich', 'pause'].includes(s.art) && !tag.some((x) => x.jetzt)) { const n = tag.find((x) => !x.war); if (n) n.jetzt = true; }
  const ende = tag.length ? tag[tag.length - 1].b : 0;
  return { s, tag, offen, ende, mins, bis: ende - Math.max(mins, tag[0]?.a || 0), rest: s.min != null ? restZeit(s.min) : null };
}
const LERNZIEL = 25; // Minuten am Tag, so lang wie eine Fokus-Runde

// Zahl und Text über der Landschaft

function tagZahl({ s, offen, rest }) {
  if (rest) return [rest[0], `${rest[1] === 'Stunden' ? 'Std.' : 'Min.'} ${s.art === 'stunde' ? '' : s.art === 'pause' ? 'Pause' : 'bis'}`.trim(), s.art === 'pause' ? '' : s.v];
  if (s.art === 'ferien') return [String(s.big), s.big === 1 ? 'Tag frei' : 'Tage frei', ''];
  if (s.art === 'leer') return [null, 'Hallo', state.profile?.name || ''];
  return offen ? [String(offen), offen === 1 ? 'Aufgabe' : 'Aufgaben', 'offen'] : [null, 'Alles', 'erledigt'];
}
// Offener Bogen aus Stücken, für das Bild der Widgets
const BOGEN = 270;
const bogenOrt = (r, g) => { const w = (g + 135) * Math.PI / 180; return `${(150 + r * Math.cos(w)).toFixed(2)} ${(150 + r * Math.sin(w)).toFixed(2)}`; };
const bogenStueck = (r, a, b) => `M${bogenOrt(r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${bogenOrt(r, b)}`;
// teile: [Länge, gefüllt 0 bis 1]; die Lücken sind auf jeder Bahn gleich breit
function bogenBahn(r, teile, luecke, klasse) {
  const summe = teile.reduce((s, x) => s + x[0], 0), frei = BOGEN - luecke * (teile.length - 1);
  let g = 0;
  return `<g class="${klasse}">${teile.map(([l, p], i) => { const a = g, b = g + frei * l / summe; g = b + luecke; const d = bogenStueck(r, a, b);
    return `<path class="bahn" d="${d}"/>${p > 0 ? `<path class="an" style="--n:${(a / BOGEN).toFixed(2)}" d="${p < 1 ? bogenStueck(r, a, a + Math.max(1.5, (b - a) * p)) : d}"/>` : ''}`; }).join('')}</g>`;
}
// Mit Namen „Hallo Lina“, sonst passend zur Uhrzeit
function hallo(mins) {
  const name = (state.profile?.name || '').trim();
  return name ? `Hallo ${name}` : mins < 300 || mins >= 1080 ? 'Guten Abend' : mins < 660 ? 'Guten Morgen' : 'Guten Tag';
}
/* ---------- Zeichnen ---------- */
function renderHero(now, aufgaben) {
  const week = weekOf(now), wx = weatherNow(); loadWeather();
  $('#view-title').textContent = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const neben = [week && `${week}-Woche`, wx && `${wx.temp}°, ${wx.text}${wx.rain >= 60 ? ', Regenjacke mitnehmen' : ''}`].filter(Boolean).join(' · ');
  const bild = tagBild(now, aufgaben.filter((x) => !x.fertig).length), mitWahl = MIT_PREMIUM && typeof premiumAuf === 'function' && bild.s.art !== 'leer', land = mitWahl && lsAn(), oben = $('#today-hero');
  // Vieles, was hier steht, kommt aus Dateien, die nach app.js laden
  if (typeof premiumAuf === 'function') {
    if (land) oben.replaceChildren(el('div', { class: 'hk-kopf' }, el('h2', {}, hallo(bild.mins))), lsKopf(bild, aufgaben));
    else { const [box, dann] = flZeigen(bild, aufgaben); if (oben.firstChild !== box || oben.children.length > 1) oben.replaceChildren(box); dann(); }
    $('#today-ansicht').replaceChildren(...[(neben || mitWahl) && el('span', {}, neben || 'Ansicht'), mitWahl && lsWahl()].filter(Boolean));
  }
  tagLeiste();
}
// Die Browserleiste hat die Farbe der Seite darunter
function tagLeiste() {
  const dunkel = document.documentElement.dataset.theme === 'dark';
  $('meta[name="theme-color"]').setAttribute('content', document.documentElement.style.getPropertyValue('--bg') || (document.documentElement.classList.contains('nacht') ? '#07080c' : dunkel ? '#111214' : '#f5f6f7'));
}
