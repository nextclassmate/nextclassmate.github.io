/* NextClassmate – Heute: aktuelle Stunde, Schultag, Packliste, Tests mit Lernplan.
   Wird vor app.js geladen; die Funktionen laufen erst, wenn app.js fertig ist. */
'use strict';

/* ---------- Ferien im eigenen Bundesland ---------- */
function holidayOn(date) {
  if (state.profile?.school === 'Uni / Hochschule') return null;
  const list = FERIEN[LAND_CODES[state.profile?.land]] || [];
  const h = list.find(([start, end]) => start <= date && date <= end);
  return h ? { start: h[0], end: h[1], name: h[2] } : null;
}
// Nächster Schultag: Wochenenden und Ferien werden übersprungen
function nextSchoolDay(d) {
  let x = addDays(d, 1);
  for (let i = 0; i < 80 && (weekdayIndex(x) >= state.settings.days || holidayOn(iso(x))); i++) x = addDays(x, 1);
  return x;
}

const dayWhen = (d) => dayName(d).replace(/^(Heute|Morgen)$/, (x) => x.toLowerCase()); // „für morgen“, aber „für Montag“

/* ---------- Symbol je Fach ---------- */
const SUBJECT_ICONS = [
  [/mathe|algebra|geometrie|rechnen/, 'sigma'], [/deutsch|literatur/, 'book-open'], [/engl|franz|span|ital|russ|chin|sprach/, 'languages'], [/latein|griech/, 'landmark'],
  [/bio/, 'leaf'], [/chem/, 'flask-conical'], [/phys/, 'atom'], [/info|computer|medien/, 'laptop'], [/astro/, 'telescope'],
  [/gesch/, 'scroll-text'], [/geo|erdk/, 'globe'], [/polit|sozial|sowi|gemeinsch|wirtschaft|recht/, 'scale'], [/reli|ethik|philo|werte/, 'hand-heart'],
  [/kunst|zeichn|gestalt/, 'palette'], [/musik|chor|orchester/, 'music'], [/sport/, 'dumbbell'], [/schwimm/, 'waves'], [/theater|darstell/, 'drama'],
  [/technik|werk/, 'wrench'], [/hausw|koch/, 'chef-hat'], [/sach/, 'compass'], [/klassen|tutor|ag\b/, 'users'],
];
function subjectIcon(name) {
  const s = (name || '').toLowerCase();
  return (SUBJECT_ICONS.find(([re]) => re.test(s)) || [0, 'book'])[1];
}

/* ---------- Kopfkarte ---------- */
// Was ist gerade los? Liefert Überschrift, Text, Restzeit und Fortschritt
function dayStatus(now) {
  const mins = nowMinutes(), ds = iso(now), wd = weekdayIndex(now);
  const hol = holidayOn(ds);
  const firstOf = (d) => { const l = lessonsOfDay(weekdayIndex(d), weekOf(d)).find((x) => changeOf(iso(d), x)?.type !== 'ausfall'); return l && { l, start: lessonTimes(l).start, s: l.cell.subject }; };
  const nd = nextSchoolDay(now), first = firstOf(nd);
  const start = first ? `${dayName(nd)} geht es um ${first.start} Uhr mit ${first.s} los.` : '';
  if (hol) {
    const total = daysBetween(hol.start, hol.end) + 1, day = daysBetween(hol.start, ds) + 1, left = total - day + 1;
    return { hol, k: 'Ferien', v: hol.name, d: left === 1 ? 'Heute ist der letzte Ferientag.' : `Erster Schultag: ${nd.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}`, big: left, unit: left === 1 ? 'Tag frei' : 'Tage frei', pct: day / total, foot: [`Tag ${day} von ${total}`, `${Math.round(day / total * 100)} %`], color: 'var(--green)', icon: hol.name === 'Sommerferien' ? 'palmtree' : /Weih|Wint/.test(hol.name) ? 'snowflake' : 'tent' };
  }
  const lessons = wd < state.settings.days ? lessonsOfDay(wd, weekOf(now)) : [];
  const held = lessons.filter((l) => changeOf(ds, l)?.type !== 'ausfall');
  if (!held.length) return { k: wd > 4 ? 'Wochenende' : 'Heute', v: lessons.length ? 'Alles fällt aus' : wd > 4 ? 'Schulfrei' : Object.keys(state.timetable).length ? 'Kein Unterricht' : `Hallo${state.profile?.name ? ` ${state.profile.name}` : ''}!`, d: start || (Object.keys(state.timetable).length ? 'Genieß den Tag!' : ''), icon: wd > 4 ? 'coffee' : 'calendar-days', color: 'var(--orange)', setup: !Object.keys(state.timetable).length };
  const subj = (l) => { const c = changeOf(ds, l); return (c?.type === 'vertretung' && c.subject) || l.cell.subject; };
  const room = (l) => { const c = changeOf(ds, l); const r = (c?.type === 'vertretung' && c.room) || l.cell.room; return r && (/^(raum|halle)/i.test(r) ? r : `Raum ${r}`); };
  const T = (l) => { const t = lessonTimes(l); return [toMinutes(t.start), toMinutes(t.end), t.start, t.end]; };
  const cur = held.find((l) => { const [a, b] = T(l); return mins >= a && mins < b; });
  const next = held.find((l) => T(l)[0] > mins);
  const then = next && `Danach ${subj(next)} um ${T(next)[2]}`;
  if (cur) {
    const [a, b, , end] = T(cur), parts = lessonParts(cur), inPart = parts.find((p) => mins >= toMinutes(p.start) && mins < toMinutes(p.end));
    if (!inPart) { const p = parts.find((x) => toMinutes(x.start) > mins), left = toMinutes(p.start) - mins; return { k: 'Pause', v: subj(cur), d: `Weiter um ${p.start} Uhr`, big: left, unit: 'Min. Pause', color: 'var(--orange)', icon: 'coffee' }; }
    const left = parts.reduce((n, p) => n + Math.max(0, toMinutes(p.end) - Math.max(mins, toMinutes(p.start))), 0); // Pausen im Block zählen nicht
    return { k: 'Jetzt', v: subj(cur), d: [room(cur), `bis ${end} Uhr`].filter(Boolean).join(' · '), big: left, unit: 'Min.', pct: (mins - a) / (b - a), foot: [then || 'Letzte Stunde für heute'], color: subjectColor(subj(cur)), icon: subjectIcon(subj(cur)) };
  }
  if (next) {
    const [a, , s] = T(next), left = a - mins, running = held.some((l) => T(l)[1] <= mins);
    return { k: running ? 'Pause' : 'Erste Stunde', v: subj(next), d: [`um ${s} Uhr`, room(next)].filter(Boolean).join(' · '), big: left < 100 ? left : Math.floor(left / 60), unit: left < 100 ? 'Min.' : 'Std.', color: subjectColor(subj(next)), icon: subjectIcon(subj(next)) };
  }
  const nh = holidayOn(iso(addDays(now, 1)));
  return { k: 'Geschafft', v: nh ? `Ab morgen ${nh.name}!` : 'Schluss für heute', d: nh ? `Frei bis ${formatDate(nh.end, false)}` : start || 'Zeit für dich.', icon: nh ? 'party-popper' : 'check-check', color: 'var(--green)' };
}
function renderHero(now) {
  const week = weekOf(now), wx = weatherNow(), s = dayStatus(now); loadWeather();
  $('#view-title').textContent = now.toLocaleDateString('de-DE', { weekday: innerWidth < 480 ? 'short' : 'long', day: 'numeric', month: 'long' });
  const sub = [week && `${week}-Woche`, wx && `${wx.temp}°, ${wx.text}${wx.rain >= 60 ? ', Regenjacke mitnehmen' : ''}`].filter(Boolean).join(' · ');
  $('#today-hero').replaceChildren(...[
    sub && el('p', { class: 'td-sub', title: wx ? `Wetter in ${wx.place}` : null }, sub),
    el('div', { class: `td-now ${s.hol ? 'frei' : ''}`, style: `--c:${s.color}` },
      el('div', { class: 'td-now-t' }, !s.setup && el('span', {}, s.k), el('h2', {}, s.v), s.d && el('p', {}, s.d)),
      s.big == null && nicoBild(s.setup ? 'hallo' : s.k === 'Geschafft' ? 'jubelt' : 'schlaeft'),
      s.hol && nicoBild('schlaeft'),
      s.big != null && el('div', { class: 'td-now-n' }, el('b', {}, s.big), el('span', {}, s.unit)),
      s.pct != null && el('div', { class: 'ui-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(s.pct * 100)) }, el('i', { style: `width:${Math.max(3, s.pct * 100)}%` })),
      s.foot && el('p', { class: 'td-now-foot' }, s.foot.join(' · ')),
      null)].filter(Boolean));
}

/* ---------- Eine Hausaufgabe zum Abhaken ---------- */
function miniHomework(h, showSubject = false) {
  return el('li', { class: `mini-hw clickable ${h.done ? 'done' : ''}`, onclick: () => openHomework(h) },
    el('button', { class: `check small ${h.done ? 'on' : ''}`, 'aria-label': h.done ? 'Als offen markieren' : 'Als erledigt markieren', onclick: (e) => { e.stopPropagation(); toggleHomework(h.id); } }, h.done ? '✓' : ''),
    el('div', { class: 'main' },
      showSubject && el('span', { class: 'hw-subject', style: `color:color-mix(in srgb, ${subjectColor(h.subject)} 80%, var(--text))` }, h.subject || 'Ohne Fach'),
      el('span', { class: 'title' }, h.text || '(ohne Text)')));
}

/* ---------- Der Schultag als Zeitleiste ---------- */
function lessonRow(l, date, isToday, mins) {
  const t = lessonTimes(l), subject = l.cell.subject, ch = changeOf(date, l);
  const a = toMinutes(t.start), b = toMinutes(t.end), off = ch?.type === 'ausfall';
  const isNow = isToday && mins >= a && mins < b && !off, past = isToday && mins >= b;
  const newSubj = ch?.type === 'vertretung' && ch.subject && !sameSubject(ch.subject, subject) ? ch.subject : null;
  const shown = newSubj || subject, room = (ch?.type === 'vertretung' && ch.room) || l.cell.room, teacher = (ch?.type === 'vertretung' && ch.teacher) || l.cell.teacher;
  const hw = state.homework.filter((h) => h.due === date && sameSubject(h.subject, subject));
  return el('li', { class: `tl ${isNow ? 'now' : ''} ${past ? 'past' : ''} ${off ? 'off' : ''}`, style: `--c:${subjectColor(shown)}` },
    el('div', { class: 'tl-time' }, el('b', {}, t.start), el('span', {}, t.end)),
    el('div', { class: 'tl-card' },
      el('button', { class: 'tl-main', 'aria-label': `${shown}, ${t.start} bis ${t.end}. Ausfall oder Vertretung eintragen`, onclick: () => openChange(l, date) },
        uiTile(subjectIcon(shown), subjectColor(shown)),
        el('span', { class: 'tl-t' }, el('b', {}, shown, newSubj && el('s', {}, subject)), el('small', {}, [room, teacher].filter(Boolean).join(' · ') || `${lessonLabel(l)} Stunde`)),
        off && el('span', { class: 'ui-chip', style: '--c:var(--red)' }, 'Fällt aus'), ch?.type === 'vertretung' && el('span', { class: 'ui-chip', style: '--c:var(--orange)' }, 'Vertretung')),
      el('button', { class: 'tl-add', 'aria-label': `Hausaufgabe für ${subject} eintragen`, title: 'Hausaufgabe eintragen', onclick: () => openHomework(null, { subject, due: nextLessonDate(subject, parseIso(date)) || iso(addDays(parseIso(date), 1)) }) }, uiIcon('plus')),
      isNow && el('div', { class: 'ui-bar tl-bar' }, el('i', { style: `width:${(mins - a) / (b - a) * 100}%` })),
      ch?.note && el('p', { class: 'tl-note' }, ch.note),
      hw.length > 0 && el('ul', { class: 'tl-hw' }, hw.map((h) => miniHomework(h)))));
}
// Noch kein Stundenplan: die vier häufigsten Wünsche, ohne dass man vorher etwas einrichten muss
function todayStart() {
  const row = (ic, t, sub, go) => el('button', { class: 'st-row', onclick: go }, uiIcon(ic), el('span', {}, el('b', {}, t), el('small', {}, sub)), uiIcon('chevron-right'));
  return el('div', { class: 'td-start' }, el('h2', {}, 'Was möchtest du machen?'),
    row('search', 'Etwas nachschlagen', 'Thema eingeben, Erklärung lesen', () => sucheAuf()),
    row('target', 'Üben', 'Aufgaben mit Lösungen, Karteikarten, Vokabeln', () => showView('ueben')),
    row('notebook-pen', 'Hausaufgabe aufschreiben', 'Damit du sie nicht vergisst', () => openHomework()),
    row('calendar-days', 'Stundenplan eintragen', 'Am schnellsten mit einem Foto', () => showView('timetable')));
}
// Überschrift eines Abschnitts mit Symbol; faltbare Abschnitte sind auf dem Handy erst zu
const tdOffen = new Set();
function tdKopf(icon, titel, rechts, falte) {
  const h = el('div', { class: 'ui-head td-kopf' }, uiIcon(icon), el('h2', {}, titel), rechts);
  if (!falte) return h;
  h.classList.add('faltbar');
  const auf = () => { const c = h.closest('.td-falte'); if (!c || !matchMedia('(max-width: 640px)').matches) return; if (tdOffen.has(falte)) tdOffen.delete(falte); else tdOffen.add(falte); const an = tdOffen.has(falte); c.classList.toggle('offen', an); k.setAttribute('aria-expanded', String(an)); };
  const k = el('button', { class: 'td-pfeil', 'aria-label': `${titel} auf- oder zuklappen`, 'aria-expanded': String(tdOffen.has(falte)) }, uiIcon('chevron-down'));
  h.append(k); h.addEventListener('click', (e) => { if (e.target.closest('button:not(.td-pfeil), a')) return; auf(); });
  return h;
}
const tdFalte = (k) => `td-falte ${tdOffen.has(k) ? 'offen' : ''}`;
// Das Wichtigste in Zahlen; ein Tipp führt direkt hin
function tdBlick() {
  const offen = state.homework.filter((h) => !h.done), morgen = offen.filter((h) => h.due <= iso(nextSchoolDay(new Date()))).length;
  const test = state.events.filter((e) => e.date >= todayIso()).sort((a, b) => a.date.localeCompare(b.date))[0], n = test && daysBetween(todayIso(), test.date);
  const due = decks().reduce((x, d) => x + dueCards(d).length, 0);
  const k = (z, t, s, go, leer) => el('button', { class: leer ? 'leer' : '', onclick: go }, el('b', {}, z), el('span', {}, t), el('small', {}, s));
  return el('div', { class: 'td-blick' },
    k(offen.length, offen.length === 1 ? 'Hausaufgabe' : 'Hausaufgaben', morgen ? `${morgen} bis zum nächsten Schultag` : 'nichts Dringendes', () => showView('homework'), !offen.length),
    test ? k(n === 0 ? 'Heute' : n, n === 0 ? 'ist ein Test' : n === 1 ? 'Tag bis zum Test' : 'Tage bis zum Test', test.subject || test.title || EVENT_TYPES[test.type] || 'Test', () => showView('events')) : k('–', 'Kein Test', 'eintragen', () => openEvent(), true),
    k(due, due === 1 ? 'Karteikarte' : 'Karteikarten', due ? 'jetzt wiederholen' : 'nichts dran', () => { if (due) startLearn(decks(), false); else showView('cards'); }, !due));
}
let tdGanz = false; // Handy: auch vergangene Stunden zeigen
function renderToday() {
  const now = new Date(), mins = nowMinutes();
  renderHero(now);
  // Nach Schulschluss, am Wochenende und in den Ferien zählt der nächste Schultag
  let day1 = new Date(now);
  const lastEnd = lastLessonEnd(weekdayIndex(day1), weekOf(day1));
  if (weekdayIndex(day1) >= state.settings.days || holidayOn(iso(now)) || (lastEnd !== null && mins > lastEnd)) day1 = nextSchoolDay(now);
  const d1 = iso(day1), isToday = d1 === iso(now), hasPlan = Object.keys(state.timetable).length > 0;
  const packDay = isToday ? nextSchoolDay(now) : day1, d2 = iso(packDay);
  const w1 = weekOf(day1), lessons = lessonsOfDay(weekdayIndex(day1), w1), far = daysBetween(iso(now), d1) > 3;

  /* Schultag */
  const rows = [], vorbei = isToday ? lessons.filter((l) => mins >= toMinutes(lessonTimes(l).end)).length : 0;
  lessons.forEach((l, i) => {
    const prev = lessons[i - 1];
    if (prev && !(i === vorbei && !tdGanz)) { const gap = toMinutes(lessonTimes(l).start) - toMinutes(lessonTimes(prev).end); if (gap >= 15) rows.push(el('li', { class: `tl-gap ${i < vorbei ? 'weg' : ''}` }, el('span', {}, gap >= 60 ? 'Freistunde' : 'Pause'), el('small', {}, `${gap} Min.`))); }
    rows.push(lessonRow(l, d1, isToday, mins));
  });
  if (vorbei && vorbei < lessons.length) rows.unshift(el('li', { class: 'tl-vorbei' }, el('button', { class: 'nc-link', onclick: () => { tdGanz = !tdGanz; renderToday(); } }, tdGanz ? 'Vergangene ausblenden' : vorbei === 1 ? '1 Stunde ist vorbei, anzeigen' : `${vorbei} Stunden sind vorbei, anzeigen`)));
  const extra = state.homework.filter((h) => h.due === d1 && !lessons.some((l) => sameSubject(l.cell.subject, h.subject)));
  const dayTitle = isToday ? 'Heute' : far ? `Erster Schultag, ${formatDate(d1, false)}` : `${dayName(day1)}`;
  $('#today-blick').replaceChildren(...(hasPlan || state.homework.length || state.events.length ? [tdBlick()] : []));
  $('#today-day').replaceChildren(!hasPlan ? todayStart() : el('div', { class: `card td-day ${tdGanz || vorbei === lessons.length ? 'ganz' : ''}` },
    tdKopf('calendar-days', isToday ? 'Stundenplan' : dayTitle, el('span', { class: 'muted small' }, [lessons.length && `${lessonTimes(lessons[0]).start} bis ${lessonTimes(lessons[lessons.length - 1]).end}`, w1 && `${w1}-Woche`].filter(Boolean).join(' · '))),
    el('div', { class: 'test-list' }, state.events.filter((e) => e.date === d1).map((e) => testItem(e))),
    rows.length ? el('ul', { class: 'tl-list' }, rows)
      : el('div', { class: 'td-empty' }, el('p', {}, hasPlan ? `Für ${dayWhen(day1)} ist kein Unterricht eingetragen.` : 'Trag deinen Stundenplan ein, dann steht hier dein ganzer Tag.'), el('button', { class: 'btn', onclick: () => showView('timetable') }, 'Zum Stundenplan')),
    extra.length > 0 && el('div', {}, el('h3', { class: 'mini' }, 'Weitere Aufgaben'), el('ul', { class: 'list compact' }, extra.map((h) => miniHomework(h, true)))),
    rows.length > 0 && el('p', { class: 'td-hint' }, 'Tippe auf eine Stunde, um Ausfall oder Vertretung einzutragen.')));

  /* Schulranzen, Aufgaben für den nächsten Schultag, Überfälliges */
  $('#today-pack').replaceChildren(packCard(packDay));
  const overdue = state.homework.filter((h) => !h.done && h.due < todayIso()).sort((a, b) => a.due.localeCompare(b.due));
  const hw2 = d2 === d1 ? [] : state.homework.filter((h) => h.due === d2).sort((a, b) => Number(a.done) - Number(b.done));
  $('#today-hw').replaceChildren(...(overdue.length || hw2.length ? [el('div', { class: 'card' },
    tdKopf('notebook-pen', 'Hausaufgaben', el('button', { class: 'nc-more', onclick: () => showView('homework') }, 'Alle ansehen')),
    overdue.length > 0 && el('h3', { class: 'mini danger-title' }, 'Überfällig'), overdue.length > 0 && el('ul', { class: 'list compact' }, overdue.map((h) => miniHomework(h, true))),
    hw2.length > 0 && el('h3', { class: 'mini' }, `Für ${dayWhen(packDay)}`), hw2.length > 0 && el('ul', { class: 'list compact' }, hw2.map((h) => miniHomework(h, true))))] : []));

  renderTodayTests();
  if (typeof learnCard === 'function') learnCard();
  $('#today-week').replaceChildren(...(Object.keys(state.stats || {}).length ? [weekCard()] : []));
}

/* ---------- Tests mit Lernplan ---------- */
let openPlan = null; // welcher Lernplan aufgeklappt ist
function renderTodayTests() {
  const tests = state.events.filter((e) => e.date >= todayIso()).sort((a, b) => a.date.localeCompare(b.date));
  const limit = iso(addDays(new Date(), 21));
  const plans = new Map(tests.filter((e) => PLAN_TYPES.includes(e.type) && e.date > todayIso() && e.date <= limit).map((e) => [e.id, studyPlan(e)]).filter(([, p]) => p));
  if (openPlan === null || (openPlan && !plans.has(openPlan))) openPlan = [...plans.keys()][0] || null;
  $('#today-testlist').replaceChildren(el('div', { class: 'card td-tests' },
    tdKopf('calendar-check', 'Tests', el('button', { class: 'nc-more', onclick: () => openEvent() }, 'Eintragen')),
    !tests.length && el('p', { class: 'muted' }, 'Trag deinen nächsten Test ein, dann bekommst du einen Lernplan für jeden Tag davor.'),
    ...tests.slice(0, 4).map((e) => {
      const n = daysBetween(todayIso(), e.date), plan = plans.get(e.id), on = plan && openPlan === e.id;
      return el('div', { class: `tp ${on ? 'open' : ''}`, style: `--c:${subjectColor(e.subject)}` },
        el('button', { class: 'tp-head', 'aria-expanded': plan ? String(!!on) : null, onclick: () => { if (!plan) return viewTest(e); openPlan = on ? '' : e.id; renderTodayTests(); } },
          el('span', { class: 'tp-n' }, el('b', {}, n || '!'), el('i', {}, n === 0 ? 'heute' : n === 1 ? 'Tag' : 'Tage')),
          el('span', { class: 'ui-row-t' }, el('b', {}, e.subject || e.title || 'Test'), el('small', {}, `${EVENT_TYPES[e.type] || 'Test'} · ${formatDate(e.date)}`)),
          el('span', { class: 'ui-chev' }, uiIcon(plan ? 'chevron-down' : 'chevron-right'))),
        on && planBody(e, plan));
    })));
}
function planBody(e, plan) {
  e.learned = Array.isArray(e.learned) ? e.learned : [];
  const today = todayIso(), day = plan.days[plan.todayIdx], done = e.learned.includes(today);
  const deck = state.decks.find((d) => sameSubject(d.subject, e.subject) && d.cards.length);
  return el('div', { class: 'tp-body' },
    el('div', { class: 'plan-days' }, plan.days.map((d) => el('span', { class: `pd ${d.date === today ? 'today' : ''} ${e.learned.includes(d.date) ? 'done' : ''} ${d.date < today && !e.learned.includes(d.date) ? 'missed' : ''}`, title: `${formatDate(d.date, false)}: ${d.topics.join(', ') || 'frei'}` },
      el('i', {}, DAY_SHORT[weekdayIndex(parseIso(d.date))]), el('span', {}, e.learned.includes(d.date) ? '✓' : d.topics.length ? '•' : '–')))),
    el('p', { class: 'tp-today' }, el('b', {}, 'Heute: '), day?.topics.length ? day.topics.join(', ') : 'Nichts geplant. Wer mag, wiederholt kurz.'),
    el('div', { class: 'tp-act' },
      el('button', { class: `btn small-btn ${done ? '' : 'primary'}`, disabled: done, onclick: () => { e.learned.push(today); track('plan'); save(); earn(5, 'Für den Test gelernt', 'plan'); render(); } }, done ? 'Heute gelernt ✓' : 'Heute gelernt'),
      deck && el('button', { class: 'btn small-btn', onclick: () => startQuiz(deck) }, 'Quiz'),
      el('button', { class: 'btn small-btn', onclick: () => viewTest(e) }, 'Themen')));
}

/* ---------- Schulranzen: antippen, und es wandert in die Tasche ---------- */
function packItems(date, subjects) {
  const items = [];
  subjects.forEach((s) => {
    if (!/^(sport|schwimm)/i.test(s)) items.push({ key: `s:${s}`, subject: s, text: s, book: true });
    const own = state.subjects[s]?.bring;
    splitBring(own != null && own !== '' ? own : bringDefault(s)).forEach((t) => items.push({ key: `b:${s}:${t.toLowerCase()}`, subject: s, text: t, icon: bringSymbol(t) }));
  });
  state.homework.filter((h) => h.due === date).forEach((h) => items.push({ key: `h:${h.id}`, subject: h.subject, text: h.kind === 'vortrag' ? `Vortrag ${h.subject}` : `Aufgabe ${h.subject}`, icon: h.kind === 'vortrag' ? 'megaphone' : 'file-text' }));
  state.events.filter((e) => e.date === date).forEach((e) => items.push({ key: `e:${e.id}`, subject: e.subject, text: `Stifte für ${e.subject || 'den Test'}`, icon: 'pencil-ruler' }));
  (state.pack?.[date]?.extra || []).forEach((t, i) => items.push({ key: `x:${i}:${t}`, text: t, extra: i, icon: bringSymbol(t) }));
  return items;
}
function bringSymbol(t) {
  const s = t.toLowerCase();
  return (([[/sport|trikot|turn|bade/, 'shirt'], [/schuh/, 'footprints'], [/flasche|trink|wasser/, 'droplets'], [/geld|euro/, 'wallet'], [/brief|zettel|unterschrift|formular/, 'file-text'], [/zirkel|geodrei|lineal/, 'pencil-ruler'], [/pinsel|farb|mal/, 'paintbrush'], [/schere/, 'scissors'], [/atlas|karte/, 'map'], [/rechner/, 'calculator'], [/laptop|ipad|tablet/, 'laptop'], [/brot|essen|obst/, 'apple'], [/schlüssel/, 'key'], [/flöte|gitarre|noten|instrument/, 'music'], [/handtuch/, 'waves']].find(([re]) => re.test(s))) || [0, 'package'])[1];
}
let packEdit = false;
function packCard(day) {
  const date = iso(day), subjects = effectiveSubjects(lessonsOfDay(weekdayIndex(day), weekOf(day)), date);
  if (!subjects.length || daysBetween(todayIso(), date) > 3) return el('div', { hidden: true });
  state.pack = state.pack || {};
  const pk = state.pack[date] || (state.pack[date] = { checked: {}, extra: [] });
  const items = packItems(date, subjects), n = items.filter((i) => pk.checked[i.key]).length, all = n === items.length;
  const finish = () => { if (state.rewards.packed[date]) return; state.rewards.packed[date] = true; earn(5, 'Tasche gepackt', 'pack'); };
  const toggle = (it) => { pk.checked[it.key] = !pk.checked[it.key]; buzz(6); if (packItems(date, subjects).every((i) => pk.checked[i.key])) finish(); save(); render(); };
  return el('div', { class: `card td-pack ${tdFalte('pack')}` },
    tdKopf('backpack', `Einpacken für ${dayWhen(day)}`, el('button', { class: 'nc-link', 'aria-expanded': String(packEdit), onclick: () => { packEdit = !packEdit; render(); } }, packEdit ? 'Fertig' : 'Anpassen'), 'pack'),
    packEdit ? packEditor(date, subjects, pk) : el('div', { class: 'pk-items' }, items.map((it) => { const on = !!pk.checked[it.key];
      return el('button', { class: `pk-it ${on ? 'on' : ''}`, role: 'checkbox', 'aria-checked': String(on), style: `--c:${it.subject ? subjectColor(it.subject) : 'var(--muted)'}`, onclick: () => toggle(it) }, el('span', { class: 'pk-ic' }, on ? uiIcon('check') : ''), el('span', {}, it.text)); })),
    !packEdit && el('p', { class: 'td-hint' }, all ? 'Alles drin.' : `${n} von ${items.length} eingepackt`));
}
function packEditor(date, subjects, pk) {
  const extra = el('input', { placeholder: 'Zum Beispiel Elternbrief', 'aria-label': 'Etwas nur für diesen Tag', enterkeyhint: 'done' });
  const add = () => { const v = extra.value.trim(); if (!v) return; pk.extra.push(v); save(); render(); };
  extra.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
  return el('div', { class: 'pk-edit' },
    el('p', { class: 'muted small' }, 'Was brauchst du außer Buch und Heft? Mehreres mit Komma trennen. Es steht dann jedes Mal auf der Liste.'),
    ...subjects.map((s) => el('label', { class: 'pk-erow', style: `--c:${subjectColor(s)}` }, uiTile(subjectIcon(s), subjectColor(s)), el('span', {}, s),
      el('input', { value: state.subjects[s]?.bring || bringDefault(s), placeholder: 'Nichts weiter', 'aria-label': `Was du für ${s} mitbringst`, onchange: (e) => { ensureSubject(s); state.subjects[s].bring = e.target.value.trim(); save(); } }))),
    el('h3', { class: 'mini' }, 'Nur für diesen Tag'),
    ...pk.extra.map((t, i) => el('div', { class: 'pk-erow' }, uiTile(bringSymbol(t), 'var(--gray)'), el('span', { class: 'grow' }, t), el('button', { class: 'tl-add', 'aria-label': `${t} entfernen`, onclick: () => { pk.extra.splice(i, 1); Object.keys(pk.checked).filter((k) => k.startsWith('x:')).forEach((k) => delete pk.checked[k]); save(); render(); } }, uiIcon('x')))),
    el('div', { class: 'row gap' }, extra, el('button', { class: 'btn', onclick: add }, 'Dazu')));
}

/* ---------- Ziel: 100 Nutzer, dann kommt der KI-Helfer ---------- */
// Holt die echte Anzahl der Konten (nur die Zahl) und merkt sie sich 5 Minuten.
const GOAL_USERS = 100, UC_KEY = 'schulplaner.userCount';
let ucLoading = false;
const botSvg = (p) => { const y = 150 - p * 1.4; return `<svg viewBox="0 0 130 156" aria-hidden="true"><defs><clipPath id="botC"><rect x="0" y="${y}" width="130" height="160"/></clipPath>
  <linearGradient id="botA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#dfe5f2"/><stop offset="1" stop-color="#a9b4cc"/></linearGradient>
  <symbol id="botS" viewBox="0 0 130 156"><path d="M65 22 V8" stroke="currentColor" stroke-width="4"/><circle cx="65" cy="8" r="6"/><rect x="25" y="20" width="80" height="62" rx="26"/><rect x="13" y="42" width="12" height="22" rx="6"/><rect x="105" y="42" width="12" height="22" rx="6"/><rect x="55" y="80" width="20" height="10"/><path d="M34 104 Q34 88 50 88 H80 Q96 88 96 104 V130 Q96 148 78 148 H52 Q34 148 34 130Z"/><rect x="14" y="94" width="15" height="40" rx="7.5"/><rect x="101" y="94" width="15" height="40" rx="7.5"/></symbol></defs>
  <use href="#botS" fill="#3a4566" color="#3a4566"/><g clip-path="url(#botC)"><use href="#botS" fill="url(#botA)" color="#c5cde0"/></g>
  <rect x="35" y="33" width="60" height="36" rx="17" fill="#121a33"/><g class="bot-eyes" fill="${p >= 100 ? '#5ef0b0' : '#6fd3ff'}" opacity="${(.35 + p / 160).toFixed(2)}"><rect x="47" y="44" width="9" height="14" rx="4.5"/><rect x="74" y="44" width="9" height="14" rx="4.5"/></g>
  <circle cx="65" cy="116" r="11" fill="#121a33"/><path d="M67 108 l-7 9 h5 l-2 8 l7 -10 h-5z" fill="#ffcf4d"/></svg>`; };
function renderUserGoal() {
  const box = $('#today-goal'); if (!box) return;
  let c = null; try { c = JSON.parse(localStorage.getItem(UC_KEY)); } catch (e) { c = null; }
  if (ACCOUNTS_READY && !ucLoading && (!c || Date.now() - c.at > 5 * 60000)) {
    ucLoading = true;
    sb('/rest/v1/rpc/user_count', { method: 'POST', body: {} })
      .then((n) => { if (Number.isFinite(Number(n))) { localStorage.setItem(UC_KEY, JSON.stringify({ n: Number(n), at: Date.now() })); renderUserGoal(); } })
      .catch(() => { /* Funktion noch nicht eingerichtet oder offline: Karte bleibt aus */ })
      .finally(() => { ucLoading = false; });
  }
  if (!c || !Number.isFinite(c.n)) { box.replaceChildren(); return; }
  const n = Math.max(0, c.n), left = Math.max(0, GOAL_USERS - n), pct = Math.min(100, n);
  if (box.dataset.n === String(n) && box.firstChild) return; // nicht bei jedem Zeichnen neu starten
  box.dataset.n = String(n);
  const bot = el('div', { class: 'goal-bot' }); bot.innerHTML = botSvg(pct);
  box.replaceChildren(el('section', { class: 'card goal2', 'aria-label': `${n} von ${GOAL_USERS} Nutzern` }, bot,
    el('div', { class: 'goal-t' }, el('p', { class: 'goal-n' }, el('b', { class: 'ui-num' }, n), ` von ${GOAL_USERS} dabei`),
      el('p', {}, left ? `Noch ${left}, dann wacht der KI-Helfer auf. Jedes Licht ist jemand, der mitmacht.` : 'Geschafft! Der KI-Helfer ist in Arbeit. Danke an alle.'),
      el('div', { class: 'goal-lights', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(GOAL_USERS), 'aria-valuenow': String(pct) }, Array.from({ length: GOAL_USERS }, (_, i) => el('i', { class: i < pct ? (i === pct - 1 ? 'on last' : 'on') : '', style: `--i:${i}` }))),
      left > 0 && el('button', { class: 'btn', onclick: () => shareApp() }, uiIcon('user-plus'), ' Freunde einladen'))));
}
setInterval(() => { if (currentView === 'rewards' && !document.hidden) renderUserGoal(); }, 5 * 60000 + 1000);
