/* NextClassmate – Deine Woche: Alles Geschaffte legt ein Buch auf den Stapel des Tages, und Nico steht obendrauf. */
'use strict';
const WO_ARTEN = [
  { k: 'hw', c: '#3f68d8', n: (s) => s.hw || 0, je: 1, text: (n) => `${n} ${n === 1 ? 'Hausaufgabe' : 'Hausaufgaben'}` },
  { k: 'karten', c: '#ee7a5e', n: (s) => (s.cards || 0) + (s.quiz || 0), je: 10, text: (n) => `${n} ${n === 1 ? 'Karte oder Frage' : 'Karten und Fragen'}` },
  { k: 'fokus', c: '#e5b04c', n: (s) => s.focusMin || 0, je: 15, text: (n) => `${fmtDuration(n)} Fokus` },
  { k: 'plan', c: '#3d9a63', n: (s) => s.plan || 0, je: 1, text: (n) => `${n} ${n === 1 ? 'Thema' : 'Themen'} gelernt` },
];
const woBuecher = (s = {}) => WO_ARTEN.flatMap((a) => Array(Math.ceil(a.n(s) / a.je)).fill(a.c));
let woTag = null; // angetippter Tag
function weekCard() {
  const mon = mondayOf(new Date()), heute = todayIso(), tage = Array.from({ length: 7 }, (_, i) => iso(addDays(mon, i))), summe = (von) => Array.from({ length: 7 }, (_, i) => woBuecher(state.stats[iso(addDays(von, i))]).length).reduce((a, b) => a + b, 0);
  const n = summe(mon), davor = summe(addDays(mon, -7)), MAX = 8, serie = streak();
  const wahl = tage.includes(woTag) ? woTag : null, liste = wahl ? [state.stats[wahl] || {}] : tage.map((d) => state.stats[d] || {});
  const zeilen = WO_ARTEN.map((a) => [a, liste.reduce((x, s) => x + a.n(s), 0)]).filter(([, x]) => x);
  const stapel = (d, i) => {
    const b = woBuecher(state.stats[d]), zeig = b.slice(0, MAX), zahl = (d.charCodeAt(9) * 7 + i * 5) % 11;
    return el('button', { type: 'button', class: `wo-tag ${d === heute ? 'heute' : ''} ${d === wahl ? 'an' : ''} ${d > heute ? 'spaeter' : ''}`, 'aria-pressed': String(d === wahl), 'aria-label': `${DAY_NAMES[i]}: ${b.length} ${b.length === 1 ? 'Buch' : 'Bücher'}`, onclick: () => { woTag = wahl === d ? null : d; $('#today-week').replaceChildren(weekCard()); $('#today-week').classList.add('ruhig'); } },
      el('span', { class: 'wo-stapel' },
        d === heute && nicoBild(b.length >= 3 ? 'jubelt' : b.length ? 'daumen' : 'hallo'), b.length > MAX && el('small', {}, `+${b.length - MAX}`),
        zeig.map((c, j) => { const r = (zahl + j * 7) % 5; return el('i', { style: `--c:${c};--w:${84 + r * 4}%;--x:${((zahl + j * 3) % 5 - 2) * 1.4}px;--d:${i * 40 + j * 55}ms` }); }).reverse()),
      el('span', { class: 'wo-name' }, DAY_NAMES[i].slice(0, 2)));
  };
  const vergleich = n > davor && davor ? `${n - davor} mehr als letzte Woche` : davor && n < davor ? `Letzte Woche waren es ${davor}` : serie > 1 ? `${serie} Tage in Folge gelernt` : '';
  return el('section', { class: 'card wo' },
    el('div', { class: 'wo-kopf' }, el('h2', {}, 'Deine Woche'), el('p', {}, el('b', {}, n), n === 1 ? ' Buch gestapelt' : ' Bücher gestapelt'), vergleich && el('span', {}, vergleich)),
    el('div', { class: 'wo-regal', style: `--h:${Math.max(112, ...tage.map((d) => Math.min(MAX, woBuecher(state.stats[d]).length) * 13 + (d === heute ? 72 : 22)))}px` }, tage.map(stapel)),
    zeilen.length ? el('div', { class: 'wo-legende' }, wahl && el('b', {}, DAY_NAMES[tage.indexOf(wahl)]), zeilen.map(([a, x]) => el('span', {}, el('i', { style: `background:${a.c}` }), a.text(x))))
      : el('p', { class: 'wo-info' }, wahl ? `Am ${DAY_NAMES[tage.indexOf(wahl)]} liegt noch kein Buch.` : 'Hak eine Hausaufgabe ab, lerne 10 Karten oder 15 Minuten im Fokus. Jedes Mal kommt ein Buch auf den Stapel.'));
}
