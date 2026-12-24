/* NextClassmate – Entdecken: ein Verzeichnis für alles Interaktive (Werkzeuge, Quiz, Übungen).
   Außerdem das Suchfeld auf jeder Fachseite. Wird nach allen Fächern geladen. */
'use strict';

// Werkzeuge aus werkzeug.js, nach Fach
const EN_WZ = {
  mathe: 'kuchen bruch rechenweg sieb dezifeld quader prozentfeld zahlstrahl waage termfeld binomfeld wurzelfeld zehner kreisflaeche pyth trig koerper3d plotter zweigeraden nullstellen wachstum tangente schachtel falten riemann vektorfeld galton urne tore zufall treppe dreisatz beamer mittel balken',
  physik: 'wippe schub rennen achterbahn wurf stromkreis magnetfeld induktion brechung linse ton pendel wellen teilchen mischen zerfall fotoeffekt planeten ph-zu ph-re',
  chemie: 'trennen gleichung atombau ionen phwert batterie flamme ketten elementjagd pse stofflexikon',
  bio: 'atlas beschriften tiere kette arm herzschlag verdauung sehen reaktion blutzucker abwehr osmose bakterien auslese tierbau keimen kreuzung dna zellteilung raeuber enzyme aktion fotolab',
  informatik: 'roboter codelesen html suche sortieren hanoi passwort paket caesar kitrain pc pixel binaer gatter if-zu',
};
// Übungen, die als Reiter auf der Fachseite liegen: [Reiter, Symbol, was man dort macht]
const EN_REITER = {
  mathe: [['Kopfrechnen', 'zap', 'Aufgaben auf Zeit']],
  deutsch: [['Grammatik', 'text', 'Wortarten und Satzglieder bestimmen'], ['Rechtschreibung', 'spell-check', 'Knifflige Wörter und Kommas'], ['Lesen', 'book-open', 'Texte lesen und Fragen beantworten'], ['Gedichte', 'feather', 'Reime, Metrum und Stilmittel'], ['Erörterung', 'scale', 'Argumente ordnen']],
  englisch: [['Zeitformen', 'clock', 'Die Tenses am Zeitstrahl'], ['Grammatik', 'blocks', 'Regeln mit Übungen'], ['Lesen', 'book-open', 'Texte mit Fragen'], ['Sprechen', 'mic', 'Sätze nachsprechen'], ['Hören', 'ear', 'Hörverstehen'], ['Dialoge', 'message-circle', 'Gespräche durchspielen'], ['Wörter', 'text', 'Wortschatz üben']],
  franzoesisch: [['Grammatik', 'blocks', 'Regeln mit Übungen'], ['Verben', 'repeat', 'Konjugieren'], ['Sätze', 'list-ordered', 'Wörter in die richtige Folge bringen'], ['Redensarten', 'message-circle', 'Was sagt man wirklich?'], ['Lesen', 'book-open', 'Texte mit Fragen'], ['Diktat', 'headphones', 'Hören und schreiben']],
  spanisch: [['Grammatik', 'blocks', 'Regeln mit Übungen'], ['Verben', 'repeat', 'Konjugieren'], ['Sätze', 'list-ordered', 'Wörter in die richtige Folge bringen'], ['Redensarten', 'message-circle', 'Was sagt man wirklich?'], ['Lesen', 'book-open', 'Texte mit Fragen'], ['Diktat', 'headphones', 'Hören und schreiben']],
  latein: [['Grammatik', 'landmark', 'Regeln mit Übungen'], ['Formen', 'puzzle', 'Endungen bestimmen'], ['Sätze', 'search', 'Sätze zerlegen und übersetzen'], ['Kultur', 'history', 'Leben im alten Rom'], ['Lesen', 'book-open', 'Texte mit Hilfen'], ['Zahlen', 'hash', 'Römische Zahlen']],
  geschichte: [['Wer war das?', 'user', 'Personen erraten'], ['Erkunden', 'castle', 'Orte von früher entdecken'], ['Bürgermeister', 'scroll', 'Eine Stadt im Mittelalter führen'], ['Zeitstrahl', 'hourglass', 'Ereignisse einordnen'], ['Ordnen', 'list-ordered', 'Was kam zuerst?'], ['Jahr schätzen', 'target', 'Wie nah kommst du dran?'], ['Epochen', 'puzzle', 'Bilder den Epochen zuordnen']],
  geo: [['Karten', 'map', 'Länder und Städte auf der Karte finden'], ['Weltreise', 'plane', 'Einmal um die Welt'], ['Nadel', 'map-pin', 'Orte auf der Karte treffen'], ['Vergleich', 'scale', 'Welches Land ist größer?'], ['Länder', 'flag', 'Alle Länder zum Nachschlagen'], ['Sprint', 'zap', 'So viele wie möglich auf Zeit']],
  politik: [['Regieren', 'landmark', 'Ein Land durch Entscheidungen führen'], ['Eisstand', 'store', 'Preis, Kosten und Gewinn'], ['Koalition', 'handshake', 'Eine Mehrheit bilden'], ['Echt?', 'newspaper', 'Falschmeldungen erkennen'], ['Sparen', 'wallet', 'Wie Zinsen wirken'], ['Wahlrechner', 'vote', 'Aus Stimmen werden Sitze'], ['Markt', 'trending-up', 'Angebot und Nachfrage']],
  religion: [['Erkunden', 'church', 'Gotteshäuser von innen'], ['Wer bin ich?', 'user', 'Personen erraten'], ['Entscheiden', 'compass', 'Was würdest du tun?'], ['Weltreligionen', 'globe', 'Religionen vergleichen'], ['Dilemmas', 'scale', 'Schwierige Fragen abwägen']],
  kunst: [['Farbspiele', 'target', 'Farbtöne genau treffen'], ['Stile', 'brush', 'Kunststile erkennen'], ['Mandala', 'flower', 'Selbst ein Muster malen'], ['Farbmischer', 'droplet', 'Farben mischen'], ['Farbkreis', 'palette', 'Welche Farben passen zusammen?']],
  music: [['Instrumente', 'guitar', 'Klang und Bauweise'], ['Spielen', 'piano', 'Klavier und Schlagzeug im Browser'], ['Noten', 'music', 'Noten lesen und schreiben'], ['Tools', 'gauge', 'Metronom und Stimmgerät']],
  sport: [['Bewegungsabläufe', 'activity', 'Schritte in die richtige Folge bringen'], ['Puls & Tempo', 'heart-pulse', 'Belastung berechnen']],
};
const EN_NEU = 'kuchen waage tangente roboter batterie achterbahn pixel planeten falten tierbau plotter magnetfeld kitrain verdauung galton'.split(' ');

function enReiterAuf(f, name) {
  if (fqs.mode[f]) { fqs.mode[f] = null; fqs.run = null; fqSave(); }
  showView(f);
  const b = $$(`#view-${f} .mus-tabs button`).find((x) => x.textContent.trim().endsWith(name)); if (b) b.click();
  window.scrollTo(0, 0);
}
let enAlle = null;
function enListe() {
  if (enAlle) return enAlle;
  const l = [];
  for (const [f, ids] of Object.entries(EN_WZ)) for (const id of ids.split(' ')) { const T = WZ_TOOLS[id]; if (T) l.push({ t: 'werkzeug', f, id, icon: T.icon, n: T.name, s: T.sub || '', go: () => probierenAuf(id) }); }
  for (const [f, tabs] of Object.entries(EN_REITER)) for (const [n, icon, s] of tabs) l.push({ t: 'werkzeug', f, icon, n, s, go: () => enReiterAuf(f, n) });
  for (const [f, S] of Object.entries(FQ_SUBJECTS)) if (W_FAECHER[f]) for (const m of S.modes || []) l.push({ t: 'quiz', f, icon: 'circle-help', n: m.name, s: m.sub || '', g: m.g, go: () => { fqs.mode[f] = m.id; fqs.run = null; fqSave(); showView(f); } });
  return (enAlle = l.map((x) => ({ ...x, q: sNorm(`${x.n} ${x.s} ${wName(x.f)}`) })));
}
// Eigene Fächer zuerst
const enMeine = () => [...new Set(Object.keys(state.subjects || {}).map((s) => fachOf(s)).filter(Boolean))];
function enSortiert(fs) { const m = enMeine(); return fs.slice().sort((a, b) => m.includes(b) - m.includes(a)); }
function enTipps(n) {
  const m = enMeine(), l = enListe(), auf = EN_NEU.map((id) => l.find((x) => x.id === id)).filter(Boolean), tag = Math.floor(Date.now() / 864e5) % auf.length;
  const rest = [...auf.slice(1 + tag % (auf.length - 1)), ...auf.slice(1, 1 + tag % (auf.length - 1))];
  return [auf[0], ...rest.sort((a, b) => (m.includes(b.f) || !m.length) - (m.includes(a.f) || !m.length))].slice(0, n);
}
// Vorschau: das echte Startbild des Werkzeugs, sonst sein Symbol
// Bilder der Werkzeuge macht werkzeuge/vorschaubilder.cjs
function enVorschau(x) {
  if (!x.id) return el('span', { class: 'en-bild' }, uiIcon(x.icon));
  const img = el('img', { src: `img/wz/${x.id}.webp`, alt: '', width: '360', height: '270', loading: 'lazy', decoding: 'async', onerror: () => img.replaceWith(uiIcon(x.icon)) });
  return el('span', { class: 'en-bild' }, img);
}
function enKarte(x) { return el('button', { type: 'button', class: 'en-karte', onclick: x.go }, enVorschau(x), el('b', {}, x.n), el('span', { class: 'en-f' }, wName(x.f))); }
function enZeile(x) { return el('button', { type: 'button', class: 'ui-row', onclick: x.go }, uiIcon(x.icon), el('span', { class: 'ui-row-t' }, el('b', {}, x.n), el('small', {}, x.s)), x.t === 'quiz' && el('span', { class: 'ui-val' }, x.g && x.g !== 'basics' ? `Klasse ${x.g}` : 'Quiz'), el('span', { class: 'ui-chev' }, uiIcon('chevron-right'))); }
function enSuche(q, f) {
  const w = sNorm(q).split(/[^a-z0-9]+/).filter(Boolean);
  return w.length ? enListe().filter((x) => (!f || x.f === f) && w.every((y) => x.q.includes(y))).sort((a, b) => sNorm(b.n).startsWith(w[0]) - sNorm(a.n).startsWith(w[0])) : [];
}

/* ---------- Verzeichnis und einzelnes Werkzeug ---------- */
const enW = { id: null, t: 'werkzeug', f: '', q: '' };
const probierenHash = () => `probieren${enW.id ? `/${enW.id}` : ''}`;
function probierenAuf(id = null, t, f) { enW.id = id && WZ_TOOLS[id] ? id : null; if (t) { enW.t = t; enW.f = f || ''; enW.q = ''; } showView('probieren'); }
function renderProbieren() {
  const box = $('#probieren-main'); $('#top-back').hidden = false;
  if (enW.id) {
    const x = enListe().find((y) => y.id === enW.id); $('#view-title').textContent = x ? wName(x.f) : 'Ausprobieren';
    if (box.dataset.id === enW.id && box.childElementCount) return;
    const mehr = enListe().filter((y) => y.id && y.f === x?.f && y.id !== enW.id), i = Math.max(0, mehr.findIndex((y) => EN_WZ[x.f].split(' ').indexOf(y.id) > EN_WZ[x.f].split(' ').indexOf(enW.id)));
    box.dataset.id = enW.id; box.replaceChildren(wzCard(enW.id), ...(mehr.length ? [wHead(`Mehr aus ${wName(x.f)}`), el('div', { class: 'en-reihe' }, [...mehr.slice(i), ...mehr.slice(0, i)].slice(0, 8).map(enKarte))] : []));
    return;
  }
  $('#view-title').textContent = 'Entdecken'; box.dataset.id = '';
  const out = el('div', { class: 'en-liste' }), alle = enListe();
  const zeichnen = () => {
    const l = enW.q.trim() ? enSuche(enW.q, enW.f) : alle.filter((x) => x.t === enW.t && (!enW.f || x.f === enW.f));
    if (!l.length) { out.replaceChildren(el('div', { class: 'nc-leer' }, el('p', {}, 'Dazu gibt es hier noch nichts. Versuch ein anderes Wort oder Fach.'))); return; }
    if (enW.q.trim()) { out.replaceChildren(el('div', { class: 'ui-group' }, l.slice(0, 60).map(enZeile))); return; }
    const g = parseInt(state.profile?.grade, 10);
    out.replaceChildren(...enSortiert([...new Set(l.map((x) => x.f))]).flatMap((f) => { const m = l.filter((x) => x.f === f);
      if (enW.t === 'quiz') m.sort((a, b) => Math.abs((+a.g || 5) - (g || 5)) - Math.abs((+b.g || 5) - (g || 5)));
      const wieviel = enW.t !== 'quiz' && innerWidth >= 1100 ? 5 : 4, kurz = !enW.f && m.length > wieviel ? m.slice(0, wieviel) : m;
      return [wHead(wName(f), kurz.length < m.length && el('button', { class: 'nc-more', onclick: () => { enW.f = f; renderProbieren(); window.scrollTo(0, 0); } }, `Alle ${m.length}`)), enW.t === 'quiz' ? el('div', { class: 'ui-group' }, kurz.map(enZeile)) : el('div', { class: 'en-gitter' }, kurz.map(enKarte))]; }));
  };
  const setzen = (o) => { Object.assign(enW, o); renderProbieren(); };
  const feld = el('input', { type: 'search', value: enW.q, placeholder: 'Quiz oder Übung suchen', 'aria-label': 'Quiz oder Übung suchen', autocomplete: 'off', enterkeyhint: 'search', oninput: (e) => { enW.q = e.target.value; zeichnen(); } });
  box.replaceChildren(el('label', { class: 'f-suche' }, uiIcon('search'), feld),
    el('div', { class: 'nc-tabrow', role: 'tablist' }, [['werkzeug', 'Ausprobieren'], ['quiz', 'Quiz']].map(([k, n]) => el('button', { role: 'tab', 'aria-selected': String(enW.t === k), class: enW.t === k ? 'active' : '', onclick: () => setzen({ t: k }) }, n))),
    el('div', { class: 'nc-chips', role: 'group', 'aria-label': 'Fach' }, [['', 'Alle Fächer'], ...enSortiert([...new Set(alle.map((x) => x.f))]).map((f) => [f, wName(f)])].map(([f, n]) => el('button', { class: enW.f === f ? 'active' : '', 'aria-pressed': String(enW.f === f), onclick: () => setzen({ f }) }, n))), out);
  zeichnen();
}

/* ---------- Suchfeld auf jeder Fachseite: Lernzettel, Quiz und Übungen dieses Fachs ---------- */
function fachSuche(f) {
  const out = el('div', { class: 'f-treffer', hidden: true }), wrap = el('div', { class: 'f-such' });
  const zeichnen = () => {
    const q = feld.value.trim(); wrap.parentElement?.classList.toggle('sucht', !!q); out.hidden = !q; if (!q) return out.replaceChildren();
    const z = sucheIn(q, { fach: f }).slice(0, 12), e = enSuche(q, f).slice(0, 12);
    out.replaceChildren(...[z.length > 0 && wHead('Themen'), z.length > 0 && el('div', { class: 'w-list' }, z.map((a) => wRow(a))), e.length > 0 && wHead('Quiz und Übungen'), e.length > 0 && el('div', { class: 'ui-group' }, e.map(enZeile)),
      !z.length && !e.length && el('div', { class: 'nc-leer' }, el('p', {}, `Zu „${q}“ gibt es in ${wName(f)} noch nichts.`), el('button', { class: 'btn', onclick: () => sucheAuf(q) }, 'In allen Fächern suchen'))].filter(Boolean));
  };
  const feld = el('input', { type: 'search', placeholder: `In ${wName(f)} suchen`, 'aria-label': `In ${wName(f)} suchen`, autocomplete: 'off', enterkeyhint: 'search', oninput: zeichnen, onfocus: () => { wIndex().then(() => wFile(f)).then(() => feld.value && zeichnen()).catch(() => {}); } });
  out.addEventListener('click', (e) => { if (e.target.closest('a, .ui-row')) setTimeout(() => { feld.value = ''; zeichnen(); }, 0); });
  wrap.append(el('label', { class: 'f-suche' }, uiIcon('search'), feld), out); return wrap;
}
if (currentView === 'probieren' || currentView === 'ueben' || currentView === 'wissen') render();
