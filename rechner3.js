/* Rechner, Teil 3: kurze Erklärungen.
   - erkSchritt: Warum macht man diesen Schritt? Öffnet sich beim Antippen einer Zeile im Rechenweg.
   - erkWert: Was bedeutet dieser Wert? Öffnet sich beim Antippen einer Ergebniszeile.
   - erkKurz: ein Satz unter dem Ergebnis, dazu „Mehr dazu“ mit Probe, Merkhilfe und passendem Thema. */

/* ---------- 1. Rechenschritte ---------- */
// [Beschriftung des Schritts, Erklärung]. Der erste Treffer zählt.
const ERK_SCHRITT = [
  // Rechnen mit Zahlen und Brüchen
  [/^Zuerst die Klammer/, 'Was in Klammern steht, gehört zusammen. Deshalb wird es immer zuerst ausgerechnet.'],
  [/^Punkt vor Strich/, 'Mal und Geteilt kommen vor Plus und Minus, auch wenn sie weiter rechts stehen.'],
  [/^Potenz ausrechnen/, 'Die Hochzahl sagt, wie oft die Zahl mit sich selbst malgenommen wird. Zum Beispiel ist 2³ = 2 · 2 · 2 = 8.'],
  [/^Kürzen mit (\d+)/, (m) => `Zähler und Nenner werden beide durch ${m[1]} geteilt. Der Bruch bleibt gleich groß, er ist nur einfacher geschrieben.`],
  [/Hauptnenner (\d+)/, (m) => `Plus und Minus gehen bei Brüchen nur mit gleichem Nenner. ${m[1]} ist die kleinste Zahl, in die beide Nenner passen. Beim Erweitern nimmst du oben und unten mal dieselbe Zahl.`],
  [/^Zähler addieren/, 'Der Nenner sagt, wie groß die Stücke sind. Sie sind jetzt gleich groß, also zählst du nur noch, wie viele es sind.'],
  [/^Zähler subtrahieren/, 'Der Nenner sagt, wie groß die Stücke sind. Sie sind jetzt gleich groß, also nimmst du nur noch Stücke weg.'],
  [/^Zähler mal Zähler/, 'Beim Malnehmen brauchst du keinen gemeinsamen Nenner. Oben mal oben, unten mal unten.'],
  [/^Die ganze Zahl mal den Zähler/, 'Eine ganze Zahl ist ein Bruch mit dem Nenner 1. Deshalb ändert sich nur der Zähler.'],
  [/Kehrbruch/, 'Teilen durch einen Bruch ist dasselbe wie Malnehmen mit dem umgedrehten Bruch. Umgedreht wird nur der zweite Bruch.'],
  [/^Gemischte Zahl/, 'Ganze mal Nenner, plus Zähler. In 1 3/4 stecken 4 Viertel und 3 Viertel, zusammen also 7/4.'],
  [/als? Bruch schreiben$/i, 'Ein Bruchstrich bedeutet Geteilt: 2 : 3 ist dasselbe wie 2/3. Als Bruch bleibt das Ergebnis genau.'],
  // Gleichungen
  [/^Auf beiden Seiten/, 'Stell dir eine Waage vor: Machst du links und rechts dasselbe, bleibt sie im Gleichgewicht. So verschwindet der Teil, der gerade stört.'],
  [/dreht sich das Zeichen/, 'Beim Malnehmen oder Teilen mit einer negativen Zahl dreht sich die Reihenfolge um. Zum Beispiel ist 2 < 3, aber −2 > −3.'],
  [/^Beide Seiten (durch|mal)/, 'Der Buchstabe wird mit einer Zahl malgenommen. Mit der Gegenrechnung wird daraus 1, und der Buchstabe steht allein.'],
  [/^Jede Seite zusammenfassen/, 'Klammern auflösen und dann Gleiches zusammenzählen: x zu x und Zahl zu Zahl.'],
  [/^Der Nenner darf nicht 0/, 'Durch 0 kann man nicht teilen. Zahlen, bei denen der Nenner 0 wird, dürfen deshalb keine Lösung sein.'],
  [/^Mit dem Nenner malnehmen/, 'Nimmst du beide Seiten mit dem Nenner mal, verschwindet der Bruch. Übrig bleibt eine Gleichung ohne Bruchstrich.'],
  [/^Alles auf eine Seite bringen/, 'Steht rechts eine 0, musst du nur noch schauen, wann die linke Seite 0 wird.'],
  [/^Nach .² umstellen/, 'Es kommt nur das Quadrat vor und kein einzelner Buchstabe. Deshalb brauchst du hier keine Lösungsformel.'],
  [/^Wurzel ziehen, plus/, 'Zwei Zahlen haben dasselbe Quadrat. Zum Beispiel ist 3² = 9 und auch (−3)² = 9.'],
  [/^Eine Quadratzahl ist nie negativ/, 'Plus mal plus ergibt plus, und minus mal minus ergibt auch plus.'],
  [/ausklammern(: eine Lösung|$)/, (m, f, t) => (/^Alles/.test(t) ? 'Der gesuchte Buchstabe steckt in mehreren Teilen. Vor der Klammer steht er nur noch einmal und lässt sich freistellen.' : 'Der Buchstabe steckt in jedem Teil. Deshalb kannst du ihn vor eine Klammer ziehen.')],
  [/^Ein Produkt ist 0/, 'Beim Malnehmen kommt nur dann 0 heraus, wenn eine der Zahlen 0 ist. Deshalb darfst du jeden Faktor einzeln gleich 0 setzen.'],
  [/^Mitternachtsformel/, 'Sie löst jede quadratische Gleichung der Form a·x² + b·x + c = 0. Du liest a, b und c mit ihrem Vorzeichen ab.'],
  [/^pq-Formel/, 'Sie löst jede Gleichung der Form x² + p·x + q = 0. p steht vor dem x, q steht allein. Das Vorzeichen gehört immer dazu.'],
  [/teilen, damit/, 'Die pq-Formel gilt nur, wenn vor dem Quadrat keine Zahl mehr steht.'],
  [/^(Diskriminante ausrechnen|Das steht unter der Wurzel)/, 'Dieser Wert heißt Diskriminante und verrät die Anzahl der Lösungen: größer als 0 heißt zwei, gleich 0 heißt eine, kleiner als 0 heißt keine.'],
  [/^Die Wurzel ist 0/, 'Ob du 0 dazuzählst oder abziehst, macht keinen Unterschied. Deshalb fallen beide Lösungen zusammen.'],
  [/^Unter der Wurzel steht eine negative/, 'Keine reelle Zahl ergibt mit sich selbst malgenommen etwas Negatives.'],
  [/Substitution/, 'Mit z statt x² wird aus x⁴ ein z². So entsteht eine normale quadratische Gleichung.'],
  [/^Zurück ersetzen/, 'z war nur ein Platzhalter für das Quadrat. Zu jedem positiven z gehören deshalb zwei Lösungen, eine mit Plus und eine mit Minus.'],
  [/^Negativ, also hier/, 'Ein Quadrat kann nie negativ sein.'],
  [/^Lösung durch Ausprobieren/, 'Sind alle Zahlen der Gleichung ganz, dann teilt jede ganze Lösung die Zahl ohne x. Probier deshalb zuerst kleine Teiler wie 1, −1, 2 und −2.'],
  [/^Polynomdivision/, 'Kennst du eine Lösung, kannst du sie als Klammer abspalten. Die höchste Hochzahl wird dabei um 1 kleiner.'],
  [/^Alles mit .+ auf eine Seite$/, 'Beim Umstellen behandelst du Buchstaben genauso wie Zahlen. Alles ohne den gesuchten Buchstaben kommt auf die andere Seite.'],
  [/^Durch .+ teilen$/, 'Dieser Teil ist mit Mal verbunden. Geteilt ist die Gegenrechnung dazu, danach steht der Buchstabe allein.'],
  [/^Wurzel ziehen \(/, 'Die Wurzel ist die Gegenrechnung zu hoch 2.'],
  [/^Dritte Wurzel/, 'Die dritte Wurzel ist die Gegenrechnung zu hoch 3.'],
  // Ungleichungen und Systeme
  [/^Zuerst die Nullstellen/, 'Nur an den Nullstellen kann die linke Seite von plus nach minus wechseln. Dazwischen bleibt das Vorzeichen gleich.'],
  [/^Probe in jedem Bereich/, 'Eine Zahl pro Bereich reicht, weil sich das Vorzeichen innerhalb eines Bereichs nicht ändert.'],
  [/: . fällt weg$/, 'Du nimmst die Gleichungen so mal, dass vor einem Buchstaben passende Zahlen stehen. Beim Abziehen oder Zusammenzählen verschwindet er. Das ist das Additionsverfahren.'],
  [/^. (und . )*in [IV]+′* einsetzen/, 'Diese Werte kennst du schon. In der Zeile bleibt dann nur noch ein Buchstabe übrig.'],
  [/^Aus [IV]+′* ausrechnen/, 'In dieser Zeile steht nur noch ein Buchstabe. Die Zahl davor teilst du weg.'],
  // Terme
  [/^[12]\. binomische Formel mit/, 'Quadrieren heißt: die Klammer mal sich selbst. Dabei entsteht a·b zweimal. Genau dieses Stück in der Mitte wird oft vergessen.'],
  [/^3\. binomische Formel mit/, 'Beim Ausmultiplizieren heben sich plus a·b und minus a·b auf. Deshalb bleibt nur a² − b² übrig.'],
  [/^Zähler und Nenner in Faktoren/, 'Kürzen darfst du nur Faktoren, also Teile, die mit Mal verbunden sind. Aus einer Summe darf man nicht kürzen.'],
  [/^Durch .+ kürzen$/, 'Dieselbe Klammer steht oben und unten. Geteilt durch sich selbst ergibt sie 1.'],
  // Prozent und Zinsen
  [/^Prozentwert = /, 'Prozent heißt „von Hundert“. Du nimmst also so viele Hundertstel vom Ganzen.'],
  [/^Prozentsatz = /, 'Anteil durch Ganzes ergibt eine Zahl wie 0,15. Mal 100 macht daraus 15 %.'],
  [/^Erst auf 1 %/, 'Kennst du 1 %, kennst du alles: 100 % ist das Hundertfache davon.'],
  [/^(Abnahme|Zunahme)/, 'Der Anfangswert ist immer 100 %. Die Änderung kommt dazu oder geht davon weg.'],
  [/^Anfangswert mal Faktor/, 'So brauchst du nur eine Rechnung und musst die Änderung nicht extra ausrechnen.'],
  [/^Rückwärts/, 'Die Prozent beziehen sich jetzt auf einen anderen Wert. 20 % weniger und danach 20 % mehr ergibt deshalb nicht wieder den Anfang.'],
  [/^Tageszinsen/, 'Erst die Zinsen für ein ganzes Jahr, dann nur der Teil für die angelegten Tage. In Schulaufgaben hat ein Zinsjahr meist 360 Tage.'],
  [/^q = 1 \+ p\/100/, 'Jedes Jahr wird das Guthaben mit q malgenommen. So bringen auch die Zinsen der Vorjahre wieder Zinsen.'],
  // Dreiecke
  [/^Winkelsumme/, 'Alle drei Winkel eines Dreiecks ergeben zusammen immer 180°.'],
  [/^Sinussatz/, 'Teilst du eine Seite durch den Sinus des Winkels gegenüber, kommt bei allen drei Seiten dasselbe heraus.'],
  [/^Kosinussatz/, 'Das ist der Satz des Pythagoras für alle Dreiecke. Der Teil mit dem Kosinus gleicht aus, dass kein rechter Winkel da ist.'],
  [/Pythagoras/, 'Im rechtwinkligen Dreieck gilt: Die Quadrate der beiden kurzen Seiten ergeben zusammen das Quadrat der längsten Seite.'],
  [/^Formel für .+ umgestellt/, 'Der Wert ist schon bekannt, gesucht ist eine Länge. Deshalb wird die Formel rückwärts benutzt.'],
  // Zahlen
  [/^In Primfaktoren zerlegen/, 'Teil so lange durch 2, 3, 5, 7 und so weiter, bis nur noch Primzahlen übrig sind. Für jede Zahl gibt es genau eine solche Zerlegung.'],
  [/^Alles, was in jeder Zahl/, 'Nimm nur Primfaktoren, die in jeder der Zahlen vorkommen. Den ggT brauchst du zum Beispiel beim Kürzen.'],
  [/^Jeder Faktor so oft/, 'So passt jede der Zahlen hinein, und das Ergebnis ist trotzdem so klein wie möglich. Bei Brüchen ist das kgV der Nenner der Hauptnenner.'],
  [/^Euklidischer Algorithmus/, 'Teil die größere durch die kleinere Zahl und mach dann mit dem Rest weiter. Der letzte Rest vor der 0 ist der ggT.'],
  // Steckbrief
  [/also Ansatz mit Grad/, 'Jede Bedingung liefert eine Gleichung. Du brauchst so viele Gleichungen, wie es unbekannte Buchstaben gibt.'],
  [/: f\(/, 'Der Punkt liegt auf dem Graphen. Setzt du x in f ein, muss y herauskommen.'],
  [/: f′\(/, 'f′ gibt die Steigung an. An Hoch- und Tiefpunkten ist sie 0.'],
  [/: f′′\(/, 'f″ beschreibt die Krümmung. An einem Wendepunkt ist sie 0.'],
  [/^Einsetzen/, 'Die Zahlen kommen an die Stelle der Buchstaben. Um negative Zahlen gehört dabei eine Klammer.'],
];
// Woher kommen die Formeln bei Flächen und Körpern?
const ERK_FORM = {
  kreis: { d: 'Der Durchmesser geht einmal ganz durch die Mitte, also zweimal der Radius.', U: 'Der Umfang ist immer etwa 3,14-mal so lang wie der Durchmesser. Diese Zahl heißt π.', A: 'Schneidest du den Kreis in viele schmale Stücke und legst sie abwechselnd nebeneinander, entsteht fast ein Rechteck. Es ist π · r breit und r hoch.' },
  rechteck: { A: 'So viele Kästchen passen hinein: a in jeder Reihe und b Reihen.', U: 'Einmal außen herum läufst du jede Seite zweimal.', d: 'Die Diagonale teilt das Rechteck in zwei rechtwinklige Dreiecke. Deshalb hilft der Satz des Pythagoras.' },
  dreieck: { A: 'Jedes Dreieck ist genau halb so groß wie das Parallelogramm mit derselben Grundseite und Höhe.' },
  parallel: { A: 'Schneidest du links ein Dreieck ab und setzt es rechts an, entsteht ein Rechteck mit derselben Fläche.' },
  trapez: { A: 'Du nimmst den Mittelwert der beiden parallelen Seiten. So wird aus dem Trapez ein gleich großes Rechteck.' },
  sektor: { b: 'Der Winkel sagt, welcher Teil des ganzen Kreises es ist. Diesen Teil nimmst du vom Umfang.', A: 'Der Winkel sagt, welcher Teil des ganzen Kreises es ist. Diesen Teil nimmst du von der Fläche.' },
  wuerfel: { V: 'Grundfläche a · a mal Höhe a.', O: 'Ein Würfel hat 6 gleich große Quadrate als Seiten.', e: 'Zweimal Pythagoras: erst die Diagonale am Boden, dann schräg nach oben.' },
  quader: { V: 'Grundfläche a · b mal Höhe c.', O: 'Es gibt drei verschiedene Rechtecke, und jedes kommt zweimal vor.', e: 'Zweimal Pythagoras: erst die Diagonale am Boden, dann schräg nach oben.' },
  zylinder: { V: 'Grundfläche mal Höhe. Die Grundfläche ist ein Kreis.', M: 'Rollst du den Mantel ab, entsteht ein Rechteck. Es ist so breit wie der Umfang des Kreises und so hoch wie der Zylinder.', O: 'Mantel plus zwei Kreise, einer oben und einer unten.' },
  kegel: { s: 'Radius, Höhe und Mantellinie bilden ein rechtwinkliges Dreieck. Deshalb gilt der Satz des Pythagoras.', V: 'In einen Zylinder mit gleicher Grundfläche und Höhe passt der Kegel genau dreimal.', M: 'Aufgeklappt ist der Mantel ein Kreisausschnitt mit dem Radius s.', O: 'Mantel plus der Kreis unten.' },
  pyramide: { V: 'In einen Quader mit gleicher Grundfläche und Höhe passt die Pyramide genau dreimal.', s: 'Die Höhe und die halbe Grundkante bilden mit der Seitenhöhe ein rechtwinkliges Dreieck.', O: 'Das Quadrat unten plus vier gleiche Dreiecke.' },
  kugel: { V: 'Die Kugel füllt genau zwei Drittel des Zylinders, in den sie gerade so passt.', O: 'Die Oberfläche ist so groß wie vier Kreise mit demselben Radius.' },
};
function erkSchritt(label, formel) {
  const t = String(label || '');
  for (const [re, x] of ERK_SCHRITT) { const m = re.exec(t); if (m) return typeof x === 'function' ? x(m, formel, t) : x; }
  return null;
}

/* ---------- 2. Werte in Ergebnislisten ---------- */
const ERK_WERT = [
  // Zahlen
  [/^Primfaktoren/, 'Primzahlen lassen sich nur durch 1 und sich selbst teilen. Aus ihnen kann man jede andere Zahl durch Malnehmen bauen.'],
  [/^Teiler \(/, 'Durch diese Zahlen lässt sich die Zahl ohne Rest teilen. In Klammern steht, wie viele es sind.'],
  [/^Teilbar durch/, 'Die Regeln dazu: Durch 2, wenn die letzte Ziffer gerade ist. Durch 5, wenn sie 0 oder 5 ist. Durch 3 oder 9, wenn die Quersumme es ist. Durch 4, wenn die letzten beiden Ziffern es sind.'],
  [/^Quersumme/, 'Alle Ziffern zusammengezählt. Ist die Quersumme durch 3 oder 9 teilbar, ist es auch die Zahl.'],
  [/^Binär/, 'Computer rechnen nur mit 0 und 1. Jede Stelle ist doppelt so viel wert wie die rechts daneben: 1, 2, 4, 8, 16.'],
  [/^Hexadezimal/, 'Ein Zahlensystem mit 16 Ziffern. Nach der 9 kommen A bis F für 10 bis 15.'],
  [/^Römisch/, 'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. Steht ein kleineres Zeichen vor einem größeren, wird es abgezogen.'],
  // Analysis
  [/^f′\(x\)/, 'Die erste Ableitung gibt an jeder Stelle die Steigung von f an. Bei xⁿ kommt die Hochzahl nach vorn und wird oben um 1 kleiner.'],
  [/^f″\(x\)/, 'Die Ableitung der Ableitung. Sie zeigt die Krümmung: Ist sie positiv, macht der Graph eine Linkskurve, ist sie negativ, eine Rechtskurve.'],
  [/^f‴\(x\)/, 'Damit prüfst du Wendepunkte: Ist f″ dort 0 und f‴ nicht 0, liegt ein Wendepunkt vor.'],
  [/^Stammfunktion/, 'Die Gegenrichtung zum Ableiten: Leitest du F ab, bekommst du wieder f.'],
  [/^1\. Ableitungen/, null],
  [/Symmetrie/, 'Setz −x statt x ein. Kommt dasselbe heraus, ist der Graph an der y-Achse gespiegelt. Kommt genau das Gegenteil heraus, ist er punktsymmetrisch zum Ursprung.'],
  [/Nullstellen/, 'Hier trifft der Graph die x-Achse. Du findest sie, indem du f(x) = 0 löst.'],
  [/y-Achse/, 'Auf der y-Achse ist x = 0. Du musst also nur 0 einsetzen.'],
  [/Extrempunkte/, 'Hoch- und Tiefpunkte. Dort ist der Graph für einen Moment waagerecht, die Steigung ist also 0.'],
  [/Sattelpunkte/, 'Der Graph wird kurz waagerecht, läuft danach aber in dieselbe Richtung weiter.'],
  [/Wendepunkte/, 'Hier wechselt der Graph von einer Linkskurve in eine Rechtskurve oder umgekehrt.'],
  [/Monotonie/, 'Ist f′ positiv, steigt der Graph. Ist f′ negativ, fällt er.'],
  [/Krümmung/, 'Stell dir vor, du fährst auf dem Graphen von links nach rechts Rad. Lenkst du nach links, ist er linksgekrümmt.'],
  [/^9\. Verhalten|^lim für/, 'Wohin läuft der Graph ganz weit außen? Dort bestimmt meistens der Teil, der am schnellsten wächst.'],
  [/^Rechnung$/, (m, v) => (/^F\(/.test(v) ? 'Obere Grenze einsetzen, untere Grenze einsetzen, dann abziehen. So rechnet man jedes bestimmte Integral.' : 'Die Gerade wird in die Ebene eingesetzt. Übrig bleibt eine Gleichung, in der nur t unbekannt ist.')],
  [/^∫/, 'Das Integral zählt Flächen über der x-Achse positiv und Flächen darunter negativ.'],
  [/^Fläche zwischen Graph/, 'Hier zählt jede Fläche positiv, auch die unter der x-Achse. Deshalb kann der Wert größer sein als das Integral.'],
  [/^von (links|rechts)/, 'Du näherst dich der Stelle nur von dieser Seite und schaust, welchem Wert f(x) immer näher kommt.'],
  [/^Berührpunkt/, 'Setz x₀ in f ein, dann bekommst du die Höhe dieses Punkts.'],
  [/^Steigung m/, 'Die Ableitung an dieser Stelle ist genau die Steigung der Tangente.'],
  [/^Tangente/, 'Die Gerade, die den Graphen in diesem Punkt berührt und dort dieselbe Steigung hat.'],
  [/^Normale$/, 'Sie steht senkrecht auf der Tangente. Ihre Steigung ist −1 geteilt durch m.'],
  [/^Steigungswinkel/, 'Der Winkel zwischen Tangente und x-Achse. Es gilt tan(α) = m.'],
  // Vektoren
  [/^\|a × b\|/, 'So groß ist das Parallelogramm, das a und b aufspannen.'],
  [/^\|[ab]\|/, 'Die Länge des Vektors. Sie kommt vom Satz des Pythagoras: Koordinaten quadrieren, zusammenzählen, Wurzel ziehen.'],
  [/^a \+ b/, 'Häng b an die Spitze von a. Gerechnet wird Koordinate für Koordinate.'],
  [/^a − b/, 'Dieser Vektor zeigt von der Spitze von b zur Spitze von a.'],
  [/^Skalarprodukt/, 'Gleiche Koordinaten malnehmen und alles zusammenzählen. Kommt 0 heraus, stehen die Vektoren senkrecht aufeinander.'],
  [/^Kreuzprodukt/, 'Dieser Vektor steht senkrecht auf a und auf b. Damit findest du zum Beispiel den Normalenvektor einer Ebene.'],
  [/^Fläche Dreieck/, 'Das Dreieck aus a und b ist genau halb so groß wie das Parallelogramm.'],
  [/^Winkel zwischen/, 'cos(α) ist das Skalarprodukt geteilt durch die beiden Längen.'],
  [/^Einheitsvektor/, 'Gleiche Richtung, aber Länge 1. Dafür teilst du jede Koordinate durch die Länge.'],
  [/^orthogonal/, 'Orthogonal heißt senkrecht. Das ist genau dann so, wenn das Skalarprodukt 0 ist.'],
  [/^kollinear/, 'Kollinear heißt: Ein Vektor ist ein Vielfaches des anderen. Sie zeigen in dieselbe oder genau in die Gegenrichtung.'],
  [/^Lotfußpunkt/, 'Hier trifft die kürzeste, senkrechte Verbindung vom Punkt aus auf.'],
  [/^Spiegelpunkt/, 'Geh vom Punkt zum Lotfußpunkt und dann genauso weit weiter.'],
  [/^Lage$/, (m, v) => (/windschief/.test(v) ? 'Windschief heißt: Die Geraden sind nicht parallel und treffen sich trotzdem nicht, wie zwei Straßen auf einer Brücke und darunter.' : /parallel/.test(v) ? 'Parallel heißt: überall gleicher Abstand und kein gemeinsamer Punkt.' : /identisch|liegt in/.test(v) ? 'Jeder Punkt des einen gehört auch zum anderen.' : 'Es gibt gemeinsame Punkte. Du findest sie, indem du beide Gleichungen gleichzeitig erfüllst.')],
  [/^Schnittpunkt/, 'Dieser Punkt erfüllt beide Gleichungen.'],
  [/^Schnittgerade/, 'Alle Punkte, die in beiden Ebenen liegen.'],
  [/^Schnittwinkel/, 'Gemeint ist immer der kleinere Winkel, also höchstens 90°.'],
  [/^Abstand/, 'Gemeint ist immer die kürzeste Verbindung. Sie steht senkrecht.'],
  [/^Koordinatenform/, 'Setzt du einen Punkt ein und stimmt die Gleichung, liegt er in der Ebene. Die Zahlen vor x, y und z sind der Normalenvektor.'],
  [/^Normalenvektor/, 'Er steht senkrecht auf der Ebene und legt ihre Richtung fest.'],
  [/^Normalenform/, 'Ein Punkt liegt in der Ebene, wenn der Weg vom Stützpunkt zu ihm senkrecht zum Normalenvektor ist.'],
  [/^Parameterform/, 'Ein Startpunkt und zwei Richtungen. Mit r und s erreichst du jeden Punkt der Ebene.'],
  [/^Hessesche/, 'Die Koordinatenform, geteilt durch die Länge des Normalenvektors. Setzt du einen Punkt ein, kommt sein Abstand heraus.'],
  [/^Spurpunkte/, 'Hier schneidet die Ebene die Koordinatenachsen. Zwei der drei Koordinaten sind dort 0.'],
  // Matrizen
  [/^Größe von A/, 'Zuerst die Zeilen, dann die Spalten.'],
  [/^Rang von A/, 'So viele Zeilen sind wirklich unabhängig, also nicht aus den anderen zusammengesetzt.'],
  [/^Determinante/, 'Ist sie nicht 0, gibt es eine inverse Matrix, und jedes Gleichungssystem mit A hat genau eine Lösung.'],
  [/^Stabile Verteilung/, 'Diese Verteilung ändert sich beim Malnehmen mit A nicht mehr. Oft pendelt sich alles langfristig dort ein.'],
  [/^Gleichungssystem A/, 'Jede Zeile von A ist eine Gleichung, die Ergebnisse stehen in b.'],
  // Stochastik
  [/^P\(X = /, 'Die Wahrscheinlichkeit für genau diese Anzahl an Treffern.'],
  [/^P\(X ≤ /, 'Höchstens so viel. Das ist alles bis zu diesem Wert zusammen, der Wert selbst zählt mit.'],
  [/^P\(X < /, 'Weniger als dieser Wert. Der Wert selbst zählt nicht mit.'],
  [/^P\(X ≥ /, 'Mindestens so viel. Meist rechnet man 1 minus das Gegenteil.'],
  [/^P\(X > /, 'Mehr als dieser Wert. Der Wert selbst zählt nicht mit.'],
  [/^P\(.+ ≤ X ≤ /, 'Alles zwischen den beiden Grenzen zusammen, die Grenzen zählen mit.'],
  [/^x mit P\(/, 'Unter diesem Wert liegt genau der gewünschte Anteil. So ein Wert heißt Quantil.'],
  [/^Dichte/, 'Die Höhe der Glockenkurve an dieser Stelle. Das ist keine Wahrscheinlichkeit, erst die Fläche darunter ist eine.'],
  [/^Standardisiert/, 'z sagt, wie viele Standardabweichungen ein Wert vom Mittelwert entfernt ist.'],
  [/^Erwartungswert/, 'So viel kommt im Schnitt heraus, wenn du den Versuch sehr oft wiederholst.'],
  [/^Formel P\(X/, 'Links die Anzahl der Möglichkeiten, dann die Treffer, dann die Nieten. Alles wird malgenommen.'],
  [/^n! = /, 'So viele Reihenfolgen gibt es für n verschiedene Dinge: n · (n − 1) · … · 1.'],
  [/^Kombination ohne/, 'Die Reihenfolge ist egal, und nichts kommt doppelt vor, wie beim Lotto.'],
  [/^Variation ohne/, 'Die Reihenfolge zählt, und nichts kommt doppelt vor, wie bei Gold, Silber und Bronze.'],
  [/^Variation mit/, 'Die Reihenfolge zählt, und alles darf mehrmals vorkommen, wie bei einem Zahlenschloss.'],
  [/^Kombination mit/, 'Die Reihenfolge ist egal, und alles darf mehrmals vorkommen, wie bei drei Kugeln Eis im Becher.'],
  [/^Summe der Wahrscheinlichkeiten/, 'Irgendetwas passiert immer. Deshalb müssen alle zusammen 1 ergeben.'],
  [/^Kleinstes n/, 'So oft musst du es mindestens versuchen, damit die Wahrscheinlichkeit groß genug ist.'],
  [/^Probe: P/, 'Mit diesem n wird die gewünschte Wahrscheinlichkeit erreicht, mit einem Versuch weniger noch nicht.'],
  // Statistik
  [/^Mittelwert/, 'Alle Werte zusammengezählt und durch die Anzahl geteilt. Ein einzelner Ausreißer kann ihn stark verschieben.'],
  [/^Median/, 'Der Wert in der Mitte, wenn du alles der Größe nach ordnest. Ausreißer stören ihn kaum.'],
  [/^Modalwert/, 'Der Wert, der am häufigsten vorkommt.'],
  [/^Spannweite/, 'Größter Wert minus kleinster Wert.'],
  [/^Unteres Quartil/, 'Etwa ein Viertel der Werte liegt darunter. Je nach Schulbuch wird es etwas anders berechnet, das Ergebnis kann leicht abweichen.'],
  [/^Oberes Quartil/, 'Etwa ein Viertel der Werte liegt darüber. Je nach Schulbuch wird es etwas anders berechnet, das Ergebnis kann leicht abweichen.'],
  [/^Varianz \(Stich/, 'Der Durchschnitt der quadrierten Abstände zum Mittelwert, geteilt durch n − 1. Nimm sie, wenn du nur einen Teil aller Werte kennst.'],
  [/^Varianz/, 'Der Durchschnitt der quadrierten Abstände zum Mittelwert. Je größer sie ist, desto stärker streuen die Werte.'],
  [/^Standardabweichung/, 'Die Wurzel aus der Varianz. Sie sagt, wie weit die Werte typischerweise vom Mittelwert entfernt liegen.'],
];
function erkWert(label, wert) {
  const t = String(label || '').trim();
  for (const [re, x] of ERK_WERT) { const m = re.exec(t); if (m) return typeof x === 'function' ? x(m, String(wert ?? '')) : x; }
  return null;
}

/* ---------- 3. Bausteine zum Aufklappen ---------- */
// Macht aus einer Zeile eine, die beim Antippen eine Erklärung zeigt. label ist der Knopf, row die ganze Zeile.
function erkZeile(row, label, text) {
  if (!text) { row.append(...[label].filter(Boolean)); return row; }
  const box = el('p', { class: 'erk-text', hidden: true }, text);
  const btn = el('button', { class: 'erk-frage', type: 'button', 'aria-expanded': 'false' }, label, uiIcon('circle-help'));
  row.classList.add('erk');
  row.append(btn, box);
  row.addEventListener('click', (e) => {
    if (e.target.closest('.erk-text') || String(window.getSelection?.() || '')) return;
    box.hidden = !box.hidden; btn.setAttribute('aria-expanded', String(!box.hidden)); row.classList.toggle('open', !box.hidden);
  });
  return row;
}
const erkLi = (formel, why, text = erkSchritt(why, formel), vor = null) => erkZeile(el('li', {}, formel && el('span', { class: 'cx-eqs' }, vor, cxRender(formel))), why && el('small', {}, why), text);
function erkXRow(label, value) {
  const row = erkZeile(el('div', { class: 'x-row' }), el('span', {}, label), erkWert(label, value instanceof Node ? value.textContent : value));
  row.firstChild.after(value instanceof Node && value.tagName === 'B' ? value : el('b', {}, value));
  return row;
}
// Ein Satz, der immer zu sehen ist, und mehr auf Wunsch
function erkKurz(kurz, mehr = [], thema = null) {
  mehr = mehr.filter(Boolean);
  if (!kurz) return null;
  const more = el('div', { class: 'erk-mehr', hidden: true }, mehr.length > 0 && el('ul', {}, mehr.map((t) => el('li', {}, t))),
    thema && el('button', { class: 'erk-thema', onclick: () => { wissenOpen('mathe', thema[0]); window.scrollTo(0, 0); } }, uiIcon('book-open'), el('span', {}, `Thema lernen: ${thema[1]}`), uiIcon('chevron-right')));
  const btn = (mehr.length > 0 || thema) && el('button', { class: 'erk-auf', 'aria-expanded': 'false', onclick: () => { more.hidden = !more.hidden; btn.setAttribute('aria-expanded', String(!more.hidden)); btn.firstChild.textContent = more.hidden ? 'Mehr dazu' : 'Weniger'; } }, el('span', {}, 'Mehr dazu'), uiIcon('chevron-down'));
  return el('div', { class: 'erk-kurz' }, uiIcon('lightbulb'), el('div', {}, el('p', {}, kurz), btn, more));
}
const ERK_THEMA = {
  bruch: ['bruchrechnung', 'Bruchrechnung'], prozent: ['prozentrechnung', 'Prozent und Zinsen'], term: ['terme-und-binomische-formeln', 'Terme und binomische Formeln'], potenz: ['potenzen-wurzeln-logarithmen', 'Potenzen, Wurzeln, Logarithmen'],
  lgs: ['lineare-gleichungssysteme', 'Lineare Gleichungssysteme'], linear: ['lineare-funktionen', 'Lineare Funktionen'], quad: ['quadratische-funktionen', 'Quadratische Funktionen'], ganz: ['ganzrationale-funktionen', 'Ganzrationale Funktionen'], exp: ['exponentielles-wachstum', 'Exponentielles Wachstum'],
  pyth: ['satz-des-pythagoras', 'Satz des Pythagoras'], kreis: ['kreis-und-koerper', 'Kreis und Körper'], trig: ['trigonometrie', 'Sinus, Kosinus, Tangens'], sinus: ['sinusfunktion', 'Sinusfunktion'], abl: ['ableitung', 'Die Ableitung verstehen'], regeln: ['ableitungsregeln', 'Ableitungsregeln'], kurve: ['kurvendiskussion', 'Kurvendiskussion'], integral: ['integralrechnung', 'Integralrechnung'],
  vektor: ['vektoren', 'Vektoren'], gerade: ['geraden-im-raum', 'Geraden im Raum'], ebene: ['ebenen', 'Ebenen im Raum'], abstand: ['abstaende-und-winkel', 'Abstände und Winkel'], wkt: ['wahrscheinlichkeit', 'Wahrscheinlichkeit'], binom: ['binomialverteilung', 'Binomialverteilung'],
};

/* ---------- 4. Sätze zu Gleichungen, Ungleichungen, Termen ---------- */
// L und R: beide Seiten als Bruch aus Polynomen, out: gültige Lösungen
function erkGleichung(L, R, v, deg, out, den, weg) {
  const at = ({ n, d }, x) => { const a = uAt(coefs(n, v), x), b = uAt(coefs(d, v), x); return qText(qDiv(a, b)); };
  const probe = (r) => { try { const l = at(L, r.q); return l === at(R, r.q) ? l : null; } catch (e) { return null; } };
  const exact = out.filter((r) => r.q), mehr = [];
  if (deg === 1 && !den) {
    const p = exact[0] && probe(exact[0]);
    return erkKurz(p ? `Probe: Setz ${v} = ${out[0].t} ein, dann kommt links und rechts ${p} heraus.` : `Nur für diese eine Zahl sind beide Seiten gleich groß.`,
      ['Ziel ist immer, dass der Buchstabe allein auf einer Seite steht. Dafür machst du Schritt für Schritt die Gegenrechnung: Minus gegen Plus, Geteilt gegen Mal.', 'Häufiger Fehler: Beim Rüberbringen das Vorzeichen vergessen.'], ERK_THEMA.linear);
  }
  exact.slice(0, 4).forEach((r) => { const p = probe(r); if (p) mehr.push(`Probe mit ${v} = ${r.t}: links ${p}, rechts ${p}.`); });
  if (den) return erkKurz(out.length ? 'Bei Brüchen mit x im Nenner prüfst du am Ende immer, ob der Nenner 0 wird. ' + (weg ? 'Solche Zahlen fallen weg.' : 'Hier passt es.') : 'Es bleibt keine Zahl übrig, für die beide Seiten gleich sind.', mehr, ERK_THEMA.bruch);
  const thema = deg === 2 ? ERK_THEMA.quad : ERK_THEMA.ganz;
  if (deg === 2) {
    const kurz = !out.length ? 'Keine Zahl passt. Der Graph dazu ist eine Parabel, die die x-Achse nie trifft.'
      : out.length === 1 ? 'Es gibt nur eine Lösung. Die Parabel dazu berührt die x-Achse genau an dieser Stelle.'
        : 'Beide Zahlen erfüllen die Gleichung. Bringst du alles auf eine Seite, schneidet die Parabel dazu genau dort die x-Achse.';
    mehr.push('Eine quadratische Gleichung hat höchstens zwei Lösungen.', xs('eqWeg', 'pq') === 'pq' ? 'Häufiger Fehler: Das Vorzeichen von p und q vergessen. Bei x² − 5x + 6 ist p = −5.' : 'Häufiger Fehler: Bei negativem b die Klammer vergessen. (−5)² ist 25 und nicht −25.');
    return erkKurz(kurz, mehr, thema);
  }
  mehr.push(`Bei der Hochzahl ${deg} gibt es höchstens ${deg} verschiedene Lösungen.`);
  return erkKurz(out.length === 0 ? 'Keine reelle Zahl passt. Der Graph dazu trifft die x-Achse nie.' : out.length === 1 ? 'Nur für diese Zahl stimmt die Gleichung. Hier trifft der Graph die x-Achse.' : 'Alle diese Zahlen erfüllen die Gleichung. Es sind die Stellen, an denen der Graph die x-Achse trifft.', mehr, thema);
}
const erkFormel = (want) => erkKurz(`Jetzt steht ${want} allein. Setz für die anderen Buchstaben deine Zahlen ein, dann bekommst du ${want} direkt.`, ['Stell immer zuerst um und setz erst danach die Zahlen ein. So bleibt es übersichtlich.', 'Rechne vorher alle Einheiten passend um, zum Beispiel Minuten in Stunden.']);
function erkUngleichung(v, op, text, all, none, deg) {
  if (none) return erkKurz('Egal, welche Zahl du einsetzt: Die Ungleichung stimmt nie.');
  if (all) return erkKurz('Egal, welche Zahl du einsetzt: Die Ungleichung stimmt immer.');
  if (text.every((t) => / = /.test(t))) return erkKurz(text.length === 1 ? 'Nur diese eine Zahl passt. Rechts und links davon stimmt die Ungleichung nicht.' : 'Nur diese einzelnen Zahlen passen, dazwischen stimmt die Ungleichung nicht.', [], ERK_THEMA.quad);
  return erkKurz(`Nicht nur eine Zahl passt, sondern alle im markierten Bereich. ${/[≤≥]/.test(op) ? 'Die Grenze gehört dazu, deshalb ist der Punkt ausgefüllt.' : 'Die Grenze selbst gehört nicht dazu, deshalb ist der Punkt leer.'}`,
    [deg === 1 ? 'Rechne wie bei einer Gleichung. Nur beim Malnehmen oder Teilen mit einer negativen Zahl dreht sich das Zeichen um.' : 'Such zuerst die Nullstellen und prüf dann in jedem Bereich dazwischen eine Zahl.', 'Zur Kontrolle setzt du eine Zahl aus dem markierten Bereich ein und eine von außerhalb.'], deg === 1 ? ERK_THEMA.linear : ERK_THEMA.quad);
}
function erkSystem(vars, art) {
  const zwei = vars.length === 2;
  if (art === 'none') return erkKurz(zwei ? 'Keine Zahlen erfüllen alle Gleichungen gleichzeitig. Bei zwei Gleichungen sind das zwei parallele Geraden.' : 'Keine Zahlen erfüllen alle Gleichungen gleichzeitig.', [], ERK_THEMA.lgs);
  if (art === 'many') return erkKurz('Mindestens eine Gleichung sagt nichts Neues. Du kannst einen Buchstaben frei wählen und die anderen daraus ausrechnen.', [], ERK_THEMA.lgs);
  return erkKurz(zwei ? 'Diese beiden Zahlen passen in alle Gleichungen gleichzeitig. Im Bild ist das der Punkt, an dem sich die Geraden schneiden.' : 'Diese Zahlen passen in alle Gleichungen gleichzeitig.',
    ['Setz die Werte zur Probe in jede Gleichung ein, nicht nur in eine.', 'Steht in einer Gleichung schon ein Buchstabe allein, geht es mit Einsetzen oft schneller.'], ERK_THEMA.lgs);
}
function erkTerm(raw, bruch, produkt) {
  return erkKurz(bruch ? 'Kürzen darfst du nur, was oben und unten als ganzer Faktor steht.' : produkt ? 'Beide Schreibweisen sind gleich viel wert. Die Summe ist gut zum Zusammenfassen, das Produkt zum Kürzen und für Nullstellen.' : 'Egal, welche Zahl du einsetzt: Der umgeformte Term ergibt immer dasselbe wie der alte.',
    ['Zusammenfassen darfst du nur Gleiches: 3x + 2x = 5x, aber 3x + 2 bleibt stehen.', 'Steht ein Minus vor der Klammer, ändern sich beim Auflösen alle Vorzeichen darin.', 'Zur Kontrolle setzt du in beide Terme dieselbe Zahl ein. Es muss dasselbe herauskommen.'], bruch ? ERK_THEMA.bruch : ERK_THEMA.term);
}

/* ---------- 5. Sätze zu Prozent, Einheiten, Geometrie, Zahlen ---------- */
function erkProzent(tab, d) {
  const N = (x) => r2N(x, 7), T = ERK_THEMA.prozent;
  if (tab === 'w') return erkKurz(`${N(d.p)} % von ${N(d.G)} sind ${N(d.W)}. Das heißt: Von je 100 nimmst du ${N(d.p)}.`, ['Das Ganze ist immer 100 % und heißt Grundwert. Der Teil davon ist der Prozentwert.', `Mit dem Taschenrechner geht es am schnellsten so: ${N(d.G)} · ${N(d.p / 100)}.`], T);
  if (tab === 'p') return erkKurz(`${N(d.W)} ist ${N(d.p)} % von ${N(d.G)}.`, ['Teil immer durch das Ganze, nicht durch den Teil.', d.p > 100 && 'Mehr als 100 % heißt: Der Anteil ist größer als das Ganze, mit dem du vergleichst.'], T);
  if (tab === 'g') return erkKurz(`Wenn ${N(d.p)} % schon ${N(d.W)} sind, dann sind 100 % zusammen ${N(d.G)}.`, ['Der Grundwert ist das Ganze vor der Rechnung, zum Beispiel der alte Preis.'], T);
  if (tab === 'ch') return erkKurz(d.p < 0 ? `${N(-d.p)} % weniger heißt: Es bleiben ${N(100 + d.p)} % übrig.` : `${N(d.p)} % mehr heißt: Du hast jetzt ${N(100 + d.p)} % vom Anfang.`, ['Zwei Änderungen nacheinander darfst du nicht einfach zusammenzählen. Nimm die Faktoren mal: 10 % mehr und noch mal 10 % mehr sind 1,1 · 1,1 = 1,21, also 21 % mehr.'], T);
  if (tab === 'z') return erkKurz(`Für ${N(d.t)} Tage bekommst du ${N(d.t / 360 * 100)} % der Zinsen eines ganzen Jahres.`, ['Kapital, Zinssatz und Zinsen sind dasselbe wie Grundwert, Prozentsatz und Prozentwert. Nur die Zeit kommt dazu.'], T);
  if (tab === 'zz') return erkKurz(`Ohne Zinseszins wären es nur ${fmtNum(Math.round(d.K * d.p * d.n) / 100, 12)} € Zinsen. Der Rest kommt davon, dass auch die Zinsen Zinsen bringen.`, ['Das Guthaben wächst jedes Jahr ein bisschen stärker. So etwas heißt exponentielles Wachstum.'], ERK_THEMA.exp);
  return d.anti ? erkKurz('Je mehr, desto weniger: Links mal und rechts geteilt. Das Produkt aus beiden Zahlen bleibt immer gleich.', ['Beispiel: Doppelt so viele Leute brauchen für dieselbe Arbeit nur halb so lange.'], T)
    : erkKurz('Je mehr, desto mehr: Du rechnest auf beiden Seiten immer dasselbe, erst auf 1 und dann auf die neue Menge.', ['Beispiel: Doppelt so viele Brötchen kosten doppelt so viel.', 'Frag dich vorher: Wird es mehr oder weniger? Davon hängt ab, welcher Dreisatz passt.'], T);
}
const ERK_EINHEIT = {
  len: 'Bei Längen gehst du meist in Zehnerschritten: 1 m = 10 dm = 100 cm = 1000 mm.', area: 'Bei Flächen ist jeder Schritt 100 statt 10, weil Länge und Breite umgerechnet werden: 1 m² = 100 dm².', vol: 'Bei Volumen ist jeder Schritt 1000, weil es drei Richtungen gibt. Gut zu merken: 1 dm³ ist genau 1 Liter.',
  mass: 'Bei der Masse ist jeder Schritt 1000: 1 t = 1000 kg, 1 kg = 1000 g.', time: 'Zeit läuft in 60er-Schritten, nicht in 10ern. 1,5 Stunden sind deshalb 90 Minuten und nicht 1 h 50 min.', speed: 'Eine Stunde hat 3600 Sekunden, ein Kilometer 1000 Meter. Daher kommt die 3,6 zwischen m/s und km/h.',
  temp: 'Celsius und Kelvin haben gleich große Schritte, nur der Nullpunkt ist verschoben. Bei Fahrenheit sind auch die Schritte anders.', data: 'Hier zählt jeder Schritt 1000. Manche Programme rechnen mit 1024, deshalb zeigt der Computer oft etwas weniger an.', en: '1 kWh verbraucht ein Gerät mit 1000 Watt in einer Stunde. Das sind 3600 kJ.',
  pr: 'Der normale Luftdruck liegt bei etwa 1013 hPa, also ungefähr 1 bar.', ang: 'Ein ganzer Kreis hat 360° oder 2π im Bogenmaß. Das Bogenmaß ist die Länge des Bogens bei Radius 1.',
};
const erkEinheit = (cat, big, same) => erkKurz(ERK_EINHEIT[cat], cat === 'temp' || same ? [] : ['Kontrolle: Wird die Einheit kleiner, muss die Zahl größer werden. Wird die Einheit größer, wird die Zahl kleiner.']);
function erkDreieck(t, art) {
  const lang = ['a', 'b', 'c'].sort((x, y) => t[y] - t[x])[0], gegen = { a: 'α', b: 'β', c: 'γ' }[lang];
  return erkKurz(`Das Dreieck ist ${art}. ${/gleichseitig/.test(art) ? 'Alle Seiten sind gleich lang und alle Winkel 60°.' : /gleichschenklig/.test(art) ? 'Zwei Seiten sind gleich lang, und damit auch zwei Winkel gleich groß.' : `Gegenüber der längsten Seite ${lang} liegt immer der größte Winkel, hier ${gegen}.`}`,
    [/rechtwinklig/.test(art) && 'Weil ein Winkel 90° hat, gelten der Satz des Pythagoras und Sinus, Kosinus und Tangens direkt.', 'Drei Seiten oder zwei Seiten und der Winkel dazwischen: Kosinussatz.', 'Eine Seite und der Winkel gegenüber sind bekannt: Sinussatz.'], ERK_THEMA.trig);
}
const ERK_KOERPER = { kreis: 'Doppelter Radius heißt doppelter Umfang, aber vierfache Fläche.', rechteck: 'Fläche und Umfang sind verschiedene Dinge: Die Fläche füllt aus, der Umfang geht außen herum.', dreieck: 'Die Höhe steht immer senkrecht auf der Grundseite. Sie darf auch außerhalb des Dreiecks liegen.', parallel: 'Nimm die senkrechte Höhe und nicht die schräge Seite.', trapez: 'a und c sind die beiden parallelen Seiten, die Höhe steht senkrecht dazwischen.', sektor: 'Ein Kreisausschnitt ist wie ein Stück Pizza: Der Winkel sagt, wie groß das Stück ist.',
  wuerfel: 'Doppelte Kante heißt vierfache Oberfläche und achtfaches Volumen.', quader: 'Volumen ist der Platz innen, Oberfläche ist das Papier, das du zum Einpacken brauchst.', zylinder: 'Der Radius zählt beim Volumen doppelt, weil er im Quadrat vorkommt. Doppelter Radius heißt vierfaches Volumen.', kegel: 'Ein Kegel hat genau ein Drittel vom Volumen des Zylinders mit gleicher Grundfläche und Höhe.', pyramide: 'Eine Pyramide hat genau ein Drittel vom Volumen des Quaders mit gleicher Grundfläche und Höhe.', kugel: 'Doppelter Radius heißt vierfache Oberfläche und achtfaches Volumen.' };
const erkFigur = (id) => erkKurz(ERK_KOERPER[id], ['Achte auf die Einheiten: Längen in cm ergeben Flächen in cm² und Volumen in cm³.', 'Ist nur der Durchmesser gegeben, teil ihn zuerst durch 2.'].filter((t, i) => i === 0 || /kreis|sektor|zylinder|kegel|kugel/.test(id)), /kreis|sektor|zylinder|kegel|kugel/.test(id) ? ERK_THEMA.kreis : id === 'pyramide' ? ERK_THEMA.pyth : null);
function erkZahlen(ns, g, k) {
  if (ns.length < 2) return null;
  const t = ns.length === 2 ? 'beide' : 'alle';
  return erkKurz(g === 1 ? `Außer 1 teilt keine Zahl ${t} gleichzeitig. ${fmtNum(k, 15)} ist die erste Zahl, die in ${ns.length === 2 ? 'beiden' : 'allen'} Einmaleins-Reihen vorkommt.` : `${fmtNum(g, 15)} ist die größte Zahl, durch die ${t} teilbar sind. ${fmtNum(k, 15)} ist die erste Zahl, die in ${ns.length === 2 ? 'beiden' : 'allen'} Einmaleins-Reihen vorkommt.`,
    [ns.length === 2 && g > 1 && `Beim Kürzen: ${ns[0]}/${ns[1]} geteilt durch ${g} ergibt ${ns[0] / g}/${ns[1] / g}.`, 'Beim Addieren von Brüchen ist das kgV der Nenner der kleinste gemeinsame Nenner.'], ERK_THEMA.bruch);
}
const erkSteck = () => erkKurz('Diese Funktion erfüllt alle deine Bedingungen. Zeig sie als Graph, dann siehst du es sofort.', ['Punkt auf dem Graphen: f(x) = y.', 'Hoch- oder Tiefpunkt: zusätzlich f′(x) = 0.', 'Wendepunkt: zusätzlich f″(x) = 0.', 'Achsensymmetrie: nur gerade Hochzahlen. Punktsymmetrie: nur ungerade Hochzahlen.'], ERK_THEMA.kurve);

/* ---------- 6. Sätze zu Graph, Statistik, Oberstufe ---------- */
function erkGraph(fns) {
  const t = calc.fx.filter((s, i) => fns[i] && fns[i].fn).join(' ');
  if (!t) return null;
  const pars = graphParNames();
  if (pars.length) return erkKurz(`Schieb an ${pars.join(' und ')} und schau, was sich ändert. So siehst du, wofür jeder Buchstabe zuständig ist.`, ['Eine Zahl vor x² macht die Parabel schmaler oder breiter. Mit Minus öffnet sie sich nach unten.', 'Eine Zahl am Ende verschiebt den Graphen nach oben oder unten.'], ERK_THEMA.quad);
  if (/sin|cos|tan/.test(t)) return erkKurz('Die Kurve wiederholt sich immer wieder. Der Abstand zwischen zwei gleichen Stellen heißt Periode.', ['Eine Zahl vor sin macht die Wellen höher, eine Zahl vor dem x macht sie enger.'], ERK_THEMA.sinus);
  return erkKurz('Bei einer Nullstelle trifft die Kurve die x-Achse, dort ist y = 0. An Hoch- und Tiefpunkten ist sie kurz waagerecht.', ['Schalte „Ableitung f′“ ein: Wo sie über der x-Achse liegt, steigt der Graph.', 'Schreib a oder b in die Funktion, dann bekommst du Schieberegler.'], /²|\^2/.test(t) ? ERK_THEMA.quad : ERK_THEMA.linear);
}
function erkStatistik(n, mean, med) {
  if (n < 3) return null;
  const nah = Math.abs(mean - med) <= 0.1 * Math.max(Math.abs(mean), Math.abs(med), 1e-9), M1 = `Mittelwert ${fmtNum(mean, 5)}`, M2 = `Median ${fmtNum(med, 5)}`;
  return erkKurz(nah ? `${M1} und ${M2} liegen nah beieinander. Die Werte sind also ziemlich gleichmäßig verteilt.` : `${M1} und ${M2} liegen auseinander. Einige ${mean > med ? 'große' : 'kleine'} Werte ziehen den Mittelwert ${mean > med ? 'nach oben' : 'nach unten'}.`,
    ['Im Boxplot liegt in der Box etwa die mittlere Hälfte aller Werte. Der Strich darin ist der Median.', 'Tipp auf einen Wert, dann steht hier, was er bedeutet.']);
}
function erkAnalysis(tab, d) {
  if (tab === 'abl') return erkKurz('f′ gibt an jeder Stelle die Steigung von f an. Ist f′(x) positiv, steigt der Graph dort.', ['Potenzregel: Aus x³ wird 3x². Die Hochzahl kommt nach vorn und wird oben um 1 kleiner.', 'Produktregel: (u · v)′ = u′ · v + u · v′', 'Quotientenregel: (u / v)′ = (u′ · v − u · v′) / v²', 'Kettenregel: äußere Ableitung mal innere Ableitung.', 'Zahlen ohne x fallen beim Ableiten weg.'], ERK_THEMA.regeln);
  if (tab === 'kd') {
    const w = d.A.mono.filter((p) => p.kind !== 'konstant').map((p) => p.kind);
    return erkKurz(w.length && w.length <= 5 ? `Von links nach rechts gelesen: Der Graph ${w.length === 1 ? `${w[0]} überall` : `${w[0]} zuerst${w.slice(1, -1).map((k) => `, ${k} dann`).join('')} und ${w[w.length - 1]} am Ende`}.` : 'Tipp auf eine Zeile, dann steht dort, was sie bedeutet.', ['Tipp auf eine Zeile, dann steht dort, was sie bedeutet.', 'f = 0 liefert Nullstellen, f′ = 0 liefert Hoch- und Tiefpunkte, f″ = 0 liefert Wendepunkte.'].slice(w.length && w.length <= 5 ? 0 : 1), ERK_THEMA.kurve);
  }
  if (tab === 'int') return erkKurz(d.a >= d.b ? 'Die Grenzen laufen hier nicht von links nach rechts. Beim Vertauschen der Grenzen dreht sich das Vorzeichen des Integrals um.' : d.cuts ? 'Ein Teil der Fläche liegt unter der x-Achse und zählt beim Integral negativ. Deshalb sind Integral und Fläche verschieden.' : d.val < 0 ? 'Der Graph liegt hier unter der x-Achse. Deshalb ist das Integral negativ, die Fläche aber positiv.' : 'Der Graph liegt hier über der x-Achse. Deshalb ist das Integral genau die Fläche.', ['Bei der Stammfunktion wird die Hochzahl um 1 größer, und du teilst durch die neue Hochzahl: Aus x² wird x³/3.', 'Ist f eine Geschwindigkeit, dann ist das Integral der zurückgelegte Weg.'], ERK_THEMA.integral);
  if (tab === 'lim') return erkKurz(d.end ? 'Der Grenzwert sagt, welchem Wert f(x) immer näher kommt, wenn x immer weiter läuft.' : 'Der Grenzwert sagt, welchem Wert f(x) immer näher kommt. Die Stelle selbst muss dafür nicht definiert sein.', [d.end ? 'e^x wächst schneller als jede Potenz von x, und ln(x) langsamer.' : 'Nur wenn von links und rechts dasselbe herauskommt, gibt es den Grenzwert.'], ERK_THEMA.ganz);
  return erkKurz(Math.abs(d.m) < 1e-12 ? 'An dieser Stelle ist der Graph waagerecht, die Steigung ist 0.' : `Geh vom Punkt aus 1 nach rechts, dann geht die Tangente ${niceBare(Math.abs(d.m))} nach ${d.m > 0 ? 'oben' : 'unten'}.`, ['So findest du sie: Punkt ausrechnen, Steigung mit f′ bestimmen, beides in y = m·x + b einsetzen.'], ERK_THEMA.abl);
}
const erkVektor = (task) => ({
  vec: () => erkKurz('Das Skalarprodukt ist eine Zahl und verrät den Winkel. Das Kreuzprodukt ist ein Vektor und steht senkrecht auf beiden.', ['Tipp auf eine Zeile, dann steht dort, was der Wert bedeutet.'], ERK_THEMA.vektor),
  pl: () => erkKurz('Der kürzeste Weg vom Punkt zur Geraden trifft senkrecht auf. Dort liegt der Lotfußpunkt.', ['Senkrecht heißt: Das Skalarprodukt mit der Richtung der Geraden ist 0.'], ERK_THEMA.abstand),
  ll: () => erkKurz('Prüf zuerst die Richtungen: Sind sie Vielfache voneinander, sind die Geraden parallel oder gleich. Sonst schneiden sie sich oder sind windschief.', ['Setz beide Geraden gleich. Gibt es eine Lösung für s und t, schneiden sie sich.'], ERK_THEMA.gerade),
  plane: () => erkKurz('Alle Formen beschreiben dieselbe Ebene. Zum Einsetzen eines Punkts ist die Koordinatenform am bequemsten.', ['Den Normalenvektor liest du direkt vor x, y und z ab.'], ERK_THEMA.ebene),
  pe: () => erkKurz('Der Abstand wird senkrecht zur Ebene gemessen, also in Richtung des Normalenvektors.', [], ERK_THEMA.abstand),
  le: () => erkKurz('Setz die Gerade in die Ebene ein. Gibt es genau ein t, schneiden sie sich in einem Punkt.', ['Fällt t weg und bleibt etwas Falsches wie 0 = 3 übrig, sind sie parallel.', 'Bleibt etwas Wahres wie 0 = 0 übrig, liegt die Gerade in der Ebene.'], ERK_THEMA.ebene),
  ee: () => erkKurz('Entscheidend sind die Normalenvektoren: Sind sie Vielfache voneinander, sind die Ebenen parallel oder gleich. Sonst schneiden sie sich in einer Geraden.', [], ERK_THEMA.ebene),
}[task]?.() || null);
const erkMatrix = (sq, d) => erkKurz(!sq ? 'Diese Matrix ist nicht quadratisch. Determinante und Inverse gibt es nur, wenn sie gleich viele Zeilen wie Spalten hat.' : Math.abs(d) > 1e-12 ? 'Die Determinante ist nicht 0. Deshalb gibt es eine inverse Matrix, und A · x = b hat genau eine Lösung.' : 'Die Determinante ist 0. Deshalb lässt sich A nicht umkehren.',
  ['Beim Malnehmen gilt Zeile mal Spalte. A · B geht nur, wenn A so viele Spalten hat wie B Zeilen.', 'Die Reihenfolge zählt: A · B ist meistens nicht dasselbe wie B · A.'], ERK_THEMA.lgs);
const erkVon100 = (p) => (p < 0.0005 ? 'fast nie' : p > 0.9995 ? 'fast immer' : p < 0.01 ? `in etwa ${fmtNum(p * 1000, 2)} von 1000 Fällen` : `in etwa ${Math.round(p * 100)} von 100 Fällen`);
function erkStoch(tab, d) {
  if (tab === 'bin') return erkKurz(`Bei ${d.n} Versuchen erwartest du im Schnitt ${fmtNum(d.mu, 5)} Treffer. Genau ${d.k} Treffer gibt es ${erkVon100(d.pk)}.`, ['Das Modell passt, wenn es nur Treffer oder Niete gibt und p bei jedem Versuch gleich bleibt.', '„Mindestens einer“ rechnest du am besten über das Gegenteil: 1 minus „keiner“.'], ERK_THEMA.binom);
  if (tab === 'norm') return erkKurz(`Ein Wert liegt ${erkVon100(d.pab)} zwischen ${fmtNum(Math.min(d.a, d.b))} und ${fmtNum(Math.max(d.a, d.b))}. Das ist die gefärbte Fläche unter der Glockenkurve.`, ['μ sagt, wo die Mitte liegt. σ sagt, wie breit die Glocke ist.', 'Eine einzelne genaue Zahl hat hier immer die Wahrscheinlichkeit 0. Deshalb fragt man nach Bereichen.'], ERK_THEMA.wkt);
  if (tab === 'komb') return erkKurz('Zwei Fragen entscheiden: Ist die Reihenfolge wichtig? Darf etwas mehrmals vorkommen?', ['Tipp auf eine Zeile, dann bekommst du ein Beispiel dazu.'], ERK_THEMA.wkt);
  if (tab === 'zg') return erkKurz(`Spielst du sehr oft, kommt im Schnitt ${fmtNum(d.E, 5)} heraus.`, ['Rechne jeden Wert mal seine Wahrscheinlichkeit und zähl alles zusammen.', 'Bei einem fairen Spiel ist der erwartete Gewinn 0.'], ERK_THEMA.wkt);
  return erkKurz(`Mit ${d.n} Versuchen klappt es ${erkVon100(d.pn)} mindestens ${d.k === 1 ? 'einmal' : `${d.k}-mal`}.`, ['Der Trick ist das Gegenteil: Die Wahrscheinlichkeit für „kein Treffer“ ist (1 − p)^n und wird mit jedem Versuch kleiner.'], ERK_THEMA.binom);
}

/* ---------- 7. Rechner: Was bedeutet diese Rechnung? ---------- */
function erkRechnung(raw, value) {
  const tips = [], N = (x) => fmtNum(x, 8), add = (t) => { if (t && !tips.includes(t)) tips.push(t); };
  const num = (sq) => (sq && sq.items.length === 1 && sq.items[0].t === 'num' ? Number(sq.items[0].v.replace(',', '.')) : null), inner = (g) => (g && g.t === 'group' ? g.parts[0] : g);
  const winkel = calc.angle === 'deg' ? 'Der Rechner steht auf DEG, der Winkel ist also in Grad.' : 'Der Rechner steht auf RAD, der Winkel ist also im Bogenmaß. Für Grad tipp oben auf DEG.';
  const FN = {
    sin: `Sinus: Seite gegenüber dem Winkel geteilt durch die längste Seite im rechtwinkligen Dreieck. ${winkel}`, cos: `Kosinus: Seite am Winkel geteilt durch die längste Seite im rechtwinkligen Dreieck. ${winkel}`, tan: `Tangens: Seite gegenüber dem Winkel geteilt durch die Seite am Winkel. ${winkel}`,
    ln: 'ln fragt: e hoch wie viel ergibt diese Zahl? e ist ungefähr 2,718.', abs: 'Der Betrag ist der Abstand zur 0. Er ist nie negativ.', nCr: 'So viele Möglichkeiten gibt es, wenn die Reihenfolge egal ist, zum Beispiel beim Lotto.', nPr: 'So viele Möglichkeiten gibt es, wenn die Reihenfolge zählt.',
    gcd: 'Der ggT ist die größte Zahl, durch die sich alle teilen lassen.', lcm: 'Das kgV ist die kleinste Zahl, in die alle hineinpassen.', binompdf: 'Wahrscheinlichkeit für genau so viele Treffer. Eingabe: Versuche, Trefferchance, Treffer.', binomcdf: 'Wahrscheinlichkeit für höchstens so viele Treffer. Eingabe: Versuche, Trefferchance, Treffer.',
  };
  const walk = (sq) => {
    if (!sq) return;
    sq.items.forEach((it, i) => {
      const prev = sq.items[i - 1], next = sq.items[i + 1];
      if (it.t === 'group') it.parts.forEach(walk);
      if (it.t === 'frac') { walk(it.num); walk(it.den); }
      if (it.t === 'root') {
        const x = num(inner(it.body)), k = it.idx ? num(it.idx) : it.kind === 'cbrt' ? 3 : 2;
        if (x !== null && k >= 2) {
          const r = x ** (1 / k), ri = Math.round(r), hoch = k === 2 ? '²' : k === 3 ? '³' : ` hoch ${k}`;
          if (Math.abs(ri ** k - x) < 1e-9) add(`${k === 2 ? `Gesucht ist die Zahl, die mit sich selbst malgenommen ${N(x)} ergibt.` : `Gesucht ist die Zahl, deren ${k === 3 ? 'dritte' : `${k}.`} Potenz ${N(x)} ist.`} Das ist ${N(ri)}, denn ${N(ri)}${hoch} = ${N(x)}.`);
          else if (x > 1 && x < 1e9) add(`Die Wurzel geht nicht glatt auf. Sie liegt zwischen ${N(Math.floor(r))} und ${N(Math.floor(r) + 1)}, denn ${N(Math.floor(r))}${hoch} = ${N(Math.floor(r) ** k)} und ${N(Math.floor(r) + 1)}${hoch} = ${N((Math.floor(r) + 1) ** k)}.`);
        }
        walk(inner(it.body)); return;
      }
      if (it.t === 'sup') {
        const neg = !it.v && it.body.items.length === 2 && it.body.items[0].v === '−' ? num({ items: [it.body.items[1]] }) : null, group = !it.v && inner(it.body.items.length === 1 ? it.body.items[0] : null);
        const b = prev && prev.t === 'num' ? Number(prev.v.replace(',', '.')) : null, x = it.v ? (it.v === '²' ? 2 : 3) : num(it.body);
        const negG = neg === null && group && group.t === 'seq' && group.items.length === 2 && group.items[0].v === '−' ? num({ items: [group.items[1]] }) : neg;
        if (b !== null && x >= 2 && Number.isInteger(x)) add(x <= 5 ? `${N(b)} hoch ${x} heißt: ${Array(x).fill(N(b)).join(' · ')}.` : `${N(b)} hoch ${x} heißt: ${N(b)} wird ${x}-mal als Faktor hingeschrieben.`);
        else if (x === 0) add('Jede Zahl außer 0 ergibt hoch 0 immer 1.');
        else if (negG) add(`Eine negative Hochzahl bedeutet 1 geteilt durch: ${b !== null ? `${N(b)} hoch −${N(negG)} = 1 : ${N(b)}${negG === 1 ? '' : ` hoch ${N(negG)}`}` : 'a hoch −2 = 1 : a²'}.`);
        else if (group && group.t === 'seq' && group.items.length === 1 && group.items[0].t === 'frac') add('Ein Bruch als Hochzahl ist eine Wurzel. Hoch 1/2 ist dasselbe wie die normale Wurzel.');
        if (b !== null && sq.items[i - 2] && sq.items[i - 2].v === '−' && i === 2 && x === 2) add('Das Minus wird nicht mitquadriert. Dafür bräuchtest du eine Klammer um die negative Zahl.');
        if (!it.v) walk(it.body); return;
      }
      if (it.t === 'post' && it.v === '%' && prev && prev.t === 'num') {
        const p = Number(prev.v.replace(',', '.')), op = sq.items[i - 2];
        add(op && /^[+−]$/.test(op.v) && (!next || next.t === 'op') ? `Bei plus und minus ist das Prozent vom Wert davor gemeint. Du ${op.v === '+' ? 'zählst also' : 'ziehst also'} ${N(p)} % davon ${op.v === '+' ? 'dazu' : 'ab'}.` : `Prozent heißt „von Hundert“: ${N(p)} % sind ${N(p)}/100, also ${N(p / 100)}.`);
      }
      if (it.t === 'post' && it.v === '!' && prev && prev.t === 'num') { const n = Number(prev.v); if (n >= 2 && Number.isInteger(n)) add(`${n}! heißt: ${n <= 7 ? Array.from({ length: n }, (_, k) => n - k).join(' · ') : `${n} · ${n - 1} · … · 2 · 1`}. So viele Reihenfolgen gibt es für ${n} verschiedene Dinge.`); }
      if (it.t === 'op' && it.v === 'mod' && prev?.t === 'num' && next?.t === 'num') { const a = Number(prev.v), b = Number(next.v); if (Number.isInteger(a) && Number.isInteger(b) && b > 0) add(`mod ist der Rest beim Teilen: ${b} passt ${Math.floor(a / b)}-mal in ${a}, und ${a % b} bleibt übrig.`); }
      if (it.t === 'op' && it.v === 'to' && /km\/h/.test(raw) && /m\/s/.test(raw)) add('Zwischen km/h und m/s liegt immer der Faktor 3,6. Von km/h zu m/s teilst du, andersherum nimmst du mal.');
      if (it.t === 'name' && next && next.t === 'group') {
        const a = num(next.parts[0]), b = num(next.parts[1]);
        if (/^a(sin|cos|tan)$/.test(it.v)) add(`Hier läuft es rückwärts: Du kennst den Wert von ${it.v.slice(1)} und suchst den Winkel. Das Ergebnis ist ${calc.angle === 'deg' ? 'in Grad' : 'im Bogenmaß'}.`);
        else if (it.v === 'log') add(b !== null ? `log fragt: ${N(b)} hoch wie viel ergibt ${a !== null ? N(a) : 'diese Zahl'}?` : `log fragt: 10 hoch wie viel ergibt ${a !== null ? N(a) : 'diese Zahl'}?`);
        else if (FN[it.v]) add(FN[it.v]);
      }
      if (it.t === 'name' && (it.v === 'π' || it.v === 'pi')) add('π ist etwa 3,14159. So oft passt der Durchmesser in den Umfang eines Kreises.');
    });
  };
  try { walk(cxParse(raw)); } catch (e) { return []; }
  if (/[√²³^]/.test(raw) && value && value.isComplex) return [];
  return tips.slice(0, 3);
}
