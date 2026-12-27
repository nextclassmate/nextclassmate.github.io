/* NextClassmate – „Heute“ zum Aussuchen: großes Bild, Bücherregal, Schulhaus, riesige Zahl und Nico. Der Satz steht in tag.js, die Berge in landschaft.js.
   Alle bekommen dieselben Angaben aus tagBild() und zeichnen flach wie die Kacheln (bilder.js, Klassen f… und l…). */
'use strict';

const TB_ARTEN = ['bild', 'regal', 'haus', 'zahl', 'nico'];
// Nico ist die Voreinstellung. Wer den Satz ausgesucht hat, hat 'satz' gespeichert.
const tbArt = () => { const a = state.settings.heuteBild; return a === 'satz' ? '' : TB_ARTEN.includes(a) ? a : 'nico'; };
const tbSchmal = () => matchMedia('(max-width: 560px)').matches;
// Schriftgröße, mit der ein Text in die Breite passt
const tbPasst = (text, breite, gross) => Math.min(gross, breite / (Math.max(1, String(text).length) * 0.58));
const tbText = (x, y, s, t, cls, mehr = '') => `<text x="${x}" y="${y}" class="${cls}" style="font-size:${s.toFixed(1)}px" ${mehr}>${escapeHtml(String(t))}</text>`;

/* ---------- Was alle zeigen ---------- */
function tbDaten({ s, tag, offen, rest }) {
  const unterwegs = ['stunde', 'pause', 'gleich'].includes(s.art), dran = tag.findIndex((x) => x.jetzt), an = !unterwegs ? -1 : dran >= 0 ? dran : tag.findIndex((x) => !x.war);
  const d = { art: s.art, tag, an, l: s.art === 'stunde' ? s.l : null, z3: '', p: 1 }, noch = rest && `Noch ${rest.join(' ')}`, [bis, ...wo] = String(s.d || '').split(/\s· /);
  if (s.art === 'stunde') Object.assign(d, { titel: s.v, z1: `${noch}, ${bis}`, z2: wo.join(' · '), z3: tag[an + 1] ? `Danach ${tag[an + 1].n}` : 'Danach ist Schluss', bild: biFach(s.v), zahl: rest[0], wort: rest[1], p: 1 - (tag[an]?.p || 0) });
  else if (s.art === 'pause') Object.assign(d, { titel: 'Pause', z1: noch, z2: `${s.d} mit ${s.v}`, bild: biFach(s.v), zahl: rest[0], wort: rest[1] });
  else if (s.art === 'gleich') Object.assign(d, { titel: s.v, z1: `Beginnt in ${rest.join(' ')}`, z2: s.d, bild: biFach(s.v), zahl: rest[0], wort: `${rest[1]} bis` });
  else if (s.art === 'ferien') Object.assign(d, { titel: s.v, z1: s.big === 1 ? 'Heute ist der letzte freie Tag' : `Noch ${s.big} Tage frei`, z2: s.big === 1 ? '' : s.d, bild: 'spanisch', zahl: String(s.big), wort: s.big === 1 ? 'Tag' : 'Tage', p: 1 - (s.pct || 0) });
  else Object.assign(d, { titel: s.art === 'aus' ? 'Geschafft' : 'Frei', z1: offen ? `Noch ${aufgabenWort(offen)}` : 'Alles erledigt', z2: s.d, bild: s.art === 'frei' ? 'spanisch' : offen ? 'aufgaben' : 'morgen', zahl: String(offen), wort: offen === 1 ? 'Aufgabe' : 'Aufgaben' });
  if (d.p > 0) d.p = Math.max(0.04, Math.min(1, d.p));
  return d;
}
function tbKopf(d) {
  const lang = Math.max(...d.titel.split(/[\s-]+/).map((w) => w.length));
  return el('div', { class: 'tb-text' }, el(d.l ? 'button' : 'p', { class: 'tb-titel', style: `--w:${lang}`, ...(d.l ? { type: 'button', title: 'Ausfall oder Vertretung eintragen', onclick: () => openChange(d.l, todayIso()) } : {}) }, d.titel),
    el('p', { class: 'tb-z1' }, d.z1), d.z2 && el('p', { class: 'tb-z2' }, d.z2), d.z3 && el('p', { class: 'tb-z2 tb-z3' }, d.z3));
}
const tbSvg = (cls, b, h, inhalt) => { const x = el('div', { class: `tb-szene bi ${cls}`, 'aria-hidden': 'true' }); x.innerHTML = `<svg viewBox="0 0 ${b} ${h}">${inhalt}</svg>`; return x; };
// Der ganze Tag für Vorlesehilfen, im Bild steht er nur gezeichnet
const tbVorlesen = (d) => d.tag.length > 0 && el('p', { class: 'tb-lesen' }, `Heute: ${d.tag.map((x) => `${fmtMinutes(x.a)} ${x.n}`).join(', ')}`);

/* ---------- 1: das Fach als großes Bild, darunter der Tag ---------- */
function tbBild(d) {
  const [grund, zeichnung] = BILDER[d.bild] || BILDER.fach, frei = d.bild === 'spanisch' && d.art !== 'stunde' && d.art !== 'gleich' && d.art !== 'pause';
  // An freien Tagen geht die Sonne über dem Meer auf, das bis an beide Ränder reicht
  const svg = frei ? zeichnung.replace('M0 104H240V180H0Z', 'M-1600 104H800V600H-1600Z') : zeichnung, reihe = el('ol', { class: 'tb-reihe', style: `--n:${d.tag.length}` }, d.tag.map((x, i) => el('li', { class: i === d.an ? 'an' : x.war ? 'war' : '' }, biBild(biFach(x.n)), el('span', {}, el('time', {}, fmtMinutes(x.a)), ' ', x.n))));
  return [grund, el('div', { class: 'tb-oben' }, tbSvg(`tb-gross ${frei ? 'tb-meer' : d.bild === 'kunst' ? 'tb-voll' : ''}`, 240, 180, svg), tbKopf(d)), d.tag.length > 0 && reihe];
}

/* ---------- 2: jede Stunde ein Buch ---------- */
function tbRegal(d) {
  const B = 640, H = 300, liegt = d.tag.filter((x) => x.war), steht = d.tag.filter((x) => !x.war), lb = liegt.length ? (steht.length ? 220 : 330) : 0; let s = '';
  const lh = Math.min(46, 250 / Math.max(1, liegt.length));
  liegt.forEach((x, i) => { const y = H - (i + 1) * lh, dx = [0, 12, 4, 16][i % 4], hell = i % 2 === 0, f = tbPasst(x.n, lb - 110, lh * 0.5);
    s += `<g class="pop" style="--n:${i}"><rect class="${hell ? 'fw' : 'fs'}" x="${dx}" y="${y + 1}" width="${lb - 16}" height="${lh - 2}" rx="3"/><path class="${hell ? 'lb' : 'lw'}" style="stroke-width:3" d="M${dx + 16} ${y + 3}V${y + lh - 3}M${dx + 23} ${y + 3}V${y + lh - 3}"/>${tbText(dx + 38, y + lh / 2 + f * 0.36, f, x.n, hell ? 'fb' : 'fw')}<path class="${hell ? 'lb' : 'lw'}" style="stroke-width:4.500" d="M${lb + dx - 52} ${y + lh / 2}l7 7 13 -15"/></g>`; });
  if (steht.length) {
    const platz = B - lb - 12, w = Math.min(92, (platz - steht.length * 4) / steht.length), hoch = [252, 216, 238, 206, 246], x0 = B - steht.length * (w + 4);
    steht.forEach((x, i) => { const an = d.tag[d.an] === x, h = hoch[(i + liegt.length) % 5], f = tbPasst(x.n, h - 72, Math.min(34, w * 0.52)), dunkel = !an && i % 2 === 1, st = dunkel ? 'lw' : 'ls', k = an ? 'fg' : dunkel ? 'fs' : 'fw';
      s += `<g transform="translate(${(x0 + i * (w + 4)).toFixed(1)} ${H})"><g class="buch ${an ? 'an' : ''}" style="--n:${i}"><rect class="${k}" y="${-h}" width="${w}" height="${h}" rx="3"/><path class="${st}" style="stroke-width:3;stroke-linecap:butt" d="M0 ${22 - h}H${w}M0 ${30 - h}H${w}M0 -20H${w}"/><text class="${dunkel ? 'fw' : 'fs'}" transform="translate(${(w / 2 + f * 0.35).toFixed(1)} -36) rotate(-90)" style="font-size:${f.toFixed(1)}px">${escapeHtml(x.n)}</text></g></g>`; });
  }
  // Ohne offene Stunden stehen eine Pflanze und ein paar Bücher ohne Namen im Regal
  if (!steht.length) {
    const x = liegt.length ? 400 : 60;
    s += `<g transform="translate(${x + (liegt.length ? 20 : 340)} ${H - 172}) "><g class="tb-blatt"><path class="fg" d="M90 96C52 96 28 74 24 38C64 38 88 60 90 96Z"/><path class="fw" d="M92 78C92 46 114 24 154 20C156 58 132 78 92 78Z"/><path class="lw" style="stroke-width:7" d="M90 128V74"/></g><path class="fs" d="M44 116H136L124 172H56Z"/></g>`;
    if (!liegt.length) ['fw', 'fs', 'fg', 'fs', 'fw'].forEach((f, i) => { const h = [214, 246, 196, 230, 252][i]; s += `<g class="buch" style="--n:${i}"><rect class="${f}" x="${x + i * 58}" y="${H - h}" width="54" height="${h}" rx="3"/><path class="${f === 'fs' ? 'lw' : 'ls'}" style="stroke-width:3;stroke-linecap:butt" d="M${x + i * 58} ${H - h + 22}h54m0 8h-54M${x + i * 58} ${H - 20}h54"/></g>`; });
  }
  const becher = tbSvg('tb-becher', 64, 124, '<path class="lg" style="stroke-width:7" d="M22 66L16 12M34 66L38 6M46 66L56 18"/><path class="ls" style="stroke-width:7" d="M38 6V12"/><path class="fw" d="M4 64H62L54 124H12Z"/>');
  return ['b', tbKopf({ ...d, z3: '' }), tbSvg('tb-regal', B, H, s), becher, el('i', { class: 'tb-brett' })];
}

/* ---------- 3: jede Stunde ein Fenster ---------- */
function tbHaus(d) {
  const klein = tbSchmal(), B = 620, H = 372, x0 = 15, breit = 590, top = 122, n = d.tag.length, felder = Math.max(6, n + (n % 2)), sp = felder / 2, luecke = 14, w = (breit - 44 - (sp - 1) * luecke) / sp, fh = (H - top - 28) / 2, schrift = klein ? 21 : 15, gh = fh - (klein ? 34 : 28);
  let s = `<rect class="fw" x="${x0}" y="${top}" width="${breit}" height="${H - top}"/><path class="fs" d="M1 ${top - 14}H619V${top}H1Z"/><path class="fw" d="M206 ${top - 14}L310 18L414 ${top - 14}Z"/><path class="ls" style="stroke-width:12" d="M194 ${top - 9}L310 12L426 ${top - 9}"/>`;
  const jetzt = nowMinutes(), zeiger = (grad, l, b) => `<path class="ls" style="stroke-width:${b}" d="M310 72V${72 - l}" transform="rotate(${grad} 310 72)"/>`;
  s += `<circle class="fg" cx="310" cy="72" r="28"/><circle class="ls" style="stroke-width:5" cx="310" cy="72" r="28"/>${zeiger(jetzt / 2, 13, 5)}${zeiger(jetzt % 60 * 6, 20, 3.5)}`;
  s += `<path class="ls" style="stroke-width:5" d="M56 ${top - 14}V28"/><path class="fg tb-fahne" d="M58 28H110L98 43L110 58H58Z"/>`;
  for (let i = 0; i < felder; i++) {
    const x = x0 + 22 + (i % sp) * (w + luecke), y = top + 16 + (i >= sp ? fh : 0), v = d.tag[i], an = i === d.an, fx = x.toFixed(1), mitte = (x + w / 2).toFixed(1);
    if (!v && i === felder - 1) { const tw = Math.min(w, 96), tx = x + (w - tw) / 2; s += `<path class="fs" d="M${tx} ${y}H${tx + tw}V${H}H${tx}Z"/><path class="lw" style="stroke-width:4;stroke-linecap:butt" d="M${tx + tw / 2} ${y}V${H}"/><circle class="fg" cx="${tx + tw / 2 - 10}" cy="${y + 62}" r="4"/><circle class="fg" cx="${tx + tw / 2 + 10}" cy="${y + 62}" r="4"/>`; continue; }
    if (an) { const [, z] = BILDER[biFach(v.n)] || BILDER.fach; s += `<rect class="fg tb-licht" x="${fx}" y="${y}" width="${w.toFixed(1)}" height="${gh}"/><svg class="tb-drin" x="${fx}" y="${y + 6}" width="${w.toFixed(1)}" height="${gh - 12}" viewBox="0 0 240 180">${z}</svg>`; }
    else s += `<rect class="${v && !v.war ? 'fs' : 'tb-leer'}" x="${fx}" y="${y}" width="${w.toFixed(1)}" height="${gh}"/><path class="lw" style="stroke-width:5;stroke-linecap:butt" d="M${mitte} ${y}V${y + gh}M${fx} ${y + gh * 0.45}h${w.toFixed(1)}"/>`;
    s += `<path class="fs" d="M${x - 5} ${y + gh}h${w + 10}v5h${-w - 10}Z"/>`;
    if (v) { const t = klein ? subjectShort(v.n) : `${fmtMinutes(v.a)} ${v.n}`; s += tbText(fx, y + gh + (klein ? 25 : 21), tbPasst(t, w + 6, schrift), t, v.war ? 'tb-fern' : 'fs'); }
  }
  return ['b', tbKopf(d), tbSvg('tb-haus', B, H, s), el('i', { class: 'tb-brett' })];
}

/* ---------- 4: die Minuten als riesige Zahl, die leer läuft ---------- */
function tbZahl(d) {
  const fertig = d.zahl === '0', ziffern = d.zahl.replace(/\D/g, '').length, b = fertig ? 300 : ziffern * 262 + (d.zahl.includes(':') ? 120 : 0) + 24, H = 330, y = H * (1 - d.p), name = fertig ? 'geschafft' : d.art === 'stunde' || d.art === 'gleich' || d.art === 'ferien' ? d.titel : d.art === 'pause' ? 'Pause' : 'offen', wort = fertig ? 'Alles' : d.wort;
  const id = `tb-z${Math.random().toString(36).slice(2, 8)}`, form = fertig ? '<path d="M20 176L112 268L280 62" class="tb-hakenform"/>' : `<text x="-8" y="322" class="tb-ziffern">${escapeHtml(d.zahl)}</text>`;
  const zahl = fertig ? `<g class="tb-haken">${form}</g>` : `<defs><clipPath id="${id}">${form}</clipPath></defs><g clip-path="url(#${id})"><rect class="tb-rest" x="-20" y="-20" width="${b + 40}" height="${H + 40}"/><g class="tb-stand"><rect class="fb" x="-20" y="${y.toFixed(1)}" width="${b + 40}" height="${H + 40}"/>${d.p < 1 ? `<rect class="fg" x="-20" y="${(y - 3).toFixed(1)}" width="${b + 40}" height="6"/>` : ''}</g></g>`;
  // Hochkant stehen die Wörter gedreht neben der Zahl, quer daneben
  const g = (t) => tbPasst(t, 316, 58), dreh = `<g class="tb-dreh" transform="translate(${b + 64} 326) rotate(-90)">${tbText(0, 0, g(wort), wort, 'fw')}${tbText(0, 62, g(name), name, 'fg')}</g>`;
  const quer = el('div', { class: 'tb-text' }, el(d.l ? 'button' : 'p', { class: 'tb-titel', style: `--w:${Math.max(name.length, wort.length)}`, ...(d.l ? { type: 'button', title: 'Ausfall oder Vertretung eintragen', onclick: () => openChange(d.l, todayIso()) } : {}) }, wort, el('b', {}, name)),
    el('p', { class: 'tb-z2' }, d.art === 'stunde' ? [d.z1.split(', ').pop(), d.z2].filter(Boolean).join(' · ') : [d.art === 'frei' || (d.art === 'aus' && !fertig) ? d.titel : '', d.z2].filter(Boolean).join('. ')), d.z3 && el('p', { class: 'tb-z2' }, d.z3));
  const reihe = el('ol', { class: 'tb-linie' }, d.tag.map((x, i) => el('li', { class: i === d.an ? 'an' : x.war ? 'war' : '', style: `--p:${x.jetzt ? x.p : 0}` }, x.n)));
  return ['s', el('div', { class: 'tb-oben' }, tbSvg('tb-zahl', b, H, zahl), tbSvg('tb-zahl tb-hoch', b + 146, H, zahl.replaceAll(id, `${id}h`) + dreh), quer), d.tag.length > 0 && reihe];
}

/* ---------- 5: Nico zeigt auf die Stunde, die gerade läuft ---------- */
// Auf Navy wäre der normale Pullover nicht zu sehen, deshalb ist er hier heller. Eine selbst gewählte Farbe bleibt.
const tbPulli = () => { const p = nicoPulli(); return p.id === 'p-blau' ? { ...p, f: 'brightness(1.25) saturate(1.05)' } : p; };
function tbNico(d) {
  const pose = d.art === 'pause' ? 'fokus' : d.an >= 0 ? 'zeigt' : d.art === 'aus' ? 'jubelt' : 'schlaeft';
  // Die Liste rückt weiter, damit die laufende Stunde immer auf Höhe der Hand steht
  const liste = d.an >= 0 && el('ol', { class: 'tb-tafel', style: `--an:${d.an}`, 'aria-hidden': 'true' }, d.tag.map((x, i) => el('li', { class: i === d.an ? 'an' : x.war ? 'war' : '', style: `--n:${i}` }, el('time', {}, fmtMinutes(x.a)), el('span', {}, x.n))));
  return ['b', tbKopf({ ...d, z3: '' }), el('div', { class: `tb-buehne ${liste ? '' : 'allein'}` }, nicoBild(pose, { cls: 'tb-nico', gross: true, pulli: tbPulli() }), liste)];
}

const TB_BAU = { bild: tbBild, regal: tbRegal, haus: tbHaus, zahl: tbZahl, nico: tbNico };
function tbHeute(bild, art, neben) {
  const d = tbDaten(bild), [grund, ...teile] = TB_BAU[art](d);
  return el('div', { class: `hs tb tb-a-${art} tb-${grund}` }, neben && el('p', { class: 'hs-neben' }, neben), twKnopf(true), teile, tbVorlesen(d));
}
// Bei vielen Stunden rollt die Reihe auf dem Handy, die laufende Stunde ist immer zu sehen
function tbZeigAktiv() { const r = $('#today-hero .tb-reihe'), a = r?.querySelector('.an'); if (a && r.scrollWidth > r.clientWidth) r.scrollLeft = a.offsetLeft - 16; }

/* ---------- Aussuchen ---------- */
function twKnopf(klein) {
  return el('button', { type: 'button', class: `tw-knopf ${klein ? 'klein' : ''}`, 'aria-label': 'Ansicht von „Heute“ aussuchen', title: 'Ansicht aussuchen', onclick: twAuf }, uiIcon('layout-grid'), !klein && 'Ansicht');
}
function twAuf() {
  const t = (n, a, b, war, jetzt, p) => ({ n, a, b, war, jetzt, p }), probe = tbDaten({ s: { art: 'stunde', v: 'Englisch', d: 'bis 09:35 Uhr · Raum 102', dann: { v: 'Mathe' } }, offen: 2, rest: ['23', 'Minuten'], tag: [t('Deutsch', 480, 525, true, false, 1), t('Englisch', 530, 575, false, true, 0.5), t('Mathe', 595, 640), t('Kunst', 645, 690), t('Bio', 710, 755)] });
  const land = MIT_PREMIUM && typeof lsAn === 'function', jetzt = land && lsAn() ? 'land' : tbArt(), dlg = el('dialog', { class: 'tw', 'aria-labelledby': 'tw-titel' });
  const nimm = (v) => { state.settings.heuteBild = v || 'satz'; save(); kopfNeu = true; dlg.close(); if (currentView === 'today') { renderToday(); scrollTo(0, 0); } else showView('today'); };
  const karte = (v, name, text, bild, tun) => el('button', { type: 'button', class: 'tw-karte', 'aria-pressed': String(v === jetzt), onclick: tun || (() => nimm(v)) }, bild, el('span', {}, el('b', {}, name), v === 'land' && !hatPremium() && pmZeichen(true)), el('small', {}, text));
  const mini = (art) => { const [g, ...x] = TB_BAU[art](probe), szene = x.flatMap((e) => (e && e.matches?.('.tb-oben') ? [...e.children] : [e])).find((e) => e && e.matches?.('.tb-szene')); return el('span', { class: `tw-bild tb tb-${g} tw-${art}`, 'aria-hidden': 'true' }, szene, (art === 'regal' || art === 'haus') && el('i', { class: 'tb-brett' })); };
  dlg.append(el('header', {}, el('h2', { id: 'tw-titel' }, 'Wie soll „Heute“ aussehen?'), el('button', { type: 'button', class: 'nc-icon', 'aria-label': 'Schließen', onclick: () => dlg.close() }, uiIcon('x'))),
    el('div', { class: 'tw-liste' }, karte('nico', 'Nico', 'Er zeigt auf deine Stunde', el('span', { class: 'tw-bild tw-nico', 'aria-hidden': 'true' }, nicoBild('zeigt', { pulli: tbPulli() }))),
      karte('', 'Satz', 'Dein Tag in einem Satz', el('span', { class: 'tw-bild tw-satz', 'aria-hidden': 'true' }, el('span', {}, el('s', {}, 'Bio'), ', ', el('b', {}, 'Mathe'), ' und Kunst.'))),
      karte('bild', 'Großes Bild', 'Jedes Fach hat seine Zeichnung', mini('bild')), karte('regal', 'Bücherregal', 'Jede Stunde ist ein Buch', mini('regal')), karte('haus', 'Schulhaus', 'Jede Stunde ist ein Fenster', mini('haus')), karte('zahl', 'Riesige Zahl', 'Die Minuten laufen leer', mini('zahl')),
      land && karte('land', 'Berge', 'Jeder Test ist ein Berg', el('span', { class: 'tw-bild tw-land', 'aria-hidden': 'true' }), hatPremium() ? null : () => { dlg.close(); lsVorschau(); })));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}
matchMedia('(max-width: 560px)').addEventListener('change', () => { if (currentView === 'today' && tbArt()) renderToday(); });
