# Aufwärmen und Puls messen
id: aufwaermen-und-puls
bereich: Training
stufe: 5-9
kurz: Warum du dich aufwärmst, wie ein gutes Programm aussieht und was dir dein Puls über die Anstrengung verrät.
suche: Warm-up, Dehnen, Herzfrequenz, Pulsmessung, Belastungspuls, Ruhepuls, Maximalpuls, Verletzung, Sportunterricht, Cool-down
verwandt: sport/ausdauertraining, sport/trainingsprinzipien

Auf den ersten Metern fühlen sich die Beine schwer an, nach zehn Minuten läuft es. Dein Körper braucht Zeit, um von Ruhe auf Leistung umzuschalten. Beim Aufwärmen hilfst du ihm dabei.

## Was im Körper passiert

- Das Herz schlägt schneller, mehr Sauerstoff kommt in die Muskeln.
- Die Muskeln werden wärmer. Dadurch laufen die Stoffwechselvorgänge schneller ab, und der Muskel arbeitet geschmeidiger.
- In den Gelenken verteilt sich die Gelenkflüssigkeit, sie gleiten besser.
- Nerven leiten schneller, du reagierst schneller und bist konzentrierter.

## Ein Programm in drei Teilen

| Teil | Dauer | Beispiele |
|---|---|---|
| Allgemein | 5 bis 8 Minuten | lockeres Laufen, Hopserlauf, Fangspiel |
| Beweglich machen | 3 bis 5 Minuten | Armkreisen, Beinpendel, Ausfallschritte |
| Speziell | 5 Minuten | Pässe vor dem Fußball, kurze Steigerungen vor dem Sprint |

Steigere dich langsam. Am Ende solltest du leicht schwitzen, aber nicht müde sein.

> Fehler: Lange in einer Dehnung stehen zu bleiben ist vor dem Sprint oder Sprung nicht ideal. Dauert das statische Dehnen eines Muskels länger als etwa eine Minute, sinkt die Schnellkraft kurzzeitig ein wenig. Vor dem Sport passen schwungvolle, kontrollierte Bewegungen besser. Statisches Dehnen für mehr Beweglichkeit machst du in einer eigenen Einheit.

## Den Puls messen

Lege Zeige- und Mittelfinger auf die Innenseite des Handgelenks unterhalb des Daumens oder seitlich an den Hals. Zähle 15 Sekunden und rechne mal 4. Nimm nicht den Daumen, er hat einen eigenen spürbaren Puls.

> Beispiel: Du zählst 38 Schläge in 15 Sekunden: $38 \cdot 4 = 152$ Schläge pro Minute.

Der **Ruhepuls** liegt bei Jugendlichen meist zwischen 60 und 90, bei Ausdauertrainierten auch darunter. Den **Maximalpuls** schätzt man mit dem Alter:

$$ HF_{max} \approx 208 - 0{,}7 \cdot \text{Alter} $$

```graph
x: -5..80
y: -20..220
xname: Alter in Jahren
yname: Schläge pro Minute
f: x < 6 ? NaN : 208 - 0.7*x | geschätzter Maximalpuls
f: x < 6 ? NaN : 0.7*(208 - 0.7*x) | 70 % davon
```

Mit 13 Jahren wären das etwa 199. Bekannt ist auch die Faustformel 220 minus Alter. Beide geben nur Mittelwerte an, einzelne Menschen weichen leicht um zehn Schläge oder mehr ab.

> Merke: Ohne Uhr hilft der Sprechtest. Kannst du beim Laufen noch in ganzen Sätzen reden, ist die Belastung locker. Bekommst du nur einzelne Wörter heraus, ist sie hart.

## Nach dem Sport

Lauf ein paar Minuten locker aus, damit der Kreislauf langsam herunterfährt. Muskelkater verhindert das nicht. Er entsteht durch winzige Schäden in den Muskelfasern nach ungewohnter Belastung und vergeht nach einigen Tagen.

Bei Schwindel, Brustschmerzen oder starker Atemnot hörst du sofort auf und sagst Bescheid.

## Aufgaben
? Du zählst direkt nach einem Lauf 43 Schläge in 15 Sekunden. Wie hoch ist dein Puls?
! $43 \cdot 4 = 172$ Schläge pro Minute.
? Berechne den geschätzten Maximalpuls einer 15-Jährigen mit beiden Formeln.
! $208 - 0{,}7 \cdot 15 = 208 - 10{,}5 = 197{,}5$, also rund 198. Mit der anderen Formel: $220 - 15 = 205$. Die Werte weichen ab, weil beide nur Schätzungen sind.
? Bringe in eine sinnvolle Reihenfolge und begründe: Torschüsse, lockeres Einlaufen, Beinpendel.
! Einlaufen, Beinpendel, Torschüsse. Erst kommt der Kreislauf in Gang, dann werden die Gelenke beweglich, zuletzt folgt die schnelle, spezielle Bewegung.
? Ein Mitschüler sagt: „Ich spüre nichts vom Aufwärmen, also kann ich es lassen.“ Antworte mit zwei Gründen dagegen.
! Warme Muskeln leisten sofort mehr, und die Reaktion ist besser, also ist man von Beginn an im Spiel. Außerdem zeigen Studien zu Aufwärmprogrammen mit Kraft- und Gleichgewichtsübungen im Fußball, dass Verletzungen dadurch seltener werden.

## Karten
- Drei Teile des Aufwärmens :: Allgemein, beweglich machen, sportartspezifisch
- Puls aus 15 Sekunden berechnen :: Schläge mal 4
- Schätzformel für den Maximalpuls :: $208 - 0{,}7 \cdot$ Alter
- Warum nicht mit dem Daumen messen? :: Er hat einen eigenen spürbaren Puls
- Sprechtest :: Ganze Sätze möglich heißt lockere Belastung
- Ursache von Muskelkater :: Winzige Schäden in Muskelfasern nach ungewohnter Belastung

# Ballspiele: die wichtigsten Regeln
id: ballspiele-regeln
bereich: Sportarten
stufe: 5-9
kurz: Handball, Basketball, Volleyball und Fußball im Vergleich: Spielerzahl, Schritte, Zeiten und typische Fehler.
suche: Handball Regeln, Basketball Regeln, Volleyball Regeln, Fußball Regeln, Schrittfehler, Doppeldribbling, Abseits, Rotation, Mannschaftssport
verwandt: sport/aufwaermen-und-puls, sport/taktik-und-fairness, sport/bewegungslernen-und-biomechanik

Drei Schritte sind im Handball erlaubt, im Basketball ein Fehler. Wer die Regeln durcheinanderbringt, verliert Bälle. Hier stehen die Grundregeln nebeneinander.

## Auf einen Blick

| | Handball | Basketball | Volleyball | Fußball |
|---|---|---|---|---|
| Spieler auf dem Feld | 7 mit Torwart | 5 | 6 | 11 mit Torwart |
| Spielzeit (Erwachsene) | 2 mal 30 min | 4 mal 10 min (FIBA) | 3 Gewinnsätze bis 25 | 2 mal 45 min |
| Punkte | 1 je Tor | 1, 2 oder 3 | 1 je Ballwechsel | 1 je Tor |
| Ball berühren mit | Hände, bis zum Knie | Hände | ganzer Körper | alles außer Hand und Arm |

Im Schulsport und in Jugendklassen gelten oft kürzere Zeiten und kleinere Felder.

## Handball

- Höchstens **drei Schritte** mit Ball und höchstens **drei Sekunden** halten, danach prellen, passen oder werfen
- Nach dem Prellen und Fangen darf man nicht noch einmal prellen.
- Den **Torraum** (6-Meter-Linie) darf nur der Torwart betreten. In der Luft darf man hineinspringen, solange der Ball vor der Landung weg ist.
- Bei klarer Torchance und Foul: **Siebenmeter**

## Basketball

- Prellen mit einer Hand. Wer den Ball aufnimmt und wieder prellt, macht **Doppeldribbling**.
- Beim Stehen bleibt ein Fuß als **Standbein** fest, mit dem anderen darf man sich drehen (Sternschritt).
- Korbleger: nach dem Aufnehmen des Balls **zwei Schritte**, dann werfen
- Zeiten: 3 Sekunden in der Zone des Gegners, 8 Sekunden bis über die Mittellinie, 24 Sekunden bis zum Wurf
- Wurf von hinter der Dreierlinie: 3 Punkte, Freiwurf: 1 Punkt
- Fast jeder Körperkontakt mit Vorteil ist ein **Foul**.

## Volleyball

- Höchstens **drei Berührungen** pro Team, dann muss der Ball übers Netz. Der Block zählt nicht mit.
- Niemand spielt den Ball zweimal direkt nacheinander, außer nach einem Block.
- Der Ball darf nicht gefangen oder geworfen werden. Das Netz darf man beim Spielen des Balls nicht berühren.
- Gewinnt das annehmende Team den Punkt, **rotiert** es im Uhrzeigersinn und schlägt auf.
- Sätze gehen bis 25 mit zwei Punkten Vorsprung, der fünfte bis 15.

## Fußball: Abseits

Ein Spieler steht im **Abseits**, wenn er bei der Ballabgabe in der gegnerischen Hälfte näher an der Torlinie ist als der Ball *und* der vorletzte Gegner. Strafbar ist es nur, wenn er ins Spiel eingreift. Bei Einwurf, Eckstoß und Abstoß gibt es kein Abseits.

> Merke: Beim Abseits zählt der Moment, in dem der Ball **gespielt** wird, nicht der, in dem er ankommt.

> Tipp: Beim Zuschauen lernst du Regeln schneller, wenn du vor jeder Schiedsrichterentscheidung selbst tippst: Wer bekommt den Ball und warum?

## Aufgaben
? Eine Spielerin fängt im Handball den Ball, macht vier Schritte und wirft. Was pfeift der Schiedsrichter?
! Schrittfehler, Freiwurf für den Gegner. Erlaubt sind drei Schritte.
? Im Basketball prellst du, nimmst den Ball in beide Hände, schaust und prellst weiter. Was ist das?
! Doppeldribbling. Der Gegner bekommt Einwurf. Richtig wäre nach dem Aufnehmen passen oder werfen.
? Volleyball: Annahme, Zuspiel, dann spielt die Zuspielerin den Ball noch einmal. Erlaubt?
! Nein. Sie berührt den Ball zweimal hintereinander. Der dritte Kontakt muss von jemand anderem kommen.
? Ein Stürmer steht bei der Ballabgabe auf gleicher Höhe mit dem vorletzten Verteidiger. Abseits?
! Nein. Gleiche Höhe ist kein Abseits.

## Karten
- Schritte mit Ball im Handball :: Höchstens drei
- Doppeldribbling :: Nach dem Aufnehmen des Balls erneut prellen
- Ballberührungen pro Team im Volleyball :: Höchstens drei, der Block zählt nicht
- Wann wird im Volleyball rotiert? :: Wenn das annehmende Team den Punkt gewinnt
- 24-Sekunden-Regel :: Zeit im Basketball bis zum Korbwurf
- Entscheidender Moment beim Abseits :: Die Ballabgabe
- Strafwurf im Handball :: Siebenmeter

# Sicher schwimmen
id: schwimmen
bereich: Sportarten
stufe: 5-9
kurz: Brust, Kraul und Rücken richtig ausführen, die Schwimmabzeichen kennen und Gefahren am Wasser vermeiden.
suche: Schwimmen lernen, Brustschwimmen, Kraulen, Rückenschwimmen, Schwimmabzeichen, Seepferdchen, Bronze, Silber, Gold, Baderegeln, Wasserlage, Startsprung
verwandt: sport/ausdauertraining, physik/dichte-druck-auftrieb, sport/aufwaermen-und-puls

Wer liegt wie ein Brett, kommt leicht voran. Wer die Beine hängen lässt, schiebt eine Wand aus Wasser vor sich her. Beim Schwimmen entscheidet die Technik mehr als die Kraft.

## Drei Dinge vor allem anderen

1. **Wasserlage:** flach und lang, Hüfte oben, Blick bei Kraul zum Beckenboden
2. **Atmung:** ins Wasser **ausatmen**, über Wasser nur kurz einatmen
3. **Gleiten:** nach jedem Abstoß die Streckung halten

## Die Schwimmarten

| | Armzug | Beine | Atmung | Häufiger Fehler |
|---|---|---|---|---|
| Brust | gleichzeitig, bis auf Schulterhöhe, dann strecken | Schwunggrätsche, Füße nach außen gedreht | beim Armzug nach vorn | Kopf dauernd oben, keine Gleitphase |
| Kraul | abwechselnd, Ellenbogen hoch | lockerer Wechselschlag aus der Hüfte | zur Seite, Ohr bleibt im Wasser | Kopf nach vorn heben |
| Rücken | abwechselnd, Hand taucht mit dem kleinen Finger zuerst ein | Wechselschlag | gleichmäßig | im Wasser *sitzen*, Hüfte sinkt |
| Delfin | gleichzeitig über Wasser | beide zusammen, wellenförmig | nach vorn | zu viel Kraft, zu wenig Welle |

> Beispiel: Rhythmus beim Brustschwimmen: *ziehen, atmen, treten, gleiten*. Zähl beim Gleiten bis zwei.

## Schwimmabzeichen

| Abzeichen | Kern der Prüfung |
|---|---|
| Seepferdchen | Sprung vom Rand, 25 m schwimmen, Gegenstand aus schultertiefem Wasser |
| Bronze | 15 Minuten, mindestens 200 m, einmal etwa 2 m tief tauchen, Sprung vom Startblock oder 1-m-Brett |
| Silber | 20 Minuten, mindestens 400 m, 10 m Streckentauchen, zweimal Tieftauchen, Sprung aus 3 m oder zwei verschiedene aus 1 m |
| Gold | 30 Minuten, mindestens 800 m, 25 m Kraul, 50 m Brust in höchstens 1:15 min, Rücken, Tauchen, Transportschwimmen |

Dazu kommen immer die Baderegeln.

> Merke: Das Seepferdchen macht noch keinen sicheren Schwimmer. Erst ab **Bronze** gilt man als sicher.

## Baderegeln, die Leben retten

- Nie allein schwimmen und Bescheid sagen, wohin du gehst
- Vor dem Sprung ins kalte Wasser abkühlen
- Nur springen, wo es tief genug und frei ist, nie kopfüber in unbekanntes Wasser
- In Flüssen nicht baden, wo Schiffe fahren. Strömung ist auch für Geübte zu stark.
- Bei Gewitter sofort raus

> Tipp: Bei einem **Wadenkrampf**: auf den Rücken drehen, ruhig atmen, Fußspitze zum Schienbein ziehen, dann langsam ans Ufer.

Siehst du jemanden in Not: **Hilfe rufen, 112 wählen**, etwas Schwimmendes zuwerfen. Spring nicht selbst hinterher, wenn du nicht als Rettungsschwimmer ausgebildet bist. Ertrinkende sind oft ganz still und klammern sich fest.

## Aufgaben
? Beim Kraulen sinken Leos Beine ab. Er schaut dabei nach vorn. Was rätst du ihm?
! Blick zum Beckenboden. Hebt man den Kopf, sinkt die Hüfte. Dazu locker aus der Hüfte schlagen.
? Warum soll man unter Wasser ausatmen?
! Dann bleibt über Wasser mehr Zeit zum Einatmen, und verbrauchte Luft staut sich nicht. Der Rhythmus wird ruhiger.
? Welches Abzeichen ist das? 20 Minuten, 400 m, zweimal Tieftauchen, 10 m Streckentauchen.
! Silber.
? Am See winkt niemand, aber ein Junge steht senkrecht im tiefen Wasser, Kopf im Nacken, ohne Laut. Wie handelst du?
! Das kann stilles Ertrinken sein. Laut um Hilfe rufen, 112 wählen lassen, Rettungsring, Ball oder Luftmatratze zuwerfen und ihn im Blick behalten.

## Karten
- Atmung beim Schwimmen :: Unter Wasser aus, über Wasser kurz ein
- Rhythmus Brustschwimmen :: Ziehen, atmen, treten, gleiten
- Ab wann gilt man als sicherer Schwimmer? :: Ab dem Abzeichen Bronze
- Bronze: Zeit und Strecke :: 15 Minuten, mindestens 200 m
- Hilfe beim Wadenkrampf :: Rückenlage, Fußspitze zum Schienbein ziehen
- Notruf :: 112
- Zeichen für Ertrinken :: Oft still, senkrecht im Wasser, Kopf im Nacken

# Laufen, Springen, Werfen
id: leichtathletik
bereich: Sportarten
stufe: 5-10
kurz: Sprint, Weitsprung, Hochsprung und Wurf in Phasen zerlegt, mit den Fehlern, die am meisten kosten.
suche: Leichtathletik, Sprint, Tiefstart, Weitsprung, Hochsprung, Fosbury Flop, Kugelstoßen, Schlagball, Staffel, Bundesjugendspiele, Technik
verwandt: sport/bewegungslernen-und-biomechanik, sport/krafttraining, sport/aufwaermen-und-puls

Bei den Bundesjugendspielen zählen Zentimeter und Zehntelsekunden. Beides holst du am leichtesten mit besserer Technik.

## Sprint

| Phase | Worauf es ankommt |
|---|---|
| Start | *Auf die Plätze, Fertig*, im Tiefstart Hüfte etwas höher als die Schultern |
| Beschleunigung | Oberkörper vorgeneigt, kräftige, länger werdende Schritte |
| Höchstes Tempo | aufrecht, Knie hoch, auf dem Ballen |
| Ziel | nicht vor der Linie bremsen, durchlaufen |

Die Arme schwingen angewinkelt vor und zurück, nicht vor dem Körper quer.

## Weitsprung

1. **Anlauf:** immer gleich lang, bis zum Ende schneller werden
2. **Absprung:** mit *einem* Bein, flach und aktiv aufsetzen, Schwungbein hochreißen
3. **Flug:** Körper strecken, dann Beine nach vorn bringen
4. **Landung:** Füße weit vor, nach vorn oder seitlich aufstehen

> Beispiel: Anlauf festlegen: Lauf vom Balken aus in die Gegenrichtung los und lass jemanden markieren, wo dein Sprungbein nach zum Beispiel 11 Schritten aufsetzt. Dort beginnst du.

## Hochsprung

Früher sprang man über die Latte wie eine Schere. 1968 gewann **Dick Fosbury** Olympiagold rückwärts, seitdem heißt die Technik **Fosbury-Flop**. Der Anlauf endet im Bogen, der Absprung erfolgt mit dem lattenfernen Fuß, dann überquert zuerst der Kopf und am Ende die Beine die Latte. Den Flop nur mit hoher, weicher Matte üben.

## Werfen und Stoßen

- **Wurf** (Schlagball, Speer): Arm weit nach hinten, Ellenbogen führt, letzte Schritte beschleunigen, gegenüberliegendes Bein vorn
- **Stoß** (Kugel): Kugel liegt am Hals, der Arm schiebt sie hinaus, Kraft kommt aus den Beinen

> Merke: Bei Wurf und Stoß arbeitet der Körper von unten nach oben: Beine, Hüfte, Rumpf, Schulter, Arm, Hand. Jeder Teil gibt seinen Schwung weiter.

Ohne Luftwiderstand flöge ein Ball vom Boden aus bei **45°** am weitesten. In der Praxis sind flachere Winkel besser, weil man über dem Boden abwirft und schräg nach vorn mehr Kraft hat.

## Staffel

Das Holz wechselt im **Wechselraum**. Der Abgebende ruft, der Annehmende läuft schon los und streckt die Hand nach hinten. Ein guter Wechsel bringt mehr als ein schneller Läufer.

> Fehler: Beim Weitsprung auf den Balken schauen. Dadurch werden die letzten Schritte kürzer und langsamer. Blick nach vorn, und den Anlauf vorher sicher einmessen.

> Tipp: Sicherheit beim Werfen: Erst werfen, wenn das Feld frei ist, und Geräte nur auf Zeichen gemeinsam holen.

## Aufgaben
? Mia trippelt vor dem Balken und springt mit beiden Beinen ab. Nenne zwei Verbesserungen.
! Anlauf vorher ausmessen, damit sie nicht abbremsen muss, und mit einem Bein abspringen, das andere als Schwungbein nutzen.
? Warum neigt man sich beim Start nach vorn?
! So drückt man sich schräg nach hinten ab, und die Kraft beschleunigt nach vorn. Aufrecht würde ein Teil nur nach oben wirken.
? Was ist der Unterschied zwischen Werfen und Stoßen?
! Beim Werfen holt der Arm hinten aus und zieht am Kopf vorbei. Beim Stoßen beginnt die Kugel am Hals und wird vom Körper weggeschoben.
? Eine Staffel hat vier schnelle Läufer und verliert gegen eine mit langsameren. Woran kann das liegen?
! An schlechten Wechseln: Der Annehmende läuft zu spät los oder bleibt stehen, das Holz fällt oder wird zu langsam übergeben.

## Karten
- Vier Phasen des Weitsprungs :: Anlauf, Absprung, Flug, Landung
- Fosbury-Flop :: Hochsprungtechnik rückwärts über die Latte, bekannt seit 1968
- Kraftfolge beim Wurf :: Beine, Hüfte, Rumpf, Schulter, Arm, Hand
- Wechselraum :: Bereich, in dem das Staffelholz übergeben wird
- Körperhaltung bei der Beschleunigung :: Oberkörper vorgeneigt
- Absprung beim Weitsprung :: Mit einem Bein

# Essen und Trinken im Sport
id: ernaehrung-sport
bereich: Sportbiologie
stufe: 7-12
kurz: Nährstoffe und ihre Aufgaben, Energiebedarf, was vor und nach dem Training passt und warum Supplemente selten nötig sind.
suche: Ernährung, Kohlenhydrate, Eiweiß, Protein, Fett, Energiebedarf, Grundumsatz, Leistungsumsatz, Trinken, Dehydration, Supplemente, Energydrink, Essstörung
verwandt: sport/energiebereitstellung, sport/krafttraining, bio/verdauung, sport/ausdauertraining

Ein Auto ohne Benzin fährt nicht. Dein Körper fährt noch ein Stück weiter, wird aber langsam, unkonzentriert und müde.

## Die Nährstoffe

| Nährstoff | Aufgabe | Energie je Gramm | Steckt in |
|---|---|---|---|
| Kohlenhydrate | schnelle Energie | rund 17 kJ (4 kcal) | Brot, Nudeln, Kartoffeln, Obst |
| Eiweiß (Protein) | Aufbau und Reparatur, etwa von Muskeln | rund 17 kJ (4 kcal) | Hülsenfrüchte, Milch, Ei, Fisch |
| Fett | Energiespeicher, Aufnahme von Vitaminen | rund 37 kJ (9 kcal) | Nüsse, Öle, Käse |

Dazu kommen **Vitamine, Mineralstoffe, Ballaststoffe** und vor allem **Wasser**. Sie liefern kaum oder keine Energie, sind aber unverzichtbar.

## Wie viel Energie?

- **Grundumsatz:** was der Körper in völliger Ruhe braucht, etwa für Herz, Gehirn und Wärme
- **Leistungsumsatz:** alles, was durch Bewegung und Arbeit dazukommt

Jugendliche brauchen durch das Wachstum besonders viel. Wer im Wachstum steckt und viel trainiert, sollte nicht auf eigene Faust Diät halten.

## Empfehlungen für den Alltag

Die Deutsche Gesellschaft für Ernährung empfiehlt gesunden **Erwachsenen** unter anderem mindestens fünf Portionen Obst und Gemüse am Tag, Vollkorn, mindestens einmal pro Woche Hülsenfrüchte, höchstens 300 g Fleisch und Wurst pro Woche und rund 1,5 Liter Wasser oder ungesüßten Tee am Tag. Bei Sport und Hitze brauchst du mehr.

## Rund ums Training

| Zeitpunkt | Was passt |
|---|---|
| 2 bis 3 Stunden vorher | normale Mahlzeit mit Kohlenhydraten, nicht zu fettig |
| bis 1 Stunde vorher | kleiner Snack, etwa Banane |
| währenddessen | Wasser. Erst bei langen Belastungen über etwa eine Stunde sind auch Kohlenhydrate sinnvoll |
| danach | trinken, dazu Kohlenhydrate *und* Eiweiß, etwa Brot mit Käse oder Quark mit Obst |

> Tipp: Dunkelgelber Urin ist oft ein Zeichen, dass du zu wenig getrunken hast.

> Fehler: *Viel Eiweiß macht viele Muskeln.* Muskeln wachsen durch Training. Der Bedarf an Eiweiß lässt sich fast immer mit normalem Essen decken, Pulver ist für Jugendliche in der Regel unnötig.

## Vorsicht

- **Energydrinks** enthalten viel Koffein und meist viel Zucker. Zusammen mit Sport können große Mengen Herzrasen auslösen.
- **Nahrungsergänzungsmittel** können verunreinigt sein, auch mit verbotenen Dopingstoffen.
- **Essstörungen** kommen in Sportarten, in denen das Gewicht zählt, häufiger vor. Kreisen die Gedanken ständig um Essen und Gewicht, bleibt die Periode aus oder isst jemand heimlich, dann ist Hilfe wichtig. Sprich mit Eltern, Ärztin oder Arzt.

> Merke: Gesund essen heißt nicht, Lebensmittel zu verbieten. Es kommt auf die Mischung über viele Tage an.

## Aufgaben
? Was isst du am besten zwei bis drei Stunden vor einem Fußballspiel? Begründe.
! Zum Beispiel Nudeln mit Tomatensoße. Kohlenhydrate füllen die Speicher, wenig Fett liegt nicht so lange im Magen.
? Ein Müsliriegel enthält 20 g Kohlenhydrate, 3 g Eiweiß und 5 g Fett. Wie viele Kilokalorien sind das ungefähr?
! $20 \cdot 4 + 3 \cdot 4 + 5 \cdot 9 = 80 + 12 + 45 = 137$ kcal.
? Ein 15-Jähriger will Proteinpulver kaufen, weil er zweimal pro Woche trainiert. Was rätst du ihm?
! Es ist kaum nötig. Milch, Quark, Eier und Hülsenfrüchte liefern genug. Wichtiger sind regelmäßiges Training, Schlaf und genug Essen.
? Warum trinkt man bei Hitze schon vor dem großen Durst?
! Durst meldet sich oft erst, wenn schon Wasser fehlt. Dann sinken Ausdauer und Konzentration bereits.

## Karten
- Schnellste Energie im Sport :: Kohlenhydrate
- Aufgabe von Eiweiß :: Aufbau und Reparatur von Körpergewebe
- Energie in 1 g Fett :: Rund 37 kJ oder 9 kcal
- Grundumsatz :: Energiebedarf in völliger Ruhe
- Leistungsumsatz :: Zusätzlicher Bedarf durch Bewegung und Arbeit
- Nach dem Training :: Trinken, dazu Kohlenhydrate und Eiweiß

# Energiebereitstellung im Muskel
id: energiebereitstellung
bereich: Sportbiologie
stufe: 10-13
kurz: ATP, Kreatinphosphat, Glykolyse und aerober Stoffwechsel: welcher Weg wann die Energie liefert.
suche: ATP, Kreatinphosphat, anaerob, aerob, Laktat, laktazid, alaktazid, Glykogen, Fettverbrennung, Sauerstoffdefizit, Zellatmung
verwandt: sport/ausdauertraining, sport/krafttraining

Usain Bolts Weltrekord über 100 m dauerte 9,58 Sekunden, ein Marathon dauert Stunden. Der Muskel nutzt in beiden Fällen denselben Treibstoff: ATP. Unterschiedlich ist nur, wie er ihn nachliefert.

## ATP ist die Währung

Spaltet der Muskel **Adenosintriphosphat (ATP)** in ADP und Phosphat, wird Energie für die Kontraktion frei. Der Vorrat reicht nur für wenige Sekunden. ATP muss also ständig neu gebildet werden, und zwar auf drei Wegen.

| Weg | Brennstoff | Sauerstoff nötig? | Tempo | Reicht bei voller Leistung |
|---|---|---|---|---|
| anaerob-alaktazid | Kreatinphosphat | nein | sehr hoch | etwa 6 bis 10 s |
| anaerob-laktazid (Glykolyse) | Kohlenhydrate | nein | hoch | etwa bis 1 bis 2 min |
| aerob | Kohlenhydrate, Fette | ja | mittel bis niedrig | Minuten bis Stunden |

„Alaktazid“ heißt: ohne nennenswerte Bildung von Laktat.

```svg Anteil der Energiewege bei maximaler Belastung (Schema, keine Messwerte)
<svg viewBox="0 0 560 250">
<path class="s-line" d="M45 205L45 16M48.6 22L45 16M41.4 22L45 16"/>
<path class="s-line" d="M45 205L548 205M542 208.6L548 205M542 201.4L548 205"/>
<text class="s-t" x="55" y="20">Anteil</text>
<path class="s-lb" d="M45 35L49.9 35.1L54.8 35.4L59.7 35.7L64.6 36.1L69.5 36.5L74.4 37L79.3 37.5L84.2 38.2L89.1 38.9L94 39.6L98.9 40.5L103.8 41.4L108.7 42.4L113.6 43.5L118.5 44.8L123.4 46.1L128.3 47.5L133.2 49.1L138.1 50.8L143 52.6L147.9 54.5L152.8 56.6L157.7 58.9L162.6 61.3L167.5 63.9L172.4 66.6L177.3 69.5L182.2 72.6L187.1 75.9L192 79.4L196.9 83.1L201.8 87L206.7 91L211.6 95.2L216.5 99.6L221.4 104.2L226.3 108.9L231.2 113.8L236.1 118.8L241 123.9L245.9 129.1L250.8 134.4L255.7 139.6L260.6 144.9L265.5 150.1L270.4 155.2L275.3 160.2L280.2 165.1L285.1 169.7L290 174.2L294.9 178.3L299.8 182.2L304.7 185.8L309.6 189L314.5 191.9L319.4 194.4L324.3 196.6L329.2 198.5L334.1 200L339 201.3L343.9 202.3L348.8 203.1L353.7 203.7L358.6 204.1L363.5 204.4L368.4 204.6L373.3 204.8L378.2 204.9L383.1 204.9L388 205L392.9 205L397.8 205L402.7 205L407.6 205L412.5 205L417.4 205L422.3 205L427.2 205L432.1 205L437 205L441.9 205L446.8 205L451.7 205L456.6 205L461.5 205L466.4 205L471.3 205L476.2 205L481.1 205L486 205L490.9 205L495.8 205L500.7 205L505.6 205L510.5 205L515.4 205L520.3 205L525.2 205L530.1 205L535 205"/>
<path class="s-lc" d="M45 205L49.9 205L54.8 205L59.7 205L64.6 205L69.5 205L74.4 204.8L79.3 204.6L84.2 204.4L89.1 204.1L94 203.7L98.9 203.2L103.8 202.7L108.7 202.2L113.6 201.5L118.5 200.8L123.4 200L128.3 199.1L133.2 198.2L138.1 197.1L143 195.9L147.9 194.6L152.8 193.2L157.7 191.7L162.6 190L167.5 188.2L172.4 186.3L177.3 184.2L182.2 182L187.1 179.7L192 177.2L196.9 174.5L201.8 171.7L206.7 168.8L211.6 165.7L216.5 162.5L221.4 159.2L226.3 155.8L231.2 152.3L236.1 148.7L241 145L245.9 141.3L250.8 137.6L255.7 134L260.6 130.4L265.5 126.9L270.4 123.5L275.3 120.3L280.2 117.3L285.1 114.5L290 112.1L294.9 109.9L299.8 108.1L304.7 106.6L309.6 105.6L314.5 104.9L319.4 104.6L324.3 104.6L329.2 105L334.1 105.8L339 106.9L343.9 108.3L348.8 109.9L353.7 111.7L358.6 113.7L363.5 115.8L368.4 118L373.3 120.3L378.2 122.7L383.1 125L388 127.4L392.9 129.8L397.8 132.2L402.7 134.6L407.6 136.9L412.5 139.2L417.4 141.5L422.3 143.8L427.2 146L432.1 148.2L437 150.3L441.9 152.4L446.8 154.5L451.7 156.5L456.6 158.4L461.5 160.3L466.4 162.2L471.3 164L476.2 165.7L481.1 167.4L486 169.1L490.9 170.7L495.8 172.2L500.7 173.7L505.6 175.1L510.5 176.5L515.4 177.8L520.3 179.1L525.2 180.3L530.1 181.5L535 182.6"/>
<path class="s-la" d="M45 205L49.9 204.7L54.8 204.4L59.7 204.1L64.6 203.8L69.5 203.5L74.4 203.2L79.3 202.8L84.2 202.5L89.1 202.1L94 201.7L98.9 201.3L103.8 200.9L108.7 200.4L113.6 199.9L118.5 199.4L123.4 198.9L128.3 198.3L133.2 197.8L138.1 197.2L143 196.5L147.9 195.9L152.8 195.2L157.7 194.5L162.6 193.7L167.5 192.9L172.4 192.1L177.3 191.2L182.2 190.3L187.1 189.4L192 188.4L196.9 187.4L201.8 186.3L206.7 185.2L211.6 184L216.5 182.8L221.4 181.6L226.3 180.3L231.2 178.9L236.1 177.5L241 176.1L245.9 174.6L250.8 173L255.7 171.4L260.6 169.8L265.5 168.1L270.4 166.3L275.3 164.5L280.2 162.6L285.1 160.7L290 158.7L294.9 156.7L299.8 154.7L304.7 152.6L309.6 150.4L314.5 148.3L319.4 146L324.3 143.8L329.2 141.5L334.1 139.2L339 136.8L343.9 134.4L348.8 132.1L353.7 129.6L358.6 127.2L363.5 124.8L368.4 122.4L373.3 119.9L378.2 117.5L383.1 115L388 112.6L392.9 110.2L397.8 107.8L402.7 105.4L407.6 103.1L412.5 100.8L417.4 98.5L422.3 96.2L427.2 94L432.1 91.8L437 89.7L441.9 87.6L446.8 85.5L451.7 83.5L456.6 81.6L461.5 79.7L466.4 77.8L471.3 76L476.2 74.3L481.1 72.6L486 70.9L490.9 69.3L495.8 67.8L500.7 66.3L505.6 64.9L510.5 63.5L515.4 62.2L520.3 60.9L525.2 59.7L530.1 58.5L535 57.4"/>
<path class="s-thin" d="M250.9 205L250.9 210"/><text class="s-t" x="250.9" y="226" text-anchor="middle">10 s</text>
<path class="s-thin" d="M339.8 205L339.8 210"/><text class="s-t" x="339.8" y="226" text-anchor="middle">30 s</text>
<path class="s-thin" d="M398 205L398 210"/><text class="s-t" x="398" y="226" text-anchor="middle">1 min</text>
<path class="s-thin" d="M456.8 205L456.8 210"/><text class="s-t" x="456.8" y="226" text-anchor="middle">2 min</text>
<path class="s-thin" d="M535 205L535 210"/><text class="s-t" x="535" y="226" text-anchor="middle">5 min</text>
<text class="s-tb" x="150" y="48">KP-Speicher</text>
<text class="s-tb" x="300" y="95" text-anchor="middle">anaerobe Glykolyse</text>
<text class="s-tb" x="500" y="38" text-anchor="end">aerob</text>
<text class="s-tm" x="290" y="246" text-anchor="middle">Dauer der Belastung</text>
</svg>
```

> Merke: Die Wege werden nicht nacheinander ein- und ausgeschaltet. Alle laufen von Anfang an, nur ihre Anteile verschieben sich mit Dauer und Intensität.

Messungen beim Laufen zeigen, wie früh der aerobe Anteil groß wird:

| Strecke | aerober Anteil |
|---|---|
| 200 m | 29 % |
| 400 m | 43 % |
| 800 m | 66 % |
| 1500 m | 84 % |

Quelle: Spencer und Gastin 2001, trainierte Läufer.

## Ausbeute und Tempo

Aus einem Molekül Glucose gewinnt die Glykolyse ohne Sauerstoff netto nur 2 ATP. Wird Glucose vollständig aerob abgebaut, sind es rund 30 (ältere Schulbücher nennen 36 bis 38):

$$ \ce{C6H12O6 + 6O2 -> 6CO2 + 6H2O} $$

Fett liefert je Gramm mehr als doppelt so viel Energie wie Kohlenhydrate, braucht aber mehr Sauerstoff je ATP und arbeitet langsamer. Je intensiver die Belastung, desto höher ist deshalb der Anteil der Kohlenhydrate.

> Beispiel: Beim Marathon werden viele nach etwa 30 km plötzlich langsam. Die Glykogenspeicher sind fast leer. Der Fettstoffwechsel allein liefert nicht schnell genug ATP für das bisherige Tempo.

## Was Laktat wirklich ist

Reicht der aerobe Weg nicht aus, wird das Endprodukt der Glykolyse, Pyruvat, zu **Laktat**. So kann die Glykolyse weiterlaufen. Laktat ist kein Abfall: Herz und andere Muskelfasern nutzen es als Brennstoff, die Leber baut daraus wieder Glucose auf.

> Fehler: „Laktat verursacht Muskelkater.“ Falsch, es ist schon nach etwa einer bis zwei Stunden weitgehend abgebaut. Muskelkater kommt erst am nächsten Tag und beruht auf kleinen Faserschäden.

## Nach der Belastung

Du atmest noch weiter schwer. Der Körper füllt Kreatinphosphat auf (weitgehend in wenigen Minuten), baut Laktat ab und beruhigt den Kreislauf. Die Glykogenspeicher brauchen etwa einen Tag und kohlenhydratreiches Essen. Daraus ergeben sich Pausen: zwischen Sprints drei bis fünf Minuten, nach langen harten Läufen eher ein ruhiger Tag.

## Aufgaben
? Welcher Weg überwiegt? a) Kugelstoß b) 400-m-Lauf c) 60 Minuten Radfahren in lockerem Tempo
! a) anaerob-alaktazid, die Bewegung dauert unter zwei Sekunden. b) Anaerobe Wege überwiegen insgesamt (57 %), vor allem die Glykolyse, der aerobe Anteil ist aber schon groß. c) aerob, mit hohem Fettanteil.
? Warum kann man einen 100-m-Sprint nicht über 400 m im selben Tempo durchhalten?
! Kreatinphosphat ist nach etwa 6 bis 10 Sekunden weitgehend verbraucht. Die Glykolyse liefert ATP langsamer, außerdem stört die zunehmende Übersäuerung die Muskelarbeit. Das Tempo muss sinken.
? Ein Trainer lässt 6 mal 30 m sprinten, mit 20 Sekunden Pause. Er will die maximale Schnelligkeit verbessern. Beurteile das.
! Die Pause ist zu kurz, der Kreatinphosphatspeicher füllt sich nicht. Ab dem zweiten oder dritten Lauf wird es ein Training der Ermüdungstoleranz. Für maximale Schnelligkeit wären etwa zwei bis drei Minuten Pause sinnvoll.
? Wie viel Mal mehr ATP liefert der vollständige aerobe Abbau von Glucose im Vergleich zur anaeroben Glykolyse (30 gegen 2)? Warum nutzt der Muskel trotzdem beide?
! $\frac{30}{2} = 15$-mal so viel. Die Glykolyse ist aber schneller und braucht keinen Sauerstoff. Bei hoher Intensität zählt das Tempo mehr als die Ausbeute.

## Karten
- ATP :: Adenosintriphosphat, direkte Energiequelle der Muskelkontraktion
- Kreatinphosphat :: Schnellster Nachschub für ATP, reicht etwa 6 bis 10 Sekunden
- Anaerobe Glykolyse :: Abbau von Kohlenhydraten ohne Sauerstoff zu Laktat, netto 2 ATP je Glucose
- Aerobe Energiebereitstellung :: Abbau von Kohlenhydraten und Fetten mit Sauerstoff, rund 30 ATP je Glucose
- Verursacht Laktat Muskelkater? :: Nein, Ursache sind kleine Schäden in den Muskelfasern
- Warum sind bei hoher Intensität Kohlenhydrate wichtiger als Fett? :: Sie liefern ATP schneller und brauchen weniger Sauerstoff

# Trainingsprinzipien und Superkompensation
id: trainingsprinzipien
bereich: Training
stufe: 9-13
kurz: Warum Pausen zum Training gehören, wie du Belastung steuerst und einen Plan begründest.
suche: Superkompensation, Belastungsnormative, progressive Belastung, Trainingsplan, Übertraining, Reizschwelle, Umfang, Intensität, Dichte, Regeneration, Periodisierung
verwandt: sport/krafttraining, sport/ausdauertraining

Besser wirst du nicht *während* des Trainings. Danach bist du erst einmal schwächer. Der Gewinn entsteht in der Erholung, wenn der Körper sich auf die nächste Belastung vorbereitet.

## Das Modell der Superkompensation

```svg Modell der Superkompensation: Belastung, Ermüdung, Erholung, erhöhtes Niveau
<svg viewBox="0 0 560 240">
<path class="s-line" d="M40 215L40 18M43.6 24L40 18M36.4 24L40 18"/>
<path class="s-line" d="M40 215L548 215M542 218.6L548 215M542 211.4L548 215"/>
<text class="s-t" x="50" y="24">Leistungsfähigkeit</text>
<text class="s-t" x="545" y="234" text-anchor="end">Zeit</text>
<rect class="s-b" x="90" y="60" width="80" height="155" rx="0"/>
<path class="s-dash" d="M42 110L540 110"/>
<path class="s-la" d="M42 110L45.5 110L49 110L52.6 110L56.1 110L59.6 110L63.1 110L66.7 110L70.2 110L73.7 110L77.2 110L80.7 110L84.3 110L87.8 110L91.3 111.1L94.8 114.2L98.3 117.3L101.9 120.4L105.4 123.5L108.9 126.5L112.4 129.6L116 132.7L119.5 135.8L123 138.9L126.5 142L130 145L133.6 148.1L137.1 151.2L140.6 154.3L144.1 157.4L147.6 160.4L151.2 163.5L154.7 166.6L158.2 169.7L161.7 172.8L165.2 175.8L168.8 178.9L172.3 180L175.8 179.7L179.3 179.3L182.9 178.7L186.4 177.9L189.9 176.9L193.4 175.7L196.9 174.4L200.5 172.9L204 171.2L207.5 169.3L211 167.3L214.6 165.1L218.1 162.8L221.6 160.3L225.1 157.7L228.6 155L232.2 152.2L235.7 149.3L239.2 146.3L242.7 143.2L246.2 140L249.8 136.8L253.3 133.6L256.8 130.3L260.3 126.9L263.9 123.6L267.4 120.2L270.9 116.9L274.4 113.6L277.9 110.3L281.5 107L285 103.8L288.5 100.7L292 97.7L295.5 94.7L299.1 91.8L302.6 89L306.1 86.4L309.6 83.8L313.1 81.4L316.7 79.1L320.2 77L323.7 75L327.2 73.2L330.8 71.6L334.3 70.1L337.8 68.8L341.3 67.7L344.8 66.8L348.4 66.1L351.9 65.5L355.4 65.2L358.9 65L362.4 65L366 65.2L369.5 65.4L373 65.8L376.5 66.3L380.1 67L383.6 67.7L387.1 68.5L390.6 69.5L394.1 70.5L397.7 71.6L401.2 72.9L404.7 74.2L408.2 75.5L411.8 77L415.3 78.5L418.8 80L422.3 81.6L425.8 83.2L429.4 84.8L432.9 86.5L436.4 88.2L439.9 89.8L443.4 91.5L447 93.1L450.5 94.7L454 96.2L457.5 97.7L461.1 99.2L464.6 100.6L468.1 101.9L471.6 103.1L475.1 104.3L478.7 105.3L482.2 106.3L485.7 107.1L489.2 107.9L492.7 108.5L496.3 109.1L499.8 109.5L503.3 109.8L506.8 110L510.4 110L513.9 110L517.4 110L520.9 110L524.4 110L528 110L531.5 110L535 110"/>
<text class="s-tb" x="130" y="80" text-anchor="middle">Belastung</text>
<text class="s-tb" x="262" y="196" text-anchor="middle">Erholung</text>
<text class="s-tb" x="360" y="52" text-anchor="middle">Superkompensation</text>
<text class="s-tm" x="536" y="132" text-anchor="end">Ausgangsniveau</text>
</svg>
```

1. **Belastung:** Energiespeicher leeren sich, Strukturen werden beansprucht, die Leistungsfähigkeit sinkt.
2. **Erholung:** Der Körper stellt den Ausgangszustand wieder her.
3. **Superkompensation:** Er geht für kurze Zeit darüber hinaus.
4. **Rückkehr:** Ohne neuen Reiz sinkt das Niveau wieder.

Kommt der nächste Reiz im richtigen Moment, steigt das Niveau Schritt für Schritt. Kommt er dauernd zu früh, sinkt es. Kommt er zu spät, bleibt alles beim Alten.

> Merke: Das ist ein vereinfachtes Modell. Gut belegt ist es vor allem für die Glykogenspeicher. Muskeln, Sehnen und Nervensystem erholen sich verschieden schnell, einen für alles gültigen „perfekten Zeitpunkt“ gibt es nicht. In der Klausur bringt es Punkte, diese Grenze zu nennen.

## Womit du die Belastung steuerst

Die vier wichtigsten **Belastungsnormative**:

| Normativ | Frage | Beispiel Intervalltraining |
|---|---|---|
| Intensität | Wie hart? | 85 % der maximalen Herzfrequenz |
| Umfang | Wie viel insgesamt? | 6 mal 400 m, also 2400 m |
| Dauer | Wie lange dauert ein Reiz? | etwa 90 Sekunden je Lauf |
| Dichte | Wie lang ist die Pause im Verhältnis? | 90 Sekunden Pause, also 1 zu 1 |

Dazu kommt die **Häufigkeit**, also die Zahl der Einheiten je Woche. Intensität und Umfang lassen sich nicht zugleich beliebig erhöhen.

## Die wichtigsten Prinzipien

- **Wirksamer Reiz:** Unter einer bestimmten Schwelle passiert nichts. Sie liegt bei Untrainierten niedrig.
- **Steigende Belastung:** Der Körper gewöhnt sich. Erhöhe zuerst Häufigkeit und Umfang, später die Intensität.
- **Belastung und Erholung:** Beide gehören zusammen geplant.
- **Wiederholung und Dauerhaftigkeit:** Erst regelmäßiges Training über Wochen führt zu stabilen Anpassungen.
- **Variation:** Wechselnde Reize verhindern Stillstand und einseitige Belastung.
- **Individualität:** Alter, Trainingsstand und Gesundheit bestimmen, was passt.
- **Umkehrbarkeit:** Was du nicht nutzt, bildet sich zurück.

> Beispiel: Paula läuft zweimal pro Woche 20 Minuten und will in acht Wochen 40 Minuten schaffen. Sinnvoll: ab Woche 1 dreimal pro Woche 20 Minuten, dann jede Woche eine Einheit um einige Minuten verlängern, in Woche 4 bewusst weniger. Das Tempo bleibt zunächst gleich.

## Wenn es zu viel wird

Dauerhaft zu hohe Belastung mit zu wenig Erholung führt ins **Übertraining**: Leistung sinkt trotz Training, dazu kommen schlechter Schlaf, Gereiztheit, häufige Infekte. Dagegen hilft nur Pause. Auch Schulstress und wenig Schlaf zählen als Belastung.

## Aufgaben
? Ein Schwimmer trainiert jeden Tag bis zur Erschöpfung und wird nach drei Wochen langsamer. Erkläre mit dem Modell.
! Der neue Reiz trifft immer in der Phase unvollständiger Erholung. Das Ausgangsniveau sinkt von Einheit zu Einheit, statt zu steigen. Es droht Übertraining.
? Bestimme die Normative: 4 Sätze Kniebeugen mit je 10 Wiederholungen bei 70 % der Maximalkraft, 2 Minuten Satzpause, zweimal pro Woche.
! Intensität: 70 %. Umfang: $4 \cdot 10 = 40$ Wiederholungen je Einheit. Dichte: 2 Minuten Pause zwischen den Sätzen. Häufigkeit: zweimal pro Woche. Die Reizdauer ist nicht angegeben, sie ergibt sich aus dem Bewegungstempo.
? Welches Prinzip wird verletzt? a) Seit einem Jahr läuft Ole jeden Dienstag dieselben 3 km. b) Eine Anfängerin übernimmt den Plan einer Profisportlerin.
! a) Steigende Belastung und Variation. b) Individualität.
? Nenne zwei Gründe, warum das Modell der Superkompensation die Wirklichkeit nur grob abbildet.
! Erstens erholen sich verschiedene Systeme unterschiedlich schnell, eine einzige Kurve kann das nicht zeigen. Zweitens hängt die Erholung von Schlaf, Ernährung, Alter und Trainingsstand ab, die Zeitachse ist also bei jedem anders.

## Karten
- Superkompensation :: Zeitweise erhöhtes Leistungsniveau nach Belastung und Erholung
- Belastungsnormative :: Intensität, Umfang, Dauer, Dichte, dazu Häufigkeit
- Reizdichte :: Verhältnis von Belastung und Pause
- Prinzip der steigenden Belastung :: Belastung nach und nach erhöhen, zuerst Häufigkeit und Umfang, dann Intensität
- Zeichen von Übertraining :: Leistungsabfall, schlechter Schlaf, Gereiztheit, häufige Infekte
- Grenze des Modells :: Gut belegt für Glykogen, andere Systeme erholen sich verschieden schnell

# Ausdauertraining planen
id: ausdauertraining
bereich: Training
stufe: 9-13
kurz: Dauer-, Intervall- und Wiederholungsmethode unterscheiden und Trainingsbereiche mit der Herzfrequenz berechnen.
suche: Grundlagenausdauer, Dauermethode, Intervallmethode, HIIT, Karvonen, Herzfrequenzreserve, VO2max, Sauerstoffaufnahme, Laktatschwelle, Joggen, Cooper-Test
verwandt: sport/energiebereitstellung, sport/trainingsprinzipien, sport/aufwaermen-und-puls

Ausdauer heißt zweierlei: eine Leistung lange durchhalten und sich danach schnell erholen. Beides nützt dir auch in Sportarten, in denen du gar nicht lange läufst.

## Was sich im Körper anpasst

- Das Herz wird leistungsfähiger und pumpt mit jedem Schlag mehr Blut. Der Ruhepuls sinkt.
- Das Blutvolumen steigt, feinste Blutgefäße im Muskel vermehren sich.
- In den Muskelfasern nehmen Zahl und Größe der **Mitochondrien** zu.
- Der Körper kann bei gleichem Tempo mehr Fett nutzen und spart Kohlenhydrate.

Ein zentrales Maß ist die **maximale Sauerstoffaufnahme** (VO₂max) in Milliliter Sauerstoff je Minute und Kilogramm Körpergewicht.

> Beispiel: Das Herzminutenvolumen ist Schlagvolumen mal Herzfrequenz. In Ruhe zum Beispiel $70\text{ ml} \cdot 70 = 4900$ ml, also rund 5 Liter pro Minute. Ein trainiertes Herz mit 100 ml braucht dafür nur etwa 49 Schläge.

## Die Methoden

| Methode | Ablauf | Ziel |
|---|---|---|
| Dauermethode, extensiv | 30 bis 90 min gleichmäßig, Reden möglich | Grundlagenausdauer, Fettstoffwechsel |
| Dauermethode, intensiv | 20 bis 45 min zügig | höheres Dauertempo |
| Fahrtspiel | Tempo wechselt nach Gelände oder Lust | Vielseitigkeit |
| Intervallmethode | Belastungen mit *unvollständiger* Pause | VO₂max, Laktattoleranz |
| Wiederholungsmethode | sehr schnelle Läufe mit *vollständiger* Pause | wettkampfnahes Tempo |

Bei Intervallen spricht man von einer **lohnenden Pause**: Der Puls sinkt auf ungefähr 120 bis 130, dann geht es weiter. **HIIT** ist eine sehr intensive Form mit kurzen Belastungen.

> Merke: Viele Ausdauersportler trainieren den größten Teil locker und nur einen kleinen Teil sehr hart. Anfänger machen oft das Gegenteil: Sie laufen immer im selben mittleren, anstrengenden Tempo.

## Trainingsbereiche berechnen

Genauer als ein Prozentsatz vom Maximalpuls ist die Formel nach **Karvonen**. Sie berücksichtigt den Ruhepuls:

$$ HF_{Training} = HF_{Ruhe} + (HF_{max} - HF_{Ruhe}) \cdot \text{Intensität} $$

> Beispiel: Emir, 16 Jahre, Ruhepuls 65. Geschätzter Maximalpuls: $208 - 0{,}7 \cdot 16 \approx 197$.
> - Reserve: $197 - 65 = 132$
> - 60 %: $65 + 132 \cdot 0{,}60 \approx 144$
> - 75 %: $65 + 132 \cdot 0{,}75 = 164$
>
> Für die Grundlagenausdauer läuft er also etwa mit Puls 144 bis 164.

Der Maximalpuls ist nur geschätzt. Passt der Wert nicht zum Gefühl, vertraue eher dem Sprechtest.

## Wie viel ist gesund?

Die Weltgesundheitsorganisation (WHO, 2020) empfiehlt Kindern und Jugendlichen im Durchschnitt 60 Minuten Bewegung am Tag mit mittlerer bis hoher Intensität, Erwachsenen 150 bis 300 Minuten mäßig oder 75 bis 150 Minuten intensiv pro Woche. Auch wenig Bewegung ist besser als keine.

## Aufgaben
? Zoe ist 17, ihr Ruhepuls beträgt 60. Berechne mit Karvonen den Puls bei 70 % Intensität (Maximalpuls $208 - 0{,}7 \cdot$ Alter).
! Maximalpuls: $208 - 11{,}9 = 196{,}1 \approx 196$. Reserve: $196 - 60 = 136$. Ziel: $60 + 136 \cdot 0{,}7 = 155{,}2$, also etwa 155 Schläge pro Minute.
? Intervall- oder Wiederholungsmethode? a) 8 mal 400 m, dazwischen 90 s Trabpause b) 3 mal 600 m fast maximal, dazwischen 10 min Pause
! a) Intervallmethode, die Erholung ist unvollständig. b) Wiederholungsmethode, die lange Pause erlaubt fast volle Erholung.
? Eine Handballerin fragt, warum sie Grundlagenausdauer braucht, obwohl das Spiel aus Sprints besteht.
! Zwischen den Sprints muss sie sich erholen: Kreatinphosphat auffüllen, Laktat abbauen. Beides geschieht aerob. Mit guter Grundlagenausdauer ist sie auch in der zweiten Halbzeit noch schnell und konzentriert.
? Nach zehn Wochen Training ist der Ruhepuls von 72 auf 64 gefallen, das Herzminutenvolumen in Ruhe beträgt weiter etwa 5 Liter. Wie hat sich das Schlagvolumen verändert?
! Vorher: $\frac{5000}{72} \approx 69$ ml. Nachher: $\frac{5000}{64} \approx 78$ ml. Das Herz pumpt je Schlag rund 9 ml mehr.

## Karten
- VO₂max :: Maximale Sauerstoffaufnahme, wichtiges Maß für die Ausdauerleistungsfähigkeit
- Karvonen-Formel :: Ruhepuls + (Maximalpuls − Ruhepuls) mal Intensität
- Lohnende Pause :: Unvollständige Erholung, Puls sinkt auf etwa 120 bis 130
- Unterschied Intervall und Wiederholung :: Intervall mit unvollständiger, Wiederholung mit vollständiger Pause
- Herzminutenvolumen :: Schlagvolumen mal Herzfrequenz
- Drei Anpassungen an Ausdauertraining :: Größeres Schlagvolumen, mehr Mitochondrien, mehr Kapillaren
- WHO-Empfehlung für Jugendliche :: Im Schnitt 60 Minuten Bewegung am Tag

# Muskelaufbau und Krafttraining
id: krafttraining
bereich: Training
stufe: 9-13
kurz: Wie ein Muskel arbeitet, welche Kraftarten es gibt und wie du Wiederholungen, Gewicht und Pausen wählst.
suche: Hypertrophie, Maximalkraft, Schnellkraft, Kraftausdauer, exzentrisch, konzentrisch, isometrisch, Sarkomer, Aktin, Myosin, 1RM, Muskelfasern
verwandt: sport/trainingsprinzipien, sport/energiebereitstellung

Krafttraining schützt Gelenke, macht schneller und beugt Rückenproblemen vor. Du brauchst dafür kein Studio. Wichtiger ist zu verstehen, welcher Reiz was bewirkt.

## Aufbau des Muskels

```svg Vom Muskel zum Sarkomer: Aufbau in immer kleineren Einheiten
<svg viewBox="0 0 560 230">
<rect class="s-a" x="7" y="14" width="104" height="58" rx="8"/><text class="s-tb" x="59" y="39.5" text-anchor="middle">Muskel</text><text class="s-tm" x="59" y="57.5" text-anchor="middle">mit Sehnen</text>
<rect class="s-a" x="117" y="14" width="104" height="58" rx="8"/><text class="s-tb" x="169" y="39.5" text-anchor="middle">Faserbündel</text><text class="s-tm" x="169" y="57.5" text-anchor="middle">viele Fasern</text>
<rect class="s-b" x="227" y="14" width="104" height="58" rx="8"/><text class="s-tb" x="279" y="39.5" text-anchor="middle">Muskelfaser</text><text class="s-tm" x="279" y="57.5" text-anchor="middle">eine Zelle</text>
<rect class="s-b" x="337" y="14" width="104" height="58" rx="8"/><text class="s-tb" x="389" y="39.5" text-anchor="middle">Myofibrille</text><text class="s-tm" x="389" y="57.5" text-anchor="middle">in der Faser</text>
<rect class="s-c" x="447" y="14" width="104" height="58" rx="8"/><text class="s-tb" x="499" y="39.5" text-anchor="middle">Sarkomer</text><text class="s-tm" x="499" y="57.5" text-anchor="middle">kleinste Einheit</text>
<path class="s-line" d="M111 43L117 43"/>
<path class="s-line" d="M221 43L227 43"/>
<path class="s-line" d="M331 43L337 43"/>
<path class="s-line" d="M441 43L447 43"/>
<path class="s-lb" d="M80 110L80 200"/>
<path class="s-lb" d="M480 110L480 200"/>
<path class="s-la" d="M80 125L230 125"/><path class="s-la" d="M330 125L480 125"/>
<path class="s-la" d="M80 155L230 155"/><path class="s-la" d="M330 155L480 155"/>
<path class="s-la" d="M80 185L230 185"/><path class="s-la" d="M330 185L480 185"/>
<rect class="s-c" x="160" y="136" width="240" height="8" rx="4"/>
<rect class="s-c" x="160" y="166" width="240" height="8" rx="4"/>
<text class="s-t" x="80" y="220" text-anchor="middle">Z-Scheibe</text>
<text class="s-t" x="480" y="220" text-anchor="middle">Z-Scheibe</text>
<text class="s-t" x="155" y="116" text-anchor="middle">Aktin</text>
<text class="s-t" x="280" y="220" text-anchor="middle">Myosin</text>
<path class="s-thin" d="M280 206L280 176"/>
</svg>
```

Im **Sarkomer** ziehen Myosinköpfchen die Aktinfäden zur Mitte. Die Fäden selbst werden nicht kürzer, sie gleiten ineinander, und die Z-Scheiben rücken zusammen (**Gleitfilamenttheorie**). Dafür sind Calcium und ATP nötig.

Muskelfasern unterscheiden sich:

| | Typ I (langsam) | Typ II (schnell) |
|---|---|---|
| Kraft und Tempo | geringer | hoch |
| Ermüdung | langsam | schnell |
| Vor allem gefragt bei | Ausdauer, Haltung | Sprint, Sprung, schwere Lasten |

## Arten der Muskelarbeit

- **konzentrisch** (überwindend): Der Muskel verkürzt sich, etwa beim Hochziehen am Reck.
- **exzentrisch** (nachgebend): Er wird unter Spannung länger, beim langsamen Ablassen.
- **isometrisch** (haltend): Die Länge bleibt gleich, zum Beispiel im Unterarmstütz.

Exzentrisch sind die höchsten Kräfte möglich. Ungewohnte exzentrische Arbeit, etwa Bergablaufen, macht am ehesten Muskelkater.

## Kraftarten und Training

Das **1RM** ist das Gewicht, das du genau einmal sauber bewegen kannst.

| Ziel | Last | Wiederholungen je Satz | Pause |
|---|---|---|---|
| Maximalkraft | ab etwa 85 % des 1RM | 1 bis 5 | 3 bis 5 min |
| Muskelaufbau | etwa 60 bis 80 % | 6 bis 12 | 1 bis 3 min |
| Kraftausdauer | unter etwa 60 % | 15 und mehr | 30 bis 60 s |

Die Grenzen sind fließend. Neuere Studien zeigen, dass Muskeln auch mit leichteren Gewichten wachsen, wenn der Satz fast bis zur Erschöpfung geht. **Schnellkraft** trainierst du mit explosiven Bewegungen und vollen Pausen.

> Beispiel: Schätzung des 1RM nach Epley: $1RM \approx w \cdot \left(1 + \frac{r}{30}\right)$. Wer 60 kg achtmal schafft: $60 \cdot \left(1 + \frac{8}{30}\right) = 76$ kg. So muss niemand das Maximum riskant ausprobieren.

> Merke: In den ersten Wochen wirst du stärker, ohne dass der Muskel sichtbar wächst. Das Nervensystem lernt, mehr Fasern gleichzeitig zu aktivieren (**intramuskuläre Koordination**) und Muskeln besser zusammenarbeiten zu lassen (**intermuskuläre Koordination**). Die Verdickung der Fasern, **Hypertrophie**, folgt später.

## Sicher trainieren

- Technik kommt vor Gewicht. Lass dir Übungen zeigen.
- Trainiere **Agonist** und **Antagonist**, zum Beispiel Bizeps und Trizeps, Bauch und Rücken.
- Halte die Luft nicht an: Atme beim Anstrengen aus.
- Für Jugendliche ist angeleitetes Krafttraining sinnvoll und sicher. Dass es das Wachstum bremst, ist nicht belegt.

> Fehler: Mit Bauchübungen verschwindet kein Bauchfett. Der Körper entscheidet, wo er Fett abbaut, nicht die Übung. Von Nahrungsergänzungsmitteln und „Boostern“ solltest du als Jugendlicher die Finger lassen, normales Essen reicht.

## Aufgaben
? Bestimme die Arbeitsweise des Oberschenkelstreckers: a) in die Kniebeuge absenken b) unten halten c) aufstehen
! a) exzentrisch, b) isometrisch, c) konzentrisch.
? Kai schafft 50 kg zwölfmal. Schätze das 1RM und bestimme ein Gewicht für Muskelaufbau bei 75 %.
! $50 \cdot \left(1 + \frac{12}{30}\right) = 50 \cdot 1{,}4 = 70$ kg. $70 \cdot 0{,}75 = 52{,}5$ kg.
? Nach vier Wochen stemmt eine Anfängerin 20 % mehr, der Armumfang ist gleich geblieben. Erkläre.
! Die Verbesserung kommt vor allem vom Nervensystem: Mehr Fasern werden gleichzeitig aktiviert, und die beteiligten Muskeln arbeiten besser zusammen. Sichtbares Wachstum braucht länger.
? Entwirf für zu Hause eine Einheit ohne Geräte, die Gegenspieler berücksichtigt.
! Zum Beispiel je drei Sätze: Liegestütze (Brust, Trizeps), Rudern im Liegen unter einem stabilen Tisch (Rücken, Bizeps), Kniebeugen (Beinstrecker), Brücke (Gesäß, Beinbeuger), Unterarmstütz (Bauch), Rückenstrecken in Bauchlage. Pausen etwa eine Minute, zweimal pro Woche.
? Was geschieht im Sarkomer bei der Verkürzung mit der Länge der Aktin- und Myosinfäden?
! Sie bleibt gleich. Die Fäden schieben sich weiter ineinander, dadurch rücken die Z-Scheiben zusammen, und das Sarkomer wird kürzer.

## Karten
- Gleitfilamenttheorie :: Aktin- und Myosinfäden gleiten ineinander, ohne selbst kürzer zu werden
- Konzentrisch, exzentrisch, isometrisch :: Muskel verkürzt sich, wird unter Spannung länger, hält seine Länge
- 1RM :: Gewicht, das man genau einmal sauber bewegen kann
- Hypertrophie :: Dickenwachstum der Muskelfasern
- Intramuskuläre Koordination :: Viele Fasern eines Muskels gleichzeitig aktivieren
- Agonist und Antagonist :: Spieler und Gegenspieler, z. B. Bizeps und Trizeps
- Schätzformel nach Epley :: $1RM \approx w \cdot (1 + \frac{r}{30})$

# Bewegungen lernen und mechanisch verstehen
id: bewegungslernen-und-biomechanik
bereich: Bewegungslehre
stufe: 10-13
kurz: Wie aus groben Versuchen sichere Technik wird und was Impuls, Anlauf und Abflugwinkel zur Leistung beitragen.
suche: Motorisches Lernen, Grobkoordination, Feinkoordination, Meinel, Schnabel, Biomechanik, Impuls, Abflugwinkel, Weitsprung, Kugelstoßen, Bewegungsphasen
verwandt: sport/trainingsprinzipien, sport/krafttraining

Warum springt jemand mit wenig Kraft weiter als ein kräftiger Anfänger? Technik entscheidet. Sie zu lernen folgt Regeln, und die Physik erklärt, wozu sie gut ist.

## Drei Phasen des Lernens

```svg Phasen des Bewegungslernens nach Meinel und Schnabel
<svg viewBox="0 0 560 130">
<rect class="s-b" x="10" y="18" width="168" height="92" rx="8"/><text class="s-tb" x="94" y="52" text-anchor="middle">Grobkoordination</text><text class="s-tm" x="94" y="70" text-anchor="middle">Bewegung gelingt,</text><text class="s-tm" x="94" y="87" text-anchor="middle">kostet viel Kraft</text>
<rect class="s-a" x="194" y="18" width="168" height="92" rx="8"/><text class="s-tb" x="278" y="52" text-anchor="middle">Feinkoordination</text><text class="s-tm" x="278" y="70" text-anchor="middle">flüssig und genau unter</text><text class="s-tm" x="278" y="87" text-anchor="middle">günstigen Bedingungen</text>
<rect class="s-c" x="378" y="18" width="168" height="92" rx="8"/><text class="s-tb" x="462" y="43" text-anchor="middle">Variable</text><text class="s-tb" x="462" y="61" text-anchor="middle">Verfügbarkeit</text><text class="s-tm" x="462" y="79" text-anchor="middle">sicher auch bei</text><text class="s-tm" x="462" y="96" text-anchor="middle">Gegner und Druck</text>
<path class="s-line" d="M179 64L192 64M187.7 66.6L192 64M187.7 61.4L192 64"/>
<path class="s-line" d="M363 64L376 64M371.7 66.6L376 64M371.7 61.4L376 64"/>
</svg>
```

Am Anfang helfen eine klare Vorstellung und *eine* einfache Anweisung. Später werden genaue Rückmeldungen wichtig, etwa per Video. In der dritten Phase übt man unter wechselnden Bedingungen, also mit Gegner, Müdigkeit oder anderem Untergrund.

> Merke: Wer mehrere Aufgaben gemischt übt, wirkt im Training oft schlechter als jemand, der eine Aufgabe zwanzigmal hintereinander macht. Tage später schneidet er aber meist besser ab. Leistung beim Üben ist also nicht dasselbe wie Lernen.

Wohin du deine Aufmerksamkeit lenkst, macht auch etwas aus. „Drück den Boden weg“ (äußere Wirkung) hilft vielen mehr als „Streck das Knie“ (eigener Körper).

## Eine Bewegung gliedern

Die meisten Sprünge, Würfe und Stöße haben drei Teile, zum Beispiel der Weitsprung:

1. **Vorbereitungsphase:** Anlauf und vorletzter, etwas längerer Schritt
2. **Hauptphase:** Absprung und Flug
3. **Endphase:** Landung

Beim Laufen oder Schwimmen gehen Ende und Vorbereitung ineinander über. Solche **zyklischen** Bewegungen haben nur zwei Teile.

## Die Physik dahinter

**Impuls.** Eine Kraft wirkt umso stärker, je länger sie wirkt:

$$ F \cdot \Delta t = m \cdot \Delta v $$

Beim Kugelstoßen ist der Beschleunigungsweg deshalb möglichst lang: tief beginnen, Hüfte vor, Arm zuletzt strecken. Umgekehrt federst du beim Landen in den Knien, damit sich der Aufprall auf mehr Zeit verteilt und die Kraft kleiner wird.

**Flugweite.** Ohne Luftwiderstand und bei gleicher Abflug- und Landehöhe gilt:

$$ w = \frac{v_0^2 \cdot \sin(2\alpha)}{g} $$

Die Abfluggeschwindigkeit $v_0$ geht *quadratisch* ein, sie ist der wichtigste Faktor. Theoretisch wäre $\alpha = 45°$ am besten. Beim Kugelstoßen liegt der Abflug etwa 2 m über dem Boden, dann ist ein flacherer Winkel günstiger:

```graph
x: -2..24
y: -1..9
xname: Weite in m
yname: Höhe in m
f: x < 0 or x > 19.05 ? NaN : 2 + x - 0.05805*x^2 | Abflug 45°, Weite 19,0 m
f: x < 0 or x > 18.68 ? NaN : 2 + 0.7002*x - 0.04325*x^2 | Abflug 35°, Weite 18,7 m
f: x < 0 or x > 21.83 ? NaN : 2 + 0.8391*x - 0.04265*x^2 | 40° mit 14 statt 13 m/s, Weite 21,8 m
```

Zehn Grad Unterschied ändern fast nichts, ein einziger Meter pro Sekunde mehr bringt fast drei Meter. Außerdem kann man eine Kugel flacher stärker beschleunigen, deshalb stoßen Spitzenathleten eher mit etwa 35 bis 40 Grad.

> Beispiel: Beim Weitsprung ist der Winkel noch viel kleiner, etwa 20 Grad. Der Anlauf bringt hohe waagerechte Geschwindigkeit, im kurzen Absprung lässt sich davon nur wenig nach oben umlenken. Mit $v_0 = 9$ m/s und $20°$ ergibt die Formel $\frac{81 \cdot \sin 40°}{9{,}81} \approx 5{,}3$ m. In Wirklichkeit springt man weiter, weil der Körperschwerpunkt beim Absprung höher liegt als bei der Landung.

> Fehler: In der Luft lässt sich die Flugbahn des Körperschwerpunkts nicht mehr ändern. Laufbewegungen im Flug machen den Sprung nicht länger. Sie verhindern, dass du nach vorn kippst, und bereiten die Landung vor.

## Aufgaben
? In welcher Lernphase befindet sich jemand, der den Korbleger allein sicher trifft, im Spiel aber fast nie?
! In der Feinkoordination. Unter günstigen Bedingungen klappt die Bewegung. Für die variable Verfügbarkeit fehlt das Üben mit Gegner und Zeitdruck.
? Eine 4-kg-Kugel wird in 0,25 s aus der Ruhe auf 10 m/s beschleunigt. Wie groß ist die mittlere beschleunigende Kraft?
! $F = \frac{m \cdot \Delta v}{\Delta t} = \frac{4 \cdot 10}{0{,}25} = 160$ N. Dazu kommt die Kraft, die das Gewicht der Kugel hält.
? Ein Springer verbessert die Abfluggeschwindigkeit von 9,0 auf 9,5 m/s bei 20 Grad. Um wie viel wächst die Weite nach der Formel?
! $\frac{9{,}5^2 \cdot \sin 40°}{9{,}81} = \frac{90{,}25 \cdot 0{,}6428}{9{,}81} \approx 5{,}91$ m statt 5,31 m, also rund 0,6 m mehr. Das sind 11 % bei nur 5,6 % mehr Geschwindigkeit.
? Du trainierst Aufschlag, Volley und Schmetterball. Vergleiche „je 30 am Stück“ mit „bunt gemischt“.
! Am Stück fühlt es sich sicher an, weil jeder Schlag fast gleich ist. Gemischt musst du die Bewegung jedes Mal neu abrufen und anpassen. Das ist anstrengender und fehlerreicher, führt aber meist zu dauerhafterem Können und ähnelt mehr dem Spiel.
? Warum landen Turnerinnen auf weichen Matten? Erkläre mit dem Impuls.
! Die Änderung des Impulses $m \cdot \Delta v$ ist bei jeder Unterlage gleich. Die weiche Matte verlängert die Bremszeit $\Delta t$, deshalb wird die Kraft $F$ kleiner.

## Karten
- Drei Lernphasen nach Meinel und Schnabel :: Grobkoordination, Feinkoordination, variable Verfügbarkeit
- Phasen einer azyklischen Bewegung :: Vorbereitungs-, Haupt- und Endphase
- Zusammenhang von Kraft und Impuls :: $F \cdot \Delta t = m \cdot \Delta v$
- Wichtigster Faktor für die Flugweite :: Die Abfluggeschwindigkeit, sie geht quadratisch ein
- Günstigster Winkel beim Kugelstoßen :: Unter 45 Grad, weil der Abflug über dem Boden liegt
- Bringen Laufbewegungen im Flug mehr Weite? :: Nein, sie stabilisieren nur die Körperlage
- Gemischtes Üben :: Im Training schwerer, langfristig meist wirksamer

# Taktik, Fairness und Doping
id: taktik-und-fairness
bereich: Sport und Gesellschaft
stufe: 7-13
kurz: Was Fair Play mehr ist als Regeln, wie Taktik im Team funktioniert und warum Doping verboten ist.
suche: Fair Play, Fairness, Doping, WADA, NADA, Anabolika, EPO, Taktik, Manndeckung, Raumdeckung, Kommerzialisierung, Sportethik
verwandt: sport/ballspiele-regeln, sport/trainingsprinzipien, sport/krafttraining, philosophie/gerechtigkeit

Ein Stürmer gibt zu, dass er den Ball mit der Hand berührt hat, und das Tor zählt nicht. Dumm oder groß? An solchen Szenen sieht man, wozu Sport da sein soll.

## Zwei Ebenen von Fairness

- **Formelles Fair Play:** Regeln einhalten, Entscheidungen annehmen
- **Informelles Fair Play:** Achtung vor dem Gegner, auf unverdiente Vorteile verzichten, Verletzten helfen

> Merke: Der Gegner ist kein Feind. Ohne ihn gäbe es kein Spiel.

Ein **taktisches Foul** nimmt eine Strafe bewusst in Kauf, um eine Chance zu verhindern. Es ist im Regelwerk eingeplant, verstößt aber gegen den Geist des Spiels. Darüber lässt sich gut streiten.

## Taktik im Team

| Begriff | Idee | Schwäche |
|---|---|---|
| Manndeckung | Jeder bewacht einen festen Gegner | anfällig für Laufwege und Tausch |
| Raumdeckung | Jeder sichert eine Zone | Lücken zwischen den Zonen |
| Überzahl | mit schnellem Umschalten mehr Spieler am Ball | Risiko, wenn der Ball verloren geht |
| Doppelpass | anspielen, loslaufen, Rückpass | braucht genaues Timing |

Gute Taktik passt zu den eigenen Stärken und zum Gegner. Im Schulsport helfen einfache Absprachen: Wer sichert hinten? Wohin läuft wer nach dem Pass?

## Doping

Doping ist der Verstoß gegen Anti-Doping-Regeln, vor allem der Gebrauch verbotener Mittel oder Methoden. Die Welt-Anti-Doping-Agentur **WADA** führt die Liste, in Deutschland kontrolliert die **NADA**.

| Mittel | Gewünschte Wirkung | Gefahr |
|---|---|---|
| Anabolika | Muskelaufbau | Herz- und Leberschäden, Akne, Störung der Hormone, bei Jugendlichen Wachstumsstopp |
| EPO | mehr rote Blutkörperchen, Ausdauer | dickes Blut, Thrombose, Schlaganfall |
| Stimulanzien | Müdigkeit wird überdeckt | Überhitzung, Herzversagen |

Warum verboten? Es gefährdet die **Gesundheit**, zerstört die **Chancengleichheit** und setzt andere unter Druck mitzumachen. Seit 2015 kann Doping in Deutschland nach dem **Anti-Doping-Gesetz** auch strafbar sein.

> Fehler: *Doping betrifft nur Profis.* Auch in Fitnessstudios werden Anabolika benutzt, oft aus unsicheren Quellen und ohne ärztliche Kontrolle.

## Sport und Geld

Hohe Preisgelder, Sponsoren und Medien machen Sport professionell und spannend. Sie erhöhen aber auch den Druck zu gewinnen, volle Terminkalender und die Versuchung zu betrügen.

## Aufgaben
? Formell oder informell? a) Ball nach einer Verletzung des Gegners ins Aus spielen b) nicht mit dem Schiedsrichter streiten
! a) Informell, keine Regel verlangt es. b) Formell, Entscheidungen anzunehmen gehört zu den Regeln.
? Dein Team spielt gegen eine Mannschaft mit einem überragenden Spieler. Welche Deckung schlägst du vor?
! Zum Beispiel Raumdeckung für alle und zusätzlich eine Manndeckung gegen diesen Spieler. So ist er bewacht, ohne dass überall Lücken entstehen.
? Prüfe: *Wenn alle dopen dürften, wäre es wieder fair.*
! Es gewönne, wer das meiste Geld und die größte Risikobereitschaft hat. Alle müssten ihre Gesundheit gefährden, um mithalten zu können. Fair wäre das nicht.
? Ist ein taktisches Foul in der letzten Minute in Ordnung? Nimm Stellung.
! Dafür spricht, dass die Regeln eine Strafe vorsehen und man sie bezahlt. Dagegen spricht, dass man absichtlich Regeln bricht und den Gegner um seine Chance bringt. Deine Begründung sollte sagen, ob dir Regel oder Geist des Spiels wichtiger ist.

## Karten
- Formelles Fair Play :: Regeln und Entscheidungen einhalten
- Informelles Fair Play :: Achtung vor dem Gegner über die Regeln hinaus
- Manndeckung :: Jeder Verteidiger bewacht einen bestimmten Gegner
- WADA :: Welt-Anti-Doping-Agentur, führt die Verbotsliste
- EPO :: Hormon, das die Bildung roter Blutkörperchen anregt
- Drei Gründe gegen Doping :: Gesundheit, Chancengleichheit, Druck auf andere
