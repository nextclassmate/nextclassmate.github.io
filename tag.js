/* NextClassmate – der Kopf von „Heute“: drei Ringe für Schultag, Aufgaben und Lernzeit, darunter die Werte und die nächste Stunde.
   Alle Angaben zum Tag kommen aus tagBild(). */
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
const LERNZIEL = 25; // Minuten am Tag für den inneren Ring, so lang wie eine Fokus-Runde

/* ---------- Drei Ringe: Schultag, Aufgaben, Lernzeit ---------- */
function ringWerte(t, aufgaben) {
  const { s, tag, ende, mins } = t, a = tag[0]?.a || 0, fertig = aufgaben.length - t.offen, min = (state.stats[todayIso()] || {}).focusMin || 0;
  const teil = tag.length ? Math.min(1, Math.max(0, (mins - a) / (ende - a))) : 0, tage = s.art === 'ferien' ? daysBetween(s.hol.start, s.hol.end) + 1 : 0;
  return [
    s.art === 'ferien' ? { p: (tage - s.big + 1) / tage, n: tage - s.big + 1, e: `/${tage}`, l: 'Ferientage' } : tag.length ? { p: teil, n: Math.round(teil * 100), e: ' %', l: 'Schultag' } : { p: 0, n: s.art === 'leer' ? '–' : 'Frei', e: '', l: 'Schultag' },
    aufgaben.length ? { p: fertig / aufgaben.length, n: fertig, e: `/${aufgaben.length}`, l: 'Aufgaben' } : { p: 0, n: s.art === 'leer' ? '–' : 0, e: '', l: 'Aufgaben' },
    { p: Math.min(1, min / LERNZIEL), n: min, e: min < LERNZIEL ? `/${LERNZIEL}` : '', l: 'Min. gelernt' },
  ];
}
function ringMitte({ s, offen, rest }) {
  if (rest) return [rest[0], `${rest[1] === 'Stunden' ? 'Std.' : 'Min.'} ${s.art === 'stunde' ? '' : s.art === 'pause' ? 'Pause' : 'bis'}`.trim(), s.art === 'pause' ? '' : s.v];
  if (s.art === 'ferien') return [String(s.big), s.big === 1 ? 'Tag frei' : 'Tage frei', ''];
  if (s.art === 'leer') return [null, 'Hallo', state.profile?.name || ''];
  return offen ? [String(offen), offen === 1 ? 'Aufgabe' : 'Aufgaben', 'offen'] : [null, 'Alles', 'erledigt'];
}
function kopfRinge(t, werte) {
  const [gross, zeile1, zeile2] = ringMitte(t), R = [137, 110, 83];
  const ring = el('div', { class: 'hk-ring', role: 'img', 'aria-label': [gross, zeile1, zeile2].filter(Boolean).join(' ') });
  ring.innerHTML = `<svg viewBox="0 0 300 300">${R.map((r, i) => { const p = werte[i].p, c = `cx="150" cy="150" r="${r}"`;
    return `<g class="r${i + 1}"><circle class="bahn" ${c}/>${p > 0 ? `<circle class="an" ${c} pathLength="1000" style="--p:${Math.max(1, Math.round(p * 1000))};--n:${i}" transform="rotate(-90 150 150)"/>` : ''}</g>`; }).join('')}</svg>`;
  ring.append(el('p', { class: t.s.art === 'leer' ? 'gruss' : '' }, gross ? el('b', { class: gross.length > 3 ? 'lang' : '' }, gross) : t.s.art !== 'leer' && uiIcon('check'), el('span', {}, zeile1), zeile2 && el('span', { class: zeile2.length > 13 ? 'klein' : '' }, zeile2)));
  return ring;
}
// Darunter steht, was als Nächstes kommt
function kopfDanach({ s, ende }) {
  if (s.art === 'leer') return el('button', { type: 'button', class: 'btn primary hk-knopf', onclick: () => showView('timetable') }, 'Stundenplan eintragen');
  const zeile = (k, v, zusatz, zeit, tun) => el('button', { type: 'button', class: 'hk-danach', onclick: tun }, el('span', {}, el('small', {}, k), el('b', {}, v), zusatz && el('i', {}, zusatz)), zeit && el('time', {}, zeit));
  const stunde = (k, x) => zeile(k, x.v, x.room, x.start, () => openChange(x.l, todayIso()));
  if (s.art === 'gleich') return stunde('Als Nächstes', s);
  if (s.art === 'pause') return stunde('Nach der Pause', { ...s, start: s.d.replace(/\D*(\d+:\d+).*/, '$1') });
  if (s.art === 'stunde') return s.dann ? stunde('Danach', s.dann) : zeile('Danach', 'Schulschluss', '', fmtMinutes(ende), () => showView('timetable'));
  return s.d ? el('p', { class: 'hk-satz' }, s.art === 'ferien' ? `${s.v}. ${s.d}` : s.d) : null;
}

/* ---------- Zeichnen ---------- */
function kopfBauen(bild, aufgaben, neben) {
  const werte = ringWerte(bild, aufgaben);
  return el('div', { class: 'hk' }, kopfRinge(bild, werte), kopfText(bild, werte, neben, 'hk-rechts'));
}
// Mit Namen „Hallo Lina“, sonst passend zur Uhrzeit
function hallo(mins) {
  const name = (state.profile?.name || '').trim();
  return name ? `Hallo ${name}` : mins < 300 || mins >= 1080 ? 'Guten Abend' : mins < 660 ? 'Guten Morgen' : 'Guten Tag';
}
function kopfText(bild, werte, neben, klasse) {
  return el('div', { class: klasse }, bild.s.art !== 'leer' && el('h2', { class: 'hk-hallo' }, hallo(bild.mins)),
    el('dl', { class: 'hk-werte' }, werte.map((w, i) => el('div', { class: `r${i + 1}` }, el('dt', {}, w.l), el('dd', {}, String(w.n), el('small', {}, w.e))))),
    kopfDanach(bild), neben && el('p', { class: 'hk-neben' }, neben));
}
let kopfNeu = true; // nur beim ersten Zeigen bewegt sich der Kopf an seine Stelle
function renderHero(now, aufgaben) {
  const week = weekOf(now), wx = weatherNow(); loadWeather();
  $('#view-title').textContent = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const neben = [week && `${week}-Woche`, wx && `${wx.temp}°, ${wx.text}${wx.rain >= 60 ? ', Regenjacke mitnehmen' : ''}`].filter(Boolean).join(' · ');
  const bild = tagBild(now, aufgaben.filter((x) => !x.fertig).length), mitWahl = MIT_PREMIUM && typeof premiumAuf === 'function' && bild.s.art !== 'leer', k = mitWahl && lsAn() ? el('div', {}, lsKopf(bild, aufgaben), kopfText(bild, ringWerte(bild, aufgaben), neben, 'hk ls-rest')) : kopfBauen(bild, aufgaben, neben);
  if (kopfNeu && !document.body.classList.contains('logged-out')) { k.classList.add('los'); kopfNeu = false; }
  // Oben links wählt man zwischen Ringen und Landschaft (landschaft.js)
  $('#today-hero').replaceChildren(...[mitWahl && lsWahl(), k].filter(Boolean));
  tagLeiste();
}
// Die Browserleiste hat die Farbe der Seite darunter
function tagLeiste() {
  const dunkel = document.documentElement.dataset.theme === 'dark';
  $('meta[name="theme-color"]').setAttribute('content', document.documentElement.classList.contains('nacht') ? '#07080c' : dunkel ? '#111214' : '#f5f6f7');
}
