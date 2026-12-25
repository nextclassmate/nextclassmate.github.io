/* NextClassmate – die vier großen Kacheln auf „Tools“: gezeichnet statt Foto, jede zeigt kurz, was das Werkzeug tut.
   Die Bewegung läuft einmal beim Öffnen und noch einmal, wenn die Maus darüberfährt (Regeln in system.css, .to-karte.los). */
'use strict';

const toZahl = (n) => n.toFixed(1).replace(/\.0$/, '');

/* ---------- Rechner: der Graph entsteht, dann erscheinen die Nullstellen ---------- */
function toRechner() {
  const E = 26, X = (x) => 68 + x * E, Y = (y) => 92 - y * E, netz = [];
  for (let x = X(-2); x < 240; x += E) netz.push(`M${toZahl(x)} 0V180`);
  for (let y = Y(3); y < 180; y += E) netz.push(`M0 ${toZahl(y)}H240`);
  // y = x² − 4x + 3 ist genau ein quadratischer Bogen
  const x0 = -0.2, f = (x) => x * x - 4 * x + 3, mitte = f(x0) + (2 * x0 - 4) * (2 - x0);
  return `<path class="netz" d="${netz.join('')}"/><path class="achse" d="M0 ${Y(0)}H240M${X(0)} 0V180"/>
    <path class="kurve zug" pathLength="1" d="M${X(x0)} ${toZahl(Y(f(x0)))}Q${X(2)} ${toZahl(Y(mitte))} ${toZahl(X(4 - x0))} ${toZahl(Y(f(x0)))}"/>
    <circle class="punkt" style="--n:0" cx="${X(1)}" cy="${Y(0)}" r="7"/><circle class="punkt" style="--n:1" cx="${X(3)}" cy="${Y(0)}" r="7"/>
    <text x="120" y="163">x² − 4x + 3 = 0</text>`;
}

/* ---------- Meine Schrift: „Hallo“ wird Strich für Strich geschrieben ---------- */
const TO_STRICHE = [
  ['M43 50C42 72 40 94 37 116', 0, 0.16], ['M77 47C74 70 72 93 72 115', 0.2, 0.16], ['M35 86C48 81 63 79 79 80', 0.4, 0.12],
  ['M116 87C106 77 89 85 88 101C87 117 103 119 112 102C114 97 116 91 117 86C113 102 113 115 122 115C135 113 147 78 146 58C145 43 135 47 133 69C131 95 132 115 141 115C154 113 166 78 165 58C164 43 154 47 152 69C150 95 151 115 160 115C168 114 174 106 179 95C184 84 196 81 202 90C208 101 200 116 189 116C178 115 175 101 182 91C188 85 199 95 213 88', 0.56, 0.85],
];
const toSchrift = () => `<path class="linien" d="M0 34H240M0 75H240M0 116H240M0 157H240"/>${TO_STRICHE.map(([d, ab, lang]) => `<path class="tinte zug" pathLength="1" style="--ab:${ab}s;--lang:${lang}s" d="${d}"/>`).join('')}`;

/* ---------- Fokus-Timer: der Ring läuft voll ---------- */
const toFokus = (min) => `<circle class="bahn" cx="120" cy="90" r="66"/><circle class="lauf zug" pathLength="1" cx="120" cy="90" r="66" transform="rotate(-90 120 90)"/><text class="zeit" x="120" y="102">${min}:00</text>`;

/* ---------- Spiele: Vier gewinnt, der letzte Stein macht die Reihe voll ---------- */
// Spalte, Zeile (0 ist oben), Farbe: in der Reihenfolge, in der sie fallen
const TO_STEINE = [[0, 3, 'w'], [1, 3, 'g'], [2, 3, 'w'], [2, 2, 'g'], [3, 3, 'w'], [4, 3, 'g'], [4, 2, 'w'], [3, 2, 'g'], [4, 1, 'w'], [3, 1, 'g'], [5, 3, 'w'], [4, 0, 'g']];
function toSpiele() {
  const Z = 35, x = (s) => 32.5 + s * Z, y = (z) => 37.5 + z * Z, loecher = [];
  for (let z = 0; z < 4; z++) for (let s = 0; s < 6; s++) loecher.push(`M${x(s) - 13} ${y(z)}a13 13 0 1 0 26 0a13 13 0 1 0 -26 0`);
  return `${TO_STEINE.map(([s, z, f], n) => `<circle class="stein ${f}" style="--n:${n};--hoch:${-(y(z) + 20)}px" cx="${x(s)}" cy="${y(z)}" r="14"/>`).join('')}
    <path class="brett" fill-rule="evenodd" d="M24 12H216A12 12 0 0 1 228 24V156A12 12 0 0 1 216 168H24A12 12 0 0 1 12 156V24A12 12 0 0 1 24 12Z${loecher.join('')}"/>
    <path class="reihe zug" pathLength="1" d="M${x(1)} ${y(3)}L${x(4)} ${y(0)}"/>`;
}

/* ---------- Kachel ---------- */
let toNeu = true; // beim nächsten Zeichnen bewegen sich die Kacheln, beim Neuzeichnen derselben Seite nicht
function toKachel(art, titel, text, zeichnung, auf) {
  const bild = el('span', { class: 'to-bild', 'aria-hidden': 'true' });
  bild.innerHTML = `<svg viewBox="0 0 240 180">${zeichnung}</svg>`;
  let zuletzt = Date.now();
  const nochmal = () => { if (Date.now() - zuletzt < 2200) return; zuletzt = Date.now(); k.classList.remove('los'); void k.offsetWidth; k.classList.add('los'); };
  const k = el('button', { type: 'button', class: `to-karte ${art} ${toNeu ? 'los' : ''}`, onclick: auf, onpointerenter: (e) => { if (e.pointerType === 'mouse') nochmal(); } }, bild, el('b', {}, titel), el('small', {}, text));
  return k;
}
