/* NextClassmate – Wissen: Lernzettel-Sammlung mit Suche, Fachseiten, Wiederholung und Aufgaben-Mix.
   Inhalte liegen in wissen/<fach>.md (Format: wissen/FORMAT.md), das Verzeichnis in wissen/index.json. */
'use strict';

const WV = (document.querySelector('script[src^="wissen.js"]')?.src.split('v=')[1]) || '';
const W_FAECHER = WissenLesen.FAECHER;
const W_INTRO = {
  lernen: 'Wie Gedächtnis funktioniert und welche Methoden in Studien wirklich helfen.',
  mathe: 'Von Brüchen bis Integralrechnung und Stochastik.', deutsch: 'Grammatik, Analyse, Erörterung und Epochen.', englisch: 'Zeitformen, Textanalyse und Writing bis zum Abitur.',
  franzoesisch: 'Grammatik, Verben und Textarbeit.', spanisch: 'Grammatik, Verben und Textarbeit.', latein: 'Formenlehre, Satzbau und Übersetzen.',
  italienisch: 'Erste Sätze, Verben und Landeskunde.', russisch: 'Kyrillisch lesen, Fälle, Verben und Landeskunde.',
  bio: 'Tiere, Pflanzen, Mensch, Genetik und Evolution.', chemie: 'Atombau, Bindungen, Reaktionen und Organik.', physik: 'Mechanik, Strom, Wellen und Quanten.', informatik: 'Algorithmen, Daten, Netze und Programmieren.',
  astronomie: 'Sternenhimmel, Mond, Planetenbahnen, Sterne und Urknall.', technik: 'Werkstoffe, Zeichnen, Getriebe, Antriebe und Energie.',
  geschichte: 'Von der Steinzeit bis zur Wiedervereinigung.', geo: 'Klima, Wirtschaft, Stadt und Naturgefahren.', politik: 'Demokratie, Recht, EU und internationale Politik.', wirtschaft: 'Märkte, Verträge, Steuern und das erste Gehalt.',
  philosophie: 'Erkenntnis, Ethik, Freiheit und Staat.', religion: 'Weltreligionen und ethische Fragen.', psychologie: 'Wahrnehmung, Gedächtnis, Verhalten und Persönlichkeit.',
  paedagogik: 'Erziehung, Entwicklung, Spiel und Kinderrechte.', ernaehrung: 'Nährstoffe, Kochen, Hygiene und Einkaufen.',
  kunst: 'Epochen, Bildanalyse, Farbe und Perspektive.', music: 'Harmonielehre, Formen und Epochen.', theater: 'Spielen, Rollen entwickeln, Szenen bauen und Theatertheorie.', sport: 'Training, Sportarten, Regeln und Gesundheit.',
};
// Fachname aus dem Stundenplan → Fach in der Sammlung
const W_MAP = [[/mathe|algebra|geometrie/, 'mathe'], [/deutsch|literatur/, 'deutsch'], [/engl/, 'englisch'], [/franz/, 'franzoesisch'], [/span/, 'spanisch'], [/latein/, 'latein'], [/\bital/, 'italienisch'], [/russ/, 'russisch'], [/\bastro/, 'astronomie'], [/hauswirt|ernähr|ernaehr|kochen/, 'ernaehrung'], [/pädag|paedag|erziehungswi/, 'paedagogik'], [/bio/, 'bio'], [/chem/, 'chemie'], [/phys/, 'physik'], [/info/, 'informatik'],
  [/gesch/, 'geschichte'], [/geo|erdk/, 'geo'], [/wirtschaft|bwl|vwl|recht|rechnungs/, 'wirtschaft'], [/polit|sozial|sowi|gemeinsch|gesellschaft/, 'politik'], [/philo/, 'philosophie'], [/reli|ethik|werte/, 'religion'], [/psych/, 'psychologie'], [/kunst/, 'kunst'], [/musik/, 'music'], [/sport/, 'sport'], [/theater|darstell/, 'theater'], [/technik|werken|arbeitsl|\bwat\b|\bnwt\b/, 'technik']];
const fachOf = (name) => (W_MAP.find(([re]) => re.test(String(name || '').toLowerCase())) || [])[1] || null;
const wName = (id) => W_FAECHER[id] || id;
const wBild = (id, cls = '') => fachZeichen(wName(id), cls);
const wLevel = (a) => (a.v >= 11 ? 'Oberstufe' : a.z >= 11 ? `Klasse ${a.v} bis Oberstufe` : a.v === a.z ? `Klasse ${a.v}` : `Klasse ${a.v} bis ${a.z}`);
const wPl = (n, a, b) => `${n} ${n === 1 ? a : b}`;

/* ---------- Laden ---------- */
const wk = { fach: null, id: null, index: null, fail: false, files: {}, stufe: null };
const wData = () => { const w = state.wissen = state.wissen || {}; w.gelesen = w.gelesen || {}; w.merk = w.merk || []; w.zuletzt = w.zuletzt || []; return w; };
let wIdxP = null;
// Das Verzeichnis gilt erst als da, wenn alle Skripte geladen sind: Mit ihm zeichnen „Heute“ und „Lernen“ Karten, die in späteren Dateien stehen
const wBereit = document.readyState === 'loading' ? new Promise((ok) => { document.addEventListener('DOMContentLoaded', () => ok(), { once: true }); }) : Promise.resolve();
function wIndex() {
  if (!wIdxP) wIdxP = fetch(`wissen/index.json?v=${WV}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((x) => wBereit.then(() => x)).then((x) => { wk.index = x; wk.fail = false; return x; }).catch((e) => { wIdxP = null; wk.fail = true; throw e; });
  return wIdxP;
}
function wFile(fach) {
  if (!wk.files[fach]) wk.files[fach] = fetch(`wissen/${fach}.md?v=${WV}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then((t) => { const list = WissenLesen.lesen(t, fach); wk.files[fach].list = list; return list; }).catch((e) => { delete wk.files[fach]; throw e; });
  return wk.files[fach];
}
const wFind = (key) => { const [f, i] = String(key).split('/'); return wk.index?.find((a) => a.f === f && a.i === i); };
let kaP = null;
function wKatex() {
  if (window.katex) return Promise.resolve();
  const js = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  if (!kaP) { document.head.append(el('link', { rel: 'stylesheet', href: 'vendor/katex/katex.min.css' })); kaP = js('vendor/katex/katex.min.js').then(() => js('vendor/katex/mhchem.min.js')).catch((e) => { kaP = null; throw e; }); }
  return kaP;
}
function wMath() {
  if (window.math) return Promise.resolve();
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/mathjs/math.min.js?v=15.3.0'; s.onload = ok; s.onerror = no; document.head.append(s); });
}
const wOpt = { tex: (s, d) => { try { return katex.renderToString(s, { displayMode: d, throwOnError: false, strict: 'ignore' }); } catch (e) { return `<code>${WissenLesen.esc(s)}</code>`; } }, rechne: (ex, x) => math.evaluate(ex, { x }) };
const wHtml = (md) => { const d = el('div'); d.innerHTML = WissenLesen.html(md, wOpt); return [...d.childNodes]; };
const wInline = (t) => { const s = el('span'); s.innerHTML = WissenLesen.inline(t, wOpt.tex); return s; };
async function wNeeds(a) { const t = [a.body, ...a.aufgaben.flatMap((x) => [x.q, x.a]), ...a.karten.flat()].join('\n'); await Promise.all([t.includes('$') && wKatex(), t.includes('```graph') && wMath()].filter(Boolean)).catch(() => { /* ohne Netz: Formeln als Text */ }); }

/* ---------- Adressen ---------- */
const wissenHash = () => ['wissen', wk.alle ? 'alle' : wk.fach, wk.id].filter(Boolean).join('/');
function wissenOpen(fach, id) {
  wk.alle = fach === 'alle'; wk.fach = fach && W_FAECHER[fach] ? fach : null; wk.id = wk.fach && id ? id : null;
  showView('wissen');
}
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#wissen/"]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); const [, f, i] = a.getAttribute('href').slice(1).split('/'); wissenOpen(f, i); });

/* ---------- Wiederholen: je sicherer, desto später ---------- */
const W_RATE = [['Unsicher', 1], ['Geht so', 3], ['Sicher', 10]];
function wRate(key, n) {
  const w = wData(), alt = w.gelesen[key], factor = n === 2 && alt?.r === 2 ? Math.min(6, (alt.f || 1) * 2) : 1;
  w.gelesen[key] = { r: n, d: iso(addDays(new Date(), W_RATE[n][1] * factor)), ...(factor > 1 ? { f: factor } : {}) };
  track('plan'); save();
}
const wDue = () => Object.entries(wData().gelesen).filter(([, x]) => x.d <= todayIso()).sort((a, b) => a[1].d.localeCompare(b[1].d)).map(([k]) => wFind(k)).filter(Boolean);

/* ---------- Bausteine ---------- */
function wRow(a, { fach = false, grund = '' } = {}) {
  const key = `${a.f}/${a.i}`, r = wData().gelesen[key];
  return el('a', { class: 'w-row', href: `#wissen/${key}` },
    el('span', { class: 'w-row-t' }, el('b', {}, a.t), el('span', {}, a.k)),
    el('span', { class: 'w-row-m' }, grund && el('span', { class: 'w-grund' }, grund), fach && el('span', {}, wName(a.f)), el('span', {}, wLevel(a)), r && el('span', { class: `w-state r${r.r}` }, W_RATE[r.r][0])));
}
const wHead = (t, extra) => el('div', { class: 'nc-h' }, el('h2', {}, t), extra);
const wFail = () => netzHinweis({ was: 'Die Themen', mehrere: true, nochmal: () => render() });
const wSkeleton = () => el('div', { class: 'w-skel', 'aria-hidden': 'true' }, Array.from({ length: 6 }, () => el('i')));

/* ---------- Startseite ---------- */
function renderWissen() {
  const box = $('#wissen-main'), key = wissenHash();
  if (!wk.index) { box.replaceChildren(wk.fail ? wFail() : wSkeleton()); box.dataset.key = ''; wIndex().then(() => currentView === 'wissen' && renderWissen()).catch(() => { if (currentView === 'wissen') box.replaceChildren(wFail()); }); return; }
  $('#view-title').textContent = wk.fach ? wName(wk.fach) : wk.alle ? 'Alle Fächer' : 'Lernen';
  $('#top-back').hidden = !wk.fach && !wk.alle;
  $('#view-wissen .lern-tabs').hidden = !!wk.fach || !!wk.alle;
  if (wk.id) { if (box.dataset.key !== key) wArtikel(box, key); return; }
  box.dataset.key = key;
  if (wk.fach) box.replaceChildren(...wFachseite(wk.fach).filter(Boolean)); else box.replaceChildren(...(wk.alle ? wAlle() : wStart()));
}
function wStart() {
  const w = wData(), last = w.zuletzt.map(wFind).filter(Boolean).slice(0, 3), merk = w.merk.map(wFind).filter(Boolean), tipps = drVorschlaege().slice(0, 3);
  const n = (f) => wk.index.filter((a) => a.f === f).length;
  const mine = [...new Set(Object.keys(state.subjects || {}).map(fachOf).filter(Boolean))], zeig = mine.length ? mine : ['mathe', 'deutsch', 'englisch', 'bio', 'geschichte', 'physik'];
  const tile = (f) => el('a', { class: 'w-tile', href: `#wissen/${f}` }, wBild(f), el('b', {}, wName(f)), el('span', {}, wPl(n(f), 'Thema', 'Themen')));
  const test = typeof ltKarte === 'function'; // „Wie lernst du?“: vor dem ersten Test weiter oben, danach unten bei „Lernen lernen“
  return [
    el('button', { class: 'w-search', onclick: () => sucheAuf() }, uiIcon('search'), el('span', {}, 'Was möchtest du verstehen?')),
    schnellKarte(),
    wHead(mine.length ? 'Deine Fächer' : 'Fächer', el('a', { class: 'nc-more', href: '#wissen/alle' }, 'Alle Fächer')), el('div', { class: 'w-tiles' }, zeig.map(tile)),
    test && !ltLaden() && ltKarte(),
    ...(tipps.length ? [wHead('Vorschläge für dich'), el('div', { class: 'w-tipps' }, tipps.map(([a, grund]) => el('a', { class: 'w-tipp', href: `#wissen/${a.f}/${a.i}` }, wBild(a.f), el('span', {}, el('em', {}, grund), el('b', {}, a.t), el('small', {}, `${wName(a.f)}, ${wLevel(a)}`)))))] : []),
    ...(last.length ? [wHead('Zuletzt gelesen'), el('div', { class: 'w-list' }, last.map((a) => wRow(a, { fach: true })))] : []),
    ...(merk.length ? [wHead('Gemerkt'), el('div', { class: 'w-list' }, merk.map((a) => wRow(a, { fach: true })))] : []),
    test && ltLaden() && ltKarte(),
    el('a', { class: 'w-lernen', href: '#wissen/lernen' }, wBild('lernen'), el('span', {}, el('b', {}, 'Lernen lernen'), el('small', {}, 'Was beim Lernen wirklich hilft')), uiIcon('chevron-right', 'ui-chev')),
  ].filter(Boolean);
}

// Alle Fächer auf einen Blick, nach Bereichen sortiert
const W_BEREICHE = [['Mathe und Naturwissenschaften', ['mathe', 'bio', 'chemie', 'physik', 'informatik', 'astronomie', 'technik']], ['Sprachen', ['deutsch', 'englisch', 'franzoesisch', 'spanisch', 'latein', 'italienisch', 'russisch']], ['Gesellschaft', ['geschichte', 'geo', 'politik', 'wirtschaft', 'philosophie', 'religion', 'psychologie', 'paedagogik', 'ernaehrung']], ['Kunst, Musik und Sport', ['kunst', 'music', 'theater', 'sport']], ['Für jedes Fach', ['lernen']]];
function wAlle() {
  const mine = Object.keys(state.subjects || {}).map(fachOf), gelesen = Object.keys(wData().gelesen);
  return [el('p', { class: 'wa-info' }, 'Jedes Fach hat Erklärungen, Übungen, Quiz und Karteikarten. Such dir eins aus.'), ...W_BEREICHE.flatMap(([titel, l]) => [wHead(titel), el('div', { class: 'wa' }, l.map((f) => {
    const n = wk.index.filter((a) => a.f === f).length, g = gelesen.filter((k) => k.startsWith(`${f}/`)).length;
    return el('a', { class: 'wa-f', href: `#wissen/${f}` }, wBild(f), el('span', {}, el('b', {}, wName(f)), el('small', {}, g ? `${g} von ${n} Themen gelesen` : wPl(n, 'Thema', 'Themen'))), mine.includes(f) && el('em', {}, 'Dein Fach'), uiIcon('chevron-right', 'ui-chev'));
  }))])];
}

/* ---------- Fachseite ---------- */
const wHasQuiz = (f) => !!document.getElementById(`view-${f}`) && f !== 'lernen';
function wTabs(f, cur) {
  if (!wHasQuiz(f)) return null;
  const t = (k, n, go) => el('button', { role: 'tab', 'aria-selected': String(cur === k), class: cur === k ? 'active' : '', onclick: go }, n);
  return el('div', { class: 'nc-tabrow', role: 'tablist' }, t('zettel', 'Themen', () => wissenOpen(f)), t('quiz', 'Quiz und Übungen', () => showView(f)));
}
const W_STUFEN = { alle: ['Alle', () => true], u: ['Klasse 5 bis 7', (a) => a.v <= 7], m: ['Klasse 8 bis 10', (a) => a.v <= 10 && a.z >= 8], o: ['Oberstufe', (a) => a.z >= 11] };
// Beim ersten Öffnen passt die Stufe zur eigenen Klasse, danach gilt die Auswahl
function wMeineStufe() { const g = parseInt(state.profile?.grade, 10); return !g || g < 5 ? 'alle' : g <= 7 ? 'u' : g <= 10 ? 'm' : 'o'; }
function wFachseite(f) {
  if (!wk.stufe) wk.stufe = wMeineStufe();
  const all = wk.index.filter((a) => a.f === f), hit = all.filter(W_STUFEN[wk.stufe][1]), g = wData().gelesen;
  const groups = [...new Set(all.map((a) => a.b))].map((b) => [b, hit.filter((a) => a.b === b)]).filter(([, l]) => l.length);
  const seen = all.filter((a) => g[`${a.f}/${a.i}`]).length;
  // Bereiche, die bei dieser Klassenstufe ganz fehlen, werden unten genannt, damit niemand sie vermisst
  const rest = all.length - hit.length, fehlt = [...new Set(all.map((a) => a.b))].filter((b) => !hit.some((a) => a.b === b));
  const count = Object.entries(W_STUFEN).filter(([, [, fn]]) => all.some(fn));
  const proben = enListe().filter((x) => x.f === f && x.t === 'werkzeug');
  return [
    el('div', { class: 'w-fach' }, wBild(f), el('div', {}, el('h2', {}, wName(f)), el('p', {}, W_INTRO[f] || ''),
      el('p', { class: 'w-meta' }, wPl(all.length, 'Thema', 'Themen'), seen ? `, ${seen} davon bearbeitet` : ''))),
    fachSuche(f),
    el('div', { class: 'w-los' }, wHasQuiz(f) && el('button', { onclick: () => showView(f) }, uiIcon('circle-help'), el('b', {}, 'Quiz'), el('span', {}, 'Wissen testen')),
      all.some((a) => a.n) && el('button', { onclick: () => mixOpen(f) }, uiIcon('pencil'), el('b', {}, 'Aufgaben'), el('span', {}, 'Mit Lösungsweg')),
      proben.length > 0 && el('button', { onclick: () => probierenAuf(null, 'werkzeug', f) }, uiIcon('shapes'), el('b', {}, 'Ausprobieren'), el('span', {}, wPl(proben.length, 'Übung', 'Übungen')))),
    count.length > 2 && el('div', { class: 'nc-chips', role: 'group', 'aria-label': 'Klassenstufe' }, count.map(([k, [n]]) => el('button', { class: wk.stufe === k ? 'active' : '', 'aria-pressed': String(wk.stufe === k), onclick: () => { wk.stufe = k; renderWissen(); } }, n))),
    ...(groups.length ? groups.flatMap(([b, l]) => [wHead(b), el('div', { class: 'w-list' }, l.map((a) => wRow(a)))]) : [el('div', { class: 'nc-leer' }, el('p', {}, all.length ? 'Für diese Stufe gibt es hier noch nichts.' : 'Hier entstehen gerade die ersten Lernzettel.'))]),
    rest > 0 && el('div', { class: 'nc-leer w-rest' }, el('p', {}, `${wPl(rest, 'weiteres Thema', 'weitere Themen')} für andere Klassen${fehlt.length ? `, zum Beispiel ${fehlt.slice(0, 3).join(', ')}` : ''}.`), el('button', { class: 'btn', onclick: () => { wk.stufe = 'alle'; renderWissen(); } }, 'Alle Themen zeigen')),
  ].filter(Boolean);
}

/* ---------- Lernzettel ---------- */
async function wArtikel(box, key) {
  box.dataset.key = key; box.replaceChildren(wSkeleton());
  let a; try { a = (await wFile(wk.fach)).find((x) => x.id === wk.id); if (a) await wNeeds(a); } catch (e) { if (box.dataset.key === key) { box.dataset.key = ''; box.replaceChildren(wFail()); } return; }
  if (currentView !== 'wissen' || wissenHash() !== key) return;
  if (!a) { box.replaceChildren(el('div', { class: 'nc-leer' }, el('p', {}, 'Dieses Thema gibt es nicht mehr.'), el('button', { class: 'btn', onclick: () => wissenOpen(wk.fach) }, `Alles zu ${wName(wk.fach)}`))); return; }
  const id = `${a.fach}/${a.id}`, w = wData(), I = wFind(id) || { v: a.von, z: a.bis, w: 3 };
  w.zuletzt = [id, ...w.zuletzt.filter((x) => x !== id)].slice(0, 12); save(); if (typeof ncZaehl === 'function') ncZaehl('zettel', id);
  const body = el('div', { class: 'w-body' }); body.append(...wHtml(a.body));
  const heads = $$('h2', body), list = wk.index.filter((x) => x.f === a.fach && x.b === a.bereich), pos = list.findIndex((x) => x.i === a.id), next = list[pos + 1];
  const rel = [...a.verwandt.map(wFind), next].filter((x, i, l) => x && l.indexOf(x) === i);
  const mark = el('button', { class: 'nc-icon', 'aria-pressed': String(w.merk.includes(id)), 'aria-label': 'Merken', title: 'Merken', onclick: () => { const on = w.merk.includes(id); w.merk = on ? w.merk.filter((x) => x !== id) : [id, ...w.merk]; save(); mark.setAttribute('aria-pressed', String(!on)); toast(on ? 'Nicht mehr gemerkt' : 'Gemerkt. Du findest es unter Lernen.'); } }, uiIcon('bookmark'));
  const rate = el('div', { class: 'w-rate' });
  const drawRate = () => { const r = wData().gelesen[id]; rate.replaceChildren(el('h2', {}, 'Wie sicher bist du jetzt?'), el('p', {}, r ? `Wiederholung am ${formatDate(r.d)}. Es steht dann auf „Heute“.` : 'Danach richtet sich, wann du es wiederholst.'),
    el('div', { class: 'w-rate-b' }, W_RATE.map(([n], i) => el('button', { class: `btn ${r?.r === i ? 'primary' : ''}`, 'aria-pressed': String(r?.r === i), onclick: () => { wRate(id, i); drawRate(); } }, n))), nicoLernzettel(r?.r) || ''); };
  drawRate();
  // Ein Thema, alles an einem Ort: jeder Schritt ist ein eigener Bereich
  const zu = thZu(a.fach, a.id), feld = (k) => el('section', { class: 'th-feld', id: `th-${k}`, role: 'tabpanel' });
  const S = [['lernen', 'Lernen', 'book-open'], zu.proben.length && ['probe', 'Interaktiv', 'shapes'], a.aufgaben.length && ['aufgaben', 'Aufgaben', 'pencil'], a.karten.length > 3 && ['quiz', 'Quiz', 'circle-help'], a.karten.length && ['karten', 'Karten', 'layers']].filter(Boolean);
  const F = Object.fromEntries(S.map(([k]) => [k, feld(k)])), innen = Object.fromEntries(S.map(([k]) => [k, el('div')])), da = new Set();
  const TU = { probe: 'Jetzt ausprobieren', aufgaben: 'Weiter zu den Aufgaben', quiz: 'Weiter zum Quiz', karten: 'Weiter zu den Karteikarten' };
  const leiste = el('div', { class: 'th-schritte', role: 'tablist', 'aria-label': 'Schritte zu diesem Thema' });
  const gehe = (k, hoch) => {
    if (!F[k]) k = 'lernen'; wk.schritt = { id, k }; box.dataset.schritt = k;
    if (!da.has(k)) { da.add(k); if (k === 'probe') thProben(innen.probe, zu.proben); if (k === 'quiz') thQuiz(innen.quiz, a, { mehr: zu.quiz, fertig: () => rate }); if (k === 'karten') thKarten(innen.karten, a); }
    if (k === 'karten') { drawRate(); innen.karten.after(rate); }
    S.forEach(([x]) => { F[x].hidden = x !== k; });
    leiste.replaceChildren(...S.map(([x, n, ic]) => el('button', { role: 'tab', 'aria-selected': String(x === k), 'aria-controls': `th-${x}`, class: x === k ? 'active' : '', onclick: () => gehe(x, true) }, uiIcon(ic), n)));
    if (hoch) { const y = leiste.getBoundingClientRect().top + scrollY - 64; if (scrollY > y) window.scrollTo(0, y); }
  };
  F.lernen.append(...[heads.length > 2 && el('aside', { class: 'w-toc' }, el('b', {}, 'Inhalt'), heads.map((h) => el('button', { onclick: () => h.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, h.textContent))), body, a.quellen && el('p', { class: 'w-src' }, el('b', {}, 'Quellen: '), wInline(a.quellen))].filter(Boolean));
  if (F.aufgaben) innen.aufgaben.append(el('div', { class: 'w-tasks' }, el('p', { class: 'w-meta' }, 'Erst selbst lösen, dann aufdecken. So bleibt am meisten hängen.'),
    el('ol', {}, a.aufgaben.map((x) => { const q = el('div', { class: 'w-q' }), s = el('div', { class: 'w-a' }); q.append(...wHtml(x.q)); s.append(...wHtml(x.a)); return el('li', {}, q, el('details', {}, el('summary', {}, 'Lösung'), s)); }))));
  S.forEach(([k], i) => { if (k !== 'lernen') F[k].append(innen[k]); if (S[i + 1]) F[k].append(el('button', { class: 'th-next', onclick: () => gehe(S[i + 1][0], true) }, TU[S[i + 1][0]], uiIcon('arrow-right'))); else if (k === 'lernen') F[k].append(rate); });
  box.replaceChildren(el('article', { class: 'w-art' },
    el('header', {}, el('nav', { class: 'w-crumb', 'aria-label': 'Pfad' }, el('a', { href: `#wissen/${a.fach}` }, wName(a.fach)), el('span', {}, a.bereich)),
      el('h1', {}, a.titel), el('p', { class: 'w-kurz' }, a.kurz),
      el('div', { class: 'w-metarow' }, el('span', { class: 'w-meta' }, `${wLevel(I)}, etwa ${I.w} Minuten`), mark,
        el('button', { class: 'nc-icon', 'aria-label': 'Drucken oder als PDF sichern', title: 'Drucken oder als PDF sichern', onclick: () => print() }, uiIcon('printer')),
        MIT_PREMIUM && el('button', { class: 'nc-icon sz-knopf', 'aria-label': `Spickzettel${hatPremium() ? '' : ', kommt mit Premium'}`, title: 'Spickzettel auf einer Seite', onclick: () => spickAuf(id) }, uiIcon('scissors'), !hatPremium() && pmZeichen(true)))),
    S.length > 1 && leiste, S.map(([k]) => F[k]),
    rel.length > 0 && el('section', { class: 'w-rel' }, el('h2', {}, 'Verwandte Themen'), el('div', { class: 'w-list' }, rel.slice(0, 4).map((x) => wRow(x, { fach: x.f !== a.fach })))),
    el('p', { class: 'w-druck' }, `© ${new Date().getFullYear()} NextClassmate, nur zum eigenen Lernen · nextclassmate.github.io`)));
  gehe(wk.schritt?.id === id ? wk.schritt.k : 'lernen');
  window.scrollTo(0, 0);
}
// LaTeX in Karten: Karteikarten zeigen reinen Text, deshalb einfache Formeln lesbar machen
function wPlain(t) {
  const sup = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '+': '⁺', n: 'ⁿ', x: 'ˣ' }, sub = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', n: 'ₙ' };
  const map = (m, s) => ([...s].every((c) => m[c]) ? [...s].map((c) => m[c]).join('') : null);
  const chem = (s) => s.replace(/\^\{?([0-9]*[+-])\}?/g, (_, c) => map(sup, c)).replace(/([A-Za-z)])(\d+)/g, (_, a, n) => a + map(sub, n)).replace(/<=>/g, '⇌').replace(/->/g, '→');
  const word = { cdot: '·', times: '×', pm: '±', leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠', approx: '≈', to: '→', rightarrow: '→', Rightarrow: '⇒', Leftrightarrow: '⇔', infty: '∞', pi: 'π', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', lambda: 'λ', mu: 'μ', sigma: 'σ', Sigma: 'Σ', omega: 'ω', Omega: 'Ω', varphi: 'φ', phi: 'φ', rho: 'ρ', theta: 'θ', epsilon: 'ε', varepsilon: 'ε', eta: 'η', tau: 'τ', int: '∫', sum: '∑', mid: '|', in: '∈', cup: '∪', cap: '∩', ldots: '…', dots: '…', circ: '°', quad: ' ', qquad: ' ', degree: '°', partial: '∂', nabla: '∇', hbar: 'ħ', vec: '', left: '', right: '', mathrm: '', text: '', operatorname: '', overline: '', lim: 'lim', sin: 'sin', cos: 'cos', tan: 'tan', ln: 'ln', log: 'log', land: '∧', lor: '∨', neg: '¬' };
  const tex = (s) => {
    s = s.replace(/\\ce\{((?:[^{}]|\{[^{}]*\})*)\}/g, (_, c) => chem(c)).replace(/\\[,;:! ]/g, ' ').replace(/\{,\}/g, ',').replace(/\\%/g, '%');
    for (let i = 0; i < 4; i++) s = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_, a, b) => `${/[+\-−· ]/.test(a.trim()) ? `(${a})` : a}/${/[+\-−· ]/.test(b.trim()) || b.length > 2 ? `(${b})` : b}`).replace(/\\frac\s*(\w)\s*(\w)/g, '$1/$2').replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)').replace(/\\(?:text|mathrm|vec|overline|operatorname|mathbb|mathbf)\s*\{([^{}]*)\}/g, '$1');
    s = s.replace(/\\([A-Za-z]+)/g, (_, w) => (w in word ? word[w] : w)).replace(/\^\{([^{}]*)\}|\^(\S)/g, (_, a, b) => map(sup, a ?? b) || ((a ?? b) === '°' ? '°' : (a ?? b).length > 1 ? `^(${a ?? b})` : `^${a ?? b}`)).replace(/_\{([^{}]*)\}|_(\S)/g, (_, a, b) => map(sub, a ?? b) || (a ?? b));
    return s.replace(/[{}]/g, '').replace(/-/g, '−').replace(/\s+/g, ' ').trim();
  };
  return t.replace(/\$([^$]+)\$/g, (_, m) => tex(m)).replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1').replace(/\*\*?([^*]+)\*\*?/g, '$1').replace(/`([^`]+)`/g, '$1');
}
function wDeck(a) {
  const id = `${a.fach}/${a.id}`; let d = state.decks.find((x) => x.wissen === id);
  if (!d) {
    const subject = Object.keys(state.subjects).find((s) => fachOf(s) === a.fach) || wName(a.fach); ensureSubject(subject);
    d = { id: uid(), wissen: id, name: a.titel, subject, front: 'Frage', back: 'Antwort', dir: 'ab', created: todayIso(), cards: a.karten.map(([q, x]) => ({ id: uid(), q: wPlain(q), a: wPlain(x), box: 0, due: todayIso() })) };
    state.decks.push(d); save(); toast('Stapel angelegt');
  }
  openDeckId = d.id; showView('cards');
  const items = dueCards(d).length ? dueCards(d) : d.cards; kStart(items.map((card) => ({ deck: d, card })), 'karten', d.name, () => { openDeckId = d.id; renderCards(); });
}

/* ---------- Aufgaben-Mix: Aufgaben verschiedener Themen durcheinander ---------- */
const wMix = { fach: null, stufe: null, list: null, n: 0, ok: 0 };
function mixOpen(f) { wMix.fach = f; wMix.list = null; showView('ueben'); mixStart(); }
async function mixStart() {
  const fs = wMix.fach ? [wMix.fach] : [...new Set(Object.keys(state.subjects).map(fachOf).filter(Boolean))].slice(0, 6);
  if (!wMix.stufe) wMix.stufe = wMeineStufe(); wMix.list = 'laden'; renderUeben();
  try {
    await wIndex(); const lists = (await Promise.allSettled((fs.length ? fs : shuffle(Object.keys(W_FAECHER).filter((f) => f !== 'lernen')).slice(0, 5)).map(wFile))).filter((r) => r.status === 'fulfilled').map((r) => r.value); if (!lists.length) throw new Error('offline');
    let pool = lists.flat().filter((a) => W_STUFEN[wMix.stufe][1]({ v: a.von, z: a.bis })).flatMap((a) => a.aufgaben.map((x) => ({ a, x })));
    const by = {}; shuffle(pool).forEach((p) => (by[p.a.id] = by[p.a.id] || []).push(p)); // reihum aus verschiedenen Themen
    const q = shuffle(Object.values(by)), out = []; while (out.length < 8 && q.some((l) => l.length)) for (const l of q) { if (l.length && out.length < 8) out.push(l.shift()); }
    for (const p of out) await wNeeds(p.a);
    wMix.list = out; wMix.n = 0; wMix.ok = 0; wMix.zuletzt = null;
  } catch (e) { wMix.list = null; toast('Aufgaben konnten nicht geladen werden'); }
  if (currentView === 'ueben') { renderUeben(); window.scrollTo(0, 0); }
}
function mixCard() {
  if (wMix.list === 'laden') return [wSkeleton()];
  const p = wMix.list[wMix.n], end = () => { wMix.list = null; renderUeben(); window.scrollTo(0, 0); };
  if (!p) return [el('div', { class: 'mix' }, wMix.list.length > 0 && ergebnisRing(wMix.ok, wMix.list.length), el('h2', {}, wMix.list.length ? `${wMix.ok} von ${wMix.list.length} richtig` : 'Keine Aufgaben für diese Auswahl'), el('p', {}, 'Gemischte Aufgaben fühlen sich schwerer an als ein Thema am Stück. Genau dadurch lernst du zu erkennen, welcher Weg passt.'), nicoFazit(wMix.ok, wMix.list.length),
    el('div', { class: 'nc-btns' }, el('button', { class: 'btn primary', onclick: mixStart }, 'Neue Runde'), el('button', { class: 'btn', onclick: end }, 'Fertig')))];
  const q = el('div', { class: 'w-q' }), s = el('div', { class: 'w-a', hidden: true }), act = el('div', { class: 'nc-btns' }); q.append(...wHtml(p.x.q)); s.append(...wHtml(p.x.a));
  const go = (ok) => { wMix.zuletzt = ok; if (ok) wMix.ok++; else { const k = `${p.a.fach}/${p.a.id}`; if (!wData().gelesen[k] || wData().gelesen[k].r === 2) wRate(k, 0); } wMix.n++; if (wMix.n >= wMix.list.length) { track('quiz', wMix.list.length); save(); earn(5, 'Aufgaben geübt', null); } renderUeben(); window.scrollTo(0, 0); };
  act.append(el('button', { class: 'btn primary', onclick: () => { s.hidden = false; act.replaceChildren(el('button', { class: 'btn primary', onclick: () => go(true) }, 'Hatte ich richtig'), el('button', { class: 'btn', onclick: () => go(false) }, 'Noch nicht')); } }, 'Lösung zeigen'));
  return [el('div', { class: 'mix' }, el('div', { class: 'mix-top' }, el('span', {}, `Aufgabe ${wMix.n + 1} von ${wMix.list.length}`), el('button', { class: 'nc-link', onclick: end }, 'Beenden')), el('div', { class: 'ui-bar' }, el('i', { style: `width:${100 * wMix.n / wMix.list.length}%` })),
    q, s, act, el('p', { class: 'w-meta' }, 'Aus: ', el('a', { href: `#wissen/${p.a.fach}/${p.a.id}` }, p.a.titel)), nicoDabei(!wMix.n, wMix.zuletzt))];
}

/* ---------- Üben ---------- */
function renderUeben() {
  const box = $('#ueben-main');
  $('#view-ueben .lern-tabs').hidden = !!wMix.list;
  if (wMix.list) { box.replaceChildren(...mixCard()); return; }
  if (!wMix.stufe) wMix.stufe = wMeineStufe();
  if (!wk.index) wIndex().then(() => currentView === 'ueben' && !wMix.list && renderUeben()).catch(() => {});
  const rep = wDue(), done = typeof tcDoneToday === 'function' && tcDoneToday();
  if (!wMix.stufe) wMix.stufe = wMeineStufe();
  const sel = el('select', { 'aria-label': 'Fach', onchange: (e) => { wMix.fach = e.target.value || null; } }, el('option', { value: '' }, Object.keys(state.subjects).some((s) => fachOf(s)) ? 'Meine Fächer' : 'Alle Fächer'), Object.entries(W_FAECHER).map(([k, n]) => el('option', { value: k, selected: wMix.fach === k }, n)));
  const st = el('select', { 'aria-label': 'Klassenstufe', onchange: (e) => { wMix.stufe = e.target.value; } }, Object.entries(W_STUFEN).map(([k, [n]]) => el('option', { value: k, selected: wMix.stufe === k }, k === 'alle' ? 'Alle Klassen' : n)));
  const kachel = (art, t, sub, go) => biKachel(art, t, sub, go);
  box.replaceChildren(...[
    drTestKarte(renderUeben),
    wHead('Womit willst du üben?'),
    el('div', { class: 'to-gross' },
      kachel('quiz', 'Quiz', 'Fragen zu jedem Fach', () => probierenAuf(null, 'quiz')),
      kachel('probieren', 'Ausprobieren', 'Interaktive Übungen', () => probierenAuf(null, 'werkzeug')),
      kachel('vokabeln', 'Vokabeln', '4 Sprachen', () => openVocab()),
      kachel('zehn', '10 Fragen', done ? 'Heute geschafft' : 'Jeden Tag neu', () => tcOpen())),
    MIT_PREMIUM && typeof pmLernen === 'function' && pmLernen(),
    el('div', { class: 'ue-mix' }, el('div', {}, el('h2', {}, 'Aufgaben mit Lösungsweg'), el('p', {}, 'Acht gemischte Aufgaben. Erst selbst lösen, dann vergleichen.')), el('div', { class: 'ue-sel' }, sel, st), el('button', { class: 'btn primary', onclick: mixStart }, 'Los geht’s')),
    ...(rep.length ? [wHead('Themen wiederholen'), el('div', { class: 'w-list' }, rep.slice(0, 5).map((a) => wRow(a, { fach: true })))] : []),
  ].filter(Boolean));
}

/* ---------- Heute: Was sich jetzt zu lernen lohnt ---------- */
// Passt der Lernzettel zur eigenen Klasse? Ohne Angabe passt alles
function wPasst(a) { const g = parseInt(state.profile?.grade, 10); return !g || g < 5 || (a.v <= g + 1 && a.z >= g - 1); }

/* ---------- Suche ---------- */
const sNorm = (t) => String(t).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');
const S_ORTE = [['Stundenplan', 'calendar-days', 'timetable', 'plan stunden vertretung'], ['Hausaufgaben', 'notebook-pen', 'homework', 'aufgaben heft'], ['Kalender', 'calendar-check', 'homework', 'tests termine klassenarbeit klausur prufung referat lernplan'], ['Noten', 'chart-column', 'grades', 'schnitt durchschnitt zeugnis'], ['Rechner', 'calculator', 'calc', 'taschenrechner gleichung graph ableitung integral matrix'], ['Prozent und Zinsen', 'percent', 'calc', 'dreisatz rabatt zinsrechnung', 'proz'], ['Einheiten umrechnen', 'ruler', 'calc', 'umrechnen langen flachen zeit temperatur', 'umr'], ['Geometrie-Rechner', 'triangle-right', 'calc', 'flache volumen umfang dreieck kreis', 'form'], ['Zahlen untersuchen', 'hash', 'calc', 'teiler ggt kgv primzahl primfaktoren', 'zahl'], ['Steckbrief-Aufgaben', 'target', 'calc', 'funktion bestimmen steckbriefaufgabe', 'stk'], ['Meine Schrift', 'signature', 'font', 'handschrift goodnotes'], ['Karteikarten', 'layers', 'cards', 'stapel lernen vokabeln'], ['Fokus-Timer', 'timer', 'fokus', 'pomodoro konzentration pause'], ['Musikinstrumente', 'music', 'music', 'klavier gitarre geige flote schlagzeug harfe trompete metronom instrument'], ['Üben', 'layers', 'ueben', 'aufgaben losungen quiz'], ['Ausprobieren', 'shapes', 'probieren', 'entdecken quiz ubungen werkzeuge interaktiv'], ['Spiele', 'gamepad-2', 'spiele', 'pause'], ['Profil', 'circle-user', 'settings', 'name klasse schule hilfe konto'], ['Tools', 'layout-grid', 'werkzeuge', 'werkzeuge rechner timer schrift'], ['Einstellungen', 'settings', 'settings', 'konto passwort dunkel farbe sicherung impressum datenschutz']];
function sucheIn(q, { fach = null, oder = false } = {}) {
  const words = sNorm(q).split(/[^a-z0-9]+/).filter((w) => w.length > (oder ? 3 : 0)); if (!words.length || !wk.index) return [];
  const near = (w, t) => w.length > 4 && t.split(/[^a-z0-9]+/).some((x) => Math.abs(x.length - w.length) < 2 && x[0] === w[0] && editDistance(x, w) === 1);
  return wk.index.filter((a) => !fach || a.f === fach).map((a) => {
    const n = a.n_ || (a.n_ = { t: sNorm(a.t), s: sNorm(a.s), k: sNorm(`${a.k} ${a.b}`), f: sNorm(wName(a.f)) }), full = wk.files[a.f]?.list && (a.x_ || (a.x_ = sNorm(WissenLesen.klartext(wk.files[a.f].list.find((x) => x.id === a.i)?.body || ''))));
    let sum = 0;
    for (const w of words) {
      const start = (t) => t.startsWith(w) || t.includes(` ${w}`);
      const p = n.t === w ? 60 : start(n.t) ? 40 : n.t.includes(w) ? 25 : start(n.s) ? 22 : n.s.includes(w) ? 14 : start(n.f) ? 12 : n.k.includes(w) ? 9 : near(w, `${n.t} ${n.s}`) ? 8 : full && full.includes(w) ? 3 : 0;
      if (!p && !oder) return null; sum += p;
    }
    return sum ? [sum + (wPasst(a) ? 2 : 0), a] : null;
  }).filter(Boolean).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}
// Findet die Suche nichts mit allen Wörtern (oft wegen eines Tippfehlers), reicht ein passendes Wort
const sucheWeit = (q, o = {}) => { const l = sucheIn(q, o); return l.length ? l : sucheIn(q, { ...o, oder: true }); };
const dlgSuche = $('#dlg-suche'), suQ = $('#su-q'), suOut = $('#su-out');
function sucheAuf(q = '') {
  if (dlgSuche.open || document.querySelector('dialog[open]')) return;
  suQ.value = q; dlgSuche.showModal(); suQ.focus(); sucheZeichnen();
  wIndex().then(sucheZeichnen).catch(sucheZeichnen);
  // Volltext im Hintergrund nachladen
  const lade = async () => { for (const f of Object.keys(W_FAECHER)) { if (!dlgSuche.open) return; if (wk.index?.some((a) => a.f === f)) await wFile(f).catch(() => {}); } if (dlgSuche.open && suQ.value.trim()) sucheZeichnen(); };
  wIndex().then(lade).catch(() => {});
}
function sucheZeichnen() {
  const q = suQ.value.trim(), zu = () => dlgSuche.close();
  const link = (a) => { const r = wRow(a, { fach: true }); r.addEventListener('click', zu); return r; };
  const ort = ([t, ic, v, , teil]) => el('button', { class: 'ui-row', onclick: () => { zu(); if (teil) { calc.mode = teil; saveCalc(); } if (v === 'music') musikAuf('instrumente'); else showView(v); } }, uiIcon(ic), el('span', { class: 'ui-row-t' }, el('b', {}, t)));
  if (!q) {
    const last = wData().zuletzt.map(wFind).filter(Boolean).slice(0, 4);
    suOut.replaceChildren(...(last.length ? [wHead('Zuletzt gelesen'), el('div', { class: 'w-list' }, last.map(link))] : []), wHead('Fächer'), el('div', { class: 'nc-chips' }, Object.entries(W_FAECHER).map(([f, n]) => el('button', { onclick: () => { zu(); wissenOpen(f); } }, n))));
    return;
  }
  const n = sNorm(q), fa = Object.entries(W_FAECHER).filter(([, t]) => sNorm(t).startsWith(n)), orte = S_ORTE.filter(([t, , , s]) => sNorm(t).startsWith(n) || (n.length > 2 && s.split(' ').some((w) => w.startsWith(n)))), hits = sucheWeit(q).slice(0, 14), proben = n.length > 2 ? enSuche(q).slice(0, 5) : [];
  suOut.replaceChildren(...[
    fa.length > 0 && el('div', { class: 'nc-chips' }, fa.map(([f, t]) => el('button', { onclick: () => { zu(); wissenOpen(f); } }, t))),
    hits.length > 0 && themaKarte(hits[0], { fach: true, zu }),
    hits.length > 1 && el('div', { class: 'w-list' }, hits.slice(1).map(link)),
    proben.length > 0 && wHead('Quiz und Übungen'), proben.length > 0 && el('div', { class: 'ui-group' }, proben.map((x) => { const z = enZeile(x); z.addEventListener('click', zu); return z; })),
    orte.length > 0 && wHead('In der App'), orte.length > 0 && el('div', { class: 'ui-group' }, orte.map(ort)),
    !fa.length && !hits.length && !orte.length && !proben.length && el('div', { class: 'nc-leer' }, el('p', {}, wk.index ? `Zu „${q}“ gibt es noch nichts. Versuch einen allgemeineren Begriff.` : 'Die Themen konnten nicht geladen werden.')),
  ].filter(Boolean));
  suOut.scrollTop = 0;
}
suQ.addEventListener('input', sucheZeichnen);
$('#su-zu').addEventListener('click', () => dlgSuche.close());
dlgSuche.addEventListener('click', (e) => { if (e.target === dlgSuche) dlgSuche.close(); });
dlgSuche.addEventListener('keydown', (e) => {
  if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return;
  const items = $$('a, button', suOut), i = items.indexOf(document.activeElement);
  if (e.key === 'Enter') { if (i < 0 && items[0] && suQ.value.trim()) { e.preventDefault(); items[0].click(); } return; }
  e.preventDefault(); const to = i + (e.key === 'ArrowDown' ? 1 : -1); (to < 0 ? suQ : items[Math.min(to, items.length - 1)])?.focus();
});
$('#top-search').addEventListener('click', () => sucheAuf());
document.addEventListener('keydown', (e) => {
  if (document.body.classList.contains('logged-out') || document.querySelector('dialog[open]')) return;
  if ((e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && !document.activeElement?.isContentEditable) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); sucheAuf(); }
});
$('#top-back').addEventListener('click', () => { if (currentView === 'schnell') schnellZurueck(); else if (currentView === 'spick') spickZurueck(); else if (currentView === 'music' && musikTools) showView('musik'); else if (currentView === 'wissen' && wk.id) wissenOpen(wk.fach); else if (currentView === 'wissen') wissenOpen(); else if (W_FAECHER[currentView]) wissenOpen(currentView); else if (currentView === 'probieren' && enW.id) probierenAuf(); else if (currentView === 'probieren' && enW.f) { const f = enW.f; enW.f = ''; if (enW.von) wissenOpen(f); else showView('probieren'); } else if (currentView === 'lerntyp') wissenOpen(); else if (NAV_ZURUECK[currentView]) showView(NAV_ZURUECK[currentView]); else showView('ueben'); });
// Quizseiten der Fächer bekommen denselben Kopf wie die Lernzettel
function fachKopf(name) {
  if (!W_FAECHER[name] || name === 'lernen') return;
  const v = $(`#view-${name}`); if (!v) return;
  $('#top-back').hidden = false;
  if (!$('.nc-tabrow', v)) v.prepend(fachSuche(name), wTabs(name, 'quiz'));
  if (name === 'music') { $$('.nc-tabrow, .f-such, .f-suche', v).forEach((x) => { x.hidden = musikTools; }); if (musikTools) $('#view-title').textContent = 'Musikinstrumente'; }
}
{ const o = showView; showView = function (name, ...a) { const r = o.call(this, name, ...a); fachKopf(name); if (isPractice(name)) $('#top-back').hidden = false; return r; }; }

/* ---------- Lernen und Plan: Reiter oben auf der Seite, auf Handy und Computer gleich ---------- */
const LERN_TABS = [['wissen', 'Themen'], ['ueben', 'Üben'], ['cards', 'Karteikarten']];
const PLAN_TABS = [['homework', 'Kalender und Aufgaben', 'Kalender'], ['timetable', 'Stundenplan'], ['grades', 'Noten']];
const reiterAuf = (k) => { if (k === 'wissen') return wissenOpen(); if (k === 'cards') openDeckId = null; showView(k); };
for (const [name, cls, tabs] of [['Lernen', 'lern-tabs', LERN_TABS], ['Plan', 'plan-tabs', PLAN_TABS]]) for (const [v] of tabs) $(`#view-${v}`).prepend(el('div', { class: `nc-tabrow haupt-tabs ${cls}`, role: 'tablist', 'aria-label': name }, tabs.map(([k, n]) => el('button', { role: 'tab', 'aria-selected': String(k === v), class: k === v ? 'active' : '', onclick: () => reiterAuf(k) }, n))));
