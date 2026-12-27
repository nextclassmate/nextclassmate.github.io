/* NextClassmate – der Kopf von „Heute“: der Tag als Satz, der sich selbst durchstreicht. Auf Wunsch steht dort ein Bild (heute-bilder.js) oder mit Premium die Landschaft (landschaft.js).
   Alle Angaben zum Tag kommen aus tagBild(). */
'use strict';

const ZAHLWORT = ['null', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'];
const zahlwort = (n) => ZAHLWORT[n] || String(n);
const aufgabenWort = (n) => `${zahlwort(n)} ${n === 1 ? 'Aufgabe' : 'Aufgaben'}`;
// Restzeit: unter 100 Minuten als Minuten, sonst als Stunden wie 2:15
const restZeit = (m) => (m < 100 ? [String(m), m === 1 ? 'Minute' : 'Minuten'] : [`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, 'Stunden']);

/* ---------- Was der Kopf zeigt ---------- */
function tagBild(now, offen) {
  const s = dayStatus(now), mins = nowMinutes(), tag = [];
  if (s.d) s.d = s.d.replace(/ · /g, '\u00a0· ').replace(/\b(Fr|Hr)\. /g, '$1.\u00a0');
  // Gleiche Fächer direkt hintereinander zählen als ein Block
  (s.tag || []).forEach((x) => { const v = tag[tag.length - 1]; if (v && sameSubject(v.n, x.n)) v.b = x.b; else tag.push({ ...x }); });
  tag.forEach((x) => { x.war = mins >= x.b; x.jetzt = !x.war && mins >= x.a && s.art !== 'gleich'; x.p = x.war ? 1 : Math.max(0, (mins - x.a) / (x.b - x.a)); });
  const ende = tag.length ? tag[tag.length - 1].b : 0;
  return { s, tag, offen, ende, mins, bis: ende - Math.max(mins, tag[0]?.a || 0), rest: s.min != null ? restZeit(s.min) : null };
}
const LERNZIEL = 25; // Minuten am Tag, so lang wie eine Fokus-Runde

/* ---------- Unter der Landschaft: Schultag, Aufgaben, Lernzeit ---------- */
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

/* ---------- Der Tag als Satz ---------- */
const langesWort = (x) => Math.max(...String(x || '').split(/[\s-]+/).map((w) => w.length));
// Das markierte Wort und das Satzzeichen dahinter bleiben in einer Zeile
const fest = (wort, danach) => el('span', { class: 'hs-fest' }, wort, danach);
function kopfSatz(t) {
  const { s, tag, offen, rest } = t, marke = (x, danach = '') => fest(el('span', { class: 'hs-wort jetzt', style: '--p:0' }, x), danach);
  let satz, stand = s.d;
  if (['stunde', 'pause', 'gleich'].includes(s.art)) {
    satz = tag.flatMap((x, i) => {
      const wort = el(x.jetzt ? 'button' : 'span', { class: `hs-wort ${x.jetzt ? 'jetzt' : x.war ? 'war' : ''}`, style: `--p:${x.p};--n:${i}`, ...(x.jetzt && s.l ? { type: 'button', title: 'Ausfall oder Vertretung eintragen', onclick: () => openChange(s.l, todayIso()) } : {}) }, x.n);
      const danach = i < tag.length - 2 ? ',' : i === tag.length - 2 ? '' : '.';
      return [x.jetzt ? fest(wort, danach) : wort, x.jetzt ? '' : danach, i === tag.length - 2 ? ' und ' : ' '];
    });
    satz.push(offen ? `Dann noch ${aufgabenWort(offen)}.` : 'Dann hast du frei.');
    stand = s.art === 'stunde' ? `Noch ${rest.join(' ')}, ${s.d}` : s.art === 'pause' ? `Noch ${rest.join(' ')} Pause. ${s.d} mit ${s.v}.` : `${s.v} beginnt in ${rest.join(' ')}, ${s.d}`;
  } else if (s.art === 'ferien') satz = [marke(s.v, '.'), ' ', s.big === 1 ? 'Heute ist der letzte freie Tag.' : `Noch ${zahlwort(s.big)} Tage frei.`];
  else if (s.art === 'leer') { satz = [`Hallo${state.profile?.name ? ` ${state.profile.name}` : ''}. Womit fangen wir `, marke('heute'), ' an?']; stand = ''; }
  else {
    const vorn = s.art === 'aus' ? 'Schule geschafft. ' : /fällt aus/.test(s.v) ? 'Heute fällt alles aus. ' : `${new Date().toLocaleDateString('de-DE', { weekday: 'long' })}, kein Unterricht. `;
    satz = offen ? [vorn, 'Noch ', marke(aufgabenWort(offen), '.')] : [vorn, 'Du hast ', marke('frei', '.')];
  }
  const texte = satz.map((x) => (typeof x === 'string' ? x : x.textContent)), lang = texte.join('').length;
  // Das längste Wort muss in eine Zeile passen, sonst wird der ganze Satz etwas kleiner
  const breit = Math.max(...satz.map((x, i) => (x.className === 'hs-fest' ? texte[i].length + 0.5 : langesWort(texte[i]))));
  return [el('p', { class: `hs-satz ${lang > 135 ? 'eng2' : lang > 90 ? 'eng' : ''}`, style: `--w:${breit}` }, satz), stand && el('p', { class: 'hs-stand' }, stand), s.art === 'leer' && el('button', { type: 'button', class: 'hs-knopf', onclick: () => showView('timetable') }, 'Stundenplan eintragen')];
}

/* ---------- Zeichnen ---------- */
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
  const bild = tagBild(now, aufgaben.filter((x) => !x.fertig).length), plan = bild.s.art !== 'leer', land = typeof lsAn === 'function' && lsAn() && plan, art = plan && tbArt();
  // Die Zeichnungen kennen die Fächer erst, wenn alle Skripte geladen sind
  if (art && !land && typeof W_FAECHER === 'undefined') { document.addEventListener('DOMContentLoaded', renderToday, { once: true }); return; }
  const k = land ? el('div', {}, twKnopf(), lsKopf(bild, aufgaben), kopfText(bild, ringWerte(bild, aufgaben), neben, 'hk ls-rest')) : art ? tbHeute(bild, art, neben) : el('div', { class: 'hs' }, neben && el('p', { class: 'hs-neben' }, neben), kopfSatz(bild), plan && twKnopf());
  if (kopfNeu && !document.body.classList.contains('logged-out')) { k.classList.add('los'); kopfNeu = false; }
  $('#today-hero').replaceChildren(k); if (art && !land) tbZeigAktiv();
  if (document.documentElement.classList.contains('nacht') !== land) applyTheme(); else tagLeiste();
}
// Die Browserleiste nimmt auf „Heute“ die Farbe des Kopfs an, sonst die der Seite darunter
function tagLeiste() {
  const w = document.documentElement, f = (n) => getComputedStyle(w).getPropertyValue(n).trim(), satz = currentView === 'today' && !document.body.classList.contains('logged-out') && !w.classList.contains('nacht') && matchMedia('(max-width: 899px)').matches, kopf = satz && $('#today-hero .tb');
  $('meta[name="theme-color"]').setAttribute('content', (kopf && getComputedStyle(kopf).backgroundColor) || (satz && f('--feld')) || f('--bg') || '#f5f6f7');
}
