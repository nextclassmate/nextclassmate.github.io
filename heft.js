/* NextClassmate – Hausaufgaben und Kalender auf einer Seite: Liste nach Tagen mit Monatsblatt oder ein Heft zum Umblättern. */
'use strict';
let heftMonday = null; // Montag der Woche, die im Heft aufgeschlagen ist
let hwErledigt = false; // Abschnitt „Erledigt“ aufgeklappt

const checkBtn = (h, cls = 'hw-check') => el('button', {
  type: 'button', class: `${cls} ${h.done ? 'on' : ''}`, style: `--c:${subjectColor(h.subject)}`, 'aria-label': `${h.subject || 'Aufgabe'}: ${h.done ? 'als offen markieren' : 'als erledigt markieren'}`,
  onclick: (e) => { e.stopPropagation(); toggleHomework(h.id); },
}, uiIcon('check'));
function vtCountdown(due) {
  const n = daysBetween(todayIso(), due);
  return n < 0 ? relativeDay(due) : n === 0 ? 'heute' : n === 1 ? 'morgen' : `in ${n} Tagen`;
}
function toggleHomework(id) {
  const h = state.homework.find((x) => x.id === id);
  if (!h) return;
  h.done = !h.done;
  if (h.done) buzz([10, 30, 18]);
  // Münzen nur einmal pro Hausaufgabe
  if (h.done && !h.rewarded) {
    h.rewarded = true;
    track('hw');
    earn(10, 'Hausaufgabe erledigt', 'hw');
  } else if (h.done) toast('Erledigt ✓');
  save();
  render();
}

/* ---------- Liste ---------- */
const hwBild = (subject) => fachZeichen(subject, 'hw-bild');
// Eine Aufgabe: links der Haken, dann Aufgabe und Fach. when: Datum mit anzeigen
function homeworkItem(h, when = true) {
  const today = todayIso(), late = !h.done && h.due < today, vt = h.kind === 'vortrag';
  const wann = vt && !h.done ? `Vortrag ${vtCountdown(h.due)}` : when || late ? relativeDay(h.due) : '';
  return el('li', { class: `hw-row ${h.done ? 'done' : ''}`, style: `--c:${subjectColor(h.subject)}` }, checkBtn(h),
    el('button', { type: 'button', class: 'hw-main', onclick: () => openHomework(h) },
      el('span', { class: 'hw-text' }, h.text || 'Ohne Text'),
      el('span', { class: 'hw-sub' }, fachName(h.subject || 'Ohne Fach'), wann && el('span', { class: late ? 'late' : '' }, wann))),
    vt && h.steps && !h.done && el('div', { class: 'vt-steps-inline' },
      h.steps.map((st, i) => el('button', { type: 'button', class: `vt-step ${st.done ? 'on' : ''} ${!st.done && st.date < today ? 'late' : ''}`,
        onclick: () => toggleVtStep(h, i) }, st.done && uiIcon('check'), st.t.replace(/^\P{L}+/u, ''), !st.done && el('small', {}, ` ${relativeDay(st.date)}`)))));
}
function testRow(e, when = false) {
  const plan = PLAN_TYPES.includes(e.type), art = EVENT_TYPES[e.type] || 'Termin', themen = topicsOf(e).join(', '), eigen = e.title && ![art, `${art} ${e.subject}`, `${art}: ${e.subject}`].includes(e.title) ? e.title : '';
  return el('li', { class: 'hw-row test', style: `--c:${subjectColor(e.subject)}` }, uiIcon(plan ? 'calendar-check' : 'calendar-days', 'tu-ic'),
    el('button', { type: 'button', class: 'hw-main', onclick: () => (plan ? viewTest(e) : openEvent(e)) },
      el('span', { class: 'hw-text' }, themen || eigen || (plan ? 'Themen eintragen' : art)),
      el('span', { class: 'hw-sub' }, e.subject && fachName(e.subject), el('span', { class: plan ? 'late' : '' }, art), when && el('span', {}, relativeDay(e.date)))),
    uiIcon('chevron-right', 'ui-chev'));
}
// Fächer des letzten Schultags: ein Tipp, und die Aufgabe steht für die nächste Stunde bereit
function hwSchnell() {
  let tag = null, faecher = [];
  for (let i = 0; i < 4 && !faecher.length; i++) {
    const d = addDays(new Date(), -i), ds = iso(d); if (weekdayIndex(d) >= state.settings.days || holidayOn(ds)) continue;
    faecher = [...new Set(effectiveSubjects(lessonsOfDay(weekdayIndex(d), weekOf(d)), ds))]; tag = d;
  }
  const neu = (subject) => openHomework(null, subject ? { subject, due: nextLessonDate(subject, tag) || iso(addDays(new Date(), 1)) } : null);
  return el('section', { class: 'hw-neu' }, el('h2', {}, faecher.length ? `Was hast du ${iso(tag) === todayIso() ? 'heute' : `am ${tag.toLocaleDateString('de-DE', { weekday: 'long' })}`} aufbekommen?` : 'Was hast du auf?'),
    el('div', { class: 'hw-faecher' }, faecher.map((s) => el('button', { type: 'button', style: `--c:${subjectColor(s)}`, onclick: () => neu(s) }, el('i'), s)), el('button', { type: 'button', class: 'mehr', onclick: () => neu() }, uiIcon('plus'), faecher.length ? 'Anderes Fach' : 'Hausaufgabe eintragen'), el('button', { type: 'button', class: 'mehr', onclick: () => openEvent() }, uiIcon('plus'), 'Test oder Termin')));
}
function hwListe() {
  const heute = todayIso(), offen = state.homework.filter((h) => !h.done).sort((a, b) => a.due.localeCompare(b.due)), fertig = state.homework.filter((h) => h.done).sort((a, b) => b.due.localeCompare(a.due)), teile = [hwSchnell()];
  const gruppe = (titel, sub, zeilen, cls = '') => el('section', { class: `hw-gruppe ${cls}` }, el('header', {}, el('h2', {}, titel), sub && el('span', {}, sub)), el('ul', { class: 'hw-list' }, zeilen));
  const spaet = offen.filter((h) => h.due < heute); if (spaet.length) teile.push(gruppe('Überfällig', '', spaet.map((h) => homeworkItem(h)), 'spaet'));
  for (let i = 0; i < 8; i++) {
    const d = addDays(new Date(), i), ds = iso(d), hw = offen.filter((h) => h.due === ds), tests = state.events.filter((e) => e.date === ds);
    if (!hw.length && !tests.length) continue;
    const lang = d.toLocaleDateString('de-DE', { weekday: 'long' }), dat = d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
    teile.push(gruppe(i === 0 ? 'Für heute' : i === 1 ? 'Für morgen' : `Für ${lang}`, i < 2 ? `${lang}, ${dat}` : dat, [...tests.map((e) => testRow(e)), ...hw.map((h) => homeworkItem(h, false))]));
  }
  const rest = [...offen.filter((h) => daysBetween(heute, h.due) > 7).map((h) => [h.due, homeworkItem(h)]), ...state.events.filter((e) => daysBetween(heute, e.date) > 7).map((e) => [e.date, testRow(e, true)])].sort((a, b) => a[0].localeCompare(b[0]));
  if (rest.length) teile.push(gruppe('Später', '', rest.map((x) => x[1])));
  if (!offen.length) teile.push(leerStand('circle-check', fertig.length ? 'Alles erledigt.' : 'Noch keine Hausaufgaben.', fertig.length ? 'Du hast aktuell keine offenen Aufgaben.' : 'Trag oben deine erste Aufgabe ein. Sie steht dann hier, bis du sie abhakst.'));
  if (fertig.length) teile.push(el('details', { class: 'hw-fertig', open: hwErledigt || null, ontoggle: (e) => { hwErledigt = e.currentTarget.open; } }, el('summary', {}, `Erledigt (${fertig.length})`, uiIcon('chevron-down')), el('ul', { class: 'hw-list' }, fertig.slice(0, 40).map((h) => homeworkItem(h)))));
  const vorbei = state.events.filter((e) => e.date < heute).sort((a, b) => b.date.localeCompare(a.date));
  if (vorbei.length) teile.push(el('details', { class: 'hw-fertig' }, el('summary', {}, `Vergangene Termine (${vorbei.length})`, uiIcon('chevron-down')), el('ul', { class: 'hw-list' }, vorbei.slice(0, 40).map((e) => testRow(e, true)))));
  return [...teile, ...drFerienListe()];
}
// Der im Kalender angetippte Tag mit allem, was ansteht
function hwTag() {
  if (!evTag) return null;
  const d = parseIso(evTag), [ev, ha] = evAm(evTag), frei = holidayOn(evTag);
  return el('section', { class: 'card ev-tag', 'aria-live': 'polite' }, el('div', { class: 'td-h' }, el('h2', {}, d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })), el('button', { type: 'button', class: 'nc-icon', 'aria-label': 'Tag schließen', onclick: () => { evTag = null; renderHomework(); } }, uiIcon('x'))),
    ev.length + ha.length ? el('ul', { class: 'hw-list' }, ev.map((e) => testRow(e)), ha.map((h) => homeworkItem(h, false))) : el('p', { class: 'muted' }, frei ? `${frei.name}. Hier steht nichts an.` : 'Hier steht noch nichts an.'),
    el('div', { class: 'td-neu' }, el('button', { type: 'button', class: 'btn', onclick: () => openHomework(null, { due: evTag }) }, uiIcon('plus'), 'Hausaufgabe'), el('button', { type: 'button', class: 'btn', onclick: () => openEvent(null, { date: evTag }) }, uiIcon('plus'), 'Test')));
}
function renderHomework() {
  const heft = state.settings.heftStyle === 'paper', zeige = (v) => { state.settings.heftStyle = v; save(); renderHomework(); };
  $('#homework-list').replaceChildren(
    el('div', { class: 'segmented hw-ansicht', role: 'tablist', 'aria-label': 'Ansicht' }, [['modern', 'Liste'], ['paper', 'Heft']].map(([v, n]) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(heft === (v === 'paper')), class: heft === (v === 'paper') ? 'active' : '', onclick: () => zeige(v) }, n))),
    heft ? heftAnsicht() : el('div', { class: 'ev-seite' }, el('div', { class: 'ev-links' }, hwListe()), el('div', { class: 'ev-rechts' }, evKalender(), hwTag())));
}

/* ---------- Heft ---------- */
function heftDayData(monday, d, week) {
  const date = addDays(monday, d), ds = iso(date), lessons = lessonsOfDay(d, week);
  const order = (h) => { const i = lessons.findIndex((l) => sameSubject(l.cell.subject, h.subject)); return i < 0 ? 99 : i; };
  const hw = state.homework.filter((h) => h.due === ds).sort((a, b) => Number(a.done) - Number(b.done) || order(a) - order(b));
  return { d, date, ds, hw, tests: state.events.filter((e) => e.date === ds), isToday: ds === todayIso() };
}
const heftBreit = () => matchMedia('(min-width: 860px)').matches;
// Links der Tag, dann Fach und Aufgabe auf Linien, mit Handschrift. Ergibt die linke und die rechte Seite
function heftSeiten(montag) {
  const LINES = 4, last = addDays(montag, state.settings.days - 1), month = (d) => d.toLocaleDateString('de-DE', { month: 'long' });
  const label = `${montag.getDate()}.${montag.getMonth() === last.getMonth() ? '' : ` ${month(montag)}`} bis ${last.getDate()}. ${month(last)}`;
  const days = Array.from({ length: state.settings.days }, (_, d) => heftDayData(montag, d, weekOf(montag)));
  const day = (x) => {
    const rows = [
      ...x.tests.map((e) => el('div', { class: 'hb-row test', role: 'button', tabindex: 0, onclick: () => viewTest(e) },
        el('span', { class: 'hb-subj' }, subjectShort(e.subject || '')), el('span', { class: 'hb-text' }, `${EVENT_TYPES[e.type] || 'Test'}!${topicsOf(e).length ? ` ${topicsOf(e).join(', ')}` : ''}`), el('span'))),
      ...x.hw.map((h) => el('div', { class: `hb-row ${h.done ? 'done' : ''}`, onclick: () => openHomework(h) },
        el('span', { class: 'hb-subj' }, subjectShort(h.subject || '')), el('span', { class: 'hb-text' }, el('span', {}, h.text || '')), checkBtn(h, 'hb-check'))),
    ];
    return el('section', { class: `hb-day ${x.isToday ? 'today' : ''}` },
      el('div', { class: 'hb-side' }, el('b', {}, x.date.getDate()), el('span', {}, DAY_NAMES[x.d])),
      el('div', { class: 'hb-lines' }, rows,
        Array.from({ length: Math.max(1, LINES - rows.length) }, (_, i) => el('button', { type: 'button', class: 'hb-row free', tabindex: i ? -1 : 0, 'aria-label': i ? null : `Aufgabe für ${DAY_NAMES[x.d]} eintragen`, 'aria-hidden': i ? 'true' : null, onclick: () => openHomework(null, { due: x.ds }) }, el('span'), el('span', { class: 'hb-plus' }, i ? '' : uiIcon('plus')), el('span')))));
  };
  const page = (list, side) => el('div', { class: `hb-page ${side}` },
    el('div', { class: 'hb-head' }, el('span', {}, side === 'l' ? `Woche vom ${label}` : ''), el('span', {}, 'Fach'), el('span', {}, 'Aufgabe'), el('span', {}, uiIcon('check'))), list.map(day));
  return [page(days.slice(0, 3), 'l'), page(days.slice(3), 'r')];
}
const heftBlatt = (montag) => el('div', { class: 'hb-woche' }, heftSeiten(montag));
function heftAnsicht() {
  const heute = new Date();
  if (!heftMonday) heftMonday = mondayOf(weekdayIndex(heute) >= state.settings.days ? addDays(heute, 7) : heute);
  const off = Math.round(daysBetween(iso(mondayOf(heute)), iso(heftMonday)) / 7), week = weekOf(heftMonday);
  const buch = el('div', { class: 'hb' }, heftBlatt(heftMonday));
  const pfeil = (n) => el('button', { type: 'button', class: 'heft-arrow', 'aria-label': n < 0 ? 'Zurückblättern, vorige Woche' : 'Umblättern, nächste Woche', onclick: () => heftBlaettern(buch, n) }, uiIcon(n < 0 ? 'chevron-left' : 'chevron-right'));
  heftWischen(buch);
  return el('div', { class: 'heft' },
    el('div', { class: 'heft-nav' }, pfeil(-1), el('div', { class: 'heft-label' }, el('b', {}, off === 0 ? 'Diese Woche' : off === 1 ? 'Nächste Woche' : off === -1 ? 'Letzte Woche' : `Kalenderwoche ${isoWeekNo(heftMonday)}`), week && el('small', {}, `${week}-Woche`)), pfeil(1)),
    buch, el('div', { class: 'heft-fuss' }, off !== 0 ? el('button', { type: 'button', class: 'nc-link', onclick: () => { heftMonday = null; renderHomework(); } }, 'Zu dieser Woche') : el('span', {}, 'Zum Umblättern wischen oder den Pfeil antippen')));
}

/* ---------- Umblättern ----------
   Unter dem Blatt liegt schon die neue Woche. Am Computer dreht sich eine halbe Doppelseite um den Falz,
   auf dem Handy das ganze Blatt um den linken Rand. p läuft von 0 (liegt) bis 1 (umgeblättert). */
function heftSzene(buch, n) {
  const alt = heftMonday, neu = addDays(alt, 7 * n), breit = heftBreit(), vor = n > 0;
  const seite = (montag, i) => { const w = el('div', { class: `hb-halb ${i ? 'r' : 'l'}` }, heftSeiten(montag)[i]); w.inert = true; return w; };
  const ganz = (montag) => { const b = heftBlatt(montag); b.inert = true; return b; };
  // Die alte Woche bleibt unsichtbar liegen, sonst verliert das iPhone beim Wischen den Finger
  buch.classList.add('dreht');
  let blatt;
  if (breit) {
    buch.append(seite(vor ? alt : neu, 0), seite(vor ? neu : alt, 1));
    blatt = el('div', { class: 'hb-blatt halb' }, el('div', { class: 'vorn' }, seite(vor ? alt : neu, 1)), el('div', { class: 'hinten' }, seite(vor ? neu : alt, 0)));
  } else {
    const unten = ganz(vor ? neu : alt); unten.classList.add('unten'); buch.append(unten);
    blatt = el('div', { class: 'hb-blatt' }, el('div', { class: 'vorn' }, ganz(vor ? alt : neu)), el('div', { class: 'hinten leer' }));
  }
  buch.append(blatt);
  buch.style.height = `${Math.max(...$$('.hb-halb, .hb-woche', buch).map((x) => x.offsetHeight))}px`;
  let p = 0;
  const setze = (x) => { p = Math.max(0, Math.min(1, x)); const w = vor ? p : 1 - p; blatt.style.transform = `rotateY(${-180 * w}deg)`; blatt.style.setProperty('--schatten', (Math.sin(Math.PI * w) * 0.32).toFixed(3)); };
  setze(0);
  const fertig = (ok) => { if (ok) heftMonday = neu; if (currentView === 'homework') renderHomework(); };
  const lauf = (ziel) => {
    const von = p, t0 = performance.now(), dauer = Math.max(160, 620 * Math.abs(ziel - von));
    const tick = (t) => { const q = Math.min(1, (t - t0) / dauer), e = q < 0.5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2; setze(von + (ziel - von) * e); if (q < 1 && buch.isConnected) requestAnimationFrame(tick); else fertig(ziel === 1); };
    requestAnimationFrame(tick);
  };
  return { setze, lauf, p: () => p };
}
function heftBlaettern(buch, n) {
  if (buch.classList.contains('dreht')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { heftMonday = addDays(heftMonday, 7 * n); renderHomework(); return; }
  buzz(6); heftSzene(buch, n).lauf(1);
}
function heftWischen(buch) {
  let start = null, szene = null, n = 0, tempo = 0, letzt = 0;
  buch.addEventListener('pointerdown', (e) => { if (buch.classList.contains('dreht') || (e.pointerType === 'mouse' && e.button)) return; start = { x: e.clientX, y: e.clientY, id: e.pointerId }; szene = null; letzt = e.clientX; tempo = 0; });
  buch.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!szene) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { start = null; return; }
      if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      n = dx < 0 ? 1 : -1; buch.setPointerCapture(e.pointerId); szene = heftSzene(buch, n);
    }
    tempo = tempo * 0.6 + (e.clientX - letzt) * 0.4; letzt = e.clientX;
    // Vorwärts bleibt die Blattkante unter dem Finger
    const weg = Math.max(0, -n * dx - 12), breit = heftBreit(), r = buch.offsetWidth * (breit ? 0.5 : 0.85);
    szene.setze(breit || n > 0 ? Math.acos(Math.max(-1, 1 - weg / r)) / Math.PI : weg / r);
  });
  const ende = (e) => { if (!start || e.pointerId !== start.id) return; start = null; if (szene) { szene.lauf(e.type === 'pointerup' && (szene.p() > (heftBreit() ? 0.4 : 0.28) || -n * tempo > 5) ? 1 : 0); szene = null; } };
  buch.addEventListener('pointerup', ende); buch.addEventListener('pointercancel', ende);
  // Nach dem Wischen soll keine Aufgabe aufgehen
  buch.addEventListener('click', (e) => { if (buch.classList.contains('dreht')) { e.stopPropagation(); e.preventDefault(); } }, true);
}
