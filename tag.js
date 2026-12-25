/* NextClassmate – der Kopf von „Heute“ in drei Fassungen: 1 Füllstand, 2 Tagesring, 3 Satz.
   Jede und jeder sucht sich eine aus; gemerkt in state.settings.heute. Alle drei zeigen dieselben Daten aus tagBild(). */
'use strict';

const HEUTE_ARTEN = [[1, 'Füllstand', 'Die Farbe steigt, bis die Stunde vorbei ist.'], [2, 'Tagesring', 'Der Schultag schließt sich Stunde für Stunde.'], [3, 'Satz', 'Der Tag als Satz, der sich selbst durchstreicht.']];
const heuteArt = () => ([1, 2, 3].includes(state.settings.heute) ? state.settings.heute : 3);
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
const tagFach = (t) => (t.s.l ? el('button', { type: 'button', class: 'hk-fach', title: 'Ausfall oder Vertretung eintragen', onclick: () => openChange(t.s.l, todayIso()) }, t.s.v) : t.s.v);
const tagPlanKnopf = () => el('button', { type: 'button', class: 'hk-knopf', onclick: () => showView('timetable') }, 'Stundenplan eintragen');

const langesWort = (x) => Math.max(...String(x || '').split(/[\s-]+/).map((w) => w.length));

/* ---------- 1 Füllstand ---------- */
function kopfFuellstand(t) {
  const { s, tag, offen, rest } = t; let zahl, was, wo, p = 0;
  if (s.art === 'stunde') { zahl = rest[0]; was = [`${rest[1]} `, tagFach(t)]; wo = s.d; p = s.pct; }
  else if (s.art === 'pause') { zahl = rest[0]; was = `${rest[1]} Pause`; wo = `Dann weiter mit ${s.v}`; }
  else if (s.art === 'gleich') { zahl = rest[0]; was = [`${rest[1]} bis `, tagFach(t)]; wo = s.d; }
  else if (s.art === 'ferien') { zahl = String(s.big); was = s.unit; wo = `${s.v}. ${s.d}`; p = s.pct; }
  else if (s.art === 'leer') { zahl = 'Hallo'; was = state.profile?.name || ''; wo = 'Trag deinen Stundenplan ein, dann läuft hier die Zeit mit.'; }
  else { zahl = offen ? String(offen) : 'Frei'; was = offen ? (offen === 1 ? 'Aufgabe offen' : 'Aufgaben offen') : s.v; wo = [offen && `${s.v}.`, s.d].filter(Boolean).join(' '); }
  return [el('i', { class: 'hk-fuell', style: `--p:${p}` }),
    el('p', { class: `hk-zahl ${zahl.length > 2 ? 'lang' : ''}` }, zahl), el('div', { class: 'hk-text' }, el('h2', { class: langesWort(s.v) > 13 && ['stunde', 'gleich'].includes(s.art) ? 'lang' : '' }, was), el('p', {}, wo), s.art === 'leer' && tagPlanKnopf()),
    tag.length > 0 && el('div', { class: 'hk-tag', 'aria-hidden': 'true' }, tag.map((x) => el('span', { class: x.jetzt ? 'jetzt' : x.war ? 'war' : '', style: `--d:${x.b - x.a}` }, x.n.slice(0, 2))))];
}

/* ---------- 2 Tagesring ---------- */
function kopfRing(t) {
  const { s, tag, offen, ende, bis, rest } = t, M = 165, R = 134, a = tag[0]?.a || 0;
  const w = (m) => (-130 + (tag.length ? (m - a) / (ende - a) : m) * 260) * Math.PI / 180, pt = (m, r) => `${(M + r * Math.sin(w(m))).toFixed(1)} ${(M - r * Math.cos(w(m))).toFixed(1)}`;
  const bogen = (von, zu) => `M${pt(von, R)}A${R} ${R} 0 ${w(zu) - w(von) > Math.PI ? 1 : 0} 1 ${pt(zu, R)}`;
  const teile = tag.length ? tag.map((x) => [x.a, x.b, x.a + (x.b - x.a) * Math.min(1, x.p)]) : [[0, 1, s.art === 'ferien' ? s.pct : s.art === 'leer' ? 0 : 1]];
  const svg = el('div', { class: 'hk-ring', 'aria-hidden': 'true' });
  svg.innerHTML = `<svg viewBox="0 0 330 298">${teile.map(([x, y]) => `<path d="${bogen(x, y)}"/>`).join('')}${teile.map(([x, , v], i) => (v > x ? `<path class="an" pathLength="1" style="--n:${i}" d="${bogen(x, v)}"/>` : '')).join('')}${tag.map((x) => { const [px, py] = pt((x.a + x.b) / 2, 104).split(' '); return `<text class="${x.jetzt ? 'jetzt' : ''}" x="${px}" y="${+py + 5}">${escapeHtml(x.n.slice(0, 2))}</text>`; }).join('')}</svg>`;
  let mitte, unter;
  if (s.art === 'aus' && !offen) [mitte, unter] = ['Frei', `seit ${fmtMinutes(ende)} Uhr`];
  else if (['stunde', 'pause', 'gleich'].includes(s.art)) { const r = restZeit(bis); [mitte, unter] = [r[0], t.mins < a ? 'Schule heute' : `bis ${fmtMinutes(ende)} Uhr`]; }
  else if (s.art === 'ferien') [mitte, unter] = [String(s.big), s.unit];
  else if (s.art === 'leer') [mitte, unter] = ['Hallo', state.profile?.name || ''];
  else [mitte, unter] = offen ? [String(offen), offen === 1 ? 'Aufgabe offen' : 'Aufgaben offen'] : ['Frei', 'Nichts mehr zu tun'];
  return [el('div', { class: 'hk-rund' }, svg, el('p', { class: 'hk-mitte' }, el('b', {}, mitte), el('span', {}, unter))),
    el('div', { class: 'hk-unten' }, el('div', { class: 'hk-text' }, el('h2', { class: langesWort(s.v) > 13 ? 'lang' : '' }, s.art === 'pause' ? 'Pause' : s.art === 'gleich' ? ['Gleich ', tagFach(t)] : s.art === 'leer' ? 'Noch kein Stundenplan' : tagFach(t)),
      el('p', {}, s.art === 'pause' ? `${s.d} mit ${s.v}` : s.art === 'leer' ? 'Trag ihn ein, dann füllt sich hier dein Tag.' : s.d), s.art === 'leer' && tagPlanKnopf()), rest && el('b', { class: 'hk-rest' }, `${rest[0]} ${rest[1] === 'Stunden' ? 'Std.' : 'Min.'}`))];
}

/* ---------- 3 Satz ---------- */
// Das markierte Wort und das Satzzeichen dahinter bleiben in einer Zeile
const fest = (wort, danach) => el('span', { class: 'hk-fest' }, wort, danach);
function kopfSatz(t) {
  const { s, tag, offen, rest } = t, marke = (x, danach = '') => fest(el('span', { class: 'hk-wort jetzt', style: '--p:0' }, x), danach);
  let satz, stand = s.d;
  if (['stunde', 'pause', 'gleich'].includes(s.art)) {
    satz = tag.flatMap((x, i) => {
      const wort = el(x.jetzt ? 'button' : 'span', { class: `hk-wort ${x.jetzt ? 'jetzt' : x.war ? 'war' : ''}`, style: `--p:${x.p};--n:${i}`, ...(x.jetzt && s.l ? { type: 'button', title: 'Ausfall oder Vertretung eintragen', onclick: () => openChange(s.l, todayIso()) } : {}) }, x.n);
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
  const breit = Math.max(...satz.map((x, i) => (x.className === 'hk-fest' ? texte[i].length + 0.5 : langesWort(texte[i]))));
  return [el('p', { class: `hk-satz ${lang > 135 ? 'eng2' : lang > 90 ? 'eng' : ''}`, style: `--w:${breit}` }, satz), stand && el('p', { class: 'hk-stand' }, stand), s.art === 'leer' && tagPlanKnopf()];
}

/* ---------- Zeichnen ---------- */
const kopfBauen = (art, bild) => el('div', { class: `hk hk${art}` }, [kopfFuellstand, kopfRing, kopfSatz][art - 1](bild));
let kopfNeu = true; // nur beim ersten Zeigen bewegt sich der Kopf an seine Stelle
function renderHero(now, offen) {
  const art = heuteArt(), week = weekOf(now), wx = weatherNow(); loadWeather();
  document.documentElement.dataset.heute = art;
  $('#view-title').textContent = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const k = kopfBauen(art, tagBild(now, offen)), neben = [week && `${week}-Woche`, wx && `${wx.temp}°, ${wx.text}${wx.rain >= 60 ? ', Regenjacke mitnehmen' : ''}`].filter(Boolean).join(' · ');
  if (neben) k.prepend(el('p', { class: 'hk-neben', title: wx ? `Wetter in ${wx.place}` : null }, neben));
  if (kopfNeu && !document.body.classList.contains('logged-out')) { k.classList.add('los'); kopfNeu = false; }
  $('#today-hero').replaceChildren(k);
  tagLeiste();
}
// Die Browserleiste nimmt auf „Heute“ die Farbe des Kopfs an
function tagLeiste() {
  const m = $('meta[name="theme-color"]'), dunkel = document.documentElement.dataset.theme === 'dark';
  const breit = matchMedia('(min-width: 900px)').matches;
  m.setAttribute('content', currentView !== 'today' || breit ? (dunkel ? '#111214' : '#f5f6f7') : heuteArt() === 2 ? '#0b0b0d' : getComputedStyle(document.documentElement).getPropertyValue('--feld').trim());
}

/* ---------- Aussuchen ---------- */
// In der Vorschau steckt der Kopf in einem Knopf, darin darf kein zweiter Knopf liegen
function nurAnsehen(k) {
  k.querySelectorAll('button').forEach((b) => b.replaceWith(el('span', { class: b.className, style: b.getAttribute('style') }, b.textContent)));
  return k;
}
function heuteWahl() {
  const d = $('#dlg-heute'), bild = tagBild(new Date(), tdOffeneAufgaben());
  const karten = HEUTE_ARTEN.map(([n, name, text]) => el('button', { type: 'button', role: 'radio', 'aria-label': `${name}: ${text}`, 'aria-checked': 'false', onclick: () => { state.settings.heute = n; kopfNeu = true; save(); render(); an(); } },
    el('span', { class: 'hk-probe', 'aria-hidden': 'true', inert: true }, nurAnsehen(kopfBauen(n, bild))), el('b', {}, name)));
  const an = () => { karten.forEach((k, i) => k.setAttribute('aria-checked', String(i + 1 === heuteArt()))); $('#heute-text').textContent = HEUTE_ARTEN[heuteArt() - 1][2]; };
  $('#heute-karten').replaceChildren(...karten); an();
  if (!d.open) d.showModal();
  $('#heute-fertig').focus();
}
// Einmal von selbst fragen, danach nur noch über Profil und Einstellungen
function heuteWahlEinmal() {
  if (state.settings.heute || currentView !== 'today' || document.body.classList.contains('logged-out') || !$('#tutorial').hidden || document.querySelector('dialog[open], .age-gate:not([hidden])')) return;
  heuteWahl();
}
