/* NextClassmate – der Kopf von „Heute“: Der Tag steht als Satz da, dahinter steigt die Farbe mit der laufenden Stunde,
   und unten schließt sich der Tagesring. Alle Angaben kommen aus tagBild(). */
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
  // In der Pause und vor der Schule ist schon die nächste Stunde hervorgehoben
  if (['gleich', 'pause'].includes(s.art) && !tag.some((x) => x.jetzt)) { const n = tag.find((x) => !x.war); if (n) n.jetzt = true; }
  const ende = tag.length ? tag[tag.length - 1].b : 0;
  return { s, tag, offen, ende, mins, bis: ende - Math.max(mins, tag[0]?.a || 0), rest: s.min != null ? restZeit(s.min) : null };
}
const tagPlanKnopf = () => el('button', { type: 'button', class: 'hk-knopf', onclick: () => showView('timetable') }, 'Stundenplan eintragen');

const langesWort = (x) => Math.max(...String(x || '').split(/[\s-]+/).map((w) => w.length));

/* ---------- Füllstand: die Farbe steigt mit der Stunde ---------- */
function kopfFuell(p) {
  if (!p) return null;
  const f = el('div', { class: 'hk-fuell', 'aria-hidden': 'true', style: `--p:${Math.min(0.9, Math.max(0.08, p)).toFixed(3)};--t:-${(Date.now() / 1000 % 14).toFixed(1)}s` });
  f.innerHTML = '<svg viewBox="0 0 800 20" preserveAspectRatio="none"><path d="M0 10Q50 0 100 10T200 10T300 10T400 10T500 10T600 10T700 10T800 10V20H0Z"/></svg>';
  return f;
}

/* ---------- Tagesring: jede Stunde ein Stück, ohne Schule jede Aufgabe ---------- */
function kopfRing(t, aufgaben) {
  const { s, tag, offen, ende, rest } = t, a = tag[0]?.a || 0, schule = ['stunde', 'pause', 'gleich'].includes(s.art);
  let teile; // Anfang, Ende und wie weit gefüllt, alles von 0 bis 1
  if (schule) { const L = (m) => (m - a) / (ende - a); teile = tag.map((x) => [L(x.a), L(x.b), x.p]); }
  else if (s.art === 'ferien') teile = [[0, 1, s.pct]];
  else if (aufgaben.length) { const l = aufgaben.slice().sort((x, y) => Number(Boolean(y.fertig)) - Number(Boolean(x.fertig))); teile = l.map((x, i) => [i / l.length, (i + 1) / l.length, x.fertig ? 1 : 0]); }
  else teile = [[0, 1, 1]];
  const R = 50, luft = teile.length > 1 ? 0.012 : 0;
  const pt = (x) => { const w = x * 2 * Math.PI; return `${(60 + R * Math.sin(w)).toFixed(2)} ${(60 - R * Math.cos(w)).toFixed(2)}`; };
  const bogen = (von, zu) => (zu - von > 0.999 ? `M60 10A50 50 0 1 1 59.99 10` : `M${pt(von)}A${R} ${R} 0 ${zu - von > 0.5 ? 1 : 0} 1 ${pt(zu)}`);
  const stueck = teile.map(([x, y, p], i) => { const u = x + luft / 2, o = Math.max(u + 0.004, y - luft / 2); return [`<path d="${bogen(u, o)}"/>`, p > 0 ? `<path class="an" pathLength="1" style="--n:${i}" d="${bogen(u, u + (o - u) * p)}"/>` : '']; });
  const [gross, klein] = rest ? [rest[0], rest[1] === 'Stunden' ? 'Stunden' : rest[1]] : s.art === 'ferien' ? [String(s.big), s.big === 1 ? 'Tag frei' : 'Tage frei'] : offen ? [String(offen), 'offen'] : ['', ''];
  const ring = el('div', { class: 'hk-ring', role: 'img', 'aria-label': gross ? `${gross} ${klein}` : 'Alles erledigt' });
  ring.innerHTML = `<svg viewBox="0 0 120 120">${stueck.map((x) => x[0]).join('')}${stueck.map((x) => x[1]).join('')}</svg>`;
  ring.append(gross ? el('p', { class: gross.length > 2 ? 'lang' : '' }, el('b', {}, gross), el('span', {}, klein)) : el('p', {}, uiIcon('check')));
  // Neben dem Ring: das Wichtigste fett, der Rest klein darunter
  const d = (s.d || '').split(/\s· /);
  const [titel, ...klar] = s.art === 'pause' ? ['Pause', `${s.d} mit ${s.v}`] : s.art === 'ferien' ? (/: /.test(s.d) ? s.d.split(': ') : [s.v, s.d]) : s.art === 'gleich' ? [`bis ${s.v} beginnt`, [d[0].replace(/ bis .*/, ' Uhr'), ...d.slice(1)].join('\u00a0· ')] : schule ? [d[0], d.slice(1).join('\u00a0· ')]
    : [offen ? (offen === 1 ? 'Aufgabe offen' : 'Aufgaben offen') : 'Alles erledigt', s.d];
  const schluss = schule && tag[tag.length - 1].b > (s.l ? toMinutes(lessonTimes(s.l).end) : 0) ? `Schule aus um ${fmtMinutes(ende)} Uhr` : '';
  return el('div', { class: 'hk-unten' }, ring, el('div', { class: 'hk-text' }, el('h2', {}, titel), [...klar, schluss].filter(Boolean).map((x) => el('p', {}, x))));
}

/* ---------- Der Tag als Satz ---------- */
// Das markierte Wort und das Satzzeichen dahinter bleiben in einer Zeile
const fest = (wort, danach) => el('span', { class: 'hk-fest' }, wort, danach);
function kopfSatz(t) {
  const { s, tag, offen } = t, marke = (x, danach = '') => fest(el('span', { class: 'hk-wort jetzt', style: '--p:0' }, x), danach);
  let satz;
  if (['stunde', 'pause', 'gleich'].includes(s.art)) {
    satz = tag.flatMap((x, i) => {
      const wort = el(x.jetzt ? 'button' : 'span', { class: `hk-wort ${x.jetzt ? 'jetzt' : x.war ? 'war' : ''}`, style: `--p:${x.p};--n:${i}`, ...(x.jetzt && s.l ? { type: 'button', title: 'Ausfall oder Vertretung eintragen', onclick: () => openChange(s.l, todayIso()) } : {}) }, x.n);
      const danach = i < tag.length - 2 ? ',' : i === tag.length - 2 ? '' : '.';
      return [x.jetzt ? fest(wort, danach) : wort, x.jetzt ? '' : danach, i === tag.length - 2 ? ' und ' : ' '];
    });
    satz.push(offen ? `Dann noch ${aufgabenWort(offen)}.` : 'Dann hast du frei.');
  } else if (s.art === 'ferien') satz = [marke(s.v, '.'), ' ', s.big === 1 ? 'Heute ist der letzte freie Tag.' : `Noch ${zahlwort(s.big)} Tage frei.`];
  else if (s.art === 'leer') { satz = [`Hallo${state.profile?.name ? ` ${state.profile.name}` : ''}. Womit fangen wir `, marke('heute'), ' an?']; }
  else {
    const vorn = s.art === 'aus' ? 'Schule geschafft. ' : /fällt aus/.test(s.v) ? 'Heute fällt alles aus. ' : `${new Date().toLocaleDateString('de-DE', { weekday: 'long' })}, kein Unterricht. `;
    satz = offen ? [vorn, 'Noch ', marke(aufgabenWort(offen), '.')] : [vorn, 'Du hast ', marke('frei', '.')];
  }
  const texte = satz.map((x) => (typeof x === 'string' ? x : x.textContent)), lang = texte.join('').length;
  // Das längste Wort muss in eine Zeile passen, sonst wird der ganze Satz etwas kleiner
  const breit = Math.max(...satz.map((x, i) => (x.className === 'hk-fest' ? texte[i].length + 0.5 : langesWort(texte[i]))));
  return [el('p', { class: `hk-satz ${lang > 135 ? 'eng2' : lang > 62 ? 'eng' : ''}`, style: `--w:${breit}` }, satz), s.art === 'leer' && tagPlanKnopf()];
}

/* ---------- Zeichnen ---------- */
function kopfBauen(bild, aufgaben) {
  const { s } = bild, p = ['stunde', 'ferien'].includes(s.art) ? s.pct : 0;
  return el('div', { class: 'hk' }, kopfFuell(p), el('div', { class: 'hk-oben' }, kopfSatz(bild)), s.art !== 'leer' && kopfRing(bild, aufgaben));
}
let kopfNeu = true; // nur beim ersten Zeigen bewegt sich der Kopf an seine Stelle
function renderHero(now, aufgaben) {
  const week = weekOf(now), wx = weatherNow(); loadWeather();
  $('#view-title').textContent = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const k = kopfBauen(tagBild(now, aufgaben.filter((x) => !x.fertig).length), aufgaben), neben = [week && `${week}-Woche`, wx && `${wx.temp}°, ${wx.text}${wx.rain >= 60 ? ', Regenjacke mitnehmen' : ''}`].filter(Boolean).join(' · ');
  if (neben) $('.hk-oben', k).prepend(el('p', { class: 'hk-neben', title: wx ? `Wetter in ${wx.place}` : null }, neben));
  if (kopfNeu && !document.body.classList.contains('logged-out')) { k.classList.add('los'); kopfNeu = false; }
  $('#today-hero').replaceChildren(k);
  tagLeiste();
}
// Die Browserleiste nimmt auf „Heute“ die Farbe des Kopfs an
function tagLeiste() {
  const m = $('meta[name="theme-color"]'), dunkel = document.documentElement.dataset.theme === 'dark';
  const breit = matchMedia('(min-width: 900px)').matches;
  m.setAttribute('content', currentView !== 'today' || breit ? (dunkel ? '#111214' : '#f5f6f7') : getComputedStyle(document.documentElement).getPropertyValue('--feld').trim());
}
