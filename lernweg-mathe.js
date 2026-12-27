/* NextClassmate – Lernwege Mathe: Bruchrechnung, Prozent und Zinsen, Gleichungen. Aufbau siehe lernweg.js und lernweg-spiele.js.
   Alle Aufgaben sind selbst geschrieben oder werden gerechnet. lwPruefe() in werkzeuge/lernweg-pruefen.cjs rechnet sie nach. */
'use strict';

/* ---------- Zeichenhilfen für die bewegten Erklärungen (640 × 340) ---------- */
const lsvT = (x, y, t, cls = '', n = null) => `<text x="${x}" y="${y}" class="${cls} ${n == null ? '' : 'rein'}" ${n == null ? '' : `style="--n:${n}"`}>${t}</text>`;
const lsvB = (x, y, z, n, cls = '', a = null) => `<g class="${a == null ? '' : 'rein'}" ${a == null ? '' : `style="--n:${a}"`}><text class="g ${cls}" x="${x}" y="${y}">${z}</text><path class="l" d="M${x - 26} ${y + 14}H${x + 26}"/><text class="g ${cls}" x="${x}" y="${y + 52}">${n}</text></g>`;
const lsvBalken = (x, y, w, h, n, k, cls = 'fg', a = 0) => Array.from({ length: n }, (_, i) => `<rect class="${i < k ? `${cls} rein` : 'fx'}" style="--n:${a + i * 0.25}" x="${x + i * w / n + 2}" y="${y}" width="${w / n - 4}" height="${h}" rx="6"/>`).join('');

/* ---------- Bruchrechnung ---------- */
const LWM_BECHER = [
  [[3, 4], [[1, 2], [1, 4], [1, 3]], '{1|2} = {2|4}, und {2|4} + {1|4} = {3|4}.'], [[5, 6], [[1, 2], [1, 3], [1, 4]], '{1|2} + {1|3} = {3|6} + {2|6} = {5|6}.'], [[7, 12], [[1, 3], [1, 4], [1, 2]], '{1|3} + {1|4} = {4|12} + {3|12} = {7|12}.'],
  [[2, 3], [[1, 2], [1, 6], [1, 4]], '{1|2} + {1|6} = {3|6} + {1|6} = {4|6} = {2|3}.'], [[5, 8], [[1, 2], [1, 8], [1, 3]], '{1|2} + {1|8} = {4|8} + {1|8} = {5|8}.'], [[7, 10], [[1, 2], [1, 5], [1, 4]], '{1|2} + {1|5} = {5|10} + {2|10} = {7|10}.'],
  [[9, 10], [[1, 2], [1, 5], [1, 3]], '{1|2} + {1|5} + {1|5} = {5|10} + {4|10} = {9|10}.'], [[5, 12], [[1, 4], [1, 6], [1, 2]], '{1|4} + {1|6} = {3|12} + {2|12} = {5|12}.'], [[11, 12], [[1, 2], [1, 4], [1, 6]], '{1|2} + {1|4} + {1|6} = {6|12} + {3|12} + {2|12} = {11|12}.'],
  [[8, 15], [[1, 3], [1, 5], [1, 2]], '{1|3} + {1|5} = {5|15} + {3|15} = {8|15}.'], [[11, 15], [[1, 3], [1, 5], [1, 2]], '{1|3} + {1|5} + {1|5} = {5|15} + {6|15} = {11|15}.'], [[7, 8], [[1, 2], [1, 4], [1, 8]], '{1|2} + {1|4} + {1|8} = {4|8} + {2|8} + {1|8} = {7|8}.'],
];
const LWM_RASTER = [[2, 3, 12, 6], [3, 4, 12, 6], [3, 4, 20, 5], [2, 5, 20, 5], [5, 6, 18, 6], [3, 8, 24, 6], [5, 8, 16, 4], [2, 3, 24, 6], [1, 4, 24, 6], [3, 5, 15, 5], [1, 6, 24, 6], [4, 9, 18, 6]];
const LWM_REGELN = [
  ['{3|4} + {1|6}', 0], ['{5|8} − {1|3}', 0], ['{2|3} + {1|2}', 0], ['{7|10} − {2|5}', 0], ['{1|4} + {2|9}', 0], ['{3|4} · {2|5}', 1], ['{1|6} · {3|7}', 1], ['{5|9} · {3|10}', 1], ['{2|3} von {1|4}', 1, 'Das Wort „von“ heißt hier malnehmen: {2|3} · {1|4}.'], ['{3|4} : {1|2}', 2], ['{5|6} : {2|3}', 2], ['{2|7} : {3|5}', 2], ['{4|5} : 2', 2, 'Schreib 2 als {2|1} und dreh es um: {4|5} · {1|2}.'],
];
const LWM_REGEL_INFO = ['Bei plus und minus brauchen beide Brüche denselben Nenner.', 'Beim Malnehmen gilt: Zähler mal Zähler, Nenner mal Nenner.', 'Geteilt durch einen Bruch heißt: mal den Kehrwert.'];
const LWM_BRUCHFEHLER = [
  [['{1|2} + {1|3}', '= {1 + 1|2 + 3}', '= {2|5}'], 1, ['{3|6} + {2|6}', '{1 · 1|2 · 3}', '{2|6} + {3|6} − {1|6}'], 'Nenner werden nie addiert. Erst erweitern: {3|6} + {2|6} = {5|6}.'],
  [['{3|4} : {2|5}', '= {4|3} · {2|5}', '= {8|15}'], 1, ['{3|4} · {5|2}', '{4|3} · {5|2}', '{3|4} · {2|5}'], 'Umgedreht wird nur der zweite Bruch: {3|4} · {5|2} = {15|8}.'],
  [['{2|3} + {1|4}', '= {8|12} + {1|12}', '= {9|12}'], 1, ['{8|12} + {3|12}', '{2|12} + {1|12}', '{8|12} + {4|12}'], 'Wer den Nenner mal 3 nimmt, nimmt auch den Zähler mal 3: {1|4} = {3|12}. Ergebnis: {11|12}.'],
  [['{12|18}', '= {12 : 6|18 : 6}', '= {2|6}'], 2, ['{2|3}', '{6|3}', '{3|2}'], '18 : 6 = 3, also ist der gekürzte Bruch {2|3}.'],
  [['{5|6} · {3|10}', '= {5 · 3|6 · 10}', '= {15|60}', '= {1|5}'], 3, ['{1|4}', '{5|6}', '{3|4}'], '15 : 15 = 1 und 60 : 15 = 4, also {1|4}.'],
  [['2 {1|3}', '= {2 + 1|3}', '= {3|3}'], 1, ['{2 · 3 + 1|3}', '{2 · 1|3}', '{2 + 3|3}'], 'Zwei Ganze sind {6|3}, dazu {1|3} macht {7|3}.'],
  [['{7|8} − {1|4}', '= {7|8} − {2|8}', '= {5|0}'], 2, ['{5|8}', '{5|4}', '{9|8}'], 'Der gemeinsame Nenner bleibt stehen, hier 8.'],
  [['{3|5} · 4', '= {3 · 4|5 · 4}', '= {12|20}'], 1, ['{3 · 4|5}', '{3|5 · 4}', '{3 + 4|5}'], '4 ist {4|1}. Nur der Zähler wird mal 4 genommen: {12|5}.'],
];
const lwmBruchAlltag = () => {
  const a = { titel: 'Pizzaabend', text: 'Drei Freunde bestellen zwei gleich große Pizzen. Jede ist in 8 Stücke geschnitten.', daten: [['Ali isst', '5 Stücke'], ['Mira isst', '{1|2} Pizza'], ['Ben isst', '3 Stücke']] };
  const b = { titel: 'Pfannkuchen für alle', text: 'Das Rezept reicht für 4 Personen. Ihr seid aber 6.', daten: [['Milch', '{1|2} Liter'], ['Mehl', '250 g'], ['Eier', '2']] };
  const c = { titel: 'Akku fast leer', text: 'Um 14 Uhr ist der Akku noch zu {3|4} voll. Beim Filmschauen verbraucht das Handy {1|8} der ganzen Ladung pro Stunde.' };
  const d = { titel: 'Taschengeld', text: 'Lina bekommt 30 € im Monat. {2|5} gibt sie für Essen unterwegs aus, {1|3} spart sie.' };
  return [
    { art: 'wahl', fall: a, frage: 'Welchen Anteil einer Pizza hat Ali gegessen?', ans: '{5|8}', opts: ['{5|8}', '{5|16}', '{3|8}', '{8|5}'], info: 'Eine Pizza hat 8 Stücke, 5 davon sind {5|8}.' },
    { art: 'tippen', fall: a, frage: 'Wie viele Stücke hat Mira gegessen?', num: true, ans: '4', unit: 'Stücke', info: '{1|2} von 8 Stücken sind 4.' },
    { art: 'wahl', fall: a, frage: 'Wie viel Pizza bleibt übrig?', ans: '{1|2} Pizza', opts: ['{1|2} Pizza', '{1|4} Pizza', '{5|8} Pizza', '1 Pizza'], info: 'Gegessen sind 5 + 4 + 3 = 12 von 16 Stücken. Es bleiben 4 Stücke, das ist {4|8} = {1|2} Pizza.' },
    { art: 'wahl', fall: b, frage: 'Womit musst du alle Zutaten malnehmen?', ans: 'mit {3|2}', opts: ['mit {3|2}', 'mit {2|3}', 'mit 2', 'mit {1|2}'], info: '6 Personen statt 4: {6|4} = {3|2}.' },
    { art: 'wahl', fall: b, frage: 'Wie viel Milch braucht ihr für 6 Personen?', ans: '{3|4} Liter', opts: ['{3|4} Liter', '1 Liter', '{2|3} Liter', '{5|8} Liter'], info: '{1|2} · {3|2} = {3|4}.' },
    { art: 'tippen', fall: b, frage: 'Wie viel Mehl braucht ihr für 6 Personen?', num: true, ans: '375', unit: 'g', info: '250 · {3|2} = 375. Das sind 250 g und noch einmal die Hälfte.' },
    { art: 'wahl', fall: c, frage: 'Wie voll ist der Akku nach 2 Stunden?', ans: '{1|2}', opts: ['{1|2}', '{5|8}', '{1|4}', '{3|8}'], info: '{3|4} − {2|8} = {6|8} − {2|8} = {4|8} = {1|2}.' },
    { art: 'tippen', fall: c, frage: 'Nach wie vielen Stunden Film ist der Akku ganz leer?', num: true, ans: '6', unit: 'Stunden', info: '{3|4} : {1|8} = {3|4} · 8 = 6.' },
    { art: 'tippen', fall: d, frage: 'Wie viel Geld spart Lina im Monat?', num: true, ans: '10', unit: '€', info: '{1|3} von 30 € sind 10 €.' },
    { art: 'wahl', fall: d, frage: 'Welcher Anteil bleibt übrig?', ans: '{4|15}', opts: ['{4|15}', '{3|8}', '{11|15}', '{1|5}'], info: '{2|5} + {1|3} = {6|15} + {5|15} = {11|15}. Bis zum Ganzen fehlen {4|15}, also 8 €.' },
  ];
};
lwWeg({
  id: 'bruch', fach: 'mathe', titel: 'Bruchrechnung', kurz: 'Brüche sehen, erweitern und sicher damit rechnen. Danach verwechselst du plus und mal nie wieder.', zettel: ['mathe/bruchrechnung'], grund: 'b',
  bild: '<g style="stroke:none"><path class="fw" d="M120 28A62 62 0 1 1 58 90H120Z"/><path class="fg" d="M108 78V16A62 62 0 0 0 46 78Z"/></g><path style="stroke:#07080c;stroke-width:5" d="M120 90V152M120 90H182"/>',
  stationen: [
    { id: 'film', name: 'So funktionieren Brüche', sub: 'Bewegte Erklärung, 1 Minute', start: 'Ich zeige dir kurz, warum man Brüche nicht einfach zusammenzählen darf.', film: [
      [`${lsvBalken(70, 60, 500, 70, 4, 3)}${lsvB(320, 210, 3, 4, '', 5)}`, 'Der *Nenner* unten sagt, in wie viele gleiche Teile das Ganze zerlegt ist. Der *Zähler* oben sagt, wie viele Teile du davon hast.'],
      [`${lsvBalken(70, 50, 500, 56, 2, 1, 'fg', 0)}${lsvBalken(70, 122, 500, 56, 4, 2, 'fg', 2)}${lsvBalken(70, 194, 500, 56, 8, 4, 'fg', 4)}${lsvT(320, 305, '½ = 2/4 = 4/8', 'g', 9)}`, 'Diese drei Brüche sind gleich groß. Nimmst du Zähler und Nenner mal dieselbe Zahl, heißt das *Erweitern*. Rückwärts heißt es *Kürzen*.'],
      [`${lsvBalken(70, 46, 500, 60, 2, 1, 'fg', 0)}${lsvBalken(70, 126, 500, 60, 3, 1, 'fw', 2)}${lsvB(250, 236, 1, 2, '', 4)}${lsvT(320, 262, '+', 'g', 5)}${lsvB(390, 236, 1, 3, '', 5)}`, 'Ein Halbes und ein Drittel: Die Teile sind verschieden groß. Darum kannst du sie *nicht einfach zählen*.'],
      [`${lsvBalken(70, 46, 500, 60, 6, 3, 'fg', 0)}<g transform="translate(0 80)">${lsvBalken(70, 46, 500, 60, 6, 2, 'fw', 2)}</g>${lsvB(200, 236, 3, 6, '', 4)}${lsvT(262, 262, '+', 'g', 4)}${lsvB(324, 236, 2, 6, '', 5)}${lsvT(386, 262, '=', 'g', 6)}${lsvB(448, 236, 5, 6, '', 7)}`, 'In Sechstel zerlegt passen sie zusammen: 3 Sechstel und 2 Sechstel sind *5 Sechstel*. Die 6 ist der gemeinsame Nenner.'],
      [`${lsvB(130, 120, 2, 3, '', 0)}${lsvT(200, 146, '·', 'g', 1)}${lsvB(270, 120, 4, 5, '', 1)}${lsvT(340, 146, '=', 'g', 2)}${lsvB(450, 120, '2 · 4', '3 · 5', '', 3)}${lsvT(320, 270, 'Oben mal oben, unten mal unten', '', 5)}`, 'Beim *Malnehmen* ist es leichter: Zähler mal Zähler, Nenner mal Nenner. Einen gemeinsamen Nenner brauchst du dafür nicht.'],
      [`${lsvB(130, 120, 2, 3, '', 0)}${lsvT(200, 146, ':', 'g', 1)}${lsvB(270, 120, 4, 5, '', 1)}${lsvT(340, 146, '=', 'g', 2)}${lsvB(410, 120, 2, 3, '', 3)}${lsvT(480, 146, '·', 'g', 4)}<g class="fg">${lsvB(550, 120, 5, 4, '', 4)}</g>${lsvT(320, 270, 'Der zweite Bruch wird umgedreht', '', 5)}`, 'Beim *Teilen* drehst du den zweiten Bruch um und nimmst dann mal. Der umgedrehte Bruch heißt *Kehrwert*.']] },
    { id: 'raster', name: 'Farbfelder', sub: 'Färbe genau den richtigen Anteil', start: 'Färbe den Anteil, der dasteht. Tipp: Teile zuerst durch den Nenner, dann nimm mal den Zähler.', fragen: () => lwNimm(LWM_RASTER, 7).map(([z, n, f, s]) => ({ art: 'raster', frage: `Färbe {${z}|${n}} von ${f} Feldern.`, felder: f, spalten: s, ans: z * f / n, info: `${f} : ${n} = ${f / n}, und ${f / n} · ${z} = ${z * f / n}.` })) },
    { id: 'becher', name: 'Saftbar', sub: 'Mische genau bis zum Strich', start: 'Du mixt Saft. Triff den Strich genau. Jede Kelle darfst du auch mehrmals nehmen.', fragen: () => lwNimm(LWM_BECHER, 7).map(([ziel, kellen, info]) => ({ art: 'becher', ziel, kellen, info })) },
    { id: 'regeln', name: 'Welche Regel?', sub: 'Karten in den richtigen Korb', start: 'Du musst noch nichts ausrechnen. Entscheide nur, was du zuerst tun würdest.', fragen: () => lwNimm(LWM_REGELN, 9).map(([text, ans, info]) => ({ art: 'korb', frage: 'Was tust du zuerst?', text, koerbe: [['Gleicher Nenner', 'erweitern'], ['Direkt mal', 'oben mal oben'], ['Kehrwert', 'umdrehen, dann mal']], ans, info: info || LWM_REGEL_INFO[ans] })) },
    { id: 'fehler', name: 'Fehlerjagd', sub: 'Finde den Fehler in der Rechnung', start: 'In jeder Rechnung steckt genau ein Fehler. Tippe die Zeile an, in der er passiert, und verbessere sie.', fragen: () => lwNimm(LWM_BRUCHFEHLER, 6).map(([teile, ans, fix, info]) => ({ art: 'finden', zeilen: true, frage: 'In welcher Zeile passiert der Fehler?', teile, ans, fix, fixFrage: 'Gefunden! Was gehört dorthin?', info })) },
    { id: 'alltag', name: 'Brüche im Alltag', sub: 'Pizza, Akku und Taschengeld', start: 'Jetzt wird es echt: kleine Fälle, bei denen dir Brüche helfen.', fragen: lwmBruchAlltag },
  ],
});

/* ---------- Prozent und Zinsen ---------- */
const lwmEuro = (x) => (Math.round(x * 100) / 100).toLocaleString('de-DE', { minimumFractionDigits: Number.isInteger(Math.round(x * 100) / 100) ? 0 : 2 });
const LWM_PROZENT_KORB = [
  ['Von 25 Schülern kommen 40 % mit dem Rad. Wie viele sind das?', 0], ['Eine Jacke für 80 € ist um 15 % billiger. Wie viel Euro sparst du?', 0], ['3 % Zinsen auf 200 €. Wie viel Geld gibt es dazu?', 0], ['Ein Akku mit 5000 mAh ist zu 60 % voll. Wie viel mAh sind drin?', 0],
  ['6 von 24 Aufgaben sind falsch. Wie viel Prozent sind das?', 1], ['Ein Spiel kostet statt 50 € nur 35 €. Um wie viel Prozent ist es billiger?', 1], ['Von 90 Minuten sind 45 gespielt. Wie viel Prozent sind das?', 1], ['12 von 30 Kindern haben ein Haustier. Welcher Anteil ist das in Prozent?', 1],
  ['20 % sind 14 €. Wie viel ist das Ganze?', 2], ['Du hast 60 % geladen, das sind 36 GB. Wie groß ist die Datei?', 2], ['9 Kinder fehlen, das sind 30 % der Klasse. Wie viele sind in der Klasse?', 2], ['Nach 25 % der Strecke bist du 3 km gelaufen. Wie lang ist sie?', 2],
];
const LWM_PROZENT_INFO = ['Das Ganze und die Prozentzahl sind bekannt, gesucht ist der Teil.', 'Teil und Ganzes sind bekannt, gesucht ist die Prozentzahl: Teil durch Ganzes.', 'Teil und Prozentzahl sind bekannt, gesucht sind die 100 %.'];
const LWM_PROZENT_FEHLER = [
  [['15 % von 80 €', '= 80 · 15', '= 1200 €'], 1, ['80 · 0,15', '80 : 15', '80 · 1,5'], '15 % sind {15|100} = 0,15. Richtig sind 12 €.'],
  [['5 % von 60 €', '= 60 · 0,5', '= 30 €'], 1, ['60 · 0,05', '60 · 5', '60 : 5'], '5 % sind 0,05. 0,5 wären 50 %. Richtig sind 3 €.'],
  [['Preis 40 €, 25 % Rabatt', '40 · 0,25 = 10', 'Neuer Preis: 10 €'], 2, ['40 − 10 = 30 €', '40 + 10 = 50 €', '40 : 10 = 4 €'], '10 € ist nur der Rabatt. Du ziehst ihn vom alten Preis ab.'],
  [['8 von 32 in Prozent', '= 32 : 8', '= 4 %'], 1, ['8 : 32 = 0,25', '8 · 32 = 256', '32 − 8 = 24'], 'Immer Teil durch Ganzes: 8 : 32 = 0,25, das sind 25 %.'],
  [['Erst 10 % teurer, dann 10 % billiger', '100 € → 110 €', '110 € → 100 €'], 2, ['110 € → 99 €', '110 € → 101 €', '110 € → 90 €'], 'Die zweiten 10 % rechnest du von 110 €, das sind 11 €. Es bleiben 99 €.'],
  [['30 % sind 12 €', '1 % sind 12 · 30 = 360 €', '100 % sind 36 000 €'], 1, ['1 % sind 12 : 30 = 0,40 €', '1 % sind 30 : 12 = 2,50 €', '1 % sind 12 : 100 = 0,12 €'], 'Um von 30 % auf 1 % zu kommen, teilst du durch 30. 100 % sind dann 40 €.'],
];
const lwmProzentAlltag = () => {
  const a = { titel: 'Zwei Handyverträge', text: 'Beide Verträge laufen 24 Monate und haben gleich viel Datenvolumen.', daten: [['Vertrag A', '10 € im Monat'], ['Vertrag B', '12 € im Monat, 25 % Rabatt auf jeden Monat']] };
  const b = { titel: 'Schuhe im Schlussverkauf', text: 'Die Schuhe kosteten 90 €. Am Regal steht „20 % günstiger“, an der Kasse gehen vom neuen Preis noch einmal 10 % ab.' };
  const c = { titel: 'Freiwürfe', text: 'Beim Training trifft Jana 18 von 24 Würfen. Tom trifft 14 von 20.' };
  const d = { titel: 'Sparbuch', text: 'Du legst 400 € für ein Jahr an und bekommst 3 % Zinsen im Jahr.' };
  return [
    { art: 'tippen', fall: a, frage: 'Was kostet Vertrag B im Monat wirklich?', num: true, ans: '9', unit: '€', info: '25 % von 12 € sind 3 €, und 12 − 3 = 9.' },
    { art: 'tippen', fall: a, frage: 'Wie viel sparst du mit B in 24 Monaten gegenüber A?', num: true, ans: '24', unit: '€', info: '1 € im Monat, mal 24 Monate.' },
    { art: 'tippen', fall: b, frage: 'Was kosten die Schuhe nach den ersten 20 %?', num: true, ans: '72', unit: '€', info: '20 % von 90 € sind 18 €. 90 − 18 = 72.' },
    { art: 'tippen', fall: b, frage: 'Was bezahlst du am Ende?', num: true, ans: '64,80', unit: '€', info: '10 % von 72 € sind 7,20 €. 72 − 7,20 = 64,80.' },
    { art: 'wahl', fall: b, frage: 'Wie viel Prozent sparst du insgesamt?', ans: '28 %', opts: ['28 %', '30 %', '32 %', '18 %'], info: 'Du sparst 25,20 € von 90 €, das sind 28 %. Rabatte nacheinander darf man nicht einfach addieren.' },
    { art: 'tippen', fall: c, frage: 'Wie viel Prozent trifft Jana?', num: true, ans: '75', unit: '%', info: '18 : 24 = 0,75.' },
    { art: 'wahl', fall: c, frage: 'Wer trifft besser?', ans: 'Jana', opts: ['Jana', 'Tom', 'beide gleich gut'], info: 'Tom kommt auf 14 : 20 = 0,70, also 70 %. Jana hat 75 %.' },
    { art: 'tippen', fall: d, frage: 'Wie viel Zinsen bekommst du nach einem Jahr?', num: true, ans: '12', unit: '€', info: '3 % von 400 € sind 400 · 0,03 = 12 €.' },
    { art: 'tippen', fall: d, frage: 'Wie viel Zinsen gäbe es nach einem halben Jahr?', num: true, ans: '6', unit: '€', info: 'Halbe Zeit, halbe Zinsen: 12 € : 2.' },
  ];
};
const lwmKopf = () => {
  const p = fq.pick([[10, 10], [50, 2], [25, 4], [20, 5], [5, 20], [75, 0], [1, 100]]), g = p[0] === 1 ? fq.pick([200, 300, 500, 700, 900]) : p[0] === 5 ? fq.pick([40, 60, 80, 120, 200]) : fq.pick([20, 40, 60, 80, 120, 160, 200, 240]);
  const tipp = { 10: 'Komma eine Stelle nach links', 50: 'Hälfte', 25: 'Hälfte von der Hälfte', 20: 'durch 5 teilen', 5: 'erst 10 %, dann die Hälfte', 75: 'Hälfte plus Viertel', 1: 'Komma zwei Stellen nach links' }[p[0]];
  return { art: 'tippen', frage: `${p[0]} % von ${g}`, num: true, ans: String(p[0] * g / 100).replace('.', ','), info: `${p[0]} %: ${tipp}. Das macht ${lwmEuro(p[0] * g / 100)}.` };
};
const lwmViele = (n, f) => { const l = [], da = new Set(); for (let i = 0; i < 200 && l.length < n; i++) { const q = f(), k = `${q.frage}|${q.text || ''}|${q.a}|${q.b}|${q.c}|${q.d}`; if (!da.has(k)) { da.add(k); l.push(q); } } return l; };
const LWM_HUNDERT = [['35 %', 35], ['{1|4}', 25], ['0,6', 60], ['{3|10}', 30], ['{1|5}', 20], ['0,45', 45], ['{3|4}', 75], ['8 %', 8], ['{2|5}', 40], ['0,05', 5]];
lwWeg({
  id: 'prozent', fach: 'mathe', titel: 'Prozent und Zinsen', kurz: 'Rabatte, Akkus und Zinsen: Du erkennst sofort, was gegeben ist und was du ausrechnen musst.', zettel: ['mathe/prozentrechnung', 'mathe/dreisatz'],
  bild: '<path style="stroke:var(--linie, var(--hell));stroke-width:20;fill:none;stroke-linecap:round" d="M160 36L80 144"/><g style="stroke:none"><path class="fg" fill-rule="evenodd" d="M76 24A30 30 0 1 1 75.900 24ZM76 41A13 13 0 1 0 76.100 41Z"/><path class="fw" fill-rule="evenodd" d="M164 96A30 30 0 1 1 163.900 96ZM164 113A13 13 0 1 0 164.100 113Z"/></g>',
  stationen: [
    { id: 'film', name: 'Prozent heißt von hundert', sub: 'Bewegte Erklärung, 1 Minute', start: 'Prozent klingt schwer, ist aber nur ein Bruch mit dem Nenner 100. Schau es dir an.', film: [
      [`<g>${Array.from({ length: 100 }, (_, i) => `<rect class="${i < 25 ? 'fg rein' : 'fx'}" style="--n:${i * 0.06}" x="${200 + (i % 10) * 24}" y="${40 + Math.floor(i / 10) * 24}" width="20" height="20" rx="4"/>`).join('')}</g>${lsvT(320, 322, '25 von 100 = 25 %', '', 4)}`, '*Prozent* heißt „von hundert“. 25 von 100 Feldern sind 25 Prozent, also {25|100} oder 0,25.'],
      [`${lsvBalken(70, 70, 500, 70, 4, 1, 'fg', 0)}${lsvT(132, 180, '25 %', '', 1)}${lsvT(320, 48, '100 % = 80 €', '', 0)}${lsvT(132, 260, '20 €', 'g', 3)}<path class="l lg zug" style="--n:2" pathLength="1" d="M132 192V222"/>`, 'Das Ganze heißt *Grundwert*, hier 80 Euro. Der Teil heißt *Prozentwert*, hier 20 Euro. Die 25 Prozent sind der *Prozentsatz*.'],
      [`${lsvT(150, 90, '100 %', 'g', 0)}${lsvT(490, 90, '80 €', 'g', 0)}${lsvT(150, 180, '1 %', 'g', 2)}${lsvT(490, 180, '0,80 €', 'g', 2)}${lsvT(150, 270, '15 %', 'g', 4)}${lsvT(490, 270, '12 €', 'g', 4)}<path class="l lg zug" style="--n:1" pathLength="1" d="M250 76C290 100 290 140 250 164"/><path class="l lg zug" style="--n:3" pathLength="1" d="M250 172C290 196 290 236 250 260"/>${lsvT(330, 128, ': 100', '', 1)}${lsvT(330, 222, '· 15', '', 3)}`, 'Der Trick, der immer klappt: erst auf *1 Prozent* rechnen, dann auf die Prozentzahl, die du brauchst.'],
      [`${lsvT(320, 100, '80 € · 0,15 = 12 €', 'g', 0)}${lsvT(320, 170, '15 % = 0,15', '', 2)}${lsvT(320, 250, '5 % = 0,05', '', 4)}${lsvT(320, 286, 'nicht 0,5', 'k', 5)}`, 'Schneller geht es mit der *Kommazahl*. Pass bei kleinen Prozenten auf: 5 Prozent sind 0,05.'],
      [`${lsvT(150, 120, '50 €', 'g', 0)}<path class="l lr zug" style="--n:1" pathLength="1" d="M96 108H204"/>${lsvT(320, 120, '− 20 %', '', 2)}${lsvT(490, 120, '40 €', 'g', 3)}${lsvT(320, 220, '50 € · 0,8 = 40 €', 'g', 5)}`, 'Bei *Rabatt* zahlst du den Rest. 20 Prozent weniger heißt: Du zahlst 80 Prozent, also mal 0,8.']] },
    { id: 'hundert', name: 'Hunderterfeld', sub: 'Prozent, Bruch und Kommazahl färben', start: 'Hier sind 100 Felder. Färbe genau so viele, wie dasteht. Mit dem Knopf darunter kommt eine ganze Reihe dazu.', fragen: () => lwNimm(LWM_HUNDERT, 6).map(([t, n]) => ({ art: 'raster', frage: `Färbe ${t} der Fläche.`, felder: 100, spalten: 10, ans: n, info: `${t} sind ${n} von 100, also ${n} %.` })) },
    { id: 'gesucht', name: 'Was ist gesucht?', sub: 'Karten in den richtigen Korb', start: 'Bei Textaufgaben ist das der wichtigste Schritt. Rechnen musst du hier noch nicht.', fragen: () => lwNimm(LWM_PROZENT_KORB, 9).map(([text, ans]) => ({ art: 'korb', frage: 'Was ist gesucht?', text, koerbe: [['Der Teil', 'Prozentwert'], ['Die Prozentzahl', 'Prozentsatz'], ['Das Ganze', 'Grundwert']], ans, info: LWM_PROZENT_INFO[ans] })) },
    { id: 'kopf', name: 'Blitz im Kopf', sub: 'Prozente ohne Taschenrechner', start: '10 % ist einfach das Komma verschieben. Damit kannst du dir fast alles andere bauen.', fragen: () => lwmViele(9, lwmKopf) },
    { id: 'fehler', name: 'Fehlerjagd', sub: 'Finde den Fehler in der Rechnung', start: 'Genau diese Fehler kosten in Tests am meisten Punkte. Finde sie.', fragen: () => LWM_PROZENT_FEHLER.map(([teile, ans, fix, info]) => ({ art: 'finden', zeilen: true, frage: 'In welcher Zeile passiert der Fehler?', teile, ans, fix, fixFrage: 'Gefunden! Was gehört dorthin?', info })) },
    { id: 'alltag', name: 'Rabatt oder Reinfall?', sub: 'Handyvertrag, Schuhe und Freiwürfe', start: 'Prozente begegnen dir ständig. Schau genau hin, ob sich ein Angebot lohnt.', fragen: lwmProzentAlltag },
  ],
});

/* ---------- Gleichungen ---------- */
// ax + b = cx + d mit ganzer Lösung
function lwmGleichung(schwer) {
  for (;;) {
    const x = schwer ? lwZ(-5, 9) : lwZ(1, 9), a = lwZ(2, schwer ? 8 : 6), c = schwer ? lwZ(1, 6) : 0, b = lwZ(schwer ? -12 : 1, 12), d = (a - c) * x + b;
    if (a === c || a - c < 0 || !b || !x || !d || Math.abs(d) > 60) continue; return { art: 'waage', frage: 'Löse die Gleichung.', a, b, c, d, info: `Probe: ${a} · ${x < 0 ? `(−${-x})` : x} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${String(a * x + b).replace('-', '−')}${c ? ` und ${c} · ${x < 0 ? `(−${-x})` : x} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${String(c * x + d).replace('-', '−')}` : ''}. Stimmt.` };
  }
}
const LWM_ERST = [
  ['3x + 7 = 22', 0, 'Erst muss die 7 weg, also − 7 auf beiden Seiten.'], ['5x − 4 = 31', 0, 'Mit + 4 verschwindet die −4.'], ['9 + 2x = 15', 0, 'Mit − 9 bleibt 2x = 6.'], ['7x = 42', 1, 'x hat schon keinen Partner mehr. Teile durch 7.'], ['−3x = 12', 1, 'Teile durch −3. Achte auf das Vorzeichen: x = −4.'], ['8x = 4', 1, 'Teile durch 8. Das Ergebnis darf ein Bruch sein: x = {1|2}.'],
  ['4(x + 2) = 20', 2, 'Löse die Klammer auf: 4x + 8 = 20.'], ['2(3x − 1) = 16', 2, 'Aus der Klammer wird 6x − 2 = 16.'], ['5 − (x + 3) = 0', 2, 'Beim Minus vor der Klammer drehen sich die Vorzeichen: 5 − x − 3 = 0.'], ['3(x − 5) = x + 1', 2, 'Aus der Klammer wird 3x − 15 = x + 1.'], ['2x + 3x = 30', 3, '2x und 3x sind zusammen 5x.'], ['7x − x + 2 = 14', 3, '7x − x sind 6x.'], ['4 + 5x + 6 = 25', 3, '4 und 6 sind zusammen 10.'],
];
const LWM_GL_FEHLER = [
  [['4x + 6 = 30   | − 6', '4x = 36   | : 4', 'x = 9'], 1, ['4x = 24   | : 4', '4x = 5   | : 4', '10x = 30   | : 10'], '30 − 6 = 24, also x = 6.'],
  [['3(x + 4) = 27', '3x + 4 = 27   | − 4', '3x = 23'], 1, ['3x + 12 = 27', 'x + 12 = 27', '3x + 7 = 27'], 'Die 3 gilt für alles in der Klammer: 3 · 4 = 12. Dann ist x = 5.'],
  [['7x = 3x + 20   | − 3x', '10x = 20   | : 10', 'x = 2'], 1, ['4x = 20   | : 4', '4x = 17   | : 4', '7x = 23   | : 7'], '7x − 3x = 4x, also x = 5.'],
  [['−2x = 14   | : (−2)', 'x = 7'], 1, ['x = −7', 'x = 12', 'x = 16'], 'Plus geteilt durch Minus gibt Minus.'],
  [['10 − (x − 2) = 5', '10 − x − 2 = 5', '8 − x = 5', 'x = 3'], 1, ['10 − x + 2 = 5', '10 + x − 2 = 5', '10 + x + 2 = 5'], 'Ein Minus vor der Klammer dreht jedes Vorzeichen darin um. Richtig ist x = 7.'],
  [['5x − 8 = 12   | + 8', '5x = 20   | : 5', 'x = 15'], 2, ['x = 4', 'x = 25', 'x = 100'], '20 geteilt durch 5 ist 4. Hier wurde aus Versehen minus gerechnet.'],
  [['6x + 5 = 2x + 21   | − 2x', '4x + 5 = 21   | − 5', '4x = 26   | : 4', 'x = 6,5'], 2, ['4x = 16   | : 4', '9x = 21   | : 9', '4x = 105   | : 4'], '21 − 5 = 16, also x = 4.'],
];
const lwmGlAlltag = () => {
  const a = { titel: 'E-Roller leihen', text: 'Das Entsperren kostet 1 €, jede Minute 0,20 €. Du hast 5 € dabei.' }, b = { titel: 'Zwei Streaming-Angebote', text: 'Ab wann lohnt sich welches?', daten: [['Angebot A', '12 € einmalig, dann 5 € im Monat'], ['Angebot B', '8 € im Monat, sonst nichts']] };
  const c = { titel: 'Alter raten', text: 'Emma ist 4 Jahre älter als ihr Bruder. Zusammen sind sie 26 Jahre alt.' }, d = { titel: 'Zaun für den Hasen', text: 'Ein rechteckiges Gehege ist doppelt so lang wie breit. Du hast genau 18 m Zaun.' };
  return [
    { art: 'wahl', fall: a, frage: 'Welche Gleichung passt? x ist die Zahl der Minuten.', ans: '0,20x + 1 = 5', opts: ['0,20x + 1 = 5', 'x + 0,20 = 5', '1,20x = 5', '5x + 1 = 0,20'], info: 'Der feste Preis kommt einmal dazu, der Minutenpreis mal x.' },
    { art: 'tippen', fall: a, frage: 'Wie viele Minuten kannst du fahren?', num: true, ans: '20', unit: 'Minuten', info: '0,20x = 4, also x = 4 : 0,20 = 20.' },
    { art: 'wahl', fall: b, frage: 'Welche Gleichung sagt, wann beide gleich viel kosten? x sind die Monate.', ans: '12 + 5x = 8x', opts: ['12 + 5x = 8x', '12x + 5 = 8', '12 + 5x + 8x = 0', '17x = 8x'], info: 'Links stehen die Kosten von A, rechts die von B.' },
    { art: 'tippen', fall: b, frage: 'Nach wie vielen Monaten kosten beide gleich viel?', num: true, ans: '4', unit: 'Monate', info: '12 = 3x, also x = 4. Beide kosten dann 32 €.' },
    { art: 'wahl', fall: b, frage: 'Du willst nur 2 Monate schauen. Was ist billiger?', ans: 'Angebot B', opts: ['Angebot A', 'Angebot B', 'beide gleich'], info: 'A kostet 12 + 10 = 22 €, B nur 16 €.' },
    { art: 'wahl', fall: c, frage: 'x ist das Alter des Bruders. Welche Gleichung passt?', ans: 'x + (x + 4) = 26', opts: ['x + (x + 4) = 26', 'x + 4 = 26', '4x = 26', 'x · (x + 4) = 26'], info: 'Bruder x, Emma x + 4, zusammen 26.' },
    { art: 'tippen', fall: c, frage: 'Wie alt ist Emma?', num: true, ans: '15', unit: 'Jahre', info: '2x + 4 = 26, also x = 11. Emma ist 11 + 4 = 15.' },
    { art: 'tippen', fall: d, frage: 'Wie breit ist das Gehege?', num: true, ans: '3', unit: 'm', info: 'Breite x, Länge 2x. Der Umfang ist 6x = 18, also x = 3.' },
    { art: 'tippen', fall: d, frage: 'Wie groß ist die Fläche?', num: true, ans: '18', unit: 'm²', info: '3 m mal 6 m sind 18 m².' },
  ];
};
const lsvWaage = (l, r, dreh = 0, a = 0) => `<g transform="rotate(${dreh} 320 90)"><path class="l" d="M140 90H500M140 90V130M500 90V130"/><path class="fb" d="M40 130H240A24 24 0 0 1 216 186H64A24 24 0 0 1 40 130Z"/><path class="fb" d="M400 130H600A24 24 0 0 1 576 186H424A24 24 0 0 1 400 130Z"/>${lsvT(140, 168, l, '', a)}${lsvT(500, 168, r, '', a)}</g><path class="l" d="M320 90V232M250 234H390"/>`;
lwWeg({
  id: 'gleichung', fach: 'mathe', titel: 'Gleichungen lösen', kurz: 'Eine Gleichung ist eine Waage. Du bringst x ganz allein auf eine Seite, ohne dass sie kippt.', zettel: ['mathe/gleichungen-loesen'],
  bild: '<path class="lw" style="stroke-width:7;fill:none;stroke:#fff" d="M120 46V146M88 148H152M48 58H192M48 58V84M192 58V84"/><g style="stroke:none"><path class="fg" d="M14 84H82A20 20 0 0 1 62 112H34A20 20 0 0 1 14 84Z"/><path style="fill:var(--linie, var(--hell))" d="M158 84H226A20 20 0 0 1 206 112H178A20 20 0 0 1 158 84Z"/></g><text x="48" y="78" style="font-size:26px;font-weight:750;fill:#fff;text-anchor:middle">x</text><text x="192" y="78" style="font-size:26px;font-weight:750;fill:#fff;text-anchor:middle">5</text>',
  stationen: [
    { id: 'film', name: 'Die Waage', sub: 'Bewegte Erklärung, 1 Minute', start: 'Wer die Waage verstanden hat, kann jede einfache Gleichung lösen.', film: [
      [lsvWaage('2x + 3', '11', 0, 0) + lsvT(320, 300, '2x + 3 = 11', 'g', 2), 'Das Gleichheitszeichen heißt: *Links ist so viel wie rechts.* Die Waage steht gerade.'],
      [lsvWaage('2x', '11', 7, 1) + lsvT(320, 300, 'Nur links − 3', '', 2), 'Nimmst du nur links etwas weg, *kippt* sie. Dann stimmt die Gleichung nicht mehr.'],
      [lsvWaage('2x', '8', 0, 1) + lsvT(320, 300, 'beide Seiten − 3', '', 2), 'Tust du *auf beiden Seiten dasselbe*, bleibt sie im Gleichgewicht. Links und rechts minus 3: 2x ist gleich 8.'],
      [lsvWaage('x', '4', 0, 1) + lsvT(320, 300, 'beide Seiten : 2', '', 2), '2x heißt 2 mal x. Das Gegenteil von mal 2 ist geteilt durch 2. Also ist *x gleich 4*.'],
      [`${lsvT(320, 110, '2 · 4 + 3 = 11', 'g', 0)}<path class="l lg zug" style="--n:2" pathLength="1" d="M270 190L305 226L380 146"/>${lsvT(320, 290, 'Probe', '', 3)}`, 'Setz dein Ergebnis zum Schluss ein. Kommt links und rechts dasselbe heraus, stimmt es *ganz sicher*.']] },
    { id: 'waage1', name: 'Waage: Einstieg', sub: 'x steht nur auf einer Seite', start: 'Wähl einen Schritt. Er passiert immer auf beiden Seiten. Zuerst weg mit der einzelnen Zahl, dann teilen.', fragen: () => lwmViele(5, () => lwmGleichung(false)).map((q) => ({ ...q, gross: true })) },
    { id: 'erst', name: 'Was kommt zuerst?', sub: 'Karten in den richtigen Korb', start: 'Schau dir die Gleichung an und entscheide nur über den ersten Schritt.', fragen: () => lwNimm(LWM_ERST, 9).map(([text, ans, info]) => ({ art: 'korb', frage: 'Was ist der beste erste Schritt?', text, koerbe: [['Zahl wegschaffen', '+ oder −'], ['Teilen', 'durch die Zahl vor x'], ['Klammer auflösen'], ['Zusammenfassen', 'Gleiches zählen']], ans, info })) },
    { id: 'waage2', name: 'Waage: x auf beiden Seiten', sub: 'Jetzt wird es knifflig', start: 'Hier steht x links und rechts. Schaff zuerst x auf eine Seite, dann geht es wie vorher.', fragen: () => lwmViele(5, () => lwmGleichung(true)).map((q) => ({ ...q, gross: true })) },
    { id: 'fehler', name: 'Fehlerjagd', sub: 'Finde den Fehler in der Rechnung', start: 'Jemand hat sich verrechnet. In welcher Zeile steht zum ersten Mal etwas Falsches?', fragen: () => lwNimm(LWM_GL_FEHLER, 6).map(([teile, ans, fix, info]) => ({ art: 'finden', zeilen: true, frage: 'In welcher Zeile steht der Fehler?', teile, ans, fix, fixFrage: 'Gefunden! Wie muss die Zeile heißen?', info })) },
    { id: 'alltag', name: 'Aus Text wird Gleichung', sub: 'E-Roller, Streaming und ein Hasengehege', start: 'Such zuerst, was du nicht weißt. Das nennst du x. Dann schreib auf, was gleich viel ist.', fragen: lwmGlAlltag },
  ],
});
