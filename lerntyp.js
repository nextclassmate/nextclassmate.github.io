/* NextClassmate – Wie lernst du? Neun kurze Fragen zu den Lerngewohnheiten, dazu ein Typ und Tipps, die in die App führen.
   Bewusst kein Test nach „visuell“ oder „auditiv“: Dass man mit dem passenden Kanal deutlich besser lernt, ist nicht belegt
   (Pashler u. a. 2008; Clinton-Lisell & Litzinger 2024). Die Vorliebe wird trotzdem gefragt und ehrlich eingeordnet.
   Das Ergebnis liegt nur auf dem Gerät (LT_KEY). Danach stehen auf „Heute“ Vorschläge zum Typ, und der Test bietet sich einmal von selbst an.
   Wird nach wissen.js, karten.js und fokus.js geladen. */
'use strict';

const LT_KEY = 'schulplaner.lerntyp';
// Vier Gewohnheiten, die beim Lernen zählen. Je zwei Fragen, je Frage 0 bis 3 Punkte
const LT_BEREICHE = { abfragen: 'Dich selbst abfragen', verteilen: 'Früh anfangen und wiederholen', verstehen: 'Verstehen statt auswendig lernen', fokus: 'Bei der Sache bleiben' };
const LT_FRAGEN = [
  { b: 'verteilen', f: 'In einer Woche schreibst du eine Klassenarbeit. Wann fängst du an?', a: [['Am Abend davor', 0], ['Heute, jeden Tag ein bisschen', 3], ['Zwei oder drei Tage vorher', 1], ['Am Wochenende, dann alles auf einmal', 1]] },
  { b: 'abfragen', f: 'Wie lernst du dafür?', a: [['Ich lese Heft und Buch mehrmals durch', 0], ['Ich markiere und schreibe eine Zusammenfassung', 1], ['Ich mache das Heft zu und frage mich ab', 3], ['Ich löse Aufgaben und schaue zwischendurch nach', 2]] },
  { b: 'fokus', f: 'Wo liegt dein Handy, während du lernst?', a: [['Neben mir, ich schaue oft drauf', 0], ['In einem anderen Zimmer', 3], ['Neben mir, aber stumm', 1], ['In der Tasche oder Schublade', 2]] },
  { b: 'verstehen', f: 'Ihr bekommt eine neue Regel oder Formel. Was machst du damit?', a: [['Ich überlege, warum sie stimmt', 3], ['Ich lerne sie auswendig', 1], ['Ich schaue mir ein Beispiel dazu an', 2], ['Ich schreibe sie ab, das reicht erst mal', 0]] },
  { b: 'verteilen', f: 'Die Arbeit ist geschrieben. Was passiert mit dem Stoff?', a: [['Den schaue ich nicht mehr an', 0], ['Ich wiederhole ihn ab und zu kurz', 3], ['Ich hole ihn raus, wenn er wieder drankommt', 1], ['Ich gehe meine Fehler noch einmal durch', 2]] },
  { b: 'abfragen', f: 'Woran merkst du, dass du etwas kannst?', a: [['Es kommt mir beim Lesen bekannt vor', 0], ['Ich kann es ohne Heft aufschreiben', 3], ['Ich habe lange genug gelernt', 0], ['Ich schaffe die Aufgaben mit etwas Hilfe', 2]] },
  { b: 'verstehen', f: 'Jemand aus deiner Klasse versteht das Thema nicht. Was machst du?', a: [['Ich schicke ein Foto von meinem Heft', 0], ['Ich zeige, wie man die Aufgabe löst', 2], ['Ich lese vor, was im Heft steht', 1], ['Ich erkläre es mit eigenen Worten', 3]] },
  { b: 'fokus', f: 'Du willst eine halbe Stunde lernen. Wie läuft das meistens?', a: [['Ich schiebe es auf und fange spät an', 0], ['Ich bleibe dran und mache danach Pause', 3], ['Ich mache nebenbei noch etwas anderes', 1], ['Ich schweife ab, komme aber zurück', 2]] },
  { b: 'vorliebe', f: 'Letzte Frage: Womit lernst du am liebsten?', a: [['Mit Bildern, Skizzen und Videos', 'sehen'], ['Mit Zuhören und Reden', 'hoeren'], ['Mit Lesen und Schreiben', 'lesen'], ['Mit Ausprobieren', 'machen']] },
];

const ltKarten = () => { openDeckId = null; showView('cards'); };
const LT_TIPP = {
  karten: ['layers', 'Mit Karteikarten abfragen', 'Erst überlegen, dann umdrehen. Was du nicht wusstest, kommt bald wieder.', ltKarten],
  quiz: ['circle-help', 'Ein Quiz machen', 'Zeigt dir schnell, was schon sitzt und was nicht.', () => probierenAuf(null, 'quiz')],
  test: ['calendar-check', 'Deinen nächsten Test eintragen', 'Die App verteilt die Themen auf die Tage davor.', () => openEvent()],
  wiederholen: ['repeat', 'Lernzettel bewerten', 'Sag nach dem Lesen, wie sicher du bist. Dann schlägt dir die App das Thema wieder vor.', () => wissenOpen()],
  mix: ['shuffle', 'Gemischte Aufgaben lösen', 'Acht Aufgaben mit Lösungsweg. So lernst du, welcher Weg passt.', () => { wMix.fach = null; wMix.list = null; showView('ueben'); }],
  probieren: ['shapes', 'Etwas ausprobieren', 'Interaktive Übungen, bei denen du siehst, warum etwas so ist.', () => probierenAuf(null, 'werkzeug')],
  timer: ['timer', 'Den Fokus-Timer stellen', 'Fang klein an, zum Beispiel mit 15 Minuten. Das Handy bleibt so lange weg.', () => showView('fokus')],
};
// zettel: passender Lernzettel aus wissen/lernen.md
const LT_TYPEN = {
  verteilen: { n: 'Sprint-Typ', s: 'Du lernst viel auf einmal und meistens kurz vorher.', t: 'Für den nächsten Tag kann das reichen. Danach ist vieles schnell wieder weg. Die gleiche Zeit, auf mehrere Tage verteilt, bringt dir mehr.', tipps: ['test', 'wiederholen', 'karten'], zettel: ['verteilt-lernen', 'Verteilt lernen'] },
  abfragen: { n: 'Lese-Typ', s: 'Du liest und markierst viel, fragst dich aber selten ab.', t: 'Beim Lesen kommt dir alles bekannt vor. In der Arbeit musst du es aber selbst aus dem Kopf holen. Genau das kannst du vorher üben.', tipps: ['karten', 'quiz', 'mix'], zettel: ['selbst-abfragen', 'Sich selbst abfragen'] },
  verstehen: { n: 'Merk-Typ', s: 'Du lernst Dinge auswendig, auch wenn du sie noch nicht ganz verstehst.', t: 'Das klappt, solange die Frage genau so drankommt. Wenn du erklären kannst, warum etwas stimmt, kommst du auch mit neuen Aufgaben klar.', tipps: ['probieren', 'mix', 'quiz'], zettel: ['selbst-erklaeren', 'Sich etwas selbst erklären'] },
  fokus: { n: 'Sprung-Typ', s: 'Du springst beim Lernen oft zu etwas anderem.', t: 'Jede Unterbrechung kostet Zeit, weil du danach wieder reinfinden musst. Kurze Blöcke ohne Handy bringen dir mehr als ein langer Nachmittag mit Ablenkung.', tipps: ['timer', 'karten', 'quiz'], zettel: ['konzentration', 'Konzentration und Handy'] },
  plan: { n: 'Plan-Typ', s: 'Du lernst früh, fragst dich ab und bleibst dran.', t: 'Das sind die Gewohnheiten, die beim Lernen am meisten bringen. Jetzt lohnt es sich, Themen zu mischen und Älteres nicht zu vergessen.', tipps: ['mix', 'wiederholen', 'test'], zettel: ['mischen', 'Aufgaben mischen'] },
};
const LT_VORLIEBE = {
  sehen: ['eye', 'Du lernst am liebsten mit Bildern', 'Das passt gut zu Karten in Erdkunde, zu Geometrie und zum Aufbau einer Zelle.'],
  hoeren: ['ear', 'Du lernst am liebsten mit Zuhören', 'Das passt gut zu Aussprache, Hörverstehen und Gedichten.'],
  lesen: ['pencil', 'Du lernst am liebsten mit Lesen und Schreiben', 'Das passt gut zu Textaufgaben, Aufsätzen und Vokabeln.'],
  machen: ['hand', 'Du lernst am liebsten mit Ausprobieren', 'Das passt gut zu Versuchen, Matheaufgaben und Informatik.'],
};
// Ein Zeichen je Typ: wie das Lernen über die Zeit aussieht
const LT_BILD = {
  verteilen: [2, 2, 2, 2, 2, 2, 3, 5, 10, 22, 48].map((h, i) => `<rect x="${i * 16}" y="${48 - h}" width="10" height="${h}"/>`).join(''),
  abfragen: [170, 170, 170, 112].map((w, i) => `<rect x="0" y="${i * 13}" width="${w}" height="6"/>`).join(''),
  verstehen: Array.from({ length: 33 }, (_, i) => `<circle cx="${5 + i % 11 * 16}" cy="${5 + Math.floor(i / 11) * 19}" r="5"/>`).join(''),
  fokus: [[0, 30, 40], [30, 8, 12], [48, 24, 26], [84, 0, 10], [104, 36, 34], [148, 14, 22]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="6"/>`).join(''),
  plan: [[0, 14], [20, 21], [48, 28], [86, 36], [138, 44]].map(([x, h]) => `<rect x="${x}" y="${48 - h}" width="10" height="${h}"/>`).join(''),
};

const lt = { i: -1, a: [] }; // -1: Start oder Ergebnis, sonst die Nummer der Frage
function ltLaden() { try { const x = JSON.parse(localStorage.getItem(LT_KEY)); return x && LT_TYPEN[x.typ] && x.punkte ? x : null; } catch (e) { return null; } }

// Der Typ ist die Gewohnheit, an der am meisten zu holen ist. Läuft alles schon gut, ist es der Plan-Typ
function ltAuswerten(antworten) {
  const punkte = { abfragen: 0, verteilen: 0, verstehen: 0, fokus: 0 }; let vorliebe = null;
  LT_FRAGEN.forEach((q, i) => { const w = q.a[antworten[i]][1]; if (q.b === 'vorliebe') vorliebe = w; else punkte[q.b] += w; });
  const schwach = Object.keys(punkte).reduce((x, k) => (punkte[k] < punkte[x] ? k : x));
  return { typ: punkte[schwach] >= 4 ? 'plan' : schwach, punkte, vorliebe, am: todayIso() };
}

function ltSeite() {
  renderLerntyp(); window.scrollTo(0, 0);
  const h = $('#lerntyp-main h2'); if (h) h.focus({ preventScroll: true }); // damit Vorlesegeräte die neue Frage ansagen
}
function ltStart() { lt.i = 0; lt.a = []; ltSeite(); }
function ltAntwort(n) {
  lt.a[lt.i] = n; lt.i++;
  if (lt.i >= LT_FRAGEN.length) {
    try { localStorage.setItem(LT_KEY, JSON.stringify({ ...ltAuswerten(lt.a), ...(ltLaden()?.aus ? { aus: true } : {}) })); } catch (e) { toast('Speichern fehlgeschlagen'); }
    lt.i = -1; lt.a = [];
  }
  ltSeite();
}

function ltFrage() {
  const q = LT_FRAGEN[lt.i], n = LT_FRAGEN.length;
  return [el('div', { class: 'lt-top' }, el('span', {}, `Frage ${lt.i + 1} von ${n}`), el('button', { type: 'button', class: 'nc-link', onclick: () => { lt.i--; ltSeite(); } }, lt.i ? 'Zurück' : 'Abbrechen')),
    el('div', { class: 'ui-bar', role: 'progressbar', 'aria-label': 'Fortschritt', 'aria-valuemin': '0', 'aria-valuemax': String(n), 'aria-valuenow': String(lt.i) }, el('i', { style: `width:${100 * lt.i / n}%` })),
    el('h2', { class: 'lt-frage', tabindex: '-1' }, q.f),
    el('div', { class: 'lt-antworten' }, q.a.map(([t], i) => el('button', { type: 'button', class: lt.a[lt.i] === i ? 'on' : '', onclick: () => ltAntwort(i) }, t)))];
}
function ltIntro() {
  return [el('section', { class: 'card lt-intro' }, el('h2', { tabindex: '-1' }, 'Finde heraus, wie du lernst'),
    el('p', {}, 'Neun kurze Fragen, ungefähr zwei Minuten. Danach weißt du, welcher Typ du bist und was dir beim Lernen am meisten hilft.'),
    el('p', {}, 'Antworte so, wie es wirklich ist. Das Ergebnis bleibt auf diesem Gerät.'),
    el('button', { type: 'button', class: 'btn primary', onclick: ltStart }, 'Los geht’s'))];
}
function ltErgebnis(x) {
  const T = LT_TYPEN[x.typ], V = LT_VORLIEBE[x.vorliebe], bild = el('div', { class: 'lt-bild', 'aria-hidden': 'true' });
  bild.innerHTML = `<svg viewBox="0 0 172 48">${LT_BILD[x.typ]}</svg>`;
  return [el('section', { class: 'lt-typ' }, bild, el('h2', { tabindex: '-1' }, T.n), el('p', {}, T.s)),
    el('p', { class: 'lt-text' }, T.t),
    el('div', { class: 'pr-spalten' },
      el('div', {}, ...lnGruppe('Das hilft dir', T.tipps.map((k) => lnZeile(...LT_TIPP[k])).concat(lnZeile('book-open', `Lernzettel: ${T.zettel[1]}`, 'Warum das hilft, kurz erklärt', () => wissenOpen('lernen', T.zettel[0]))))),
      el('div', {}, el('h2', { class: 'ui-label' }, 'Deine Gewohnheiten'),
        el('section', { class: 'card lt-werte' }, el('dl', {}, Object.entries(LT_BEREICHE).map(([k, n]) => { const p = x.punkte[k] || 0; return el('div', {}, el('dt', {}, n), el('dd', {}, p >= 5 ? 'stark' : p >= 3 ? 'geht so' : 'ausbaufähig'), el('div', { class: 'ui-bar', 'aria-hidden': 'true' }, el('i', { style: `width:${Math.max(4, 100 * p / 6)}%` }))); }))),
        V && el('section', { class: 'card lt-mag' }, uiIcon(V[0]), el('div', {}, el('h2', {}, V[1]), el('p', {}, V[2]),
          el('p', {}, 'Vielleicht kennst du „visuelle“ und „auditive“ Lerntypen. Vorlieben gibt es, aber dass du damit deutlich besser lernst, ist nicht belegt. Wichtiger ist, wie du übst. ', el('a', { href: '#wissen/lernen/wenig-nutzen' }, 'Mehr dazu')))))),
    el('p', { class: 'lt-fuss' }, 'Der Test zeigt deine Gewohnheiten, und die kannst du ändern. Mach ihn in ein paar Wochen noch einmal.'),
    el('label', { class: 'check-label' }, el('input', { type: 'checkbox', checked: !x.aus, onchange: (e) => ltAendern({ aus: e.target.checked ? undefined : true }) }), 'Vorschläge dazu auf „Heute“ zeigen'),
    el('div', { class: 'lt-knoepfe' }, el('button', { type: 'button', class: 'btn', onclick: ltStart }, 'Test wiederholen'), el('button', { type: 'button', class: 'nc-link', onclick: ltLoeschen }, 'Ergebnis löschen'))];
}
function renderLerntyp() {
  const x = ltLaden();
  $('#lerntyp-main').replaceChildren(...(lt.i >= 0 ? ltFrage() : x ? ltErgebnis(x) : ltIntro()));
}

function ltAendern(neu) { const x = ltLaden(); if (x) localStorage.setItem(LT_KEY, JSON.stringify({ ...x, ...neu })); }
function ltLoeschen() { localStorage.removeItem(LT_KEY); ltSeite(); toast('Dein Ergebnis ist gelöscht.'); }

/* ---------- Heute: höchstens drei Vorschläge, die zum Typ passen ---------- */
// Themen, die gerade passen: aus dem nächsten Test, aus dem Unterricht, sonst aus den eigenen Fächern. Jeden Tag beginnt ein anderes Fach
function ltThemen() {
  const l = drVorschlaege().filter(([, grund]) => grund !== 'Heute wiederholen'), mein = enMeine().filter((x) => W_FAECHER[x]), f = mein.length ? mein : ['mathe', 'deutsch', 'englisch', 'bio'], tag = Math.floor(Date.now() / 864e5) % f.length;
  for (const x of [...f.slice(tag), ...f.slice(0, tag)]) { const a = drNaechstes(x); if (a && !l.some(([b]) => b === a)) l.push([a, wName(x)]); }
  return l;
}
const ltFokus = (hw) => { ltFokusWahl(15, hw); showView('fokus'); };
function ltFokusWahl(min, hw) { Object.assign(fokusW, fokusLaden(FOCUS_WAHL) || {}, { min, runden: 1, hw: hw?.id || null, text: '' }); fokusMerken(); }
const ltQuiz = ([a, grund] = []) => a && ['circle-help', `Quiz: ${a.t}`, `${grund}. Zeigt dir, was schon sitzt.`, () => themaAuf(a, 'quiz')];
const ltMix = () => ['shuffle', 'Acht gemischte Aufgaben', 'Erst selbst lösen, dann vergleichen.', () => mixOpen(null)];
const LT_HEUTE = {
  verteilen(l) {
    const e = drTests().find((x) => x.date > todayIso());
    return [e ? ['calendar-check', `${e.subject}: heute schon anfangen`, `${EVENT_TYPES[e.type] || 'Test'} ${drWann(e.date)}. Ein kleiner Teil reicht für heute.`, () => { drW.test = e.id; drW.wahl = !topicsOf(e).length; showView('ueben'); }]
      : ['calendar-check', 'Nächsten Test eintragen', 'Dann verteilt die App den Stoff auf die Tage davor.', () => openEvent()],
    ['timer', '15 Minuten lernen', 'Lieber oft kurz als einmal ganz lang.', () => ltFokus()],
    l[0] && ['repeat', l[0][0].t, `${l[0][1]}. Heute kurz ansehen, später wiederholen.`, () => themaAuf(l[0][0])]];
  },
  abfragen: (l) => [ltQuiz(l.find(([a]) => a.c > 3)), ltMix(), ['layers', decks().length ? 'Mit Karteikarten abfragen' : 'Eigene Karteikarten anlegen', 'Erst überlegen, dann umdrehen.', ltKarten]],
  verstehen(l) {
    const p = l.map(([a]) => thZu(a.f, a.i).proben[0]).find(Boolean), a = l[0]?.[0], b = l.find(([x]) => x.n && x !== a)?.[0];
    return [p && [p.icon, `Ausprobieren: ${p.n}`, p.s, p.go], a && ['message-circle', `Erklär es selbst: ${a.t}`, 'Lies es, mach es zu und sag es mit eigenen Worten.', () => themaAuf(a)], b && ['pencil', `Aufgaben: ${b.t}`, 'Mit Lösungsweg zum Vergleichen.', () => themaAuf(b, 'aufgaben')]];
  },
  fokus(l) {
    const h = state.homework.filter((x) => !x.done).sort((a, b) => a.due.localeCompare(b.due))[0];
    return [h ? ['timer', `15 Minuten: ${h.subject || 'Hausaufgabe'}`, `${h.text || 'Hausaufgabe'}. Handy weg und los.`, () => ltFokus(h)] : ['timer', '15 Minuten ohne Ablenkung', 'Such dir eine Sache aus, dann mach Pause.', () => ltFokus()],
      !tcDoneToday() && ['list-checks', '10 Fragen für heute', 'Kurz und schnell geschafft.', () => tcOpen()], ltQuiz(l.find(([a]) => a.c > 3))];
  },
  plan: (l) => [ltMix(), l[0] && ['book-open', `Neu für dich: ${l[0][0].t}`, `${l[0][1]}. Das Thema hast du noch nicht gelesen.`, () => themaAuf(l[0][0])], ltQuiz(l.slice(1).find(([a]) => a.c > 3))],
};
function ltHeute() {
  const x = ltLaden(); if (!x || x.aus || typeof wk === 'undefined' || !wk.index) return null;
  return el('section', { class: 'card lt-heute' },
    el('div', { class: 'td-h' }, el('h2', {}, `Für dich als ${LT_TYPEN[x.typ].n}`), el('button', { type: 'button', class: 'nc-more', onclick: () => showView('lerntyp') }, 'Ergebnis')),
    el('div', { class: 'ui-group' }, LT_HEUTE[x.typ](ltThemen()).filter(Boolean).slice(0, 3).map((z) => lnZeile(...z))));
}

/* ---------- Einmal von selbst anbieten ---------- */
// Nie am ersten Tag, nur auf „Heute“ und nie direkt nach einem anderen Fenster. Wer ablehnt, wird nicht noch einmal gefragt
const LT_GEFRAGT = 'schulplaner.lerntypGefragt';
let ltUhr = 0;
function ltAnbieten() {
  clearTimeout(ltUhr);
  const erster = localStorage.getItem('schulplaner.firstOpen');
  if (ltLaden() || localStorage.getItem(LT_GEFRAGT) || !erster || erster === todayIso() || !localStorage.getItem(BETA_KEY)) return;
  if (document.querySelector('dialog[open], #ia-sheet')) return; // beim nächsten Öffnen wieder
  if (currentView !== 'today' || ncBusy() || document.hidden || document.activeElement?.matches('input, textarea, select, [contenteditable]')) { ltUhr = setTimeout(ltAnbieten, 15000); return; }
  localStorage.setItem(LT_GEFRAGT, '1');
  const dlg = el('dialog', { class: 'lt-frag', 'aria-labelledby': 'lt-frag-titel' }), bild = el('div', { class: 'lt-frag-bild', 'aria-hidden': 'true' });
  bild.innerHTML = Object.entries(LT_TYPEN).map(([k, T], i) => `<div style="--n:${i}"><svg viewBox="0 0 172 48">${LT_BILD[k]}</svg><b>${T.n}?</b></div>`).join('');
  dlg.append(bild, el('div', { class: 'lt-frag-text' }, el('h2', { id: 'lt-frag-titel', tabindex: '-1', autofocus: '' }, 'Wie lernst du eigentlich?'),
    el('p', {}, 'Neun kurze Fragen. Danach schlägt dir „Heute“ vor, was beim Lernen zu dir passt.'),
    el('p', { class: 'lt-klein' }, 'Dein Ergebnis bleibt auf diesem Gerät.'),
    el('button', { type: 'button', class: 'btn primary', onclick: () => { dlg.close(); showView('lerntyp'); ltStart(); } }, 'Test starten'),
    el('button', { type: 'button', class: 'btn', onclick: () => { dlg.close(); toast('Alles klar. Du findest den Test unter „Lernen“.'); } }, 'Nicht jetzt')));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}
ltUhr = setTimeout(ltAnbieten, 7000);
document.addEventListener('visibilitychange', () => { clearTimeout(ltUhr); if (!document.hidden) ltUhr = setTimeout(ltAnbieten, 7000); });

// Zeile auf der Seite „Lernen“ (wissen.js)
function ltKarte() {
  const x = ltLaden();
  return el('a', { class: 'w-lernen', href: '#lerntyp', onclick: (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); showView('lerntyp'); } },
    el('span', { class: 'fz', style: '--c:var(--accent)', 'aria-hidden': 'true' }, uiIcon('compass')),
    el('span', {}, el('b', {}, x ? `Du bist ein ${LT_TYPEN[x.typ].n}` : 'Wie lernst du?'), el('small', {}, x ? 'Ergebnis und Tipps ansehen' : 'Finde in zwei Minuten deinen Typ heraus')), uiIcon('chevron-right', 'ui-chev'));
}
S_ORTE.push(['Wie lernst du?', 'compass', 'lerntyp', 'lerntyp lerntypen test typ visuell auditiv lerner gewohnheiten']);
if (['lerntyp', 'wissen', 'today'].includes(currentView)) render();
