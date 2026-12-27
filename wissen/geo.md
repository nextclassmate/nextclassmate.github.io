# Karten lesen: Maßstab und Gradnetz
id: karte-massstab-gradnetz
bereich: Methoden
stufe: 5-8
kurz: Entfernungen aus der Karte berechnen, Orte mit Breite und Länge angeben und Zeitzonen verstehen.
suche: Maßstab, Breitengrad, Längengrad, Äquator, Nullmeridian, Koordinaten, Zeitzone, Höhenlinien, Legende, topografische Karte
verwandt: geo/klimadiagramme, geo/klimazonen-vegetation

Eine Karte ist ein verkleinertes, vereinfachtes und erklärtes Bild der Erde von oben. Zwei Werkzeuge brauchst du dafür: den Maßstab für Entfernungen und das Gradnetz für die Lage.

## Der Maßstab

Der Maßstab sagt, wie stark verkleinert wurde. **1 : 25 000** bedeutet: 1 cm auf der Karte sind 25 000 cm in der Natur, also 250 m.

> Tipp: Von Zentimetern zu Kilometern streichst du fünf Nullen. Bei 1 : 500 000 entspricht 1 cm genau 5 km.

$$ \text{Entfernung in der Natur} = \text{Strecke auf der Karte} \cdot \text{Maßstabszahl} $$

| Maßstab | 1 cm entspricht | Geeignet für |
|---|---|---|
| 1 : 25 000 | 250 m | Wandern |
| 1 : 200 000 | 2 km | Radtour, Auto |
| 1 : 5 000 000 | 50 km | Länder im Atlas |

> Fehler: Ein großer Maßstab hat eine **kleine** Zahl hinter dem Doppelpunkt. 1 : 25 000 ist größer als 1 : 5 000 000, denn ein Fünfundzwanzigtausendstel ist mehr als ein Fünfmillionstel. Große Maßstäbe zeigen wenig Fläche mit vielen Einzelheiten.

## Das Gradnetz

```svg Breitenkreise und Meridiane
<svg viewBox="0 0 560 250">
<circle class="s-a" cx="150" cy="125" r="100"/>
<path class="s-lb" d="M50 125H250"/>
<path class="s-thin" fill="none" d="M63.4 75H236.6M63.4 175H236.6M100 38.4H200M100 211.6H200"/>
<path class="s-lc" fill="none" d="M150 25V225"/>
<path class="s-thin" fill="none" d="M150 25C75 60 75 190 150 225M150 25C225 60 225 190 150 225"/>
<circle class="s-line" fill="none" cx="150" cy="125" r="100"/>
<text class="s-tb" x="150" y="17" text-anchor="middle">Nordpol 90° N</text><text class="s-tb" x="150" y="244" text-anchor="middle">Südpol 90° S</text>
<text class="s-t" x="262" y="130">Äquator 0°</text><text class="s-t" x="248" y="80">30° N</text><text class="s-t" x="248" y="180">30° S</text>
<path class="s-lb" d="M370 90H400"/><text class="s-t" x="410" y="95">Breitenkreis</text>
<path class="s-lc" d="M370 155H400"/><text class="s-t" x="410" y="160">Meridian</text>
</svg>
```

- **Breitenkreise** verlaufen parallel zum Äquator. Gezählt wird vom Äquator (0°) bis zu den Polen (90° Nord oder Süd).
- **Meridiane** (Längenhalbkreise) laufen von Pol zu Pol. Gezählt wird vom **Nullmeridian** durch Greenwich in London bis 180° Ost oder West.

Zuerst nennst du die Breite, dann die Länge. Berlin liegt etwa bei 52° N und 13° O. Zwischen zwei ganzen Breitengraden liegen immer rund 111 km, denn der Erdumfang beträgt etwa 40 000 km und $40\,000 : 360 \approx 111$. Der Abstand der Meridiane wird dagegen zu den Polen hin kleiner.

## Zeitzonen

Die Erde dreht sich in 24 Stunden um 360°, also in einer Stunde um $360° : 24 = 15°$. Weil sie sich nach Osten dreht, geht die Sonne im Osten früher auf. Ortszeiten sind dort weiter. Die Grenzen der Zeitzonen folgen meist den Staatsgrenzen.

## Legende und Höhenlinien

Die **Legende** erklärt Farben und Zeichen. **Höhenlinien** verbinden Punkte gleicher Höhe. Liegen sie eng beieinander, ist es steil. Farben auf physischen Karten zeigen die Höhe: Grün heißt tief gelegen, nicht bewaldet.

## Aufgaben
? Auf einer Karte 1 : 50 000 misst du 7 cm bis zum See. Wie weit ist das?
! 1 cm entspricht 50 000 cm = 500 m. $7 \cdot 500\,\text{m} = 3500\,\text{m} = 3{,}5\,\text{km}$.
? Zwei Städte sind 120 km voneinander entfernt, auf der Karte 6 cm. Welcher Maßstab?
! $120\,\text{km} = 12\,000\,000\,\text{cm}$. Geteilt durch 6 ergibt das 2 000 000, also 1 : 2 000 000.
? Ein Ort liegt auf 10° N, ein anderer genau nördlich davon auf 40° N. Wie groß ist die Entfernung ungefähr?
! Der Unterschied beträgt 30 Breitengrade. $30 \cdot 111\,\text{km} = 3330\,\text{km}$.
? In London (0°) ist es nach Sonnenstand 12 Uhr. Wie spät ist es an einem Ort auf 45° Ost und auf 60° West?
! $45 : 15 = 3$ Stunden später, also 15 Uhr. $60 : 15 = 4$ Stunden früher, also 8 Uhr.

## Karten
- Maßstab 1 : 100 000 :: 1 cm auf der Karte entspricht 1 km in der Natur
- Großer Maßstab :: Kleine Zahl hinter dem Doppelpunkt, viele Einzelheiten
- Breitenkreis :: Parallel zum Äquator, von 0° bis 90° Nord oder Süd
- Meridian :: Halbkreis von Pol zu Pol, von 0° bis 180° Ost oder West
- Abstand zweier Breitengrade :: Rund 111 km
- Zeitunterschied je 15 Längengrade :: Eine Stunde
- Höhenlinien liegen eng :: Das Gelände ist steil

# Klimadiagramme auswerten
id: klimadiagramme
bereich: Methoden
stufe: 6-11
kurz: Temperatur und Niederschlag ablesen, humide und aride Monate erkennen und den Ort einer Klimazone zuordnen.
suche: Klimadiagramm, humid, arid, Walter und Lieth, Niederschlag, Jahresmittel, Amplitude, Wetter und Klima, Trockenzeit
verwandt: geo/klimazonen-vegetation, geo/atmosphaerische-zirkulation

Ein Klimadiagramm fasst dreißig Jahre Wetter auf einer halben Seite zusammen. Mit einem festen Vorgehen kannst du daraus schließen, wo der Ort liegt und was dort wächst.

## Wetter und Klima

**Wetter** ist der Zustand der Atmosphäre an einem Ort zu einem Zeitpunkt. **Klima** ist der durchschnittliche Verlauf über einen langen Zeitraum, üblicherweise 30 Jahre. Ein kalter Tag sagt über das Klima deshalb nichts aus.

## Aufbau

```svg Berlin ist ganzjährig humid, Kairo ganzjährig arid (ältere Mittelwerte)
<svg viewBox="0 0 560 265">
<text class="s-tb" x="35" y="20">Berlin</text><text class="s-tm" x="239" y="20" text-anchor="end">8 °C, 581 mm</text>
<path class="s-thin" opacity=".4" d="M35 171.0H239"/>
<path class="s-thin" opacity=".4" d="M35 137.0H239"/>
<path class="s-thin" opacity=".4" d="M35 103.0H239"/>
<path class="s-thin" opacity=".4" d="M35 69.0H239"/>
<text class="s-tm" x="30" y="209.0" text-anchor="end">0</text><text class="s-tm" x="244" y="209.0">0</text>
<text class="s-tm" x="30" y="175.0" text-anchor="end">10</text><text class="s-tm" x="244" y="175.0">20</text>
<text class="s-tm" x="30" y="141.0" text-anchor="end">20</text><text class="s-tm" x="244" y="141.0">40</text>
<text class="s-tm" x="30" y="107.0" text-anchor="end">30</text><text class="s-tm" x="244" y="107.0">60</text>
<text class="s-tm" x="30" y="73.0" text-anchor="end">40</text><text class="s-tm" x="244" y="73.0">80</text>
<rect class="s-a" x="38" y="121.7" width="11" height="83.3"/>
<rect class="s-a" x="55" y="148.9" width="11" height="56.1"/>
<rect class="s-a" x="72" y="142.1" width="11" height="62.9"/>
<rect class="s-a" x="89" y="133.6" width="11" height="71.4"/>
<rect class="s-a" x="106" y="121.7" width="11" height="83.3"/>
<rect class="s-a" x="123" y="104.7" width="11" height="100.3"/>
<rect class="s-a" x="140" y="69.0" width="11" height="136.0"/>
<rect class="s-a" x="157" y="108.1" width="11" height="96.9"/>
<rect class="s-a" x="174" y="123.4" width="11" height="81.6"/>
<rect class="s-a" x="191" y="131.9" width="11" height="73.1"/>
<rect class="s-a" x="208" y="133.6" width="11" height="71.4"/>
<rect class="s-a" x="225" y="133.6" width="11" height="71.4"/>
<path class="s-line" d="M35 205H239"/>
<path class="s-lb" fill="none" d="M43.5 208.4L60.5 205.0L77.5 194.8L94.5 177.8L111.5 160.8L128.5 150.6L145.5 143.8L162.5 147.2L179.5 157.4L196.5 177.8L213.5 191.4L230.5 201.6"/>
<text class="s-tm" x="43.5" y="224" text-anchor="middle">J</text>
<text class="s-tm" x="60.5" y="224" text-anchor="middle">F</text>
<text class="s-tm" x="77.5" y="224" text-anchor="middle">M</text>
<text class="s-tm" x="94.5" y="224" text-anchor="middle">A</text>
<text class="s-tm" x="111.5" y="224" text-anchor="middle">M</text>
<text class="s-tm" x="128.5" y="224" text-anchor="middle">J</text>
<text class="s-tm" x="145.5" y="224" text-anchor="middle">J</text>
<text class="s-tm" x="162.5" y="224" text-anchor="middle">A</text>
<text class="s-tm" x="179.5" y="224" text-anchor="middle">S</text>
<text class="s-tm" x="196.5" y="224" text-anchor="middle">O</text>
<text class="s-tm" x="213.5" y="224" text-anchor="middle">N</text>
<text class="s-tm" x="230.5" y="224" text-anchor="middle">D</text>
<text class="s-tm" x="30" y="48" text-anchor="end">°C</text><text class="s-tm" x="244" y="48">mm</text>
<text class="s-tb" x="315" y="20">Kairo</text><text class="s-tm" x="519" y="20" text-anchor="end">20 °C, 32 mm</text>
<path class="s-thin" opacity=".4" d="M315 171.0H519"/>
<path class="s-thin" opacity=".4" d="M315 137.0H519"/>
<path class="s-thin" opacity=".4" d="M315 103.0H519"/>
<path class="s-thin" opacity=".4" d="M315 69.0H519"/>
<text class="s-tm" x="310" y="209.0" text-anchor="end">0</text><text class="s-tm" x="524" y="209.0">0</text>
<text class="s-tm" x="310" y="175.0" text-anchor="end">10</text><text class="s-tm" x="524" y="175.0">20</text>
<text class="s-tm" x="310" y="141.0" text-anchor="end">20</text><text class="s-tm" x="524" y="141.0">40</text>
<text class="s-tm" x="310" y="107.0" text-anchor="end">30</text><text class="s-tm" x="524" y="107.0">60</text>
<text class="s-tm" x="310" y="73.0" text-anchor="end">40</text><text class="s-tm" x="524" y="73.0">80</text>
<rect class="s-a" x="318" y="196.5" width="11" height="8.5"/>
<rect class="s-a" x="335" y="196.5" width="11" height="8.5"/>
<rect class="s-a" x="352" y="196.5" width="11" height="8.5"/>
<rect class="s-a" x="369" y="199.9" width="11" height="5.1"/>
<rect class="s-a" x="386" y="199.9" width="11" height="5.1"/>
<rect class="s-a" x="471" y="199.9" width="11" height="5.1"/>
<rect class="s-a" x="488" y="199.9" width="11" height="5.1"/>
<rect class="s-a" x="505" y="196.5" width="11" height="8.5"/>
<path class="s-line" d="M315 205H519"/>
<path class="s-lb" fill="none" d="M323.5 164.2L340.5 160.8L357.5 150.6L374.5 137.0L391.5 123.4L408.5 113.2L425.5 113.2L442.5 113.2L459.5 120.0L476.5 130.2L493.5 143.8L510.5 157.4"/>
<text class="s-tm" x="323.5" y="224" text-anchor="middle">J</text>
<text class="s-tm" x="340.5" y="224" text-anchor="middle">F</text>
<text class="s-tm" x="357.5" y="224" text-anchor="middle">M</text>
<text class="s-tm" x="374.5" y="224" text-anchor="middle">A</text>
<text class="s-tm" x="391.5" y="224" text-anchor="middle">M</text>
<text class="s-tm" x="408.5" y="224" text-anchor="middle">J</text>
<text class="s-tm" x="425.5" y="224" text-anchor="middle">J</text>
<text class="s-tm" x="442.5" y="224" text-anchor="middle">A</text>
<text class="s-tm" x="459.5" y="224" text-anchor="middle">S</text>
<text class="s-tm" x="476.5" y="224" text-anchor="middle">O</text>
<text class="s-tm" x="493.5" y="224" text-anchor="middle">N</text>
<text class="s-tm" x="510.5" y="224" text-anchor="middle">D</text>
<text class="s-tm" x="310" y="48" text-anchor="end">°C</text><text class="s-tm" x="524" y="48">mm</text>
<path class="s-lb" fill="none" d="M150 250H180"/><text class="s-t" x="188" y="255">Temperatur</text><rect class="s-a" x="300" y="242" width="14" height="14"/><text class="s-t" x="322" y="255">Niederschlag</text></svg>
```

- Die **Linie** zeigt die Monatsmitteltemperatur (linke Achse, °C).
- Die **Säulen** zeigen den Monatsniederschlag (rechte Achse, mm). 1 mm entspricht 1 Liter Wasser je Quadratmeter.
- Oben stehen Jahresmitteltemperatur und Jahresniederschlag.

Beide Achsen stehen im Verhältnis **1 : 2**, neben 10 °C stehen also 20 mm. Dadurch lässt sich ablesen:

> Merke: Liegt der Niederschlag über der Temperaturkurve, ist der Monat **humid** (feucht): Es fällt mehr Wasser, als verdunstet. Liegt er darunter, ist der Monat **arid** (trocken).

Rechnerisch gilt die Faustregel: Ein Monat ist arid, wenn $N < 2 \cdot T$.

## In fünf Schritten auswerten

1. **Lage:** Ortsname, Höhe, Koordinaten
2. **Temperatur:** Jahresmittel, wärmster und kältester Monat, **Amplitude** (Unterschied zwischen beiden)
3. **Niederschlag:** Jahressumme, Verteilung, Maximum und Minimum
4. **Humide und aride Monate** zählen
5. **Zuordnen und begründen:** Klimazone, Vegetation, Nutzung

## Typische Muster

| Merkmal | Hinweis auf |
|---|---|
| Amplitude unter 5 °C, immer warm | Tropen |
| Amplitude groß, Winter sehr kalt | Lage im Inneren eines Kontinents |
| Maximum der Temperatur im Januar | Südhalbkugel |
| trockener, heißer Sommer, feuchter Winter | Mittelmeerklima |
| fast kein Niederschlag | Wüste |

> Beispiel: In Mumbai fallen im Mai 11 mm, im Juli 703 mm, bei fast gleichbleibend 24 bis 30 °C. Die geringe Amplitude von 6 °C deutet auf niedere Breiten, die extreme Verteilung auf den Sommermonsun.

> Fehler: Nicht jeder trockene Eindruck stimmt. Hohe Säulen werden oberhalb von 100 mm häufig gestaucht gezeichnet. Achte auf die Beschriftung der Achse.

## Aufgaben
? Was zeigen die rote Linie und die blauen Säulen?
! Die Linie zeigt die Monatsmittel der Temperatur, die Säulen den Niederschlag je Monat.
? Welches Verhältnis haben die Achsen im Diagramm nach Walter und Lieth?
! 10 °C entsprechen 20 mm Niederschlag, also 1 zu 2.
? Ein Ort hat 27 °C im Juli, 9 °C im Januar, kaum Regen im Sommer und viel im Winter. Welches Klima ist das?
! Mittelmeerklima auf der Nordhalbkugel, die Winterregen-Subtropen.
? Warum reicht ein Klimadiagramm nicht aus, um das Wetter am nächsten Sonntag vorherzusagen?
! Es zeigt Mittelwerte aus mindestens 30 Jahren. Ein einzelner Tag kann stark davon abweichen.
? Ein Monat hat 22 °C und 38 mm. Humid oder arid?
! $2 \cdot 22 = 44$ und $38 < 44$. Der Monat ist arid.
? Manaus hat Monatswerte zwischen 26 und 28 °C und 2043 mm Jahresniederschlag, der trockenste Monat ist der August mit 38 mm bei 27 °C. Werte aus.
! Die Amplitude beträgt nur 2 °C, der Ort liegt also in den immerwarmen Tropen. Die Niederschläge sind sehr hoch. Arid ist nur, wer unter $2T$ liegt: Im August ist $2 \cdot 27 = 54 > 38$, dieser Monat ist arid. Insgesamt passt das zum tropischen Regenwald mit kurzer Trockenphase.
? Berechne die Temperaturamplitude von Berlin aus dem Diagramm (kältester Monat −1 °C, wärmster 18 °C).
! $18 - (-1) = 19$ °C. Das spricht für ein Klima mit deutlichen Jahreszeiten in den mittleren Breiten.
? Ein Diagramm zeigt 23 °C im Januar, 11 °C im Juli und die meisten Niederschläge im Juni. Wo könnte der Ort liegen?
! Der Januar ist am wärmsten, also Südhalbkugel. Dort ist der Juni Winter. Milde, feuchte Winter und trockene Sommer sprechen für ein Klima wie am Mittelmeer, zum Beispiel in der Gegend von Kapstadt oder in Mittelchile.

## Karten
- Klima :: Durchschnittlicher Zustand der Atmosphäre über etwa 30 Jahre
- Humid :: Niederschlag größer als Verdunstung, Säule über der Temperaturkurve
- Arid :: Niederschlag kleiner als Verdunstung, Faustregel $N < 2T$
- Achsenverhältnis im Klimadiagramm :: 10 °C entsprechen 20 mm
- Amplitude :: Unterschied zwischen wärmstem und kältestem Monat
- Temperaturmaximum im Januar :: Der Ort liegt auf der Südhalbkugel
- 1 mm Niederschlag :: 1 Liter Wasser je Quadratmeter

# Deutschland im Überblick
id: deutschland-ueberblick
bereich: Deutschland und Europa
stufe: 5-7
kurz: Bundesländer mit Hauptstädten, Großlandschaften vom Meer bis zu den Alpen, Flüsse und Nachbarländer.
suche: Bundesländer, Landeshauptstädte, Nachbarländer Deutschland, Großlandschaften, Norddeutsches Tiefland, Mittelgebirge, Alpenvorland, Alpen, Rhein, Elbe, Donau, Topografie
verwandt: geo/karte-massstab-gradnetz, geo/europa-ueberblick, politik/foederalismus-kommune

Von der Nordsee bis zur Zugspitze steigt Deutschland wie eine Treppe an. Wer die vier Stufen kennt, kann sich Flüsse, Städte und Gebirge viel leichter merken.

## Die vier Großlandschaften

```svg Deutschland von Norden nach Süden, stark überhöht und vereinfacht
<svg viewBox="0 0 560 230">
<path class="s-a" d="M10 178L50 178L50 190L10 190Z"/>
<path class="s-b" d="M50 178L200 168L200 190L50 190Z"/>
<path class="s-d" d="M200 168Q220 130 240 142Q260 104 285 138Q305 112 330 136Q350 118 365 150L365 190L200 190Z"/>
<path class="s-b" d="M365 150L455 134L455 190L365 190Z"/>
<path class="s-c" d="M455 134L478 78L492 98L514 30L532 72L550 60L550 190L455 190Z"/>
<text class="s-tm" x="30" y="168" text-anchor="middle">Meer</text>
<text class="s-t" x="125" y="150" text-anchor="middle">Tiefland</text>
<text class="s-t" x="283" y="92" text-anchor="middle">Mittelgebirge</text>
<text class="s-t" x="408" y="120" text-anchor="middle">Alpenvorland</text>
<text class="s-t" x="470" y="26" text-anchor="middle">Alpen</text>
<text class="s-tb" x="14" y="216">Norden</text><text class="s-tb" x="546" y="216" text-anchor="end">Süden</text>
</svg>
```

1. **Norddeutsches Tiefland:** flach, meist unter 100 m, mit Nord- und Ostseeküste. Eiszeitgletscher formten es.
2. **Mittelgebirge:** bewaldet, bis knapp 1.500 m, etwa Harz, Eifel, Schwarzwald, Erzgebirge, Bayerischer Wald.
3. **Alpenvorland:** hügelig mit vielen Seen, zwischen Donau und Alpen.
4. **Alpen:** Hochgebirge mit der **Zugspitze**, 2.962 m, dem höchsten Berg Deutschlands.

## Die 16 Bundesländer

| Land | Hauptstadt | Land | Hauptstadt |
|---|---|---|---|
| Baden-Württemberg | Stuttgart | Niedersachsen | Hannover |
| Bayern | München | Nordrhein-Westfalen | Düsseldorf |
| Berlin | Stadtstaat | Rheinland-Pfalz | Mainz |
| Brandenburg | Potsdam | Saarland | Saarbrücken |
| Bremen | Stadtstaat | Sachsen | Dresden |
| Hamburg | Stadtstaat | Sachsen-Anhalt | Magdeburg |
| Hessen | Wiesbaden | Schleswig-Holstein | Kiel |
| Mecklenburg-Vorpommern | Schwerin | Thüringen | Erfurt |

> Fehler: Die größte Stadt ist nicht immer die Hauptstadt. Hessen: Wiesbaden, nicht Frankfurt. Nordrhein-Westfalen: Düsseldorf, nicht Köln.

Größtes Land nach Fläche ist Bayern, die meisten Menschen leben in Nordrhein-Westfalen. Insgesamt hat Deutschland rund 83 Millionen Einwohner (September 2026: 83,2 Millionen).

## Flüsse

- In die **Nordsee:** Rhein, Ems, Weser, Elbe
- In die **Ostsee:** Oder
- Ins **Schwarze Meer:** Donau, als einziger großer Fluss nach Osten

Der Rhein ist die wichtigste Wasserstraße. Nebenflüsse sind unter anderem Main, Neckar und Mosel.

## Neun Nachbarn

Im Uhrzeigersinn: Dänemark, Polen, Tschechien, Österreich, Schweiz, Frankreich, Luxemburg, Belgien, Niederlande.

> Tipp: Lerne Topografie mit einer leeren Karte. Trag ein, was du weißt, vergleiche, und wiederhole nach zwei Tagen nur die Lücken.

## Aufgaben
? Du fährst von Hamburg nach München. Welche Großlandschaften durchquerst du?
! Norddeutsches Tiefland, Mittelgebirge und Alpenvorland. München liegt im Alpenvorland, die Alpen beginnen erst weiter südlich.
? Nenne die Hauptstädte von Hessen, Brandenburg, Thüringen und Schleswig-Holstein.
! Wiesbaden, Potsdam, Erfurt, Kiel.
? Warum fließen die meisten deutschen Flüsse nach Norden, die Donau aber nicht?
! Wasser fließt bergab. Das Land fällt von den Mittelgebirgen nach Norden zum Meer ab. Die Donau entspringt im Schwarzwald südlich der Wasserscheide und fließt im Alpenvorland nach Osten.
? Welche drei Bundesländer sind Stadtstaaten?
! Berlin, Hamburg und Bremen. Zu Bremen gehört auch Bremerhaven.

## Karten
- Vier Großlandschaften von Nord nach Süd :: Norddeutsches Tiefland, Mittelgebirge, Alpenvorland, Alpen
- Höchster Berg Deutschlands :: Zugspitze, 2.962 m
- Wohin fließt die Donau? :: Ins Schwarze Meer
- Hauptstadt von Mecklenburg-Vorpommern :: Schwerin
- Hauptstadt von Rheinland-Pfalz :: Mainz
- Zahl der Bundesländer :: 16, davon drei Stadtstaaten
- Zahl der Nachbarländer :: Neun
- Bundesland mit den meisten Einwohnern :: Nordrhein-Westfalen

# Europa im Überblick
id: europa-ueberblick
bereich: Deutschland und Europa
stufe: 5-8
kurz: Grenzen, Teilräume, Länder und Hauptstädte, Gebirge und Klima unseres Kontinents.
suche: Europa Länder Hauptstädte, Kontinent, Ural, Nordeuropa, Südeuropa, Osteuropa, Gebirge Europa, Seeklima, Landklima, Mittelmeer, Golfstrom
verwandt: geo/deutschland-ueberblick, geo/klimadiagramme, politik/eu-institutionen

Europa ist der zweitkleinste Kontinent, hat aber mehr als 40 Staaten. Eine klare Grenze im Osten hat es nicht: Es hängt mit Asien zusammen.

## Wo Europa aufhört

Im Norden, Westen und Süden begrenzen Meere den Kontinent: Nordpolarmeer, Atlantik, Mittelmeer. Im Osten hat man sich auf eine Linie geeinigt: **Uralgebirge, Uralfluss, Kaspisches Meer**, dann eine umstrittene Grenze am Kaukasus, Schwarzes Meer und der **Bosporus** in Istanbul. Russland und die Türkei liegen deshalb auf zwei Kontinenten.

> Merke: Europa und die **Europäische Union** sind nicht dasselbe. Die EU ist ein Zusammenschluss von 27 Staaten. Norwegen, die Schweiz und das Vereinigte Königreich liegen in Europa, gehören aber nicht zur EU.

## Teilräume

| Teilraum | Länder und Hauptstädte (Auswahl) |
|---|---|
| Nordeuropa | Norwegen (Oslo), Schweden (Stockholm), Finnland (Helsinki), Dänemark (Kopenhagen), Island (Reykjavik) |
| Westeuropa | Frankreich (Paris), Belgien (Brüssel), Niederlande (Amsterdam), Vereinigtes Königreich (London), Irland (Dublin) |
| Mitteleuropa | Deutschland (Berlin), Polen (Warschau), Tschechien (Prag), Österreich (Wien), Schweiz (Bern), Ungarn (Budapest) |
| Südeuropa | Spanien (Madrid), Portugal (Lissabon), Italien (Rom), Griechenland (Athen) |
| Südosteuropa | Kroatien (Zagreb), Serbien (Belgrad), Rumänien (Bukarest), Bulgarien (Sofia) |
| Osteuropa | Ukraine (Kyjiw), Belarus (Minsk), Russland (Moskau) |

Die Einteilung ist nicht überall gleich. Halte dich an die in deinem Atlas.

## Gebirge und Gewässer

- **Alpen** mit dem Mont Blanc, rund 4.800 m
- **Pyrenäen** zwischen Spanien und Frankreich
- **Karpaten** im Osten, **Apennin** in Italien, **Skanden** in Skandinavien
- Längster Fluss: **Wolga** in Russland, danach die **Donau**, die durch zehn Länder fließt

## Klima

| | Seeklima (Dublin) | Landklima (Moskau) | Mittelmeerklima (Athen) |
|---|---|---|---|
| Sommer | kühl | warm | heiß und trocken |
| Winter | mild | sehr kalt | mild und regnerisch |
| Grund | Meer gleicht Temperaturen aus | weit weg vom Meer | im Sommer unter trockenem Hochdruck |

Der **Nordatlantikstrom**, die Fortsetzung des Golfstroms, bringt warmes Wasser vor die Küsten Nordwesteuropas. Häfen in Nordnorwegen bleiben darum im Winter eisfrei.

> Tipp: Wenn du Hauptstädte lernst, verbinde sie mit einem Bild: Budapest liegt an der Donau und besteht aus *Buda* und *Pest*, Brüssel steht für die EU.

## Aufgaben
? Nenne zwei Länder, die in Europa liegen, aber nicht zur EU gehören.
! Zum Beispiel Norwegen und die Schweiz. Auch richtig: Vereinigtes Königreich, Island, Serbien, Ukraine.
? Ordne die Hauptstädte zu: Lissabon, Oslo, Prag, Athen, Bukarest.
! Portugal, Norwegen, Tschechien, Griechenland, Rumänien.
? In Dublin liegen im Januar meist einige Grad über null, in Moskau deutlich darunter, obwohl beide ähnlich weit nördlich liegen. Warum?
! Dublin hat Seeklima. Das Meer speichert Wärme und gibt sie im Winter ab. Moskau liegt weit im Landesinneren, dort kühlt der Boden stark aus.
? Auf welchen Kontinenten liegt Istanbul?
! Auf zweien. Der Bosporus teilt die Stadt in einen europäischen und einen asiatischen Teil.

## Karten
- Grenze zwischen Europa und Asien :: Ural, Uralfluss, Kaspisches Meer, Kaukasus, Schwarzes Meer, Bosporus
- Zahl der EU-Staaten :: 27
- Hauptstadt von Portugal :: Lissabon
- Hauptstadt der Schweiz :: Bern (Bundesstadt)
- Seeklima :: Milde Winter und kühle Sommer durch den Einfluss des Meeres
- Längster Fluss Europas :: Wolga
- Gebirge zwischen Spanien und Frankreich :: Pyrenäen

# Küste, Gezeiten und Wattenmeer
id: kueste-gezeiten
bereich: Deutschland und Europa
stufe: 5-8
kurz: Wie Ebbe und Flut entstehen, was das Watt besonders macht und wie sich Menschen vor Sturmfluten schützen.
suche: Ebbe, Flut, Tide, Tidenhub, Watt, Nordsee, Ostsee, Deich, Sturmflut, Hallig, Priel, Küstenschutz, Springflut, Hafen
verwandt: geo/deutschland-ueberblick, geo/klimawandel, physik/kreisbewegung-gravitation, bio/oekosystem

An der Nordsee verschwindet das Meer zweimal am Tag und kommt zweimal zurück. Zurück bleibt ein grauer Boden voller Leben: das Watt.

## Ebbe und Flut

| Begriff | Bedeutung |
|---|---|
| Flut | das Wasser steigt |
| Ebbe | das Wasser sinkt |
| Hochwasser | höchster Stand |
| Niedrigwasser | tiefster Stand |
| Tidenhub | Höhenunterschied zwischen beiden, an der deutschen Nordsee meist 2 bis 4 m |

Von einem Hochwasser zum nächsten dauert es etwa **12 Stunden und 25 Minuten**. Deshalb verschieben sich die Zeiten jeden Tag um rund 50 Minuten.

> Fehler: *Bei Flut ist das Wasser hoch* ist ungenau. Flut heißt, dass es *steigt*. Der hohe Stand heißt Hochwasser.

## Woher kommen die Gezeiten?

Der **Mond** zieht das Wasser der Erde an, auf der ihm zugewandten Seite stärker als auf der abgewandten. So entstehen zwei Flutberge, einer zum Mond hin und einer gegenüber. Die Erde dreht sich darunter hindurch. Stehen Sonne, Mond und Erde in einer Linie (Voll- und Neumond), wirkt auch die Sonne mit: Es gibt eine höhere **Springtide**. Bei Halbmond ist der Unterschied kleiner, das ist die **Nipptide**.

In der Ostsee merkt man kaum etwas davon. Sie ist nur durch schmale Meerengen mit der Nordsee verbunden.

## Das Wattenmeer

Das Watt ist der Meeresboden, der bei Niedrigwasser frei liegt. Es ist Nationalpark und seit 2009 **UNESCO-Welterbe**. Im Schlick leben Wattwürmer, Muscheln, Krebse und winzige Algen. Millionen Zugvögel tanken hier auf ihrer Reise auf, Seehunde ruhen auf den Sandbänken.

> Tipp: Geh nie allein ins Watt. **Priele**, die Wasserrinnen im Watt, laufen zuerst voll und schneiden den Rückweg ab. Nebel kommt schnell.

## Leben mit dem Meer

Drückt starker Sturm das Wasser zusätzlich an die Küste, entsteht eine **Sturmflut**. 1962 brachen in Hamburg die Deiche, mehr als 300 Menschen starben in der Stadt.

```svg Ein Deich im Querschnitt. Die Seeseite ist flach, damit Wellen auslaufen.
<svg viewBox="0 0 560 200">
<path class="s-a" d="M10 120L190 120L110 160L10 160Z"/>
<path class="s-b" d="M110 160L330 50L370 50L450 160Z"/>
<path class="s-line" d="M10 160L550 160"/>
<rect class="s-d" x="478" y="124" width="44" height="36"/><path class="s-c" d="M470 124L500 98L530 124Z"/>
<text class="s-t" x="60" y="110" text-anchor="middle">Meer</text>
<text class="s-t" x="350" y="38" text-anchor="middle">Deichkrone</text>
<text class="s-t" x="170" y="76" text-anchor="middle">flache Seeseite</text>
<text class="s-t" x="474" y="78" text-anchor="middle">steile Landseite</text>
<text class="s-tm" x="300" y="130" text-anchor="middle">Sandkern mit Kleischicht und Gras</text>
</svg>
```

Zum Küstenschutz gehören Deiche, Sperrwerke, Dünenpflege und Sandvorspülungen. Weil der Meeresspiegel durch den [[geo/klimawandel|Klimawandel]] steigt, werden Deiche erhöht. **Halligen** sind kleine Inseln ohne hohe Deiche. Dort stehen die Häuser auf künstlichen Hügeln, den **Warften**.

## Aufgaben
? Heute ist um 10:00 Uhr Hochwasser. Wann ungefähr ist das nächste Niedrigwasser und wann das nächste Hochwasser?
! Niedrigwasser nach gut 6 Stunden, also gegen 16:15 Uhr. Hochwasser nach 12 Stunden 25 Minuten, also gegen 22:25 Uhr.
? Warum gibt es am Ostseestrand fast keine Ebbe?
! Die Ostsee ist ein Binnenmeer und nur durch schmale Meerengen mit der Nordsee verbunden. Die Flutwelle kommt kaum hinein, und für eigene große Gezeiten ist sie zu klein.
? Warum ist ein Deich zur Seeseite flacher als zur Landseite?
! Auf der langen, flachen Seite laufen die Wellen aus und verlieren Kraft. Eine steile Wand würde stärker getroffen und schneller beschädigt.
? Nenne zwei Gründe, warum das Watt streng geschützt ist.
! Es ist Rast- und Futterplatz für Millionen Zugvögel, und viele Tiere wie Seehunde ziehen dort ihre Jungen auf. Störungen und Verschmutzung würden sie treffen.

## Karten
- Flut :: Ansteigen des Wassers
- Tidenhub :: Höhenunterschied zwischen Hoch- und Niedrigwasser
- Hauptursache der Gezeiten :: Anziehungskraft des Mondes
- Springtide :: Besonders hohe Flut bei Voll- und Neumond
- Priel :: Wasserrinne im Watt
- Warft :: Künstlicher Hügel, auf dem Häuser stehen
- Abstand zweier Hochwasser :: Etwa 12 Stunden 25 Minuten

# Alpen und Höhenstufen
id: alpen
bereich: Deutschland und Europa
stufe: 5-9
kurz: Wie die Alpen entstanden, warum es oben kälter ist und was Tourismus und Klimawandel verändern.
suche: Alpen, Hochgebirge, Höhenstufen, Baumgrenze, Schneegrenze, Gletscher, Lawine, Alm, Transitverkehr, Zugspitze, Mont Blanc, Massentourismus, Föhn, Trogtal, Moräne
verwandt: geo/plattentektonik, geo/tourismus, geo/klimawandel, geo/klimazonen-vegetation

Oben auf der Zugspitze liegen Steine mit versteinerten Meerestieren. Der höchste Punkt Deutschlands war einmal Meeresboden.

## Entstehung

Die Afrikanische Platte schiebt sich gegen die Eurasische. Ablagerungen eines alten Meeres wurden zusammengedrückt, **gefaltet** und angehoben. Alpen sind ein junges **Faltengebirge**. Sie heben sich noch heute um ein bis zwei Millimeter im Jahr, zugleich trägt Erosion sie ab.

**Acht Staaten** haben Anteil: Frankreich, Monaco, Italien, Schweiz, Liechtenstein, Österreich, Deutschland, Slowenien. Höchster Berg ist der **Mont Blanc** (2026 gemessen: 4 807 m, seine Eiskappe ändert die Höhe immer wieder), in Deutschland die **Zugspitze** (2 962 m).

## Höhenstufen

> Merke: Pro 100 m Höhe wird es im Mittel um etwa **0,6 °C** kälter.

| Höhe (Nordalpen, etwa) | Stufe | Was wächst dort? |
|---|---|---|
| bis 800 m | Hügelstufe | Laubwald, Obst, Äcker |
| bis 1 400 m | Bergwald | Buche, Tanne, Fichte |
| bis 1 800 m | Nadelwald | Fichte, Lärche, bis zur **Baumgrenze** |
| bis 2 500 m | Mattenstufe | Gräser, Kräuter, Almen |
| darüber | Fels- und Schneestufe | Flechten, Eis |

In den Südalpen liegen die Grenzen höher, denn dort ist es wärmer.

## Vom Eis geformt

In den Kaltzeiten schürften Gletscher breite **Trogtäler** in U-Form und hinterließen Schuttwälle, die **Moränen**. Flüsse dagegen graben V-förmige Täler.

## Nutzen und Risiken

| Nutzung | Vorteil | Problem |
|---|---|---|
| Tourismus | Arbeit, Einkommen | Pisten, Verkehr, Wasser für Schneekanonen |
| Transit (Brenner, Gotthard) | schneller Handel | Lärm und Abgase in engen Tälern |
| Wasserkraft | erneuerbarer Strom | veränderte Flüsse |
| Almwirtschaft | pflegt die Landschaft | harte Arbeit, wenig Ertrag |

**Bergwald** schützt Dörfer vor Lawinen, Steinschlag und Muren.

## Klimawandel

Die Alpen erwärmen sich etwa doppelt so stark wie der Durchschnitt der Erde. Gletscher schmelzen, auftauender **Permafrost** lockert Fels, tiefe Skigebiete verlieren Schnee. Flüssen fehlt im Sommer langfristig Schmelzwasser.

## Aufgaben
? Welcher ist der höchste Berg der Alpen?
! Mont Blanc, rund 4 807 m
? Im Tal (800 m) sind es 20 °C. Wie warm ist es etwa auf 2 300 m?
! 1 500 m höher: $15 \cdot 0{,}6 = 9$ Grad kälter, also etwa 11 °C.
? Woran erkennst du ein Gletschertal?
! An der breiten U-Form mit steilen Wänden (Trogtal).
? Erkläre die Meeresfossilien auf der Zugspitze.
! Der Kalk entstand am Meeresboden. Als die Platten zusammenstießen, wurden die Schichten gefaltet und angehoben.
? Warum ist die Rodung eines Bergwalds für eine Piste riskant?
! Wurzeln halten Boden, Bäume bremsen Schnee und Steine. Ohne sie steigt die Gefahr von Lawinen, Muren und Hochwasser.
? Ein Dorf auf 1 000 m will neue Schneekanonen kaufen. Berate den Gemeinderat.
! Kurzfristig sichern sie Gäste. Sie brauchen aber viel Wasser und Strom und funktionieren nur bei Kälte. In dieser Höhe wird Schnee immer unsicherer. Sinnvoll ist, Angebote ohne Schnee auszubauen, etwa Wandern, Rad und Kultur.

## Karten
- Faltengebirge :: Entsteht, wenn Platten zusammenstoßen und Schichten gefaltet werden
- Temperaturabnahme mit der Höhe :: Etwa 0,6 °C pro 100 m
- Baumgrenze :: Höhe, oberhalb der keine Bäume mehr wachsen
- Trogtal :: U-förmiges, vom Gletscher geformtes Tal
- Moräne :: Schutt, den ein Gletscher abgelagert hat
- Alpenstaaten :: Frankreich, Monaco, Italien, Schweiz, Liechtenstein, Österreich, Deutschland, Slowenien

# Stadt und Land in Deutschland
id: stadt-land
bereich: Deutschland und Europa
stufe: 5-9
kurz: Wie sich Leben, Wege und Angebote unterscheiden, was Pendler und Speckgürtel sind und wie Dörfer lebendig bleiben.
suche: Geografie, Erdkunde, Stadt und Land, ländlicher Raum, Verdichtungsraum, Umland, Speckgürtel, Pendler, Suburbanisierung, Landflucht, Infrastruktur, Raumordnung, Dorf
verwandt: geo/stadtentwicklung, geo/deutschland-ueberblick, geo/landwirtschaft, geo/bevoelkerung

Der Bus kommt alle fünf Minuten oder dreimal am Tag. Wo du wohnst, bestimmt deinen Alltag stärker, als man denkt.

## Drei Räume

| | Verdichtungsraum | Umland | Ländlicher Raum |
|---|---|---|---|
| Bebauung | dicht, hoch | Einfamilienhäuser | Dörfer, viel Fläche |
| Arbeit | viele Büros, Dienstleistung | Gewerbegebiete | Landwirtschaft, Handwerk, oft auch starke Mittelständler |
| Verkehr | Bus und Bahn dicht | Auto und S-Bahn | meist Auto |
| Wohnen | teuer | teuer, mit Garten | günstiger |

> Fehler: „Auf dem Land leben alle von der Landwirtschaft.“ Nur wenige Menschen arbeiten noch dort. Viele Weltmarktführer sitzen in kleinen Orten.

## Stadt und Umland hängen zusammen

Die Stadt bietet Arbeit, Kliniken, Theater und Hochschulen. Das Umland bietet Wohnraum, Erholung, Lebensmittel und Trinkwasser. Dazwischen fahren jeden Tag Millionen **Pendler**.

**Suburbanisierung** heißt: Menschen und Betriebe ziehen ins Umland. So entsteht der **Speckgürtel**. Nachteile sind mehr Verkehr und versiegelte Böden.

## Zentrale Orte

- **Grundzentrum:** Supermarkt, Hausarzt, Grundschule
- **Mittelzentrum:** Krankenhaus, Gymnasium, Kino
- **Oberzentrum:** Universität, Spezialklinik, Oper

Der Staat plant damit, wo welche Angebote sein sollen. Laut Raumordnungsgesetz sollen im ganzen Land **gleichwertige Lebensverhältnisse** herrschen. Gleichwertig heißt nicht gleich.

## Wenn Dörfer schrumpfen

Junge ziehen weg, die Schule schließt, der Laden gibt auf, noch mehr gehen: eine **Abwärtsspirale**. Gegenmittel:

- schnelles Internet und Arbeiten von zu Hause
- Rufbusse, Mitfahrbänke
- Dorfläden, die den Bewohnern gemeinsam gehören
- Ärztehäuser für mehrere Orte

## Aufgaben
? Nenne zwei Dinge, die die Stadt dem Umland bietet, und zwei umgekehrt.
! Stadt: Arbeitsplätze, Krankenhäuser. Umland: Wohnraum, Erholung, Lebensmittel.
? Welche Stufe? a) Universität b) Grundschule c) Gymnasium
! a) Oberzentrum b) Grundzentrum c) Mittelzentrum
? Was ist ein Speckgürtel?
! Das wohlhabende, dicht besiedelte Umland einer großen Stadt.
? Zeichne die Abwärtsspirale eines Dorfes in vier Schritten.
! Junge ziehen weg, weniger Kinder und Kunden, Schule und Laden schließen, der Ort wird unattraktiver, noch mehr ziehen weg.
? Familie Demir zieht ins Umland. Nenne je zwei Vor- und Nachteile.
! Vorteile: Garten, ruhiger, oft mehr Platz. Nachteile: langer Weg zur Arbeit, Kosten für Autos, weniger Angebote in der Nähe.
? Ein Dorf mit 300 Einwohnern will eine Buslinie im Halbstundentakt. Beurteile und schlage etwas Besseres vor.
! Der Bus wäre meist leer, teuer und schlecht für die Umwelt. Ein Rufbus oder ein Anschluss an eine Hauptlinie mit Radweg passt besser.

## Karten
- Verdichtungsraum :: Dicht besiedeltes Gebiet mit vielen Arbeitsplätzen
- Pendler :: Fahren regelmäßig zwischen Wohnort und Arbeitsort
- Suburbanisierung :: Umzug von Menschen und Betrieben ins Umland
- Oberzentrum :: Stadt mit Angeboten für die ganze Region, etwa Universität
- Gleichwertige Lebensverhältnisse :: Ziel der Raumordnung in Deutschland
- Daseinsvorsorge :: Grundversorgung mit Wasser, Schule, Gesundheit, Verkehr

# Tag, Nacht und Jahreszeiten
id: jahreszeiten
bereich: Physische Geografie
stufe: 5-7
kurz: Warum es Tag und Nacht wird, wie die schräge Erdachse die Jahreszeiten macht und wie Zeitzonen funktionieren.
suche: Erdrotation, Erdrevolution, Erdachse, Jahreszeiten, Sommersonnenwende, Tagundnachtgleiche, Polartag, Polarnacht, Zeitzonen, Schaltjahr, Wendekreis
verwandt: geo/karte-massstab-gradnetz, geo/klimazonen-vegetation, physik/licht-schatten-spiegel

Wenn du im Dezember frierst, ist in Australien Badewetter. Der Grund ist eine Achse, die schief steht.

## Zwei Bewegungen

| | Rotation | Revolution |
|---|---|---|
| Was? | Die Erde dreht sich um sich selbst | Die Erde läuft um die Sonne |
| Dauer | etwa 24 Stunden | etwa 365 Tage und 6 Stunden |
| Folge | Tag und Nacht | zusammen mit der schiefen Achse: Jahreszeiten |

Die Erde dreht sich von **West nach Ost**. Deshalb geht die Sonne für uns im Osten auf. Die sechs Stunden, die jedes Jahr übrig bleiben, ergeben nach vier Jahren einen Tag: den 29. Februar im **Schaltjahr**.

## Warum es Jahreszeiten gibt

Die Erdachse ist um etwa **23,5°** geneigt und zeigt das ganze Jahr in dieselbe Richtung. Im Juni ist die Nordhalbkugel der Sonne zugeneigt. Die Strahlen treffen dort steiler auf, und der Tag ist länger: Sommer. Im Dezember ist sie abgeneigt: Winter.

> Fehler: *Im Sommer ist die Erde näher an der Sonne.* Das stimmt nicht. Am nächsten ist sie ihr Anfang Januar, mitten in unserem Winter.

Steile Strahlen verteilen ihre Energie auf eine kleine Fläche, flache auf eine große. Probier es mit einer Taschenlampe auf dem Tisch aus.

## Vier besondere Tage

| Datum (ungefähr) | Auf der Nordhalbkugel | Sonne senkrecht über |
|---|---|---|
| 20. März | Frühlingsanfang, Tag und Nacht etwa gleich lang | Äquator |
| 21. Juni | längster Tag, Sommeranfang | nördlicher Wendekreis |
| 23. September | Herbstanfang, Tag und Nacht etwa gleich lang | Äquator |
| 21. Dezember | kürzester Tag, Winteranfang | südlicher Wendekreis |

Auf der Südhalbkugel ist es genau umgekehrt. Nördlich des **Polarkreises** gibt es Tage, an denen die Sonne nicht untergeht (**Polartag**) oder nicht aufgeht (**Polarnacht**).

## Zeitzonen

In 24 Stunden dreht sich die Erde um 360°, also um **15° pro Stunde**. Darum gibt es grob 24 Zeitzonen. Nach Osten ist es später, nach Westen früher. In Deutschland gilt die Mitteleuropäische Zeit, eine Stunde vor der Weltzeit UTC, im Sommer zwei.

> Merke: Reist du nach Osten, stellst du die Uhr vor. Reist du nach Westen, stellst du sie zurück.

## Aufgaben
? Welche Bewegung ist schuld an Tag und Nacht, welche dauert ein Jahr?
! Tag und Nacht: die Rotation. Ein Jahr dauert die Revolution um die Sonne.
? In Berlin ist es im Winter 12 Uhr. New York ist sechs Stunden zurück. Wie spät ist es dort?
! 6 Uhr morgens. New York liegt im Westen, dort ist es früher.
? Was wäre, wenn die Erdachse genau senkrecht stünde?
! Es gäbe praktisch keine Jahreszeiten. Überall wären Tag und Nacht das ganze Jahr etwa gleich lang.
? Welche Jahreszeit ist im Juli in Südafrika? Begründe.
! Winter. Die Südhalbkugel ist dann von der Sonne abgeneigt, die Strahlen treffen flacher auf und die Tage sind kürzer.

## Karten
- Rotation der Erde :: Drehung um die eigene Achse in etwa 24 Stunden, macht Tag und Nacht
- Revolution der Erde :: Umlauf um die Sonne in etwa 365 Tagen
- Neigung der Erdachse :: Etwa 23,5°
- Ursache der Jahreszeiten :: Die geneigte Erdachse beim Umlauf um die Sonne
- Polarnacht :: Die Sonne geht mindestens 24 Stunden nicht auf
- Drehung der Erde pro Stunde :: 15°

# Wetter und Wasserkreislauf
id: wetter-wasserkreislauf
bereich: Physische Geografie
stufe: 5-8
kurz: Wetter, Witterung und Klima unterscheiden, den Weg des Wassers beschreiben und Regen erklären.
suche: Wetter, Klima, Witterung, Wasserkreislauf, Verdunstung, Kondensation, Niederschlag, Steigungsregen, Luftdruck, Hochdruckgebiet, Tiefdruckgebiet, Warmfront, Kaltfront, Wolken
verwandt: geo/klimadiagramme, geo/atmosphaerische-zirkulation, chemie/aggregatzustaende

Das Wasser in deinem Glas war vielleicht schon einmal eine Wolke über dem Atlantik. Auf der Erde geht kaum Wasser verloren, es ist nur ständig unterwegs.

## Drei Wörter, die oft verwechselt werden

| Begriff | Zeitraum | Beispiel |
|---|---|---|
| Wetter | jetzt, Stunden bis Tage | heute Nachmittag Gewitter |
| Witterung | mehrere Tage bis Wochen | ein kühler, nasser April |
| Klima | Durchschnitt über mindestens 30 Jahre | milde Winter am Rhein |

> Fehler: *Es schneit, also gibt es keinen Klimawandel.* Ein kalter Tag ist Wetter. Klima erkennt man erst an langen Messreihen.

## Der Wasserkreislauf

1. **Verdunstung:** Die Sonne erwärmt Meere, Seen und Böden. Wasser steigt als unsichtbarer Dampf auf. Auch Pflanzen geben Wasser ab.
2. **Kondensation:** Oben ist es kälter. Der Dampf wird zu winzigen Tröpfchen, es entstehen **Wolken**.
3. **Niederschlag:** Werden die Tropfen zu schwer, fallen sie als Regen, Schnee oder Hagel.
4. **Abfluss und Versickerung:** Das Wasser fließt über Bäche und Flüsse ins Meer oder wird zu Grundwasser.

> Merke: Warme Luft kann mehr Wasserdampf aufnehmen als kalte. Kühlt sie ab, muss ein Teil kondensieren.

## Warum es regnet

- **Steigungsregen:** Luft wird an einem Gebirge nach oben gedrückt, kühlt ab und regnet sich aus. Hinter dem Berg bleibt es trockener. Diese Seite heißt **Lee**, die dem Wind zugewandte **Luv**.
- **Frontregen:** Warme Luft gleitet auf kalte auf, oder kalte schiebt sich unter warme.
- **Konvektionsregen:** Die Sonne heizt den Boden auf, warme Luft steigt schnell hoch. Oft gibt es dann Gewitter.

## Hoch und Tief

| | Hochdruckgebiet (H) | Tiefdruckgebiet (T) |
|---|---|---|
| Luft | sinkt ab | steigt auf |
| Wolken | lösen sich auf | bilden sich |
| Wetter bei uns | oft sonnig, im Winter auch Nebel | oft Wolken, Regen, Wind |

Wind weht vom Hoch zum Tief, wird aber durch die Erddrehung abgelenkt. Gemessen wird der Luftdruck mit dem **Barometer** in Hektopascal (hPa).

> Tipp: Führe eine Woche lang ein Wettertagebuch: jeden Tag zur selben Zeit Temperatur, Bewölkung, Wind und Niederschlag. Vergleiche mit der Vorhersage.

## Aufgaben
? Wetter oder Klima? a) Morgen gibt es Sturm. b) In der Sahara fällt sehr wenig Regen. c) Gestern waren es 31 °C.
! a) Wetter, b) Klima, c) Wetter.
? Beschreibe den Weg eines Wassertropfens vom Meer in einen Fluss.
! Er verdunstet, steigt als Dampf auf, kondensiert zu einer Wolke, wird vom Wind über Land getragen, fällt als Regen und fließt in einen Bach und dann in den Fluss.
? Im Schwarzwald regnet es auf der Westseite mehr als auf der Ostseite. Warum?
! Der Wind kommt meist aus Westen. Die Luft steigt auf der Luvseite auf, kühlt ab und regnet sich aus. Auf der Leeseite sinkt sie ab und wird trockener.
? Warum beschlägt eine kalte Flasche an einem warmen Tag?
! Die Luft an der Flasche kühlt ab und kann weniger Wasserdampf halten. Ein Teil kondensiert an der Oberfläche.

## Karten
- Klima :: Durchschnittliches Wetter über mindestens 30 Jahre
- Kondensation :: Wasserdampf wird zu flüssigem Wasser
- Luv und Lee :: Dem Wind zugewandte und abgewandte Seite eines Gebirges
- Vier Schritte im Wasserkreislauf :: Verdunstung, Kondensation, Niederschlag, Abfluss
- Wetter im Tiefdruckgebiet :: Oft Wolken, Regen und Wind
- Messgerät für den Luftdruck :: Barometer

# Klima- und Vegetationszonen der Erde
id: klimazonen-vegetation
bereich: Physische Geografie
stufe: 7-11
kurz: Warum es Tropen und Polargebiete gibt, was in welcher Zone wächst und wie Höhe und Meer das Klima ändern.
suche: Tropen, Subtropen, gemäßigte Zone, Tundra, Taiga, Savanne, Wüste, Regenwald, Beleuchtungszonen, Höhenstufen, Kontinentalität
verwandt: geo/klimadiagramme, geo/atmosphaerische-zirkulation, geo/tropischer-regenwald

Vom Äquator zu den Polen wird es kälter. Das liegt nicht an der Entfernung zur Sonne, sondern am Winkel ihrer Strahlen.

## Die Ursache: der Einfallswinkel

Trifft Sonnenlicht steil auf, verteilt sich die Energie auf eine kleine Fläche. Trifft es flach auf, verteilt sie sich auf eine große. Weil die Erdachse um rund **23,5°** geneigt ist, wandert der Bereich mit senkrechtem Sonnenstand im Jahresverlauf zwischen den **Wendekreisen**. So entstehen auch die Jahreszeiten.

```svg Gleiche Strahlung, verschieden große Fläche
<svg viewBox="0 0 560 200">
<path class="s-d" d="M60 20H120V140H60Z"/><path class="s-line" d="M20 140H240"/><path class="s-lb" d="M60 140H120"/>
<path class="s-thin" d="M75 30V125m-4 -7l4 7l4 -7M105 30V125m-4 -7l4 7l4 -7"/>
<text class="s-tb" x="130" y="165" text-anchor="middle">steil: kleine Fläche</text><text class="s-t" x="130" y="185" text-anchor="middle">viel Wärme je m²</text>
<path class="s-d" d="M320 60L350 8L520 140H400Z" /><path class="s-line" d="M310 140H545"/><path class="s-lb" d="M400 140H520"/>
<path class="s-thin" d="M335 50L425 132m-3 -9l3 9l-9 -2M350 28L488 132m-3 -8l3 8l-9 -1"/>
<text class="s-tb" x="430" y="165" text-anchor="middle">flach: große Fläche</text><text class="s-t" x="430" y="185" text-anchor="middle">wenig Wärme je m²</text>
</svg>
```

## Die Zonen im Überblick

| Zone | Klima | Vegetation | Nutzung und Anpassung |
|---|---|---|---|
| Innere Tropen | ganzjährig warm und feucht | Regenwald | Plantagen, Wanderfeldbau |
| Wechselfeuchte Tropen | Regen- und Trockenzeit | Savannen | Hirse, Viehhaltung |
| Trockengebiete der Subtropen und Randtropen | sehr wenig Regen | Wüste, Halbwüste | Oasen, Bewässerung |
| Winterfeuchte Subtropen | Sommer heiß und trocken, Winter mild und feucht | Hartlaubgehölze | Oliven, Wein, Zitrusfrüchte |
| Gemäßigte Zone | vier Jahreszeiten | Laub- und Mischwald, innen Steppe | Getreide, Kartoffeln |
| Kaltgemäßigte Zone | lange, kalte Winter | borealer Nadelwald (Taiga) | Holzwirtschaft |
| Subpolare Zone | kurzer, kühler Sommer, Dauerfrostboden | Tundra: Moose, Flechten, Zwergsträucher | Rentierhaltung |
| Polare Zone | ganzjährig Frost | Eiswüste | kaum Nutzung |

## Was die Zonen verschiebt

- **Höhe:** Je 100 m Aufstieg sinkt die Temperatur im Mittel um etwa **0,6 °C**. In den tropischen Anden liegen deshalb verschiedene Höhenstufen übereinander.
- **Meer:** Wasser erwärmt sich langsam und gibt Wärme langsam ab. Küsten haben milde Winter und kühle Sommer (**maritim**). Im Inneren der Kontinente sind die Unterschiede groß (**kontinental**).
- **Meeresströmungen:** Der Nordatlantikstrom, die Fortsetzung des Golfstroms, macht Westeuropa milder, als es seiner Breite entspricht.
- **Gebirge:** Auf der windzugewandten Seite (**Luv**) steigt Luft auf und regnet ab, auf der abgewandten (**Lee**) ist es trocken.

> Merke: Vegetation ist der sichtbare Ausdruck des Klimas. Wer die Zahl der humiden Monate und die Temperatur kennt, kann die natürliche Pflanzendecke meist vorhersagen.

## Aufgaben
? Welche Klimazone liegt am Äquator, und wie ist das Klima dort?
! Die Tropen: das ganze Jahr warm. In den inneren Tropen fällt in fast allen Monaten viel Regen.
? Welche Pflanzen wachsen in der Tundra, und warum keine Bäume?
! Moose, Flechten, Gräser, Zwergsträucher. Der Sommer ist kurz und kühl, der Boden taut nur oberflächlich auf.
? In welcher Klimazone liegt Deutschland, und welche Vegetation wächst hier von Natur aus?
! In der gemäßigten Zone. Von Natur aus wären weite Teile Laub- und Mischwald, vor allem Buchenwald.
? Warum ist es auf dem Kilimandscharo oben kalt, obwohl er fast am Äquator liegt?
! Mit der Höhe sinkt die Temperatur, im Mittel um etwa 0,6 °C je 100 m.
? Am Fuß eines Berges auf 400 m sind es 20 °C. Wie warm ist es ungefähr auf 2400 m?
! Der Höhenunterschied beträgt 2000 m, das sind 20-mal 100 m. $20 \cdot 0{,}6 = 12$ °C. Oben sind es rund $20 - 12 = 8$ °C.
? Berechne die Sonnenhöhe am Mittag auf 50° N am 21. Juni und am 21. Dezember. Formel: $h = 90° - \varphi + \delta$ mit $\delta = 23{,}5°$ beziehungsweise $-23{,}5°$.
! Juni: $90° - 50° + 23{,}5° = 63{,}5°$. Dezember: $90° - 50° - 23{,}5° = 16{,}5°$. Im Winter treffen die Strahlen viel flacher auf, und der Tag ist kürzer. Beides erklärt die Kälte.
? Warum haben Olivenbäume kleine, harte Blätter?
! Im Mittelmeerraum fehlt gerade im heißen Sommer das Wasser. Kleine, ledrige Blätter mit Wachsschicht verdunsten wenig. So übersteht der Baum die Trockenzeit, ohne die Blätter abzuwerfen.
? Zwei Orte liegen auf 53° N, einer in Irland, einer in Sibirien. Vergleiche ihr Klima.
! In Irland mildern Meer und Nordatlantikstrom: milde Winter, kühle Sommer, viel Regen. In Sibirien fehlt der Einfluss des Meeres: sehr kalte Winter, warme Sommer, wenig Niederschlag. Gleiche Breite heißt also nicht gleiches Klima.

## Karten
- Ursache der Klimazonen :: Unterschiedlicher Einfallswinkel der Sonnenstrahlen durch die Kugelgestalt der Erde
- Neigung der Erdachse :: Rund 23,5°, Ursache der Jahreszeiten
- Temperaturabnahme mit der Höhe :: Etwa 0,6 °C je 100 m
- Maritimes Klima :: Meeresnah, milde Winter, kühle Sommer, geringe Amplitude
- Kontinentales Klima :: Meeresfern, kalte Winter, warme Sommer, große Amplitude
- Luv und Lee :: Luv: dem Wind zugewandt und feucht. Lee: abgewandt und trocken.
- Taiga und Tundra :: Taiga: borealer Nadelwald. Tundra: baumlos über Dauerfrostboden.

# Boden: wertvoll und langsam
id: boden
bereich: Physische Geografie
stufe: 7-12
kurz: Wie Boden entsteht, was Horizonte verraten, welche Bodentypen es gibt und wie man ihn schützt.
suche: Boden, Bodentypen, Bodenhorizonte, Bodenart, Braunerde, Schwarzerde, Podsol, Ferralsol, Humus, Verwitterung, Erosion, Versiegelung, Löss, Bodenversalzung, Sand Schluff Ton
verwandt: geo/fluss-verwitterung, geo/landwirtschaft, geo/desertifikation, geo/tropischer-regenwald, bio/wald-und-boden

Für einen Zentimeter Boden braucht die Natur bei uns oft hundert Jahre oder mehr. Ein einziger Starkregen kann ihn an einem Nachmittag wegspülen.

## Wie Boden entsteht

Fünf Dinge wirken zusammen: **Gestein, Klima, Relief, Lebewesen, Zeit.** Dazu kommt der Mensch. Gestein verwittert, Pflanzenreste werden zu Humus, Wasser verlagert Stoffe.

## Das Bodenprofil

| Horizont | Was ist das? |
|---|---|
| **O** | Streu, Laub und Nadeln |
| **A** | Oberboden, dunkel durch Humus, belebt |
| **B** | Unterboden, oft braun durch Eisenoxide, Stoffe angereichert |
| **C** | Ausgangsgestein |

## Bodenart: Wie groß sind die Körner?

| | Sand | Schluff | Ton |
|---|---|---|---|
| Korngröße | 2 bis 0,063 mm | 0,063 bis 0,002 mm | unter 0,002 mm |
| Wasser | läuft schnell durch | wird gut gehalten und abgegeben | wird sehr fest gehalten |
| Nährstoffe | wenig | mittel | viel |
| Bearbeiten | leicht | leicht | schwer |

**Lehm** ist eine Mischung aus allen dreien und für Äcker sehr gut.

> Tipp: Fingerprobe: Sand rieselt und lässt sich nicht formen. Ton lässt sich zu einer dünnen Wurst rollen und glänzt.

## Bodentypen

- **Schwarzerde:** auf Löss, dicker Humus, sehr fruchtbar. Magdeburger Börde, Ukraine.
- **Braunerde:** typisch für Mitteleuropa, mittel bis gut
- **Podsol:** auf Sand unter Nadelwald oder Heide, ausgewaschen und sauer
- **Ferralsol:** immerfeuchte Tropen, tief verwittert, rot, nährstoffarm

> Fehler: *Bodenart* (Korngröße) und *Bodentyp* (Entwicklung und Horizonte) sind nicht dasselbe.

## Gefahren und Schutz

| Gefahr | Gegenmittel |
|---|---|
| Erosion durch Wasser und Wind | Hecken, Pflügen quer zum Hang, Boden bedeckt halten |
| Verdichtung durch schwere Maschinen | breite Reifen, nicht bei Nässe fahren |
| **Versiegelung** durch Straßen und Häuser | Brachflächen nutzen, entsiegeln |
| Versalzung bei Bewässerung | Tröpfchenbewässerung, Entwässerung |

## Aufgaben
? Nenne die vier Horizonte O, A, B, C mit je einem Stichwort.
! O Streu, A humusreicher Oberboden, B Unterboden, C Gestein
? Welche Bodenart lässt Regen am schnellsten versickern?
! Sand
? Warum sind Böden in der Magdeburger Börde so ertragreich?
! Schwarzerde aus Löss: viel Humus, gute Wasserspeicherung, viele Nährstoffe.
? Warum ist Lehm für Pflanzen besser als reiner Ton?
! Ton hält Wasser so fest, dass Wurzeln es kaum bekommen, und enthält wenig Luft. Lehm speichert Wasser und bleibt durchlüftet.
? Im Regenwald wächst alles üppig, der Boden ist aber arm. Wie passt das zusammen?
! Die Nährstoffe stecken in den Pflanzen. Abgestorbenes wird sehr schnell zersetzt, Pilze leiten die Nährstoffe direkt zurück. Nach einer Rodung ist der Kreislauf unterbrochen.
? Auf einem Hang mit Mais entstehen nach Gewitter tiefe Rinnen. Schlage drei Maßnahmen vor.
! Quer zum Hang bearbeiten, Zwischenfrüchte oder Mulch als Bodendecke, Hecken oder Grasstreifen als Bremse.

## Karten
- A-Horizont :: Humusreicher Oberboden
- C-Horizont :: Ausgangsgestein
- Löss :: Vom Wind abgelagerter, fruchtbarer Staub
- Schwarzerde :: Sehr fruchtbarer Bodentyp mit dicker Humusschicht
- Podsol :: Saurer, ausgewaschener Boden auf Sand
- Bodenart :: Einteilung nach Korngröße: Sand, Schluff, Ton
- Bodenversiegelung :: Boden wird durch Bauten wasser- und luftdicht bedeckt

# Die atmosphärische Zirkulation
id: atmosphaerische-zirkulation
bereich: Physische Geografie
stufe: 10-13
kurz: Warum am Äquator Regen fällt, am Wendekreis Wüsten liegen und bei uns der Wind meist aus Westen kommt.
suche: Hadley-Zelle, Passat, ITC, innertropische Konvergenzzone, Monsun, Corioliskraft, Jetstream, Rossby-Wellen, Westwindzone, Hochdruck, Tiefdruck
verwandt: geo/klimazonen-vegetation, geo/klimadiagramme, geo/klimawandel

Die Sonne heizt die Tropen stärker als die Pole. Luft und Meer gleichen diesen Unterschied ständig aus. Aus diesem Wärmetransport entstehen die großen Wind- und Niederschlagsgürtel der Erde.

## Grundlagen

- **Warme Luft steigt auf**, am Boden entsteht ein thermisches **Tief** (T). Beim Aufsteigen kühlt sie ab, Wasser kondensiert, es regnet.
- **Absinkende Luft** erwärmt sich, Wolken lösen sich auf. Am Boden herrscht **Hochdruck** (H) mit Trockenheit.
- Wind weht am Boden vom Hoch zum Tief (**Gradientkraft**).
- Die Erddrehung lenkt ihn ab, auf der Nordhalbkugel nach **rechts**, auf der Südhalbkugel nach **links** (**Corioliskraft**). Am Äquator ist sie null.

## Drei Zellen je Halbkugel

```svg Druckgürtel und Zirkulationszellen der Nordhalbkugel (Modell)
<svg viewBox="0 0 560 290">
<rect class="s-c" x="40" y="215" width="480" height="10"/>
<path class="s-la" fill="none" d="M54.0 192V68m-5 8l5 -8l5 8M62.0 60H178.0m-8 -5l8 5l-8 5M186.0 68V192m-5 -8l5 8l5 -8M178.0 200H62.0m8 -5l-8 5l8 5"/>
<path class="s-lb" fill="none" d="M346.0 192V93m-5 8l5 -8l5 8M338.0 85H222.0m8 -5l-8 5l8 5M214.0 93V192m-5 -8l5 8l5 -8M222.0 200H338.0m-8 -5l8 5l-8 5"/>
<path class="s-lc" fill="none" d="M374.0 192V118m-5 8l5 -8l5 8M382.0 110H498.0m-8 -5l8 5l-8 5M506.0 118V192m-5 -8l5 8l5 -8M498.0 200H382.0m8 -5l-8 5l8 5"/>
<text class="s-tb" x="120.0" y="125" text-anchor="middle">Hadley-Zelle</text><text class="s-t" x="120.0" y="145" text-anchor="middle">Passate</text>
<text class="s-tb" x="280.0" y="138" text-anchor="middle">Ferrel-Zelle</text><text class="s-t" x="280.0" y="158" text-anchor="middle">Westwinde</text>
<text class="s-tb" x="440.0" y="150" text-anchor="middle">Polarzelle</text><text class="s-t" x="440.0" y="170" text-anchor="middle">polare Ostwinde</text>
<text class="s-tb" x="40.0" y="245" text-anchor="middle">T</text><text class="s-t" x="40.0" y="263" text-anchor="middle">0°</text>
<text class="s-tb" x="200.0" y="245" text-anchor="middle">H</text><text class="s-t" x="200.0" y="263" text-anchor="middle">30°</text>
<text class="s-tb" x="360.0" y="245" text-anchor="middle">T</text><text class="s-t" x="360.0" y="263" text-anchor="middle">60°</text>
<text class="s-tb" x="520.0" y="245" text-anchor="middle">H</text><text class="s-t" x="520.0" y="263" text-anchor="middle">90°</text>
<text class="s-tm" x="15.0" y="281" text-anchor="start">Innertropisch</text>
<text class="s-tm" x="200.0" y="281" text-anchor="middle">Subtropisch</text>
<text class="s-tm" x="360.0" y="281" text-anchor="middle">Subpolar</text>
<text class="s-tm" x="545.0" y="281" text-anchor="end">Polar</text>
<text class="s-tm" x="280" y="25" text-anchor="middle">Schnitt vom Äquator zum Pol, stark überhöht</text></svg>
```

**Hadley-Zelle:** An der **innertropischen Konvergenzzone (ITC)** steigt feuchtwarme Luft auf und regnet ab. In der Höhe strömt sie polwärts und sinkt um 30° ab. Dort liegen die subtropischen Hochdruckgürtel und Wüsten wie die Sahara. Am Boden weht die Luft als **Passat** zurück, durch die Ablenkung auf der Nordhalbkugel aus Nordosten, auf der Südhalbkugel aus Südosten.

**Westwindzone:** In den mittleren Breiten trifft warme auf kalte Luft. Dort entstehen die wandernden Tiefdruckgebiete, die unser Wetter bestimmen. In rund 10 km Höhe weht der **Polarfrontjetstream** in Wellen um die Erde.

> Tipp: Die Ferrel-Zelle ist ein statistisches Mittel. Sie wird nicht direkt durch Erwärmung angetrieben, sondern durch die beiden Nachbarzellen und die Tiefdruckwirbel.

## Verlagerung und Regenzeiten

Die ITC folgt mit Verzögerung dem höchsten Sonnenstand. Sie liegt im Juli nördlich, im Januar überwiegend südlich des Äquators. Daher gilt:

- In Äquatornähe regnet es das ganze Jahr, oft mit zwei Höhepunkten.
- Zu den Wendekreisen hin gibt es eine Regenzeit im Sommer und eine immer längere Trockenzeit.
- Am Mittelmeer herrscht im Sommer das subtropische Hoch, im Winter die feuchte Westwindzone.

## Der Monsun

Im Sommer heizt sich die Landmasse Asiens stark auf. Die ITC verlagert sich weit nach Norden. Der Südostpassat überquert den Äquator, wird nun nach rechts abgelenkt und trifft als feuchter **Südwestmonsun** auf Indien. Am Himalaya und an den Westghats regnet er sich ab. Im Winter weht trockene Luft vom Festland zum Meer (**Wintermonsun**).

> Merke: Monsun bedeutet einen jahreszeitlichen Wechsel der Windrichtung um mindestens 120°, nicht einfach starken Regen.

## Aufgaben
? Erkläre, warum die Sahara gerade am nördlichen Wendekreis liegt.
! Dort sinkt die Luft der Hadley-Zelle ab. Beim Absinken erwärmt sie sich, die relative Feuchte nimmt ab, Wolken lösen sich auf. Der Passat bringt zudem trockene Luft vom Festland. Es fällt daher kaum Niederschlag.
? Der Wind weht vom subtropischen Hoch zum Äquator. Leite die Richtung des Passats auf der Südhalbkugel her.
! Ohne Ablenkung wehte er von Süden nach Norden. Auf der Südhalbkugel wird er nach links abgelenkt, von Norden also nach Westen. Er kommt damit aus Südosten: Südostpassat.
? Mumbai erhält von Juni bis September 1994 mm von 2090 mm Jahresniederschlag. Berechne den Anteil und erkläre ihn.
! $\frac{1994}{2090} \approx 0{,}954$, also rund 95 %. In diesen Monaten bringt der Südwestmonsun feuchte Meeresluft, die an den Westghats aufsteigt und abregnet. Im übrigen Jahr herrscht trockene Luft vom Land.
? Welche Folgen hat ein Monsun, der schwächer ausfällt oder später kommt?
! Landwirtschaft und Trinkwasserversorgung hängen stark vom Sommerregen ab. Fehlt er, fallen Ernten aus, Preise steigen, Stauseen und Grundwasser füllen sich nicht. Zu viel Regen in kurzer Zeit führt umgekehrt zu Überschwemmungen und Erdrutschen.

## Karten
- ITC :: Innertropische Konvergenzzone, Tiefdruckrinne, an der die Passate zusammenströmen
- Hadley-Zelle :: Aufstieg am Äquator, Absinken um 30°, Rückstrom als Passat
- Corioliskraft :: Ablenkung durch die Erddrehung, Nordhalbkugel rechts, Südhalbkugel links
- Passat der Nordhalbkugel :: Weht aus Nordosten
- Subtropischer Hochdruckgürtel :: Um 30° Breite, absinkende trockene Luft, viele Wüsten
- Sommermonsun in Indien :: Feuchter Wind aus Südwesten
- Jetstream :: Starkwindband in rund 10 km Höhe an der Grenze zwischen warmer und kalter Luft

# Plattentektonik, Erdbeben und Vulkane
id: plattentektonik
bereich: Physische Geografie
stufe: 7-12
kurz: Wie sich Platten bewegen, was an ihren Rändern geschieht und warum manche Orte besonders gefährdet sind.
suche: Kontinentalverschiebung, Wegener, Subduktion, Erdbeben, Vulkan, Tsunami, Mittelozeanischer Rücken, Magnitude, Hotspot, Erdkruste, Erdmantel
verwandt: geo/fluss-verwitterung, geo/karte-massstab-gradnetz

Südamerika und Afrika passen aneinander wie zwei Puzzleteile. **Alfred Wegener** schloss 1912 daraus und aus gleichen Fossilien und Gesteinen, dass die Kontinente wandern. Erklären konnte er den Antrieb nicht, deshalb setzte sich die Idee erst in den 1960er-Jahren durch.

## Aufbau der Erde

Die Erde besteht aus **Kruste**, **Mantel** und **Kern**. Kruste und oberster Mantel bilden die starre **Lithosphäre**. Sie ist in große und kleine **Platten** zerbrochen, die auf der zähplastischen **Asthenosphäre** gleiten. **Ozeanische Kruste** ist dünn und schwer, **kontinentale** dick und leichter.

Die Platten bewegen sich einige Zentimeter im Jahr, ungefähr so schnell, wie Fingernägel wachsen. Als wichtigster Antrieb gilt heute der Zug abtauchender Platten (**Plattenzug**), dazu kommen Strömungen im Erdmantel.

## Drei Arten von Plattengrenzen

| Bewegung | Was geschieht | Beispiel |
|---|---|---|
| **auseinander** (divergierend) | Magma steigt auf, neue Kruste entsteht | Mittelatlantischer Rücken, Island |
| **aufeinander zu** (konvergierend) | Abtauchen oder Auffaltung | Anden, Japan, Himalaya |
| **aneinander vorbei** (Transformstörung) | Verhaken und ruckartiges Lösen | San-Andreas-Verwerfung in Kalifornien |

```svg Subduktion: Die schwerere ozeanische Platte taucht unter die kontinentale
<svg viewBox="0 0 560 270">
<path class="s-a" d="M10 78H262L285 100L262 96H10Z"/>
<path class="s-b" d="M10 96H255L420 235L392 250L238 124H10Z"/>
<path class="s-d" d="M285 100L310 78L350 72L372 34L388 34L410 72L545 70V135H330Z"/>
<path class="s-lb" d="M380 170C372 130 388 90 380 38"/>
<circle class="s-b" cx="380" cy="178" r="13"/>
<text class="s-t" x="120" y="66" text-anchor="middle">Ozean</text>
<text class="s-t" x="118" y="115" text-anchor="middle">ozeanische Platte</text>
<text class="s-t" x="475" y="108" text-anchor="middle">kontinental</text>
<path class="s-thin" d="M283 97V45"/><text class="s-t" x="283" y="38" text-anchor="middle">Tiefseerinne</text>
<text class="s-t" x="402" y="30">Vulkan</text>
<text class="s-t" x="402" y="183">Aufschmelzung</text>
<path class="s-line" d="M60 150H120m-8 -5l8 5l-8 5"/><text class="s-tm" x="90" y="172" text-anchor="middle">Bewegung</text>
<text class="s-t" x="250" y="225" text-anchor="middle">Erdbebenherde</text><path class="s-thin" d="M300 215L325 190"/>
</svg>
```

Bei der **Subduktion** gelangt Wasser mit der Platte in die Tiefe. Es senkt den Schmelzpunkt des Mantelgesteins, Magma steigt auf und speist explosive **Schichtvulkane**. Treffen zwei Kontinente aufeinander, taucht keiner tief ab: Es entstehen **Faltengebirge** wie Himalaya und Alpen.

Vulkane gibt es auch mitten auf Platten. Über einem **Hotspot** steigt heißes Material auf. Während die Platte weiterzieht, entsteht eine Inselkette wie Hawaii.

## Erdbeben und Tsunami

An Plattengrenzen staut sich Spannung, bis das Gestein ruckartig nachgibt. Der Ort in der Tiefe heißt **Hypozentrum**, der Punkt darüber an der Oberfläche **Epizentrum**. Die **Magnitude** misst die Stärke. Sie ist logarithmisch: Eine Stufe mehr bedeutet zehnmal so große Bodenbewegung und rund 32-mal so viel Energie.

Hebt oder senkt ein Seebeben den Meeresboden, kann ein **Tsunami** entstehen. Auf dem offenen Meer ist er kaum zu bemerken, an flachen Küsten türmt er sich auf.

> Merke: Gefahr und Katastrophe sind zweierlei. Wie viele Menschen sterben, hängt stark von Bauweise, Warnsystemen und Armut ab. Vorhersagen lassen sich Erdbeben bis heute nicht.

## Aufgaben
? Nenne die drei Schalen der Erde von außen nach innen.
! Erdkruste, Erdmantel, Erdkern.
? Was treibt die Bewegung der Platten an?
! Vor allem der Zug abtauchender Platten und Wärmeströmungen im Erdmantel.
? Was passiert, wenn eine ozeanische auf eine kontinentale Platte trifft?
! Die dichtere ozeanische taucht ab (Subduktion). Es entstehen Tiefseegraben, Gebirge, Vulkane und Erdbeben, Beispiel Anden.
? Hawaii liegt mitten auf der Pazifischen Platte. Warum gibt es dort Vulkane?
! Unter der Platte liegt ein Hotspot, an dem heißes Material aufsteigt. Die Platte wandert darüber, so entsteht eine Inselkette.
? Der Atlantik wird um etwa 2,5 cm im Jahr breiter. Wie lange dauerte es, bis er 5000 km breit war?
! $5000\,\text{km} = 500\,000\,000\,\text{cm}$. $500\,000\,000 : 2{,}5 = 200\,000\,000$ Jahre. Geologisch belegt sind für den mittleren Atlantik knapp 200 Millionen Jahre, die Größenordnung passt also.
? Ein Beben hat Magnitude 6, ein anderes 8. Vergleiche die Energie.
! Zwei Stufen Unterschied: $32 \cdot 32 = 1024$. Das stärkere Beben setzt rund tausendmal so viel Energie frei.
? Warum gibt es im Himalaya starke Erdbeben, aber keine aktiven Schichtvulkane wie in den Anden?
! In den Anden taucht ozeanische Kruste ab und bringt Wasser in den Mantel, der aufschmilzt. Im Himalaya stoßen zwei leichte Kontinentalplatten zusammen. Es kommt kaum Wasser in die Tiefe, die Kruste wird gestaucht und verdickt. Spannung und damit Erdbeben gibt es trotzdem.
? Warum leben Menschen an gefährlichen Vulkanen?
! Vulkanböden sind oft sehr fruchtbar. Dazu kommen Rohstoffe, Erdwärme und Tourismus. Ausbrüche sind selten, das Risiko erscheint im Alltag klein. Vielen fehlt auch das Geld, wegzuziehen.

## Karten
- Lithosphäre :: Starre äußere Hülle aus Kruste und oberstem Mantel
- Subduktion :: Abtauchen der schwereren ozeanischen Platte unter eine leichtere
- Mittelozeanischer Rücken :: Hier entsteht neue ozeanische Kruste
- Transformstörung :: Platten gleiten aneinander vorbei, etwa an der San-Andreas-Verwerfung
- Hypozentrum und Epizentrum :: Erdbebenherd in der Tiefe und Punkt senkrecht darüber
- Eine Magnitude mehr :: Zehnfache Bodenbewegung, rund 32-fache Energie
- Hotspot :: Ortsfeste Aufschmelzung unter einer wandernden Platte, Beispiel Hawaii

# Wie Flüsse und Verwitterung Landschaften formen
id: fluss-verwitterung
bereich: Physische Geografie
stufe: 6-10
kurz: Verwitterung, Erosion und Ablagerung: vom Kerbtal zum Mäander, mit einem Blick auf den Hochwasserschutz.
suche: exogene Kräfte, Erosion, Sedimentation, Mäander, Prallhang, Gleithang, Kerbtal, Delta, Hochwasser, Rheinbegradigung, Frostsprengung
verwandt: geo/plattentektonik, geo/klimazonen-vegetation

Kräfte aus dem Erdinneren bauen Gebirge auf, Kräfte von außen tragen sie wieder ab. Am sichtbarsten arbeitet das fließende Wasser.

## Erst zerkleinern: Verwitterung

- **Physikalisch:** Das Gestein zerfällt, ohne sich stofflich zu verändern. Bei der **Frostsprengung** dringt Wasser in Risse, gefriert, dehnt sich um rund neun Prozent aus und sprengt den Stein.
- **Chemisch:** Das Gestein wird umgewandelt oder gelöst. Kohlensäurehaltiges Wasser löst Kalk, dadurch entstehen Höhlen und Dolinen (**Karst**).
- **Biologisch:** Wurzeln drücken Risse auf, Säuren von Flechten greifen den Stein an.

> Fehler: Verwitterung ist nicht Erosion. Verwitterung zerkleinert an Ort und Stelle, **Erosion** trägt das Material ab und nimmt es mit.

## Dann transportieren: Die Arbeit des Flusses

Ob ein Fluss abträgt oder ablagert, hängt vor allem von der **Fließgeschwindigkeit** ab. Schnelles Wasser bewegt Blöcke, langsames lässt sogar Schlamm sinken.

| Abschnitt | Gefälle | Vorherrschend | Formen |
|---|---|---|---|
| Oberlauf | groß | Tiefenerosion | Kerbtal (V-Form), Klamm, Wasserfall |
| Mittellauf | mittel | Seitenerosion und Ablagerung | Sohlental, Mäander |
| Unterlauf | gering | Ablagerung | breite Aue, Delta oder Trichtermündung |

Ein **Delta** wächst, wo ein Fluss viel Material in ein Meer mit schwachen Gezeiten trägt, zum Beispiel am Nil. Starke Gezeiten räumen die Mündung aus, dann entsteht eine **Trichtermündung** wie an der Elbe.

## Mäander

```svg Querschnitt durch eine Flussschlinge
<svg viewBox="0 0 560 210">
<path class="s-d" d="M20 40H120L150 135C200 165 300 130 420 95L540 80V180H20Z"/>
<path class="s-a" d="M133 82L150 135C200 165 300 130 420 95L524 82Z"/>
<text class="s-tb" x="72" y="28" text-anchor="middle">Prallhang</text><text class="s-tb" x="480" y="45" text-anchor="middle">Gleithang</text>
<text class="s-t" x="210" y="72" text-anchor="middle">schnell, tief</text><text class="s-t" x="365" y="72" text-anchor="middle">langsam, flach</text>
<text class="s-t" x="72" y="165" text-anchor="middle">Abtrag</text><text class="s-t" x="450" y="165" text-anchor="middle">Ablagerung</text>
</svg>
```

In einer Kurve fließt das Wasser außen schneller. Am **Prallhang** trägt es ab, am **Gleithang** innen lagert es Sand und Kies ab. Die Schlinge wird immer enger, bis der Fluss den Hals durchbricht. Zurück bleibt ein **Altarm**.

## Eingriffe des Menschen

Der Oberrhein wurde ab 1817 nach Plänen von **Johann Gottfried Tulla** begradigt. Das schützte Orte vor Überschwemmung, verringerte Sümpfe und erleichterte die Schifffahrt. Zugleich fließt das Wasser schneller ab, der Fluss gräbt sich ein, der Grundwasserspiegel sinkt, und Hochwasserwellen treffen die Orte flussabwärts rascher und höher.

Heute gibt man Flüssen wieder Raum: Deiche werden zurückverlegt, Rückhalteräume (**Polder**) gebaut, Auen erneuert und Flächen entsiegelt.

## Aufgaben
? Verwitterung, Erosion oder Sedimentation? a) Eis sprengt einen Fels. b) Ein Bach reißt Kies mit. c) Im Stausee setzt sich Schlamm ab.
! a) Verwitterung (physikalisch), b) Erosion, c) Sedimentation, weil das Wasser im See fast steht.
? Auf welcher Seite einer Flusskurve würdest du ein Haus bauen, auf welcher einen Badestrand anlegen?
! Der Badestrand gehört an den Gleithang, dort ist es flach und sandig. Ein Haus steht nah am Prallhang unsicher, denn dort wird das Ufer abgetragen. Am Gleithang droht dagegen Überschwemmung. Sicher ist nur genügend Abstand und Höhe.
? Die Begradigung verkürzte den Rhein zwischen Basel und Worms von rund 354 km auf rund 273 km. Berechne die Verkürzung in Prozent und nenne eine Folge.
! $354 - 273 = 81$ km, $\frac{81}{354} \approx 0{,}229$, also rund 23 %. Bei gleichem Höhenunterschied auf kürzerer Strecke ist das Gefälle größer. Das Wasser fließt schneller, der Fluss tieft sich ein, und Hochwasser kommen rascher an.
? Warum gibt es in Wüsten und im Hochgebirge besonders viel physikalische Verwitterung, in den feuchten Tropen besonders viel chemische?
! Im Gebirge wechseln Frost und Tauwetter oft, in Wüsten sind die Temperaturunterschiede groß und Salze kristallisieren. Chemische Vorgänge brauchen Wasser und laufen bei Wärme schneller ab, beides ist in den feuchten Tropen gegeben.

## Karten
- Verwitterung :: Zerfall oder Umwandlung von Gestein an Ort und Stelle
- Erosion :: Abtragung und Mitnahme von Material durch Wasser, Wind oder Eis
- Frostsprengung :: Gefrierendes Wasser dehnt sich aus und sprengt Gestein
- Prallhang und Gleithang :: Außen Abtrag, innen Ablagerung
- Kerbtal :: V-förmiges Tal im Oberlauf durch starke Tiefenerosion
- Delta :: Mündung mit Ablagerungen in ein Meer mit schwachen Gezeiten
- Polder :: Fläche, die bei Hochwasser gezielt geflutet wird

# Gesteine und ihr Kreislauf
id: gesteine
bereich: Physische Geografie
stufe: 5-9
kurz: Granit, Sandstein, Marmor: drei Gesteinsgruppen erkennen und den Weg vom Magma bis zum Sandkorn verfolgen.
suche: Geografie, Erdkunde, Gestein, Mineral, Granit, Basalt, Sandstein, Kalkstein, Marmor, Schiefer, Magma, Sediment, Metamorphose, Kreislauf der Gesteine, Fossilien
verwandt: geo/plattentektonik, geo/fluss-verwitterung, geo/boden, chemie/kalkkreislauf

Der Stein in deiner Hand kann ein ehemaliger Meeresboden sein. Oder das Innere eines Vulkans.

## Mineral oder Gestein?

Ein **Mineral** ist ein einheitlicher Stoff, etwa Quarz. Ein **Gestein** besteht meist aus mehreren Mineralen.

> Tipp: Granit merkt man sich so: **Feldspat, Quarz und Glimmer, die drei vergess ich nimmer.**

## Die drei Gruppen

| Gruppe | Entstehung | Beispiele | Erkennen |
|---|---|---|---|
| **Magmatisch** | aus erstarrter Schmelze | Granit, Basalt | Kristalle, keine Schichten |
| **Sediment** | abgelagert und verfestigt | Sandstein, Kalkstein | Schichten, oft Fossilien |
| **Metamorph** | durch Druck und Hitze umgewandelt | Marmor, Gneis, Schiefer | Bänder oder dünne Platten |

- **Granit** kühlt tief in der Erde **langsam** ab. Die Kristalle werden groß.
- **Basalt** erstarrt an der Oberfläche **schnell**. Man sieht kaum Kristalle.
- Aus **Kalkstein** wird **Marmor**, aus Granit kann Gneis werden.

## Der Kreislauf

1. **Verwitterung** zerlegt Gestein in Teile.
2. Wasser, Wind und Eis **transportieren** sie.
3. In ruhigem Wasser **lagern** sie sich ab.
4. Neue Schichten drücken darauf, es wird **fest**.
5. In der Tiefe wird es durch Druck und Hitze **umgewandelt** oder **schmilzt**.
6. Magma steigt auf und erstarrt. Gebirge heben sich, alles beginnt neu.

Das dauert Millionen Jahre. Nicht jeder Stein geht jeden Schritt.

> Merke: Bei ungestörten Schichten liegt die **älteste unten**. So liest man Erdgeschichte.

## Wozu man sie braucht

Kalk für Zement, Sandstein für Häuser, Schiefer für Dächer, Basalt für Schotter, Sand für Beton und Glas. Der Kölner Dom besteht zu großen Teilen aus Trachyt und Sandstein.

> Fehler: Lava und Magma verwechseln. **Magma** ist im Erdinneren, **Lava** tritt an der Oberfläche aus.

## Aufgaben
? Aus welchen drei Mineralen besteht Granit vor allem?
! Feldspat, Quarz, Glimmer
? Zu welcher Gruppe gehört Sandstein?
! Zu den Sedimentgesteinen.
? Du findest einen Stein mit einer Muschel darin. Welche Gruppe, und wo lag er früher?
! Sedimentgestein. Er entstand wahrscheinlich am Grund eines Meeres.
? Warum hat Granit große Kristalle, Basalt nicht?
! Granit kühlt in der Tiefe sehr langsam ab, die Kristalle haben Zeit zum Wachsen. Basalt erstarrt schnell.
? Wie testest du, ob ein heller Stein Kalkstein ist?
! Mit etwas Essig: Kalk schäumt leicht, weil Kohlenstoffdioxid entsteht. Im Unterricht nimmt man verdünnte Salzsäure und trägt eine Schutzbrille.
? Beschreibe den Weg eines Quarzkorns vom Granitberg bis in einen Sandstein.
! Granit verwittert, der harte Quarz bleibt übrig, ein Fluss trägt ihn ins Meer, dort lagert er sich ab und wird unter neuen Schichten mit anderen Körnern verkittet.

## Karten
- Magmatisches Gestein :: Aus erstarrter Schmelze, etwa Granit und Basalt
- Sedimentgestein :: Aus Ablagerungen, etwa Sandstein und Kalkstein
- Metamorphes Gestein :: Durch Druck und Hitze umgewandelt, etwa Marmor
- Granit :: Feldspat, Quarz und Glimmer
- Magma und Lava :: Im Erdinneren und an der Oberfläche
- Aus Kalkstein wird :: Marmor
- Älteste Schicht :: Liegt bei ungestörter Lagerung unten

# Wüsten und Desertifikation
id: desertifikation
bereich: Mensch und Umwelt
stufe: 7-11
kurz: Warum es Wüsten gibt, wie Menschen fruchtbares Land in Ödland verwandeln und was am Aralsee und im Sahel geschah.
suche: Wüste, Desertifikation, Sahel, Sahara, Überweidung, Aralsee, Versalzung, Bodenerosion, Oase, Great Green Wall, Wendekreiswüste, Nomaden
verwandt: geo/klimazonen-vegetation, geo/atmosphaerische-zirkulation, geo/klimawandel, geo/landwirtschaft

Wüsten gibt es seit Millionen Jahren. Neu ist, dass sich an ihren Rändern durch menschliches Handeln Land verändert, auf dem vorher Hirse wuchs.

## Warum Wüsten trocken sind

| Typ | Grund | Beispiel |
|---|---|---|
| Wendekreiswüste | absinkende, trockene Luft, Wolken lösen sich auf | Sahara |
| Küstenwüste | kalte Meeresströmung, kaum Verdunstung | Namib, Atacama |
| Binnenwüste | weit weg vom Meer oder hinter Gebirgen | Gobi |

> Fehler: Wüste ist nicht gleich Sand. In der Sahara besteht nur etwa ein Fünftel der Fläche aus Sanddünen, der Rest aus Fels, Kies und Geröll. Und nachts wird es oft sehr kalt.

**Oasen** entstehen, wo Wasser an die Oberfläche kommt: durch Grundwasser, Quellen oder Flüsse wie den Nil.

## Was Desertifikation bedeutet

**Desertifikation** ist die Verschlechterung des Bodens in *Trockengebieten*, ausgelöst durch menschliche Nutzung und Klimaschwankungen. Trockengebiete machen rund 40 Prozent der Landfläche aus.

> Merke: Nicht die Wüste wandert, sondern das Land am Rand verliert Pflanzen und Boden.

## Ein Teufelskreis

1. Die Bevölkerung wächst, es werden mehr Nahrung und Brennholz gebraucht.
2. **Überweidung, Abholzung, Ackerbau auf ungeeigneten Flächen:** Die Pflanzendecke verschwindet.
3. Wind und Starkregen tragen den Boden ab (**Erosion**).
4. Die Ernte sinkt, noch schlechtere Flächen werden genutzt.
5. Armut, Hunger und Abwanderung nehmen zu.

Falsche Bewässerung schadet ebenfalls: Wasser verdunstet, gelöstes Salz bleibt im Boden. Das heißt **Versalzung**.

## Zwei Beispiele

**Sahel:** Die Zone südlich der Sahara hat eine kurze Regenzeit, deren Menge stark schwankt. In den 1970er- und 1980er-Jahren gab es dort schwere Dürren und Hungersnöte.

**Aralsee:** Ab den 1960er-Jahren leitete die Sowjetunion die Zuflüsse auf Baumwollfelder. Der einst viertgrößte See der Welt schrumpfte auf etwa ein Zehntel seiner Fläche. Zurück blieben Salz, Pestizidstaub und Schiffe im Sand. Im Norden hat sich ein kleiner Teil durch einen Damm erholt.

## Was hilft

- Steinreihen und kleine Mulden, die Regen auffangen
- Bäume und Hecken als Windschutz, etwa bei der **Great Green Wall** quer durch Afrika
- weniger Tiere je Fläche, wechselnde Weiden
- Tröpfchenbewässerung, sparsame Kochherde

> Tipp: Bei Maßnahmen immer fragen: Passt sie zum Ort, können die Menschen sie selbst weiterführen, und wer bezahlt?

## Aufgaben
? Warum ist die Atacama so trocken, obwohl sie direkt am Pazifik liegt?
! Vor der Küste fließt der kalte Humboldtstrom. Über kaltem Wasser verdunstet wenig, und die kühle Luft steigt nicht auf. So bilden sich kaum Regenwolken.
? Erkläre den Zusammenhang zwischen Überweidung und Bodenerosion.
! Zu viele Tiere fressen und zertreten die Pflanzen. Ohne Wurzeln und Blätter ist der Boden ungeschützt. Wind und Regen tragen ihn ab.
? Warum versalzen Felder, die in trockenen Gebieten stark bewässert werden?
! Das Wasser verdunstet schnell. Die gelösten Salze bleiben zurück und reichern sich an der Oberfläche an, wenn sie nicht ausgewaschen werden.
? Ein Dorf bekommt einen Tiefbrunnen. Nenne einen Vorteil und eine mögliche negative Folge.
! Vorteil: sicheres Wasser für Menschen und Tiere. Mögliche Folge: Rund um den Brunnen sammeln sich große Herden, die Umgebung wird überweidet, und der Grundwasserspiegel kann sinken.

## Karten
- Desertifikation :: Verschlechterung des Bodens in Trockengebieten durch Nutzung und Klimaschwankungen
- Drei Wüstentypen nach Entstehung :: Wendekreis-, Küsten- und Binnenwüste
- Sahel :: Trockene Übergangszone südlich der Sahara
- Versalzung :: Salz reichert sich im Boden an, weil Bewässerungswasser verdunstet
- Ursache für das Schrumpfen des Aralsees :: Zuflüsse wurden für Baumwollfelder abgeleitet
- Vier menschliche Ursachen :: Überweidung, Abholzung, ungeeigneter Ackerbau, falsche Bewässerung

# Naturgefahren und Risiko
id: naturgefahren
bereich: Mensch und Umwelt
stufe: 7-10
kurz: Warum aus Naturereignissen Katastrophen werden, wie Schutz funktioniert und was die Ahrtal-Flut lehrt.
suche: Naturgefahren, Naturkatastrophe, Naturrisiko, Hochwasser, Ahrtal, Erdbeben, Tsunami, Hurrikan, Taifun, Tornado, Lawine, Sturmflut, Dürre, Vulnerabilität, Frühwarnsystem, Katastrophenschutz
verwandt: geo/plattentektonik, geo/kueste-gezeiten, geo/klimawandel, geo/fluss-verwitterung

Ein Erdbeben in der menschenleeren Wüste ist ein Naturereignis. Dasselbe Beben unter einer Großstadt ist eine Katastrophe.

## Drei Begriffe

- **Naturereignis:** Vorgang in der Natur, etwa ein Sturm
- **Naturgefahr:** Er könnte Menschen oder Werte treffen.
- **Naturkatastrophe:** Er hat großen Schaden angerichtet, Betroffene können sich nicht allein helfen.

> Merke: Risiko hängt von zwei Dingen ab: Wie wahrscheinlich und stark ist das Ereignis, und wie **verwundbar** sind die Menschen? Verwundbar machen zum Beispiel Armut, schlechte Häuser und fehlende Warnung.

## Überblick

| Gefahr | Ursache | Schutz |
|---|---|---|
| Erdbeben | Spannungen an Plattengrenzen lösen sich ruckartig | erdbebensicheres Bauen, Übungen |
| Tsunami | Seebeben hebt Wasser an | Frühwarnung, höher gelegene Fluchtorte |
| Vulkanausbruch | aufsteigendes Magma | Überwachung, Evakuierung |
| Tropischer Wirbelsturm | warmes Meer (über etwa 26 °C), feuchte Luft | Vorhersage, Schutzräume |
| Hochwasser | Starkregen, Schneeschmelze, versiegelte Böden | Rückhaltebecken, Auen, Deiche |
| Lawine | instabile Schneeschichten am Hang | Schutzwald, Verbauungen, Sperrungen |

**Hurrikan, Taifun, Zyklon** sind verschiedene Namen für denselben Sturmtyp in verschiedenen Meeren. Ein **Tornado** ist viel kleiner und entsteht an Gewitterwolken, auch in Deutschland.

## Fallbeispiel Ahrtal 2021

Im Juli 2021 fielen in Teilen von Rheinland-Pfalz und Nordrhein-Westfalen in kurzer Zeit extreme Regenmengen. In Deutschland starben mehr als 180 Menschen, die meisten im Ahrtal.

Mehrere Ursachen kamen zusammen: durchnässte Böden, ein enges Tal mit steilen Hängen, Häuser direkt am Fluss, Brücken, an denen sich Treibgut staute, und Warnungen, die zu spät kamen oder nicht verstanden wurden. Der Klimawandel macht solche Starkregen wahrscheinlicher.

## Warum Menschen trotzdem dort leben

Flusstäler sind fruchtbar und gut erschlossen, Vulkanböden ertragreich, Küsten bringen Handel und Tourismus. Manche haben auch kein Geld, um wegzuziehen.

> Tipp: Bei Hochwasserwarnung nie in den Keller gehen. Die Tür lässt sich gegen das Wasser nicht mehr öffnen. Informiere dich über Radio oder eine Warn-App.

## Aufgaben
? Naturereignis oder Naturkatastrophe? Ein Vulkan bricht auf einer unbewohnten Insel aus.
! Naturereignis, denn niemand kommt zu Schaden.
? Worin unterscheiden sich Hurrikan und Tornado?
! Der Hurrikan entsteht über warmem Meer, ist Hunderte Kilometer breit und dauert Tage. Der Tornado entsteht an einer Gewitterwolke, ist meist nur einige Hundert Meter breit und dauert Minuten.
? Warum sterben bei gleich starken Beben in reichen Ländern oft weniger Menschen?
! Häuser sind stabiler gebaut, es gibt Übungen, schnelle Rettung und gute Krankenhäuser. Die Verwundbarkeit ist geringer.
? Wie verstärkt versiegelter Boden ein Hochwasser?
! Auf Asphalt und Beton kann Regen nicht versickern. Er fließt schnell in Kanäle und Flüsse, der Pegel steigt rascher.
? Nenne eine technische und eine natürliche Schutzmaßnahme gegen Hochwasser.
! Technisch: Deich oder Rückhaltebecken. Natürlich: Auen wieder überfluten lassen, damit der Fluss Platz hat.
? Du bist am Strand, und das Meer zieht sich plötzlich weit zurück. Was tust du?
! Sofort auf eine Anhöhe oder in ein hohes stabiles Gebäude laufen. Das kann ein Tsunami ankündigen.
? Sollten zerstörte Häuser am Fluss an derselben Stelle wieder aufgebaut werden? Nenne je ein Argument.
! Dafür: Heimat, Besitz, Versicherung zahlt oft nur am selben Ort. Dagegen: Gefahr für Menschen und erneute Kosten. Ein Kompromiss ist angepasstes Bauen ohne Wohnräume im Erdgeschoss.

## Karten
- Naturkatastrophe :: Naturereignis mit großem Schaden für Menschen
- Verwundbarkeit (Vulnerabilität) :: Wie leicht Menschen durch ein Ereignis zu Schaden kommen
- Tsunami :: Flutwelle, meist durch ein Seebeben
- Hurrikan, Taifun, Zyklon :: Namen für tropische Wirbelstürme in verschiedenen Meeren
- Bedingung für tropische Wirbelstürme :: Meerestemperatur über etwa 26 °C
- Schutz vor Hochwasser :: Auen, Rückhaltebecken, Deiche, weniger Versiegelung

# Meere und Polargebiete
id: meere-polargebiete
bereich: Mensch und Umwelt
stufe: 7-12
kurz: Meeresströmungen, Überfischung, Plastik und der Unterschied zwischen Arktis und Antarktis.
suche: Meer, Ozean, Golfstrom, Arktis, Antarktis, Meereis, Überfischung, Plastikmüll, Korallenbleiche, Versauerung, Nordwestpassage, Aquakultur, Tiefsee, Antarktisvertrag, Inuit
verwandt: geo/klimawandel, geo/kueste-gezeiten, geo/atmosphaerische-zirkulation, geo/ressourcen

71 Prozent der Erde sind Wasser. Eigentlich müsste sie *Meer* heißen.

## Das Meer als Klimaanlage

Wind und Unterschiede in Temperatur und Salzgehalt treiben **Strömungen** an. Der **Golfstrom** und seine Verlängerung, der *Nordatlantikstrom*, bringen Wärme nach Europa. Kaltes, salzreiches Wasser ist dichter, sinkt im Nordatlantik ab und fließt in der Tiefe zurück.

Die Ozeane haben über 90 Prozent der zusätzlichen Wärme des Klimawandels aufgenommen und etwa ein Viertel des CO₂, das wir ausstoßen.

## Arktis und Antarktis

| | Arktis (Norden) | Antarktis (Süden) |
|---|---|---|
| Was ist es? | gefrorenes **Meer**, von Land umgeben | **Kontinent**, von Meer umgeben |
| Eis | Meereis, wenige Meter dick | Eisschild, bis über 4 km dick |
| Tiere | Eisbär, Walross | Pinguine, Robben |
| Menschen | rund 4 Millionen, darunter Inuit und Samen | keine Bewohner, nur Forschung |
| Recht | Anrainerstaaten streiten um Gebiete | **Antarktisvertrag** (1959): nur friedliche Nutzung |

> Merke: Schmilzt **Meereis**, steigt der Meeresspiegel fast nicht, es schwimmt ja schon. Schmilzt **Landeis** in Grönland oder der Antarktis, steigt er.

**Rückkopplung:** Helles Eis wirft Sonnenlicht zurück (*Albedo*). Schmilzt es, nimmt dunkles Wasser mehr Wärme auf, und es schmilzt noch mehr.

## Bedrohtes Meer

- **Überfischung:** Mehr als ein Drittel der Fischbestände gilt als überfischt. Gegenmittel sind Fangquoten, Schutzgebiete und größere Maschen gegen **Beifang**.
- **Plastik:** Millionen Tonnen gelangen jedes Jahr ins Meer und zerfallen zu **Mikroplastik**.
- **Versauerung:** Gelöstes CO₂ senkt den pH-Wert. Muscheln und Korallen bilden schwerer Kalk.
- **Korallenbleiche:** Bei Hitze stoßen Korallen ihre Algen ab, verlieren Farbe und Nahrung.

## Wettlauf im Norden

Weniger Eis macht Seewege frei, etwa die **Nordostpassage** entlang Russlands, die kürzer ist als der Weg durch den Suezkanal. Auch Öl, Gas und seltene Metalle locken. Zugleich verlieren Inuit Jagdgebiete, und ein Ölunfall wäre im Eis kaum zu beherrschen.

> Fehler: Eisbären fressen keine Pinguine. Sie leben an entgegengesetzten Enden der Erde.

## Aufgaben
? Welches Gebiet ist ein Kontinent: Arktis oder Antarktis?
! Die Antarktis
? Ein Eiswürfel schmilzt im vollen Glas. Läuft es über? Übertrage das auf das Meereis.
! Nein, er verdrängt schon vorher sein Gewicht an Wasser. Auch schmelzendes Meereis hebt den Meeresspiegel fast nicht.
? Warum ist es in Norwegens Häfen im Winter eisfrei, in Labrador auf gleicher Breite nicht?
! Der Nordatlantikstrom bringt Norwegen warmes Wasser. Vor Labrador fließt ein kalter Strom nach Süden.
? Erkläre die Eis-Albedo-Rückkopplung in drei Schritten.
! Es wird wärmer, Eis schmilzt. Dunkles Wasser nimmt mehr Sonnenenergie auf. Dadurch wird es noch wärmer.
? Aquakultur entlastet wilde Fische. Stimmt das?
! Nur teilweise. Karpfen oder Muscheln brauchen kaum Fischfutter. Lachse werden auch mit Fischmehl aus Wildfang gefüttert, dazu kommen Abfälle und Medikamente im Wasser.
? Soll man in der Arktis Öl fördern? Nenne je zwei Argumente.
! Dafür: Arbeitsplätze und Einnahmen, weniger Abhängigkeit von anderen Lieferanten. Dagegen: hohes Unfallrisiko im Eis, zusätzliche Emissionen in einer Region, die sich besonders schnell erwärmt.

## Karten
- Arktis :: Gefrorenes Meer am Nordpol, von Land umgeben
- Antarktis :: Kontinent am Südpol mit dickem Eisschild
- Albedo :: Anteil des Lichts, den eine Fläche zurückwirft
- Beifang :: Ungewollt mitgefangene Tiere
- Korallenbleiche :: Korallen stoßen bei Hitze ihre Algen ab
- Antarktisvertrag :: 1959: nur friedliche Nutzung und Forschung
- Anteil des Meeres an der Erdoberfläche :: Etwa 71 Prozent

# Energieträger und Energiewende
id: energietraeger
bereich: Mensch und Umwelt
stufe: 8-13
kurz: Kohle, Gas, Wind und Sonne im Vergleich, der deutsche Strommix und die Streitpunkte der Energiewende.
suche: Energieträger, fossile Energie, erneuerbare Energien, Energiewende, Kohle, Erdgas, Erdöl, Windkraft, Solarenergie, Photovoltaik, Wasserkraft, Strommix, Netzausbau, Speicher
verwandt: geo/klimawandel, geo/strukturwandel-ruhrgebiet, physik/kernenergie, physik/energie-arbeit-leistung

Der Strom kommt aus der Steckdose. Woher er davor kommt, hat sich in Deutschland in 25 Jahren stark verändert.

## Zwei Gruppen

| | fossil | erneuerbar |
|---|---|---|
| Beispiele | Braunkohle, Steinkohle, Erdöl, Erdgas | Wind, Sonne, Wasser, Biomasse, Erdwärme |
| Entstehung | vor vielen Millionen Jahren aus Pflanzen und Kleinstlebewesen | erneuern sich ständig |
| Vorteil | gut speicherbar, jederzeit nutzbar | kaum CO₂ im Betrieb, keine Brennstoffkosten bei Wind und Sonne |
| Nachteil | CO₂, begrenzt, oft Importe | schwankend, Flächenbedarf |

Uran für die Kernenergie ist kein fossiler Brennstoff, aber ebenfalls begrenzt.

## Der deutsche Strom

2025 deckten erneuerbare Energien **55,1 Prozent** des Bruttostromverbrauchs. An der Stromerzeugung hatte Wind den größten Anteil mit rund einem Viertel, Photovoltaik kam auf 18 Prozent, Braunkohle auf etwa 15 Prozent.

> Fehler: Strom ist nicht gleich Energie. Bei der **Wärme** lag der erneuerbare Anteil 2025 nur bei 19 Prozent, im **Verkehr** bei 8 Prozent.

## Was die Energiewende braucht

- **Ausbau:** mehr Wind- und Solaranlagen
- **Netze:** Viel Wind weht im Norden, viel Industrie steht im Süden und Westen. Leitungen verbinden beides.
- **Speicher:** Batterien und Pumpspeicherwerke für Stunden, Wasserstoff für längere Zeit
- **Ersatzkraftwerke** für dunkle, windstille Wochen (*Dunkelflaute*)
- **Weniger Verbrauch:** gedämmte Häuser, Wärmepumpen, sparsame Geräte

## Worüber gestritten wird

| Streitpunkt | Pro | Kontra |
|---|---|---|
| Windräder in der Nähe | sauberer Strom, Einnahmen für Gemeinden | Landschaftsbild, Geräusche, Vogelschutz |
| Tempo | Klimaziele, weniger Importe | Kosten, überlastete Netze |
| Kohleausstieg | größter schneller Effekt beim CO₂ | Arbeitsplätze in der Lausitz und im Rheinland |

Nach dem Gesetz soll Deutschland spätestens **2038** aus der Kohle aussteigen, im Rheinland schon **2030**. Bis 2045 soll es treibhausgasneutral sein.

> Tipp: Ordne Argumente nach dem **Nachhaltigkeitsdreieck**: ökologisch, ökonomisch, sozial. Ein gutes Urteil berücksichtigt alle drei Seiten.

## Aufgaben
? Ordne fossil oder erneuerbar zu: Erdgas, Biogas, Braunkohle, Erdwärme, Erdöl.
! Fossil: Erdgas, Braunkohle, Erdöl. Erneuerbar: Biogas, Erdwärme.
? Warum reicht es nicht, einfach mehr Solaranlagen zu bauen?
! Nachts und im Winter liefern sie wenig. Man braucht Speicher, Netze und andere Quellen wie Wind, damit immer genug Strom da ist.
? Ein Windrad hat 5 MW Leistung und liefert im Jahr so viel, als liefe es 2.500 Stunden voll. Wie viel Strom ist das?
! $5\ \text{MW} \cdot 2500\ \text{h} = 12\,500$ MWh, also 12,5 Millionen kWh. Bei 3.500 kWh je Haushalt reicht das für rund 3.600 Haushalte.
? Ein Dorf streitet über fünf Windräder. Nenne je ein ökologisches, ökonomisches und soziales Argument.
! Ökologisch: spart CO₂, kann aber Vögel gefährden. Ökonomisch: Pacht und Steuereinnahmen. Sozial: Beteiligung der Bürger kann Streit verringern, Lärm kann belasten.

## Karten
- Fossile Energieträger :: Braunkohle, Steinkohle, Erdöl, Erdgas
- Anteil erneuerbarer Energien am deutschen Stromverbrauch 2025 :: Etwa 55 %
- Dunkelflaute :: Zeit mit wenig Wind und wenig Sonne
- Nachhaltigkeitsdreieck :: Ökologie, Ökonomie, Soziales
- Spätestes Jahr des Kohleausstiegs laut Gesetz :: 2038
- Warum neue Stromleitungen? :: Windstrom aus dem Norden muss zu Verbrauchern im Süden und Westen

# Klimawandel: Ursachen, Folgen, Maßnahmen
id: klimawandel
bereich: Mensch und Umwelt
stufe: 9-13
kurz: Treibhauseffekt, Belege für den Einfluss des Menschen, Kipppunkte sowie Klimaschutz und Anpassung im Vergleich.
suche: Treibhauseffekt, CO2, Erderwärmung, Pariser Abkommen, 1,5 Grad, Kipppunkte, Emissionshandel, Klimaschutz, Anpassung, Klimagerechtigkeit, Rückkopplung
verwandt: geo/atmosphaerische-zirkulation, geo/tropischer-regenwald, geo/entwicklung-disparitaeten

2024 war das wärmste Jahr seit Beginn der Messungen, rund 1,55 °C über dem Niveau von 1850 bis 1900. 2025 lag mit etwa 1,43 °C knapp darunter. Dass der Mensch die Ursache ist, bezeichnet der Weltklimarat als eindeutig.

## Der Treibhauseffekt

1. Kurzwelliges Sonnenlicht durchdringt die Atmosphäre und erwärmt die Erdoberfläche.
2. Die Erde strahlt Wärme als langwellige Infrarotstrahlung ab.
3. **Treibhausgase** nehmen einen Teil davon auf und strahlen ihn in alle Richtungen ab, auch zurück zur Erde.

Dieser **natürliche** Effekt ist lebenswichtig: Ohne ihn läge die mittlere Temperatur bei etwa −18 °C statt bei rund +15 °C. Der **menschengemachte** Anteil kommt hinzu.

| Gas | Wichtige Quellen |
|---|---|
| Kohlenstoffdioxid (CO₂) | Kohle, Öl, Gas, Zement, Entwaldung |
| Methan (CH₄) | Rinder, Reisanbau, Erdgaslecks, Deponien |
| Lachgas (N₂O) | Stickstoffdünger |

## Woher wissen wir, dass es der Mensch ist?

- Die CO₂-Konzentration stieg von rund 278 ppm (vor 1750) auf 426,8 ppm (2025). Eisbohrkerne zeigen: So hoch war sie seit mindestens 800 000 Jahren nicht.
- Kohlenstoff aus fossilen Quellen hat eine eigene Zusammensetzung der Isotope, die sich in der Luft nachweisen lässt.
- Die untere Atmosphäre erwärmt sich, die Stratosphäre kühlt ab. Bei einer stärkeren Sonne müssten sich beide erwärmen.

## Folgen

- häufigere und stärkere Hitzewellen, Starkregen und Dürren
- **Meeresspiegelanstieg** durch schmelzendes Landeis und Ausdehnung des wärmeren Wassers, zuletzt rund 4 mm im Jahr
- auftauender Dauerfrostboden, Verschiebung von Vegetationszonen, sterbende Korallenriffe
- Ernteausfälle, Gesundheitsschäden, Migration

**Rückkopplungen** verstärken den Prozess. Beispiel: Eis schmilzt, die dunklere Fläche nimmt mehr Wärme auf, noch mehr Eis schmilzt (**Eis-Albedo-Rückkopplung**). **Kipppunkte** sind Schwellen, nach deren Überschreiten sich ein System wie das Grönlandeis kaum umkehrbar verändert.

> Fehler: Schmelzendes **Meereis** hebt den Meeresspiegel praktisch nicht, denn es schwimmt schon. Entscheidend ist das Eis auf dem Land, etwa auf Grönland.

## Was tun?

**Klimaschutz** (Mitigation) senkt den Ausstoß, **Anpassung** (Adaptation) mildert die Folgen. Beides ist nötig.

Im **Pariser Abkommen** von 2015 vereinbarten die Staaten, die Erwärmung deutlich unter 2 °C zu halten und 1,5 °C anzustreben. Jeder Staat setzt sich sein Ziel selbst. Die EU will bis 2050 klimaneutral sein, Deutschland bis 2045. 2025 stieß Deutschland rund 649 Millionen Tonnen CO₂-Äquivalente aus, etwa 48 % weniger als 1990. Ziel für 2030 sind mindestens 65 % weniger.

| Instrument | Wirkung | Kritik |
|---|---|---|
| Ordnungsrecht (Verbote, Grenzwerte) | wirkt sicher | wenig flexibel |
| CO₂-Preis, Emissionshandel | senkt den Ausstoß dort, wo es am billigsten ist | trifft Ärmere härter ohne Ausgleich |
| Förderung | beschleunigt neue Technik | kostet Steuergeld |

**Klimagerechtigkeit:** Die Industrieländer haben den größten Teil des bisherigen Ausstoßes verursacht, viele Folgen treffen zuerst ärmere Länder.

## Aufgaben
? Berechne den Anstieg der CO₂-Konzentration von 278 auf 426,8 ppm in Prozent.
! $\frac{426{,}8 - 278}{278} = \frac{148{,}8}{278} \approx 0{,}535$. Der Anstieg beträgt rund 54 %.
? Ordne zu, Klimaschutz oder Anpassung: a) höhere Deiche, b) Windräder, c) Bäume in der Innenstadt.
! a) Anpassung. b) Klimaschutz. c) vor allem Anpassung, denn Schatten und Verdunstung kühlen. Das gebundene CO₂ ist im Vergleich gering.
? Deutschland will von 48 % (2025) auf 65 % Minderung (2030) kommen. Wie viele Prozentpunkte pro Jahr sind das? Vergleiche mit dem Durchschnitt seit 1990.
! Bis 2030: $(65 - 48) : 5 = 3{,}4$ Prozentpunkte im Jahr. Seit 1990: $48 : 35 \approx 1{,}4$ Prozentpunkte. Das Tempo muss sich also mehr als verdoppeln.
? „Deutschland verursacht nur rund 1,5 Prozent der weltweiten CO₂-Emissionen, also bringt Klimaschutz hier nichts.“ Beurteile.
! Der Anteil stimmt ungefähr. Viele Staaten haben aber jeweils kleine Anteile. Handeln sie alle nicht, bleibt ein großer Teil unvermindert. Außerdem liegt der Ausstoß pro Kopf über dem Weltdurchschnitt, hinzu kommen frühere Emissionen und importierte Güter. Deutschland kann zudem Technik entwickeln und Verhandlungen beeinflussen. Allein löst es das Problem trotzdem nicht.

## Karten
- Natürlicher Treibhauseffekt :: Hebt die mittlere Temperatur der Erde von etwa −18 °C auf rund +15 °C
- Wichtige Treibhausgase :: Wasserdampf, Kohlenstoffdioxid, Methan, Lachgas
- Eis-Albedo-Rückkopplung :: Weniger Eis, dunklere Fläche, mehr Erwärmung, noch weniger Eis
- Kipppunkt :: Schwelle, ab der sich ein System kaum umkehrbar verändert
- Mitigation und Adaptation :: Klimaschutz und Anpassung an die Folgen
- Pariser Abkommen :: 2015, deutlich unter 2 °C bleiben, 1,5 °C anstreben
- Warum steigt der Meeresspiegel? :: Landeis schmilzt und wärmeres Wasser dehnt sich aus

# Afrika südlich der Sahara
id: afrika
bereich: Humangeografie
stufe: 7-12
kurz: Ein Kontinent mit 54 Staaten: Landschaften, Städte, Rohstoffe, koloniale Grenzen und Chancen.
suche: Afrika, Subsahara, Sahel, Savanne, Nigeria, Lagos, Kenia, Südafrika, Kolonialismus, Rohstoffe, Coltan, Kakao, Bevölkerungswachstum, Megastadt, Terms of Trade, Klischees
verwandt: geo/entwicklung-disparitaeten, geo/bevoelkerung, geo/desertifikation, geschichte/entkolonialisierung, geschichte/imperialismus

*Sprechen Sie Afrikanisch?* Es gibt über 2 000 Sprachen auf dem Kontinent. Allein in Nigeria sind es rund 500.

## Größer als gedacht

Afrika hat **54 Staaten**, gut 1,5 Milliarden Menschen und ist rund 30 Millionen km² groß. USA, China, Indien und halb Europa passen zusammen hinein. Auf vielen Weltkarten wirkt es zu klein, weil die *Mercatorprojektion* Gebiete nahe den Polen vergrößert.

## Von Nord nach Süd

Die Klimazonen liegen fast spiegelbildlich zum Äquator: Regenwald in der Mitte, dann **Feucht-, Trocken- und Dornstrauchsavanne**, dann Wüste (Sahara, Namib), am Rand Winterregengebiete.

Der **Sahel** am Südrand der Sahara ist besonders von Dürre bedroht.

## Jung und städtisch

Etwa 60 Prozent der Menschen sind jünger als 25. Bis 2050 könnten nach UN-Schätzungen rund 2,5 Milliarden dort leben. **Lagos, Kinshasa, Kairo** sind Megastädte. Junge Bevölkerung ist eine Chance, *wenn* es Schulen und Arbeit gibt.

## Reich an Rohstoffen

| Land | Rohstoff |
|---|---|
| DR Kongo | Kobalt, Coltan, Kupfer |
| Nigeria, Angola | Erdöl |
| Côte d’Ivoire, Ghana | Kakao |
| Südafrika | Platin, Gold |

> Merke: **Rohstofffluch:** Trotz Schätzen bleiben viele Menschen arm, wenn wenige Eliten und Konzerne verdienen, Preise schwanken und die Verarbeitung anderswo stattfindet.

## Folgen der Kolonialzeit

Um 1914 beherrschten Europäer fast den ganzen Kontinent. Viele Grenzen wurden ohne Rücksicht auf die Bewohner gezogen, Bahnlinien führten von der Mine zum Hafen statt von Stadt zu Stadt. Das wirkt nach, erklärt aber nicht alles: Regierung, Handel und Klima zählen auch.

## Was sich bewegt

- **M-Pesa** aus Kenia: Bezahlen per Handy seit 2007, lange vor vielen Ländern Europas
- Kenia gewinnt den größten Teil seines Stroms aus erneuerbaren Quellen, vor allem Erdwärme.
- Die **Afrikanische Freihandelszone** (AfCFTA) soll Zölle zwischen den Staaten abbauen.
- **Nollywood**, Nigerias Filmindustrie, gehört nach der Zahl der Filme zu den größten der Welt.

> Fehler: Von *Afrika* sprechen, wenn du ein Land meinst. *In Afrika herrscht Krieg* ist so ungenau wie *In Europa regnet es*.

## Aufgaben
? Wie viele Staaten hat Afrika?
! 54 (von den Vereinten Nationen anerkannt)
? Ordne vom Äquator nach Norden: Wüste, Trockensavanne, Regenwald, Feuchtsavanne.
! Regenwald, Feuchtsavanne, Trockensavanne, Wüste
? Warum wirkt Afrika auf vielen Karten kleiner als es ist?
! Die Mercatorprojektion vergrößert Flächen nahe den Polen. Grönland wirkt fast so groß wie Afrika, ist aber etwa 14-mal kleiner.
? Erkläre den Rohstofffluch mit zwei Ursachen.
! Zum Beispiel Korruption, weil Einnahmen bei wenigen landen, und Abhängigkeit von schwankenden Weltmarktpreisen.
? Ghana exportiert Kakaobohnen und importiert Schokolade. Welches Problem steckt dahinter?
! Der größte Gewinn entsteht bei Verarbeitung und Verkauf, also außerhalb. Zölle auf verarbeitete Waren und fehlende Fabriken erschweren es, das zu ändern.
? Untersuche ein Spendenplakat mit einem weinenden Kind. Welches Afrikabild entsteht?
! Es zeigt Hilflosigkeit und verschweigt Alltag, Erfolge und Vielfalt. Der Betrachter erscheint als Retter. Es bringt Geld, verfestigt aber Vorurteile. Besser sind Menschen mit Namen, die selbst handeln.

## Karten
- Zahl der Staaten Afrikas :: 54
- Sahel :: Trockener Übergangsraum südlich der Sahara
- Rohstofffluch :: Reichtum an Rohstoffen, aber Armut der Bevölkerung
- M-Pesa :: Bezahlsystem per Handy aus Kenia
- Mercatorprojektion :: Winkeltreue Karte, vergrößert Flächen nahe den Polen
- Kobalt :: Rohstoff für Akkus, vor allem aus der DR Kongo

# USA: Wirtschaft und Raum
id: usa-raum
bereich: Humangeografie
stufe: 8-12
kurz: Großlandschaften, Sun Belt, Silicon Valley, Agrobusiness und die typische Stadt in den USA.
suche: USA, Nordamerika, Manufacturing Belt, Rust Belt, Sun Belt, Silicon Valley, Agrobusiness, Great Plains, Suburb, Edge City, Tornado, Fracking, CBD, Rocky Mountains
verwandt: englisch/usa, geo/stadtentwicklung, geo/landwirtschaft, geo/strukturwandel-ruhrgebiet

Detroit war die Stadt der Autos und hatte 1950 rund 1,85 Millionen Einwohner. Heute sind es etwa ein Drittel davon. Zur selben Zeit wuchs Phoenix mitten in der Wüste.

## Natur von West nach Ost

**Küstengebirge, Rocky Mountains, Great Plains** (trocken) und **Central Lowlands** (feuchter), **Appalachen, Küstenebene.**

Weil kein Gebirge quer liegt, stoßen kalte Luft aus Kanada und warme aus dem Golf ungebremst aufeinander. In der **Tornado Alley** entstehen so mehr Tornados als irgendwo sonst. Kalte Einbrüche im Winter heißen *Blizzards*.

Der **100. Längengrad** galt lange als Grenze: Westlich davon reicht der Regen kaum für Ackerbau ohne Bewässerung.

## Vom Rust Belt zum Sun Belt

| | Rust Belt | Sun Belt |
|---|---|---|
| Lage | Große Seen, Nordosten | Süden und Westen |
| Früher | *Manufacturing Belt*: Kohle, Stahl, Autos | wenig Industrie |
| Heute | Schrumpfen, teils Neuanfang mit Medizin, Bildung | Wachstum: IT, Raumfahrt, Rüstung, Öl |
| Gründe | alte Fabriken, Konkurrenz, Automatisierung | billiges Land, niedrige Steuern, Sonne, Zuwanderung |

Das **Silicon Valley** bei San Francisco lebt von der Nähe zur Universität Stanford, von Risikokapital und davon, dass Fachleute schnell wechseln und Ideen mitnehmen. So etwas heißt **Cluster**.

## Agrobusiness

Landwirtschaft als Industrie: riesige Flächen, Maschinen, Gentechnik, Verträge mit Konzernen. **Feedlots** mästen Zehntausende Rinder. Große Exporte sind Mais und Soja. Folgen sind Erosion, Nitrat im Grundwasser und das Leeren des **Ogallala-Aquifers**, eines riesigen Grundwasserspeichers.

## Die Stadt

- **CBD (Downtown):** Hochhäuser, Büros
- **Übergangszone:** Lager, ärmere Viertel, teils aufgewertet (*Gentrifizierung*)
- **Suburbs:** Einfamilienhäuser, weit ausgedehnt, ohne Auto kaum erreichbar
- **Edge Cities:** Büros und Einkaufszentren am Autobahnkreuz

Straßen verlaufen oft im **Schachbrettmuster**. Menschen wohnen nach Einkommen und Herkunft häufig getrennt (**Segregation**), auch als Folge früherer Diskriminierung bei Krediten (*Redlining*).

> Fehler: *Rust Belt gleich tot.* Pittsburgh lebte vom Stahl und ist heute für Medizin und Robotik bekannt.

## Aufgaben
? Nenne die Großlandschaften von West nach Ost.
! Küstengebirge, Rocky Mountains, Great Plains, Central Lowlands, Appalachen, Küstenebene
? Warum gibt es in den USA so viele Tornados?
! Kalte, trockene Luft aus dem Norden trifft auf feuchtwarme vom Golf. Kein Querriegel aus Gebirge trennt sie.
? Nenne drei Standortvorteile des Sun Belt.
! Zum Beispiel günstiges Bauland, niedrige Steuern, Arbeitskräfte durch Zuwanderung, mildes Klima.
? Vergleiche den Rust Belt mit dem Ruhrgebiet.
! Beide lebten von Kohle und Stahl und verloren Arbeitsplätze. Im Ruhrgebiet lenkte der Staat den Wandel stärker, mit Universitäten und sozialer Absicherung. In den USA zogen mehr Menschen einfach weg.
? Warum ist Bewässerung über den Ogallala-Aquifer nicht nachhaltig?
! Es wird viel mehr Wasser entnommen, als durch Niederschlag nachkommt. Das Wasser hat sich über Jahrtausende gesammelt.
? Erkläre, warum Firmen ins teure Silicon Valley ziehen.
! Der Vorteil der Nähe überwiegt: Fachkräfte, Geldgeber, Forschung und Partner sind vor Ort, Wissen verbreitet sich schnell.

## Karten
- Rust Belt :: Alte Industrieregion im Nordosten, geprägt von Strukturwandel
- Sun Belt :: Wachstumsregion im Süden und Westen
- Cluster :: Räumliche Ballung verwandter Firmen und Einrichtungen
- CBD :: Central Business District, Geschäftszentrum
- Agrobusiness :: Industriell betriebene Landwirtschaft
- Edge City :: Büro- und Einkaufszentrum am Stadtrand

# Bevölkerungsentwicklung und demografischer Übergang
id: bevoelkerung
bereich: Humangeografie
stufe: 9-13
kurz: Wachstum und Alterung verstehen: fünf Phasen, Bevölkerungspyramiden, wichtige Raten und das Beispiel Deutschland.
suche: demografischer Übergang, Geburtenrate, Sterberate, Fertilitätsrate, Bevölkerungspyramide, Überalterung, Weltbevölkerung, Migration, demografischer Wandel
verwandt: politik/sozialstaat, geo/entwicklung-disparitaeten, geo/stadtentwicklung

Rund 8,3 Milliarden Menschen leben 2026 auf der Erde. Während manche Länder in wenigen Jahrzehnten doppelt so viele Einwohner haben werden, schrumpfen andere. Ein einfaches Modell hilft, beides zu verstehen.

## Wichtige Größen

- **Geburtenrate** und **Sterberate:** Geburten oder Todesfälle je 1000 Einwohner und Jahr
- **Natürliches Wachstum:** Geburtenrate minus Sterberate
- **Wanderungssaldo:** Zuzüge minus Fortzüge
- **Fertilitätsrate** (zusammengefasste Geburtenziffer): Kinder, die eine Frau statistisch bekommt. Für eine ohne Wanderung stabile Bevölkerung sind in Industrieländern etwa **2,1** nötig (**Ersatzniveau**).

## Das Modell des demografischen Übergangs

```svg Fünf Phasen des demografischen Übergangs (Modell)
<svg viewBox="0 0 560 290">
<path class="s-line" fill="none" d="M50 20V230H545"/>
<path class="s-dash" d="M148.0 25V230"/>
<path class="s-dash" d="M246.0 25V230"/>
<path class="s-dash" d="M344.0 25V230"/>
<path class="s-dash" d="M442.0 25V230"/>
<path class="s-c" stroke="none" opacity=".5" d="M50.0 49.6L59.8 49.6L69.6 49.6L79.4 49.6L89.2 49.6L99.0 49.6L108.8 49.7L118.6 49.7L128.4 49.7L138.2 49.8L148.0 49.8L157.8 49.9L167.6 50.0L177.4 50.2L187.2 50.4L197.0 50.7L206.8 51.1L216.6 51.7L226.4 52.6L236.2 53.7L246.0 55.3L255.8 57.4L265.6 60.3L275.4 64.1L285.2 69.0L295.0 75.3L304.8 83.0L314.6 92.3L324.4 102.8L334.2 114.1L344.0 125.9L353.8 137.2L363.6 147.7L373.4 157.0L383.2 164.7L393.0 171.0L402.8 175.9L412.6 179.7L422.4 182.6L432.2 184.7L442.0 186.3L451.8 187.4L461.6 188.3L461.6 183.8L451.8 183.8L442.0 183.8L432.2 183.7L422.4 183.7L412.6 183.7L402.8 183.6L393.0 183.6L383.2 183.5L373.4 183.4L363.6 183.2L353.8 183.0L344.0 182.6L334.2 182.2L324.4 181.5L314.6 180.7L304.8 179.5L295.0 177.9L285.2 175.7L275.4 172.7L265.6 168.9L255.8 163.9L246.0 157.6L236.2 150.1L226.4 141.3L216.6 131.5L206.8 121.1L197.0 110.7L187.2 100.9L177.4 92.1L167.6 84.6L157.8 78.3L148.0 73.3L138.2 69.5L128.4 66.5L118.6 64.3L108.8 62.7L99.0 61.5L89.2 60.7L79.4 60.0L69.6 59.6L59.8 59.2L50.0 59.0Z"/>
<path class="s-la" fill="none" d="M50.0 49.6L59.8 49.6L69.6 49.6L79.4 49.6L89.2 49.6L99.0 49.6L108.8 49.7L118.6 49.7L128.4 49.7L138.2 49.8L148.0 49.8L157.8 49.9L167.6 50.0L177.4 50.2L187.2 50.4L197.0 50.7L206.8 51.1L216.6 51.7L226.4 52.6L236.2 53.7L246.0 55.3L255.8 57.4L265.6 60.3L275.4 64.1L285.2 69.0L295.0 75.3L304.8 83.0L314.6 92.3L324.4 102.8L334.2 114.1L344.0 125.9L353.8 137.2L363.6 147.7L373.4 157.0L383.2 164.7L393.0 171.0L402.8 175.9L412.6 179.7L422.4 182.6L432.2 184.7L442.0 186.3L451.8 187.4L461.6 188.3L471.4 188.9L481.2 189.3L491.0 189.6L500.8 189.8L510.6 190.0L520.4 190.1L530.2 190.2L540.0 190.2"/>
<path class="s-lb" fill="none" d="M50.0 59.0L59.8 59.2L69.6 59.6L79.4 60.0L89.2 60.7L99.0 61.5L108.8 62.7L118.6 64.3L128.4 66.5L138.2 69.5L148.0 73.3L157.8 78.3L167.6 84.6L177.4 92.1L187.2 100.9L197.0 110.7L206.8 121.1L216.6 131.5L226.4 141.3L236.2 150.1L246.0 157.6L255.8 163.9L265.6 168.9L275.4 172.7L285.2 175.7L295.0 177.9L304.8 179.5L314.6 180.7L324.4 181.5L334.2 182.2L344.0 182.6L353.8 183.0L363.6 183.2L373.4 183.4L383.2 183.5L393.0 183.6L402.8 183.6L412.6 183.7L422.4 183.7L432.2 183.7L442.0 183.8L451.8 183.8L461.6 183.8L471.4 183.8L481.2 183.8L491.0 183.8L500.8 183.8L510.6 183.8L520.4 183.8L530.2 183.8L540.0 183.8"/>
<text class="s-tm" x="44" y="190.0" text-anchor="end">10</text>
<text class="s-tm" x="44" y="146.0" text-anchor="end">20</text>
<text class="s-tm" x="44" y="102.0" text-anchor="end">30</text>
<text class="s-tm" x="44" y="58.0" text-anchor="end">40</text>
<text class="s-tb" x="99.0" y="250" text-anchor="middle">Phase 1</text>
<text class="s-tb" x="197.0" y="250" text-anchor="middle">Phase 2</text>
<text class="s-tb" x="295.0" y="250" text-anchor="middle">Phase 3</text>
<text class="s-tb" x="393.0" y="250" text-anchor="middle">Phase 4</text>
<text class="s-tb" x="491.0" y="250" text-anchor="middle">Phase 5</text>
<text class="s-t" x="249.9" y="38.6">Geburten</text><text class="s-t" x="152.9" y="177.2">Sterbefälle</text><text class="s-tm" x="255.8" y="115.6">Wachstum</text>
<text class="s-tm" x="56" y="16">je 1000 Einwohner und Jahr</text><text class="s-tm" x="545" y="278" text-anchor="end">Zeit</text></svg>
```

1. **Vortransformation:** beide Raten hoch, Bevölkerung fast gleichbleibend
2. **Frühtransformation:** Die Sterberate sinkt durch bessere Ernährung, Hygiene und Medizin. Die Geburtenrate bleibt hoch.
3. **Mitteltransformation:** Die Geburtenrate beginnt zu fallen, der Abstand und damit das Wachstum sind am größten.
4. **Spättransformation:** Die Geburtenrate sinkt stark, das Wachstum lässt nach.
5. **Posttransformation:** beide Raten niedrig, teils mehr Todesfälle als Geburten

Warum sinken die Geburten später? Kinder gelten zunächst als Arbeitskräfte und Absicherung im Alter. Erst mit Bildung, vor allem von Frauen, sinkender Kindersterblichkeit, Zugang zu Verhütung und sozialer Sicherung ändert sich das.

> Fehler: Das Modell beschreibt, was in Europa geschah. Es ist kein Naturgesetz. Viele Länder durchlaufen die Phasen heute schneller, und Migration, Kriege oder Seuchen kommen gar nicht vor.

## Bevölkerungspyramiden

| Form | Bedeutung | Typisch für |
|---|---|---|
| Pyramide mit breiter Basis | viele Kinder, geringe Lebenserwartung | Niger, Mali |
| Glocke | Geburten etwa gleichbleibend | Länder im Übergang |
| Urne | schmale Basis, viele Ältere | Deutschland, Japan |

## Weltweit und in Deutschland

Die Vereinten Nationen erwarten in ihrer Prognose von 2024, dass die Weltbevölkerung Mitte der 2080er-Jahre mit rund **10,3 Milliarden** ihren Höchststand erreicht. Die Fertilitätsrate liegt weltweit bei etwa 2,25. Um 1960 waren es rund 5 Kinder je Frau.

In Deutschland starben 2025 rund 352 000 Menschen mehr, als geboren wurden. Zuwanderung glich das nicht aus. Die Zahl der Einwohner sank auf 83,5 Millionen, die Geburtenziffer auf 1,32. Die Folgen betreffen Rente, Pflege, Arbeitsmarkt und schrumpfende Regionen.

## Aufgaben
? Ein Land hat eine Geburtenrate von 35 ‰ und eine Sterberate von 7 ‰. Berechne das natürliche Wachstum in Prozent und die Verdopplungszeit mit der Faustformel $70 : p$.
! $35 - 7 = 28$ je 1000, also 2,8 %. $70 : 2{,}8 = 25$. Bei gleichbleibendem Wachstum verdoppelt sich die Bevölkerung in etwa 25 Jahren.
? In Deutschland wurden 2025 rund 654 000 Kinder geboren, 352 000 weniger als Menschen starben. Der Wanderungssaldo lag bei +235 000. Wie viele Menschen starben, und wie änderte sich die Bevölkerung nach dieser Rechnung?
! Gestorben sind rund $654\,000 + 352\,000 = 1\,006\,000$ Menschen. Änderung: $-352\,000 + 235\,000 = -117\,000$. Die amtliche Statistik nennt rund −110 000, die kleine Differenz entsteht durch Korrekturen der Melderegister.
? Warum wächst eine Bevölkerung noch jahrzehntelang weiter, wenn die Fertilitätsrate schon auf 2,1 gesunken ist?
! Durch frühere hohe Geburtenzahlen gibt es sehr viele junge Menschen, die erst noch Eltern werden. Auch mit nur zwei Kindern je Paar kommen mehr Kinder zur Welt, als Ältere sterben. Man nennt das demografisches Trägheitsmoment.
? Nenne zwei Folgen der Alterung für eine ländliche Gemeinde und je eine Maßnahme.
! Schulen und Läden verlieren Kunden und schließen: Mehrzweckhäuser und mobile Angebote können Versorgung sichern. Ärzte fehlen, während der Bedarf an Pflege steigt: Zuschüsse für Praxen, Telemedizin und Rufbusse helfen. Beides kostet pro Kopf mehr, weil weniger Menschen die Einrichtungen nutzen.

## Karten
- Demografischer Übergang :: Wandel von hohen zu niedrigen Geburten- und Sterberaten in fünf Phasen
- Ersatzniveau :: Etwa 2,1 Kinder je Frau
- Phase mit dem stärksten Wachstum :: Übergang von Phase 2 zu 3: Sterberate niedrig, Geburtenrate noch hoch
- Natürliche Wachstumsrate :: Geburtenrate minus Sterberate
- Urnenform der Bevölkerungspyramide :: Wenige Kinder, viele Ältere, schrumpfende Bevölkerung
- Geburtenziffer in Deutschland 2025 :: 1,32 Kinder je Frau
- Faustformel für die Verdopplungszeit :: 70 geteilt durch die Wachstumsrate in Prozent

# Stadtentwicklung und Verstädterung
id: stadtentwicklung
bereich: Humangeografie
stufe: 10-13
kurz: Stadtmodelle, Megastädte, Segregation und Gentrifizierung, dazu Leitbilder für eine nachhaltige Stadt.
suche: Urbanisierung, Megacity, Metropolisierung, Gentrifizierung, Segregation, Suburbanisierung, Slum, Stadtmodelle, Burgess, nachhaltige Stadt, Primatstadt
verwandt: geo/bevoelkerung, geo/strukturwandel-ruhrgebiet, geo/entwicklung-disparitaeten

1950 lebte nach Angaben der Vereinten Nationen ein Fünftel der Menschheit in Großstädten und größeren Städten, 2025 waren es 45 Prozent. Zählt man kleinere Städte und Vororte mit, lebt der weit größere Teil in städtischen Gebieten. Wie Städte wachsen, entscheidet über Wohlstand und Umwelt.

## Begriffe

- **Verstädterung:** Wachstum des Anteils der Stadtbewohner. Der **Verstädterungsgrad** gibt diesen Anteil in Prozent an.
- **Urbanisierung:** Ausbreitung städtischer Lebensweise, auch auf dem Land
- **Megastadt:** ab 10 Millionen Einwohnern. 1975 gab es 8, 2025 waren es 33, davon 19 in Asien. Die größten sind Jakarta, Dhaka und Tokio.
- **Primatstadt:** Eine Stadt überragt alle anderen eines Landes an Größe und Bedeutung, etwa Bangkok.

Städte wachsen durch Geburtenüberschuss, Zuwanderung und Eingemeindung. Vom Land vertreiben Armut und fehlende Arbeit (**Push-Faktoren**), in die Stadt ziehen Jobs, Schulen und Krankenhäuser (**Pull-Faktoren**).

## Modelle der Stadtstruktur

```svg Drei klassische Modelle der amerikanischen Stadtforschung (vereinfacht)
<svg viewBox="0 0 560 250">
<circle class="s-paper" cx="95" cy="110" r="85"/>
<circle class="s-line" cx="95" cy="110" r="85" fill="none"/>
<circle class="s-a" cx="95" cy="110" r="65"/>
<circle class="s-b" cx="95" cy="110" r="45"/>
<circle class="s-c" cx="95" cy="110" r="28"/>
<circle class="s-d" cx="95" cy="110" r="13"/>
<path class="s-paper" d="M280 110L365.0 110.0A85 85 0 0 0 340.1 49.9Z"/>
<path class="s-c" d="M280 110L340.1 49.9A85 85 0 0 0 287.4 25.3Z"/>
<path class="s-b" d="M280 110L287.4 25.3A85 85 0 0 0 206.4 67.5Z"/>
<path class="s-c" d="M280 110L206.4 67.5A85 85 0 0 0 196.3 124.8Z"/>
<path class="s-a" d="M280 110L196.3 124.8A85 85 0 0 0 272.6 194.7Z"/>
<path class="s-c" d="M280 110L272.6 194.7A85 85 0 0 0 322.5 183.6Z"/>
<path class="s-b" d="M280 110L322.5 183.6A85 85 0 0 0 365.0 110.0Z"/>
<circle class="s-line" fill="none" cx="280" cy="110" r="85"/><circle class="s-d" cx="280" cy="110" r="16"/>
<rect class="s-paper" x="385" y="25" width="165" height="170" rx="24"/><rect class="s-line" x="385" y="25" width="165" height="170" rx="24" fill="none"/>
<circle class="s-d" cx="440" cy="85" r="17"/>
<circle class="s-c" cx="485" cy="70" r="20"/>
<circle class="s-b" cx="425" cy="130" r="24"/>
<circle class="s-a" cx="490" cy="125" r="26"/>
<circle class="s-d" cx="520" cy="65" r="9"/>
<circle class="s-c" cx="470" cy="175" r="14"/>
<circle class="s-b" cx="525" cy="165" r="15"/>
<circle class="s-d" cx="410" cy="60" r="8"/>
<text class="s-tb" x="95" y="215" text-anchor="middle">Ringe (Burgess)</text>
<text class="s-tb" x="280" y="215" text-anchor="middle">Sektoren (Hoyt)</text>
<text class="s-tb" x="467" y="215" text-anchor="middle">Mehrere Kerne</text>
<rect class="s-d" x="10" y="230" width="13" height="13"/><text class="s-tm" x="28" y="241">Zentrum</text>
<rect class="s-c" x="105" y="230" width="13" height="13"/><text class="s-tm" x="123" y="241">Gewerbe, Industrie</text>
<rect class="s-b" x="265" y="230" width="13" height="13"/><text class="s-tm" x="283" y="241">einfaches Wohnen</text>
<rect class="s-a" x="415" y="230" width="13" height="13"/><text class="s-tm" x="433" y="241">mittleres Wohnen</text>
</svg>
```

- **Ringmodell** (Burgess 1925): Die Stadt wächst vom Zentrum nach außen, Zuwanderer beginnen innen und ziehen mit sozialem Aufstieg nach außen.
- **Sektorenmodell** (Hoyt 1939): Nutzungen breiten sich entlang von Verkehrsachsen keilförmig aus.
- **Mehrkernemodell** (Harris und Ullman 1945): Es gibt mehrere Zentren, etwa Hafen, Flughafen und Universität.

> Tipp: Modelle vereinfachen. Frag in der Klausur, was der Plan einer wirklichen Stadt mit dem Modell gemeinsam hat und wo Geschichte, Relief oder Planung es durchbrechen.

## Prozesse in Städten der Industrieländer

1. **Suburbanisierung:** Bevölkerung und Betriebe ziehen ins Umland. Folgen sind Pendlerverkehr und Flächenverbrauch.
2. **Reurbanisierung:** Die Kernstadt gewinnt wieder Einwohner.
3. **Segregation:** Gruppen leben räumlich getrennt, nach Einkommen, Alter oder Herkunft.
4. **Gentrifizierung:** Ein günstiges Viertel wird erst von Studierenden und Kreativen entdeckt, dann saniert und aufgewertet. Mieten steigen, bisherige Bewohner werden verdrängt.

## Megastädte im globalen Süden

Wächst eine Stadt schneller als Wohnungen und Leitungen, entstehen **informelle Siedlungen** ohne gesicherte Rechte und mit schlechter Versorgung. Viele arbeiten im **informellen Sektor**, etwa als Straßenhändler ohne Vertrag. Diese Viertel sind aber auch Orte von Selbsthilfe und Wirtschaft. Statt Abriss gilt heute oft die **Aufwertung vor Ort** mit Wasser, Wegen und Rechtstiteln als sinnvoller.

## Leitbild nachhaltige Stadt

Angestrebt werden **kompakte Städte der kurzen Wege** mit gemischter Nutzung, gutem Nahverkehr und Grünflächen, die kühlen und Regen aufnehmen (**Schwammstadt**). Zielkonflikte bleiben: Dichte spart Fläche, kann aber Grün und Frischluft kosten.

## Aufgaben
? Ein Land hat 40 Millionen Einwohner, davon 26 Millionen in Städten. Berechne den Verstädterungsgrad.
! $\frac{26}{40} = 0{,}65$, also 65 %.
? Bringe in die Reihenfolge einer Gentrifizierung: Luxussanierung, Zuzug von Studierenden, Verdrängung, neue Cafés und Galerien, niedrige Mieten.
! Niedrige Mieten, Zuzug von Studierenden, neue Cafés und Galerien, Luxussanierung, Verdrängung.
? Erkläre den Unterschied zwischen Verstädterung in Europa im 19. Jahrhundert und heute in vielen Ländern des globalen Südens.
! In Europa zog die wachsende Industrie Arbeitskräfte an. Heute wachsen viele Städte schneller als ihr Angebot an festen Arbeitsplätzen, stärker durch Geburtenüberschuss und Druck auf dem Land. Deshalb spielen informeller Sektor und informelle Siedlungen eine größere Rolle.
? Soll eine Stadt den Abriss alter, billiger Wohnungen für einen Park genehmigen? Nenne Kriterien.
! Ökologisch verbessert ein Park Klima und Regenaufnahme. Sozial gehen günstige Wohnungen verloren, ohne Ersatz droht Verdrängung. Wirtschaftlich steigt der Wert der Umgebung, was Mieten zusätzlich treibt. Vertretbar wäre der Plan nur mit bezahlbarem Ersatz in der Nähe und Beteiligung der Bewohner.

## Karten
- Verstädterungsgrad :: Anteil der Stadtbevölkerung an der Gesamtbevölkerung
- Megastadt :: Stadt mit mindestens 10 Millionen Einwohnern
- Segregation :: Räumliche Trennung von Bevölkerungsgruppen in der Stadt
- Gentrifizierung :: Aufwertung eines Viertels mit Verdrängung ärmerer Bewohner
- Suburbanisierung :: Verlagerung von Bevölkerung und Betrieben ins Umland
- Push- und Pull-Faktoren :: Abstoßende Gründe am Herkunftsort, anziehende am Zielort
- Schwammstadt :: Stadt, die Regenwasser aufnimmt, speichert und zur Kühlung nutzt

# Entwicklung und globale Ungleichheit
id: entwicklung-disparitaeten
bereich: Humangeografie
stufe: 9-13
kurz: Wie man Entwicklung misst, warum Länder arm bleiben und was Zusammenarbeit leisten kann.
suche: HDI, Entwicklungsland, globaler Süden, BNE, Modernisierungstheorie, Dependenztheorie, SDG, Nachhaltigkeitsziele, Terms of Trade, fairer Handel, Armut
verwandt: geschichte/imperialismus, geo/bevoelkerung, geo/klimawandel

Ein Kind in Island kann mit mehr als 80 Lebensjahren rechnen, eines in manchen Ländern südlich der Sahara mit weniger als 60. Wie kommen solche Unterschiede zustande, und womit misst man sie überhaupt?

## Entwicklung messen

Das **Bruttonationaleinkommen (BNE) pro Kopf** ist leicht zu vergleichen, sagt aber nichts über Verteilung, Gesundheit, Schattenwirtschaft oder Umwelt. Umfassender ist der **Human Development Index (HDI)** der Vereinten Nationen. Er verbindet drei Bereiche:

1. **Gesundheit:** Lebenserwartung bei der Geburt
2. **Bildung:** tatsächliche und zu erwartende Schuljahre
3. **Lebensstandard:** BNE pro Kopf in Kaufkraft

Jeder Bereich wird auf einen Wert zwischen 0 und 1 umgerechnet, der HDI ist ihr geometrisches Mittel. Ab 0,800 gilt die Entwicklung als sehr hoch, unter 0,550 als gering. Im Bericht von 2026 steht Island mit 0,975 vorn, Deutschland liegt mit 0,963 auf Rang 6.

> Merke: Durchschnittswerte verdecken Unterschiede **innerhalb** eines Landes, zwischen Stadt und Land, Arm und Reich, Frauen und Männern. Man nennt solche Ungleichheiten **Disparitäten**.

Als extrem arm gilt nach der Weltbank, wer weniger als 3 Dollar Kaufkraft am Tag hat. 2024 betraf das rund 824 Millionen Menschen, etwa jeden Zehnten.

Statt „Entwicklungsland“ sagt man heute oft **globaler Süden**. Das ist keine Himmelsrichtung, sondern beschreibt eine benachteiligte Stellung in der Weltwirtschaft.

## Warum sind Länder arm? Zwei Theorien

| | Modernisierungstheorie | Dependenztheorie |
|---|---|---|
| Ursache | innere Gründe: fehlendes Kapital, Traditionen, schwache Institutionen | äußere Gründe: Kolonialismus, ungleicher Handel, Abhängigkeit |
| Weg | Aufholen nach dem Vorbild der Industrieländer | gerechtere Weltwirtschaft, eigene Industrie |
| Kritik | setzt den westlichen Weg als Maßstab, blendet Kolonialgeschichte aus | erklärt den Aufstieg etwa Südkoreas schlecht, unterschätzt innere Ursachen |

Heute verbindet man meist mehrere Ursachen: Geschichte, Institutionen, Korruption und Kriege, Lage, Klima und Handelsregeln.

## Ungleicher Handel

Viele Länder führen Rohstoffe aus und Fertigwaren ein. Die **Terms of Trade** vergleichen Ausfuhr- mit Einfuhrpreisen:

$$ \text{Terms of Trade} = \frac{\text{Index der Exportpreise}}{\text{Index der Importpreise}} \cdot 100 $$

Fallen sie, muss ein Land mehr Kaffee verkaufen, um dieselbe Maschine zu kaufen. Wer von einem einzigen Rohstoff abhängt, ist Preisschwankungen ausgeliefert.

## Was hilft?

- **Entwicklungszusammenarbeit:** Hilfe zur Selbsthilfe, Bildung, Gesundheit, Infrastruktur. Kritisch sind Abhängigkeit, Korruption und Eigeninteressen der Geber.
- **Mikrokredite** und Förderung von Frauen
- **Fairer Handel:** Mindestpreise und Prämien für Erzeuger, bisher mit kleinem Marktanteil
- **Schuldenerlass** und Abbau von Handelshürden

Seit 2015 gelten die 17 **Ziele für nachhaltige Entwicklung (SDGs)** der Vereinten Nationen für alle Länder, auch für reiche. Bis 2030 werden viele davon nach heutigem Stand verfehlt.

## Aufgaben
? Land A hat ein hohes BNE pro Kopf durch Öl, aber eine niedrige Schulbesuchsdauer. Land B ist ärmer, hat aber gute Schulen und Krankenhäuser. Welches kann den höheren HDI haben?
! Land B. Einkommen ist nur einer von drei Bereichen. Beim geometrischen Mittel zieht ein sehr schwacher Bereich den Gesamtwert besonders stark nach unten.
? Berechne einen vereinfachten HDI aus den Teilwerten 0,85 (Gesundheit), 0,72 (Bildung) und 0,70 (Einkommen).
! $\sqrt[3]{0{,}85 \cdot 0{,}72 \cdot 0{,}70} = \sqrt[3]{0{,}4284} \approx 0{,}754$. Das entspricht einer hohen Entwicklung (0,700 bis 0,799).
? Die Exportpreise eines Landes steigen um 10 %, die Importpreise um 25 %. Berechne die Terms of Trade und deute sie.
! $\frac{110}{125} \cdot 100 = 88$. Der Wert ist von 100 auf 88 gefallen. Für dieselbe Menge an Exporten bekommt das Land 12 % weniger Importgüter.
? Beurteile die Kleiderspende als Entwicklungshilfe.
! In akuter Not hilft sie schnell. Als Dauerlösung kann billige Altkleidung einheimische Schneidereien und Textilbetriebe verdrängen, schafft aber auch Arbeit im Handel und günstige Ware für Kunden. Nachhaltiger sind Maßnahmen, die Produktion und Ausbildung im Land stärken.

## Karten
- HDI :: Index aus Lebenserwartung, Bildung und Einkommen, zwischen 0 und 1
- Disparitäten :: Räumliche oder soziale Ungleichheiten
- Modernisierungstheorie :: Armut hat vor allem innere Ursachen, Weg ist das Aufholen
- Dependenztheorie :: Armut ist Folge äußerer Abhängigkeit
- Terms of Trade :: Verhältnis der Exportpreise zu den Importpreisen
- SDGs :: 17 Ziele für nachhaltige Entwicklung der Vereinten Nationen bis 2030
- Extreme Armut nach der Weltbank :: Weniger als 3 Dollar Kaufkraft am Tag

# Indien: Vielfalt und Aufbruch
id: indien
bereich: Humangeografie
stufe: 8-12
kurz: Monsun, Megastädte, IT-Branche und Kastenwesen: das bevölkerungsreichste Land der Erde verstehen.
suche: Geografie, Erdkunde, Indien, Monsun, Bengaluru, Mumbai, Kastensystem, Slum, Dharavi, Grüne Revolution, IT, Schwellenland, Ganges, Himalaya, Hindi
verwandt: geo/china, geo/bevoelkerung, geo/atmosphaerische-zirkulation, religion/hinduismus-und-buddhismus

Indien hat 2023 China überholt. Mit über 1,4 Milliarden Menschen ist es das bevölkerungsreichste Land der Erde.

## Der Raum

- **Himalaya** im Norden: Hier schiebt sich die indische Platte unter die eurasische.
- **Ganges-Ebene:** fruchtbar, sehr dicht besiedelt
- **Hochland von Dekkan** im Süden
- **Wüste Thar** an der Grenze zu Pakistan

## Der Monsun

| | Sommermonsun | Wintermonsun |
|---|---|---|
| Zeit | etwa Juni bis September | etwa Dezember bis Februar |
| Richtung | vom Meer zum Land (Südwest) | vom Land zum Meer (Nordost) |
| Wetter | starker Regen | meist trocken |

Im Sommer heizt sich das Land stärker auf als das Meer. Warme Luft steigt auf, feuchte Meeresluft strömt nach. Kommt der Regen zu spät, drohen Dürre und Missernten, kommt zu viel, Überschwemmungen.

## Wirtschaft: zwei Geschwindigkeiten

In **Bengaluru** (Bangalore) arbeiten Hunderttausende in der IT. Gründe: viele gut ausgebildete Menschen, Englisch, niedrigere Löhne und die Zeitverschiebung. Zugleich lebt fast die Hälfte der Beschäftigten von der **Landwirtschaft**, viele von sehr kleinen Höfen.

Die **Grüne Revolution** ab den 1960er-Jahren brachte neue Sorten, Dünger und Bewässerung. Die Ernten stiegen stark. Der Preis: sinkendes Grundwasser, ausgelaugte Böden, verschuldete Bauern.

## Gesellschaft

- **Sprachen:** Die Verfassung nennt 22, dazu dient Englisch als Verkehrssprache.
- **Religionen:** rund 80 % Hindus, etwa 14 % Muslime, dazu Christen, Sikhs, Buddhisten, Jains
- **Kasten:** Die Benachteiligung wegen der Kaste ist seit 1950 verboten. Im Alltag wirkt sie nach, besonders bei Dalits und auf dem Land.
- **Städte:** In **Mumbai** liegen Luxustürme neben dem dicht bewohnten Viertel **Dharavi**, in dem auch Tausende kleine Betriebe arbeiten.

> Fehler: Slums nur als Elend beschreiben. Es fehlt an Wasser, Toiletten und Sicherheit. Zugleich sind es Orte mit Arbeit, Schulen und Gemeinschaft.

## Aufgaben
? In welchen Monaten bringt der Sommermonsun Regen?
! Ungefähr von Juni bis September.
? Erkläre die Entstehung des Sommermonsuns in drei Sätzen.
! Das Land wird im Sommer heißer als das Meer. Die Luft steigt auf, über dem Land entsteht ein Tief. Feuchte Luft vom Meer strömt nach und regnet ab.
? Nenne drei Standortvorteile von Bengaluru für IT-Firmen.
! Gut ausgebildete Fachkräfte, Englisch, niedrigere Kosten, auch die Zeitverschiebung.
? Nenne eine gute und eine schlechte Folge der Grünen Revolution.
! Gut: viel höhere Ernten, weniger Hunger. Schlecht: sinkender Grundwasserspiegel und Abhängigkeit von teurem Saatgut und Dünger.
? In einer indischen Firma ist es 9 Uhr, in Deutschland im Winter 4:30 Uhr. Warum ist das für eine Firma in München nützlich?
! Aufgaben vom Abend sind am nächsten Morgen oft schon erledigt, weil in Indien früher gearbeitet wird.
? Vergleiche Indien und China in zwei Punkten.
! Bevölkerung: Indien wächst und ist jung, China schrumpft und altert. Politik: Indien wählt seine Regierung, China wird von einer Partei regiert.

## Karten
- Bevölkerungsreichstes Land der Erde :: Indien, seit 2023
- Sommermonsun :: Feuchter Wind vom Meer, Regen von Juni bis September
- Bengaluru :: Zentrum der indischen IT
- Grüne Revolution :: Höhere Ernten durch neue Sorten, Dünger, Bewässerung
- Dharavi :: Dicht bewohntes Viertel in Mumbai
- Hauptstadt Indiens :: Neu-Delhi

# Mittel- und Südamerika
id: lateinamerika
bereich: Humangeografie
stufe: 7-11
kurz: Anden, Amazonas, Atacama und Megastädte: Naturräume, koloniales Erbe und große Unterschiede.
suche: Geografie, Erdkunde, Südamerika, Mittelamerika, Lateinamerika, Anden, Amazonas, Atacama, Brasilien, Favela, Lithium, Soja, Mexiko-Stadt, Höhenstufen, Panamakanal
verwandt: geo/tropischer-regenwald, geo/alpen, geschichte/entdeckungen, spanisch/spanisch-in-der-welt

Hier gibt es das längste Gebirge der Kontinente, den wasserreichsten Fluss und eine Wüste, in der es an manchen Orten jahrelang nicht regnet.

## Große Naturräume

| Raum | Besonderheit |
|---|---|
| **Anden** | über 7000 km lang, Aconcagua 6961 m, Erdbeben und Vulkane |
| **Amazonasbecken** | größter Regenwald der Erde |
| **Atacama** (Chile) | eine der trockensten Wüsten |
| **Pampa** (Argentinien, Uruguay) | Grasland, Rinder, Weizen |
| **Patagonien** | windig, Gletscher |

Die Atacama ist so trocken, weil der kalte **Humboldtstrom** vor der Küste kaum Regen entstehen lässt und die Anden feuchte Luft aus dem Osten abhalten.

## Höhenstufen in den tropischen Anden

- **Tierra caliente** (bis etwa 1000 m): Bananen, Kakao
- **Tierra templada** (bis 2000 m): Kaffee, Mais
- **Tierra fria** (bis 3500 m): Kartoffeln, Weizen
- **Tierra helada** (darüber): Lamas, Weide

Die Werte sind ungefähr und unterscheiden sich je nach Breitenlage.

## Sprache und Geschichte

In **Brasilien** spricht man Portugiesisch, in den meisten anderen Ländern Spanisch. Das geht auf den **Vertrag von Tordesillas** (1494) und die Kolonialzeit zurück. Daneben leben indigene Sprachen wie Quechua und Guaraní.

Aus der Kolonialzeit stammt auch der **Großgrundbesitz**: Wenige besitzen sehr viel Land. Die Unterschiede zwischen Arm und Reich gehören bis heute zu den größten der Welt.

## Städte

Rund vier von fünf Menschen leben in Städten. **São Paulo** und **Mexiko-Stadt** haben im Großraum über 20 Millionen Einwohner. Wer keinen Platz findet, baut selbst: **Favelas** in Brasilien, *villas* in Argentinien.

## Rohstoffe: Segen oder Fluch?

Kupfer aus Chile, Soja aus Brasilien, **Lithium** aus dem Dreieck Chile, Argentinien, Bolivien. Das bringt Geld, macht aber abhängig vom Weltmarktpreis und kostet Wasser und Wald.

> Fehler: Südamerika und Lateinamerika gleichsetzen. Zu Lateinamerika zählen auch Mexiko, Mittelamerika und Teile der Karibik. **Mexiko** liegt in Nordamerika.

## Aufgaben
? Welche Sprache spricht man in Brasilien?
! Portugiesisch
? Welche Höhenstufe? a) Kaffee b) Bananen c) Lamas
! a) Tierra templada b) Tierra caliente c) Tierra helada
? Nenne zwei Gründe, warum die Atacama so trocken ist.
! Der kalte Humboldtstrom und die Lage im Regenschatten der Anden. Dazu absinkende Luft im Hochdruckgürtel.
? Warum gibt es in den Anden Erdbeben?
! Vor der Westküste taucht die Nazca-Platte unter die südamerikanische Platte.
? Ein Land verdient die Hälfte seiner Exporteinnahmen mit Kupfer. Der Preis fällt um 40 %. Um wie viel sinken die Exporteinnahmen insgesamt?
! Um $0{,}5 \cdot 40\,\% = 20\,\%$. Das zeigt, wie riskant die Abhängigkeit ist.
? Lithium für E-Autos: Stelle Nutzen und Schaden gegenüber.
! Nutzen: weniger Abgase im Verkehr, Einnahmen für die Länder. Schaden: hoher Verbrauch von Salzwasser und Grundwasser in sehr trockenen Gebieten, Konflikte mit indigenen Gemeinden.

## Karten
- Höchster Berg Südamerikas :: Aconcagua, 6961 m
- Humboldtstrom :: Kalte Meeresströmung vor der Westküste
- Tierra caliente :: Heiße, unterste Höhenstufe
- Favela :: Selbst gebaute Siedlung in Brasilien
- Lithiumdreieck :: Chile, Argentinien, Bolivien
- Sprache Brasiliens :: Portugiesisch
- Hauptstadt Brasiliens :: Brasília

# Naher Osten: Wasser, Öl und Konflikte
id: naher-osten
bereich: Humangeografie
stufe: 9-13
kurz: Warum Wasser knapp ist, was Öl verändert hat und wie der Konflikt um Israel und Palästina entstand.
suche: Geografie, Erdkunde, Naher Osten, Vorderasien, Erdöl, OPEC, Wasserknappheit, Jordan, Euphrat, Tigris, Israel, Palästina, Dubai, Entsalzung, Orient, Nahostkonflikt
verwandt: geo/ressourcen, geo/desertifikation, geschichte/entkolonialisierung, politik/internationale-sicherheit

Drei Weltreligionen haben hier heilige Orte, unter dem Sand liegt Öl, und Wasser kann wertvoller sein als beides.

## Der Raum

Zum Nahen Osten zählt man meist die Länder von Ägypten und der Türkei bis zum Iran und zur Arabischen Halbinsel. Der Begriff stammt aus europäischer Sicht, neutraler ist **Vorderasien** oder Westasien mit Ägypten.

Das Klima ist überwiegend **trocken**. Fruchtbar ist vor allem der **Fruchtbare Halbmond** von Israel und Palästina über Syrien bis zum Irak.

## Wasser

- **Euphrat und Tigris** entspringen in der Türkei. Deren Staudämme bestimmen, wie viel in Syrien und im Irak ankommt.
- Der **Jordan** wird so stark genutzt, dass das **Tote Meer** schrumpft.
- **Fossiles Grundwasser** auf der Arabischen Halbinsel erneuert sich kaum.
- **Entsalzung** liefert in Golfstaaten einen Großteil des Trinkwassers, kostet aber viel Energie und erzeugt Salzlauge.

> Merke: **Oberlieger** können Wasser zurückhalten, **Unterlieger** sind abhängig.

## Öl und Gas

In der Region liegt etwa die Hälfte der bekannten Ölreserven. Die Golfstaaten wurden damit in wenigen Jahrzehnten reich. **Dubai** setzt inzwischen vor allem auf Handel, Flugverkehr und Tourismus. Die **OPEC** spricht Fördermengen ab. Viele Arbeiten erledigen Menschen aus Südasien, oft mit wenigen Rechten.

## Israel und Palästina

| Jahr | Ereignis |
|---|---|
| bis 1948 | britisches Mandat, jüdische Einwanderung, Spannungen |
| 1947 | UN-Teilungsplan: ein jüdischer und ein arabischer Staat |
| 1948 | Gründung Israels, Krieg mit arabischen Staaten, Flucht und Vertreibung von rund 700 000 Palästinensern (*Nakba*) |
| 1967 | Sechstagekrieg: Israel besetzt unter anderem Westjordanland, Gazastreifen und Ostjerusalem |
| 1993 | Oslo-Abkommen: gegenseitige Anerkennung, palästinensische Selbstverwaltung |
| 2023 | Terrorangriff der Hamas auf Israel am 7. Oktober mit rund 1200 Toten, danach Krieg in Gaza mit Zehntausenden Toten |

**Streitpunkte:** Grenzen, Siedlungen im Westjordanland, Jerusalem, Rückkehr der Geflüchteten, Sicherheit.

> Tipp: Die Lage ändert sich schnell. Prüfe das Datum jeder Quelle und lies Berichte von mehr als einer Seite.

> Fehler: Regierungen, Terrorgruppen und Menschen gleichsetzen. Kritik an der Politik eines Staates ist erlaubt. Hass gegen Juden, Muslime, Israelis oder Palästinenser ist es nicht.

## Aufgaben
? Welche zwei Flüsse fließen aus der Türkei in den Irak?
! Euphrat und Tigris
? Oberlieger oder Unterlieger am Euphrat: die Türkei, der Irak?
! Die Türkei ist Oberlieger, der Irak Unterlieger.
? Nenne einen Vorteil und einen Nachteil der Meerwasserentsalzung.
! Vorteil: sicheres Trinkwasser trotz Trockenheit. Nachteil: hoher Energiebedarf und Salzlauge, die das Meer belastet.
? Warum will Dubai weniger abhängig vom Öl sein?
! Das Öl ist begrenzt, die Preise schwanken, und viele Länder wollen weniger davon verbrauchen.
? Nenne drei zentrale Streitpunkte zwischen Israel und den Palästinensern.
! Zum Beispiel Grenzen und Staatlichkeit, Siedlungen, Status von Jerusalem, Rückkehr der Geflüchteten, Sicherheit.
? Zwei Karten zeigen denselben Ort mit verschiedenen Namen und Grenzen. Wie gehst du damit um?
! Herausgeber und Datum prüfen, beide Fassungen vergleichen und sagen, welche Sicht sie zeigen. Auch Karten vertreten eine Haltung.

## Karten
- Fruchtbarer Halbmond :: Gebiet von Israel und Palästina über Syrien bis zum Irak
- Oberlieger :: Land am oberen Flusslauf, kann Wasser zurückhalten
- OPEC :: Organisation erdölexportierender Länder
- 1948 :: Gründung des Staates Israel
- Nakba :: Flucht und Vertreibung der Palästinenser 1948
- Oslo-Abkommen :: 1993, gegenseitige Anerkennung
- Warum schrumpft das Tote Meer? :: Dem Jordan wird zu viel Wasser entnommen

# Landwirtschaft: woher unser Essen kommt
id: landwirtschaft
bereich: Wirtschaftsgeografie
stufe: 5-9
kurz: Was wo wächst, wie Betriebe arbeiten und worin sich konventionelle und ökologische Landwirtschaft unterscheiden.
suche: Landwirtschaft, Ackerbau, Viehzucht, Massentierhaltung, Ökolandbau, bio, Fruchtfolge, Dünger, Gülle, Löss, Börde, Sonderkulturen, Eierkennzeichnung
verwandt: geo/deutschland-ueberblick, geo/klimazonen-vegetation, bio/oekosystem, wirtschaft/werbung

Für Brot braucht es Weizen, für Käse Milch, für Pommes Kartoffeln. Etwa die Hälfte der Fläche Deutschlands wird dafür landwirtschaftlich genutzt.

## Was wo wächst

Drei Dinge entscheiden: **Boden, Klima und Relief** (wie steil das Land ist).

| Raum | Bedingungen | Nutzung |
|---|---|---|
| Börden, etwa Magdeburger Börde | fruchtbarer **Löss** | Weizen, Zuckerrüben |
| Küste und Alpenvorland | viel Regen | Grünland, Milchkühe |
| Lüneburger Heide | sandiger Boden | Kartoffeln, mit Bewässerung |
| Täler an Rhein und Mosel | mild, sonnige Hänge | Wein, Obst (**Sonderkulturen**) |

**Löss** ist feiner Staub, den der Wind in der letzten Eiszeit herangetragen hat. Er speichert Wasser und Nährstoffe sehr gut.

## Wie sich die Höfe verändert haben

Um 1950 gab es in Westdeutschland weit über eine Million Betriebe, heute sind es in ganz Deutschland rund 250.000. Sie sind viel größer und auf eines spezialisiert. Maschinen, Dünger und Züchtung haben die Ernte je Hektar vervielfacht.

## Konventionell und ökologisch

| | konventionell | ökologisch |
|---|---|---|
| Dünger | auch Mineraldünger | Mist, Kompost, Pflanzen wie Klee |
| Schädlinge | auch chemische Pflanzenschutzmittel | Nützlinge, Fruchtfolge, wenige zugelassene Mittel |
| Tiere | mehr Tiere je Fläche | mehr Platz, Auslauf, Bio-Futter |
| Ertrag | höher | niedriger |
| Preis | niedriger | höher |

2025 wurden 11,4 % der Landwirtschaftsfläche ökologisch bewirtschaftet. Ziel der Politik sind 30 % bis 2030.

> Merke: **Fruchtfolge** heißt, jedes Jahr etwas anderes anzubauen. Das schont den Boden und stoppt Schädlinge, die nur eine Pflanze mögen. **Monokultur** bedeutet, immer dieselbe Pflanze auf großer Fläche anzubauen.

## Probleme

- Zu viel Gülle und Dünger: **Nitrat** gelangt ins Grundwasser.
- Pestizide und fehlende Hecken: weniger Insekten und Vögel.
- Enge Ställe: Streit um das Tierwohl.
- Niedrige Preise: Viele Höfe geben auf.

## Der Code auf dem Ei

Die erste Ziffer verrät die Haltung: **0** Bio, **1** Freiland, **2** Bodenhaltung, **3** Käfig. Danach folgt das Land, etwa DE.

> Beispiel: *1-DE-0312345* steht für ein Ei aus Freilandhaltung in Deutschland.

## Aufgaben
? Warum wachsen in der Magdeburger Börde Weizen und Zuckerrüben besonders gut?
! Dort liegt fruchtbarer Löss, der Wasser und Nährstoffe gut speichert. Das Land ist flach, also gut mit Maschinen zu bearbeiten.
? Auf dem Ei steht 2-NL-... Was weißt du darüber?
! Es stammt aus Bodenhaltung in den Niederlanden.
? Ein Bauer baut jedes Jahr Mais auf demselben Feld an. Nenne zwei Folgen.
! Der Boden verliert einseitig Nährstoffe, und Maisschädlinge vermehren sich stark. Er braucht mehr Dünger und Pflanzenschutz.
? Soll die Schulkantine nur noch Bio-Essen anbieten? Nenne je ein Argument dafür und dagegen.
! Dafür: Umwelt und Tiere werden geschont. Dagegen: Das Essen wird teurer, und nicht jede Familie kann das bezahlen. Ein Mittelweg wären weniger Fleisch und ein Teil Bio.

## Karten
- Löss :: Vom Wind abgelagerter, sehr fruchtbarer feiner Staub
- Fruchtfolge :: Jährlicher Wechsel der angebauten Pflanzen
- Monokultur :: Anbau immer derselben Pflanze auf großer Fläche
- Sonderkulturen :: Pflanzen mit hohem Aufwand, etwa Wein, Obst, Spargel, Hopfen
- Eiercode 0 :: Bio-Haltung
- Folge von zu viel Gülle :: Nitrat im Grundwasser
- Drei natürliche Faktoren des Anbaus :: Boden, Klima, Relief

# Tourismus
id: tourismus
bereich: Wirtschaftsgeografie
stufe: 5-9
kurz: Warum Menschen reisen, was Orte daran verdienen und verlieren und wie Urlaub nachhaltiger wird.
suche: Tourismus, Massentourismus, sanfter Tourismus, nachhaltiger Tourismus, Overtourism, Alpen, Skigebiet, Mittelmeer, Kreuzfahrt, Saison, Reisen, Butler
verwandt: geo/kueste-gezeiten, geo/klimawandel, geo/europa-ueberblick, geo/globalisierung

Ein Fischerdorf mit 800 Einwohnern bekommt einen Flughafen. Zwanzig Jahre später gibt es 15.000 Hotelbetten und kaum noch Fischer.

## Warum und wie Menschen reisen

Motive sind Erholung, Natur, Kultur, Sport, Familie, Abenteuer oder Arbeit. Früher konnten sich nur wenige Reisen leisten. Möglich wurde der **Massentourismus** durch bezahlten Urlaub, höhere Löhne, Autos und günstige Flüge.

## Was ein Ort braucht

- **natürliche Voraussetzungen:** Strand, Berge, Klima
- **vom Menschen Gemachtes:** Altstadt, Museen, Freizeitparks
- **Infrastruktur:** Verkehr, Hotels, Restaurants, Ärzte

## Gewinn und Preis

| | Vorteile | Nachteile |
|---|---|---|
| Wirtschaft | Arbeitsplätze, Steuern, neue Straßen | oft nur Saisonarbeit, Gewinne gehen an große Konzerne, Abhängigkeit |
| Gesellschaft | Austausch, Bräuche werden gepflegt | hohe Mieten, Gedränge, Kultur wird zur Show |
| Umwelt | Geld für Schutzgebiete | Müll, Wasserverbrauch, Flächenverbrauch, CO₂ durch Flüge |

Kommen so viele Gäste, dass Einwohner und Umwelt leiden, spricht man von **Overtourism**. Beispiele sind Venedig und Barcelona.

## Beispiel Alpen

Skifahren bringt vielen Tälern das meiste Geld. Für Pisten werden Wälder gerodet und Hänge planiert, der Boden trägt dann leichter ab. Weil es wärmer wird, brauchen immer mehr Gebiete Schneekanonen mit viel Wasser und Strom. Manche Orte setzen deshalb auf Wandern, Radfahren und Winter ohne Ski.

## Sanfter Tourismus

- anreisen mit Bahn oder Bus, seltener und dafür länger reisen
- in Unterkünften aus der Region wohnen und essen
- auf Wegen bleiben, Tiere nicht stören
- Besucherzahlen begrenzen, etwa durch Eintritt oder feste Zeiten

> Merke: Nachhaltig ist Tourismus, wenn er der **Umwelt**, der **Wirtschaft** und den **Menschen vor Ort** auf Dauer nützt.

> Fehler: *Tourismus ist schlecht für die Natur.* Ohne Besucher fehlt manchen Schutzgebieten das Geld. Entscheidend sind Menge und Regeln.

## Aufgaben
? Nenne vier Gründe, warum Menschen verreisen.
! Zum Beispiel Erholung, Kultur, Sport und Besuch bei der Familie.
? Natürliche Voraussetzung oder Infrastruktur? a) Sandstrand, b) Bahnhof, c) Berge, d) Hotel
! a) und c) natürliche Voraussetzung, b) und d) Infrastruktur
? Warum ist Saisonarbeit für Einheimische schwierig?
! Sie verdienen nur einige Monate im Jahr und müssen im Rest der Zeit andere Arbeit finden oder wegziehen.
? Vergleiche zwei Reisen: Flug für drei Tage nach Mallorca, Zugfahrt für zehn Tage an die Ostsee.
! Der Flug verursacht viel mehr CO₂ und bringt nur wenige Urlaubstage. Bei der Zugreise verteilt sich der Aufwand auf zehn Tage, und Orte in der Nähe verdienen mehr.
? Venedig verlangt an manchen Tagen Eintritt von Tagesgästen. Was spricht dafür, was dagegen?
! Dafür: weniger Gedränge, Geld für den Erhalt der Stadt. Dagegen: Es trifft ärmere Gäste stärker und hält womöglich nur wenige ab.
? Ein Skigebiet auf 1.100 m Höhe will neue Schneekanonen kaufen. Berate den Ort.
! Wegen der Erwärmung wird Schnee in dieser Höhe seltener, und Kunstschnee braucht Kälte. Die Investition ist riskant. Besser wären Angebote fürs ganze Jahr wie Wandern, Radwege oder Wellness.

## Karten
- Massentourismus :: Reisen sehr vieler Menschen an dieselben Orte
- Sanfter Tourismus :: Reisen, das Umwelt und Menschen vor Ort schont
- Overtourism :: So viele Gäste, dass Einwohner und Umwelt leiden
- Infrastruktur :: Straßen, Bahnen, Hotels, Ärzte und Ähnliches
- Saison :: Zeit im Jahr mit den meisten Gästen
- Drei Seiten der Nachhaltigkeit :: Umwelt, Wirtschaft, Gesellschaft

# Standortfaktoren und Strukturwandel im Ruhrgebiet
id: strukturwandel-ruhrgebiet
bereich: Wirtschaftsgeografie
stufe: 9-13
kurz: Warum Betriebe sind, wo sie sind, und wie eine Region nach dem Ende der Kohle neu anfängt.
suche: Standortfaktoren, harte und weiche Standortfaktoren, Ruhrgebiet, Kohlekrise, Stahl, Tertiärisierung, Deindustrialisierung, Cluster, Sektoren, Zeche Zollverein
verwandt: geschichte/industrialisierung, geo/stadtentwicklung, geo/klimawandel

Das Ruhrgebiet war einmal eines der größten Industriegebiete Europas. 2018 schloss dort die letzte Steinkohlenzeche. An kaum einer Region lässt sich besser zeigen, wie Wirtschaft Räume prägt und wieder verändert.

## Standortfaktoren

**Harte** Faktoren lassen sich in Kosten messen: Rohstoffe, Löhne, Steuern, Grundstückspreise, Verkehrsanbindung, Nähe zum Absatzmarkt. **Weiche** Faktoren sind schwer messbar, beeinflussen aber Fachkräfte und Betriebe: Kultur, Schulen, Landschaft, Image, Behördenklima.

Die Bedeutung ändert sich. Nach der klassischen Theorie von Alfred **Weber** (1909) suchte die Industrie den Ort mit den geringsten Transportkosten. Stahlwerke lagen darum bei der Kohle, denn sie brauchten viel davon. Für ein Softwarehaus zählen dagegen Fachkräfte, Hochschulen und Netzwerke. Ballen sich verwandte Betriebe an einem Ort, spricht man von einem **Cluster**.

## Aufstieg

Ab der Mitte des 19. Jahrhunderts trafen im Ruhrgebiet Steinkohle, Wasserwege, Eisenbahn und Kapital zusammen. Man förderte Kohle, verkokte sie und erzeugte daraus Eisen und Stahl (**Montanindustrie**). Hunderttausende zogen zu, viele aus den preußischen Ostprovinzen, darunter viele mit polnischer Muttersprache. Die Region wurde stark, aber einseitig (**Monostruktur**).

## Krise

1957 arbeiteten auf den Zechen an der Ruhr noch rund 397 000 Menschen, 1966 nur noch etwas über 200 000.

- **Kohlekrise ab 1958:** Erdöl und Importkohle waren billiger, denn die Ruhrkohle lag tief und war teuer zu fördern.
- **Stahlkrise ab Mitte der 1970er-Jahre:** weltweite Überkapazitäten, neue Anbieter, weniger Bedarf
- **Bremsen:** Bergbauunternehmen gaben Flächen ungern an neue Betriebe ab, Subventionen verlängerten alte Strukturen, Böden waren belastet.

Die Folgen waren Arbeitslosigkeit, Abwanderung, leere Stadtkassen und ein schlechter Ruf.

## Neuanfang

1. **Bildung:** Seit den 1960er-Jahren entstanden Hochschulen, zuerst die Ruhr-Universität Bochum (Lehrbetrieb ab 1965). Bis dahin hatte das Industrierevier keine Universität.
2. **Neue Branchen:** Logistik in Duisburg mit einem der größten Binnenhäfen der Welt, Gesundheit, Informationstechnik, Umwelttechnik
3. **Industriekultur:** Zeche Zollverein in Essen ist seit 2001 Welterbe.
4. **Ökologie:** Die Emscher, früher ein offener Abwasserkanal, ist seit Ende 2021 frei von Abwasser. In Dortmund liegt auf einem ehemaligen Stahlwerksgelände der Phoenix-See.

Der Anteil der Dienstleistungen ist stark gestiegen (**Tertiärisierung**). Trotzdem liegt die Arbeitslosigkeit in vielen Städten über dem Bundesdurchschnitt, und zwischen dem ärmeren Norden und dem wohlhabenderen Süden verläuft eine soziale Grenze.

> Merke: Strukturwandel ist kein Austausch eins zu eins. Neue Arbeitsplätze entstehen oft an anderen Orten und für andere Qualifikationen als die weggefallenen.

## Aufgaben
? Hart oder weich? a) Gewerbesteuersatz, b) Theater und Parks, c) Autobahnanschluss, d) Ruf der Stadt
! a) hart, b) weich, c) hart, d) weich.
? Berechne den Rückgang der Beschäftigten im Ruhrbergbau von 397 000 (1957) auf 200 000 (1966) in Prozent.
! $\frac{397\,000 - 200\,000}{397\,000} = \frac{197\,000}{397\,000} \approx 0{,}496$. In neun Jahren ging fast die Hälfte der Stellen verloren.
? Erkläre, warum eine Monostruktur riskant ist.
! Hängen Zulieferer, Handel und Steuereinnahmen an einer Branche, zieht deren Krise alle mit. Es fehlen andere Betriebe, die Entlassene aufnehmen könnten. Außerdem richten sich Ausbildung und Infrastruktur einseitig aus, was Neues erschwert.
? War es richtig, den Steinkohlenbergbau jahrzehntelang mit Staatsgeld zu stützen?
! Dafür spricht, dass der Rückbau sozialverträglich verlief und Zeit für den Umbau blieb. Auch die Versorgungssicherheit wurde angeführt. Dagegen spricht, dass Milliarden in eine Branche ohne Zukunft flossen und für Bildung oder neue Betriebe fehlten. Ein mögliches Urteil: Die Hilfe war sozial begründet, aber zu lange auf Erhalt statt auf Wandel gerichtet.

## Karten
- Harte Standortfaktoren :: In Kosten messbar, etwa Löhne, Steuern, Verkehrsanbindung
- Weiche Standortfaktoren :: Schwer messbar, etwa Image, Kultur, Wohnqualität
- Montanindustrie :: Bergbau sowie Eisen- und Stahlerzeugung
- Monostruktur :: Einseitige Ausrichtung einer Region auf eine Branche
- Tertiärisierung :: Zunahme des Dienstleistungssektors
- Kohlekrise :: Ab 1958, Verdrängung der Ruhrkohle durch Erdöl und Importkohle
- Cluster :: Räumliche Ballung verwandter Betriebe und Einrichtungen

# Globalisierung
id: globalisierung
bereich: Wirtschaftsgeografie
stufe: 9-13
kurz: Der Weg einer Jeans um die Welt: Ursachen, Gewinner und Verlierer der Globalisierung, und was sich steuern lässt.
suche: Globalisierung, Welthandel, internationale Arbeitsteilung, Container, Global Player, Lieferkette, Textilindustrie, Rana Plaza, Freihandel, Zölle, Fair Trade, Lieferkettengesetz
verwandt: geo/entwicklung-disparitaeten, geo/strukturwandel-ruhrgebiet, wirtschaft/angebot-und-nachfrage, politik/internationale-sicherheit

Baumwolle aus Indien, Garn aus der Türkei, genäht in Bangladesch, verkauft in Kassel: Eine Jeans kann viele tausend Kilometer reisen, bevor du sie anziehst. Diese weltweite Verflechtung heißt **Globalisierung**.

## Was gemeint ist

Globalisierung ist der Prozess, in dem Wirtschaft, Politik, Kultur, Umwelt und Kommunikation über Grenzen hinweg immer enger zusammenwachsen.

| Bereich | Beispiel |
|---|---|
| Wirtschaft | Konzerne produzieren in vielen Ländern (**Global Player**) |
| Kultur | gleiche Serien, Musik und Fast Food weltweit |
| Umwelt | Klimawandel kennt keine Grenzen |
| Politik | UNO, WTO, Klimakonferenzen |

## Ursachen

- **Transport:** Der **Container** (seit 1956) macht Seefracht so billig, dass der Weg pro Kleidungsstück oft nur Cent kostet.
- **Kommunikation:** Internet und Satelliten verbinden Standorte in Echtzeit.
- **Politik:** Zölle wurden über Jahrzehnte gesenkt, die Welthandelsorganisation **WTO** besteht seit 1995. China öffnete sich ab 1978.
- **Lohnunterschiede:** Arbeitsintensive Schritte wandern in Länder mit niedrigen Löhnen.

So entsteht eine **internationale Arbeitsteilung**: Entwicklung und Marketing bleiben meist in reichen Ländern, dort liegt der größte Teil der Wertschöpfung.

## Gewinner und Verlierer

| | Chancen | Risiken |
|---|---|---|
| Industrieländer | günstige Waren, große Absatzmärkte | Verlust von Industriearbeitsplätzen |
| Schwellenländer | Aufstieg, neue Mittelschicht | Umweltschäden, Ungleichheit |
| Entwicklungsländer | Arbeitsplätze, Einkommen | schlechte Arbeitsbedingungen, Abhängigkeit von Rohstoffen |

2013 stürzte in Bangladesch die Textilfabrik **Rana Plaza** ein. Mehr als 1.100 Menschen starben. Danach verpflichteten sich viele Marken zu Sicherheitskontrollen. Zugleich ist die Textilindustrie für das Land der wichtigste Exportzweig und gibt Millionen Menschen Arbeit, vor allem Frauen.

## Zerbrechliche Ketten

Enge Verflechtung macht anfällig. In der Corona-Pandemie fehlten Masken und Computerchips, 2021 blockierte ein einziges Schiff sechs Tage lang den Suezkanal. Seitdem holen manche Firmen Teile der Produktion näher heran oder verteilen sie auf mehrere Länder. Auch neue Zölle bremsen den Handel.

## Steuern lässt sich etwas

- **Unternehmen:** Lieferketten prüfen und offenlegen
- **Staaten:** Regeln zu Arbeitsschutz und Lieferketten, Handelsabkommen mit Umweltstandards
- **Verbraucher:** länger tragen, gebraucht kaufen, auf Siegel wie *Fairtrade* achten

> Tipp: Stell in der Klausur nicht nur Pro und Kontra gegenüber. Frag bei jedem Argument: *Für wen* gilt das, *wo* und *in welchem Zeitraum*?

> Fehler: Globalisierung ist keine Naturgewalt. Sie beruht auf Entscheidungen, etwa über Zölle, und kann auch zurückgehen.

## Aufgaben
? Nenne drei Ursachen der Globalisierung und erkläre eine genauer.
! Container, Internet, Abbau von Zöllen. Der Container ist genormt und lässt sich mit Kränen schnell von Schiff auf Bahn und Lkw umladen. Das senkt Zeit und Kosten, und auch weite Wege lohnen sich.
? Ein T-Shirt kostet 10 Euro. Die Näherin bekommt davon nur wenige Cent. Wer erhält den Rest?
! Vor allem der Handel (Miete, Personal, Gewinn), die Marke für Werbung und Gewinn, dazu Mehrwertsteuer, Material, Transport und die Fabrik.
? Soll man Kleidung aus Bangladesch boykottieren? Beurteile.
! Ein Boykott setzt ein Zeichen, könnte aber genau die Arbeitsplätze kosten, von denen viele Familien leben. Wirksamer sind meist Druck auf Marken, verbindliche Regeln und bessere Löhne.
? Erkläre am Suezkanal, was mit einer verletzlichen Lieferkette gemeint ist.
! Viele Waren aus Asien nehmen denselben Weg. Ist er gesperrt, kommen Teile zu spät, und Fabriken ohne großes Lager müssen ihre Produktion anhalten.

## Karten
- Globalisierung :: Zunehmende weltweite Verflechtung von Wirtschaft, Politik, Kultur, Umwelt und Kommunikation
- Global Player :: Unternehmen, das weltweit produziert und verkauft
- Internationale Arbeitsteilung :: Produktionsschritte finden dort statt, wo es am günstigsten ist
- WTO :: Welthandelsorganisation, seit 1995
- Rana Plaza :: Eingestürzte Textilfabrik in Bangladesch, 2013, über 1.100 Tote
- Rolle des Containers :: Senkt Zeit und Kosten des Seetransports stark

# China: Aufstieg einer Weltmacht
id: china
bereich: Wirtschaftsgeografie
stufe: 9-12
kurz: Öffnung seit 1978, Sonderwirtschaftszonen, Küste und Inland, Bevölkerung und Neue Seidenstraße.
suche: China, Sonderwirtschaftszone, Shenzhen, Deng Xiaoping, Neue Seidenstraße, Belt and Road, Ein-Kind-Politik, Wanderarbeiter, Hukou, Drei-Schluchten-Damm, Disparitäten, Joint Venture, Weltmacht
verwandt: geo/globalisierung, geo/bevoelkerung, geo/stadtentwicklung, politik/internationale-sicherheit

Shenzhen bestand um 1980 aus kleinen Orten und Reisfeldern. Heute leben dort rund 18 Millionen Menschen, mehr als in Österreich und Slowenien zusammen.

## Der Raum

China hat rund 1,4 Milliarden Menschen. Die allermeisten leben im **Osten**: Ebenen, Monsunregen, fruchtbare Böden. Der Westen ist Hochland und Wüste.

## Die Öffnung ab 1978

Unter **Deng Xiaoping** wurde aus der Planwirtschaft eine *sozialistische Marktwirtschaft*. Die Kommunistische Partei behielt die Macht.

- **Sonderwirtschaftszonen** (1980, zuerst Shenzhen): niedrige Steuern und einfache Regeln locken ausländische Firmen.
- **Joint Ventures:** Gemeinschaftsfirmen, über die auch Wissen ins Land kam
- Millionen **Wanderarbeiter** ziehen vom Land in die Fabriken.

Hunderte Millionen Menschen kamen aus extremer Armut. China ist heute größter Warenexporteur der Welt und baut selbst Spitzentechnik: Elektroautos, Batterien, Solarzellen.

## Ungleich verteilt

| | Küste | Landesinneres |
|---|---|---|
| Einkommen | hoch | niedriger |
| Wirtschaft | Export, Hightech, Dienstleistung | Landwirtschaft, Rohstoffe, neue Industrie |
| Menschen | Zuzug | Abwanderung |

Das Meldesystem **Hukou** bindet Schule und Sozialleistungen an den Heimatort. Kinder von Wanderarbeitern bleiben deshalb oft bei den Großeltern zurück.

## Bevölkerung

Die **Ein-Kind-Politik** (etwa 1980 bis 2015) senkte die Geburten, mit Zwang und großem Leid. Folgen: Alterung und mehr Männer als Frauen. Seit 2022 schrumpft die Bevölkerung, Indien ist seit 2023 bevölkerungsreicher.

## Neue Seidenstraße

Seit 2013 finanziert China unter dem Namen *Belt and Road Initiative* Häfen, Bahnen und Kraftwerke in vielen Ländern.

- **Chancen:** Infrastruktur, Handel
- **Kritik:** Schulden, Abhängigkeit, wenig Mitsprache, Umweltschäden

## Schattenseiten

Keine freien Wahlen, Zensur und Überwachung, Unterdrückung der Uiguren in Xinjiang. China stößt am meisten CO₂ aus, baut aber auch mehr Wind- und Solarkraft als jedes andere Land.

> Tipp: Bei CO₂ immer zwei Zahlen vergleichen: gesamt und **pro Kopf**. Dazu die Frage: Für wen werden die Waren hergestellt?

> Fehler: *Made in China* mit *billig* gleichsetzen. Das passte zu den 1990ern.

## Aufgaben
? Was ist eine Sonderwirtschaftszone?
! Ein Gebiet mit eigenen Regeln, etwa niedrigen Steuern, um ausländische Firmen anzuziehen.
? Warum lebt die Bevölkerung vor allem im Osten?
! Dort gibt es Ebenen, genug Regen, fruchtbare Böden und Zugang zum Meer.
? Welche Vorteile hatten Joint Ventures für beide Seiten?
! Ausländische Firmen bekamen Marktzugang und günstige Arbeitskräfte, China Kapital und Technik.
? Nenne zwei Spätfolgen der Ein-Kind-Politik.
! Alternde Bevölkerung mit wenigen Jüngeren und Männerüberschuss.
? Ein afrikanisches Land bekommt einen Kredit für eine Bahnlinie. Welche Fragen sollte es stellen?
! Wie hoch sind Zinsen und Sicherheiten? Wer baut und bekommt die Arbeitsplätze? Nützt die Strecke den Menschen oder nur dem Export? Was passiert bei Zahlungsausfall?
? *China ist noch ein Entwicklungsland.* Nimm Stellung.
! Dafür: Pro Kopf ist das Einkommen deutlich niedriger als in Westeuropa, es gibt große Unterschiede. Dagegen: Hightech, Raumfahrt, zweitgrößte Volkswirtschaft, Kreditgeber. Am besten passt *Schwellenland mit Weltmachtanspruch*.

## Karten
- Beginn der Reform- und Öffnungspolitik :: 1978 unter Deng Xiaoping
- Shenzhen :: Erste und bekannteste Sonderwirtschaftszone
- Hukou :: Meldesystem, das Rechte an den Heimatort bindet
- Joint Venture :: Gemeinschaftsfirma inländischer und ausländischer Partner
- Belt and Road Initiative :: Chinas weltweites Infrastrukturprogramm seit 2013
- Ein-Kind-Politik :: Etwa 1980 bis 2015

# Welthandel und Lieferketten
id: welthandel
bereich: Wirtschaftsgeografie
stufe: 8-12
kurz: Der Weg einer Jeans um die Welt, warum Container alles änderten, wer verdient und was Regeln bewirken sollen.
suche: Geografie, Erdkunde, Welthandel, Lieferkette, Container, Jeans, Freihandel, Zölle, Protektionismus, WTO, Fairtrade, Suezkanal, Lieferkettengesetz, Export, Terms of Trade
verwandt: geo/globalisierung, geo/china, politik/entwicklungspolitik, wirtschaft/angebot-und-nachfrage

Baumwolle aus Indien, Garn aus der Türkei, Farbe aus Deutschland, genäht in Bangladesch, verkauft in Köln: Eine Jeans kann mehr gereist sein als du.

## Warum so weit?

- **Lohnkosten** unterscheiden sich stark.
- **Container** machen den Transport sehr billig. Ein großes Schiff trägt über 20 000 Standardcontainer (TEU).
- **Spezialisierung:** Jedes Land stellt her, was es vergleichsweise günstig kann.
- **Digitale Netze** steuern alles auf die Stunde genau.

## Nadelöhre der Welt

Mehr als vier Fünftel des Welthandels gehen, nach Menge gerechnet, über das Meer. Dabei gibt es Engstellen:

| Engstelle | Verbindet |
|---|---|
| Suezkanal | Mittelmeer und Rotes Meer |
| Panamakanal | Atlantik und Pazifik |
| Straße von Malakka | Indischer Ozean und Südchinesisches Meer |
| Straße von Hormus | Persischer Golf und offenes Meer |

2021 blockierte das Schiff *Ever Given* sechs Tage lang den Suezkanal. Hunderte Schiffe warteten, Teile fehlten in Fabriken weit entfernt.

## Freihandel oder Schutz?

| | Freihandel | Protektionismus |
|---|---|---|
| Mittel | Abbau von Zöllen, Verträge | Zölle, Quoten, Subventionen |
| Dafür | billigere Waren, mehr Auswahl | schützt eigene Betriebe und Sicherheit |
| Dagegen | schwächere Betriebe verlieren | teurer, Gegenzölle drohen |

Die **WTO** (Welthandelsorganisation) in Genf überwacht die Handelsregeln und soll Streit schlichten.

## Wer verdient?

Vom Preis eines T-Shirts bekommt die Näherin meist nur wenige Cent. Der größte Teil bleibt bei Handel, Marke und Steuern. 2013 starben beim Einsturz der Fabrik **Rana Plaza** in Bangladesch über 1100 Menschen.

Danach entstanden strengere Regeln. In Deutschland gilt seit 2023 das **Lieferkettensorgfaltspflichtengesetz**: Große Unternehmen müssen Risiken für Menschenrechte prüfen. Eine EU-Richtlinie soll später folgen. Beide wurden politisch wieder gelockert oder verschoben, prüfe den aktuellen Stand.

> Quelle: IHK Osnabrück, [Stand der EU-Regeln](https://www.ihk.de/osnabrueck/produktmarken/nachhaltigkeit/neuester-stand-eu-omnibus-csrd-csddd-eudr--6826560), März 2026

> Fehler: „Kauf nichts aus Bangladesch, dann geht es den Menschen besser.“ Viele Familien leben von dieser Arbeit. Hilfreicher sind bessere Löhne, sichere Fabriken und Gewerkschaften.

## Aufgaben
? Welche zwei Meere verbindet der Suezkanal?
! Mittelmeer und Rotes Meer.
? Was ist ein Zoll?
! Eine Abgabe auf Waren, die über eine Grenze gebracht werden.
? Ein Schiff trägt 20 000 Container mit je 10 000 T-Shirts und die Fahrt kostet 4 Millionen Euro. Wie viel Transport entfällt auf ein T-Shirt?
! $4\,000\,000 : 200\,000\,000 = 0{,}02$ Euro, also 2 Cent.
? Nenne zwei Folgen, wenn der Suezkanal gesperrt ist.
! Schiffe müssen um Afrika fahren, das dauert länger und kostet mehr. Waren und Bauteile kommen zu spät.
? Ein Land erhebt 50 % Zoll auf Stahl. Wer gewinnt, wer verliert?
! Gewinner: die eigenen Stahlwerke, der Staat. Verlierer: Firmen, die Stahl verarbeiten, Kundschaft durch höhere Preise, ausländische Werke. Gegenzölle sind möglich.
? Eine Kette wirbt: „T-Shirt 4,99 Euro, fair produziert.“ Welche Fragen stellst du?
! Welches Siegel, wer prüft es? Gilt es für die ganze Kette oder nur einen Schritt? Welche Löhne werden gezahlt, und wo wurde genäht?

## Karten
- Lieferkette :: Alle Schritte vom Rohstoff bis zum Verkauf
- WTO :: Welthandelsorganisation in Genf
- Protektionismus :: Schutz der eigenen Wirtschaft, etwa durch Zölle
- TEU :: Maß für einen Standardcontainer
- Suezkanal :: Verbindet Mittelmeer und Rotes Meer
- Rana Plaza :: Einsturz einer Textilfabrik in Bangladesch 2013
- Straße von Hormus :: Engstelle am Persischen Golf

# Der tropische Regenwald
id: tropischer-regenwald
bereich: Mensch und Umwelt
stufe: 7-12
kurz: Üppiger Wald auf armen Böden: Stockwerkbau, Nährstoffkreislauf, Ursachen der Rodung und Wege zum Schutz.
suche: Amazonas, Regenwald, Stockwerkbau, Nährstoffkreislauf, Brandrodung, Wanderfeldbau, Shifting Cultivation, Soja, Palmöl, Artenvielfalt, Mykorrhiza
verwandt: geo/klimazonen-vegetation, geo/klimawandel, geo/klimadiagramme

Nirgends an Land leben mehr Arten, und doch ist der Boden darunter meist unfruchtbar. Wer diesen Widerspruch versteht, versteht auch, warum gerodete Flächen so schnell wertlos werden.

## Klima und Aufbau

In den inneren Tropen ist es das ganze Jahr warm, die Monatsmittel schwanken nur um wenige Grad. Der Unterschied zwischen Tag und Nacht ist größer als der zwischen den Jahreszeiten (**Tageszeitenklima**). Meist fallen mehr als 2000 mm Regen im Jahr.

Der Wald ist in **Stockwerken** aufgebaut:

| Schicht | Höhe | Licht | Kennzeichen |
|---|---|---|---|
| Überständer | bis etwa 60 m | volles Licht | einzelne Baumriesen, Brettwurzeln |
| Kronendach | etwa 25 bis 40 m | viel | geschlossene Decke, die meisten Tiere |
| Untere Baumschicht | etwa 5 bis 20 m | wenig | junge Bäume, Lianen |
| Strauch- und Bodenschicht | bis 5 m | etwa 1 bis 2 % | wenige Pflanzen, große Blätter |

## Der kurzgeschlossene Nährstoffkreislauf

```svg Nährstoffe im Wald und nach der Rodung
<svg viewBox="0 0 560 270">
<text class="s-tb" x="135" y="22" text-anchor="middle">Wald</text><text class="s-tb" x="425" y="22" text-anchor="middle">nach der Rodung</text>
<ellipse class="s-c" cx="135" cy="70" rx="85" ry="35"/><text class="s-t" x="135" y="66" text-anchor="middle">Pflanzen speichern</text><text class="s-t" x="135" y="84" text-anchor="middle">fast alle Nährstoffe</text>
<rect class="s-d" x="20" y="185" width="230" height="32"/><text class="s-t" x="135" y="206" text-anchor="middle">Streu, Pilze, Wurzeln</text>
<rect class="s-b" x="20" y="217" width="230" height="40"/><text class="s-t" x="135" y="242" text-anchor="middle">nährstoffarmer Boden</text>
<path class="s-lc" d="M85 110V177m-6 -9l6 9l6 -9M185 177V110m-6 9l6 -9l6 9"/>
<text class="s-t" x="77" y="148" text-anchor="end">Laub</text><text class="s-t" x="195" y="148">Aufnahme</text>
<rect class="s-b" x="310" y="185" width="230" height="72"/><text class="s-t" x="425" y="242" text-anchor="middle">nährstoffarmer Boden</text>
<path class="s-la" d="M350 60V177m-6 -9l6 9l6 -9M395 60V177m-6 -9l6 9l6 -9"/><text class="s-t" x="372" y="50" text-anchor="middle">Regen</text>
<path class="s-lb" d="M440 197H525m-9 -6l9 6l-9 6"/><text class="s-t" x="478" y="165" text-anchor="middle">Auswaschung</text><text class="s-t" x="478" y="145" text-anchor="middle">Abtrag und</text>
</svg>
```

Laub und Holz zersetzen sich bei Wärme und Feuchte in kurzer Zeit. Pilze an den Wurzeln (**Mykorrhiza**) nehmen die frei werdenden Nährstoffe sofort wieder auf. Sie gelangen kaum in den Boden. Dieser ist sehr alt, tief verwittert und kann Nährstoffe schlecht festhalten. Der Reichtum steckt also in den Pflanzen, nicht im Boden.

## Nutzung

**Wanderfeldbau** (Shifting Cultivation): Kleine Flächen werden gerodet, die Asche düngt. Nach zwei bis vier Jahren sinken die Erträge, die Familie zieht weiter, und der Wald erholt sich über Jahrzehnte. Bei wenigen Menschen ist das nachhaltig. Werden die Pausen zu kurz, zerstört es den Boden.

**Großflächige Rodung** hat andere Ursachen: Rinderweiden, Soja als Futtermittel, Palmöl, Holz, Bergbau, Straßen und Staudämme. Vieles davon geht in den Export, auch nach Europa.

2025 gingen nach Satellitendaten rund **4,3 Millionen Hektar** tropischer Primärwald verloren. Das war gut ein Drittel weniger als im Rekordjahr 2024, in dem Brände besonders viel zerstörten.

## Folgen und Schutz

- **Örtlich:** Bodenabtrag, Verlust von Arten, Vertreibung indigener Gemeinschaften
- **Regional:** weniger Verdunstung und damit weniger Regen, denn der Wald erzeugt einen Teil seines Regens selbst
- **Global:** Gespeicherter Kohlenstoff gelangt als CO₂ in die Atmosphäre

Schutz versprechen Reservate, gesicherte Landrechte indigener Völker, kontrollierte Lieferketten, Zertifikate und Zahlungen reicher Länder. **Agroforstwirtschaft** ahmt den Stockwerkbau nach und mischt Nutzbäume mit Feldfrüchten.

> Fehler: „Der Regenwald ist die Lunge der Erde.“ Ein ausgewachsener Wald verbraucht durch Atmung und Zersetzung etwa so viel Sauerstoff, wie er erzeugt. Wichtig ist er als Kohlenstoffspeicher, Wasserpumpe und Lebensraum.

## Aufgaben
? Erkläre den Satz „Der Regenwald lebt nicht aus dem Boden, sondern auf dem Boden“.
! Fast alle Nährstoffe stecken in der lebenden Pflanzenmasse und der dünnen Streuschicht. Pilze und flache Wurzeln fangen sie auf, bevor der Regen sie auswäscht. Der Boden selbst liefert kaum Nachschub.
? Warum sinken die Erträge nach einer Rodung schon nach wenigen Jahren?
! Die Asche düngt nur kurz. Ohne Wurzelnetz und Pilze wäscht der Regen Nährstoffe aus und trägt den Oberboden ab. Der verwitterte Boden kann Dünger schlecht halten, neue Streu fällt nicht mehr an.
? 4,3 Millionen Hektar Verlust im Jahr: Wie viele Fußballfelder (0,714 ha) sind das je Minute?
! Ein Jahr hat $365 \cdot 24 \cdot 60 = 525\,600$ Minuten. $4\,300\,000 : 525\,600 \approx 8{,}2$ ha je Minute. $8{,}2 : 0{,}714 \approx 11{,}5$. Es sind rund 11 Fußballfelder in jeder Minute.
? Ein Kleinbauer rodet, um seine Familie zu ernähren, ein Konzern für Futtersoja. Beurteile beide Fälle.
! Rechtlich und ökologisch schadet jede Rodung von Primärwald. Ethisch wiegt der Fall des Kleinbauern anders, weil ihm Alternativen fehlen, und die Fläche ist klein. Der Konzern handelt aus Gewinninteresse in großem Maßstab. Wirksamer Schutz braucht deshalb Einkommen und Landrechte für die einen, Kontrollen und Regeln für Lieferketten für die anderen. Auch Verbraucher tragen über ihren Konsum Mitverantwortung.

## Karten
- Tageszeitenklima :: Temperaturunterschied zwischen Tag und Nacht größer als zwischen den Jahreszeiten
- Kurzgeschlossener Nährstoffkreislauf :: Nährstoffe wandern direkt aus der Streu in die Pflanzen zurück
- Mykorrhiza :: Lebensgemeinschaft von Pilzen und Wurzeln, die Nährstoffe aufnimmt
- Shifting Cultivation :: Wanderfeldbau mit Brandrodung und langer Brache
- Hauptursachen der großflächigen Rodung :: Rinderweiden, Soja, Palmöl, Holz, Bergbau
- Agroforstwirtschaft :: Mischung von Bäumen und Feldfrüchten nach dem Vorbild des Stockwerkbaus
- Warum ist der Boden arm? :: Sehr alt, tief verwittert, speichert Nährstoffe schlecht

# Rohstoffe und Ressourcen
id: ressourcen
bereich: Mensch und Umwelt
stufe: 9-12
kurz: Vom Handy bis zum Holz: welche Rohstoffe wir brauchen, wer den Preis zahlt und wie man sie schont.
suche: Rohstoffe, Ressourcen, Reserven, seltene Erden, Lithium, Kobalt, Coltan, Recycling, Kreislaufwirtschaft, virtuelles Wasser, Ressourcenkonflikt, Lieferkettengesetz, Kongo
verwandt: geo/energietraeger, geo/globalisierung, geo/entwicklung-disparitaeten, chemie/metalle-und-rost

In einem Smartphone stecken Dutzende Metalle aus aller Welt. Vieles davon landet nach ein paar Jahren in einer Schublade.

## Begriffe

- **Rohstoff:** unbearbeiteter Stoff aus der Natur
- **Ressourcen:** alle vermuteten Vorkommen, auch die heute noch nicht abbaubaren
- **Reserven:** der Teil, der bekannt ist und sich mit heutiger Technik wirtschaftlich abbauen lässt

> Merke: Steigt der Preis oder verbessert sich die Technik, werden aus Ressourcen Reserven. Deshalb verschieben sich Vorhersagen wie *in 40 Jahren ist Schluss*.

| Art | Beispiele | erneuerbar? |
|---|---|---|
| Energierohstoffe | Kohle, Öl, Gas | nein |
| Metalle | Eisen, Kupfer, Lithium | nein, aber wiederverwertbar |
| Steine und Erden | Sand, Kies, Kalk | nein |
| Biotische Rohstoffe | Holz, Fisch, Baumwolle | ja, wenn man nicht zu viel nimmt |

## Kritische Rohstoffe

**Seltene Erden** sind 17 Metalle, etwa Neodym für Magnete in Windrädern und E-Motoren. Sie sind nicht wirklich selten, kommen aber meist nur in kleinen Anteilen vor. Der größte Teil wird in **China** gewonnen und verarbeitet. **Kobalt** für Akkus kommt überwiegend aus der **Demokratischen Republik Kongo**. Solche Abhängigkeiten machen Lieferungen politisch erpressbar.

## Der versteckte Preis

- **Umwelt:** gerodete Wälder, giftige Schlämme, hoher Wasserverbrauch
- **Menschen:** gefährliche Arbeit, teils Kinderarbeit, Vertreibung
- **Konflikte:** Bewaffnete Gruppen finanzieren sich mit Rohstoffen.

**Ressourcenfluch** heißt die Beobachtung, dass manche rohstoffreiche Länder arm bleiben: Einnahmen gehen an wenige, andere Wirtschaftszweige verkümmern, Korruption nimmt zu. Zwangsläufig ist das nicht, wie Norwegen und Botsuana zeigen.

**Virtuelles Wasser** steckt unsichtbar in Produkten. Für ein Baumwoll-T-Shirt sind es im Weltdurchschnitt rund 2.500 Liter.

## Besser wirtschaften

1. **Vermeiden:** Dinge länger nutzen, teilen, reparieren
2. **Wiederverwenden:** gebraucht kaufen
3. **Recyceln:** Metalle zurückgewinnen
4. **Kontrollieren:** Unternehmen für ihre Lieferketten verantwortlich machen

In der **Kreislaufwirtschaft** wird schon beim Entwurf daran gedacht, dass man Teile tauschen und trennen kann.

## Aufgaben
? Was ist der Unterschied zwischen Reserven und Ressourcen?
! Reserven sind bekannt und heute wirtschaftlich abbaubar. Ressourcen umfassen auch vermutete und noch nicht abbaubare Vorkommen.
? Ist Holz ein erneuerbarer Rohstoff?
! Ja, aber nur, wenn nicht mehr gefällt wird, als nachwächst.
? Warum sind seltene Erden trotz ihres Namens ein politisches Thema?
! Förderung und Verarbeitung liegen größtenteils in einem Land. Andere Staaten sind abhängig und können unter Druck gesetzt werden.
? Ein T-Shirt enthält 2.500 l virtuelles Wasser. Wie viele Badewannen mit 150 l sind das?
! $2500 : 150 \approx 17$ Badewannen
? Erkläre den Ressourcenfluch in einer Wirkungskette.
! Hohe Rohstoffeinnahmen, Konzentration auf den Export, andere Branchen werden vernachlässigt, wenige kontrollieren das Geld, Korruption und Abhängigkeit vom Weltmarktpreis.
? Verlängert ein Handy, das vier statt zwei Jahre genutzt wird, die Reichweite der Rohstoffe? Begründe.
! Ja. Pro Nutzungsjahr werden nur halb so viele Geräte hergestellt, also sinkt auch der Bedarf an Rohstoffen und Energie für die Herstellung.
? Deutschland könnte selbst Lithium fördern. Nenne ein Argument dafür und eins dagegen.
! Dafür: weniger Abhängigkeit, strenge Umweltregeln. Dagegen: Eingriff in Landschaft und Grundwasser vor Ort, möglicherweise höhere Kosten.

## Karten
- Reserven :: Bekannte, heute wirtschaftlich abbaubare Vorkommen
- Seltene Erden :: 17 Metalle, wichtig für Magnete und Elektronik
- Virtuelles Wasser :: Wasser, das bei der Herstellung eines Produkts gebraucht wurde
- Ressourcenfluch :: Reiche Vorkommen, trotzdem Armut und Korruption
- Kreislaufwirtschaft :: Produkte so nutzen, dass Material möglichst nicht verloren geht
- Wichtigstes Förderland für Kobalt :: Demokratische Republik Kongo
