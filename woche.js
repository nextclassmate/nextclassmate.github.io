/* NextClassmate – Deine Woche: was an jedem Tag geschafft wurde, als schmale Balken mit den Zahlen darunter. */
'use strict';
// je: wie viel davon so viel zählt wie eine erledigte Hausaufgabe
const WO_ARTEN = [
  { n: (s) => s.hw || 0, je: 1, name: 'Hausaufgaben' },
  { n: (s) => (s.cards || 0) + (s.quiz || 0), je: 10, name: 'Karten und Fragen' },
  { n: (s) => s.focusMin || 0, je: 15, name: 'Fokus', text: (n) => (n ? fmtDuration(n) : '0 Min.') },
  { n: (s) => s.plan || 0, je: 1, name: 'Lernplan' },
];
const woMenge = (s = {}) => WO_ARTEN.reduce((x, a) => x + a.n(s) / a.je, 0);
let woTag = null; // angetippter Tag
function weekCard() {
  const mon = mondayOf(new Date()), heute = todayIso(), tage = Array.from({ length: 7 }, (_, i) => iso(addDays(mon, i)));
  const wahl = tage.includes(woTag) ? woTag : null, liste = (wahl ? [wahl] : tage).map((d) => state.stats[d] || {}), max = Math.max(4, ...tage.map((d) => woMenge(state.stats[d])));
  const summe = (a) => liste.reduce((x, s) => x + a.n(s), 0), leer = !tage.some((d) => woMenge(state.stats[d])), serie = streak();
  const tag = (d, i) => el('button', { type: 'button', class: `${d === heute ? 'heute' : ''} ${d === wahl ? 'an' : ''}`, 'aria-pressed': String(d === wahl), 'aria-label': `${DAY_NAMES[i]}: ${WO_ARTEN.map((a) => { const n = a.n(state.stats[d] || {}); return `${a.name} ${a.text ? a.text(n) : n}`; }).join(', ')}`,
    onclick: (e) => { woTag = wahl === d ? null : d; e.currentTarget.closest('.wo').replaceWith(weekCard()); } },
    el('span', { class: 'wo-balken' }, el('i', { style: `height:${woMenge(state.stats[d]) / max * 100}%` })), el('span', {}, DAY_NAMES[i].slice(0, 2)));
  return el('section', { class: 'card wo' },
    el('div', { class: 'td-h' }, el('h2', {}, wahl ? DAY_NAMES[tage.indexOf(wahl)] : 'Deine Woche'), serie > 1 && el('span', {}, `${serie} Tage in Folge`)),
    el('div', { class: 'wo-tage' }, tage.map(tag)),
    leer ? el('p', { class: 'muted small' }, 'Hier siehst du, was du diese Woche geschafft hast: Hausaufgaben, Karteikarten und Fokus-Zeit.')
      : el('dl', { class: 'wo-zahlen' }, WO_ARTEN.slice(0, 3).map((a) => el('div', {}, el('dd', {}, a.text ? a.text(summe(a)) : summe(a)), el('dt', {}, a.name)))));
}
