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
  [/hausw|ernähr|koch/, 'chef-hat'], [/pädag|erziehungswi/, 'users'],
  [/mathe|algebra|geometrie|rechnen/, 'sigma'], [/deutsch|literatur/, 'book-open'], [/engl|franz|span|ital|russ|chin|sprach/, 'languages'], [/latein|griech/, 'landmark'],
  [/bio/, 'leaf'], [/chem/, 'flask-conical'], [/phys/, 'atom'], [/info|computer|medien/, 'laptop'], [/astro/, 'telescope'],
  [/gesch/, 'scroll-text'], [/geo|erdk/, 'globe'], [/polit|sozial|sowi|gemeinsch|wirtschaft|recht/, 'scale'], [/reli|ethik|philo|werte/, 'hand-heart'],
  [/kunst|zeichn|gestalt/, 'palette'], [/musik|chor|orchester/, 'music'], [/sport/, 'dumbbell'], [/schwimm/, 'waves'], [/theater|darstell/, 'drama'],
  [/technik|werk/, 'wrench'], [/sach/, 'compass'], [/klassen|tutor|ag\b/, 'users'],
];
function subjectIcon(name) {
  const s = (name || '').toLowerCase();
  return (SUBJECT_ICONS.find(([re]) => re.test(s)) || [0, 'book'])[1];
}

/* ---------- Was ist gerade los? ---------- */
// Überschrift, Text, Restzeit und Fortschritt; l ist die Stunde, um die es geht
function dayStatus(now) {
  const mins = nowMinutes(), ds = iso(now), wd = weekdayIndex(now);
  const hol = holidayOn(ds);
  const firstOf = (d) => { const l = lessonsOfDay(weekdayIndex(d), weekOf(d)).find((x) => changeOf(iso(d), x)?.type !== 'ausfall'); return l && { l, start: lessonTimes(l).start, s: l.cell.subject }; };
  const nd = nextSchoolDay(now), first = firstOf(nd);
  const start = first ? `${dayName(nd)} geht es um ${first.start} Uhr mit ${first.s} los.` : '';
  if (hol) {
    const total = daysBetween(hol.start, hol.end) + 1, day = daysBetween(hol.start, ds) + 1, left = total - day + 1;
    return { art: 'ferien', hol, k: 'Ferien', v: hol.name, d: left === 1 ? 'Heute ist der letzte Ferientag.' : `Erster Schultag: ${nd.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}`, big: left, unit: left === 1 ? 'Tag frei' : 'Tage frei', pct: day / total, color: 'var(--green)' };
  }
  const lessons = wd < state.settings.days ? lessonsOfDay(wd, weekOf(now)) : [];
  const held = lessons.filter((l) => changeOf(ds, l)?.type !== 'ausfall');
  if (!held.length) return { art: Object.keys(state.timetable).length ? 'frei' : 'leer', k: wd > 4 ? 'Wochenende' : 'Heute', v: lessons.length ? 'Alles fällt aus' : wd > 4 ? 'Schulfrei' : Object.keys(state.timetable).length ? 'Kein Unterricht' : 'Noch kein Stundenplan', d: start || '', color: 'var(--orange)', setup: !Object.keys(state.timetable).length };
  const subj = (l) => { const c = changeOf(ds, l); return (c?.type === 'vertretung' && c.subject) || l.cell.subject; };
  const room = (l) => { const c = changeOf(ds, l); const r = (c?.type === 'vertretung' && c.room) || l.cell.room; return r && (/^(raum|halle)/i.test(r) ? r : `Raum ${r}`); };
  const wer = (l) => { const c = changeOf(ds, l); return (c?.type === 'vertretung' && c.teacher) || l.cell.teacher; };
  const T = (l) => { const t = lessonTimes(l); return [toMinutes(t.start), toMinutes(t.end), t.start, t.end]; };
  const tag = held.map((l) => ({ n: subj(l), a: T(l)[0], b: T(l)[1] }));
  const cur = held.find((l) => { const [a, b] = T(l); return mins >= a && mins < b; });
  const next = held.find((l) => T(l)[0] > mins);
  // Was danach kommt, für die Zeile unter der Landschaft
  const kurz = (l) => l && { l, v: subj(l), room: room(l), start: T(l)[2] };
  const dann = kurz(cur ? next : held[held.indexOf(next) + 1]);
  if (cur) {
    const [a, b, , end] = T(cur), parts = lessonParts(cur), inPart = parts.find((p) => mins >= toMinutes(p.start) && mins < toMinutes(p.end));
    if (!inPart) { const p = parts.find((x) => toMinutes(x.start) > mins), left = toMinutes(p.start) - mins; return { art: 'pause', tag, dann, room: room(cur), min: left, l: cur, k: 'Pause', v: subj(cur), d: `Weiter um ${p.start} Uhr`, big: left, unit: 'Min. Pause', color: 'var(--orange)' }; }
    const left = parts.reduce((n, p) => n + Math.max(0, toMinutes(p.end) - Math.max(mins, toMinutes(p.start))), 0); // Pausen im Block zählen nicht
    return { art: 'stunde', tag, dann, min: left, l: cur, k: 'Jetzt', v: subj(cur), d: [`bis ${end} Uhr`, room(cur), wer(cur)].filter(Boolean).join(' · '), big: left, unit: 'Min.', pct: (mins - a) / (b - a), color: subjectColor(subj(cur)) };
  }
  if (next) {
    const [a, , s] = T(next), left = a - mins, running = held.some((l) => T(l)[1] <= mins);
    return { art: 'gleich', tag, dann, room: room(next), start: s, min: left, l: next, k: running ? 'Nächste Stunde' : 'Erste Stunde', v: subj(next), d: [`${s} bis ${T(next)[3]} Uhr`, room(next), wer(next)].filter(Boolean).join(' · '), big: left < 100 ? left : Math.floor(left / 60), unit: left < 100 ? 'Min.' : 'Std.', color: subjectColor(subj(next)) };
  }
  const nh = holidayOn(iso(addDays(now, 1)));
  return { art: 'aus', tag, k: 'Geschafft', v: nh ? `Ab morgen ${nh.name}` : 'Schluss für heute', d: nh ? `Frei bis ${formatDate(nh.end, false)}` : start || 'Zeit für dich.', color: 'var(--green)' };
}
/* ---------- Der Schultag als Zeitleiste ---------- */
function lessonRow(l, date, isToday, mins) {
  const t = lessonTimes(l), subject = l.cell.subject, ch = changeOf(date, l);
  const a = toMinutes(t.start), b = toMinutes(t.end), off = ch?.type === 'ausfall';
  const isNow = isToday && mins >= a && mins < b && !off, past = isToday && mins >= b;
  const newSubj = ch?.type === 'vertretung' && ch.subject && !sameSubject(ch.subject, subject) ? ch.subject : null;
  const shown = newSubj || subject, room = (ch?.type === 'vertretung' && ch.room) || l.cell.room, teacher = (ch?.type === 'vertretung' && ch.teacher) || l.cell.teacher;
  return el('li', { class: `tl ${isNow ? 'now' : ''} ${past ? 'past' : ''} ${off ? 'off' : ''}`, style: `--c:${subjectColor(shown)}` },
    el('div', { class: 'tl-time' }, el('b', {}, t.start), el('span', {}, t.end)),
    el('div', { class: 'tl-card' },
      el('button', { class: 'tl-main', 'aria-label': `${shown}, ${t.start} bis ${t.end}. Ausfall oder Vertretung eintragen`, onclick: () => openChange(l, date) },
        el('span', { class: 'tl-t' }, el('b', {}, shown, newSubj && el('s', {}, subject)), el('small', {}, [room, teacher].filter(Boolean).join(' · ') || `${lessonLabel(l)} Stunde`)),
        off && el('span', { class: 'ui-chip', style: '--c:var(--red)' }, 'Fällt aus'), ch?.type === 'vertretung' && el('span', { class: 'ui-chip', style: '--c:var(--orange)' }, 'Vertretung')),
      el('button', { class: 'tl-add', 'aria-label': `Hausaufgabe für ${subject} eintragen`, title: 'Hausaufgabe eintragen', onclick: () => openHomework(null, { subject, due: nextLessonDate(subject, parseIso(date)) || iso(addDays(parseIso(date), 1)) }) }, uiIcon('plus')),
      isNow && el('div', { class: 'ui-bar tl-bar' }, el('i', { style: `width:${(mins - a) / (b - a) * 100}%` })),
      ch?.note && el('p', { class: 'tl-note' }, ch.note)));
}
// Noch kein Stundenplan: die vier häufigsten Wünsche, ohne dass man vorher etwas einrichten muss
function todayStart() {
  const row = lnZeile;
  return el('section', { class: 'td-start' }, el('h2', { class: 'ui-label' }, 'Womit möchtest du anfangen?'), el('div', { class: 'ui-group' },
    row('search', 'Etwas nachschlagen', 'Thema eingeben, Erklärung lesen', () => sucheAuf()),
    row('target', 'Üben', 'Aufgaben mit Lösungen, Karteikarten, Vokabeln', () => showView('ueben')),
    row('notebook-pen', 'Hausaufgabe aufschreiben', 'Damit du sie nicht vergisst', () => openHomework()),
    row('calendar-days', 'Stundenplan eintragen', 'Am schnellsten mit einem Foto', () => showView('timetable'))));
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
/* ---------- Zu tun: Hausaufgaben, Lernplan, Karten und Tasche in einer Liste ---------- */
let tdTasche = false, tdAlle = false;
function tdAufgaben(packTag) {
  const heute = todayIso(), bis = iso(packTag), out = [];
  const zeile = (o) => out.push(o);
  // Hausaufgaben bis zum nächsten Schultag; Erledigtes bleibt bis dahin sichtbar
  state.homework.filter((h) => (h.done ? h.due >= heute : true) && h.due <= bis).sort((a, b) => a.due.localeCompare(b.due)).forEach((h) => zeile({ fertig: h.done, fach: h.subject, t: h.text || 'Hausaufgabe', wann: h.done ? '' : h.due < heute ? 'Überfällig' : dayName(parseIso(h.due)), spaet: !h.done && h.due < heute, haken: () => toggleHomework(h.id), auf: () => openHomework(h) }));
  // Lernen für den nächsten Test
  const test = typeof drTests === 'function' && drTests().find((e) => daysBetween(heute, e.date) <= 14);
  const plan14 = typeof lpHeute === 'function' && lpHeute(); // mit Premium der Lernplan für alle Tests
  if (plan14) plan14.forEach(zeile);
  else if (test) {
    const plan = studyPlan(test), dran = plan?.days[plan.todayIdx]?.topics || [], themen = topicsOf(test), wann = `${EVENT_TYPES[test.type] || 'Test'} ${drWann(test.date)}`, gelernt = (test.learned || []).includes(heute);
    const auf = () => { drW.test = test.id; drW.wahl = !themen.length; showView('ueben'); };
    if (!themen.length) zeile({ icon: 'calendar-check', fach: test.subject, t: 'Themen für den Test auswählen', s: wann, auf });
    else if (dran.length) zeile({ fertig: gelernt, fach: test.subject, t: `Lernen: ${dran.join(', ')}`, s: wann, auf, haken: () => { test.learned = Array.isArray(test.learned) ? test.learned : []; if (gelernt) test.learned = test.learned.filter((d) => d !== heute); else { test.learned.push(heute); if (test.lohn !== heute) { test.lohn = heute; track('plan'); earn(5, 'Für den Test gelernt', 'plan'); } } save(); render(); } });
  }
  // Themen, die heute zum Wiederholen dran sind: gleich üben
  if (typeof wDue === 'function') wDue().slice(0, 2).forEach((a) => zeile({ icon: 'repeat', t: `Wiederholen: ${a.t}`, s: wName(a.f), wann: 'Heute', auf: () => schnellAuf(`${a.f}/${a.i}`, { teil: a.c > 3 ? 'ueben' : 'lesen' }) }));
  const karten = decks().reduce((x, d) => x + dueCards(d).length, 0);
  if (karten) zeile({ icon: 'layers', t: `${karten} ${karten === 1 ? 'Karteikarte' : 'Karteikarten'} wiederholen`, wann: 'Heute', auf: () => startLearn(decks(), false) });
  return out;
}
function tdTun(packTag) {
  const l = tdAufgaben(packTag), pack = tdPack(packTag), offen = l.filter((x) => !x.fertig), fertig = l.filter((x) => x.fertig);
  const reihe = (x) => el('li', { class: `tu ${x.fertig ? 'fertig' : ''}` },
    x.haken ? el('button', { type: 'button', class: `hw-check ${x.fertig ? 'on' : ''}`, 'aria-label': `${x.t}: ${x.fertig ? 'als offen markieren' : 'als erledigt markieren'}`, onclick: x.haken }, uiIcon('check')) : uiIcon(x.icon || 'book-open', 'tu-ic'),
    el('button', { type: 'button', class: 'tu-t', onclick: x.auf }, el('b', {}, x.t), el('span', {}, x.fach && fachName(x.fach), x.s)),
    x.wann && el('span', { class: `tu-wann ${x.spaet ? 'spaet' : ''}` }, x.wann));
  const alle = [...offen, ...fertig], zeig = tdAlle || alle.length < 7 ? alle : alle.slice(0, 5);
  return el('section', { class: 'card td-tun' },
    el('div', { class: 'td-h' }, el('h2', {}, 'Aufgaben'), offen.length > 0 && el('span', {}, `${offen.length} offen`), el('button', { type: 'button', class: 'nc-more', onclick: () => showView('homework') }, 'Alle')),
    !offen.length && el('p', { class: 'td-frei' }, el('b', {}, 'Alles erledigt.'), ' Du hast aktuell keine offenen Aufgaben.'),
    el('ul', {}, zeig.map(reihe), zeig.length < alle.length && el('li', {}, el('button', { type: 'button', class: 'nc-link', onclick: () => { tdAlle = true; renderToday(); } }, `${alle.length - zeig.length} ${zeig.length >= offen.length ? 'erledigte' : 'weitere'} anzeigen`)), pack?.zeile),
    el('div', { class: 'td-neu' }, el('button', { type: 'button', class: 'btn', onclick: () => openHomework() }, uiIcon('plus'), 'Hausaufgabe'), el('button', { type: 'button', class: 'btn', onclick: () => openEvent() }, uiIcon('plus'), 'Test')));
}
// Tasche packen: eine Zeile, die sich aufklappen lässt
function tdPack(tag) {
  const date = iso(tag), subjects = effectiveSubjects(lessonsOfDay(weekdayIndex(tag), weekOf(tag)), date);
  if (!subjects.length || daysBetween(todayIso(), date) > 3) return null;
  const inhalt = packCard(tag), pk = state.pack[date], items = packItems(date, subjects), n = items.filter((i) => pk.checked[i.key]).length, alle = n === items.length;
  return { alle, zeile: el('li', { class: `tu-tasche ${tdTasche ? 'offen' : ''}`, id: 'today-pack' }, el('div', { class: `tu ${alle ? 'fertig' : ''}` }, uiIcon('backpack', 'tu-ic'),
    el('button', { type: 'button', class: 'tu-t', 'aria-expanded': String(tdTasche), onclick: () => { tdTasche = !tdTasche; renderToday(); } }, el('b', {}, 'Tasche packen'), el('span', {}, alle ? 'Alles drin' : `${n} von ${items.length} eingepackt, für ${dayWhen(tag)}`)), uiIcon('chevron-down', 'ui-chev')), tdTasche && inhalt) };
}

/* ---------- Noten: der Schnitt groß, darunter sein Verlauf, die stärksten Fächer und die mit der meisten Luft nach oben ---------- */
// Gesamtschnitt nach jedem Tag, an dem eine Note dazukam
function schnittVerlauf() {
  const scale = gradeScale(), alle = state.grades.filter((g) => (g.scale || 'noten') === scale && g.date).sort((a, b) => a.date.localeCompare(b.date)), faecher = gradeSubjects();
  return [...new Set(alle.map((g) => g.date))].map((d) => {
    const bis = state.grades.filter((g) => !g.date || g.date <= d);
    return { d, n: mean(faecher.map((f) => subjectAverage(f, bis).avg).filter((x) => x != null)) };
  }).filter((x) => x.n != null);
}
function schnittBild(l, scale) {
  const W = 320, H = 124, L = 20, R = 10, T = 10, B = 24, n = l.map((x) => x.n), punkte = scale === 'punkte';
  // Hilfslinien bei ganzen Noten, höchstens vier
  let lo = Math.floor(Math.min(...n)), hi = Math.ceil(Math.max(...n)); if (hi === lo) hi++;
  const schritt = Math.max(1, Math.ceil((hi - lo) / 3)); hi = lo + Math.ceil((hi - lo) / schritt) * schritt;
  const t0 = parseIso(l[0].d), t1 = parseIso(l[l.length - 1].d), ganz = Math.max(1, t1 - t0), X = (t) => L + (t - t0) / ganz * (W - L - R), Y = (v) => T + (punkte ? hi - v : v - lo) / (hi - lo) * (H - T - B);
  const p = l.map((x) => [X(parseIso(x.d)), Y(x.n)]);
  // Weiche Linie, die an Hoch- und Tiefpunkten nicht über die echten Werte hinausschießt
  const st = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0])), m = p.map((_, i) => (i === 0 ? st[0] : i === p.length - 1 ? st[i - 1] : st[i - 1] * st[i] <= 0 ? 0 : 2 * st[i - 1] * st[i] / (st[i - 1] + st[i])));
  let d = `M${p[0]}`;
  for (let i = 1; i < p.length; i++) { const x = (p[i][0] - p[i - 1][0]) / 3; d += `C${p[i - 1][0] + x} ${p[i - 1][1] + x * m[i - 1]} ${p[i][0] - x} ${p[i][1] - x * m[i]} ${p[i]}`; }
  // Unten die Monate, bei kurzer Zeit Anfang und Ende
  const zeit = []; for (let t = new Date(t0.getFullYear(), t0.getMonth() + 1, 1); t <= t1; t = new Date(t.getFullYear(), t.getMonth() + 1, 1)) zeit.push([X(t), t.toLocaleDateString('de-DE', { month: 'short' }).replace('.', '')]);
  const jeder = Math.ceil(zeit.length / 6), unten = zeit.length > 1 ? zeit.filter((_, i) => i % jeder === 0) : [[L, formatDate(l[0].d, false)], [W - R, formatDate(l[l.length - 1].d, false)]];
  const linien = Array.from({ length: (hi - lo) / schritt + 1 }, (_, i) => lo + i * schritt), e = p[p.length - 1], out = el('div', { class: 'tn-bild', 'aria-hidden': 'true' });
  out.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><path class="gitter" d="${linien.map((v) => `M${L} ${Y(v)}H${W}`).join('')}"/><path class="fl" d="${d}L${e[0]} ${H - B}L${p[0][0]} ${H - B}Z"/><path class="li" pathLength="1" d="${d}"/><circle cx="${e[0]}" cy="${e[1]}" r="5"/></svg>`;
  const wort = (x, y, t, k) => el('span', { class: k, style: `left:${x / W * 100}%;top:${y / H * 100}%` }, t);
  out.append(...linien.map((v) => wort(0, Y(v), v, 'links')), ...unten.map(([x, t], i) => wort(x, H - 9, t, zeit.length > 1 ? 'monat' : i ? 'ende' : 'anfang')));
  return out;
}
// Die Reihenfolge steht immer dabei: bis fünf Fächer von der besten Note an, sonst die drei stärksten und die zwei, bei denen Üben am meisten bringt
function tdNoten() {
  const scale = gradeScale(), fach = gradeSubjects().map((name) => ({ ...subjectAverage(name), name })).filter((a) => a.avg != null);
  if (!fach.length) return Object.keys(state.timetable).length ? el('section', { class: 'card td-noten' }, el('div', { class: 'td-h' }, el('h2', {}, 'Noten')), el('p', { class: 'muted' }, 'Trag deine erste Note ein. Dann siehst du hier deinen Schnitt.'), el('button', { type: 'button', class: 'btn', onclick: () => showView('grades') }, 'Note eintragen')) : null;
  const anzahl = fach.reduce((n, a) => n + a.count, 0), schnitt = mean(fach.map((a) => a.avg)), l = schnittVerlauf();
  fach.sort((a, b) => goodness(b.avg, scale) - goodness(a.avg, scale) || a.name.localeCompare(b.name, 'de'));
  const gruppen = fach.length > 5 ? [['Deine besten Fächer', fach.slice(0, 3)], ['Hier bringt Üben am meisten', fach.slice(-2).reverse()]] : [[fach.length > 1 ? 'Beste Note zuerst' : 'Dein Fach', fach]];
  // Vergleich mit dem Stand vor 30 Tagen, wenn es damals schon Noten gab
  const frueher = l.filter((x) => x.d <= iso(addDays(new Date(), -30))).pop(), diff = frueher ? Math.round((schnitt - frueher.n) * 100) / 100 * (scale === 'punkte' ? 1 : -1) : 0;
  const wort = !frueher ? '' : Math.abs(diff) < 0.05 ? 'wie vor einem Monat' : `${Math.abs(diff).toLocaleString('de-DE', { maximumFractionDigits: 2 })} ${diff > 0 ? 'besser' : 'schlechter'} als vor einem Monat`;
  const zeile = (a) => el('li', {}, el('button', { type: 'button', onclick: () => openGrades(a.name) }, el('span', {}, a.name), el('i', {}, el('u', { style: `width:${Math.max(5, goodness(a.avg, scale) * 100)}%` })), el('b', {}, fmtAvg(a.avg, scale))));
  return el('section', { class: 'card td-noten' },
    el('button', { type: 'button', class: 'tn-ring', 'aria-label': `Notenschnitt ${fmtAvg(schnitt, scale)}, alle Noten ansehen`, onclick: () => showView('grades') },
      el('span', { class: 'kz-t' }, scale === 'punkte' ? 'Punkteschnitt' : 'Notenschnitt'), el('b', { class: 'kz-n' }, fmtAvg(schnitt, scale)),
      el('span', { class: 'tn-dazu' }, `${anzahl} ${anzahl === 1 ? 'Note' : 'Noten'}`, wort && el('b', { class: diff < -0.049 ? 'ab' : '' }, wort)), l.length > 2 && schnittBild(l, scale)),
    el('div', { class: 'tn-faecher' }, gruppen.map(([titel, liste], i) => [el('h3', {}, titel), el('ul', { class: `tn ${i ? 'ueben' : ''}` }, liste.map(zeile))]).flat()));
}

/* ---------- Die nächsten Tests und Termine ---------- */
function tdBald() {
  const l = state.events.filter((e) => e.date >= todayIso()).sort((a, b) => a.date.localeCompare(b.date));
  if (!l.length) return null;
  return el('section', { class: 'card td-bald' }, el('div', { class: 'td-h' }, el('h2', {}, 'Tests und Termine'), el('button', { type: 'button', class: 'nc-more', onclick: () => showView('homework') }, 'Alle')),
    el('ul', {}, l.slice(0, 3).map((e) => { const n = daysBetween(todayIso(), e.date); return el('li', { class: 'tu' }, el('button', { type: 'button', class: 'tu-t', onclick: () => viewTest(e) }, el('b', {}, [e.subject, EVENT_TYPES[e.type] || 'Termin'].filter(Boolean).join(': ')), el('span', {}, formatDate(e.date))), el('span', { class: 'tu-wann' }, n === 0 ? 'Heute' : n === 1 ? 'Morgen' : `in ${n} Tagen`)); })));
}

let tdGanz = false; // auch vergangene Stunden zeigen
function renderToday() {
  const now = new Date(), mins = nowMinutes();
  // Nach Schulschluss, am Wochenende und in den Ferien zählt der nächste Schultag
  let day1 = new Date(now);
  const lastEnd = lastLessonEnd(weekdayIndex(day1), weekOf(day1));
  if (weekdayIndex(day1) >= state.settings.days || holidayOn(iso(now)) || (lastEnd !== null && mins > lastEnd)) day1 = nextSchoolDay(now);
  const d1 = iso(day1), isToday = d1 === iso(now), hasPlan = Object.keys(state.timetable).length > 0, packDay = isToday ? nextSchoolDay(now) : day1;
  const w1 = weekOf(day1), lessons = lessonsOfDay(weekdayIndex(day1), w1), far = daysBetween(iso(now), d1) > 3;
  const vorbei = isToday ? lessons.filter((l) => mins >= toMinutes(lessonTimes(l).end)).length : 0, rows = [];
  lessons.forEach((l, i) => {
    const prev = lessons[i - 1];
    if (prev && (i > vorbei || tdGanz) && toMinutes(lessonTimes(l).start) - toMinutes(lessonTimes(prev).end) >= 60) rows.push(el('li', { class: 'tl-gap' }, 'Freistunde'));
    if (i >= vorbei || tdGanz) rows.push(lessonRow(l, d1, isToday, mins));
  });
  renderHero(now, tdAufgaben(packDay));
  // Ohne Stundenplan steht der Weg zum Test direkt unter dem Kopf, sonst unter den Aufgaben
  const weg = $('#today-schnell'); weg.replaceChildren(...(typeof schnellKarte === 'function' ? [schnellKarte()] : [])); if (hasPlan) $('#today-tun').after(weg); else $('#today-hero').after(weg);
  $('#today-tun').replaceChildren(...(hasPlan || state.homework.length || state.events.length ? [tdTun(packDay)] : []));
  if (typeof nhKarte === 'function') $('#today-hilfe').replaceChildren(...[nhKarte()].filter(Boolean));
  if (typeof wk !== 'undefined' && !wk.index) wIndex().then(() => currentView === 'today' && renderToday()).catch(() => {});
  $('#today-day').replaceChildren(!hasPlan ? todayStart() : el('section', { class: 'card td-day' },
    el('div', { class: 'td-h' }, el('h2', {}, isToday ? 'Heute im Stundenplan' : far ? `Erster Schultag, ${formatDate(d1, false)}` : `Stundenplan ${dayName(day1)}`), el('button', { type: 'button', class: 'nc-more', onclick: () => showView('timetable') }, 'Ganze Woche')),
    rows.length ? el('ul', { class: 'tl-list' }, rows) : el('p', { class: 'muted' }, `Für ${dayWhen(day1)} ist kein Unterricht eingetragen.`),
    vorbei > 0 && vorbei < lessons.length && el('button', { type: 'button', class: 'nc-link', onclick: () => { tdGanz = !tdGanz; renderToday(); } }, tdGanz ? 'Vergangene ausblenden' : vorbei === 1 ? 'Vergangene Stunde anzeigen' : `${vorbei} vergangene Stunden anzeigen`)));
  const noten = tdNoten(); $('#today-noten').replaceChildren(...(noten ? [noten] : []));
  const bald = tdBald(); $('#today-bald').replaceChildren(...(bald ? [bald] : []));
  if (typeof ltHeute === 'function') $('#today-typ').replaceChildren(...[ltHeute()].filter(Boolean)); // Vorschläge zum Lerntyp (lerntyp.js)
  $('#today-week').classList.remove('ruhig'); $('#today-week').replaceChildren(...(hasPlan || Object.keys(state.stats || {}).length ? [weekCard()] : []));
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
  const items = packItems(date, subjects);
  const finish = () => { if (state.rewards.packed[date]) return; state.rewards.packed[date] = true; earn(5, 'Tasche gepackt', 'pack'); };
  const toggle = (it) => { pk.checked[it.key] = !pk.checked[it.key]; buzz(6); if (packItems(date, subjects).every((i) => pk.checked[i.key])) finish(); save(); render(); };
  return el('div', { class: 'td-pack' },
    packEdit ? packEditor(date, subjects, pk) : el('div', { class: 'pk-items' }, items.map((it) => { const on = !!pk.checked[it.key];
      return el('button', { class: `pk-it ${on ? 'on' : ''}`, role: 'checkbox', 'aria-checked': String(on), style: `--c:${it.subject ? subjectColor(it.subject) : 'var(--muted)'}`, onclick: () => toggle(it) }, el('span', { class: 'pk-ic' }, on ? uiIcon('check') : ''), el('span', {}, it.text)); })),
    el('button', { class: 'nc-link', 'aria-expanded': String(packEdit), onclick: () => { packEdit = !packEdit; render(); } }, packEdit ? 'Fertig' : 'Liste anpassen'));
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
