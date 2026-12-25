/* NextClassmate – Stundenplan einfach eintragen
   Start-Ansicht, Schnell-Eintragen (Fach wählen, Felder antippen), Foto vom Stundenplan und Unterrichtszeiten.
   Das normale Raster und der Dialog für eine einzelne Stunde stehen in app.js. */

const planRow = (icon, color, title, text, onclick) => el('button', { type: 'button', class: 'ui-row', onclick },
  uiTile(icon, color), el('span', { class: 'ui-row-t' }, el('b', {}, title), el('small', {}, text)), uiIcon('chevron-right', 'ui-chev'));
$('#tt-start').append(
  el('h2', {}, 'Trag deinen Stundenplan ein'),
  el('p', { class: 'muted' }, 'Danach zeigt dir die App jeden Tag, was ansteht, und setzt Hausaufgaben auf die richtige Stunde.'),
  el('div', { class: 'ui-group' },
    planRow('grid-3x3', 'var(--blue)', 'Schnell eintragen', 'Fach wählen, Felder antippen, fertig', () => openPainter()),
    planRow('camera', 'var(--green)', 'Vom Foto übernehmen', 'Gedruckter Plan oder Screenshot', () => scanPlan()),
    planRow('clock', 'var(--orange)', 'Unterrichtszeiten', 'Schulbeginn, Stunden und Pausen', () => openTimes())));
$('#tt-foot').append(
  planRow('camera', 'var(--green)', 'Vom Foto übernehmen', 'Gedruckter Plan oder Screenshot', () => scanPlan()),
  planRow('clock', 'var(--orange)', 'Unterrichtszeiten', 'Schulbeginn, Stunden und Pausen', () => openTimes()),
  ...(MIT_KLASSE ? [planRow('users', 'var(--blue)', 'Mit Klasse teilen', 'Andere können deinen Plan übernehmen', () => shareClassPlan())] : []));
$('#plan-edit').addEventListener('click', () => openPainter());

/* ---------- Schnell eintragen ---------- */
const dlgPaint = el('dialog', { id: 'dlg-paint', tabindex: '-1', 'aria-label': 'Stundenplan eintragen' });
document.body.append(dlgPaint);
let paint = null;
const planCopy = (x) => JSON.parse(JSON.stringify(x));
function openPainter(scan = null) {
  paint = {
    snap: {
      timetable: scan ? scan.plan : planCopy(state.timetable),
      periods: planCopy(state.periods), days: scan ? Math.max(5, scan.days) : state.settings.days, ab: scan ? { ...abSettings(), enabled: false } : abSettings(),
    },
    scan, brush: null, extra: [], week: abEnabled() && !scan ? (ttWeek || weekOf(new Date())) : null, all: true, changed: !!scan, useTimes: !!(scan && scan.times), join: false,
  };
  if (scan) while (paint.snap.periods.length < scan.rows) addPlanPeriod(paint.snap.periods);
  renderPainter();
  dlgPaint.showModal(); dlgPaint.focus();
}
function addPlanPeriod(ps) {
  const last = ps[ps.length - 1], start = last ? toMinutes(last.end) + 5 : 480;
  ps.push({ start: fmtMinutes(start), end: fmtMinutes(start + 45) });
}
// Abbrechen fragt nur nach, wenn wirklich etwas geändert wurde
function closePainter() {
  if (paint?.changed && !confirm('Änderungen am Stundenplan verwerfen?')) return;
  dlgPaint.close();
}
dlgPaint.addEventListener('cancel', (e) => { e.preventDefault(); closePainter(); });
function renderPainter() {
  const { snap, scan } = paint, { own, more } = subjectChoices();
  const inPlan = [...new Set(Object.values(snap.timetable).map((c) => c.subject))];
  const names = [...new Set([...paint.extra, ...inPlan, ...own, ...more])];
  const color = planColors(names);
  const chip = (n) => el('button', { type: 'button', class: `chip-pick ${paint.brush === n ? 'on' : ''}`, style: `--c:${color[n]}`, 'aria-pressed': paint.brush === n ? 'true' : 'false', onclick: () => { paint.brush = n; buzz(5); renderPainter(); } }, n);
  const scroll = $('.pt-chips', dlgPaint)?.scrollLeft || 0, top = $('.pt-body', dlgPaint)?.scrollTop || 0;
  const add = el('input', { class: 'pt-new', placeholder: 'Anderes Fach', 'aria-label': 'Anderes Fach eintippen', autocomplete: 'off', enterkeyhint: 'done' });
  const addNew = () => { const v = add.value.trim(); if (!v) return; const n = names.find((x) => sameSubject(x, v)) || v; paint.extra = [n, ...paint.extra.filter((x) => x !== n)]; paint.brush = n; renderPainter(); $('.pt-chips', dlgPaint).scrollLeft = 0; };
  add.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addNew(); } });
  add.addEventListener('change', addNew);
  const grid = withPlan(snap, () => paintPlanGrid(color));
  const count = withPlan(snap, () => Array.from({ length: snap.days }, (_, d) => lessonsOfDay(d, paint.week).reduce((n, l) => n + l.span, 0)).reduce((a, b) => a + b, 0));
  dlgPaint.replaceChildren(
    el('header', { class: 'sc-top' }, el('button', { type: 'button', class: 'sc-x', 'aria-label': 'Schließen', onclick: closePainter }, uiIcon('x')), el('b', {}, scan ? 'Plan prüfen' : 'Stundenplan eintragen'),
      el('button', { type: 'button', class: 'btn primary small-btn', onclick: savePainter }, 'Fertig')),
    el('div', { class: 'pt-pick' },
      el('p', { class: 'sc-hint' }, scan && !paint.brush ? `${count} Stunden erkannt. Stimmt etwas nicht? Fach wählen und Feld antippen.`
        : paint.brush === '' ? 'Tippe auf die Felder, die leer sein sollen.' : paint.brush ? ['Tippe jetzt auf alle Stunden mit ', el('b', { style: `color:${color[paint.brush]}` }, paint.brush), '.'] : 'Wähle ein Fach, dann tippe auf die Stunden.'),
      el('div', { class: 'pt-chips' },
        el('button', { type: 'button', class: `chip-pick plain ${paint.brush === '' ? 'on' : ''}`, onclick: () => { paint.brush = ''; renderPainter(); } }, uiIcon('eraser'), ' Leeren'),
        names.map(chip)),
      add),
    el('div', { class: 'pt-body' },
      abEnabled() && !scan && el('div', { class: 'segmented' },
        [['Beide Wochen', null], ['A-Woche', 'A'], ['B-Woche', 'B']].map(([n, w]) => el('button', { type: 'button', class: (paint.all ? null : paint.week) === w ? 'active' : '', onclick: () => { paint.all = !w; if (w) paint.week = w; renderPainter(); } }, n))),
      grid,
      el('div', { class: 'pt-more' },
        el('button', { type: 'button', class: 'btn small-btn', onclick: () => { addPlanPeriod(snap.periods); paint.changed = true; renderPainter(); } }, uiIcon('plus'), ' Stunde anhängen'),
        el('label', { class: 'switch-row' }, el('span', {}, el('b', {}, 'Doppelstunden verbinden'), el('small', {}, 'Gleiches Fach direkt hintereinander wird ein Block')),
          el('input', { type: 'checkbox', class: 'switch', checked: paint.join, onchange: (e) => { paint.join = e.target.checked; paint.changed = true; } })),
        scan && scan.times && el('label', { class: 'switch-row' }, el('span', {}, el('b', {}, 'Uhrzeiten übernehmen'), el('small', {}, `${scan.times[0].start} bis ${scan.times[scan.times.length - 1].end} Uhr`)),
          el('input', { type: 'checkbox', class: 'switch', checked: paint.useTimes, onchange: (e) => { paint.useTimes = e.target.checked; } })),
        scan && hasOwnPlan() && el('p', { class: 'muted small' }, 'Mit „Fertig“ ersetzt du deinen jetzigen Plan. Du kannst es danach rückgängig machen.'))));
  $('.pt-chips', dlgPaint).scrollLeft = scroll; $('.pt-body', dlgPaint).scrollTop = top;
}
// Neue Fächer bekommen schon beim Eintragen ihre spätere, freie Farbe
function planColors(names) {
  const used = Object.values(state.subjects).map((s) => s.color), out = {};
  names.forEach((n) => {
    if (state.subjects[n]) { out[n] = state.subjects[n].color; return; }
    out[n] = paint.colors?.[n] || PALETTE.find((c) => !used.includes(c) && !Object.values(paint.colors || {}).includes(c)) || PALETTE[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];
    paint.colors = { ...paint.colors, [n]: out[n] };
  });
  return out;
}
function paintPlanGrid(color) {
  const days = state.settings.days, at = (r, c, rs = 1) => `grid-area:${r}/${c}/span ${rs}/span 1;`, parts = [];
  for (let d = 0; d < days; d++) parts.push(el('div', { class: 'tt-day', style: at(1, d + 2) }, DAY_SHORT[d]));
  state.periods.forEach((p, i) => {
    parts.push(el('div', { class: 'tt-time', style: at(i + 2, 1) }, el('b', {}, i + 1), el('span', {}, p.start)));
    for (let d = 0; d < days; d++) {
      const l = lessonAt(d, i, paint.week);
      if (l && l.start < i) continue;
      const s = l && l.cell.subject;
      parts.push(el('button', { type: 'button', class: `tt-cell ${s ? 'filled' : ''}`, style: at(i + 2, d + 2, l ? l.span : 1) + (s ? `--c:${color[s]}` : ''), 'aria-label': `${DAY_NAMES[d]}, ${i + 1}. Stunde: ${s || 'frei'}`,
        onclick: (e) => {
          // bei einer Doppelstunde zählt, welche Hälfte getroffen wurde
          const box = e.currentTarget.getBoundingClientRect(), half = l && l.span === 2 && e.clientY > box.top + box.height / 2 ? 1 : 0;
          paintSlot(d, i + half);
        } },
      s ? [el('span', { class: 's' }, el('span', { class: 'full' }, s), el('span', { class: 'short' }, subjectShort(s))), l.cell.room && el('span', { class: 'r' }, l.cell.room)] : uiIcon('plus')));
    }
  });
  return el('div', { class: 'tt-grid compact', style: `--days:${days}` }, parts);
}
function paintSlot(d, i) {
  if (paint.brush == null) { toast('Wähle oben zuerst ein Fach'); return; }
  const tt = paint.snap.timetable, week = abEnabled() && !paint.scan && !paint.all ? paint.week : 'all';
  withPlan(paint.snap, () => {
    const l = lessonAt(d, i, paint.week);
    if (l && l.span === 2) { // Block in zwei einzelne Stunden teilen, damit jede Hälfte für sich änderbar ist
      const single = { ...l.cell }; delete single.span; delete single.nobreak;
      setSlot(tt, d, l.start, week, single); setSlot(tt, d, l.start + 1, week, { ...single });
    }
    const cur = lessonAt(d, i, paint.week);
    const same = cur && sameSubject(cur.cell.subject, paint.brush);
    setSlot(tt, d, i, week, paint.brush === '' || same ? null : { subject: paint.brush, ...subjectDefaults(paint.brush, { ...state.timetable, ...tt }) });
  });
  paint.changed = true; buzz(6); renderPainter();
}
function savePainter() {
  const { snap, scan } = paint, tt = snap.timetable;
  if (paint.join) for (let d = 0; d < 7; d++) for (let i = 0; i + 1 < snap.periods.length; i++) for (const w of ['', '-A', '-B']) {
    const a = tt[`${d}-${i}${w}`], b = tt[`${d}-${i + 1}${w}`];
    if (a && b && a.span !== 2 && b.span !== 2 && sameSubject(a.subject, b.subject) && (a.skip || '') === (b.skip || '')) { a.span = 2; delete tt[`${d}-${i + 1}${w}`]; }
  }
  const before = planCopy({ timetable: state.timetable, periods: state.periods, days: state.settings.days, ab: state.settings.ab || null });
  Object.values(tt).forEach((c) => { if (!state.subjects[c.subject]) state.subjects[c.subject] = { color: paint.colors?.[c.subject] || PALETTE[0] }; });
  state.timetable = tt;
  state.periods = scan && paint.useTimes ? scan.times.concat(snap.periods.filter((p) => toMinutes(p.start) >= toMinutes(scan.times[scan.times.length - 1].end))) : snap.periods;
  state.settings.days = Math.max(state.settings.days, snap.days);
  if (scan && abEnabled()) state.settings.ab = { ...abSettings(), enabled: false };
  paint.changed = false; dlgPaint.close();
  save(); render();
  undoToast('Stundenplan gespeichert', () => {
    state.timetable = before.timetable; state.periods = before.periods; state.settings.days = before.days;
    if (before.ab) state.settings.ab = before.ab; else delete state.settings.ab;
    save(); render();
  });
}
function scanPlan() {
  openScan({
    title: 'Stundenplan scannen', action: 'Plan lesen',
    tips: ['Gedruckter Plan oder Screenshot, zum Beispiel aus eurer Schul-App', 'Wochentage und Stundennummern müssen drauf sein', 'Handgeschriebene Pläne trägst du besser schnell selbst ein'],
    read: async (canvas, quad, onStatus) => {
      const plan = planFromScan(await scanRead(canvas, { lang: 'deu', both: true, quad, psm: 6, onStatus }));
      if (!plan || !Object.keys(plan.plan).length) throw Object.assign(new Error('Kein Plan'), { scan: 'empty' });
      return plan;
    },
    done: (plan) => openPainter(plan),
  });
}

/* ---------- Unterrichtszeiten ---------- */
const dlgTimes = el('dialog', { id: 'dlg-times', tabindex: '-1' });
document.body.append(dlgTimes);
let timesEdit = null;
// Aus den jetzigen Zeiten ablesen: Beginn, Stundenlänge, kleine Pause und alle Pausen, die davon abweichen
function readTimes(ps) {
  const most = (a, or) => { const n = {}; a.forEach((v) => { n[v] = (n[v] || 0) + 1; }); const k = Object.keys(n).sort((x, y) => n[y] - n[x] || x - y)[0]; return k == null ? or : Number(k); };
  const gaps = ps.slice(1).map((p, i) => toMinutes(p.start) - toMinutes(ps[i].end));
  const small = most(gaps.filter((g) => g < 10), 5);
  return { begin: ps[0].start, len: most(ps.map((p) => toMinutes(p.end) - toMinutes(p.start)), 45), count: ps.length, small, breaks: gaps.map((min, i) => ({ after: i + 1, min })).filter((b) => b.min !== small) };
}
function makeTimes(t) {
  const out = []; let m = toMinutes(t.begin);
  for (let i = 1; i <= t.count; i++) { out.push({ start: fmtMinutes(m), end: fmtMinutes(m + t.len) }); const b = t.breaks.find((x) => x.after === i); m += t.len + (b ? b.min : t.small); }
  return out;
}
function openTimes() {
  timesEdit = readTimes(state.periods);
  // einzelne Stunden mit eigener Länge kann dieses Fenster nicht abbilden, das sagen wir dazu
  timesEdit.odd = JSON.stringify(makeTimes(timesEdit)) !== JSON.stringify(state.periods);
  renderTimes(); dlgTimes.showModal(); dlgTimes.focus();
}
function renderTimes() {
  const t = timesEdit, list = makeTimes(t);
  const step = (label, value, by, min, max, set) => el('div', { class: 'tm-row' }, el('span', {}, label), el('div', { class: 'tm-step' },
    el('button', { type: 'button', 'aria-label': `${label}: weniger`, disabled: value <= min, onclick: () => { set(Math.max(min, value - by)); renderTimes(); } }, uiIcon('minus')),
    el('b', {}, value), el('button', { type: 'button', 'aria-label': `${label}: mehr`, disabled: value >= max, onclick: () => { set(Math.min(max, value + by)); renderTimes(); } }, uiIcon('plus'))));
  const top = $('.dlg', dlgTimes)?.scrollTop || 0;
  dlgTimes.replaceChildren(el('div', { class: 'dlg' },
    el('div', { class: 'dlg-title' }, el('h2', {}, 'Unterrichtszeiten'), el('p', { class: 'muted small' }, t.odd ? 'Achtung: Bei dir sind einzelne Stunden unterschiedlich lang. Speichern macht alle gleich lang.' : 'Die Zeiten gelten für alle Tage.')),
    el('div', { class: 'ui-group tm-group' },
      el('label', { class: 'tm-row' }, el('span', {}, 'Schulbeginn'), el('input', { type: 'time', value: t.begin, onchange: (e) => { if (e.target.value) { t.begin = e.target.value; renderTimes(); } } })),
      step('Stunden pro Tag', t.count, 1, 1, 13, (v) => { t.count = v; t.breaks = t.breaks.filter((b) => b.after < v); }),
      step('Minuten pro Stunde', t.len, 5, 20, 100, (v) => { t.len = v; }),
      step('Kurze Pause (Minuten)', t.small, 5, 0, 30, (v) => { t.small = v; })),
    el('p', { class: 'ui-label' }, 'Große Pausen: nach welcher Stunde?'),
    el('div', { class: 'tm-after' }, Array.from({ length: Math.max(0, t.count - 1) }, (_, k) => {
      const b = t.breaks.find((x) => x.after === k + 1);
      return el('button', { type: 'button', class: `chip-pick plain ${b ? 'on' : ''}`, 'aria-pressed': b ? 'true' : 'false', onclick: () => { t.breaks = b ? t.breaks.filter((x) => x !== b) : [...t.breaks, { after: k + 1, min: 20 }].sort((x, y) => x.after - y.after); renderTimes(); } }, `${k + 1}.`);
    })),
    t.breaks.length > 0 && el('div', { class: 'ui-group tm-group' }, t.breaks.map((b) => step(`Nach der ${b.after}. Stunde (Minuten)`, b.min, 5, 0, 120, (v) => { b.min = v; }))),
    el('p', { class: 'ui-label' }, 'So sieht dein Tag aus'),
    el('ol', { class: 'tm-list' }, list.map((p, i) => el('li', {}, el('b', {}, i + 1), el('span', {}, `${p.start} – ${p.end}`)))),
    el('div', { class: 'dlg-actions' }, el('span', { class: 'spacer' }),
      el('button', { type: 'button', class: 'btn', onclick: () => dlgTimes.close() }, 'Abbrechen'),
      el('button', { type: 'button', class: 'btn primary', onclick: () => saveTimes(list) }, 'Speichern'))));
  $('.dlg', dlgTimes).scrollTop = top;
}
function saveTimes(list) {
  if (toMinutes(list[list.length - 1].end) <= toMinutes(list[list.length - 1].start) || toMinutes(list[list.length - 1].end) >= 23 * 60 + 59) { toast('So geht der Tag bis nach Mitternacht. Prüf Beginn und Länge.'); return; }
  const lost = Object.keys(state.timetable).filter((k) => Number(k.split('-')[1]) >= list.length);
  if (lost.length && !confirm(`Nach der ${list.length}. Stunde ist noch Unterricht eingetragen. Trotzdem kürzen und dort löschen?`)) return;
  lost.forEach((k) => delete state.timetable[k]);
  state.periods = list;
  dlgTimes.close(); save(); render(); toast('Zeiten gespeichert');
}
