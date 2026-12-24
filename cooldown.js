/* NextClassmate – Cooldown: ruhige Quizspiele zum Runterkommen.
   Kein Zeitdruck, kein Verlieren, keine Kosten. Jede fertige Runde lässt eine Pflanze im eigenen Garten wachsen. */
'use strict';

/* ---------- Aufgaben ---------- */
// Reihenfolge: [Frage, [[Begriff, Wert zum Auflösen], …]] in richtiger Reihenfolge
const COOL_SORT = [
  ['Von der Sonne nach außen', [['Merkur', '58 Mio. km'], ['Venus', '108 Mio. km'], ['Erde', '150 Mio. km'], ['Mars', '228 Mio. km'], ['Jupiter', '778 Mio. km']]],
  ['Vom leichtesten zum schwersten Tier', [['Maus', '20 g'], ['Igel', '1 kg'], ['Wolf', '40 kg'], ['Löwe', '190 kg'], ['Elefant', '5 t']]],
  ['Vom langsamsten zum schnellsten', [['Schnecke', '0,003 km/h'], ['Fußgänger', '5 km/h'], ['Weltklasse-Sprinter', '44 km/h'], ['Rennpferd', '70 km/h'], ['Gepard', '110 km/h']]],
  ['Vom niedrigsten zum höchsten Berg', [['Zugspitze', '2.962 m'], ['Matterhorn', '4.478 m'], ['Mont Blanc', '4.806 m'], ['Kilimandscharo', '5.895 m'], ['Mount Everest', '8.849 m']]],
  ['Vom kürzesten zum längsten Fluss', [['Neckar', '362 km'], ['Elbe', '1.094 km'], ['Rhein', '1.233 km'], ['Donau', '2.850 km'], ['Nil', '6.650 km']]],
  ['Von wenig zu viel Einwohnern', [['Österreich', '9 Mio.'], ['Niederlande', '18 Mio.'], ['Polen', '37 Mio.'], ['Frankreich', '68 Mio.'], ['Deutschland', '84 Mio.']]],
  ['Vom kleinsten zum größten Bundesland', [['Saarland', '2.570 km²'], ['Sachsen', '18.450 km²'], ['Hessen', '21.115 km²'], ['Niedersachsen', '47.710 km²'], ['Bayern', '70.540 km²']]],
  ['Von früher nach heute', [['Pyramiden von Gizeh', 'um 2600 v. Chr.'], ['Gründung Roms (Sage)', '753 v. Chr.'], ['Kolumbus in Amerika', '1492'], ['Französische Revolution', '1789'], ['Mondlandung', '1969']]],
  ['Erfindungen, die älteste zuerst', [['Buchdruck in Europa', 'um 1450'], ['Dampfmaschine von Watt', '1769'], ['Telefon', '1876'], ['Benz-Automobil', '1886'], ['World Wide Web', '1989']]],
  ['Deutsche Geschichte, das Älteste zuerst', [['Reichsgründung', '1871'], ['Ausrufung der Republik', '1918'], ['Grundgesetz', '1949'], ['Mauerbau', '1961'], ['Mauerfall', '1989']]],
  ['Vom kleinsten zum größten Bruch', [['1/8', '0,125'], ['1/4', '0,25'], ['1/2', '0,5'], ['3/4', '0,75'], ['7/8', '0,875']]],
  ['Vom kleinsten zum größten Bruch', [['1/5', '0,2'], ['1/3', '0,33…'], ['2/5', '0,4'], ['1/2', '0,5'], ['2/3', '0,66…']]],
  ['Vom kleinsten zum größten Wert', [['5 %', '0,05'], ['1/8', '0,125'], ['0,2', '0,2'], ['1/4', '0,25'], ['30 %', '0,3']]],
  ['Von kalt nach warm', [['−12 °C', ''], ['−7 °C', ''], ['−1 °C', ''], ['0 °C', ''], ['4 °C', '']]],
  ['Von kurz nach lang', [['8 mm', '0,008 m'], ['5 cm', '0,05 m'], ['3 dm', '0,3 m'], ['1,2 m', '1,2 m'], ['0,1 km', '100 m']]],
  ['Vom kürzesten zum längsten Zeitraum', [['90 Sekunden', '90 s'], ['2 Minuten', '120 s'], ['150 Sekunden', '150 s'], ['eine Viertelstunde', '900 s'], ['1.200 Sekunden', '1.200 s']]],
  ['Vom kürzesten zum längsten Notenwert', [['Sechzehntelnote', '1/16'], ['Achtelnote', '1/8'], ['Viertelnote', '1/4'], ['Halbe Note', '1/2'], ['Ganze Note', '1']]],
  ['Vom Winzigen zum Größeren', [['Atom', '0,1 nm'], ['DNA-Strang (Breite)', '2 nm'], ['Grippevirus', '100 nm'], ['Bakterium', '2 µm'], ['Haar (Breite)', '70 µm']]],
  ['Von leise nach laut', [['Flüstern', '30 dB'], ['Gespräch', '60 dB'], ['Staubsauger', '75 dB'], ['Presslufthammer', '100 dB'], ['Düsenflugzeug beim Start', '130 dB']]],
  ['Vom kleinsten zum größten Ergebnis', [['6 · 7', '42'], ['5 · 9', '45'], ['6 · 8', '48'], ['7 · 7', '49'], ['9 · 6', '54']]],
];
const COOL_PAIRS = [
  ['Tier und Junges', [['Pferd', 'Fohlen'], ['Schwein', 'Ferkel'], ['Hund', 'Welpe'], ['Schaf', 'Lamm'], ['Kuh', 'Kalb'], ['Huhn', 'Küken']]],
  ['Land und Hauptstadt', [['Kanada', 'Ottawa'], ['Australien', 'Canberra'], ['Japan', 'Tokio'], ['Ägypten', 'Kairo'], ['Türkei', 'Ankara'], ['Norwegen', 'Oslo']]],
  ['Bundesland und Hauptstadt', [['Bayern', 'München'], ['Hessen', 'Wiesbaden'], ['Nordrhein-Westfalen', 'Düsseldorf'], ['Sachsen', 'Dresden'], ['Brandenburg', 'Potsdam'], ['Thüringen', 'Erfurt']]],
  ['Element und Symbol', [['Gold', 'Au'], ['Silber', 'Ag'], ['Eisen', 'Fe'], ['Natrium', 'Na'], ['Kupfer', 'Cu'], ['Blei', 'Pb']]],
  ['Stoff und Formel', [['Wasser', 'H₂O'], ['Kochsalz', 'NaCl'], ['Kohlendioxid', 'CO₂'], ['Ammoniak', 'NH₃'], ['Methan', 'CH₄'], ['Sauerstoff', 'O₂']]],
  ['Wer hat es geschrieben?', [['Goethe', 'Faust'], ['Schiller', 'Die Räuber'], ['Kafka', 'Die Verwandlung'], ['Kästner', 'Emil und die Detektive'], ['Shakespeare', 'Romeo und Julia'], ['Lindgren', 'Pippi Langstrumpf']]],
  ['Wer hat es erfunden?', [['Gutenberg', 'Buchdruck mit Lettern'], ['Bell', 'Telefon'], ['Benz', 'Automobil'], ['Nobel', 'Dynamit'], ['Zuse', 'Computer Z3'], ['Watt', 'Bessere Dampfmaschine']]],
  ['Englisch, das täuscht', [['become', 'werden'], ['gift', 'Geschenk'], ['brave', 'mutig'], ['chef', 'Koch'], ['kind', 'nett'], ['bald', 'kahl']]],
  ['Größe und Einheit', [['Stromstärke', 'Ampere'], ['Spannung', 'Volt'], ['Widerstand', 'Ohm'], ['Leistung', 'Watt'], ['Kraft', 'Newton'], ['Energie', 'Joule']]],
  ['Komponist und Werk', [['Beethoven', 'Für Elise'], ['Mozart', 'Die Zauberflöte'], ['Vivaldi', 'Die vier Jahreszeiten'], ['Tschaikowski', 'Schwanensee'], ['Orff', 'Carmina Burana'], ['Haydn', 'Die Schöpfung']]],
  ['Wort und Wortart', [['laufen', 'Verb'], ['Haus', 'Nomen'], ['freundlich', 'Adjektiv'], ['unter', 'Präposition'], ['und', 'Konjunktion'], ['ich', 'Pronomen']]],
  ['Griechisch und römisch', [['Zeus', 'Jupiter'], ['Poseidon', 'Neptun'], ['Ares', 'Mars'], ['Hermes', 'Merkur'], ['Aphrodite', 'Venus'], ['Athene', 'Minerva']]],
  ['Vieleck und Winkelsumme', [['Dreieck', '180°'], ['Viereck', '360°'], ['Fünfeck', '540°'], ['Sechseck', '720°'], ['Achteck', '1080°']]],
  ['Latein', [['amare', 'lieben'], ['videre', 'sehen'], ['audire', 'hören'], ['ducere', 'führen'], ['venire', 'kommen'], ['dicere', 'sagen']]],
  ['Französisch', [['le chien', 'Hund'], ['le chat', 'Katze'], ['le pain', 'Brot'], ['la maison', 'Haus'], ['le livre', 'Buch'], ["l'eau", 'Wasser']]],
  ['Spanisch', [['el perro', 'Hund'], ['el gato', 'Katze'], ['el pan', 'Brot'], ['la casa', 'Haus'], ['el libro', 'Buch'], ['el agua', 'Wasser']]],
  ['Organ und Aufgabe', [['Herz', 'pumpt Blut'], ['Lunge', 'holt Sauerstoff'], ['Niere', 'bildet Urin'], ['Magen', 'verdaut mit Säure'], ['Gehirn', 'steuert den Körper']]],
];
// Was passt nicht? [falsch, passt, passt, passt, Erklärung]
const COOL_ODD = [
  ['Wal', 'Hai', 'Forelle', 'Hering', 'Der Wal ist ein Säugetier, die anderen sind Fische.'], ['Spinne', 'Biene', 'Ameise', 'Käfer', 'Spinnen haben acht Beine und sind keine Insekten.'], ['Fledermaus', 'Amsel', 'Meise', 'Spatz', 'Die Fledermaus ist ein Säugetier, kein Vogel.'], ['Pinguin', 'Adler', 'Schwalbe', 'Möwe', 'Der Pinguin kann nicht fliegen.'], ['Frosch', 'Schlange', 'Eidechse', 'Schildkröte', 'Der Frosch ist eine Amphibie, die anderen sind Reptilien.'], ['Fichte', 'Eiche', 'Buche', 'Ahorn', 'Die Fichte ist ein Nadelbaum.'],
  ['9', '7', '11', '13', '9 = 3 · 3 ist keine Primzahl.'], ['15', '16', '25', '36', '15 ist keine Quadratzahl.'], ['21', '12', '18', '24', '21 ist nicht durch 6 teilbar.'], ['0,2', '1/4', '25 %', '0,25', 'Die anderen drei sind alle ein Viertel.'], ['Kreis', 'Dreieck', 'Quadrat', 'Sechseck', 'Der Kreis hat keine Ecken.'], ['Würfel', 'Kreis', 'Quadrat', 'Dreieck', 'Der Würfel ist ein Körper, die anderen sind flach.'],
  ['laufen', 'Tisch', 'Baum', 'Schule', '„laufen“ ist ein Verb, die anderen sind Nomen.'], ['schön', 'rennen', 'lesen', 'singen', '„schön“ ist ein Adjektiv.'], ['und', 'weil', 'dass', 'obwohl', '„und“ leitet keinen Nebensatz ein.'], ['went', 'go', 'see', 'eat', '„went“ steht in der Vergangenheit.'], ['childs', 'children', 'men', 'mice', 'Die Mehrzahl von „child“ heißt „children“.'],
  ['Zürich', 'Bern', 'Wien', 'Paris', 'Zürich ist keine Hauptstadt. Die der Schweiz ist Bern.'], ['Sydney', 'Canberra', 'Tokio', 'Kairo', 'Die Hauptstadt Australiens ist Canberra.'], ['Donau', 'Rhein', 'Elbe', 'Weser', 'Die Donau fließt ins Schwarze Meer, die anderen in die Nordsee.'], ['Bodensee', 'Nordsee', 'Ostsee', 'Mittelmeer', 'Der Bodensee ist ein See und kein Meer.'], ['Brasilien', 'Spanien', 'Frankreich', 'Polen', 'Brasilien liegt in Südamerika.'], ['Ägypten', 'China', 'Japan', 'Indien', 'Ägypten liegt größtenteils in Afrika.'],
  ['Mond', 'Mars', 'Venus', 'Saturn', 'Der Mond ist kein Planet.'], ['Sonne', 'Erde', 'Jupiter', 'Neptun', 'Die Sonne ist ein Stern.'], ['Eisen', 'Sauerstoff', 'Stickstoff', 'Helium', 'Eisen ist ein Metall, die anderen sind Gase.'], ['Luft', 'Gold', 'Kohlenstoff', 'Helium', 'Luft ist ein Gemisch und kein Element.'], ['Kilogramm', 'Ampere', 'Volt', 'Ohm', 'Die anderen Einheiten gehören zum elektrischen Strom.'],
  ['Geige', 'Flöte', 'Trompete', 'Saxofon', 'Die Geige wird gestrichen und nicht geblasen.'], ['Klavier', 'Geige', 'Cello', 'Bratsche', 'Das Klavier hat Tasten, die anderen einen Bogen.'], ['Mozart', 'Goethe', 'Schiller', 'Kafka', 'Mozart schrieb Musik, keine Bücher.'], ['Picasso', 'Bach', 'Beethoven', 'Mozart', 'Picasso war Maler.'], ['Karl der Große', 'Caesar', 'Augustus', 'Nero', 'Karl der Große lebte im Mittelalter und nicht in der Antike.'], ['Bundesliga', 'Bundestag', 'Bundesrat', 'Bundesregierung', 'Die Bundesliga gehört nicht zur Politik.'], ['Tastatur', 'Monitor', 'Drucker', 'Lautsprecher', 'Mit der Tastatur gibst du etwas ein, die anderen geben aus.'], ['Elle', 'Herz', 'Lunge', 'Leber', 'Die Elle ist ein Knochen, die anderen sind Organe.'],
];
// Schätz mal: [Frage, von, bis, richtig, Einheit, Schritt, Zusatz]
const COOL_GUESS = [
  ['Wie hoch ist der Eiffelturm?', 50, 650, 330, 'm', 5, 'Mit Antennen sind es 330 Meter.'], ['Wie lang ist der Rhein?', 200, 3000, 1233, 'km', 10, 'Er entspringt in der Schweiz und mündet in die Nordsee.'], ['Wie viele Knochen hat ein Erwachsener?', 50, 400, 206, '', 1, 'Babys haben mehr. Einige wachsen später zusammen.'], ['Wie hoch ist die Zugspitze?', 1000, 5000, 2962, 'm', 10, 'Sie ist der höchste Berg Deutschlands.'], ['Wie viele Menschen leben in Berlin?', 0.5, 10, 3.7, 'Mio.', 0.1, 'Berlin ist die größte Stadt Deutschlands.'],
  ['Wie groß ist der Erdumfang am Äquator?', 10000, 80000, 40075, 'km', 500, 'Zu Fuß wärst du ohne Pause fast ein Jahr unterwegs.'], ['Wie weit ist der Mond entfernt?', 50000, 800000, 384400, 'km', 5000, 'Licht braucht dafür etwas mehr als eine Sekunde.'], ['Wie viele Tage dauert ein Jahr auf dem Merkur?', 10, 365, 88, 'Tage', 1, 'Der Merkur ist der sonnennächste Planet.'], ['Wann landeten Menschen zum ersten Mal auf dem Mond?', 1900, 2000, 1969, '', 1, 'Neil Armstrong betrat ihn als Erster.'], ['Wann begann die Französische Revolution?', 1600, 1900, 1789, '', 1, 'Am 14. Juli wurde die Bastille gestürmt.'],
  ['Wann sank die Titanic?', 1850, 1980, 1912, '', 1, 'Auf ihrer ersten Fahrt, im April.'], ['Wie viele Staaten hat die EU?', 5, 50, 27, '', 1, 'Großbritannien ist 2020 ausgetreten.'], ['Wie viele Elemente stehen im Periodensystem?', 40, 200, 118, '', 1, 'Das letzte heißt Oganesson.'], ['Wie viele Zähne hat ein vollständiges Erwachsenengebiss?', 10, 50, 32, '', 1, 'Die vier Weisheitszähne zählen mit.'], ['Wie viele Tasten hat ein normales Klavier?', 40, 130, 88, '', 1, '52 weiße und 36 schwarze.'], ['Wie schnell ist der Schall in der Luft?', 50, 1000, 343, 'm/s', 5, 'Bei 20 °C. Drei Sekunden zwischen Blitz und Donner heißen: rund ein Kilometer.'],
  ['Wie hoch ist der Kölner Dom?', 40, 300, 157, 'm', 1, 'Er war einmal das höchste Gebäude der Welt.'], ['Wie lang ist ein Marathon?', 5, 100, 42.2, 'km', 0.1, 'Genau 42,195 Kilometer.'], ['Wie breit ist ein Fußballtor?', 3, 12, 7.3, 'm', 0.1, 'Genau 7,32 Meter breit und 2,44 Meter hoch.'], ['Wie hoch ist der Mount Everest?', 4000, 12000, 8849, 'm', 10, 'Er liegt zwischen Nepal und China.'], ['Wie viele Länder hat Afrika?', 10, 90, 54, '', 1, 'So viele afrikanische Staaten sind in den Vereinten Nationen.'], ['Bei wie viel Grad siedet Alkohol (Ethanol)?', 20, 150, 78, '°C', 1, 'Deshalb kann man ihn von Wasser trennen.'],
  ['Wie groß ist die Wurzel aus 200?', 5, 30, 14.1, '', 0.1, '14 · 14 = 196, also knapp darüber.'], ['Wie viel ist 19 · 21?', 200, 600, 399, '', 1, 'Trick: 20 · 20 − 1.'], ['Wie viel ist 2 hoch 10?', 100, 3000, 1024, '', 1, 'Deshalb hat ein Kibibyte 1.024 Byte.'], ['Wie viele Sekunden hat ein Tag?', 10000, 200000, 86400, '', 400, '24 · 60 · 60.'], ['Wie viele Tage sind 1.000 Stunden?', 5, 120, 41.7, 'Tage', 0.1, '1.000 : 24 ist rund 41,7.'], ['Wie lang ist der Nil?', 1000, 12000, 6650, 'km', 50, 'Er gehört zu den zwei längsten Flüssen der Erde.'],
];
// Sternbilder: Punkte in Reihenfolge (0 bis 100), dazu Platz für falsche Sterne
const COOL_STARS = [
  ['Der Fuchs', [[50, 88], [24, 62], [16, 16], [38, 36], [62, 36], [84, 16], [76, 62]], [[50, 58], [50, 12], [92, 84]]],
  ['Das Herz', [[50, 88], [20, 58], [14, 32], [32, 15], [50, 32], [68, 15], [86, 32], [80, 58]], [[50, 58], [50, 10], [14, 86]]],
  ['Die Rakete', [[50, 11], [66, 32], [66, 62], [84, 84], [50, 72], [16, 84], [34, 62], [34, 32]], [[50, 46], [88, 30], [12, 40]]],
  ['Der Fisch', [[14, 50], [36, 27], [62, 36], [86, 18], [77, 50], [86, 82], [62, 64], [36, 73]], [[44, 50], [14, 14], [14, 86]]],
  ['Das Haus', [[22, 86], [22, 46], [36, 32], [50, 16], [78, 46], [78, 86], [58, 86], [58, 62], [42, 62], [42, 86]], [[50, 42], [88, 18], [10, 18]]],
  ['Der Schmetterling', [[50, 46], [24, 16], [12, 42], [32, 56], [22, 84], [50, 64], [78, 84], [68, 56], [88, 42], [76, 16]], [[50, 14], [50, 88], [10, 66]]],
];
const COOL_SEQ = [...[3, 4, 6, 7, 8, 9, 12].map((n) => [`Tipp die ${n}er-Reihe an, von ${n} aufwärts`, (i) => n * (i + 1), n]), ['Tipp die Quadratzahlen an, von 1 aufwärts', (i) => (i + 1) ** 2], ['Tipp die Primzahlen an, von 2 aufwärts', (i) => [2, 3, 5, 7, 11, 13, 17, 19, 23, 29][i]], ['Immer das Doppelte, von 2 aufwärts', (i) => 2 ** (i + 1)]];

/* ---------- Ablauf ---------- */
const COOL_GAMES = [
  { id: 'star', name: 'Sternbilder', sub: 'Zahlen verbinden, bis ein Bild entsteht', ic: 'sparkles', c: 'var(--indigo)', n: 2 },
  { id: 'pair', name: 'Verbinden', sub: 'Zieh Linien zwischen dem, was zusammengehört', ic: 'link', c: 'var(--teal)', n: 3 },
  { id: 'sort', name: 'Reihenfolge', sub: 'Vom Kleinsten zum Größten', ic: 'list-ordered', c: 'var(--green)', n: 3 },
  { id: 'odd', name: 'Was passt nicht?', sub: 'Eins von vier gehört nicht dazu', ic: 'search', c: 'var(--orange)', n: 8 },
  { id: 'guess', name: 'Schätz mal', sub: 'Schieb den Regler, ganz ohne Druck', ic: 'sliders-horizontal', c: 'var(--pink)', n: 6 },
  { id: 'breath', name: 'Durchatmen', sub: 'Eine Minute mit Flix atmen', ic: 'wind', c: 'var(--blue)', n: 1 },
];
const COOL_SETS = { sort: COOL_SORT, pair: COOL_PAIRS, odd: COOL_ODD, guess: COOL_GUESS, star: COOL_STARS };
// Weiche, lange Töne auf einer Tonleiter, bei der alles zusammenpasst
function coolTone(i = 0) {
  if (!sp.sound || spMute) return;
  try {
    spAudio = spAudio || new (window.AudioContext || window.webkitAudioContext)(); const t = spAudio.currentTime, f = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880][Math.max(0, i) % 10];
    for (const [m, v] of [[1, 0.1], [2, 0.03]]) { const o = spAudio.createOscillator(), a = spAudio.createGain(); o.frequency.value = f * m; a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(v, t + 0.03); a.gain.exponentialRampToValueAtTime(0.0001, t + 1.1); o.connect(a).connect(spAudio.destination); o.start(t); o.stop(t + 1.15); }
  } catch (e) { /* kein Ton möglich */ }
}
function coolOpen(id) { sp.cool = { id: null }; if (id) coolNew(id); else renderSpiele(); window.scrollTo(0, 0); }
function coolNew(id) {
  coolStop(); const G = COOL_GAMES.find((x) => x.id === id);
  sp.cool = { id, i: 0, n: G.n, good: 0, set: COOL_SETS[id] ? fq.mix(COOL_SETS[id]).slice(0, G.n) : [] }; coolTask(); renderSpiele(); window.scrollTo(0, 0);
}
function coolStop() { clearTimeout(sp.cool?.timer); }
function coolTask() {
  const c = sp.cool, q = c.set[c.i]; c.t = { miss: 0, done: false }; const t = c.t;
  if (c.id === 'sort') Object.assign(t, { items: q[1], left: fq.mix(q[1].map((_, i) => i)), at: 0 });
  if (c.id === 'pair') { const ps = fq.mix(q[1]).slice(0, 5); Object.assign(t, { ps, l: fq.mix(ps.map((_, i) => i)), r: ps.map((_, i) => i), ok: [], sel: null }); do t.r = fq.mix(t.r); while (t.r.filter((k, i) => k === t.l[i]).length > 1); }
  if (c.id === 'odd') t.opts = fq.mix(q.slice(0, 4));
  if (c.id === 'guess') t.v = Number((q[1] + (q[2] - q[1]) * (Math.random() < 0.5 ? 0.12 : 0.88)).toFixed(1));
  if (c.id === 'star') { const s = fq.pick(COOL_SEQ), pts = q[1].map((p, i) => ({ x: p[0], y: p[1], n: s[1](i), i })), have = new Set(pts.map((p) => p.n)), max = pts[pts.length - 1].n, all = new Set(Array.from({ length: 60 }, (_, i) => s[1](i))), wrong = []; for (let k = 0; wrong.length < q[2].length && k < 500; k++) { const v = 2 + Math.floor(Math.random() * max * 1.05); if (!have.has(v) && !all.has(v)) { have.add(v); wrong.push(v); } } Object.assign(t, { txt: s[0], pts, wrong: wrong.map((n, i) => ({ x: q[2][i][0], y: q[2][i][1], n })), at: 0 }); }
}
function coolDone(first) { const c = sp.cool; c.t.done = true; if (first) c.good++; renderSpiele(); }
function coolNext() {
  const c = sp.cool; c.i++; if (c.i < c.n) { coolTask(); renderSpiele(); return; }
  c.over = true; const today = todayIso(); if (sp.coolDay.d !== today) sp.coolDay = { d: today, n: 0 };
  sp.garden.push({ k: Math.floor(Math.random() * COOL_PLANTS.length), s: Math.floor(Math.random() * 1000) }); if (sp.garden.length > 40) sp.garden.shift();
  // Höchstens 3 Trophäen am Tag, damit Lernspiele der Hauptweg bleiben
  if (c.id !== 'breath' && c.good >= c.n / 2 && sp.coolDay.n < 3) { sp.coolDay.n++; c.pay = earnTrophy(1, 'Cooldown'); }
  spSave(); coolTone(5); setTimeout(() => coolTone(7), 180); setTimeout(() => coolTone(9), 360); renderSpiele();
}

/* ---------- Der Garten ---------- */
const COOL_PLANTS = [
  (s) => `<path d="M0 0 Q-2 -14 0 -26" stroke="#3b8a4b" stroke-width="2.4" fill="none"/><path d="M0 -6 Q-10 -10 -11 -20 Q-2 -16 0 -6" fill="#4fa35e"/><path d="M-7 -36 Q-8 -24 0 -24 Q8 -24 7 -36 L3.5 -31 L0 -37 L-3.5 -31 Z" fill="${['#d94a5c', '#e58a3a', '#a65ac2', '#e8b93a'][s % 4]}"/>`,
  () => `<path d="M0 0 Q2 -22 0 -40" stroke="#3b8a4b" stroke-width="2.8" fill="none"/><path d="M0 -14 Q11 -18 15 -27 Q4 -26 0 -14" fill="#4fa35e"/><g transform="translate(0 -46)">${Array.from({ length: 10 }, (_, i) => `<ellipse rx="3.4" ry="8" cy="-8.5" fill="#efb52c" transform="rotate(${i * 36})"/>`).join('')}<circle r="6.4" fill="#6b4423"/></g>`,
  () => `<path d="M0 0 Q-3 -14 1 -28" stroke="#5a9a55" stroke-width="1.8" fill="none"/><path d="M-9 -29 Q-9 -41 1 -39 Q11 -41 11 -29 Q1 -23 -9 -29" fill="#d43d33"/><circle cx="1" cy="-31" r="3" fill="#2b1b17"/>`,
  () => '<rect x="-2.6" y="-10" width="5.2" height="10" fill="#7a5434"/><path d="M0 -62 L12 -40 L6 -40 L16 -24 L9 -24 L20 -8 L-20 -8 L-9 -24 L-16 -24 L-6 -40 L-12 -40 Z" fill="#2f7a4f"/><path d="M0 -62 L12 -40 L6 -40 L16 -24 L9 -24 L20 -8 L0 -8 Z" fill="#276a43"/>',
  (s) => `<path d="M-4 0 Q-3 -20 -1 -30 L3 -30 Q4 -18 5 0 Z" fill="#7a5434"/><circle cx="0" cy="-42" r="17" fill="#4c9c57"/><circle cx="-13" cy="-34" r="11" fill="#428c4d"/><circle cx="13" cy="-35" r="12" fill="#56a862"/>${s % 2 ? '<circle cx="-7" cy="-40" r="2.6" fill="#d43d33"/><circle cx="8" cy="-47" r="2.6" fill="#d43d33"/><circle cx="11" cy="-33" r="2.6" fill="#d43d33"/>' : ''}`,
  () => '<path d="M-3.6 0 Q-3 -8 -3 -12 L3 -12 Q3 -8 3.6 0 Z" fill="#f3e6d0"/><path d="M-12 -11 Q-11 -25 0 -25 Q11 -25 12 -11 Q0 -7 -12 -11" fill="#c8452f"/><circle cx="-4" cy="-18" r="2" fill="#fff"/><circle cx="4" cy="-20" r="1.7" fill="#fff"/><circle cx="6" cy="-14" r="1.6" fill="#fff"/>',
  () => `<path d="M0 0 Q1 -9 0 -19" stroke="#3b8a4b" stroke-width="1.8" fill="none"/><g transform="translate(0 -22)">${Array.from({ length: 8 }, (_, i) => `<ellipse rx="2.3" ry="5.4" cy="-5.6" fill="#fff" transform="rotate(${i * 45})"/>`).join('')}<circle r="3.2" fill="#efb52c"/></g>`,
];
function coolGarden(isNew) {
  const h = new Date().getHours(), night = h >= 20 || h < 6, eve = h >= 17 && h < 20, [sky, far, near, sun] = night ? ['#26305e', '#2c4a5c', '#2e5a4e', '#eef2f7'] : eve ? ['#f6cfa6', '#a8b98a', '#7aa869', '#f08a4b'] : ['#cfe8f5', '#a9d3a0', '#86c07c', '#f7cf52'];
  const all = [{ k: 4, s: 0 }, { k: 6, s: 3 }, { k: 0, s: 8 }, { k: 3, s: 5 }, ...sp.garden].map((p, i) => ({ ...p, i, x: 18 + ((i * 0.618034 + 0.13) % 1) * 324, y: 96 + ((i * 0.38197 + 0.2) % 1) * 50 })).sort((a, b) => a.y - b.y), box = el('div', { class: 'cool-garden' });
  box.innerHTML = `<svg viewBox="0 0 360 156" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Dein Garten mit ${sp.garden.length} Pflanzen"><rect width="360" height="156" fill="${sky}"/><circle cx="298" cy="36" r="15" fill="${sun}"/>${night ? [[40, 20], [96, 40], [150, 16], [212, 34], [252, 14], [336, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff"/>`).join('') : `<g fill="#fff" opacity="${eve ? 0.55 : 0.9}"><g class="cool-cl"><circle cx="70" cy="34" r="9"/><circle cx="82" cy="29" r="12"/><circle cx="96" cy="34" r="9"/></g><g class="cool-cl b"><circle cx="190" cy="48" r="7"/><circle cx="200" cy="44" r="9"/><circle cx="211" cy="48" r="7"/></g></g>`}<path d="M0 92 Q80 62 170 86 T360 78 V156 H0 Z" fill="${far}"/><path d="M0 106 Q110 84 210 100 T360 96 V156 H0 Z" fill="${near}"/>${all.map((p) => `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(0.45 + (p.y - 96) / 110).toFixed(2)})"><ellipse rx="11" ry="2.6" fill="rgba(20,50,20,.18)"/><g class="cool-pl ${isNew && p.i === sp.garden.length + 3 ? 'neu' : ''}" style="--d:${(p.s % 30) / 10}s">${COOL_PLANTS[p.k % COOL_PLANTS.length](p.s)}</g></g>`).join('')}</svg>`;
  return box;
}
function coolCard() {
  const n = sp.garden.length;
  return el('button', { class: 'cool-card', onclick: () => coolOpen() }, el('img', { src: 'img/szene/cool.webp', alt: '', loading: 'lazy', width: 480, height: 480 }), el('span', { class: 'cool-card-t' }, el('b', {}, 'Cooldown'), el('small', {}, n ? `Ruhige Quizspiele. In deinem Garten ${n === 1 ? 'wächst 1 Pflanze' : `wachsen ${n} Pflanzen`}.` : 'Ruhige Quizspiele ohne Zeitdruck. Jede Runde lässt etwas wachsen.')), el('span', { class: 'ui-chip', style: '--c:var(--green)' }, 'kostenlos'));
}

/* ---------- Ansichten ---------- */
function coolView() {
  const c = sp.cool, G = COOL_GAMES.find((x) => x.id === c.id);
  const head = el('div', { class: 'geo-head' }, el('button', { class: 'btn small-btn', onclick: () => { coolStop(); sp.cool = c.id ? { id: null } : null; renderSpiele(); window.scrollTo(0, 0); } }, uiIcon('chevron-left'), c.id ? ' Cooldown' : ' Alle Spiele'), el('span', { class: 'grow' }), G && !c.over && c.n > 1 ? el('span', { class: 'cool-dots', 'aria-label': `Aufgabe ${c.i + 1} von ${c.n}` }, Array.from({ length: c.n }, (_, i) => el('i', { class: i < c.i ? 'on' : i === c.i ? 'now' : '' }))) : null);
  if (!G) return [head, el('div', { class: 'card cool-home' }, coolGarden(), el('h2', {}, 'Dein Garten'), el('p', { class: 'muted' }, 'Kein Timer und kein Verlieren. Nach jeder Runde wächst hier eine neue Pflanze, und bis zu 3-mal am Tag gibt es eine Trophäe.')),
    el('div', { class: 'ui-group' }, COOL_GAMES.map((x) => el('button', { class: 'ui-row', onclick: () => coolNew(x.id) }, uiTile(x.ic, x.c), el('span', { class: 'ui-row-t' }, el('b', {}, x.name), el('small', {}, x.sub)), el('span', { class: 'ui-chev' }, uiIcon('chevron-right')))))];
  if (c.over) return [head, el('div', { class: 'card cool-home cool-end' }, coolGarden(true), el('h2', {}, c.id === 'breath' ? 'Schön ruhig.' : c.good === c.n ? 'Alles auf Anhieb.' : 'Gut gemacht.'),
    el('p', { class: 'muted' }, `${c.id === 'breath' ? '' : `${c.good} von ${c.n} beim ersten Versuch. `}In deinem Garten ist etwas Neues gewachsen.${c.pay ? ' Dazu gibt es eine Trophäe.' : ''}`),
    el('button', { class: 'btn primary', onclick: () => coolNew(c.id) }, 'Noch eine Runde'), el('button', { class: 'btn', onclick: () => coolOpen() }, 'Etwas anderes'))];
  return [head, ({ sort: coolSort, pair: coolPair, odd: coolOdd, guess: coolGuess, star: coolStar, breath: coolBreath })[c.id](c, c.t, c.set[c.i])];
}
const coolFoot = (c, txt) => el('div', { class: 'cool-foot' }, txt ? el('p', {}, txt) : null, el('button', { class: 'btn primary', onclick: coolNext }, c.i + 1 < c.n ? 'Weiter' : 'Fertig'));
const coolShake = (n) => { n.classList.remove('nein'); void n.offsetWidth; n.classList.add('nein'); };
function coolSort(c, t, q) {
  const slot = (i) => (i < t.at ? el('li', { class: `on ${i === t.at - 1 && !t.done ? 'neu' : ''}` }, el('b', {}, t.items[i][0]), el('small', {}, t.items[i][1])) : el('li', { class: i === t.at ? 'now' : '' }, el('b', {}, String(i + 1))));
  const pick = (k, e) => {
    if (k !== t.at) { t.miss++; coolShake(e.currentTarget); coolTone(0); return; }
    t.at++; t.left = t.left.filter((x) => x !== k); coolTone(t.at + 1); spBuzz(5); if (t.left.length === 1) { t.at++; t.left = []; } if (!t.left.length) coolDone(!t.miss); else renderSpiele();
  };
  return el('div', { class: 'card cool-play' }, el('h2', {}, q[0]), el('ol', { class: 'cool-slots' }, t.items.map((_, i) => slot(i))), t.done ? coolFoot(c) : el('div', { class: 'cool-chips' }, t.left.map((k) => el('button', { class: 'btn', onclick: (e) => pick(k, e) }, t.items[k][0]))));
}
function coolPair(c, t, q) {
  const box = el('div', { class: 'cool-pairs' }), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), btns = { l: {}, r: {} }; svg.setAttribute('aria-hidden', 'true');
  const cols = ['#30b0c7', '#5856d6', '#ff9500', '#34c759', '#ff2d55'], mid = (side, k) => { const a = box.getBoundingClientRect(), b = btns[side][k].getBoundingClientRect(); return [side === 'l' ? b.right - a.left - 3 : b.left - a.left + 3, b.top - a.top + b.height / 2]; };
  const curve = (p, z, col, cls) => `<path class="${cls || ''}" pathLength="1" d="M${p[0]} ${p[1]} C${(p[0] + z[0]) / 2} ${p[1]} ${(p[0] + z[0]) / 2} ${z[1]} ${z[0]} ${z[1]}" stroke="${col}"/>`;
  const draw = (drag) => { if (!box.isConnected) return; svg.innerHTML = t.ok.map((k, i) => curve(mid('l', k), mid('r', k), cols[k % 5], i === t.ok.length - 1 && t.fresh ? 'neu' : '')).join('') + (drag ? curve(...drag, '#9a98a8') : ''); };
  const sel = (side, k) => { t.sel = side && { side, k }; for (const s of ['l', 'r']) for (const [i, b] of Object.entries(btns[s])) b.classList.toggle('sel', !!t.sel && t.sel.side === s && t.sel.k === Number(i)); };
  const join = (a, b) => { sel(null); if (a !== b) { t.miss++; coolTone(0); coolShake(btns.l[a]); coolShake(btns.r[b]); draw(); return; } t.ok.push(a); t.fresh = true; coolTone(t.ok.length + 1); spBuzz(5); for (const s of ['l', 'r']) { btns[s][a].disabled = true; btns[s][a].style.setProperty('--p', cols[a % 5]); btns[s][a].classList.add('ok'); } draw(); if (t.ok.length === t.ps.length) c.timer = setTimeout(() => { if (sp.cool === c) { t.fresh = false; coolDone(!t.miss); } }, 500); };
  const btn = (side, k) => {
    const ok = t.ok.includes(k), b = btns[side][k] = el('button', { class: `cool-pb ${ok ? 'ok' : ''}`, style: `--p:${cols[k % 5]}`, disabled: ok }, t.ps[k][side === 'l' ? 0 : 1]);
    b.addEventListener('pointerdown', (e) => {
      if (b.disabled) return; if (t.sel && t.sel.side !== side) { join(side === 'l' ? k : t.sel.k, side === 'l' ? t.sel.k : k); return; } sel(side, k); try { b.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
      const move = (ev) => { const a = box.getBoundingClientRect(); draw([mid(side, k), [ev.clientX - a.left, ev.clientY - a.top]]); };
      const up = (ev) => { b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); draw(); const o = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.cool-pb'), other = side === 'l' ? 'r' : 'l', hit = Object.entries(btns[other]).find(([, n]) => n === o); if (ev.type === 'pointerup' && hit && !o.disabled) join(side === 'l' ? k : Number(hit[0]), side === 'l' ? Number(hit[0]) : k); };
      b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    });
    b.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (t.sel && t.sel.side !== side) join(side === 'l' ? k : t.sel.k, side === 'l' ? t.sel.k : k); else sel(side, k); });
    return b;
  };
  box.append(svg, el('div', {}, t.l.map((k) => btn('l', k))), el('div', {}, t.r.map((k) => btn('r', k)))); requestAnimationFrame(() => draw());
  if (window.ResizeObserver) new ResizeObserver(() => draw()).observe(box);
  return el('div', { class: 'card cool-play' }, el('h2', {}, q[0]), box, t.done ? coolFoot(c) : el('p', { class: 'muted small cool-tip' }, 'Zieh eine Linie oder tipp beide nacheinander an.'));
}
function coolOdd(c, t, q) {
  return el('div', { class: 'card cool-play' }, el('h2', {}, 'Was passt nicht dazu?'), el('div', { class: 'cool-odd' }, t.opts.map((o, i) => el('button', { class: `cool-bub ${o.length > 11 ? 'lang' : ''} ${t.done ? (o === q[0] ? 'weg' : 'ok') : ''}`, style: `--d:${-i * 1.3}s`, disabled: t.done, onclick: (e) => { if (o === q[0]) { coolTone(5); spBuzz(6); coolDone(!t.miss); } else { t.miss++; coolTone(0); coolShake(e.currentTarget); } } }, el('span', {}, o)))),
    t.done ? coolFoot(c, q[4]) : null);
}
function coolGuess(c, t, q) {
  const [txt, lo, hi, val, unit, step, info] = q, f = (v) => `${unit || hi > 2100 || hi < 1000 ? Number(v).toLocaleString('de-DE') : v}${unit ? ` ${unit}` : ''}`, pc = (v) => (v - lo) / (hi - lo) * 100, out = el('output', { class: 'ui-num cool-val' }, f(t.v)), fill = el('i', { style: `width:${pc(t.v)}%` }), off = Math.abs(t.v - val) / (hi - lo);
  const range = el('input', { type: 'range', min: lo, max: hi, step, value: t.v, disabled: t.done, 'aria-label': txt, oninput: (e) => { t.v = Number(e.target.value); out.textContent = f(t.v); fill.style.width = `${pc(t.v)}%`; } });
  return el('div', { class: 'card cool-play' }, el('h2', {}, txt), out, el('div', { class: 'cool-range' }, el('span', { class: 'cool-track' }, fill), range, t.done ? el('span', { class: 'cool-mark', style: `left:${pc(val)}%` }, el('b', {}, f(val))) : null), el('div', { class: 'cool-ends' }, el('span', {}, f(lo)), el('span', {}, f(hi))),
    t.done ? coolFoot(c, `${off <= 0.02 ? 'Fast genau! ' : off <= 0.1 ? 'Richtig nah dran. ' : ''}${info}`) : el('button', { class: 'btn primary', onclick: () => { const o = Math.abs(t.v - val) / (hi - lo); coolTone(o <= 0.1 ? 6 : 3); coolDone(o <= 0.1); } }, 'Auflösen'));
}
function coolStar(c, t, q) {
  const box = el('div', { class: `cool-sky ${t.done ? 'done' : ''}` }), pts = t.pts, line = pts.slice(0, t.at), d = line.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
  box.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 37 + 11) % 100}" cy="${(i * 61 + 5) % 100}" r="${i % 5 ? 0.25 : 0.45}" fill="#fff" opacity=".6"/>`).join('')}${t.done ? `<path class="cool-fig" d="${d} Z"/>` : line.length > 1 ? `<path class="cool-ln" d="${d}"/><path class="cool-ln neu" pathLength="1" d="M${line[line.length - 2].x} ${line[line.length - 2].y} L${line[line.length - 1].x} ${line[line.length - 1].y}"/>` : ''}</svg>`;
  for (const p of [...pts, ...(t.done ? [] : t.wrong)]) box.append(el('button', { class: `cool-st ${p.i < t.at ? 'on' : ''}`, style: `left:${p.x}%;top:${p.y}%`, disabled: t.done || p.i < t.at, onclick: (e) => { if (p.i !== t.at) { t.miss++; coolTone(0); coolShake(e.currentTarget); return; } t.at++; coolTone(t.at); spBuzz(5); if (t.at === pts.length) coolDone(!t.miss); else renderSpiele(); } }, String(p.n)));
  return el('div', { class: 'card cool-play' }, el('h2', {}, t.done ? q[0] : t.txt), box, t.done ? coolFoot(c) : null);
}
// 5 Atemzüge: 4 Sekunden ein, 2 halten, 6 aus
function coolBreath(c, t) {
  const ring = el('div', { class: 'cool-ring' }), word = el('b', {}, 'Mach es dir bequem'), cnt = el('p', { class: 'muted' }, '5 Atemzüge, etwa eine Minute'), fox = el('span', { class: 'cool-fox' }); fox.append(spFlix('happy').cloneNode()); ring.append(el('i', {}), el('i', {}), fox);
  const alive = () => sp.cool === c && ring.isConnected;
  const phase = (k, n) => { if (!alive()) return; if (n >= 5) { coolNext(); return; } const [w, s, sc] = [['Einatmen', 4, 1], ['Halten', 2, 1], ['Ausatmen', 6, 0.55]][k]; word.textContent = w; cnt.textContent = `Atemzug ${n + 1} von 5`; ring.style.setProperty('--s', `${s}s`); ring.style.setProperty('--sc', sc); if (k !== 1) coolTone(k ? 0 : 3); c.timer = setTimeout(() => phase((k + 1) % 3, n + (k === 2 ? 1 : 0)), s * 1000); };
  const go = el('button', { class: 'btn primary', onclick: () => { go.remove(); t.run = true; phase(0, 0); } }, 'Starten');
  return el('div', { class: 'card cool-play cool-breath' }, ring, word, cnt, go);
}
