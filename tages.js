/* NextClassmate – 🎯 Tages-Challenge: jeden Tag 10 gemischte Fragen aus deinen Fächern, doppelte Trophäen, eigene Serie */
'use strict';

const TC_KEY = 'schulplaner.tages';
const tcState = () => { try { return JSON.parse(localStorage.getItem(TC_KEY)) || {}; } catch (e) { return {}; } };
const tcSave = (s) => localStorage.setItem(TC_KEY, JSON.stringify(s));
const tcToday = () => (typeof todayIso === 'function' ? todayIso() : new Date().toISOString().slice(0, 10));
const tcDoneToday = () => tcState().last === tcToday();
function tcStreak() {
  const s = tcState(); if (!s.last) return 0;
  const d = (a, b) => Math.round((new Date(a) - new Date(b)) / 864e5);
  return d(tcToday(), s.last) <= 1 ? (s.streak || 0) : 0;
}
// Welche Schulfächer gehören zu welchem Quizbereich?
const TC_MATCH = { mathe: /math/i, deutsch: /deutsch/i, englisch: /engl/i, franzoesisch: /franz/i, spanisch: /span/i, latein: /latein/i, bio: /bio|natur|nawi|^nt$/i, chemie: /chem/i, physik: /phys/i, informatik: /info|medien|comput/i,
  geschichte: /gesch|gesellsch/i, geo: /geo|erdk/i, politik: /polit|wirtsch|powi|sozial|gemein|sowi/i, religion: /reli|ethik|philo|werte/i, kunst: /kunst|bild/i, sport: /sport/i };
// Geografie hat eigene Kartenspiele und keine normalen Quizze, deshalb hier ein paar Fragen für die Challenge
const TC_GEO = { title: 'Geografie', icon: '🌍', color: 'var(--cyan)', modes: [{ name: 'Europa', make: () => {
  const cs = GEO_EU.countries.filter((c) => c.cap && c.de), c = fq.pick(cs), rest = fq.mix(cs.filter((x) => x.cap !== c.cap));
  return Math.random() < 0.5 ? { text: `Wie heißt die Hauptstadt von ${c.de}?`, ans: c.cap, opts: fq.mix([c.cap, ...rest.slice(0, 3).map((x) => x.cap)]), info: `${c.cap} ist die Hauptstadt von ${c.de}.` }
    : { text: `Zu welchem Land gehört die Hauptstadt ${c.cap}?`, ans: c.de, opts: fq.mix([c.de, ...rest.slice(0, 3).map((x) => x.de)]), info: `${c.cap} ist die Hauptstadt von ${c.de}.` };
} }] };
const tcAll = () => { const l = Object.entries(FQ_SUBJECTS).filter(([id, S]) => id !== 'tages' && S.modes?.length); if (!FQ_SUBJECTS.geo && typeof GEO_EU !== 'undefined') l.push(['geo', TC_GEO]); return l.sort((a, b) => a[1].title.localeCompare(b[1].title, 'de')); };
// Gewählte Fächer liegen in den Einstellungen und wandern mit dem Konto mit
const tcChosen = () => { const f = state.settings.lernFaecher; return Array.isArray(f) && f.length ? f : null; };
// Vorschlag aus dem Stundenplan
function tcGuess() {
  const names = [...new Set([...Object.keys(state.subjects), ...Object.values(state.timetable).map((c) => c?.subject)])].filter(Boolean);
  return tcAll().map(([id]) => id).filter((id) => names.some((n) => TC_MATCH[id]?.test(n)));
}
const tcSubjects = () => tcChosen() || tcGuess();
// Quizze eines Fachs, die zur Klassenstufe passen. Gibt es keine, dann die nächstgelegenen.
function tcModes(S) {
  const grade = Number(state?.profile?.grade) || 7, num = (m) => (m.g === 'basics' ? 0 : Number(m.g) || 0);
  const near = S.modes.filter((m) => !m.g || (num(m) <= grade && num(m) >= grade - 3)); if (near.length) return near;
  const below = S.modes.filter((m) => num(m) <= grade), pick = below.length ? below : S.modes, goal = below.length ? Math.max(...pick.map(num)) : Math.min(...pick.map(num));
  return pick.filter((m) => num(m) === goal);
}
function tcPool() {
  const all = tcAll(), mine = tcSubjects(), use = all.filter(([id]) => mine.includes(id));
  return (use.length ? use : all).map(([, S]) => S);
}
(function tcSetup() {
  if (typeof FQ_SUBJECTS === 'undefined') return;
  // Jedes Fach kommt gleich oft dran, egal wie viele Quizze es hat
  let bag = [];
  const make = () => {
    const pool = tcPool(); bag = bag.filter((S) => pool.includes(S)); if (!bag.length) bag = fq.mix(pool);
    const S = bag.pop(), m = fq.pick(tcModes(S)), q = { ...m.make() }; q.pre = `${S.title}, ${m.name}${q.pre ? `: ${q.pre}` : ''}`;
    return q;
  };
  FQ_SUBJECTS.tages = { title: 'Tages-Challenge', icon: '🎯', color: '#e8590c', grades: [], home: tcHome,
    intro: 'Jeden Tag 10 neue Fragen aus deinen Fächern.',
    modes: [{ g: 'basics', id: 'heute', icon: '🎯', name: 'Tages-Challenge', sub: '10 Fragen aus deinen Fächern', make }] };
  // Nach der Runde: Serie zählen und Bonus (nur einmal am Tag)
  if (typeof fqFinish === 'function') {
    const orig = fqFinish;
    fqFinish = function (subj, m, ...a) {
      const res = orig.call(this, subj, m, ...a);
      const r = fqs.run;
      if (subj === 'tages' && r && !r.queue && !tcDoneToday()) {
        const s = tcState(), streak = tcStreak() + 1;
        tcSave({ days: [...(s.days || []), tcToday()].slice(-30), last: tcToday(), streak, best: Math.max(s.best || 0, streak), total: (s.total || 0) + 1 });
        r.result.tagesBonus = true; r.result.tagesStreak = streak;
        const t = r.result.trophies || 0;
        if (t && typeof earnTrophy === 'function') { earnTrophy(t, 'Tages-Bonus ×2'); r.result.trophies = t * 2; }
        if (typeof earn === 'function') setTimeout(() => earn(streak >= 3 ? 8 : 5, `Tages-Challenge · ${streak} ${streak === 1 ? 'Tag' : 'Tage'} in Folge`, null), 1600);
        if (streak % 7 === 0 && typeof earnTrophy === 'function') { earnTrophy(5, `${streak} Tage Challenge-Serie`); confetti?.(120); }
        ncTrack?.('challenge', `day_${streak}`);
      }
      return res;
    };
  }
  if (typeof fqResult === 'function') {
    const orig = fqResult;
    fqResult = function (subj, m, ...a) {
      const box = orig.call(this, subj, m, ...a);
      const res = fqs.run?.result;
      if (subj === 'tages' && box) box.prepend(el('div', { class: 'card tc-res' }, res?.tagesBonus
        ? [el('b', {}, `${res.tagesStreak} ${res.tagesStreak === 1 ? 'Tag' : 'Tage'} in Folge`), el('p', { class: 'muted small' }, res.trophies ? `Heute gibt es doppelte Trophäen: +${res.trophies}` : 'Morgen wartet die nächste Challenge.')]
        : [el('b', {}, 'Die heutige Challenge hast du schon geschafft'), el('p', { class: 'muted small' }, 'Du kannst weiter üben. Den Bonus gibt es morgen wieder.')], tcDots()));
      return box;
    };
  }
})();

// Die letzten sieben Tage als Punkte
function tcDots() {
  const s = tcState(), days = new Set(s.days || []); if (s.last) for (let i = 0; i < (s.streak || 0); i++) days.add(iso(addDays(parseIso(s.last), -i)));
  return el('div', { class: 'tc-dots' }, Array.from({ length: 7 }, (_, i) => { const d = addDays(new Date(), i - 6), on = days.has(iso(d)); return el('span', { class: `${on ? 'on' : ''} ${i === 6 ? 'now' : ''}` }, el('i', {}, on ? uiIcon('check') : ''), 'SMDMDFS'[d.getDay()]); }));
}
// Fächer auswählen
let tcEdit = null;
function tcPicker(first) {
  const redraw = () => renderFach('tages');
  return el('div', { class: 'card tc-pick' }, el('h2', {}, 'Welche Fächer hast du?'), el('p', { class: 'muted' }, 'Du bekommst nur Fragen aus den Fächern, die du hier auswählst.'),
    el('div', { class: 'tc-subs' }, tcAll().map(([id, S]) => { const on = tcEdit.has(id); return el('button', { type: 'button', class: on ? 'on' : '', 'aria-pressed': String(on), onclick: () => { on ? tcEdit.delete(id) : tcEdit.add(id); buzz?.(5); redraw(); } }, uiIcon(on ? 'check' : 'plus'), S.title); })),
    el('button', { type: 'button', class: 'btn primary', disabled: !tcEdit.size, onclick: () => { state.settings.lernFaecher = [...tcEdit]; tcEdit = null; save(); if (first) tcStart(); else redraw(); } }, first ? `Los geht’s mit ${tcEdit.size} ${tcEdit.size === 1 ? 'Fach' : 'Fächern'}` : 'Speichern'),
    first ? null : el('button', { type: 'button', class: 'btn', onclick: () => { tcEdit = null; redraw(); } }, 'Abbrechen'));
}
function tcStart() { fqs.mode.tages = 'heute'; fqs.run = null; fqSave(); if (currentView === 'tages') { renderFach('tages'); window.scrollTo(0, 0); } else showView('tages'); }
// Von außen öffnen: direkt spielen, wenn alles eingestellt ist, sonst erst die Fächer
function tcOpen() { if (tcChosen() && !tcDoneToday()) tcStart(); else { fqs.mode.tages = null; fqs.run = null; fqSave(); showView('tages'); } }
function tcHome() {
  const first = !tcChosen(); if (first && !tcEdit) tcEdit = new Set(tcGuess());
  if (tcEdit) return [tcPicker(first)];
  const done = tcDoneToday(), st = tcStreak(), best = tcState().best || 0, mine = tcAll().filter(([id]) => tcChosen().includes(id));
  return [
    el('div', { class: 'card tc-home' }, el('p', { class: 'muted small' }, new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })), el('h2', {}, done ? 'Heute geschafft' : '10 Fragen für heute'),
      el('p', { class: 'muted' }, done ? 'Morgen wartet eine neue Challenge. Üben kannst du trotzdem weiter.' : 'Beim ersten Mal am Tag zählen die Trophäen doppelt.'),
      tcDots(), st || best ? el('p', { class: 'small' }, `Serie: ${st} ${st === 1 ? 'Tag' : 'Tage'}, Rekord: ${best}`) : null,
      el('button', { type: 'button', class: `btn ${done ? '' : 'primary'}`, onclick: tcStart }, done ? 'Noch eine Runde üben' : 'Starten')),
    el('p', { class: 'ui-label' }, 'Deine Fächer'),
    el('div', { class: 'ui-group' }, el('button', { type: 'button', class: 'ui-row', onclick: () => { tcEdit = new Set(tcChosen()); renderFach('tages'); window.scrollTo(0, 0); } }, uiTile('list-checks', 'var(--accent)'), el('span', { class: 'ui-row-t' }, el('b', {}, `${mine.length} ${mine.length === 1 ? 'Fach' : 'Fächer'}`), el('small', {}, mine.map(([, S]) => S.title).join(', '))), el('span', { class: 'ui-val' }, 'Ändern'))),
  ];
}

// Karte auf „Heute“
function tcCard() {
  const box = document.getElementById('today-challenge'); if (!box || !FQ_SUBJECTS.tages) return;
  const done = tcDoneToday(), st = tcStreak();
  box.replaceChildren(el('div', { class: 'ui-group tc-today' }, el('button', { type: 'button', class: 'ui-row', onclick: tcOpen },
    uiTile(done ? 'check' : 'target', done ? 'var(--green)' : 'var(--orange)', 'big'),
    el('span', { class: 'ui-row-t' }, el('b', {}, 'Tages-Challenge'), el('small', {}, done ? `Geschafft${st > 1 ? `, ${st} Tage in Folge` : ''}` : !tcChosen() ? 'Such dir deine Fächer aus' : st ? `10 Fragen, ${st} ${st === 1 ? 'Tag' : 'Tage'} in Folge` : '10 Fragen aus deinen Fächern')),
    done ? el('span', { class: 'ui-chev' }, uiIcon('chevron-right')) : el('span', { class: 'ui-chip' }, 'Start'))));
}
if (typeof renderToday === 'function') { const orig = renderToday; renderToday = function (...a) { const r = orig.apply(this, a); try { tcCard(); } catch (e) { /* Karte ist nicht wichtig */ } return r; }; }
setTimeout(tcCard, 0);
