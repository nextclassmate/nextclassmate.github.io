/* NextClassmate – was an einem Tag geschafft wurde, für die Lern-Rekorde. */
'use strict';
// je: wie viel davon so viel zählt wie eine erledigte Hausaufgabe
const WO_ARTEN = [
  { n: (s) => s.hw || 0, je: 1, name: 'Hausaufgaben' },
  { n: (s) => (s.cards || 0) + (s.quiz || 0), je: 10, name: 'Karten und Fragen' },
  { n: (s) => s.focusMin || 0, je: 15, name: 'Fokus', text: (n) => (n ? fmtDuration(n) : '0 Min.') },
  { n: (s) => s.plan || 0, je: 1, name: 'Lernplan' },
];
const woMenge = (s = {}) => WO_ARTEN.reduce((x, a) => x + a.n(s) / a.je, 0);
