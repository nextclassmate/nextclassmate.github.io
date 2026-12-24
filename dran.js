/* Dran: Vorschläge, die zur Schule passen. Der nächste Test mit seinen Themen, die Fächer von heute, das nächste Thema je Fach.
   Lädt nach themen.js und vor wissen.js; die Funktionen laufen erst, wenn alles da ist. */
'use strict';

/* ---------- Was steht an? ---------- */
const DR_TESTS = ['test', 'klassenarbeit', 'klausur', 'referat'];
const drTests = () => state.events.filter((e) => DR_TESTS.includes(e.type) && fachOf(e.subject) && e.date >= todayIso() && daysBetween(todayIso(), e.date) <= 28).sort((a, b) => a.date.localeCompare(b.date));
const drWann = (d) => { const n = daysBetween(todayIso(), d); return n === 0 ? 'heute' : n === 1 ? 'morgen' : `in ${n} Tagen`; };
const drName = (e) => `${e.subject}: ${EVENT_TYPES[e.type] || 'Test'}`;
// Jede Zeile bei „Themen“ des Tests wird einem Thema der Sammlung zugeordnet
function drThemen(e) {
  if (!wk.index) return [];
  const f = fachOf(e.subject), zeilen = topicsOf(e).length ? topicsOf(e) : [e.title || ''];
  const treffer = zeilen.map((z) => {
    const t = z.replace(/klassenarbeit|kurzarbeit|test|klausur|referat|unit|kapitel|seite|s\.\s*\d+|über/gi, ' ').replace(new RegExp(e.subject.replace(/[^\p{L}\p{N} ]/gu, ''), 'gi'), ' ').trim();
    return t && (wk.index.find((a) => a.f === f && a.t === z) || sucheIn(t, { fach: f })[0] || sucheIn(t, { fach: f, oder: true })[0]);
  });
  return treffer.filter((a, i, l) => a && l.indexOf(a) === i);
}
// Fächer von heute; ist heute frei, vom letzten Schultag der Woche davor
function drSchultag() {
  for (let i = 0; i < 5; i++) {
    const d = addDays(new Date(), -i), ds = iso(d); if (weekdayIndex(d) >= state.settings.days || holidayOn(ds)) continue;
    const l = lessonsOfDay(weekdayIndex(d), weekOf(d)).filter((x) => changeOf(ds, x)?.type !== 'ausfall');
    const f = [...new Set(effectiveSubjects(l, ds).map(fachOf).filter(Boolean))];
    if (f.length) return { f, wann: i === 0 ? 'Heute im Unterricht' : i === 1 ? 'Gestern im Unterricht' : `Am ${d.toLocaleDateString('de-DE', { weekday: 'long' })} im Unterricht` };
  }
  return { f: [], wann: '' };
}
// Ein noch nicht gelesenes Thema des Fachs, jeden Tag ein anderes
function drNaechstes(f) {
  const g = parseInt(state.profile?.grade, 10), frei = (wk.index || []).filter((a) => a.f === f && wPasst(a) && !wData().gelesen[`${a.f}/${a.i}`]);
  const genau = frei.filter((a) => a.v <= g && a.z >= g), l = genau.length ? genau : frei;
  return l.length ? l[(Math.floor(Date.now() / 864e5) * 7) % l.length] : null;
}

/* ---------- Ein Thema mit allem, was es dazu gibt ---------- */
function themaAuf(a, k = 'lernen') { wk.schritt = { id: `${a.f}/${a.i}`, k }; $('#wissen-main').dataset.key = ''; wissenOpen(a.f, a.i); }
function themaKarte(a, { fach = false, zu } = {}) {
  const auf = (k) => { zu?.(); themaAuf(a, k); };
  const S = [['lernen', 'Erklärung', 'book-open'], thZu(a.f, a.i).proben.length && ['probe', 'Interaktiv', 'shapes'], a.n && ['aufgaben', 'Aufgaben', 'pencil'], a.c > 3 && ['quiz', 'Quiz', 'circle-help'], a.c && ['karten', 'Karten', 'layers']].filter(Boolean);
  return el('div', { class: 'dr-thema' }, el('button', { class: 'dr-titel', onclick: () => auf('lernen') }, el('b', {}, a.t), el('span', {}, fach ? `${wName(a.f)}, ${wLevel(a)}` : a.k)),
    el('div', { class: 'dr-schritte' }, S.map(([k, n, ic]) => el('button', { onclick: () => auf(k), 'aria-label': `${n}: ${a.t}` }, uiIcon(ic), n))));
}

/* ---------- Der nächste Test: Thema wählen, dann direkt loslegen ---------- */
const drW = { test: null, wahl: false, alle: false };
function drTestKarte(neu) {
  const tests = drTests(); if (!tests.length || !wk.index) return null;
  const e = tests.find((x) => x.id === drW.test) || tests[0], f = fachOf(e.subject), themen = drThemen(e), wahl = drW.wahl || !themen.length;
  const zeilen = topicsOf(e), an = (a) => zeilen.includes(a.t);
  const um = (a) => { e.note = (an(a) ? zeilen.filter((z) => z !== a.t) : [...zeilen, a.t]).join('\n'); drW.wahl = true; save(); neu(); };
  const alle = wk.index.filter((a) => a.f === f), passt = alle.filter((a) => wPasst(a) || an(a)), liste = drW.alle || !passt.length ? alle : passt.slice(0, 10);
  return el('section', { class: 'dr-test' },
    el('div', { class: 'dr-kopf' }, el('div', {}, el('h2', {}, drName(e)), el('p', {}, `${drWann(e.date)}, ${parseIso(e.date).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'long' })}`)),
      themen.length > 0 && el('button', { class: 'nc-more', onclick: () => { drW.wahl = !drW.wahl; drW.alle = false; neu(); } }, wahl ? 'Fertig' : 'Themen ändern')),
    wahl && el('p', { class: 'dr-frage' }, 'Was kommt dran? Wähle ein oder mehrere Themen.'),
    wahl && el('div', { class: 'nc-chips dr-wahl' }, liste.map((a) => el('button', { class: an(a) ? 'active' : '', 'aria-pressed': String(an(a)), onclick: () => um(a) }, a.t)), liste.length < alle.length && el('button', { class: 'dr-mehr', onclick: () => { drW.alle = true; drW.wahl = true; neu(); } }, `Alle ${alle.length} Themen`)),
    !wahl && el('div', { class: 'dr-themen' }, themen.slice(0, 4).map((a) => themaKarte(a))),
    tests.length > 1 && el('div', { class: 'dr-auch' }, el('span', {}, 'Auch bald:'), tests.filter((x) => x !== e).slice(0, 3).map((x) => el('button', { class: 'nc-more', onclick: () => { drW.test = x.id; drW.wahl = false; drW.alle = false; neu(); } }, `${x.subject} ${drWann(x.date)}`))));
}
// Streifen mit den Fächern von heute
function drFaecher() {
  const t = drSchultag(); if (!t.f.length) return null;
  return [wHead(t.wann), el('div', { class: 'en-reihe dr-tag' }, t.f.map((f) => { const a = drNaechstes(f);
    return el('div', { class: 'dr-fach' }, el('button', { class: 'en-karte', onclick: () => wissenOpen(f) }, wBild(f), el('b', {}, wName(f))), a && el('button', { class: 'dr-tipp', onclick: () => themaAuf(a) }, a.t), wHasQuiz(f) && el('button', { class: 'dr-quiz', onclick: () => showView(f) }, uiIcon('circle-help'), 'Quiz')); }))];
}
// Vorschläge für die Startseite von „Lernen“: [Thema, warum]
function drVorschlaege() {
  const out = [], rein = (a, w) => { if (a && !out.some(([b]) => b === a)) out.push([a, w]); };
  for (const e of drTests().slice(0, 2)) drThemen(e).slice(0, 2).forEach((a) => rein(a, `${EVENT_TYPES[e.type] || 'Test'} ${drWann(e.date)}`));
  wDue().slice(0, 2).forEach((a) => rein(a, 'Heute wiederholen'));
  const t = drSchultag(); t.f.forEach((f) => { if (out.length < 5) rein(drNaechstes(f), t.wann.replace(' im Unterricht', ' in der Schule')); });
  return out.slice(0, 5);
}

/* ---------- Test eintragen: passende Themen zum Antippen ---------- */
function drEventThemen() {
  const f = $('#dlg-event form'), box = $('#event-themen'), fach = fachOf(f.subject.value); box.replaceChildren();
  if (!fach || !DR_TESTS.includes(f.type.value)) return;
  if (!wk.index) { wIndex().then(drEventThemen).catch(() => {}); return; }
  const da = f.note.value.split('\n').map((z) => z.trim()), l = wk.index.filter((a) => a.f === fach && wPasst(a) && !da.includes(a.t)).slice(0, 8);
  if (l.length) box.append(el('p', { class: 'muted small' }, 'Zum Antippen, dann bekommst du passende Übungen:'), el('div', { class: 'nc-chips' }, l.map((a) => el('button', { type: 'button', onclick: () => { f.note.value = [...f.note.value.split('\n').filter((z) => z.trim()), a.t].join('\n'); drEventThemen(); } }, a.t))));
}
document.addEventListener('DOMContentLoaded', () => { const f = $('#dlg-event form'); f.subject.addEventListener('input', drEventThemen); f.type.addEventListener('change', drEventThemen); });

/* ---------- Tests und Termine: Ferien und Schnelleintrag ---------- */
function drFerien(n = 3) {
  const land = LAND_CODES[state.profile?.land]; if (!land || state.profile?.school === 'Uni / Hochschule') return [];
  return (FERIEN[land] || []).filter(([, bis]) => bis >= todayIso()).slice(0, n);
}
function drTermine() {
  const art = (ic, n, sub, type) => el('button', { class: 'tm-art', onclick: () => openEvent(null, { type }) }, uiIcon(ic), el('b', {}, n), el('span', {}, sub));
  const nutzen = (ic, t) => el('li', {}, uiIcon(ic), el('span', {}, t));
  return [el('div', { class: 'tm-leer' }, el('img', { src: 'img/szene/termin.webp', alt: '', width: 480, height: 480 }), el('div', {}, el('h2', {}, 'Was steht als Nächstes an?'), el('p', {}, 'Trag deinen ersten Termin ein. Fach und Datum reichen.'))),
    el('div', { class: 'tm-arten' }, art('pencil', 'Klassenarbeit', 'Mit Themen und Lernplan', 'klassenarbeit'), art('list-checks', 'Test', 'Auch Vokabeltests', 'test'), art('mic', 'Referat', 'Mit Vorbereitungszeit', 'referat'), art('bus', 'Ausflug', 'Oder etwas anderes', 'ausflug')),
    wHead('Das bekommst du dafür'), el('ul', { class: 'tm-nutzen' }, nutzen('timer', 'Du siehst jeden Tag, wie viel Zeit noch bleibt.'), nutzen('book-open', 'Unter „Üben“ stehen Erklärung, Quiz und Karten zu genau deinem Thema.'), nutzen('calendar-check', 'Ein Lernplan verteilt die Themen auf die Tage davor.'))];
}
function drFerienListe() {
  const l = drFerien(); if (!l.length) return state.profile?.land ? [] : [wHead('Ferien'), el('p', { class: 'muted' }, 'Trag in den Einstellungen dein Bundesland ein, dann stehen hier deine Ferien. '), el('button', { class: 'btn', onclick: () => showView('settings') }, 'Bundesland eintragen')];
  return [wHead(`Ferien in ${state.profile.land}`), el('ul', { class: 'tm-ferien' }, l.map(([a, b, n]) => el('li', {}, el('b', {}, n), el('span', {}, `${formatDate(a, false)} bis ${formatDate(b, false)}`), el('em', {}, a <= todayIso() ? 'läuft gerade' : drWann(a)))))];
}
