/* Mehr Fragen für Physik, Informatik, Chemie und Biologie, in allen Fragetypen aus quizarten.js */
'use strict';

const q2W = (text, ans, info) => ({ type: 'wahr', text, ans, info });
const q2N = (text, ans, unit, info, o = {}) => ({ type: 'tippen', num: true, text, ans, unit, info, ...o });
const q2T = (text, ans, info, accept = []) => ({ type: 'tippen', text, ans, accept, info });
const q2M = (text, ans, wrong, info) => ({ type: 'mehrfach', text, ans, opts: [...ans, ...wrong], info });
const q2O = (text, items, info) => ({ type: 'ordnen', text, items, info });
const q2P = (text, pairs, info) => ({ type: 'paare', text, pairs, info });
const q2S = (text, obj, info) => ({ type: 'sortieren', text, groups: Object.keys(obj), items: Object.entries(obj).flatMap(([g, l]) => l.map((x) => [x, g])), info });
const q2E = (text, min, max, step, ans, tol, unit, info) => ({ type: 'schaetzen', text, min, max, step, ans, tol, unit, info });
// Auswahlfrage mit gerechnetem Ergebnis
const q2C = (text, ans, wrong, unit, info) => { const f = (v) => `${wzN(v)}${unit ? ` ${unit}` : ''}`; const w = [...new Set(wrong.map(f))].filter((x) => x !== f(ans)); for (let k = 2; w.length < 3; k++) { const x = f(ans * k + k); if (!w.includes(x) && x !== f(ans)) w.push(x); } return { text, ans: f(ans), opts: fq.mix([f(ans), ...w.slice(0, 3)]), info }; };
// Teil in einer Bio-Abbildung antippen
const q2Pic = (id) => () => { const d = BIO_DIA.find((x) => x.id === id), P = d.parts.filter((p) => !p.deco), p = fq.pick(P); return { type: 'antippen', text: `Tippe im Bild auf: ${p.name}`, pic: `<svg viewBox="${d.vb}" class="bd-svg" role="img" aria-label="${d.name}">${d.parts.map((x) => (x.deco ? x.svg : `<g data-a="${x.id}">${x.svg}</g>`)).join('')}</svg>`, ans: p.id, names: Object.fromEntries(P.map((x) => [x.id, x.name])), info: p.info }; };

/* =====================  PHYSIK  ===================== */
wzMore('physik', 'stoffe', PH.stoffe, [
  ['Warum beschlägt im Winter die Brille, wenn du ins Haus kommst?', 'Wasserdampf kondensiert am kalten Glas', ['Das Glas schwitzt durch die Wärme', 'Schnee auf dem Glas verdampft', 'Die Luft im Haus wird flüssig'], 'Die warme Luft kühlt am Glas ab und kann weniger Wasserdampf halten.'],
  ['Du lässt eine volle Glasflasche Wasser im Gefrierfach liegen. Was passiert?', 'Sie platzt, weil Eis mehr Platz braucht', ['Sie schrumpft, weil Eis kleiner ist', 'Nichts, Glas hält alles aus', 'Das Wasser bleibt unter Druck flüssig'], 'Wasser dehnt sich beim Gefrieren um etwa 9 % aus.'],
  ['Warum haben Brücken Lücken mit Metallkämmen in der Fahrbahn?', 'Damit sie sich bei Hitze ausdehnen können', ['Damit Regenwasser schneller abläuft', 'Damit Autos langsamer fahren müssen', 'Damit man sie leichter abbauen kann'], 'Eine 100 m lange Stahlbrücke wird im Sommer mehrere Zentimeter länger.'],
  q2O('Ordne nach der Beweglichkeit der Teilchen, die unbeweglichsten zuerst.', ['Eis', 'Wasser', 'Wasserdampf'], 'Fest, flüssig, gasförmig: Die Teilchen werden immer freier.'),
  q2P('Welcher Übergang gehört dazu?', [['fest zu flüssig', 'Schmelzen'], ['flüssig zu fest', 'Erstarren'], ['flüssig zu gasförmig', 'Verdampfen'], ['gasförmig zu flüssig', 'Kondensieren']], 'Jeder Übergang hat einen eigenen Namen.'),
  q2W('Wasser verdunstet auch bei 20 °C.', true, 'Verdunsten geht bei jeder Temperatur, nur langsamer. Darum trocknet Wäsche auch ohne Kochen.'),
  q2W('Beim Schmelzen bleibt die Temperatur von Eis bei 0 °C, bis alles geschmolzen ist.', true, 'Die Wärme wird gebraucht, um die Teilchen aus dem Gitter zu lösen.'),
  () => { const v = m4Ri(2, 9) * 10, d = m4R(4), [n, r] = [['Eisen', 7.9], ['Gold', 19.3], ['Aluminium', 2.7], ['Holz', 0.6]][d]; return q2C(`Ein Würfel aus ${n} hat ${v} cm³. Dichte: ${wzN(r)} g/cm³. Welche Masse hat er?`, v * r, [v / r, v + r, v * r * 10, v * r / 2], 'g', `Masse = Dichte · Volumen = ${wzN(r)} · ${v}`); },
  ['Zwei Kugeln sind gleich groß, eine ist aus Blei, eine aus Holz. Warum ist die Bleikugel schwerer?', 'Blei hat eine größere Dichte als Holz', ['Blei hat ein größeres Volumen als Holz', 'Blei wird stärker vom Erdmagnetfeld gezogen', 'Holz enthält gar keine Teilchen, nur Luft'], 'Dichte sagt, wie viel Masse in einen Kubikzentimeter passt.'],
  q2S('Schwimmt es in Wasser oder geht es unter?', { schwimmt: ['Eiswürfel', 'Kerze', 'Kork'], 'geht unter': ['Münze', 'Kieselstein', 'Goldring'] }, 'Alles mit kleinerer Dichte als 1 g/cm³ schwimmt.'),
]);
wzMore('physik', 'magnet', PH.magnet, [
  q2S('Zieht ein Magnet das an?', { ja: ['Büroklammer', 'Eisennagel', 'Kühlschranktür'], nein: ['Alufolie', 'Kupferdraht', 'Goldring', 'Radiergummi'] }, 'Nur Eisen, Nickel, Kobalt und einige Mischungen werden stark angezogen, nicht jedes Metall.'),
  ['Du hast zwei gleiche Eisenstäbe, nur einer ist ein Magnet. Wie findest du ihn ohne Hilfsmittel?', 'Mit einem Ende die Mitte des anderen berühren', ['Beide aneinander reiben, bis es warm wird', 'Beide hinlegen und abwarten, welcher rollt', 'Beide wiegen, der Magnet ist leichter'], 'In der Mitte ist ein Magnet fast wirkungslos. Zieht das Ende von Stab A die Mitte von B an, ist A der Magnet.'],
  q2W('Der magnetische Südpol der Erde liegt in der Nähe des geografischen Nordpols.', true, 'Der Nordpol der Kompassnadel wird von einem Südpol angezogen.'),
  q2W('Ein Magnet wirkt auch durch Papier und Wasser hindurch.', true, 'Nur Eisen schirmt das Feld gut ab.'),
  ['Was passiert mit einem Nagel, der an einem Magneten hängt?', 'Er wird selbst vorübergehend magnetisch', ['Er verliert einen Teil seiner Masse', 'Er wird elektrisch aufgeladen', 'Er bekommt nur einen Nordpol'], 'Darum kann er noch einen zweiten Nagel festhalten.'],
  q2M('Wo steckt ein Magnet drin?', ['Lautsprecher', 'Elektromotor', 'Kompass'], ['Glühlampe', 'Thermometer'], 'Fast alles, was sich mit Strom bewegt, braucht Magnete.'),
  ['Warum darf eine Bankkarte mit Magnetstreifen nicht neben starke Magnete?', 'Die gespeicherten Daten werden durcheinandergebracht', ['Der Kunststoff wird weich und verformt sich', 'Die Karte wird schwer und klebt fest', 'Der Magnet verliert dadurch seine Kraft'], 'Im Streifen stecken winzige magnetisierte Bereiche.'],
  q2P('Was passiert?', [['Nord und Nord', 'Abstoßung'], ['Nord und Süd', 'Anziehung'], ['Magnet und Eisen', 'Eisen wird immer angezogen'], ['Magnet und Kupfer', 'nichts zu merken']], 'Unmagnetisches Eisen wird von beiden Polen angezogen.'),
  ['Zugvögel finden ihren Weg auch bei bedecktem Himmel. Was hilft ihnen dabei?', 'Sie spüren das Magnetfeld der Erde', ['Sie hören das Meer über tausend Kilometer', 'Sie riechen den Nordpol', 'Sie folgen den Funkmasten'], 'Rotkehlchen haben vermutlich sogar einen Kompass im Auge.'],
]);
wzMore('physik', 'strom1', PH.strom1, [
  ['Zwei Lampen leuchten in Reihe. Eine brennt durch. Was macht die andere?', 'Sie geht auch aus', ['Sie leuchtet gleich hell weiter', 'Sie leuchtet doppelt so hell', 'Sie flackert ein bisschen'], 'In der Reihenschaltung ist der Kreis unterbrochen.'],
  ['Du schaltest im Zimmer das Licht aus, der Fernseher läuft weiter. Warum?', 'Die Geräte sind parallel geschaltet', ['Die Geräte sind in Reihe geschaltet', 'Der Fernseher hat einen Akku', 'Licht braucht keinen Stromkreis'], 'Jedes Gerät hat seinen eigenen Weg.'],
  q2S('Leitet es Strom oder nicht?', { leitet: ['Kupferdraht', 'Bleistiftmine', 'Salzwasser', 'Alufolie'], 'leitet nicht': ['Glas', 'Gummi', 'Trockenes Holz'] }, 'Auch Graphit und Salzwasser leiten, darum nie mit nassen Händen an Steckdosen.'),
  q2O('Bring den Weg des Stroms in die richtige Reihenfolge.', ['Pluspol der Batterie', 'Schalter', 'Lampe', 'Minuspol der Batterie'], 'Die technische Stromrichtung geht von Plus nach Minus.'),
  q2W('In einer Lampe wird Strom verbraucht, darum kommt weniger zurück.', false, 'Es fließt gleich viel Strom hinein und heraus. Verbraucht (umgewandelt) wird Energie.'),
  ['Warum sitzt ein Vogel sicher auf einer Hochspannungsleitung?', 'Er berührt nur ein Kabel, es gibt keinen Kreis', ['Seine Füße sind aus Gummi', 'Hochspannung wirkt nur auf Menschen', 'In der Leitung fließt gerade kein Strom'], 'Würde er zwei Kabel oder den Mast berühren, wäre es tödlich.'],
  ['Was ist die Aufgabe einer Sicherung?', 'Sie unterbricht den Kreis bei zu viel Strom', ['Sie speichert Strom für den Notfall', 'Sie macht den Strom billiger', 'Sie erhöht die Spannung im Haus'], 'Sonst würden die Leitungen heiß und könnten brennen.'],
  q2M('Was tust du bei einem Stromunfall?', ['Strom abschalten', 'Notruf 112 wählen'], ['Die Person sofort wegziehen', 'Wasser darübergießen'], 'Fass die Person nie an, solange der Strom noch an ist, sonst bekommst du ihn auch.'),
  q2E('Welche Spannung hat eine Haushaltssteckdose?', 0, 400, 10, 230, 15, 'V', 'In Europa sind es 230 V. Spielzeug läuft meist mit weniger als 24 V.'),
  q2P('Was wandelt elektrische Energie worin um?', [['Lampe', 'Licht'], ['Toaster', 'Wärme'], ['Ventilator', 'Bewegung'], ['Klingel', 'Schall']], 'Fast immer entsteht nebenbei Wärme.'),
]);
wzMore('physik', 'optik1', PH.optik1, [
  ['Du siehst einen Blitz und hörst 6 Sekunden später den Donner. Wie weit ist das Gewitter weg?', 'etwa 2 km', ['etwa 200 m', 'etwa 6 km', 'etwa 20 km'], 'Schall braucht für 1 km rund 3 Sekunden, das Licht ist sofort da.'],
  ['Warum siehst du ein rotes T-Shirt rot?', 'Es wirft vor allem rotes Licht zurück', ['Es verschluckt vor allem rotes Licht', 'Es leuchtet selbst in roter Farbe', 'Deine Augen färben es rot ein'], 'Die anderen Farben werden verschluckt.'],
  ['Du beleuchtest ein grünes Blatt nur mit rotem Licht. Wie sieht es aus?', 'fast schwarz', ['leuchtend grün', 'leuchtend rot', 'weiß'], 'Das Blatt wirft fast nur Grün zurück, und Grün ist im Licht nicht enthalten.'],
  q2S('Leuchtet es selbst oder wird es nur beleuchtet?', { 'leuchtet selbst': ['Sonne', 'Glühwürmchen', 'Kerze', 'Stern'], 'wird beleuchtet': ['Mond', 'Spiegel', 'Reflektor'] }, 'Der Mond wirft nur Sonnenlicht zurück.'),
  q2O('Ordne die Farben des Regenbogens von außen nach innen.', ['Rot', 'Orange', 'Gelb', 'Grün', 'Blau', 'Violett'], 'Rot wird am wenigsten gebrochen und liegt außen.'),
  ['Dein Schatten ist mittags kurz und abends lang. Warum?', 'Weil die Sonne abends tiefer steht', ['Weil die Sonne abends kleiner ist', 'Weil das Licht abends langsamer ist', 'Weil du abends größer bist'], 'Je flacher das Licht, desto länger der Schatten.'],
  q2W('Bei Neumond steht der Mond zwischen Erde und Sonne.', true, 'Wir schauen dann auf seine unbeleuchtete Seite.'),
  q2N('Licht trifft mit einem Einfallswinkel von 35° auf einen Spiegel. Wie groß ist der Ausfallswinkel?', 35, '°', 'Einfallswinkel und Ausfallswinkel sind immer gleich groß.'),
  ['Wie groß muss ein Wandspiegel mindestens sein, damit du dich ganz siehst?', 'halb so groß wie du', ['genauso groß wie du', 'doppelt so groß wie du', 'ein Viertel so groß wie du'], 'Wegen des Reflexionsgesetzes reicht die halbe Körpergröße, egal wie weit du weggehst.'],
  ['Warum gibt es nicht jeden Monat eine Sonnenfinsternis?', 'Die Mondbahn ist etwas gekippt', ['Der Mond ist oft zu dunkel', 'Die Sonne ist manchmal aus', 'Die Erde dreht sich zu schnell'], 'Meist läuft der Mond von uns aus gesehen über oder unter der Sonne vorbei.'],
]);
wzMore('physik', 'akustik', PH.akustik, [
  ['Eine Gitarrensaite wird fester gespannt. Was passiert mit dem Ton?', 'Er wird höher', ['Er wird tiefer', 'Er wird nur lauter', 'Er bleibt gleich'], 'Straffere Saiten schwingen schneller.'],
  ['In einem Film explodiert ein Raumschiff mit lautem Knall. Was stimmt daran nicht?', 'Im Weltall gibt es keinen Schall', ['Im Weltall ist Schall viel leiser', 'Schall ist dort schneller als Licht', 'Explosionen sind immer lautlos'], 'Ohne Luft gibt es keine Teilchen, die den Schall weitertragen.'],
  q2O('Ordne nach der Schallgeschwindigkeit, das Langsamste zuerst.', ['Luft', 'Wasser', 'Stahl'], 'Etwa 340, 1500 und 5000 Meter pro Sekunde: Je fester die Teilchen verbunden sind, desto schneller.'),
  q2O('Ordne nach der Lautstärke, das Leiseste zuerst.', ['Flüstern', 'Gespräch', 'Staubsauger', 'Rockkonzert', 'Düsenflugzeug'], 'Etwa 30, 60, 75, 110 und 130 Dezibel.'),
  q2E('Ab welcher Lautstärke kann dauerhafter Lärm das Gehör schädigen?', 20, 140, 5, 85, 8, 'dB', 'Ab etwa 85 dB braucht man bei der Arbeit Gehörschutz.'),
  () => { const s = m4Ri(2, 8); return q2C(`Du rufst gegen eine Felswand und hörst das Echo nach ${s} Sekunden. Wie weit ist sie weg? (340 m/s)`, 170 * s, [340 * s, 340 / s, 85 * s], 'm', `Der Schall läuft hin und zurück: 340 · ${s} : 2`); },
  q2P('Wer hört oder nutzt was?', [['Fledermaus', 'Ultraschall zum Jagen'], ['Elefant', 'Infraschall über Kilometer'], ['Mensch', '20 bis 20.000 Hertz'], ['Arzt', 'Ultraschallbild']], 'Ultraschall ist zu hoch, Infraschall zu tief für unser Ohr.'),
  q2W('Wenn du lauter singst, wird automatisch auch der Ton höher.', false, 'Lautstärke hängt von der Amplitude ab, Tonhöhe von der Frequenz.'),
  ['Warum hören ältere Menschen hohe Töne oft nicht mehr?', 'Die Haarzellen für hohe Töne gehen zuerst kaputt', ['Ihr Trommelfell wird mit dem Alter größer', 'Hohe Töne werden mit den Jahren langsamer', 'Ihre Ohrmuscheln fangen weniger Luft ein'], 'Sie sitzen ganz vorn in der Hörschnecke und wachsen nicht nach.'],
]);
wzMore('physik', 'mech1', PH.mech1, [
  () => { const F = m4Ri(2, 9) * 100, a = m4Ri(2, 5), l = 2 * a; return q2C(`Eine Kiste (${F} N) liegt 1 m vom Drehpunkt eines Hebels. Du drückst ${l} m entfernt. Welche Kraft brauchst du?`, F / l, [F, F * l, F / a, F - l], 'N', `Kraft · Kraftarm = Last · Lastarm, also ${F} · 1 : ${l}`); },
  () => { const n = m4R(2) ? 4 : 2, m = m4Ri(3, 9) * 8; return q2C(`Ein Flaschenzug mit ${n} tragenden Seilen hebt ${m} kg. Welche Kraft brauchst du ungefähr? (10 N/kg)`, (m * 10) / n, [m * 10, m * 10 * n, m / n, (m * 10) / n + 100], 'N', `${m * 10} N verteilt auf ${n} Seile`); },
  ['Warum ist eine Türklinke so weit weg vom Scharnier?', 'Der lange Hebel spart Kraft', ['Der lange Hebel spart Weg', 'Das Scharnier würde sonst rosten', 'Damit die Tür leichter wird'], 'Drück die Tür mal direkt neben dem Scharnier auf.'],
  ['Eine Astronautin wiegt auf der Erde 60 kg. Welche Masse hat sie auf dem Mond?', '60 kg', ['10 kg', '360 kg', '0 kg'], 'Die Masse bleibt gleich. Nur die Gewichtskraft ist auf dem Mond sechsmal kleiner.'],
  q2S('Ist Reibung hier erwünscht oder störend?', { erwünscht: ['Fahrradbremse', 'Schuhsohle', 'Autoreifen'], störend: ['Kugellager', 'Fahrradkette', 'Schlittenkufe'] }, 'Darum gibt es Gummi auf der einen und Öl auf der anderen Seite.'),
  q2N('Eine Feder dehnt sich bei 2 N um 3 cm. Wie weit dehnt sie sich bei 6 N?', 9, 'cm', 'Dreifache Kraft, dreifache Dehnung (hookesches Gesetz).'),
  q2M('Was ist ein Hebel?', ['Schere', 'Nussknacker', 'Schubkarre', 'Wippe'], ['Trinkglas', 'Kerze'], 'Alle haben einen Drehpunkt.'),
  q2W('Mit einer schiefen Ebene spart man Arbeit.', false, 'Man spart nur Kraft. Dafür ist der Weg länger, die Arbeit bleibt gleich.'),
  ['Warum sinkt man mit Schneeschuhen weniger ein?', 'Die Gewichtskraft verteilt sich auf mehr Fläche', ['Die Gewichtskraft wird durch sie kleiner', 'Sie sind wärmer als normale Schuhe', 'Sie sind mit Luft gefüllt und schweben'], 'Druck ist Kraft pro Fläche.'],
  () => { const m = m4Ri(2, 9), g = m4R(2); return q2C(`Welche Gewichtskraft hat ein Rucksack mit ${m} kg auf ${g ? 'dem Mond (1,6 N/kg)' : 'der Erde (10 N/kg)'}?`, m * (g ? 1.6 : 10), [m, m * 100, m + 10, m / 2], 'N', 'Gewichtskraft = Masse · Ortsfaktor'); },
]);
wzMore('physik', 'waerme', PH.waerme, [
  ['Eine Metallstange und ein Holzstab liegen im selben Zimmer. Warum fühlt sich das Metall kälter an?', 'Es leitet die Wärme deiner Hand schneller weg', ['Es hat eine niedrigere Temperatur', 'Es zieht die Kälte aus der Luft an', 'Es speichert Kälte aus der letzten Nacht'], 'Beide haben genau Zimmertemperatur.'],
  q2P('Wie wird die Wärme übertragen?', [['Sonne zur Erde', 'Strahlung'], ['Topfboden zum Griff', 'Leitung'], ['warme Luft steigt auf', 'Strömung']], 'Drei Arten: Leitung, Strömung, Strahlung.'),
  q2S('Guter oder schlechter Wärmeleiter?', { gut: ['Kupfer', 'Silber', 'Aluminium'], schlecht: ['Luft', 'Wolle', 'Styropor', 'Holz'] }, 'Eingeschlossene Luft ist der beste billige Dämmstoff.'),
  q2N('Wie viel Grad Celsius sind 300 Kelvin (gerundet: 273 abziehen)?', 27, '°C', '300 − 273 = 27.'),
  ['Du mischst 1 Liter Wasser mit 20 °C und 1 Liter mit 60 °C. Welche Temperatur entsteht?', '40 °C', ['80 °C', '60 °C', '30 °C'], 'Bei gleichen Mengen liegt sie genau in der Mitte.'],
  ['Warum kühlt Schwitzen?', 'Beim Verdunsten nimmt der Schweiß Wärme mit', ['Schweiß ist kälter als die Luft', 'Schweiß schirmt die Sonne ab', 'Schweiß stoppt die Durchblutung'], 'Verdunsten kostet Energie, und die kommt aus deiner Haut.'],
  q2W('Eine Decke würde einen Schneemann im Sommer schneller schmelzen lassen.', false, 'Sie dämmt nur. Beim Schneemann hält sie die Wärme draußen.'),
  ['Warum weht am Meer tagsüber oft Wind vom Wasser zum Land?', 'Das Land erwärmt sich schneller, dort steigt Luft auf', ['Das Wasser erwärmt sich schneller als das Land', 'Die Wellen schieben die Luft vor sich her', 'Der Mond zieht die Luft zur Küste'], 'Wasser braucht viel mehr Energie, um warm zu werden.'],
  q2E('Welche Temperatur hat ein gesunder Mensch im Körperinneren?', 30, 45, 0.5, 37, 0.5, '°C', 'Etwa 37 °C. Ab 38 °C spricht man von Fieber.'),
]);
wzMore('physik', 'bewegung', PH.bewegung, [
  () => { const v = m4Ri(4, 13) * 10, h = m4Ri(2, 5); return q2N(`Ein Zug fährt ${h} Stunden lang mit ${v} km/h. Wie weit kommt er?`, v * h, 'km', `Weg = Geschwindigkeit · Zeit = ${v} · ${h}`); },
  () => { const m = m4Ri(3, 15) * 2; return q2N(`Rechne um: ${m} m/s sind wie viele km/h?`, wzN(m * 3.6, 1), 'km/h', 'Von m/s zu km/h malnehmen mit 3,6.', { accept: [String(m * 3.6)] }); },
  () => { const a = m4Ri(2, 6), t = m4Ri(3, 8); return q2C(`Ein Motorrad beschleunigt aus dem Stand ${t} Sekunden lang mit ${a} m/s². Wie schnell ist es dann?`, a * t, [a + t, a * t * 2, t - a > 0 ? t - a : a * t + 5], 'm/s', `v = a · t = ${a} · ${t}`); },
  ['Im Zeit-Weg-Diagramm ist die Linie waagerecht. Was macht das Auto?', 'Es steht', ['Es fährt gleich schnell', 'Es wird schneller', 'Es fährt rückwärts'], 'Der Weg ändert sich nicht, obwohl Zeit vergeht.'],
  ['Hammer und Feder fallen auf dem Mond gleichzeitig. Was kommt zuerst an?', 'Beide gleichzeitig', ['Der Hammer', 'Die Feder', 'Sie schweben beide'], 'Ohne Luft fallen alle Körper gleich schnell. Apollo 15 hat es 1971 vorgeführt.'],
  () => { const v = m4Ri(3, 13) * 10; return q2C(`Faustformel: Wie lang ist der Bremsweg bei ${v} km/h auf trockener Straße?`, (v / 10) ** 2, [(v / 10) * 3, v, (v / 10) ** 2 * 2], 'm', `(${v} : 10)² = ${(v / 10) ** 2}`); },
  q2O('Ordne nach der Geschwindigkeit, das Langsamste zuerst.', ['Fußgänger', 'Radfahrer', 'Gepard', 'Rennwagen', 'Schall'], 'Etwa 5, 20, 110, 350 und 1235 km/h.'),
  ['Du fährst 10 km mit 10 km/h hin und mit 30 km/h zurück. Wie schnell warst du im Schnitt?', '15 km/h', ['20 km/h', '25 km/h', '40 km/h'], '20 km in 1 h + 20 min. Man darf nicht einfach die Mitte nehmen, weil du hin länger unterwegs bist.'],
  q2W('Auch Bremsen ist eine Beschleunigung.', true, 'Physikalisch ist es eine negative Beschleunigung.'),
]);
wzMore('physik', 'energie', PH.energie, [
  () => { const P = m4R(2) ? 2000 : 1000, m = m4R(2) ? 30 : 15; return q2C(`Ein Föhn mit ${P} W läuft ${m} Minuten. Wie viele kWh braucht er?`, ((P / 1000) * m) / 60, [(P / 1000) * m, P / m, ((P / 1000) * m) / 6], 'kWh', `${P / 1000} kW · ${m / 60} h`.replace('.', ',')); },
  () => { const m = m4Ri(2, 9), h = m4Ri(2, 9); return q2C(`Du hebst ${m} kg um ${h} m hoch. Wie viel Lageenergie bekommt es? (10 N/kg)`, m * h * 10, [m * h, m + h, m * h * 100], 'J', `E = m · g · h = ${m} · 10 · ${h}`); },
  ['Ein Auto fährt doppelt so schnell. Seine Bewegungsenergie ist dann …', 'viermal so groß', ['doppelt so groß', 'gleich groß', 'achtmal so groß'], 'E = ½ · m · v². Darum sind Unfälle bei 100 viel schlimmer als bei 50.'],
  q2S('Erneuerbar oder nicht?', { erneuerbar: ['Sonne', 'Wind', 'Wasserkraft', 'Erdwärme'], 'nicht erneuerbar': ['Kohle', 'Erdgas', 'Uran'] }, 'Kohle und Gas brauchten Millionen Jahre zum Entstehen.'),
  q2O('Bring die Energieumwandlungen im Kohlekraftwerk in die richtige Reihenfolge.', ['chemische Energie', 'Wärme', 'Bewegung der Turbine', 'elektrische Energie'], 'Nur etwa 40 % kommen am Ende als Strom an.'),
  ['Wo ist die Bewegungsenergie einer Schaukel am größten?', 'am tiefsten Punkt', ['am höchsten Punkt', 'genau in der Mitte des Aufstiegs', 'überall gleich'], 'Dort ist die ganze Lageenergie in Bewegung umgewandelt.'],
  q2W('Ein Perpetuum mobile, das ewig Energie liefert, könnte man mit genug Technik bauen.', false, 'Es würde gegen die Energieerhaltung verstoßen. Patentämter prüfen solche Anträge gar nicht mehr.'),
  q2P('Welche Energieform steckt darin?', [['Tafel Schokolade', 'chemische Energie'], ['gespannter Bogen', 'Spannenergie'], ['Stausee', 'Lageenergie'], ['rollender Ball', 'Bewegungsenergie']], 'Energie lässt sich speichern.'),
  ['Ein Aufzug und eine Person bringen dieselbe Last in den 3. Stock, der Aufzug ist schneller. Was unterscheidet sich?', 'die Leistung', ['die Arbeit', 'die Lageenergie am Ende', 'die Masse der Last'], 'Leistung ist Arbeit pro Zeit. Die Arbeit ist gleich.'],
]);
wzMore('physik', 'ohm', PH.ohm, [
  () => { const R = m4Ri(2, 12), I = m4Ri(2, 6), k = m4R(3); return k === 0 ? q2N(`R = ${R} Ω, I = ${I} A. Wie groß ist die Spannung?`, R * I, 'V', 'U = R · I') : k === 1 ? q2N(`U = ${R * I} V, R = ${R} Ω. Wie groß ist die Stromstärke?`, I, 'A', 'I = U : R') : q2N(`U = ${R * I} V, I = ${I} A. Wie groß ist der Widerstand?`, R, 'Ω', 'R = U : I'); },
  () => { const a = m4Ri(2, 9) * 10, b = m4Ri(2, 9) * 10; return q2N(`Widerstände ${a} Ω und ${b} Ω in Reihe. Wie groß ist der Gesamtwiderstand?`, a + b, 'Ω', 'In Reihe wird addiert.'); },
  () => { const [a, b, r] = fq.pick([[6, 3, 2], [12, 6, 4], [20, 5, 4], [30, 60, 20], [12, 4, 3], [10, 15, 6]]); return q2C(`Widerstände ${a} Ω und ${b} Ω sind parallel geschaltet. Wie groß ist der Gesamtwiderstand?`, r, [a + b, (a + b) / 2, Math.abs(a - b)], 'Ω', `1 : R = 1 : ${a} + 1 : ${b}. Er ist immer kleiner als der kleinste Einzelwiderstand.`); },
  () => { const P = m4Ri(1, 10) * 230; return q2C(`Ein Gerät mit ${P} W hängt an 230 V. Welcher Strom fließt?`, P / 230, [P * 230, P / 23, 230 / (P / 230)], 'A', `I = P : U = ${P} : 230`); },
  ['Zwei gleiche Lampen in Reihe an 12 V. Welche Spannung liegt an jeder?', '6 V', ['12 V', '24 V', '3 V'], 'In der Reihenschaltung teilt sich die Spannung auf.'],
  ['Zwei gleiche Lampen parallel an 12 V. Welche Spannung liegt an jeder?', '12 V', ['6 V', '24 V', '3 V'], 'Parallel bekommt jede die volle Spannung.'],
  ['Du steckst viele Geräte in eine Mehrfachsteckdose. Warum ist das gefährlich?', 'Die Ströme addieren sich und das Kabel wird heiß', ['Die Spannung steigt mit jedem Gerät an', 'Der Widerstand wird unendlich groß', 'Die Geräte nehmen sich den Strom weg'], 'Parallel geschaltete Geräte sinken gemeinsam im Widerstand, darum steigt der Strom.'],
  q2W('Ein dicker Draht hat einen größeren Widerstand als ein dünner aus demselben Material.', false, 'Umgekehrt: Im dicken Draht haben die Elektronen mehr Platz.'),
  q2P('Welche Einheit gehört dazu?', [['Spannung', 'Volt'], ['Stromstärke', 'Ampere'], ['Widerstand', 'Ohm'], ['Leistung', 'Watt']], 'Alle vier sind nach Forschern benannt.'),
]);
wzMore('physik', 'atom', PH.atom, [
  () => { const n = m4Ri(2, 4), N = 800, T = fq.pick([5, 8, 30]); return q2N(`${N} Atome, Halbwertszeit ${T} Jahre. Wie viele sind nach ${T * n} Jahren noch da?`, N / 2 ** n, 'Atome', `${n} Halbwertszeiten: ${N} wird ${n}-mal halbiert.`); },
  q2P('Wodurch wird die Strahlung gestoppt?', [['Alpha', 'Blatt Papier'], ['Beta', 'wenige Millimeter Alublech'], ['Gamma', 'dicke Bleiwand']], 'Alphastrahlung ist außen harmlos, im Körper aber besonders gefährlich.'),
  q2S('Kernspaltung oder Kernfusion?', { Kernspaltung: ['Atomkraftwerk', 'Uran-235', 'Kettenreaktion'], Kernfusion: ['Sonne', 'Wasserstoff zu Helium', '100 Millionen Grad auf der Erde nötig'] }, 'Spaltung teilt schwere, Fusion verschmilzt leichte Kerne.'),
  ['Ein Kern sendet ein Alphateilchen aus. Wie ändert sich die Protonenzahl?', 'Sie sinkt um 2', ['Sie sinkt um 4', 'Sie steigt um 1', 'Sie bleibt gleich'], 'Ein Alphateilchen hat 2 Protonen und 2 Neutronen.'],
  ['Was passiert beim Beta-Minus-Zerfall im Kern?', 'Ein Neutron wird zu Proton und Elektron', ['Ein Proton fliegt aus dem Kern heraus', 'Der Kern teilt sich in zwei Hälften', 'Zwei Kerne verschmelzen miteinander'], 'Das Element rückt im Periodensystem eins weiter.'],
  q2M('Wie schützt man sich vor Strahlung?', ['Abstand halten', 'Aufenthalt kurz halten', 'Abschirmung nutzen'], ['Viel Wasser trinken', 'Fenster öffnen'], 'Die drei großen A: Abstand, Aufenthaltszeit, Abschirmung.'),
  q2W('Auch ohne Kernkraftwerke sind wir ständig natürlicher Strahlung ausgesetzt.', true, 'Sie kommt aus dem Boden (Radon), aus dem All und sogar aus Bananen.'),
  ['Eine Mumie enthält noch ein Viertel des Kohlenstoff-14. Wie alt ist sie ungefähr? (Halbwertszeit 5730 Jahre)', '11.460 Jahre', ['5.730 Jahre', '2.865 Jahre', '22.920 Jahre'], 'Ein Viertel heißt zwei Halbwertszeiten.'],
]);
wzMore('physik', 'newton', PH.newton, [
  () => { const m = m4Ri(2, 9) * 10, a = m4Ri(2, 5); return m4R(2) ? q2N(`Welche Kraft beschleunigt ${m} kg mit ${a} m/s²?`, m * a, 'N', 'F = m · a') : q2N(`Auf ${m} kg wirkt eine Kraft von ${m * a} N. Wie groß ist die Beschleunigung?`, a, 'm/s²', 'a = F : m'); },
  ['Eine Mücke knallt gegen die Autoscheibe. Welche Kraft ist größer?', 'Beide Kräfte sind gleich groß', ['Die Kraft auf die Mücke', 'Die Kraft auf die Scheibe', 'Es wirkt nur eine Kraft'], 'Actio gleich Reactio. Die Mücke hat nur viel weniger Masse und wird darum stärker abgebremst.'],
  ['Du sitzt im Bus, er bremst plötzlich. Warum kippst du nach vorn?', 'Dein Körper behält seine Geschwindigkeit bei', ['Eine Kraft zieht dich nach vorn', 'Die Luft im Bus schiebt dich', 'Die Schwerkraft wird kurz größer'], 'Trägheit: Der Gurt muss dich mit abbremsen.'],
  ['Wie kommt eine Rakete im leeren Weltall voran?', 'Sie stößt Gas nach hinten aus', ['Sie stößt sich an der Luft ab', 'Sie segelt auf der Schwerkraft', 'Sie wird vom Mond gezogen'], 'Das Gas drückt die Rakete nach vorn, Luft ist dafür nicht nötig.'],
  q2P('Welches newtonsche Gesetz steckt dahinter?', [['Gurt im Auto', 'Trägheit'], ['voller Wagen fährt schwerer an', 'F = m · a'], ['Ruderboot stößt sich vom Wasser ab', 'Actio = Reactio']], 'Alle drei erlebst du jeden Tag.'),
  () => { const m1 = m4Ri(2, 5), v = m4Ri(2, 6), m2 = m1; return q2C(`Ein Wagen (${m1} kg, ${v * 2} m/s) stößt auf einen gleich schweren stehenden. Beide bleiben zusammen. Wie schnell sind sie?`, v, [v * 2, v * 4, v / 2], 'm/s', `Der Impuls bleibt gleich: ${m1} · ${v * 2} = ${m1 + m2} · ${v}`); },
  q2W('Ohne Kraft bleibt jeder bewegte Körper irgendwann von selbst stehen.', false, 'Er bleibt nur wegen der Reibung stehen. Im All fliegt eine Sonde ohne Motor ewig weiter.'),
  ['Warum haben Autos Knautschzonen?', 'Sie verlängern die Bremszeit und senken die Kraft', ['Sie machen das Auto leichter und schneller', 'Sie erhöhen die Kraft auf den Motor', 'Sie sparen beim Bauen viel Geld'], 'Gleiche Änderung der Geschwindigkeit, mehr Zeit, weniger Kraft.'],
  ['Der Abstand zweier Himmelskörper verdoppelt sich. Wie ändert sich die Anziehung?', 'Sie wird viermal kleiner', ['Sie wird halb so groß', 'Sie bleibt gleich', 'Sie wird achtmal kleiner'], 'Sie sinkt mit dem Quadrat des Abstands.'],
]);
wzMore('physik', 'induktion', PH.induktion, [
  () => { const n = m4Ri(2, 9) * 100, k = fq.pick([2, 5, 10]); return q2N(`Trafo: ${n} Windungen vorn, ${n * k} hinten. Vorn liegen 12 V an. Welche Spannung kommt hinten heraus?`, 12 * k, 'V', 'Die Spannungen verhalten sich wie die Windungszahlen.'); },
  ['Ein Magnet liegt still in einer Spule. Welche Spannung entsteht?', 'keine', ['eine kleine, dauerhafte', 'eine große, dauerhafte', 'genau 230 V'], 'Nur ein Feld, das sich ändert, erzeugt Spannung.'],
  q2M('Was erhöht die Induktionsspannung?', ['schnellere Bewegung', 'mehr Windungen', 'stärkerer Magnet'], ['dünnere Isolierung', 'Magnet länger liegen lassen'], 'Entscheidend ist, wie schnell sich das Feld in der Spule ändert.'),
  q2W('Ein Trafo funktioniert auch mit Gleichstrom aus einer Batterie.', false, 'Er braucht ein Feld, das sich ständig ändert, also Wechselstrom.'),
  ['Eine Induktionsplatte bleibt fast kalt, der Topf wird heiß. Warum?', 'Im Topfboden entstehen Wirbelströme', ['Die Platte schickt heiße Luft hinein', 'Der Topf hat einen eigenen Akku', 'Das Glas leitet Wärme besonders gut'], 'Darum funktionieren nur magnetische Töpfe.'],
  q2S('Generator oder Motor?', { Generator: ['Fahrraddynamo', 'Windrad', 'Wasserturbine'], Motor: ['Ventilator', 'E-Bike-Antrieb', 'Mixer'] }, 'Der Aufbau ist fast gleich, nur die Richtung der Umwandlung ist umgekehrt.'),
  ['Lenzsche Regel: Der Strom, der durch Induktion entsteht, …', 'wirkt seiner Ursache entgegen', ['verstärkt seine Ursache', 'fließt immer nach Norden', 'ist immer gleich groß'], 'Darum fällt ein Magnet in einem Kupferrohr ganz langsam.'],
  ['Wie lädt eine elektrische Zahnbürste ohne Metallkontakt?', 'Mit zwei Spulen und einem Wechselfeld', ['Mit Licht aus dem Badezimmer', 'Mit Wärme aus der Hand', 'Mit einem Dauermagneten im Stiel'], 'Genau wie beim kabellosen Laden des Handys.'],
  q2N('Unser Wechselstrom hat 50 Hz. Wie oft wechselt er pro Sekunde die Richtung?', 100, 'mal', 'Pro Schwingung zweimal.'),
]);
wzMore('physik', 'schwing', PH.schwing, [
  () => { const T = fq.pick([0.1, 0.2, 0.5, 0.25, 0.05]); return q2N(`Eine Schwingung dauert ${wzN(T)} s. Wie groß ist die Frequenz?`, 1 / T, 'Hz', 'f = 1 : T'); },
  () => { const f = fq.pick([170, 340, 680, 85]); return q2C(`Wie lang ist eine Schallwelle mit ${f} Hz in Luft? (340 m/s)`, 340 / f, [340 * f, f / 340 + 1, 340 / f * 10], 'm', `λ = c : f = 340 : ${f}`); },
  ['Eine Brücke gerät in Gefahr, wenn viele Menschen im Gleichschritt gehen. Warum?', 'Resonanz: Der Takt trifft die Eigenfrequenz', ['Dispersion: Die Schritte trennen sich auf', 'Reflexion: Der Boden wirft Schall zurück', 'Interferenz: Alle Schritte löschen sich aus'], 'Die Schwingung schaukelt sich immer höher.'],
  q2S('Längswelle oder Querwelle?', { Längswelle: ['Schall', 'Stoß durch eine Kette Waggons'], Querwelle: ['Licht', 'Seilwelle', 'La-Ola-Welle'] }, 'Längs: hin und her in Laufrichtung. Quer: senkrecht dazu.'),
  ['Ein Krankenwagen fährt an dir vorbei. Was passiert mit dem Ton?', 'Er wird plötzlich tiefer', ['Er wird plötzlich höher', 'Er bleibt gleich hoch', 'Er verstummt kurz'], 'Beim Wegfahren werden die Wellen auseinandergezogen (Doppler-Effekt).'],
  q2O('Ordne das elektromagnetische Spektrum, die längste Welle zuerst.', ['Radiowellen', 'Mikrowellen', 'Infrarot', 'sichtbares Licht', 'UV', 'Röntgen'], 'Je kürzer die Welle, desto mehr Energie.'),
  ['Ein Pendel wird viermal so lang. Wie ändert sich die Schwingungsdauer?', 'Sie verdoppelt sich', ['Sie vervierfacht sich', 'Sie bleibt gleich', 'Sie halbiert sich'], 'T wächst mit der Wurzel aus der Länge.'],
  q2W('Bei einer Welle wandern die Teilchen vom Sender bis zu dir.', false, 'Nur die Energie wandert. Die Teilchen schwingen am Ort hin und her.'),
  ['Kopfhörer mit Geräuschunterdrückung senden …', 'eine genau umgekehrte Welle', ['einen sehr lauten Ton', 'gar nichts, sie dämmen nur', 'dieselbe Welle noch einmal'], 'Berg trifft auf Tal, beide löschen sich aus.'],
]);
wzMore('physik', 'quanten', PH.quanten, [
  ['Beim Fotoeffekt machst du das rote Licht heller, aber kein Elektron löst sich. Was hilft?', 'Licht mit höherer Frequenz', ['noch helleres rotes Licht', 'länger warten', 'eine dickere Metallplatte'], 'Ein einzelnes Photon muss genug Energie haben, die Anzahl hilft nicht.'],
  q2O('Ordne nach der Energie eines Photons, die kleinste zuerst.', ['Infrarot', 'Rot', 'Grün', 'Blau', 'UV'], 'Höhere Frequenz bedeutet mehr Energie.'),
  ['Man schießt Elektronen einzeln durch einen Doppelspalt. Was entsteht nach langer Zeit?', 'ein Muster aus vielen Streifen', ['genau zwei Streifen', 'ein einziger Punkt', 'gar nichts Sichtbares'], 'Jedes Elektron verhält sich wie eine Welle und überlagert sich mit sich selbst.'],
  ['Was passiert mit dem Streifenmuster, wenn man misst, durch welchen Spalt jedes Elektron geht?', 'Es verschwindet', ['Es wird schärfer', 'Es wird bunter', 'Es ändert sich nicht'], 'Die Messung zerstört die Überlagerung.'],
  q2W('Schrödingers Katze war ein echter Versuch mit einer lebenden Katze.', false, 'Es war ein Gedankenexperiment von 1935, das zeigen sollte, wie seltsam die Quantenphysik ist.'),
  ['Ein Zwilling reist fast mit Lichtgeschwindigkeit ins All und zurück. Wer ist danach älter?', 'der Zwilling auf der Erde', ['der gereiste Zwilling', 'beide gleich alt', 'das ist reiner Zufall'], 'Bewegte Uhren gehen langsamer, mit Atomuhren im Flugzeug nachgemessen.'],
  q2M('Wo steckt Quantenphysik drin?', ['Laser', 'Computerchip', 'LED', 'MRT beim Arzt'], ['Fahrradkette', 'Kompassnadel aus dem Mittelalter'], 'Ohne sie gäbe es kein Smartphone.'),
  () => { const l = fq.pick([310, 620, 248, 496]); return q2C(`Welche Energie hat ein Photon mit ${l} nm? (E = 1240 : λ in eV)`, 1240 / l, [l / 1240 + 1, 1240 - l, 12400 / l], 'eV', `1240 : ${l}`); },
  ['Warum merkt man nichts von der Wellenlänge eines fliegenden Fußballs?', 'Sie ist unvorstellbar winzig', ['Sie ist unvorstellbar riesig', 'Bälle bestehen nicht aus Atomen', 'Nur Licht kann eine Welle sein'], 'λ = h : (m · v). Bei großer Masse bleibt fast nichts übrig.'],
]);
wzMore('physik', 'astro', PH.astro, [
  q2O('Ordne die Planeten von der Sonne aus.', ['Merkur', 'Venus', 'Erde', 'Mars', 'Jupiter', 'Saturn'], 'Danach kommen noch Uranus und Neptun.'),
  q2S('Gesteinsplanet oder Gasriese?', { Gesteinsplanet: ['Merkur', 'Venus', 'Mars', 'Erde'], Gasriese: ['Jupiter', 'Saturn'] }, 'Uranus und Neptun nennt man Eisriesen.'),
  ['Auf der Nordhalbkugel ist im Januar Winter, obwohl die Erde der Sonne am nächsten ist. Warum?', 'Die Nordhalbkugel ist von der Sonne weggeneigt', ['Die Sonne strahlt im Winter schwächer', 'Der Mond verdeckt einen Teil des Lichts', 'Die Erde dreht sich im Winter langsamer'], 'Die Sonnenstrahlen kommen flacher an und die Tage sind kürzer.'],
  ['Warum sehen wir immer dieselbe Seite des Mondes?', 'Er dreht sich genauso schnell, wie er umläuft', ['Er dreht sich überhaupt nicht', 'Die andere Seite ist immer dunkel', 'Er ist auf der Rückseite unsichtbar'], 'Beides dauert rund 27 Tage. Die Rückseite bekommt genauso viel Sonne.'],
  q2O('Ordne nach der Größe, das Kleinste zuerst.', ['Mond', 'Erde', 'Jupiter', 'Sonne', 'Milchstraße', 'Universum'], 'In die Sonne würde die Erde mehr als eine Million Mal passen.'),
  q2W('Man kann vom Mond aus mit bloßem Auge die Chinesische Mauer sehen.', false, 'Sie ist lang, aber viel zu schmal. Das ist ein bekanntes Märchen.'),
  ['Wodurch entstehen Ebbe und Flut?', 'vor allem durch die Anziehung des Mondes', ['vor allem durch starken Wind', 'durch schmelzendes Polareis', 'durch die Wärme der Sonne'], 'Die Sonne hilft mit. Stehen beide in einer Linie, gibt es eine Springflut.'],
  q2E('Wie lange war das Licht des Polarsterns zu uns unterwegs (ungefähr)?', 0, 1000, 10, 430, 90, 'Jahre', 'Du siehst ihn so, wie er vor rund 430 Jahren war.'),
  q2O('Ordne den Lebenslauf eines Sterns wie der Sonne.', ['Gaswolke', 'junger Stern', 'Hauptreihenstern', 'Roter Riese', 'Weißer Zwerg'], 'Unsere Sonne hat noch rund 5 Milliarden Jahre.'),
  ['Astronauten schweben in der Raumstation. Warum?', 'Sie fallen ständig um die Erde herum', ['Dort oben gibt es keine Schwerkraft', 'Der Mond hebt die Schwerkraft auf', 'Die Luft in der Station trägt sie'], 'In 400 km Höhe wirken noch rund 90 % der Schwerkraft.'],
]);

/* =====================  INFORMATIK  ===================== */
wzMore('informatik', 'computer', IF_Q.computer, [
  q2S('Hardware oder Software?', { Hardware: ['Maus', 'Bildschirm', 'Grafikkarte'], Software: ['Browser', 'Betriebssystem', 'Spiel'] }, 'Software besteht aus Befehlen, anfassen kannst du sie nicht.'),
  q2S('Eingabe oder Ausgabe?', { Eingabe: ['Tastatur', 'Mikrofon', 'Kamera'], Ausgabe: ['Lautsprecher', 'Drucker', 'Kopfhörer'] }, 'Ein Touchscreen ist übrigens beides.'),
  q2O('Ordne die Speichergrößen, die kleinste zuerst.', ['Byte', 'Kilobyte', 'Megabyte', 'Gigabyte', 'Terabyte'], 'Jede Stufe ist rund tausendmal größer.'),
  ['Dein Computer stürzt ab, der Aufsatz war nicht gespeichert. Warum ist er weg?', 'Er lag nur im Arbeitsspeicher', ['Er lag nur auf der Festplatte', 'Der Bildschirm hat ihn gelöscht', 'Die Tastatur war zu langsam'], 'Der Arbeitsspeicher vergisst ohne Strom alles.'],
  ['Du willst viele Fotos dauerhaft aufbewahren. Was brauchst du mehr davon?', 'Speicherplatz auf der SSD', ['Arbeitsspeicher (RAM)', 'einen schnelleren Prozessor', 'einen größeren Bildschirm'], 'SSD und Festplatte behalten Daten auch ohne Strom.'],
  q2P('Wozu dient das Teil?', [['Prozessor', 'rechnet und führt Befehle aus'], ['Arbeitsspeicher', 'merkt sich, was gerade offen ist'], ['Festplatte', 'speichert dauerhaft'], ['Grafikkarte', 'berechnet Bilder']], 'Die wichtigsten Teile im Gehäuse.'),
  q2N('Ein Foto braucht 4 MB. Wie viele passen auf 1 GB (rechne mit 1000 MB)?', 250, 'Fotos', '1000 : 4 = 250.'),
  ['Was hilft, wenn der Computer mit vielen offenen Programmen langsam wird?', 'einige Programme schließen', ['den Bildschirm heller stellen', 'die Maus schneller bewegen', 'die Lautstärke senken'], 'Dann wird Arbeitsspeicher frei.'],
  q2M('Welche sind Betriebssysteme?', ['Windows', 'Android', 'Linux', 'iOS'], ['Word', 'Google', 'Minecraft'], 'Das Betriebssystem startet zuerst und verwaltet alles andere.'),
  q2W('Auch in Autos, Waschmaschinen und Ampeln stecken Computer.', true, 'Man nennt sie eingebettete Systeme.'),
  q2T('Wie heißt die Tastenkombination zum Kopieren unter Windows?', 'Strg+C', 'Einfügen geht mit Strg+V. Am Mac ist es die Befehlstaste.', ['Strg C', 'Strg + C', 'Ctrl+C', 'Ctrl C', 'Ctrl + C']),
  q2O('Was passiert nach dem Einschalten?', ['Strom fließt', 'Startprogramm prüft die Bauteile', 'Betriebssystem wird geladen', 'Anmeldebildschirm erscheint'], 'Dieser Vorgang heißt Booten.'),
]);
wzMore('informatik', 'internet', IF_Q.internet, [
  ['Welche Nachricht ist am wahrscheinlichsten Phishing?', '„Ihr Konto wird in 2 Stunden gesperrt, hier klicken“', ['„Hast du die Mathe-Hausaufgabe für morgen?“', '„Die Stadtbücherei hat am Montag geschlossen.“', '„Oma fragt, wann ihr am Sonntag kommt.“'], 'Druck, Angst und ein Link: typische Zeichen.'],
  ['Welches Passwort ist am sichersten?', 'Lampe-Tiger-Suppe-Mond', ['Passwort123!', 'Fussball2024', 'qwertz987'], 'Vier zufällige Wörter sind lang und trotzdem leicht zu merken.'],
  q2M('Was solltest du tun, wenn dich jemand im Netz bedrängt?', ['Screenshots machen', 'die Person blockieren', 'mit einem Erwachsenen sprechen'], ['dich allein mit der Person treffen', 'zurück beleidigen'], 'Hilfe gibt es auch kostenlos bei der Nummer gegen Kummer: 116 111.'),
  ['Ein Fremder im Spiel-Chat fragt nach deiner Schule. Was machst du?', 'nichts verraten und die Person melden', ['nur den Ort nennen, nicht den Namen', 'eine falsche Schule aufschreiben', 'erst nach seinem Alter fragen'], 'Aus kleinen Angaben lässt sich viel zusammensetzen.'],
  q2W('Was du einmal ins Internet stellst, kannst du immer vollständig löschen.', false, 'Andere können es längst kopiert oder abfotografiert haben.'),
  q2W('Ein Schloss-Symbol im Browser bedeutet, dass die Seite garantiert ehrlich ist.', false, 'Es zeigt nur, dass die Verbindung verschlüsselt ist. Auch Betrüger können das haben.'),
  ['Wo gibt der echte Link zu einer Bank am besten Auskunft?', 'direkt vor der Endung, z. B. sparkasse.de', ['ganz am Anfang, z. B. sparkasse.xyz.ru', 'ganz am Ende hinter dem Schrägstrich', 'in der Farbe des Links'], 'Bei „sparkasse.login-hilfe.ru“ gehört die Seite zu login-hilfe.ru.'],
  q2S('Darfst du das veröffentlichen?', { ja: ['dein selbst gemaltes Bild', 'ein Foto von einem Baum', 'Musik mit freier Lizenz'], 'nur mit Erlaubnis': ['Foto deiner Freundin', 'Bild von einer fremden Webseite', 'Lied aus den Charts'] }, 'Menschen haben ein Recht am eigenen Bild, Künstler ein Urheberrecht.'),
  ['Wie prüfst du am besten, ob eine Nachricht stimmt?', 'mehrere unabhängige Quellen vergleichen', ['auf die Anzahl der Likes schauen', 'nachsehen, ob ein Bild dabei ist', 'Freunde im Chat abstimmen lassen'], 'Auch Bilder und Videos können gefälscht sein.'],
  ['Warum solltest du für jedes Konto ein anderes Passwort nehmen?', 'Ein geklautes öffnet sonst alle Konten', ['Der Browser wird dadurch schneller', 'Gleiche Passwörter sind verboten', 'Man vergisst sie dann seltener'], 'Ein Passwort-Manager merkt sie sich für dich.'],
  q2P('Was bedeutet das Wort?', [['Spam', 'unerwünschte Massen-Mails'], ['Cookie', 'kleine Datei, die sich etwas merkt'], ['Malware', 'Schadprogramm'], ['Update', 'neue Version, schließt oft Lücken']], 'Updates solltest du nie lange aufschieben.'),
]);
wzMore('informatik', 'algo1', IF_Q.algo1, [
  q2O('Schreib einen Algorithmus zum Zähneputzen.', ['Zahnbürste nehmen', 'Zahnpasta auftragen', 'zwei Minuten putzen', 'Mund ausspülen', 'Bürste abwaschen'], 'Ein Algorithmus braucht eine eindeutige Reihenfolge.'),
  ['Ein Roboter soll ein Quadrat laufen. Was ist am kürzesten?', '4-mal: vor, rechts drehen', ['2-mal: vor, rechts drehen', '4-mal: vor, vor', '8-mal: rechts drehen'], 'Eine Schleife spart viele gleiche Befehle.'],
  q2N('Ein Programm wiederholt 5-mal: „geh 3 Schritte, geh 1 Schritt zurück“. Wie weit bist du am Ende?', 10, 'Schritte', '5 · (3 − 1) = 10.'),
  q2N('Wie oft wird der innere Befehl ausgeführt: „Wiederhole 4-mal: wiederhole 6-mal: hüpfe“?', 24, 'mal', 'Geschachtelte Schleifen werden malgenommen.'),
  () => { const k = m4Ri(4, 10), n = 2 ** k; return q2N(`In einer sortierten Liste mit ${n} Einträgen halbierst du bei jedem Schritt. Nach wie vielen Schritten ist nur noch einer übrig?`, k, 'Schritte', `${n} lässt sich ${k}-mal halbieren.`); },
  () => { const L = fq.mix([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), a = [...L]; for (let i = 0; i < 3; i++) if (a[i] > a[i + 1]) [a[i], a[i + 1]] = [a[i + 1], a[i]]; const w = [[...L].sort((x, y) => x - y), [...L].reverse(), L, [L[1], L[0], L[3], L[2]], [L[3], ...L.slice(0, 3)], [...L.slice(1), L[0]]].map((x) => x.join(' ')).filter((x) => x !== a.join(' ')); return { text: `Bubblesort läuft einmal von links nach rechts über ${L.join(' ')}. Wie sieht die Liste danach aus?`, ans: a.join(' '), opts: fq.mix([a.join(' '), ...[...new Set(w)].slice(0, 3)]), info: 'Benachbarte Zahlen werden getauscht, wenn die linke größer ist. Die größte wandert so ganz nach rechts.' }; },
  q2S('Schleife oder Verzweigung?', { Schleife: ['Rühre, bis der Teig glatt ist', 'Wiederhole 10 Liegestütze', 'Solange Müll da ist, sammle auf'], Verzweigung: ['Wenn es regnet, nimm den Schirm', 'Falls rot, bleib stehen'] }, 'Schleifen wiederholen, Verzweigungen entscheiden.'),
  q2W('Jeder Algorithmus muss auf einem Computer laufen.', false, 'Auch ein Kochrezept oder das schriftliche Teilen ist ein Algorithmus.'),
  ['Ein Programm läuft endlos und reagiert nicht mehr. Was ist wahrscheinlich passiert?', 'Die Bedingung der Schleife wird nie falsch', ['Der Algorithmus hat zu wenige Schritte', 'Die Verzweigung wurde richtig gebaut', 'Das Programm wurde zu oft gespeichert'], 'Das nennt man eine Endlosschleife.'],
  ['Was ist an diesem Rezept kein guter Algorithmus: „Backe den Kuchen, bis er gut ist“?', 'Der Schritt ist nicht eindeutig', ['Der Schritt ist viel zu kurz', 'Es fehlt eine Zahl am Anfang', 'Kuchen kann man nicht programmieren'], 'Ein Computer braucht eine klare Bedingung, z. B. 40 Minuten.'],
  q2M('Welche Eigenschaften hat ein guter Algorithmus?', ['eindeutig', 'endlich', 'ausführbar'], ['zufällig', 'möglichst lang'], 'Jeder Schritt muss klar sein, und er muss irgendwann fertig werden.'),
]);
wzMore('informatik', 'daten', IF_Q.daten, [
  () => { const n = m4Ri(5, 31); return q2N(`Welche Dezimalzahl ist die Binärzahl ${n.toString(2)}?`, n, '', `Stellenwerte: ${[...n.toString(2)].map((b, i, a) => (b === '1' ? 2 ** (a.length - 1 - i) : null)).filter(Boolean).join(' + ')} = ${n}`); },
  () => { const n = m4Ri(5, 31); return q2T(`Schreib ${n} als Binärzahl.`, n.toString(2), `${[...n.toString(2)].map((b, i, a) => (b === '1' ? 2 ** (a.length - 1 - i) : null)).filter(Boolean).join(' + ')} = ${n}`); },
  () => { const k = m4Ri(3, 7); return q2N(`Wie viele verschiedene Werte passen in ${k} Bit?`, 2 ** k, 'Werte', `2${sup(k)} = ${2 ** k}`); },
  () => { const n = m4Ri(17, 250), h = n.toString(16).toUpperCase(); return q2N(`Welche Dezimalzahl ist hexadezimal ${h}?`, n, '', `${parseInt(h[0], 16)} · 16 + ${parseInt(h[1], 16)}`); },
  () => { const a = m4Ri(2, 7), b = m4Ri(2, 7); return q2T(`Rechne binär: ${a.toString(2)} + ${b.toString(2)}`, (a + b).toString(2), `${a} + ${b} = ${a + b}. Merke: 1 + 1 = 10, also 0 hin und 1 im Übertrag.`); },
  ['Welche Farbe ist in RGB (255, 255, 0)?', 'Gelb', ['Grün', 'Rot', 'Weiß'], 'Rotes und grünes Licht ergeben zusammen Gelb.'],
  ['Welche Farbe ist in RGB (0, 0, 0)?', 'Schwarz', ['Weiß', 'Grau', 'Rot'], 'Alle drei Farben sind aus.'],
  ['Du hängst an eine Binärzahl rechts eine 0 an. Was passiert mit ihrem Wert?', 'Er verdoppelt sich', ['Er wird zehnmal so groß', 'Er bleibt gleich', 'Er halbiert sich'], 'Aus 101 (5) wird 1010 (10).'],
  q2N('Ein Bild ist 100 mal 200 Pixel groß, jeder Pixel braucht 3 Byte. Wie viele Byte sind das?', 60000, 'Byte', '100 · 200 · 3.', { accept: ['60.000'] }),
  ['Du speicherst ein Foto als JPG statt als PNG. Was passiert?', 'Es wird kleiner, verliert aber Details', ['Es wird größer und schärfer', 'Es wird automatisch schwarz-weiß', 'Gar nichts, nur der Name ändert sich'], 'JPG komprimiert mit Verlust, PNG ohne.'],
  q2T('Verkürze mit Lauflängen: AAAABBB', '4A3B', 'Statt jedes Zeichens speichert man Anzahl und Zeichen.', ['4a3b', '4A 3B']),
  q2W('Ein Emoji ist für den Computer nur eine Zahl.', true, 'Im Unicode hat jedes Zeichen eine Nummer, das lachende Gesicht zum Beispiel 128512.'),
]);
wzMore('informatik', 'prog', IF_Q.prog, [
  () => { const a = m4Ri(2, 9), b = m4Ri(2, 9); return q2N(`Was steht am Ende in x? x = ${a}; x = x + ${b}; x = x * 2`, (a + b) * 2, '', `Erst ${a} + ${b} = ${a + b}, dann mal 2.`); },
  () => { const n = m4Ri(3, 6); return q2N(`s = 0, dann for i in range(${n}): s = s + i. Was ist s am Ende?`, (n * (n - 1)) / 2, '', `range(${n}) läuft von 0 bis ${n - 1}: ${Array.from({ length: n }, (_, i) => i).join(' + ')}`); },
  () => { const L = Array.from({ length: 4 }, () => m4Ri(2, 9)), i = m4R(4); return q2C(`Liste: z = [${L.join(', ')}]. Was ist z[${i}]?`, L[i], [L[(i + 3) % 4], L[(i + 1) % 4], i, L[i] + 1], '', `Gezählt wird ab 0, z[${i}] ist also der ${i + 1}. Eintrag.`); },
  () => { const a = m4Ri(10, 40), b = m4Ri(3, 7); return q2N(`Was ergibt ${a} % ${b} in Python?`, a % b, '', `% ist der Rest beim Teilen: ${a} = ${Math.floor(a / b)} · ${b} + ${a % b}`); },
  ['Was gibt print("Ha" * 3) in Python aus?', 'HaHaHa', ['Ha3', 'Ha Ha Ha', 'eine Fehlermeldung'], 'Text mal Zahl wiederholt den Text.'],
  ['Was ist der Unterschied zwischen = und == ?', '= weist einen Wert zu, == vergleicht', ['= vergleicht, == weist einen Wert zu', 'Es gibt keinen, beides ist gleich', '== ist nur für Texte erlaubt'], 'Diese Verwechslung ist einer der häufigsten Fehler.'],
  ['if x > 5 and x < 10: Für welchen Wert wird der Block ausgeführt?', 'x = 7', ['x = 5', 'x = 10', 'x = 12'], 'Beide Bedingungen müssen stimmen, 5 und 10 gehören nicht dazu.'],
  q2P('Welcher Datentyp passt?', [['42', 'int'], ['3.14', 'float'], ['"Hallo"', 'str'], ['True', 'bool']], 'So heißen sie in Python.'),
  q2O('Bau die Funktion richtig zusammen (sie berechnet das Doppelte und gibt es aus).', ['def doppelt(x):', '    y = 2 * x', '    return y', 'print(doppelt(4))'], 'Erst definieren, dann aufrufen.'),
  ['Du bekommst „IndexError: list index out of range“. Was ist los?', 'Du greifst auf einen Platz zu, den es nicht gibt', ['Du hast eine Klammer vergessen', 'Deine Liste enthält Texte statt Zahlen', 'Dein Computer hat keinen Speicher mehr'], 'Bei 3 Einträgen gibt es nur die Plätze 0, 1 und 2.'],
  ['Warum schreibt man Kommentare in den Code?', 'Damit Menschen ihn besser verstehen', ['Damit der Computer schneller rechnet', 'Damit das Programm mehr Platz hat', 'Damit keine Fehler mehr auftreten'], 'Der Computer überspringt sie. Oft helfen sie dir selbst nach ein paar Wochen.'],
  q2W('In Python ist die Einrückung (Leerzeichen am Anfang) egal.', false, 'Sie legt fest, was zur Schleife oder Bedingung gehört.'),
  q2N('def f(a, b): return a * b + 1. Was ergibt f(3, 4)?', 13, '', '3 · 4 + 1 = 13.'),
]);
wzMore('informatik', 'netz', IF_Q.netz, [
  q2O('Du tippst eine Adresse ein. Was passiert der Reihe nach?', ['DNS sucht die IP-Adresse', 'Browser schickt eine Anfrage', 'Server antwortet mit HTML', 'Browser zeichnet die Seite'], 'Das alles dauert meist unter einer Sekunde.'),
  ['Ein Router auf dem Weg fällt aus. Was passiert mit deinen Paketen?', 'Sie nehmen einen anderen Weg', ['Sie gehen immer verloren', 'Sie warten auf die Reparatur', 'Sie kommen zu dir zurück'], 'Das Netz hat viele Wege, das macht es robust.'],
  q2P('Wozu dient das Protokoll?', [['HTTPS', 'Webseiten verschlüsselt laden'], ['SMTP', 'E-Mails verschicken'], ['DNS', 'Namen in Adressen übersetzen'], ['DHCP', 'Geräten IP-Adressen geben']], 'Protokolle sind Regeln, auf die sich alle geeinigt haben.'),
  ['Warum haben Pakete eine Nummer?', 'Damit sie richtig zusammengesetzt werden', ['Damit sie schneller unterwegs sind', 'Damit der Server Geld verlangen kann', 'Damit niemand sie lesen kann'], 'Sie können in beliebiger Reihenfolge ankommen.'],
  ['Du siehst 192.168.0.12. Was ist das?', 'eine IP-Adresse im Heimnetz', ['eine öffentliche Webadresse', 'eine Telefonnummer', 'eine E-Mail-Adresse'], 'Adressen mit 192.168 gibt es in Millionen Haushalten, sie gelten nur zu Hause.'],
  () => { const g = m4Ri(1, 5), v = fq.pick([50, 100, 200]); return q2C(`Du lädst ${g} GB (= ${g * 8000} Megabit) mit ${v} Mbit/s. Wie lange dauert das?`, (g * 8000) / v, [(g * 1000) / v, g * v, (g * 8000) / v * 2], 's', `${g * 8000} : ${v}. Achtung: 1 Byte sind 8 Bit.`); },
  q2W('WLAN und Internet sind dasselbe.', false, 'WLAN ist nur die Funkverbindung zu deinem Router. Ist die Leitung nach draußen gestört, bringt volles WLAN nichts.'),
  ['Wie kommen Daten von Europa nach Amerika hauptsächlich?', 'durch Kabel auf dem Meeresgrund', ['über Satelliten im All', 'über Funkmasten auf Schiffen', 'mit Flugzeugen'], 'Etwa 99 % des Datenverkehrs zwischen Kontinenten läuft durch Seekabel.'],
  q2S('Client oder Server?', { Client: ['dein Browser', 'Mail-App auf dem Handy'], Server: ['Rechner mit den Webseiten', 'Rechner, der alle Spieler verbindet'] }, 'Der Client fragt an, der Server antwortet.'),
  ['Was bedeutet ein hoher Ping im Spiel?', 'Deine Eingaben kommen verzögert an', ['Dein Bildschirm ist zu dunkel', 'Du hast besonders viele Punkte', 'Deine Festplatte ist voll'], 'Ping ist die Zeit hin und zurück, gemessen in Millisekunden.'],
  q2T('Wie heißt die Fehlernummer, wenn eine Webseite nicht gefunden wird?', '404', 'Der Server ist da, aber diese Seite kennt er nicht.', ['Error 404', 'Fehler 404']),
]);
wzMore('informatik', 'logik', IF_Q.logik, [
  () => { const a = m4R(2), b = m4R(2), c = m4R(2), [n, f] = fq.pick([['(A UND B) ODER C', (a && b) || c], ['A UND (B ODER C)', a && (b || c)], ['NICHT A ODER B', !a || b], ['A XOR B', a !== b], ['NICHT (A UND C)', !(a && c)]]); return { type: 'wahr', text: `A = ${a}, B = ${b}, C = ${c}. Ergibt ${n} den Wert 1?`, ans: !!f, info: `Setz die Werte ein und rechne von innen nach außen. Ergebnis: ${f ? 1 : 0}.` }; },
  () => { const n = m4Ri(2, 5); return q2N(`Wie viele Zeilen hat eine Wahrheitstabelle mit ${n} Eingängen?`, 2 ** n, 'Zeilen', `Jeder Eingang verdoppelt: 2${sup(n)}`); },
  q2P('Welches Gatter passt zum Alltag?', [['Tresor mit zwei Schlüsseln', 'UND'], ['Klingel an zwei Türen', 'ODER'], ['Kühlschranklicht: Schalter gedrückt, Licht aus', 'NICHT'], ['Flurlicht mit zwei Schaltern', 'XOR']], 'Logik steckt in jedem Haus.'),
  ['Ein Auto piept, wenn der Motor läuft und der Gurt nicht zu ist. Welche Formel passt?', 'Motor UND NICHT Gurt', ['Motor ODER Gurt', 'NICHT Motor UND Gurt', 'Motor XOR Gurt'], 'Beides muss zutreffen.'],
  ['A ist wahr. Was weißt du über „A ODER B“?', 'Es ist wahr, egal was B ist', ['Es ist falsch, egal was B ist', 'Es hängt von B ab', 'Darüber weiß man nichts'], 'Eine wahre Seite reicht bei ODER.'],
  ['Was ist dasselbe wie NICHT (A ODER B)?', 'NICHT A UND NICHT B', ['NICHT A ODER NICHT B', 'A UND B', 'NICHT A ODER B'], 'De Morgan: Aus ODER wird UND, wenn man das NICHT hineinzieht.'],
  ['Mit welchem einzigen Gattertyp kann man alle anderen bauen?', 'NAND', ['UND', 'ODER', 'XOR'], 'NAND und NOR heißen darum universelle Gatter.'],
  ['Halbaddierer: Was liefert er bei 1 + 1?', 'Summe 0, Übertrag 1', ['Summe 1, Übertrag 0', 'Summe 1, Übertrag 1', 'Summe 2, Übertrag 0'], '1 + 1 ist binär 10.'],
  q2W('Aus „Wenn es regnet, ist die Straße nass“ folgt „Wenn die Straße nass ist, hat es geregnet“.', false, 'Es könnte auch jemand gegossen haben. Die Umkehrung gilt nicht automatisch.'),
  ['„Alle Schüler haben bestanden“ ist falsch. Was folgt daraus?', 'Mindestens einer hat nicht bestanden', ['Keiner hat bestanden', 'Genau einer hat nicht bestanden', 'Mehr als die Hälfte ist durchgefallen'], 'Das Gegenteil von „alle“ ist „mindestens einer nicht“.'],
  q2S('Ergibt es 1 oder 0?', { 1: ['1 UND 1', '1 ODER 0', 'NICHT 0'], 0: ['1 UND 0', '1 XOR 1', '0 ODER 0'] }, 'Die Grundregeln der Logikgatter.'),
]);
wzMore('informatik', 'krypto', IF_Q.krypto, [
  () => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', w = fq.pick(['HUND', 'MOND', 'BAUM', 'FISCH', 'WOLKE', 'TIGER', 'SONNE']), k = m4Ri(1, 5), c = [...w].map((x) => A[(A.indexOf(x) + k) % 26]).join(''); return m4R(2) ? q2T(`Verschlüssle ${w} mit Caesar, Verschiebung ${k}.`, c, `Jeder Buchstabe rückt ${k} weiter: ${w[0]} wird ${c[0]}.`) : q2T(`Entschlüssle ${c} (Caesar, Verschiebung ${k}).`, w, `Jeder Buchstabe rückt ${k} zurück: ${c[0]} wird ${w[0]}.`); },
  ['Ein langer Geheimtext enthält besonders oft den Buchstaben X. Wofür steht er im Deutschen vermutlich?', 'E', ['X', 'Q', 'Z'], 'E ist mit rund 17 % der häufigste Buchstabe. So knackt man einfache Verfahren.'],
  ['Du willst Lena etwas schicken, das nur Lena lesen kann. Womit verschlüsselst du?', 'mit Lenas öffentlichem Schlüssel', ['mit Lenas privatem Schlüssel', 'mit deinem privaten Schlüssel', 'mit deinem öffentlichen Schlüssel'], 'Nur ihr privater Schlüssel kann es wieder öffnen.'],
  ['Womit unterschreibt man digital?', 'mit dem eigenen privaten Schlüssel', ['mit dem eigenen öffentlichen Schlüssel', 'mit dem Schlüssel des Empfängers', 'mit einem eingescannten Foto'], 'Alle anderen können es mit dem öffentlichen Schlüssel prüfen.'],
  ['Warum speichern gute Webseiten nur den Hash deines Passworts?', 'Aus dem Hash kommt man nicht zurück', ['Der Hash ist leichter zu merken', 'Der Hash ist immer kürzer als vier Zeichen', 'Hashes sind gesetzlich verboten'], 'Selbst bei einem Datenklau liegt das Passwort nicht offen da.'],
  q2W('Ein sicheres Verfahren muss geheim gehalten werden, damit es sicher ist.', false, 'Nur der Schlüssel muss geheim sein (kerckhoffssches Prinzip). Gute Verfahren sind öffentlich und von vielen geprüft.'),
  q2N('Ein Zahlenschloss hat 4 Räder mit je 10 Ziffern. Wie viele Kombinationen gibt es?', 10000, '', '10 · 10 · 10 · 10.', { accept: ['10.000'] }),
  q2N('Ein Schlüssel wird um 1 Bit länger. Mit welcher Zahl wird die Anzahl der Möglichkeiten malgenommen?', 2, '', 'Darum sind 256 Bit unvorstellbar viel mehr als 128 Bit.'),
  q2S('Symmetrisch oder asymmetrisch?', { symmetrisch: ['Caesar', 'AES', 'ein gemeinsamer Schlüssel'], asymmetrisch: ['RSA', 'öffentlicher und privater Schlüssel'] }, 'In der Praxis kombiniert man beide.'),
  ['Was schützt ein „Salz“ beim Speichern von Passwörtern?', 'Gleiche Passwörter bekommen verschiedene Hashes', ['Das Passwort wird automatisch länger angezeigt', 'Der Server braucht weniger Strom', 'Nutzer müssen sich seltener anmelden'], 'Es ist ein zufälliger Zusatz. So helfen fertige Tabellen den Angreifern nicht.'],
  q2O('Ordne die Geheimschriften nach dem Alter, die älteste zuerst.', ['Caesar', 'Vigenère', 'Enigma', 'RSA'], 'Rund 50 v. Chr., 16. Jahrhundert, 1920er und 1977.'),
]);
wzMore('informatik', 'theorie', IF_Q.theorie, [
  q2O('Ordne die Laufzeiten, die schnellste zuerst.', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], 'Bei großen Eingaben liegen dazwischen Welten.'),
  ['Ein Verfahren mit O(n²) braucht für 1000 Daten 1 Sekunde. Wie lange für 10.000?', 'etwa 100 Sekunden', ['etwa 10 Sekunden', 'etwa 1000 Sekunden', 'etwa 2 Sekunden'], 'Zehnmal so viele Daten, 10² = 100-mal so lange.'],
  q2P('Welche Datenstruktur passt?', [['Tellerstapel', 'Stack'], ['Schlange an der Kasse', 'Queue'], ['Ordner in Ordnern', 'Baum'], ['Straßennetz', 'Graph']], 'Stack: zuletzt rein, zuerst raus. Queue: zuerst rein, zuerst raus.'),
  () => { const n = m4Ri(3, 6); return q2N(`f(0) = 1, f(n) = 2 · f(n − 1). Wie groß ist f(${n})?`, 2 ** n, '', `Jeder Aufruf verdoppelt: 2${sup(n)}`); },
  ['Was braucht jede Rekursion, damit sie nicht endlos läuft?', 'einen Basisfall', ['eine globale Variable', 'eine zweite Schleife', 'mindestens zwei Parameter'], 'Dort hört sie auf, sich selbst aufzurufen.'],
  () => { const a = m4Ri(1, 9), b = m4Ri(1, 9), c = m4Ri(1, 9); return q2C(`Stack: push(${a}), push(${b}), pop(), push(${c}), push(${a + 1}), pop(). Was liegt oben?`, c, [a, b, a + 1, c + 1], '', `${b} und ${a + 1} wurden wieder entfernt.`); },
  () => { const w = fq.pick(['aab', 'abab', 'bba', 'aabb', 'babab', 'abba']), n = [...w].filter((x) => x === 'a').length; return { type: 'wahr', text: `Ein Automat akzeptiert Wörter mit gerader Anzahl a. Akzeptiert er „${w}“?`, ans: n % 2 === 0, info: `„${w}“ enthält ${n}-mal a. Der Automat braucht nur zwei Zustände: gerade und ungerade.` }; },
  ['Mergesort zerlegt die Liste und fügt sortierte Teile zusammen. Wie heißt dieses Prinzip?', 'Teile und herrsche', ['Versuch und Irrtum', 'Zuletzt rein, zuerst raus', 'Ein Schritt nach dem anderen'], 'Divide and conquer: Viele kleine Probleme sind leichter als ein großes.'],
  q2W('Es gibt Probleme, die kein Computer lösen kann, egal wie schnell er ist.', true, 'Alan Turing hat das 1936 mit dem Halteproblem bewiesen.'),
  ['Was fragt „P = NP?“', 'Ist alles schnell Prüfbare auch schnell lösbar?', ['Sind alle Programme gleich schnell?', 'Kann ein Computer denken wie wir?', 'Gibt es unendlich viele Primzahlen?'], 'Auf die Antwort sind eine Million Dollar ausgesetzt.'],
  ['Eine Liste ist schon fast sortiert. Welches Verfahren ist dann besonders schnell?', 'Insertionsort', ['Selectionsort', 'Zufallssortieren', 'alle sind gleich schnell'], 'Es muss nur wenige Elemente ein Stück verschieben.'],
]);
wzMore('informatik', 'ki', IF_Q.ki, [
  ['Eine KI soll Hunde erkennen, hat aber nur Hunde im Schnee gesehen. Was lernt sie womöglich?', 'Schnee zu erkennen statt Hunde', ['Hunde besonders gut im Sommer zu erkennen', 'gar nichts, sie stürzt ab', 'automatisch auch Katzen zu erkennen'], 'KI findet das einfachste Muster, nicht unbedingt das gemeinte.'],
  ['Warum testet man eine KI mit Bildern, die sie noch nie gesehen hat?', 'Sonst könnte sie nur auswendig gelernt haben', ['Sonst wird das Training zu teuer', 'Alte Bilder darf man nicht zweimal nutzen', 'Neue Bilder sind immer leichter'], 'Auswendiglernen statt Verstehen heißt Überanpassung (Overfitting).'],
  q2P('Welche Lernart ist das?', [['Bilder mit Beschriftung', 'überwachtes Lernen'], ['Gruppen selbst finden', 'unüberwachtes Lernen'], ['Belohnung für gute Spielzüge', 'bestärkendes Lernen']], 'Mit Belohnungen hat eine KI sogar Go-Weltmeister geschlagen.'),
  q2W('Ein Sprachmodell schlägt jede Antwort in einer Datenbank mit geprüften Fakten nach.', false, 'Es berechnet, welche Wörter wahrscheinlich folgen. Darum kann es überzeugend klingenden Unsinn schreiben.'),
  ['Wie nennt man es, wenn eine KI etwas frei erfindet und als Tatsache ausgibt?', 'Halluzination', ['Kompilierung', 'Verschlüsselung', 'Rekursion'], 'Darum wichtige Angaben immer prüfen.'],
  q2M('Was solltest du nicht in einen KI-Chat eingeben?', ['deine Adresse', 'Passwörter', 'Fotos von anderen ohne Erlaubnis'], ['eine Matheaufgabe', 'einen Text zum Verbessern'], 'Du weißt nie genau, wo die Daten landen.'),
  ['Eine Bewerbungs-KI wurde mit alten Daten trainiert, in denen fast nur Männer eingestellt wurden. Was passiert?', 'Sie benachteiligt Frauen', ['Sie gleicht das automatisch aus', 'Sie lehnt alle Bewerbungen ab', 'Sie wird dadurch besonders fair'], 'Das ist wirklich passiert. KI übernimmt die Fehler aus ihren Daten.'],
  q2O('Ordne die Schritte beim Trainieren einer KI.', ['Daten sammeln', 'Daten beschriften', 'Modell trainieren', 'mit neuen Daten testen', 'einsetzen und beobachten'], 'Das Sammeln und Prüfen der Daten macht oft die meiste Arbeit.'),
  ['Woran erkennst du ein KI-Bild am ehesten?', 'an unlogischen Details bei Händen oder Schrift', ['an der Dateigröße des Bildes', 'daran, dass es besonders bunt ist', 'an der Uhrzeit der Aufnahme'], 'Auch das wird schwieriger. Frag immer: Wer hat es veröffentlicht?'],
  ['In einer Prüfung mit 100 Bildern lag die KI 92-mal richtig. Wie nennt man die 92 %?', 'Genauigkeit', ['Auflösung', 'Bandbreite', 'Lernrate'], 'Wichtig ist auch, welche Fehler sie macht.'],
]);

wzMore('informatik', 'ki2', F6_Q.informatik.ki2, [
  ['Du bekommst eine Sprachnachricht von „Papa“, er brauche sofort Geld. Was tust du?', 'Ihn auf der bekannten Nummer zurückrufen', ['Schnell überweisen, die Stimme stimmt ja', 'Nach den Kontodaten fragen', 'Die Nachricht an alle weiterleiten'], 'Stimmen lassen sich mit wenigen Sekunden Aufnahme fälschen.'],
  ['Der Chatbot nennt dir ein Buch als Quelle, aber du findest es nirgends. Was ist wahrscheinlich?', 'Er hat es erfunden', ['Es ist noch geheim', 'Deine Suche ist kaputt', 'Es wurde heute verboten'], 'Quellen aus dem Chat immer selbst nachschlagen.'],
  q2S('Gute oder schlechte Idee mit KI?', { gut: ['Vokabeln abfragen lassen', 'Einen Fehler erklären lassen', 'Ideen sammeln'], schlecht: ['Aufsatz komplett abgeben', 'Tabletten-Dosis erfragen', 'Klassenfoto hochladen'] }, 'Hilfe beim Lernen ist prima, blindes Vertrauen nicht.'),
  ['Welche Anfrage an einen Chatbot bringt die beste Antwort?', '„Erkläre Brüche für Klasse 6 mit Pizza-Beispiel“', ['„Mathe“', '„Erkläre mir bitte einfach mal alles“', '„Du weißt schon, was ich meine“'], 'Thema, Zielgruppe und Form nennen hilft.'],
  q2W('Wenn ein Video echt aussieht, kann man sich darauf verlassen.', false, 'Deepfakes tauschen Gesichter und Stimmen. Entscheidend ist, wer es veröffentlicht hat.'),
  q2W('Empfehlungen bei Videos kommen von einem Algorithmus, der dich möglichst lange halten will.', true, 'Darum siehst du immer mehr vom Gleichen. Das nennt man Filterblase.'),
  q2P('Welche KI-Aufgabe steckt dahinter?', [['Handy per Gesicht entsperren', 'Bilderkennung'], ['Spam-Ordner', 'Texte einordnen'], ['Navi sagt Stau voraus', 'Vorhersage'], ['Diktieren', 'Spracherkennung']], 'KI steckt oft da, wo man sie gar nicht bemerkt.'),
  ['Wer ist verantwortlich, wenn du einen falschen KI-Text abgibst?', 'du selbst', ['die KI', 'die Lehrkraft', 'niemand'], 'Eine KI kann keine Verantwortung übernehmen.'],
]);
wzMore('informatik', 'web', F6_Q.informatik.web, [
  q2P('Was macht das HTML-Element?', [['<h1>', 'große Überschrift'], ['<p>', 'Absatz'], ['<a>', 'Link'], ['<img>', 'Bild'], ['<li>', 'Punkt in einer Liste']], 'Das meiste sind Abkürzungen, a steht für anchor (Anker).'),
  q2S('HTML, CSS oder JavaScript?', { HTML: ['Überschrift einfügen', 'Liste anlegen'], CSS: ['Text blau machen', 'Ecken abrunden'], JavaScript: ['Punkte zählen', 'auf einen Klick reagieren'] }, 'Inhalt, Aussehen, Verhalten.'),
  { text: 'Welcher Code zeigt fetten Text richtig?', ans: '<b>Hallo</b>', opts: ['<b>Hallo</b>', '<b>Hallo<b>', '(b)Hallo(/b)', '</b>Hallo<b>'], info: 'Erst öffnen, dann mit Schrägstrich schließen.' },
  { text: 'Welche CSS-Regel macht alle Absätze rot?', ans: 'p { color: red; }', opts: ['p { color: red; }', 'p = red', '<p red>', 'color { p: red; }'], info: 'Vorne steht, was gemeint ist, in den Klammern wie es aussehen soll.' },
  q2O('Setz die HTML-Seite richtig zusammen.', ['<html>', '<body>', '<h1>Hallo</h1>', '</body>', '</html>'], 'Was zuletzt geöffnet wurde, wird zuerst geschlossen.'),
  ['Deine Seite sieht auf dem Handy winzig aus. Was fehlt ihr?', 'ein Layout, das sich der Breite anpasst', ['ein größeres Hintergrundbild', 'mehr Überschriften', 'eine zweite Adresse'], 'Das nennt man responsives Design.'],
  ['Warum gehört zu einem Bild ein Alternativtext?', 'Damit auch blinde Menschen es verstehen', ['Damit es schärfer wird', 'Damit es niemand kopieren kann', 'Damit es schneller lädt'], 'Vorleseprogramme lesen ihn vor. Er erscheint auch, wenn das Bild nicht lädt.'],
  q2W('Man kann sich den HTML-Code jeder Webseite im Browser ansehen.', true, 'Rechtsklick und „Seitenquelltext anzeigen“. Darum gehören dort niemals Passwörter hinein.'),
]);

/* =====================  CHEMIE  ===================== */
wzMore('chemie', 'stoffe', CH_Q.stoffe, [
  q2S('Reinstoff oder Gemisch?', { Reinstoff: ['Gold', 'Zucker', 'Sauerstoff'], Gemisch: ['Luft', 'Milch', 'Orangensaft', 'Messing'] }, 'Gemische lassen sich mit einfachen Mitteln trennen.'),
  q2P('Welche Eigenschaft nutzt das Verfahren?', [['Filtrieren', 'Größe der Teilchen'], ['Destillieren', 'Siedepunkt'], ['Magnettrennen', 'Magnetismus'], ['Absetzen lassen', 'Dichte']], 'Zum Trennen braucht man immer einen Unterschied.'),
  q2O('Trenne Sand, Salz und Eisenspäne. In welcher Reihenfolge?', ['Eisen mit dem Magneten holen', 'Wasser dazugeben und rühren', 'Sand abfiltrieren', 'Salzwasser eindampfen'], 'Zum Schluss hast du alle drei einzeln.'),
  ['Filzstift-Punkte trennen sich auf nassem Papier in mehrere Farben. Wie heißt das Verfahren?', 'Chromatografie', ['Destillation', 'Zentrifugieren', 'Kristallisation'], 'Die Farbstoffe wandern unterschiedlich weit mit dem Wasser.'],
  ['Zucker löst sich im Tee. Was ist mit ihm passiert?', 'Seine Teilchen verteilen sich zwischen dem Wasser', ['Er hat sich in Wasser umgewandelt', 'Er ist verdampft und in der Luft', 'Er ist geschmolzen wie Eis'], 'Dampfst du den Tee ein, ist der Zucker wieder da.'],
  q2W('Wenn du 100 g Wasser und 10 g Salz mischst, wiegt die Lösung 110 g.', true, 'Beim Lösen geht keine Masse verloren.'),
  () => { const m = m4Ri(2, 9) * 27, r = fq.pick([['Aluminium', 2.7], ['Eisen', 7.9], ['Blei', 11.3]]), v = m4Ri(2, 9) * 10; return q2C(`Ein Metallstück wiegt ${wzN(v * r[1])} g und verdrängt ${v} cm³ Wasser. Welche Dichte hat es?`, r[1], [v / r[1], r[1] * 2, r[1] / 2 + 1], 'g/cm³', `Dichte = Masse : Volumen. Das ist ${r[0]}.`); },
  ['Warum streut man im Winter Salz auf vereiste Straßen?', 'Es senkt den Gefrierpunkt des Wassers', ['Es wärmt die Straße von unten', 'Es macht das Eis härter und rauer', 'Es saugt das Wasser vollständig auf'], 'Salzwasser friert erst weit unter 0 °C.'],
]);
wzMore('chemie', 'reaktion', CH_Q.reaktion, [
  q2S('Chemische Reaktion oder nur ein Übergang?', { 'chemische Reaktion': ['Holz verbrennt', 'Eisen rostet', 'Milch wird sauer'], 'nur Übergang': ['Eis schmilzt', 'Wasser verdampft', 'Zucker löst sich'] }, 'Nur bei Reaktionen entstehen neue Stoffe.'),
  ['Eine Kerze brennt ab und wird leichter. Wohin ist das Wachs?', 'Es ist jetzt CO₂ und Wasserdampf in der Luft', ['Es wurde vollständig vernichtet', 'Es ist komplett in den Docht gezogen', 'Es wurde in reines Licht umgewandelt'], 'Würde man die Gase auffangen, wären sie sogar schwerer als das Wachs, weil Sauerstoff dazukommt.'],
  q2N('4 g Wasserstoff reagieren vollständig mit 32 g Sauerstoff. Wie viel Gramm Wasser entstehen?', 36, 'g', 'Die Masse bleibt erhalten: 4 + 32.'),
  { text: 'Welche Gleichung ist richtig ausgeglichen?', ans: '2 H₂ + O₂ → 2 H₂O', opts: ['2 H₂ + O₂ → 2 H₂O', 'H₂ + O₂ → H₂O', 'H₂ + O₂ → 2 H₂O', '2 H₂ + 2 O₂ → 2 H₂O'], info: 'Links und rechts je 4 H und 2 O.' },
  q2N('Welche Zahl fehlt? CH₄ + ? O₂ → CO₂ + 2 H₂O', 2, '', 'Rechts sind 2 + 2 = 4 Sauerstoffatome, also 2 O₂.'),
  q2N('Welche Zahl fehlt? N₂ + ? H₂ → 2 NH₃', 3, '', 'Rechts sind 6 Wasserstoffatome, also 3 H₂.'),
  q2M('Was macht eine Reaktion schneller?', ['höhere Temperatur', 'feiner zerkleinern', 'Katalysator'], ['größere Brocken nehmen', 'in den Kühlschrank stellen'], 'Mehr und heftigere Zusammenstöße der Teilchen.'),
  ['Warum verbrennt Stahlwolle, ein Nagel aber nicht?', 'Sie hat viel mehr Oberfläche für den Sauerstoff', ['Sie besteht aus einem anderen Metall', 'Der Nagel enthält zu viel Wasser', 'Stahlwolle ist mit Benzin getränkt'], 'Feines Pulver brennt noch heftiger, sogar Mehlstaub kann explodieren.'],
  q2P('Wie weist man es nach?', [['Sauerstoff', 'Glimmspan flammt auf'], ['Wasserstoff', 'Knall beim Anzünden'], ['Kohlenstoffdioxid', 'Kalkwasser wird trüb'], ['Wasser', 'weißes Kupfersulfat wird blau']], 'Die vier klassischen Nachweise.'),
  q2W('Mit Wasser kann man jeden Brand löschen.', false, 'Bei Fett und bei brennenden Metallen ist Wasser lebensgefährlich, bei Stromgeräten auch.'),
]);
wzMore('chemie', 'atom', CH_Q.atom, [
  () => { const z = m4Ri(3, 20), n = AT_STAB[z][0], v = m4R(2); return v ? q2N(`${CH_NAME[z - 1]}-${z + n} hat ${z} Protonen. Wie viele Neutronen?`, n, '', `Massenzahl minus Protonen: ${z + n} − ${z}`) : q2N(`Ein Atom hat ${z} Protonen und ${n} Neutronen. Welche Massenzahl hat es?`, z + n, '', 'Protonen plus Neutronen.'); },
  () => { const z = fq.pick([3, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17]), o = z <= 10 ? z - 2 : z - 10; return q2N(`Ein Atom hat ${z} Elektronen. Wie viele sitzen auf der äußersten Schale?`, o, '', `Aufteilung: ${[2, Math.min(8, z - 2), Math.max(0, z - 10)].filter(Boolean).join(', ')}`); },
  q2P('Welche Ladung hat das Teilchen?', [['Proton', 'positiv'], ['Elektron', 'negativ'], ['Neutron', 'keine']], 'Im neutralen Atom gleichen sich Protonen und Elektronen aus.'),
  ['Ein Atom gibt ein Elektron ab. Was wird aus ihm?', 'ein positiv geladenes Ion', ['ein negativ geladenes Ion', 'ein anderes Element', 'ein Isotop'], 'Es hat jetzt mehr Protonen als Elektronen.'],
  ['Ein Kern bekommt ein Proton dazu. Was ändert sich?', 'Es ist ein anderes Element', ['Es ist ein anderes Isotop', 'Nur die Farbe ändert sich', 'Es ändert sich gar nichts'], 'Die Protonenzahl legt das Element fest.'],
  q2O('Ordne die Atommodelle nach der Zeit.', ['Dalton: kleine Kugeln', 'Thomson: Rosinenkuchen', 'Rutherford: winziger Kern', 'Bohr: Schalen'], '1803, 1904, 1911, 1913. Heute rechnet man mit Orbitalen.'),
  q2W('Ein Atom besteht fast nur aus leerem Raum.', true, 'Der Kern ist rund 100.000-mal kleiner als das Atom.'),
  ['Warum leuchtet Kochsalz in der Flamme gelb?', 'Elektronen fallen zurück und senden Licht aus', ['Das Salz verbrennt zu gelbem Rauch', 'Chlor ist von Natur aus gelb', 'Die Flamme wird dadurch kälter'], 'Jedes Element hat seine eigene Farbe, Natrium leuchtet gelb.'],
]);
wzMore('chemie', 'pse', CH_Q.pse, [
  q2S('Metall oder Nichtmetall?', { Metall: ['Calcium', 'Aluminium', 'Quecksilber', 'Kalium'], Nichtmetall: ['Schwefel', 'Chlor', 'Phosphor'] }, 'Metalle stehen links und in der Mitte, Nichtmetalle rechts oben.'),
  q2P('Zu welcher Gruppe gehört das Element?', [['Natrium', 'Alkalimetalle'], ['Chlor', 'Halogene'], ['Neon', 'Edelgase'], ['Calcium', 'Erdalkalimetalle']], 'Elemente einer Gruppe verhalten sich ähnlich.'),
  q2O('Ordne nach der Reaktion mit Wasser, die harmloseste zuerst.', ['Lithium', 'Natrium', 'Kalium', 'Cäsium'], 'Nach unten sitzt das Außenelektron immer lockerer.'),
  ['Warum füllt man Ballons mit Helium statt mit Wasserstoff?', 'Helium brennt nicht', ['Helium ist leichter', 'Helium ist billiger', 'Wasserstoff ist zu schwer'], 'Wasserstoff ist sogar leichter, aber hochentzündlich.'],
  () => { const e = fq.pick(CH_EL.slice(0, 20).filter((x) => x.z > 2)), per = e.z <= 10 ? 2 : e.z <= 18 ? 3 : 4; return q2N(`In welcher Periode steht ${e.name || CH_NAME[e.z - 1]} (Ordnungszahl ${e.z})?`, per, '', `${per} Schalen bedeuten Periode ${per}.`); },
  ['Welches Element ist das häufigste im Weltall?', 'Wasserstoff', ['Sauerstoff', 'Eisen', 'Kohlenstoff'], 'Etwa drei Viertel der sichtbaren Masse, dann folgt Helium.'],
  ['Welches Element ist das häufigste in der Erdkruste?', 'Sauerstoff', ['Eisen', 'Silicium', 'Aluminium'], 'Er steckt gebunden in fast jedem Gestein.'],
  q2M('Welche Elemente sind bei Zimmertemperatur flüssig?', ['Brom', 'Quecksilber'], ['Iod', 'Natrium', 'Chlor'], 'Nur diese beiden. Gallium schmilzt immerhin in der Hand.'),
  ['Wie ändert sich die Atomgröße in einer Periode von links nach rechts?', 'Sie nimmt ab', ['Sie nimmt zu', 'Sie bleibt gleich', 'Sie schwankt zufällig'], 'Mehr Protonen ziehen die Schalen enger zusammen.'],
]);
wzMore('chemie', 'bindung', CH_Q.bindung, [
  q2S('Welche Bindung ist das?', { Ionenbindung: ['NaCl', 'MgO', 'CaCl₂'], Atombindung: ['H₂O', 'CO₂', 'CH₄'] }, 'Metall und Nichtmetall: Ionen. Nichtmetall und Nichtmetall: gemeinsame Elektronenpaare.'),
  { text: 'Welche Formel hat Magnesiumchlorid (Mg²⁺ und Cl⁻)?', ans: 'MgCl₂', opts: ['MgCl₂', 'MgCl', 'Mg₂Cl', 'Mg₂Cl₂'], info: 'Zwei Chlorid-Ionen gleichen die Ladung 2+ aus.' },
  { text: 'Welche Formel hat Aluminiumoxid (Al³⁺ und O²⁻)?', ans: 'Al₂O₃', opts: ['Al₂O₃', 'AlO', 'Al₃O₂', 'AlO₃'], info: '2 · 3+ gleicht 3 · 2− aus.' },
  ['Warum ist Wasser bei Zimmertemperatur flüssig, Methan aber ein Gas?', 'Wasser bildet Wasserstoffbrücken', ['Wassermoleküle sind viel schwerer', 'Methan enthält keine Bindungen', 'Wasser besteht aus Ionen'], 'Beide Moleküle sind fast gleich schwer. Die Brücken halten Wasser zusammen.'],
  ['Warum mischen sich Öl und Wasser nicht?', 'Wasser ist polar, Öl unpolar', ['Öl ist polar, Wasser unpolar', 'Öl ist schwerer als Wasser', 'Beide sind Salze'], 'Gleiches löst sich in Gleichem. Seife hat ein polares und ein unpolares Ende.'],
  ['Warum zerspringt ein Salzkristall beim Schlag, Kupfer verbiegt sich?', 'Im Salz geraten gleiche Ladungen nebeneinander', ['Kupfer enthält unsichtbares Wasser', 'Salz ist viel wärmer als Kupfer', 'Kupferatome sind aus Gummi'], 'Im Metall können die Schichten im Elektronengas aneinander vorbeigleiten.'],
  q2N('Wie viele gemeinsame Elektronenpaare hält ein Stickstoffmolekül N₂ zusammen?', 3, '', 'Eine Dreifachbindung. Darum ist Stickstoff so reaktionsträge.'),
  q2O('Ordne nach der Elektronegativität, die kleinste zuerst.', ['Natrium', 'Wasserstoff', 'Kohlenstoff', 'Sauerstoff', 'Fluor'], '0,9, 2,2, 2,5, 3,4 und 4,0.'),
  q2W('Diamant und Graphit bestehen aus denselben Atomen.', true, 'Beide sind reiner Kohlenstoff, nur anders verbunden.'),
]);
wzMore('chemie', 'saeure', CH_Q.saeure, [
  q2O('Ordne nach dem pH-Wert, das Sauerste zuerst.', ['Magensäure', 'Essig', 'Kaffee', 'Wasser', 'Seifenwasser', 'Rohrreiniger'], 'Etwa 1, 3, 5, 7, 10 und 14.'),
  q2S('Sauer oder basisch?', { sauer: ['Cola', 'Zitronensaft', 'Joghurt'], basisch: ['Natronlauge', 'Backpulver-Lösung', 'Seifenwasser'] }, 'Rotkohlsaft zeigt es: rot bei Säure, blaugrün bei Lauge.'),
  ['Wie viel mal saurer ist pH 3 als pH 5?', '100-mal', ['2-mal', '10-mal', '20-mal'], 'Jede Stufe bedeutet Faktor 10.'],
  ['Welche Regel gilt beim Verdünnen von konzentrierter Schwefelsäure?', 'Säure langsam ins Wasser geben', ['Wasser schnell in die Säure geben', 'beides gleichzeitig zusammenschütten', 'vorher kräftig erhitzen'], 'Erst das Wasser, dann die Säure, sonst geschieht das Ungeheure.'],
  ['Du entkalkst den Wasserkocher mit Essig, es sprudelt. Was ist das Gas?', 'Kohlenstoffdioxid', ['Wasserstoff', 'Sauerstoff', 'Chlor'], 'Kalk ist Calciumcarbonat und gibt mit Säure CO₂ ab.'],
  ['Eine Säure reagiert mit Zink. Welches Gas entsteht?', 'Wasserstoff', ['Sauerstoff', 'Kohlenstoffdioxid', 'Stickstoff'], 'Unedle Metalle setzen Wasserstoff frei.'],
  q2W('Man darf Chlorreiniger und sauren WC-Reiniger zusammen benutzen, das putzt besser.', false, 'Lebensgefahr: Dabei entsteht giftiges Chlorgas.'),
  q2P('Welches Salz entsteht?', [['Salzsäure + Natronlauge', 'Natriumchlorid'], ['Schwefelsäure + Natronlauge', 'Natriumsulfat'], ['Salpetersäure + Kalilauge', 'Kaliumnitrat']], 'Der Säurerest gibt den Namen.'),
  q2N('20 ml Salzsäure werden mit gleich konzentrierter Natronlauge neutralisiert. Wie viele ml brauchst du?', 20, 'ml', 'Beide reagieren im Verhältnis 1 : 1.'),
]);
wzMore('chemie', 'organik', CH_Q.organik, [
  q2O('Ordne die Alkane nach der Länge der Kette, die kürzeste zuerst.', ['Methan', 'Ethan', 'Propan', 'Butan', 'Pentan'], '1 bis 5 Kohlenstoffatome.'),
  () => { const n = m4Ri(3, 9); return q2N(`Ein Alkan hat ${n} Kohlenstoffatome. Wie viele Wasserstoffatome hat es?`, 2 * n + 2, '', `2 · ${n} + 2`); },
  ['Warum siedet Oktan viel höher als Methan?', 'Längere Ketten ziehen sich stärker an', ['Oktan enthält Sauerstoff', 'Methan hat stärkere Bindungen', 'Oktan ist ein Salz'], 'Zwischen langen Molekülen wirken mehr Van-der-Waals-Kräfte.'],
  q2P('Welche Gruppe gehört zu welcher Stoffklasse?', [['–OH', 'Alkohol'], ['–COOH', 'Carbonsäure'], ['–CHO', 'Aldehyd'], ['–NH₂', 'Amin']], 'Die funktionelle Gruppe bestimmt, wie der Stoff reagiert.'),
  ['Wein steht offen herum und schmeckt nach Tagen sauer. Was ist passiert?', 'Aus Ethanol wurde Essigsäure', ['Aus Wasser wurde Salzsäure', 'Aus Zucker wurde Methanol', 'Der Alkohol ist zu Zucker geworden'], 'Bakterien oxidieren den Alkohol mit Luftsauerstoff.'],
  ['Du gibst Bromwasser zu einem unbekannten Stoff und es entfärbt sich sofort. Was enthält er?', 'eine C=C-Doppelbindung', ['nur Einfachbindungen', 'viel Wasser', 'ein Edelgas'], 'Brom lagert sich an die Doppelbindung an.'],
  ['Wie macht Seife Fett löslich?', 'Ein Ende liebt Fett, das andere Wasser', ['Sie verbrennt das Fett zu CO₂', 'Sie macht das Wasser heißer', 'Sie verwandelt Fett in Salz'], 'So entstehen kleine Kugeln (Mizellen), die abgespült werden.'],
  q2W('Methanol kann man trinken, es ist ja auch ein Alkohol.', false, 'Schon wenige Milliliter machen blind oder sind tödlich.'),
  q2S('Aus welchen Bausteinen besteht es?', { Zucker: ['Stärke', 'Cellulose'], Aminosäuren: ['Haare', 'Muskeln', 'Enzyme'], Ethen: ['Plastiktüte'] }, 'Alles Polymere: lange Ketten aus gleichen oder ähnlichen Teilen.'),
]);
wzMore('chemie', 'redox', CH_Q.redox, [
  q2O('Ordne vom unedlen zum edlen Metall.', ['Magnesium', 'Zink', 'Eisen', 'Kupfer', 'Silber', 'Gold'], 'Das ist die Redoxreihe der Metalle.'),
  ['Wie schützt Zink ein Eisenblech, auch wenn es zerkratzt ist?', 'Das unedlere Zink löst sich zuerst auf', ['Zink ist edler und sperrt den Sauerstoff', 'Zink macht das Eisen magnetisch', 'Zink klebt den Kratzer sofort zu'], 'Man nennt es Opferanode, auch Schiffe haben welche.'],
  ['Ein Silberlöffel liegt in Zinksalz-Lösung. Was passiert?', 'nichts', ['Silber löst sich auf', 'Zink scheidet sich ab', 'Es entsteht Wasserstoff'], 'Silber ist edler und gibt seine Elektronen nicht an Zink-Ionen ab.'],
  () => { const M = fq.pick([['Zink', 'Kupfer', 1.1], ['Eisen', 'Kupfer', 0.75], ['Zink', 'Silber', 1.56], ['Magnesium', 'Kupfer', 2.71]]); return q2C(`Welche Spannung liefert eine Zelle aus ${M[0]} und ${M[1]}? (Mg −2,37 V, Zn −0,76 V, Fe −0,41 V, Cu +0,34 V, Ag +0,80 V)`, M[2], [M[2] / 2, M[2] + 1, Math.abs(M[2] - 0.7) + 0.02], 'V', 'Größeres minus kleineres Potential.'); },
  q2S('Oxidation oder Reduktion?', { Oxidation: ['Zn → Zn²⁺ + 2 e⁻', 'Eisen rostet', 'Elektronen abgeben'], Reduktion: ['Cu²⁺ + 2 e⁻ → Cu', 'Elektronen aufnehmen'] }, 'Beides passiert immer gemeinsam.'),
  q2N('Welche Oxidationszahl hat Schwefel in H₂SO₄? (H: +1, O: −2)', 6, '', '2 · 1 + x + 4 · (−2) = 0, also x = 6.', { accept: ['+6'] }),
  ['Beim Aufladen eines Akkus passiert …', 'die Reaktion rückwärts', ['dieselbe Reaktion noch einmal', 'gar keine Reaktion', 'eine Kernreaktion'], 'Strom erzwingt eine Elektrolyse.'],
  q2W('Bei der Elektrolyse von Wasser entsteht doppelt so viel Wasserstoffgas wie Sauerstoffgas.', true, '2 H₂O → 2 H₂ + O₂.'),
  ['Warum gab man Aluminium früher bei Kaiserfestessen zum Angeben auf den Tisch?', 'Es war schwerer herzustellen als Gold', ['Es wurde auf dem Mond gefunden', 'Es leuchtet im Dunkeln', 'Es ist seltener als Diamant'], 'Erst die Schmelzflusselektrolyse (1886) machte es billig. In der Erdkruste ist es sehr häufig.'],
]);
wzMore('chemie', 'alltag2', F6_Q.chemie.alltag2, [
  ['In der Pfanne brennt Fett. Was tust du?', 'Deckel drauf und Herd aus', ['Wasser hineinschütten', 'Pfanne schnell nach draußen tragen', 'kräftig pusten'], 'Wasser verdampft schlagartig und reißt brennendes Fett mit.'],
  ['Warum wird ein angeschnittener Apfel braun, mit Zitronensaft aber nicht?', 'Vitamin C fängt den Sauerstoff ab', ['Zitrone färbt den Apfel hell', 'Die Säure macht ihn härter', 'Zitrone kühlt den Apfel'], 'Das Braunwerden ist eine Oxidation.'],
  q2P('Welche Chemie steckt dahinter?', [['Kuchen geht auf', 'Backpulver gibt CO₂ ab'], ['Fahrrad rostet', 'Eisen reagiert mit Sauerstoff'], ['Spiegelei wird fest', 'Eiweiß gerinnt'], ['Wasserkocher verkalkt', 'Kalk fällt aus hartem Wasser aus']], 'Die Küche ist ein kleines Labor.'),
  q2S('Womit entfernst du es am besten?', { 'mit Essig': ['Kalk', 'Rostflecken'], 'mit Seife': ['Fett', 'Butter', 'Sonnencreme'] }, 'Säure löst Kalk, Seife löst Fett.'),
  q2W('Alles Natürliche ist harmlos, alles Chemische giftig.', false, 'Knollenblätterpilze sind natürlich und tödlich. Wasser ist auch eine Chemikalie. Es kommt auf Stoff und Menge an.'),
  ['Warum darf man in der Garage den Motor nicht laufen lassen?', 'Es sammelt sich giftiges Kohlenstoffmonoxid', ['Der Motor braucht frisches Wasser', 'Die Luft wird dabei zu trocken', 'Das Benzin gefriert im Tank'], 'CO ist unsichtbar und riecht nicht. Es blockiert den Sauerstofftransport im Blut.'],
]);
wzQuiz('chemie', 7, 'raten', '🧂', 'Stoffe erraten', 'Bild oder Steckbrief: Welcher Stoff ist das?', stRate);

/* =====================  BIOLOGIE  ===================== */
wzMore('bio', 'saeuger', BI.saeuger, [
  q2S('Säugetier oder nicht?', { Säugetier: ['Delfin', 'Fledermaus', 'Igel', 'Mensch'], 'kein Säugetier': ['Pinguin', 'Hai', 'Krokodil'] }, 'Nur Säugetiere säugen ihre Jungen mit Milch.'),
  ['Du findest einen Schädel mit langen spitzen Eckzähnen und Reißzähnen. Was fraß das Tier?', 'vor allem Fleisch', ['vor allem Gras', 'nur Körner', 'nur Nektar'], 'Das Gebiss verrät die Nahrung. Pflanzenfresser haben breite Mahlzähne.'],
  ['Warum taucht ein Delfin regelmäßig auf?', 'Er atmet mit Lungen', ['Er sucht die Sonne', 'Er hat keine Augen unter Wasser', 'Seine Kiemen brauchen eine Pause'], 'Delfine sind Säugetiere und keine Fische.'],
  q2P('Wie heißt das Jungtier?', [['Kuh', 'Kalb'], ['Schaf', 'Lamm'], ['Wildschwein', 'Frischling'], ['Reh', 'Kitz'], ['Fuchs', 'Welpe']], 'Frischlinge erkennt man an den Streifen.'),
  ['Eine Kuh käut wieder. Was hat sie davon?', 'Bakterien können das Gras besser aufschließen', ['Sie muss dadurch nie wieder trinken', 'Das Gras schmeckt beim zweiten Mal süß', 'Sie spart sich so den Schlaf'], 'Sie hat vier Magenabteilungen, im Pansen arbeiten Billionen Mikroben.'],
]);
wzMore('bio', 'pflanzen', BI.pflanzen, [
  q2Pic('bluete'), q2Pic('bluete'),
  q2O('Vom Samen zur Frucht: Ordne.', ['Keimung', 'Wachstum', 'Blüte', 'Bestäubung', 'Befruchtung', 'Frucht'], 'Dann beginnt es wieder von vorn.'),
  q2P('Wie verbreitet sich der Samen?', [['Ahorn', 'Propeller im Wind'], ['Kirsche', 'Vögel fressen sie'], ['Kokosnuss', 'schwimmt im Meer'], ['Eichel', 'Eichhörnchen vergräbt sie']], 'Pflanzen können nicht laufen, ihre Samen schon.'),
  ['Eine Bohne keimt im dunklen Schrank. Wie sieht sie nach zwei Wochen aus?', 'lang, dünn und blass', ['kurz, dick und dunkelgrün', 'sie hat schon Früchte', 'sie ist gar nicht gekeimt'], 'Zum Keimen braucht sie kein Licht, zum Grünwerden schon.'],
  q2S('Welcher Teil der Pflanze ist das?', { Wurzel: ['Karotte', 'Radieschen'], Blatt: ['Spinat', 'Salat'], Frucht: ['Tomate', 'Gurke', 'Paprika'] }, 'Biologisch ist die Tomate eine Beere.'),
]);
wzMore('bio', 'wirbeltiere', BI.wirbeltiere, [
  q2P('Zu welcher Klasse gehört das Tier?', [['Lachs', 'Fische'], ['Molch', 'Amphibien'], ['Schlange', 'Reptilien'], ['Strauß', 'Vögel'], ['Wal', 'Säugetiere']], 'Fünf Klassen, alle mit Wirbelsäule.'),
  q2S('Gleichwarm oder wechselwarm?', { gleichwarm: ['Amsel', 'Maus', 'Pinguin'], wechselwarm: ['Frosch', 'Eidechse', 'Forelle'] }, 'Darum sonnen sich Eidechsen am Morgen.'),
  q2O('Ordne die Entwicklung des Frosches.', ['Laich', 'Kaulquappe mit Kiemen', 'Hinterbeine wachsen', 'Vorderbeine wachsen', 'Frosch mit Lunge'], 'Diese Verwandlung heißt Metamorphose.'),
  ['Du findest ein Ei mit weicher, lederartiger Schale im Sand. Von wem stammt es wohl?', 'von einem Reptil', ['von einem Vogel', 'von einem Frosch', 'von einem Fisch'], 'Vogeleier haben harte Kalkschalen, Froscheier gar keine.'],
  ['Eine Blindschleiche hat keine Beine. Was ist sie?', 'eine Echse', ['eine Schlange', 'ein Wurm', 'ein Aal'], 'Sie kann blinzeln und ihren Schwanz abwerfen, Schlangen können beides nicht.'],
]);
wzMore('bio', 'koerper', BI.koerper, [
  q2Pic('koerper'), q2Pic('zahn'),
  ['Du beugst den Arm. Was macht der Trizeps?', 'Er wird lang und entspannt sich', ['Er zieht sich zusammen', 'Er drückt den Arm nach oben', 'Er macht gar nichts und bleibt gleich'], 'Beuger und Strecker sind Gegenspieler.'],
  q2P('Welches Gelenk ist das?', [['Hüfte', 'Kugelgelenk'], ['Ellenbogen', 'Scharniergelenk'], ['Daumen an der Hand', 'Sattelgelenk'], ['Hals beim Kopfdrehen', 'Drehgelenk']], 'Kugelgelenke bewegen sich in alle Richtungen.'),
  ['Warum haben Babys mehr Knochen als Erwachsene?', 'Manche Knochen wachsen später zusammen', ['Erwachsene verlieren jedes Jahr einen', 'Babys brauchen doppelte Stabilität', 'Zähne werden bei Babys mitgezählt'], 'Aus rund 300 werden etwa 206.'],
  q2W('Knochen sind lebendig.', true, 'Sie haben Blutgefäße, bauen sich ständig um und heilen von selbst.'),
]);
wzMore('bio', 'ernaehrung', BI.ernaehrung, [
  q2O('Ordne den Weg der Nahrung.', ['Mund', 'Speiseröhre', 'Magen', 'Dünndarm', 'Dickdarm'], 'Von oben nach unten dauert das meist ein bis drei Tage.'),
  q2S('Wovon enthält es am meisten?', { Kohlenhydrate: ['Nudeln', 'Brot', 'Reis'], Eiweiß: ['Quark', 'Linsen'], Fett: ['Butter', 'Nüsse'] }, 'Linsen haben für eine Pflanze sehr viel Eiweiß.'),
  ['Warum schmeckt Brot süß, wenn du lange kaust?', 'Speichel macht aus Stärke Zucker', ['Brot enthält versteckten Honig', 'Die Zunge wird vom Kauen warm', 'Der Magen schickt Zucker hoch'], 'Das Enzym Amylase zerschneidet die langen Ketten.'],
  q2P('Welcher Stoff hilft wobei?', [['Calcium', 'Knochen und Zähne'], ['Eisen', 'Blut und Sauerstoff'], ['Vitamin D', 'Calcium aufnehmen'], ['Iod', 'Schilddrüse']], 'Vitamin D bildet die Haut mit Sonnenlicht selbst.'),
  ['Wie kommt der Dünndarm zu seiner riesigen Oberfläche?', 'durch Falten, Zotten und feine Härchen', ['durch viele kleine Löcher in der Wand', 'er bläht sich beim Essen riesig auf', 'er reicht bis in die Beine hinunter'], 'Ausgebreitet sind es rund 30 Quadratmeter.'],
]);
wzMore('bio', 'anpassung', BI.anpassung, [
  ['Der Polarfuchs hat kleine, der Wüstenfuchs riesige Ohren. Warum?', 'Große Ohren geben mehr Wärme ab', ['Große Ohren wärmen besser', 'In der Wüste ist es lauter', 'Kleine Ohren sind immer besser'], 'Diese Regel gilt auch für Beine und Schwänze.'],
  q2P('Wie überwintert das Tier?', [['Igel', 'Winterschlaf'], ['Eichhörnchen', 'Winterruhe'], ['Frosch', 'Winterstarre'], ['Storch', 'zieht nach Süden']], 'Bei der Winterruhe wachen die Tiere öfter auf und fressen.'),
  q2S('Welcher Fuß passt wohin?', { Schwimmen: ['Schwimmhäute', 'Flosse'], Klettern: ['Haftballen', 'gebogene Krallen'], Graben: ['Grabschaufel'] }, 'Form und Aufgabe passen zusammen.'),
  ['Warum ist es gefährlich, einen Igel im Winterschlaf zu wecken?', 'Das Aufwachen kostet zu viel Energie', ['Er vergisst dann, wo er wohnt', 'Seine Stacheln fallen dabei aus', 'Er kann nie wieder einschlafen'], 'Der Fettvorrat reicht nur knapp bis zum Frühling.'],
  q2W('Giraffen haben lange Hälse bekommen, weil sie sich immer gestreckt haben.', false, 'Zufällig längere Hälse waren im Vorteil und wurden vererbt. Durch Strecken ändert sich das Erbgut nicht.'),
]);
wzMore('bio', 'zelle', BI.zelle, [
  q2Pic('tierzelle'), q2Pic('pflanzenzelle'), q2Pic('bakterium'),
  q2S('In welcher Zelle kommt das vor?', { 'nur Pflanzenzelle': ['Zellwand', 'Chloroplast', 'große Vakuole'], 'in beiden': ['Zellkern', 'Mitochondrium', 'Zellmembran'] }, 'Auch Pflanzen haben Mitochondrien.'),
  () => { const o = fq.pick([4, 10, 40]), k = fq.pick([10, 15]); return q2N(`Okular ${k}-fach, Objektiv ${o}-fach. Wie stark vergrößert das Mikroskop?`, k * o, '-fach', `${k} · ${o}`); },
  ['Welche Zellen haben besonders viele Mitochondrien?', 'Muskelzellen', ['Hornzellen der Haut', 'rote Blutkörperchen', 'Haarzellen im Haarschaft'], 'Wer viel Energie braucht, hat viele Kraftwerke.'],
  q2O('Ordne nach der Größe, das Kleinste zuerst.', ['Atom', 'Virus', 'Bakterium', 'rote Blutzelle', 'Eizelle des Menschen'], 'Die Eizelle kann man gerade noch mit bloßem Auge sehen.'),
]);
wzMore('bio', 'wald', BI.wald, [
  q2O('Baue eine Nahrungskette.', ['Eiche', 'Raupe', 'Kohlmeise', 'Sperber'], 'Immer Pflanze, Pflanzenfresser, Fleischfresser.'),
  q2S('Produzent, Konsument oder Zersetzer?', { Produzent: ['Buche', 'Moos'], Konsument: ['Reh', 'Fuchs', 'Specht'], Zersetzer: ['Pilz', 'Regenwurm'] }, 'Zersetzer schließen den Kreislauf.'),
  ['In einem Wald verschwinden alle Mäuse. Was passiert zuerst mit den Eulen?', 'Sie finden weniger Futter und werden weniger', ['Sie werden mehr, weil Platz frei wird', 'Sie fressen ab sofort Blätter', 'Für sie ändert sich gar nichts'], 'In einem Nahrungsnetz hängt alles zusammen.'],
  ['Du findest einen Baumstumpf mit engen und weiten Jahresringen. Was verraten die engen?', 'trockene oder kalte Jahre', ['besonders warme, nasse Jahre', 'Jahre mit vielen Vögeln', 'dass der Baum krank geboren wurde'], 'So lesen Forscher das Klima vergangener Jahrhunderte.'],
  q2W('Tanne und Fichte unterscheidet man an den Zapfen: Bei der Fichte hängen sie.', true, 'Bei der Tanne stehen sie aufrecht und zerfallen am Baum.'),
]);
wzMore('bio', 'foto', BI.foto, [
  q2Pic('blatt'), q2Pic('blatt'),
  q2S('Hinein oder heraus bei der Fotosynthese?', { hinein: ['Kohlenstoffdioxid', 'Wasser', 'Licht'], heraus: ['Sauerstoff', 'Traubenzucker'] }, 'Aus Luft und Wasser wird mit Licht Zucker.'),
  ['Ein Baum wiegt nach 50 Jahren 2 Tonnen. Woher kommt der größte Teil des trockenen Holzes?', 'aus dem CO₂ der Luft', ['aus der Erde', 'aus dem Dünger', 'aus dem Sonnenlicht'], 'Erde liefert nur Mineralstoffe. Das hat van Helmont schon vor 400 Jahren mit einer Weide getestet.'],
  ['Das Licht wird immer heller, aber die Fotosynthese steigt nicht mehr. Woran kann das liegen?', 'Es fehlt CO₂ oder Wärme', ['Es ist zu viel Sauerstoff im Boden', 'Das Blatt ist zu grün', 'Die Wurzel bekommt zu wenig Licht'], 'Der knappste Faktor bremst alles.'],
  ['Warum werden Blätter im Herbst gelb?', 'Das grüne Chlorophyll wird abgebaut', ['Die Kälte färbt sie ein', 'Sie saugen gelbe Mineralien auf', 'Der Zucker im Blatt verbrennt'], 'Das Gelb war schon immer da, nur vom Grün verdeckt.'],
]);
wzMore('bio', 'atmung', BI.atmung, [
  q2Pic('lunge'), q2Pic('herz'),
  q2O('Ordne den Weg der Luft.', ['Nase', 'Rachen', 'Luftröhre', 'Bronchien', 'Lungenbläschen'], 'Die Nase wärmt, befeuchtet und filtert die Luft.'),
  q2O('Ordne den Weg des Blutes ab der Hohlvene.', ['rechter Vorhof', 'rechte Kammer', 'Lunge', 'linker Vorhof', 'linke Kammer', 'Körper'], 'Das Herz sind eigentlich zwei Pumpen.'),
  () => { const f = m4Ri(6, 15) * 10; return q2C(`Dein Herz schlägt ${f}-mal pro Minute und pumpt je 70 ml. Wie viel Liter sind das pro Minute?`, (f * 70) / 1000, [(f * 70) / 100, f / 70, f / 10 + 2], 'Liter', `${f} · 70 ml = ${wzN(f * 70)} ml`); },
  ['Warum ist die Wand der linken Herzkammer dicker?', 'Sie pumpt das Blut durch den ganzen Körper', ['Sie pumpt das Blut nur in die Lunge', 'Sie muss das Herz vor Stößen schützen', 'Dort wird das Blut gespeichert'], 'Mehr Arbeit, mehr Muskel.'],
]);
wzMore('bio', 'sinne', BI.sinne, [
  q2Pic('auge'), q2Pic('ohr'), q2Pic('haut'),
  q2O('Ordne den Weg des Schalls im Ohr.', ['Ohrmuschel', 'Gehörgang', 'Trommelfell', 'Gehörknöchelchen', 'Hörschnecke', 'Hörnerv'], 'Aus Luftschwingung wird ein Nervensignal.'),
  ['Du trittst aus der Sonne in einen dunklen Keller. Was macht deine Pupille?', 'Sie wird größer', ['Sie wird kleiner', 'Sie bleibt gleich', 'Sie schließt sich ganz'], 'So kommt mehr Licht hinein. Volle Nachtsicht dauert rund 30 Minuten.'],
  ['Warum schmeckt Essen bei Schnupfen nach fast nichts?', 'Der Geruchssinn fällt aus', ['Die Zunge ist dann taub', 'Der Speichel ist zu dick', 'Die Ohren sind verstopft'], 'Aromen nimmst du vor allem mit der Nase wahr.'],
]);
wzMore('bio', 'mikro', BI.mikro, [
  q2S('Bakterium oder Virus?', { Bakterium: ['hat eigenen Stoffwechsel', 'teilt sich selbst', 'Karies', 'Tetanus'], Virus: ['braucht eine Wirtszelle', 'Grippe', 'Masern'] }, 'Antibiotika helfen nur gegen Bakterien.'),
  () => { const n = m4Ri(3, 6); return q2N(`Ein Bakterium teilt sich alle 20 Minuten. Wie viele sind es nach ${n * 20} Minuten?`, 2 ** n, '', `${n} Teilungen: 2${sup(n)}`); },
  ['Du nimmst Antibiotika, fühlst dich nach zwei Tagen besser und hörst auf. Was ist das Risiko?', 'Die widerstandsfähigsten Bakterien überleben', ['Das Medikament wird im Körper zu Zucker', 'Viren werden dadurch zu Bakterien', 'Es gibt gar kein Risiko'], 'Frag immer die Ärztin, wie lange du sie nehmen sollst.'],
  q2M('Wo helfen uns Mikroben?', ['Joghurt', 'Kläranlage', 'Sauerteig', 'Darm'], ['Wasserkocher', 'Tiefkühlpizza auftauen'], 'Nur ein winziger Teil macht krank.'),
  ['Warum hält Marmelade so lange?', 'Der viele Zucker entzieht den Keimen Wasser', ['Zucker ist für Keime giftig', 'Das Glas lässt kein Licht durch', 'Früchte enthalten Antibiotika'], 'Das ist Osmose, genau wie beim Einsalzen.'],
]);
wzMore('bio', 'nerven', BI.nerven, [
  q2Pic('nerv'), q2Pic('nerv'),
  q2O('Du fasst auf eine heiße Herdplatte. Ordne den Reflexbogen.', ['Hautsinneszelle', 'Nerv zum Rückenmark', 'Umschaltung im Rückenmark', 'Nerv zum Muskel', 'Arm zuckt zurück'], 'Den Schmerz merkst du erst danach, wenn das Gehirn es erfährt.'),
  q2P('Wofür ist der Hirnteil zuständig?', [['Großhirn', 'Denken und Sprache'], ['Kleinhirn', 'Gleichgewicht und Bewegung'], ['Hirnstamm', 'Atmung und Herzschlag']], 'Der Hirnstamm arbeitet auch, wenn du schläfst.'),
  ['Du fährst Rad mit 25 km/h (7 m/s) und reagierst nach 1 Sekunde. Wie weit fährst du, bevor du bremst?', '7 m', ['1 m', '25 m', '14 m'], 'Mit dem Handy in der Hand werden es schnell doppelt so viele.'],
  q2W('Wir benutzen nur 10 % unseres Gehirns.', false, 'Ein Mythos. Im Lauf des Tages ist jeder Bereich aktiv.'),
]);
wzMore('bio', 'hormone', BI.hormone, [
  q2P('Wo wird das Hormon gebildet?', [['Insulin', 'Bauchspeicheldrüse'], ['Adrenalin', 'Nebenniere'], ['Thyroxin', 'Schilddrüse'], ['Melatonin', 'Zirbeldrüse']], 'Hormone reisen mit dem Blut.'),
  q2O('Nach dem Essen: Ordne den Regelkreis.', ['Blutzucker steigt', 'Bauchspeicheldrüse misst es', 'Insulin wird ausgeschüttet', 'Zellen nehmen Zucker auf', 'Blutzucker sinkt'], 'Regelkreise halten den Körper im Gleichgewicht.'),
  ['Du erschrickst vor einem Hund. Dein Herz rast. Was hat Adrenalin noch getan?', 'Zucker für die Muskeln bereitgestellt', ['die Verdauung angekurbelt', 'dich schläfrig gemacht', 'die Pupillen verkleinert'], 'Der Körper bereitet Kampf oder Flucht vor, Verdauung hat Pause.'],
  ['Warum stört Handylicht am Abend den Schlaf?', 'Blaues Licht bremst Melatonin', ['Blaues Licht erzeugt Insulin', 'Licht verbraucht Sauerstoff', 'Es kühlt den Körper aus'], 'Dein Körper denkt, es ist noch Tag.'],
  q2W('Diabetes Typ 1 bekommt man, weil man zu viele Süßigkeiten isst.', false, 'Typ 1 ist eine Autoimmunerkrankung. Niemand ist daran schuld.'),
]);
wzMore('bio', 'immun', BI.immun, [
  q2O('Eine Infektion: Ordne die Abwehr.', ['Erreger dringt ein', 'Fresszellen greifen an', 'Helferzellen geben Alarm', 'Antikörper werden gebildet', 'Gedächtniszellen bleiben'], 'Beim zweiten Mal geht alles viel schneller.'),
  q2S('Aktive oder passive Impfung?', { aktiv: ['Körper bildet selbst Antikörper', 'schützt jahrelang', 'Masern-Impfung'], passiv: ['fertige Antikörper', 'wirkt sofort', 'schützt nur Wochen'] }, 'Passiv impft man im Notfall, z. B. nach einem Schlangenbiss.'),
  ['Warum braucht man jedes Jahr eine neue Grippeimpfung?', 'Das Virus verändert seine Oberfläche ständig', ['Der Körper vergisst nach einem Jahr alles', 'Der Impfstoff wird im Blut zu Wasser', 'Die Grippe wechselt jedes Jahr zu Bakterien'], 'Die alten Antikörper passen dann nicht mehr.'],
  ['Antikörper und Antigen passen zusammen wie …', 'Schlüssel und Schloss', ['Plus und Plus', 'Öl und Wasser', 'zwei Magnete'], 'Jeder Antikörper erkennt nur eine bestimmte Form.'],
  () => { const r = fq.pick([[5, 80], [4, 75], [10, 90], [2, 50]]); return q2N(`Ein Kranker steckt im Schnitt ${r[0]} Menschen an. Wie viel Prozent müssen immun sein, damit die Welle stoppt?`, r[1], '%', `1 − 1 : ${r[0]} = ${r[1]} %. Dann steckt jeder im Schnitt nur noch einen an.`); },
]);
wzMore('bio', 'genetik', BI.genetik, [
  ['In welcher Stadt machte Gregor Mendel seine Erbsenversuche?', 'in Brünn', ['in Wien', 'in Berlin', 'in London'], 'Er lebte dort im Augustinerkloster.'],
  ['Warum eigneten sich Erbsen gut für Mendels Versuche?', 'Sie bestäuben sich selbst und haben klar unterscheidbare Merkmale', ['Sie haben besonders wenige Samen', 'Sie blühen das ganze Jahr', 'Sie haben keine Gene'], 'So blieben die Sorten reinerbig.'],
  ['Was geschah im Jahr 1900 mit Mendels Arbeit?', 'Drei Forscher entdeckten sie wieder', ['Sie wurde verboten', 'Mendel bekam den Nobelpreis', 'Sie wurde zum ersten Mal gedruckt'], 'Mendel war da schon 16 Jahre tot.'],
  q2P('Welche Mendelsche Regel ist das?', [['1. Regel', 'Uniformität'], ['2. Regel', 'Spaltung'], ['3. Regel', 'Unabhängigkeit']], 'Einheitlich, aufgespalten, frei kombiniert.'),
  q2N('In einer F2 wachsen 200 Pflanzen, der Erbgang ist dominant-rezessiv. Wie viele zeigen im Schnitt das rezessive Merkmal?', 50, '', 'Ein Viertel von 200.'),
  ['Welches Verhältnis der Farben erwartet man in der F2 der Wunderblume?', '1 rot : 2 rosa : 1 weiß', ['3 rot : 1 weiß', '1 rot : 1 weiß', '9 : 3 : 3 : 1'], 'Der Erbgang ist intermediär.'],
  ['Zwei gesunde Eltern haben ein betroffenes Kind. Was folgt?', 'Das Merkmal ist rezessiv', ['Das Merkmal ist dominant', 'Das Kind hat eine Modifikation', 'Der Vater hat zwei X-Chromosomen'], 'Beide Eltern tragen das Allel verdeckt.'],
  q2W('Ein Sohn kann ein X-chromosomales Merkmal von seinem Vater erben.', false, 'Vom Vater bekommt er das Y. Das X stammt von der Mutter.'),
  q2S('Modifikation oder Mutation?', { Modifikation: ['Sommerbräune', 'Muskeln durch Training'], Mutation: ['Trisomie 21', 'Sichelzellanämie'] }, 'Bei einer Modifikation bleibt die DNA gleich.'),
  ['Beide Eltern haben Aa. Wie groß ist die Wahrscheinlichkeit für aa beim Kind?', '25 %', ['50 %', '75 %', '0 %'], 'AA, Aa, Aa, aa: eins von vier.'],
  ['Ein Elternteil hat Aa, der andere aa. Wie viele Kinder zeigen im Schnitt das rezessive Merkmal?', 'die Hälfte', ['ein Viertel', 'alle', 'keines'], 'Aa und aa entstehen gleich oft.'],
  ['Zwei Eltern mit Blutgruppe A bekommen ein Kind mit Blutgruppe 0. Geht das?', 'Ja, beide können verdeckt 0 vererben', ['Nein, das ist unmöglich', 'Ja, aber nur bei Zwillingen', 'Nur, wenn ein Großelternteil AB hat'], 'Beide haben dann A0.'],
  ['Wer bestimmt beim Menschen, ob das Kind XX oder XY hat?', 'das Spermium', ['die Eizelle', 'die Ernährung der Mutter', 'die Jahreszeit'], 'Eizellen haben immer ein X, Spermien ein X oder ein Y.'],
  q2P('Was bedeutet das Fachwort?', [['homozygot', 'zwei gleiche Allele'], ['heterozygot', 'zwei verschiedene Allele'], ['Genotyp', 'die Erbanlagen'], ['Phänotyp', 'das sichtbare Merkmal']], 'Homo heißt gleich, hetero verschieden.'),
  ['Warum haben mehr Jungen als Mädchen eine Rot-Grün-Schwäche?', 'Sie haben nur ein X-Chromosom', ['Sie haben zwei Y-Chromosomen', 'Sie sehen von Geburt an weniger', 'Sie bekommen mehr Gene als Mädchen'], 'Mädchen haben meist ein zweites, gesundes X zum Ausgleich.'],
]);
wzMore('bio', 'evolution', BI.evolution, [
  q2O('Ordne nach dem ersten Auftreten.', ['Bakterien', 'Fische', 'Dinosaurier', 'erste Pferde', 'Mensch'], 'Wäre die Erdgeschichte ein Tag, käme der Mensch in den letzten Sekunden.'),
  q2S('Homolog (gleicher Bauplan) oder analog (gleiche Aufgabe)?', { homolog: ['Arm und Walflosse', 'Arm und Fledermausflügel', 'Arm und Pferdebein'], analog: ['Vogelflügel und Insektenflügel', 'Haiflosse und Delfinflosse'] }, 'Homologe Organe beweisen gemeinsame Vorfahren.'),
  ['Ein Insektengift wirkt nach Jahren nicht mehr. Was ist passiert?', 'Zufällig resistente Insekten vermehrten sich', ['Die Insekten haben sich ans Gift gewöhnt', 'Das Gift wurde jedes Jahr dünner', 'Die Insekten haben das Gift verstanden'], 'Kein einzelnes Insekt hat sich verändert, die Mischung hat sich verschoben.'],
  q2W('Der Mensch stammt vom Schimpansen ab.', false, 'Wir haben gemeinsame Vorfahren, die vor etwa 6 bis 7 Millionen Jahren lebten.'),
  ['Warum hat der Pfau so lange Schwanzfedern, obwohl sie bei der Flucht stören?', 'Weibchen bevorzugen prächtige Männchen', ['Sie halten im Winter besonders warm', 'Er kann damit schneller fliegen', 'Sie machen ihn für Tiger unsichtbar'], 'Sexuelle Selektion: Wer gewählt wird, hat Nachkommen.'],
]);
wzMore('bio', 'oeko', BI.oeko, [
  q2S('Abiotisch oder biotisch?', { abiotisch: ['Temperatur', 'Licht', 'pH-Wert'], biotisch: ['Fressfeinde', 'Parasiten', 'Konkurrenz'] }, 'Biotisch heißt: durch andere Lebewesen.'),
  q2N('Von 10.000 kJ in Pflanzen kommen etwa 10 % beim Pflanzenfresser an, davon wieder 10 % beim Räuber. Wie viel kJ sind das?', 100, 'kJ', 'Darum gibt es so wenige Löwen und so viele Gazellen.'),
  q2O('Ein See kippt um. Ordne.', ['Dünger gelangt in den See', 'Algen wachsen massenhaft', 'Algen sterben ab', 'Bakterien verbrauchen Sauerstoff', 'Fische ersticken'], 'Eutrophierung heißt Überdüngung.'),
  ['Hasen vermehren sich stark. Was passiert mit den Füchsen?', 'Sie werden etwas später auch mehr', ['Sie werden sofort weniger', 'Sie wandern alle ab', 'Sie bleiben immer gleich viele'], 'Die Räuberkurve hinkt der Beutekurve hinterher.'],
  q2P('Welche Beziehung ist das?', [['Biene und Blüte', 'Symbiose'], ['Zecke und Hund', 'Parasitismus'], ['Fuchs und Maus', 'Räuber und Beute'], ['zwei Hirsche um eine Wiese', 'Konkurrenz']], 'Bei der Symbiose haben beide etwas davon.'),
]);
wzMore('bio', 'zellbio', BI.zellbio, [
  ['Eine Infusion darf kein reines Wasser sein. Warum?', 'Die Blutzellen würden platzen', ['Die Blutzellen würden schrumpfen', 'Das Blut würde sofort gerinnen', 'Reines Wasser ist sauer'], 'Man nimmt 0,9-prozentige Kochsalzlösung, sie ist isotonisch.'],
  q2S('Braucht der Transport Energie (ATP)?', { ja: ['Natrium-Kalium-Pumpe', 'Endocytose', 'gegen das Gefälle'], nein: ['Diffusion', 'Osmose', 'Kanalprotein'] }, 'Bergab geht von selbst, bergauf kostet.'),
  q2O('Ein Eiweiß wird nach draußen geschickt. Ordne den Weg.', ['Zellkern', 'Ribosom', 'raues ER', 'Golgi-Apparat', 'Vesikel', 'Zellmembran'], 'Vom Bauplan bis zur Auslieferung.'),
  ['Salat mit Dressing wird nach einer Stunde schlapp. Warum?', 'Salz zieht Wasser aus den Zellen', ['Das Öl verdaut die Zellwand', 'Der Salat betreibt keine Atmung mehr', 'Der Essig verdampft das Wasser'], 'Osmose: Wasser strömt zur höheren Konzentration gelöster Stoffe.'],
  q2M('Was spricht dafür, dass Mitochondrien früher Bakterien waren?', ['eigene ringförmige DNA', 'Doppelmembran', 'vermehren sich durch Teilung'], ['eigener Zellkern', 'grüne Farbe'], 'Das ist die Endosymbiontentheorie.'),
]);
wzMore('bio', 'enzyme', BI.enzyme, [
  ['Du erhitzt ein Enzym auf 90 °C und kühlst es wieder ab. Arbeitet es wieder?', 'Nein, seine Form ist zerstört', ['Ja, sogar schneller als vorher', 'Ja, genau wie vorher', 'Nur, wenn man Zucker dazugibt'], 'Wie beim Spiegelei: Denaturiertes Eiweiß wird nicht wieder flüssig.'],
  q2P('Welches Enzym spaltet was?', [['Amylase', 'Stärke'], ['Pepsin', 'Eiweiß'], ['Lipase', 'Fett'], ['Lactase', 'Milchzucker']], 'Die Endung -ase verrät das Enzym.'),
  ['Warum vertragen manche Menschen keine Milch?', 'Ihnen fehlt das Enzym Lactase', ['Sie haben zu viel Pepsin', 'Milch ist für sie zu kalt', 'Ihr Magen ist zu klein'], 'Der Milchzucker landet dann im Dickdarm, wo Bakterien daraus Gas machen.'],
  ['Du gibst immer mehr Substrat dazu, die Reaktion wird aber nicht mehr schneller. Warum?', 'Alle Enzyme sind schon besetzt', ['Das Substrat zerstört die Enzyme', 'Die Enzyme sind aufgebraucht', 'Das Wasser ist verdampft'], 'Das ist die Maximalgeschwindigkeit.'],
  ['RGT-Regel: Bei 10 °C braucht eine Reaktion 40 Minuten. Wie lange etwa bei 20 °C, wenn sie doppelt so schnell läuft?', '20 Minuten', ['80 Minuten', '10 Minuten', '40 Minuten'], 'Darum verdirbt Essen im Kühlschrank langsamer.'],
]);
wzMore('bio', 'stoffw', BI.stoffw, [
  q2O('Ordne die Schritte der Zellatmung.', ['Glykolyse', 'oxidative Decarboxylierung', 'Citratzyklus', 'Atmungskette'], 'Den größten Teil des ATP liefert die Atmungskette.'),
  q2S('Wo läuft es ab?', { Mitochondrium: ['Citratzyklus', 'Atmungskette'], Chloroplast: ['Calvin-Zyklus', 'Lichtreaktion'], Zellplasma: ['Glykolyse', 'Gärung'] }, 'Jeder Schritt hat seinen Raum.'),
  ['Ein Hefeteig geht auf. Was sorgt dafür?', 'CO₂ aus der Gärung', ['Sauerstoff aus der Fotosynthese', 'verdampfender Zucker', 'Luft, die von außen einströmt'], 'Der entstehende Alkohol verdampft beim Backen.'],
  ['Pflanzen atmen auch. Wann?', 'Tag und Nacht', ['nur nachts', 'nur tagsüber', 'nur im Winter'], 'Am Tag überwiegt die Fotosynthese und verdeckt die Atmung.'],
  q2W('Cyanid blockiert die Atmungskette, darum ist es tödlich.', true, 'Die Zellen können dann trotz Sauerstoff kein ATP mehr gewinnen.'),
]);
wzMore('bio', 'molgen', BI.molgen, [
  () => { const P = { A: 'T', T: 'A', G: 'C', C: 'G' }, s = Array.from({ length: 5 }, () => 'ATGC'[m4R(4)]).join(''); return q2T(`Ein DNA-Strang lautet ${s}. Wie lautet der Gegenstrang?`, [...s].map((x) => P[x]).join(''), 'A paart mit T, G mit C.'); },
  () => { const P = { A: 'U', T: 'A', G: 'C', C: 'G' }, s = Array.from({ length: 6 }, () => 'ATGC'[m4R(4)]).join(''); return q2T(`Schreib die mRNA zum codogenen Strang ${s}.`, [...s].map((x) => P[x]).join(''), 'In der RNA steht U statt T.'); },
  () => { const n = m4Ri(2, 9) * 30; return q2N(`Eine mRNA hat ${n} codierende Basen. Für wie viele Codons reicht das?`, n / 3, '', `Drei Basen sind ein Codon: ${n} : 3`); },
  () => { const a = m4Ri(12, 38); return q2N(`Eine DNA enthält ${a} % Adenin. Wie viel Prozent Guanin?`, 50 - a, '%', `A und T zusammen ${2 * a} %, der Rest teilt sich auf G und C auf.`); },
  ['Eine Base wird aus dem Gen gelöscht. Warum ist das oft schlimmer als ein Austausch?', 'Alle folgenden Dreiergruppen verschieben sich', ['Die ganze Zelle verliert ihre Membran', 'Das Gen wandert auf ein anderes Chromosom', 'Ein Austausch wird immer sofort repariert'], 'Man nennt das Rastermutation.'],
  q2O('Vom Gen zum Eiweiß: Ordne.', ['DNA öffnet sich', 'mRNA wird geschrieben', 'mRNA verlässt den Zellkern', 'Ribosom liest Codons', 'Aminosäurekette entsteht'], 'Transkription, dann Translation.'),
]);
wzMore('bio', 'neuro', BI.neuro, [
  q2Pic('nerv'),
  q2O('Ordne das Aktionspotential.', ['Schwelle erreicht', 'Natrium strömt ein', 'Umpolung auf etwa +30 mV', 'Kalium strömt aus', 'kurze Hyperpolarisation', 'Ruhepotential'], 'Das alles dauert rund eine Tausendstelsekunde.'),
  q2O('Ordne die Vorgänge an der Synapse.', ['Aktionspotential kommt an', 'Calcium strömt ein', 'Bläschen verschmelzen mit der Membran', 'Botenstoff wandert durch den Spalt', 'Rezeptoren öffnen Kanäle'], 'Danach wird der Botenstoff abgebaut oder zurückgeholt.'),
  ['Curare besetzt die Rezeptoren am Muskel, ohne sie zu öffnen. Was ist die Folge?', 'Lähmung', ['Dauerkrampf', 'schnellere Reflexe', 'gar keine Wirkung'], 'Der Botenstoff kommt nicht mehr an seinen Platz.'],
  ['Bei Multipler Sklerose wird die Myelinscheide angegriffen. Was passiert mit den Signalen?', 'Sie werden langsamer oder bleiben aus', ['Sie werden schneller', 'Sie werden stärker', 'Sie laufen rückwärts'], 'Ohne Isolierung kann die Erregung nicht springen.'],
  () => { const v = fq.pick([50, 100]), m = fq.pick([0.5, 1, 2]); return q2C(`Ein Signal läuft mit ${v} m/s durch ${wzN(m)} m Nerv. Wie lange braucht es?`, (m / v) * 1000, [m * v, (m / v) * 100, v / m], 'ms', `${wzN(m)} : ${v} Sekunden`); },
]);
wzMore('bio', 'artbildung', BI.artbildung, [
  q2O('Allopatrische Artbildung: Ordne.', ['eine Ausgangsart', 'Gebirge trennt sie', 'verschiedene Mutationen und Selektion', 'Unterschiede wachsen', 'keine gemeinsamen Nachkommen mehr'], 'Dann sind zwei Arten entstanden.'),
  ['Pferd und Esel bekommen ein Maultier, das fast immer unfruchtbar ist. Was heißt das?', 'Pferd und Esel sind verschiedene Arten', ['Pferd und Esel sind eine Art', 'Das Maultier ist eine neue Art', 'Maultiere sind keine Lebewesen'], 'Der biologische Artbegriff verlangt fruchtbare Nachkommen.'],
  q2S('Homologie oder Konvergenz?', { Homologie: ['Maulwurfsarm und Menschenarm', 'Vogelflügel und Fledermaus-Armknochen'], Konvergenz: ['Hai und Delfin: Stromlinie', 'Kaktus und Wolfsmilch: Stacheln', 'Auge von Tintenfisch und Mensch'] }, 'Konvergenz: ähnliche Umwelt, ähnliche Lösung.'),
  ['Nach einem Vulkanausbruch überleben zufällig nur 20 Tiere. Wie heißt die Wirkung auf den Genpool?', 'Flaschenhalseffekt', ['Mimikry', 'Koevolution', 'stabilisierende Selektion'], 'Alle Geparde stammen von wenigen Überlebenden ab, darum sind sie sich so ähnlich.'],
  q2W('Heutige Menschen aus Europa und Asien tragen noch ein paar Prozent Neandertaler-Gene.', true, 'Beide Gruppen hatten vor rund 50.000 Jahren gemeinsame Kinder.'),
]);

wzInstall();
