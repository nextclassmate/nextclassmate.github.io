/* NextClassmate – „Heute“ als Kacheln wie auf „Tools“: Jede Zeichnung zeigt echte Werte des Tages.
   Alle Angaben zum Tag kommen aus tagBild(), die Zeichenklassen stehen in bilder.js. */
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
/* ---------- Oben: eine Uhr, der gelbe Teil ist die Zeit, die noch bleibt ---------- */
const hkOrt = (r, min) => { const w = (min / 60) * 2 * Math.PI - Math.PI / 2; return `${(92 + r * Math.cos(w)).toFixed(1)} ${(88 + r * Math.sin(w)).toFixed(1)}`; };
function hkUhr(mins, rest) {
  const m = mins % 60, h = (mins / 60) % 12 * 5, striche = biReihe(12, (i) => `M${hkOrt(56, i * 5)}L${hkOrt(i % 3 ? 60 : 50, i * 5)}`);
  const teil = rest > 0 && rest < 60 ? `<path class="fg pop" style="--n:3" d="M92 88L${hkOrt(64, m)}A64 64 0 ${rest > 30 ? 1 : 0} 1 ${hkOrt(64, m + rest)}Z"/>` : '';
  return `<circle class="fw" cx="92" cy="88" r="70"/>${teil}<path class="ls" style="stroke-width:4" d="${striche}"/><path class="ls" style="stroke-width:9" d="M92 88L${hkOrt(33, h)}"/><path class="ls" style="stroke-width:6" d="M92 88L${hkOrt(52, m)}"/><circle class="fs" cx="92" cy="88" r="7"/>`;
}
function hkJetzt(bild) {
  const { s, rest, offen, mins } = bild, breit = (grund, svg) => { const b = biBild([grund, ''], 'breit'); b.innerHTML = `<svg viewBox="0 0 360 176">${svg}</svg>`; return b; };
  const kachel = (b, titel, text, auf) => el('button', { type: 'button', class: 'to-karte hk-breit', onclick: auf }, b, el('b', {}, titel), text && el('small', {}, text));
  const zahl = (n, w1, w2 = '') => `<text class="hk-zahl" x="188" y="${w2 ? 92 : 98}">${n}</text><text class="hk-wort" x="190" y="${w2 ? 120 : 128}">${w1}</text>${w2 ? `<text class="hk-wort" style="font-weight:500;opacity:.85" x="190" y="143">${w2}</text>` : ''}`;
  if (rest && s.min != null) {
    const titel = s.art === 'pause' ? 'Pause' : s.v, text = s.art === 'pause' ? `Danach ${s.v}${s.room ? `, ${s.room}` : ''}` : s.d.replace(/\u00a0?· /g, ', ').replace(/^bis (.*?) Uhr, (.*?)(, .*)?$/, '$2, bis $1 Uhr');
    return kachel(breit('b', `${hkUhr(mins, s.min)}${zahl(rest[0], rest[1], s.art === 'gleich' ? 'bis es losgeht' : s.art === 'pause' ? 'Pause' : 'bis zum Ende')}`), titel, text, () => (s.l ? openChange(s.l, todayIso()) : showView('timetable')));
  }
  const sonne = `<g transform="translate(-28 -4)">${BILDER.spanisch[1].replace('M0 104H240V180H0Z', 'M-1200 104H1600V1200H-1200Z')}</g>`;
  if (s.art === 'ferien') return kachel(breit('s', `${sonne}${zahl(s.big, s.big === 1 ? 'Tag frei' : 'Tage frei').replace('y="98"', 'y="84"').replace('y="128"', 'y="140"')}`), s.v, s.d, () => showView('homework'));
  if (s.art === 'leer') return kachel(breit('b', `<g transform="translate(60 -4)">${BILDER.foto[1]}</g>`), 'Stundenplan eintragen', 'Am schnellsten mit einem Foto', () => showView('timetable'));
  return kachel(mins >= 1080 || s.art === 'aus' && mins >= 960 ? breit('s', `<g transform="translate(60 -2)">${BILDER.morgen[1]}</g>`) : breit('s', `<g transform="translate(60 -4)">${BILDER.spanisch[1].replace('M0 104H240V180H0Z', 'M-1200 104H1600V1200H-1200Z')}</g>`), s.v, s.d, () => showView('timetable'));
}

/* ---------- Kleine Kacheln ---------- */
// Stundenplan: ein Balken pro Stunde, vorbei grau, jetzt gelb, danach in der Erkennungsfarbe
function hkPlan(tag) {
  const n = Math.min(7, tag.length), h = Math.min(30, (148 - (n - 1) * 6) / n), y0 = 90 - (n * h + (n - 1) * 6) / 2;
  return biReihe(n, (i) => `<rect class="${tag[i][2]} pop" style="--n:${i}" x="34" y="${(y0 + i * (h + 6)).toFixed(1)}" width="${(172 * tag[i][1]).toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(7, h / 3).toFixed(1)}"/>`);
}
function hkKalender(e) {
  const d = parseIso(e.date), tag = d.toLocaleDateString('de-DE', { weekday: 'long' });
  return ['s', `<rect class="fw" x="58" y="26" width="124" height="134" rx="14"/><path class="fb" d="M72 26H168A14 14 0 0 1 182 40V64H58V40A14 14 0 0 1 72 26Z"/><path class="lg" style="stroke-width:8" d="M88 16V36M152 16V36"/><text x="120" y="56" style="font-size:16px">${tag}</text><text class="fs" x="120" y="136" style="font-size:66px;font-weight:800;letter-spacing:-.05em">${d.getDate()}</text>`];
}
function hkNoten(l, zahl, scale) {
  const n = l.map((x) => x.n), lo = Math.min(...n), hi = Math.max(...n), spanne = hi - lo || 1, netz = biReihe(8, (i) => `M${30 * (i + 1)} 0V180`) + biReihe(5, (i) => `M0 ${30 * (i + 1)}H240`);
  const p = l.map((x, i) => [24 + i / Math.max(1, l.length - 1) * 178, 36 + (scale === 'punkte' ? hi - x.n : x.n - lo) / spanne * 62]), e = p[p.length - 1];
  // Glatte Linie durch die Mitten zwischen zwei Punkten
  const linie = p.length < 3 ? `M${p.map((q) => q.join(' ')).join('L')}` : `M${p[0].join(' ')}${p.slice(1, -1).map((q, i) => `Q${q.join(' ')} ${(q[0] + p[i + 2][0]) / 2} ${(q[1] + p[i + 2][1]) / 2}`).join('')}L${e.join(' ')}`;
  return ['s', `<path style="stroke:#1c202b;stroke-width:1" d="${netz}"/>${l.length > 1 ? `<path class="lb zug" pathLength="1" style="stroke-width:7" d="${linie}"/>` : ''}<circle class="fw pop" style="--n:7" cx="${e[0]}" cy="${e[1]}" r="8"/><text x="120" y="158" style="font-size:34px;font-weight:780;letter-spacing:-.04em">${zahl}</text>`];
}
function hkLernzeit() {
  const mon = mondayOf(new Date()), z = Array.from({ length: 7 }, (_, i) => (state.stats[iso(addDays(mon, i))] || {}).focusMin || 0), max = Math.max(LERNZIEL, ...z), heute = weekdayIndex(new Date());
  return [z.reduce((a, b) => a + b, 0), ['b', biReihe(7, (i) => { const h = Math.max(8, z[i] / max * 112); return `<rect class="${i === heute ? 'fg' : 'fw'} ${z[i] || i === heute ? '' : 'blass'} pop" style="--n:${i}" x="${27 + i * 27}" y="${146 - h}" width="18" height="${h}" rx="6"/>`; })]];
}
function hkListe(l) { // die ersten drei Aufgaben als Zeilen auf Papier, erledigte mit Haken
  return ['w', `<path class="linien" d="M0 48H240M0 92H240M0 136H240"/>${biReihe(3, (i) => { const y = 38 + i * 52, x = l[i]; if (!x) return ''; const w = Math.min(122, 46 + (x.t || '').length * 3.2);
    return `${x.fertig ? `<rect class="fb pop" style="--n:${i * 2}" x="34" y="${y - 14}" width="28" height="28" rx="7"/>${biHaken(48, y, .72)}` : `<rect class="ls pop" style="--n:${i * 2};stroke-width:4.5" x="36" y="${y - 12}" width="24" height="24" rx="6"/>`}<path class="${x.fertig ? 'lb' : 'ls'}" style="stroke-width:7${x.fertig ? ';opacity:.35' : ''}" d="M82 ${y}H${82 + w}"/>`; })}`];
}

function hkSeite(bild, aufgaben, land) {
  // Die Kacheln brauchen Dateien, die nach app.js laden; bis dahin steht schon die Uhr da
  if (typeof premiumAuf !== 'function') return el('div', { class: 'to-gross' }, hkJetzt(bild));
  const { s, tag, ende, offen } = bild, wenn = [], k = (...a) => wenn.push(biKachel(...a));
  if (s.dann) k(biFach(s.dann.v), s.dann.v, `${s.dann.start} Uhr${s.dann.room ? `, ${s.dann.room}` : ''}`, () => openChange(s.dann.l, todayIso()));
  if (aufgaben.length) k(hkListe([...aufgaben.filter((x) => x.fertig).slice(0, offen > 1 ? 1 : 2), ...aufgaben.filter((x) => !x.fertig)]), offen ? `${offen} ${offen === 1 ? 'Aufgabe' : 'Aufgaben'}` : 'Alles erledigt', offen ? 'Noch zu tun' : 'Keine Aufgabe ist offen', () => showView('homework'));
  const e = state.events.filter((x) => x.date >= todayIso()).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (e) k(hkKalender(e), [e.subject, EVENT_TYPES[e.type] || 'Termin'].filter(Boolean).join(': '), drWann(e.date).replace(/^./, (c) => c.toUpperCase()), () => viewTest(e));
  if (tag.length) { const da = tag.filter((x) => !x.war).length, lang = Math.max(...tag.map((x) => x.b - x.a)); k(['s', hkPlan(tag.map((x) => [0, .55 + .45 * (x.b - x.a) / lang, x.war ? 'fx' : x.jetzt ? 'fg' : 'fb']))], 'Stundenplan', da ? `Schule aus um ${fmtMinutes(ende)} Uhr` : 'Für heute geschafft', () => showView('timetable')); }
  const karten = decks().reduce((x, d) => x + dueCards(d).length, 0);
  if (karten) k('karten', 'Karteikarten', `${karten} ${karten === 1 ? 'ist' : 'sind'} heute dran`, () => startLearn(decks(), false));
  const scale = gradeScale(), avg = gradeSubjects().map((f) => subjectAverage(f).avg).filter((x) => x != null), l = schnittVerlauf();
  if (s.art === 'leer') {
    // Noch nichts eingerichtet: die häufigsten Wünsche, für die man vorher nichts eintragen muss
    k('lernen', 'Etwas nachschlagen', 'Thema eingeben, Erklärung lesen', () => sucheAuf());
    k('probieren', 'Üben', 'Aufgaben, Quiz und Vokabeln', () => showView('ueben'));
    if (!aufgaben.length) k('aufgaben', 'Hausaufgabe aufschreiben', 'Damit du sie nicht vergisst', () => openHomework());
  } else if (!avg.length) k('funktion', 'Noten', 'Trag deine erste Note ein', () => showView('grades'));
  if (avg.length && l.length) k(hkNoten(l, fmtAvg(mean(avg), scale), scale), 'Noten', scale === 'punkte' ? 'Dein Punkteschnitt' : 'Dein Schnitt', () => showView('grades'));
  const [min, bal] = hkLernzeit(); if (s.art !== 'leer' || min) k(bal, 'Lernzeit', min ? `${fmtDuration(min)} diese Woche` : 'Diese Woche noch nichts', () => showView('fokus'));
  const [titel, text, auf, kurz] = schnellAngebot(); k('morgen', ...(kurz || [titel, text]), auf);
  return el('div', { class: 'to-gross' }, !land && hkJetzt(bild), wenn);
}

/* ---------- Zeichnen ---------- */
let kopfNeu = true; // nur beim ersten Zeigen bewegen sich die Bilder
function renderHero(now, aufgaben) {
  const week = weekOf(now), wx = weatherNow(); loadWeather();
  $('#view-title').textContent = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const neben = [week && `${week}-Woche`, wx && `${wx.temp}°, ${wx.text}${wx.rain >= 60 ? ', Regenjacke mitnehmen' : ''}`].filter(Boolean).join(' · ');
  const bild = tagBild(now, aufgaben.filter((x) => !x.fertig).length), mitWahl = MIT_PREMIUM && typeof premiumAuf === 'function' && bild.s.art !== 'leer', land = mitWahl && lsAn(), k = hkSeite(bild, aufgaben, land);
  if (kopfNeu && typeof premiumAuf === 'function' && !document.body.classList.contains('logged-out')) { $$('.to-karte', k).forEach((x) => x.classList.add('los')); kopfNeu = false; }
  // Rechts wählt man zwischen Uhr und Landschaft (landschaft.js)
  $('#today-hero').replaceChildren(...[el('div', { class: 'hk-kopf' }, el('div', {}, el('h2', {}, hallo(bild.mins)), neben && el('p', {}, neben)), mitWahl && lsWahl()), land && lsKopf(bild, aufgaben), k].filter(Boolean));
  tagLeiste();
}
// Die Browserleiste hat die Farbe der Seite darunter
function tagLeiste() {
  const dunkel = document.documentElement.dataset.theme === 'dark';
  $('meta[name="theme-color"]').setAttribute('content', document.documentElement.style.getPropertyValue('--bg') || (document.documentElement.classList.contains('nacht') ? '#07080c' : dunkel ? '#111214' : '#f5f6f7'));
}
