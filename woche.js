/* NextClassmate – Deine Woche: was an jedem Tag geschafft wurde, die Lernzeit als Balken, die Zahlen darunter. */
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
  const mon = mondayOf(new Date()), heute = todayIso(), tage = Array.from({ length: 7 }, (_, i) => iso(addDays(mon, i))), zeit = (d) => (state.stats[d] || {}).focusMin || 0;
  const wahl = tage.includes(woTag) ? woTag : null, liste = (wahl ? [wahl] : tage).map((d) => state.stats[d] || {}), max = Math.max(LERNZIEL, ...tage.map(zeit));
  const summe = (a) => liste.reduce((x, s) => x + a.n(s), 0), [zahl, wort] = restZeit(summe(WO_ARTEN[2])), leer = !tage.some((d) => woMenge(state.stats[d]));
  const tag = (d, i) => el('button', { type: 'button', class: `${d === heute ? 'heute' : ''} ${d === wahl ? 'an' : ''}`, 'aria-pressed': String(d === wahl), 'aria-label': `${DAY_NAMES[i]}: ${WO_ARTEN.map((a) => { const n = a.n(state.stats[d] || {}); return `${a.name} ${a.text ? a.text(n) : n}`; }).join(', ')}`,
    onclick: (e) => { woTag = wahl === d ? null : d; e.currentTarget.closest('.wo').replaceWith(weekCard()); } },
    el('span', { class: 'wo-balken' }, el('i', { class: zeit(d) ? 'an' : '', style: `height:${zeit(d) / max * 100}%` })), el('span', {}, DAY_NAMES[i].slice(0, 1)));
  return el('section', { class: 'card wo' },
    el('span', { class: 'kz-t' }, wahl ? `Lernzeit am ${DAY_NAMES[tage.indexOf(wahl)]}` : 'Lernzeit diese Woche'),
    el('p', { class: 'kz-n' }, zahl, el('small', {}, wort === 'Stunden' ? 'Std.' : 'Min.')),
    el('div', { class: 'wo-tage' }, tage.map(tag)),
    leer ? el('button', { type: 'button', class: 'wo-los', onclick: () => showView('fokus') }, 'Fokus-Timer starten')
      : el('dl', { class: 'wo-zahlen' }, WO_ARTEN.slice(0, 2).map((a) => el('div', {}, el('dt', {}, a.name), el('dd', {}, summe(a))))),
    typeof pmZeichen === 'function' && MIT_PREMIUM && el('button', { type: 'button', class: 'wo-monat', onclick: () => showView('rekorde') }, 'Deine Lern-Rekorde', hatPremium() ? uiIcon('chevron-right', 'ui-chev') : pmZeichen(true)));
}
