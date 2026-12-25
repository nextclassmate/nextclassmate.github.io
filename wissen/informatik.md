# Algorithmen und ihre Bausteine
id: algorithmen
bereich: Programmieren
stufe: 6-9
kurz: Was einen Algorithmus ausmacht und wie Sequenz, Verzweigung und Schleife jedes Programm tragen.
suche: Algorithmus, Struktogramm, Programmablaufplan, Sequenz, Verzweigung, Schleife, Kontrollstruktur, Pseudocode, Schreibtischtest
verwandt: informatik/python-grundlagen, informatik/suchen-und-sortieren

Ein Algorithmus ist eine eindeutige Schrittfolge, die ein Problem löst. Er steht noch nicht in einer Programmiersprache. Wer den Ablauf klar formulieren kann, hat den schwierigsten Teil des Programmierens schon geschafft.

## Eigenschaften

- **Eindeutig**: Jeder Schritt lässt nur eine Deutung zu.
- **Ausführbar**: Jeder Schritt ist wirklich machbar.
- **Endlich beschrieben**: Die Anleitung hat eine begrenzte Länge.
- **Terminierend**: Er endet nach endlich vielen Schritten.
- **Determiniert**: Gleiche Eingaben führen zum gleichen Ergebnis.

Ein Kochrezept erfüllt das nur teilweise: „eine Prise Salz“ ist für Menschen verständlich, für einen Computer nicht eindeutig. Es gibt auch Verfahren, die bewusst Zufall benutzen und deshalb nicht determiniert sind.

## Die drei Bausteine

| Baustein | Bedeutung | Beispiel |
|---|---|---|
| Sequenz | Schritte nacheinander | Tür öffnen, eintreten, Tür schließen |
| Verzweigung | abhängig von einer Bedingung | wenn es regnet, dann Schirm nehmen |
| Schleife | Wiederholung | solange der Topf nicht voll ist, Wasser nachfüllen |

Aus diesen drei Bausteinen lässt sich jeder Ablauf zusammensetzen, den ein Computer berechnen kann. Schleifen gibt es in zwei Grundformen: Bei der **Zählschleife** steht die Anzahl der Durchläufe vorher fest. Die **bedingte Schleife** läuft, solange eine Bedingung gilt.

## Darstellen als Struktogramm

Ein Struktogramm (Nassi-Shneiderman-Diagramm) zeigt den Aufbau als ineinandergesetzte Blöcke. Hier wird die größte Zahl einer Liste gesucht:

```svg Struktogramm: Das Maximum einer Liste bestimmen.
<svg viewBox="0 0 560 330">
<rect class="s-paper" x="50" y="15" width="460" height="300"/>
<rect class="s-a" x="50" y="95" width="460" height="40"/>
<rect class="s-a" x="50" y="95" width="40" height="180"/>
<path class="s-line" d="M50 15H510V315H50ZM50 55H510M50 95H510M90 135H510M90 135V275M50 275H510M90 195H510M330 195V275M90 135L330 195L510 135"/>
<text class="s-t" x="64" y="41">Eingabe: Liste mit Zahlen</text>
<text class="s-t" x="64" y="81">max = erste Zahl der Liste</text>
<text class="s-t" x="64" y="121">für jede Zahl z der Liste</text>
<text class="s-tb" x="322" y="158" text-anchor="middle">z &gt; max ?</text>
<text class="s-t" x="104" y="187">ja</text>
<text class="s-t" x="474" y="187">nein</text>
<text class="s-t" x="210" y="240" text-anchor="middle">max = z</text>
<text class="s-t" x="420" y="240" text-anchor="middle">nichts tun</text>
<text class="s-t" x="64" y="301">Ausgabe: max</text>
</svg>
```

## Prüfen mit dem Schreibtischtest

Beim Schreibtischtest spielst du selbst Computer. Du legst eine Tabelle an und notierst nach jedem Schritt die Werte der Variablen.

> Beispiel: Liste 4, 9, 2, 11
>
> | z | z > max? | max danach |
> |---|---|---|
> | Start | | 4 |
> | 4 | nein | 4 |
> | 9 | ja | 9 |
> | 2 | nein | 9 |
> | 11 | ja | 11 |

> Tipp: Teste immer auch Sonderfälle: eine leere Liste, nur ein Element, lauter gleiche Werte, negative Zahlen.

> Fehler: Wer im Beispiel mit `max = 0` startet, bekommt bei lauter negativen Zahlen das falsche Ergebnis 0. Starte mit dem ersten Listenelement.

## Aufgaben
? Welche Eigenschaft verletzt diese Anleitung? „Setze x auf 1. Wiederhole: Addiere 1 zu x. Höre auf, wenn x gleich 0 ist.“
! Sie terminiert nicht. $x$ wird immer größer und erreicht nie 0, die Schleife läuft mathematisch gesehen endlos.
? Zählschleife oder bedingte Schleife? a) Alle 30 Namen einer Liste vorlesen. b) Ein Passwort abfragen, bis es stimmt.
! a) Zählschleife, die Anzahl steht vorher fest. b) Bedingte Schleife, niemand weiß vorher, wie viele Versuche nötig sind.
? Formuliere einen Algorithmus, der aus einer Liste von Noten den Durchschnitt berechnet.
! 1. Setze summe auf 0 und anzahl auf 0.
2. Für jede Note: Addiere sie zu summe und erhöhe anzahl um 1.
3. Wenn anzahl gleich 0 ist, gib „keine Noten“ aus.
4. Sonst gib summe geteilt durch anzahl aus.

Ohne Schritt 3 würde bei leerer Liste durch null geteilt.
? Was gibt dieser Ablauf bei der Eingabe 13 aus? „Solange n größer als 1 ist: Schreibe den Rest von n geteilt durch 2 auf und setze n auf das ganzzahlige Ergebnis der Division. Schreibe zuletzt n auf.“
! 13: Rest 1, n = 6. 6: Rest 0, n = 3. 3: Rest 1, n = 1. Dann 1. Aufgeschrieben wird 1, 0, 1, 1. Rückwärts gelesen ist das 1101, die Binärdarstellung von 13.

## Karten
- Algorithmus :: Eindeutige, ausführbare und endliche Schrittfolge zur Lösung eines Problems
- Die drei Kontrollstrukturen :: Sequenz, Verzweigung, Schleife
- Terminierend :: Der Algorithmus endet nach endlich vielen Schritten
- Determiniert :: Gleiche Eingabe führt immer zum gleichen Ergebnis
- Zählschleife und bedingte Schleife :: Zählschleife: Anzahl steht fest. Bedingte Schleife: läuft, solange eine Bedingung gilt
- Schreibtischtest :: Ablauf von Hand durchgehen und die Variablenwerte in einer Tabelle notieren

# Webseiten mit HTML und CSS
id: html-css
bereich: Programmieren
stufe: 7-11
kurz: Aufbau einer Webseite verstehen, wichtige HTML-Elemente benutzen und sie mit CSS gestalten.
suche: HTML, CSS, Webseite, Tag, Element, Attribut, Link, Selektor, Klasse, Browser, Überschrift, Bild einbinden, JavaScript
verwandt: informatik/netzwerke-und-internet, informatik/algorithmen, kunst/komposition

Jede Webseite ist im Kern ein Text mit Markierungen. Öffne eine leere Datei, speichere sie als `index.html`, und dein Browser zeigt sie an.

## Drei Sprachen, drei Aufgaben

| Sprache | Aufgabe | Vergleich beim Haus |
|---|---|---|
| HTML | Inhalt und Struktur | Wände und Räume |
| CSS | Aussehen | Farbe und Möbel |
| JavaScript | Verhalten | Lichtschalter |

> Merke: HTML ist keine Programmiersprache, sondern eine **Auszeichnungssprache**. Sie kennt keine Schleifen und Bedingungen.

## Ein Grundgerüst

```
<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="utf-8">
    <title>Meine Seite</title>
  </head>
  <body>
    <h1>Hallo</h1>
    <p>Das ist ein <strong>Absatz</strong>.</p>
  </body>
</html>
```

Im `head` stehen Angaben *über* die Seite, im `body` das, was man sieht.

## Tags

Die meisten Elemente haben einen öffnenden und einen schließenden **Tag**, zum Beispiel `<p>` und `</p>`. **Attribute** geben zusätzliche Angaben.

| Element | Bedeutung |
|---|---|
| `h1` bis `h6` | Überschriften, `h1` ist die wichtigste |
| `p` | Absatz |
| `ul`, `ol`, `li` | Liste mit Punkten, nummerierte Liste, Eintrag |
| `a` | Link, Ziel im Attribut `href` |
| `img` | Bild, Quelle in `src`, Beschreibung in `alt` |

> Beispiel: `<a href="kontakt.html">Kontakt</a>` macht aus dem Wort *Kontakt* einen Link.

Das `alt` beim Bild ist wichtig: Blinde Menschen bekommen es vorgelesen, und es erscheint, wenn das Bild fehlt.

> Fehler: Falsch verschachtelt: `<p><strong>Text</p></strong>`. Was zuletzt geöffnet wurde, wird zuerst geschlossen.

## Gestalten mit CSS

Eine Regel besteht aus **Selektor**, **Eigenschaft** und **Wert**:

```
p { color: navy; font-size: 18px; }
.wichtig { background: yellow; }
#kopf { text-align: center; }
```

- `p` trifft alle Absätze.
- `.wichtig` trifft alle Elemente mit `class="wichtig"`.
- `#kopf` trifft das eine Element mit `id="kopf"`.

Eingebunden wird die Datei im `head`: `<link rel="stylesheet" href="stil.css">`. So änderst du mit einer Datei das Aussehen aller Seiten.

> Tipp: Rechtsklick auf eine Webseite und *Untersuchen*: Du siehst HTML und CSS jeder Seite und kannst Werte zum Ausprobieren ändern. Die echte Seite bleibt dabei unverändert.

## Aufgaben
? Schreibe eine Liste mit Punkten und den Einträgen *Äpfel* und *Birnen*.
! `<ul><li>Äpfel</li><li>Birnen</li></ul>`
? Finde den Fehler: `<h1>Willkommen<h1>`
! Der schließende Tag braucht einen Schrägstrich: `<h1>Willkommen</h1>`.
? Alle Überschriften der ersten Ebene sollen grün sein. Schreibe die CSS-Regel.
! `h1 { color: green; }`
? Wann nimmst du eine Klasse, wann eine id?
! Eine Klasse, wenn mehrere Elemente gleich aussehen sollen. Eine id, wenn es genau ein bestimmtes Element ist, denn jede id darf auf einer Seite nur einmal vorkommen.

## Karten
- HTML :: Auszeichnungssprache für Inhalt und Struktur einer Webseite
- CSS :: Sprache für das Aussehen einer Webseite
- Element für einen Link :: `a` mit dem Attribut `href`
- Zweck von `alt` bei Bildern :: Beschreibung für Vorleseprogramme und wenn das Bild fehlt
- Selektor für eine Klasse :: Punkt vor dem Namen, etwa `.wichtig`
- Selektor für eine id :: Raute vor dem Namen, etwa `#kopf`
- Unterschied head und body :: Angaben über die Seite; sichtbarer Inhalt

# Python: die Grundlagen
id: python-grundlagen
bereich: Programmieren
stufe: 8-11
kurz: Variablen, Bedingungen, Schleifen, Listen und Funktionen in Python lesen und selbst schreiben.
suche: Python, Variable, Datentyp, if, for, while, Funktion, def, return, Liste, String, input, print, range, Dictionary
verwandt: informatik/algorithmen, informatik/objektorientierung, informatik/rekursion

Python liest sich fast wie Englisch und wird trotzdem in Forschung und Industrie eingesetzt. Diese Übersicht reicht für die meisten Schulaufgaben. Tippe die Beispiele ab und verändere sie, durch bloßes Lesen lernt man Programmieren nicht.

## Variablen und Typen

```python
name = "Mira"        # str, Text
alter = 16           # int, ganze Zahl
groesse = 1.68       # float, Kommazahl mit Punkt
volljaehrig = False  # bool, Wahrheitswert
```

Das Gleichheitszeichen ist eine **Zuweisung**: Rechts wird gerechnet, das Ergebnis bekommt links einen Namen. Deshalb ist `x = x + 1` sinnvoll und bedeutet „erhöhe x um 1“. `input()` liefert immer Text. Zum Rechnen brauchst du `int(input("Alter: "))`.

| Operator | Bedeutung | Beispiel |
|---|---|---|
| `/` | Division | `7 / 2` ist `3.5` |
| `//` | ganzzahlige Division | `7 // 2` ist `3` |
| `%` | Rest (Modulo) | `7 % 2` ist `1` |
| `**` | Potenz | `2 ** 5` ist `32` |

## Verzweigungen

```python
punkte = 11
if punkte >= 13:
    print("sehr gut")
elif punkte >= 10:
    print("gut")
else:
    print("weiter üben")
```

Was zu einem Block gehört, legt in Python die **Einrückung** fest, üblich sind vier Leerzeichen.

> Fehler: `=` weist zu, `==` vergleicht. In einer Bedingung brauchst du fast immer `==`.

## Schleifen

```python
for i in range(1, 6):   # 1, 2, 3, 4, 5
    print(i * i)

guthaben = 100
jahre = 0
while guthaben < 200:
    guthaben = guthaben * 1.05
    jahre = jahre + 1
print(jahre)            # 15
```

Bei `range(1, 6)` ist der Endwert nicht mehr dabei.

## Listen und Dictionaries

```python
noten = [2, 1, 3]
noten.append(2)         # [2, 1, 3, 2]
print(noten[0])         # 2, die Zählung beginnt bei 0
print(noten[-1])        # 2, das letzte Element
print(sum(noten) / len(noten))   # 2.0

vokabeln = {"Haus": "house", "Baum": "tree"}
print(vokabeln["Baum"]) # tree
```

Eine Liste greift über die Position zu, ein Dictionary über einen Schlüssel.

## Funktionen

Eine Funktion bekommt Werte (**Parameter**), arbeitet damit und liefert mit `return` ein Ergebnis zurück.

```python
def brutto(netto, satz=19):
    return netto * (100 + satz) / 100

print(brutto(50))       # 59.5
print(brutto(50, 7))    # 53.5
```

> Merke: `print` zeigt etwas an, `return` gibt einen Wert zum Weiterrechnen zurück. Eine Funktion ohne `return` liefert `None`.

> Tipp: Lies Fehlermeldungen von unten nach oben. Die letzte Zeile nennt die Art des Fehlers, darüber steht die Zeilennummer.

## Aufgaben
? Was gibt `print(17 // 5, 17 % 5)` aus?
! `3 2`. Die 5 passt dreimal in die 17, es bleibt der Rest 2.
? Was ist die Ausgabe?

```python
s = 0
for i in range(2, 9, 3):
    s = s + i
print(s)
```
! `15`. `range(2, 9, 3)` liefert 2, 5 und 8, die Summe ist 15.
? Schreibe eine Funktion `ist_gerade(n)`, die `True` oder `False` zurückgibt.
! Der Vergleich liefert schon einen Wahrheitswert, ein `if` ist nicht nötig.

```python
def ist_gerade(n):
    return n % 2 == 0
```
? Schreibe eine Funktion, die zählt, wie oft ein Buchstabe in einem Wort vorkommt.
! Du gehst alle Zeichen durch und zählst die Treffer.

```python
def zaehle(wort, buchstabe):
    anzahl = 0
    for zeichen in wort:
        if zeichen == buchstabe:
            anzahl = anzahl + 1
    return anzahl

print(zaehle("Banane", "n"))   # 2
```
? Finde den Fehler: `alter = input("Alter: ")` und danach `if alter >= 18:`
! `input` liefert Text, und Text lässt sich nicht mit einer Zahl vergleichen (`TypeError`). Richtig ist `alter = int(input("Alter: "))`.

## Karten
- Unterschied zwischen `=` und `==` :: `=` weist einen Wert zu, `==` vergleicht zwei Werte
- Was liefert `7 % 2`? :: `1`, den Rest der Division
- Welche Zahlen liefert `range(1, 6)`? :: 1, 2, 3, 4, 5
- Index des ersten Listenelements :: 0
- Unterschied zwischen `print` und `return` :: `print` zeigt an, `return` gibt einen Wert an die aufrufende Stelle zurück
- Datentyp von `input()` :: Immer Text (`str`)
- Zugriff in Liste und Dictionary :: Liste über die Position, Dictionary über den Schlüssel

# So ist ein Computer aufgebaut
id: computer-aufbau
bereich: Daten und Codierung
stufe: 5-8
kurz: Prozessor, Arbeitsspeicher, Festplatte: was in Handy und Laptop steckt und wie die Teile zusammenarbeiten.
suche: Hardware, Software, CPU, Prozessor, RAM, Arbeitsspeicher, SSD, Festplatte, EVA-Prinzip, Betriebssystem, Byte, Gigabyte, Dateiendung
verwandt: informatik/binaersystem, informatik/algorithmen, informatik/sicher-im-netz

Handy, Laptop, Spielkonsole und Waschmaschine haben etwas gemeinsam: In allen steckt ein Computer. Und alle arbeiten nach demselben Prinzip.

## EVA

**Eingabe, Verarbeitung, Ausgabe.** Du tippst auf eine Taste, der Computer berechnet etwas, auf dem Bildschirm erscheint ein Buchstabe.

| Eingabe | Verarbeitung | Ausgabe |
|---|---|---|
| Tastatur, Maus, Mikrofon, Kamera, Touchscreen | Prozessor, Arbeitsspeicher | Bildschirm, Lautsprecher, Drucker |

Ein Touchscreen ist beides: Eingabe *und* Ausgabe.

## Die wichtigsten Teile

| Teil | Aufgabe | Vergleich |
|---|---|---|
| Prozessor (CPU) | führt Befehle aus | Koch |
| Arbeitsspeicher (RAM) | hält bereit, was gerade gebraucht wird | Arbeitsplatte |
| Speicher (SSD, Festplatte) | bewahrt Daten dauerhaft auf | Vorratsschrank |
| Mainboard | verbindet alle Teile | Küche mit Wegen |
| Grafikprozessor (GPU) | berechnet Bilder, viele Aufgaben gleichzeitig | viele Helfer für einfache Arbeit |

> Merke: Der Arbeitsspeicher ist schnell, aber **vergesslich**. Ohne Strom ist alles weg. Deshalb musst du speichern.

## Hardware und Software

**Hardware** kannst du anfassen. **Software** sind die Programme. Das **Betriebssystem** (Windows, macOS, Linux, Android, iOS) vermittelt zwischen beiden: Es startet Programme, verwaltet Dateien und verteilt Rechenzeit.

## Wie viel passt hinein?

Die kleinste Einheit ist ein **Bit**: 0 oder 1. Acht Bit sind ein **Byte**.

| Einheit | Größe | Beispiel |
|---|---|---|
| Kilobyte (KB) | 1.000 Byte | kurzer Text |
| Megabyte (MB) | 1.000 KB | Foto: etwa 3 bis 5 MB |
| Gigabyte (GB) | 1.000 MB | Spielfilm: mehrere GB |
| Terabyte (TB) | 1.000 GB | große Festplatte |

> Beispiel: Wie viele Fotos zu 4 MB passen auf 64 GB? $64.000 : 4 = 16.000$ Fotos.

## Dateien

Die **Endung** verrät die Art: `.pdf` Dokument, `.jpg` und `.png` Bild, `.mp3` Ton, `.mp4` Video, `.exe` Programm für Windows. Vorsicht bei `.exe` aus unbekannten Mails.

> Fehler: *Mein Handy ist langsam, ich brauche mehr Speicher.* *Speicher* meint zwei verschiedene Dinge. Mehr Platz für Fotos macht ein Gerät nicht schneller. Bremsen können ein alter Prozessor, zu wenig Arbeitsspeicher oder ein *fast voller* Dauerspeicher. Nur im letzten Fall hilft Löschen.

> Tipp: Wichtige Dateien gehören an mindestens zwei Orte, zum Beispiel auf den Laptop und auf einen USB-Stick. Das nennt man **Backup**.

## Aufgaben
? Eingabe- oder Ausgabegerät? Drucker, Mikrofon, Touchscreen, Kopfhörer, Kamera
! Eingabe: Mikrofon, Kamera. Ausgabe: Drucker, Kopfhörer. Beides: Touchscreen.
? Der Strom fällt aus, dein ungespeicherter Text ist weg, deine Fotos sind noch da. Warum?
! Der Text lag nur im Arbeitsspeicher, der ohne Strom alles verliert. Die Fotos liegen auf SSD oder Festplatte.
? Wie viele Lieder zu 5 MB passen auf 2 GB?
! $2.000 : 5 = 400$ Lieder.
? Beschreibe das EVA-Prinzip an einem Fahrkartenautomaten.
! Eingabe: Ziel wählen und Geld einwerfen. Verarbeitung: Preis und Rückgeld berechnen. Ausgabe: Fahrkarte und Rückgeld.

## Karten
- EVA-Prinzip :: Eingabe, Verarbeitung, Ausgabe
- CPU :: Prozessor, führt Befehle aus
- RAM :: Arbeitsspeicher, schnell, verliert ohne Strom alles
- SSD :: Dauerhafter Speicher ohne bewegliche Teile
- 1 Byte :: 8 Bit
- Betriebssystem :: Software, die Hardware und Programme verwaltet
- Backup :: Sicherungskopie an einem zweiten Ort

# Tabellenkalkulation
id: tabellenkalkulation
bereich: Daten und Codierung
stufe: 6-10
kurz: Formeln, Zellbezüge und Diagramme in Excel, LibreOffice oder Google Tabellen sicher benutzen.
suche: Tabellenkalkulation, Excel, LibreOffice Calc, Google Tabellen, Formel, SUMME, MITTELWERT, WENN, relativer Bezug, absoluter Bezug, Diagramm, Zelle
verwandt: informatik/algorithmen, informatik/sql, wirtschaft/taschengeld, mathe/prozentrechnung

Du änderst eine Zahl, und die ganze Rechnung stimmt sofort wieder. Das ist der Grund, warum fast jede Firma mit Tabellen arbeitet.

## Zellen und Formeln

Jede **Zelle** hat eine Adresse aus Spalte und Zeile: `B3` liegt in Spalte B, Zeile 3. Eine **Formel** beginnt immer mit `=`.

| Eingabe | Bedeutung |
|---|---|
| `=B2+B3` | Summe zweier Zellen |
| `=B2*1,19` | Wert aus B2 mal 1,19 |
| `=SUMME(B2:B10)` | alle Zellen von B2 bis B10 addieren |
| `=MITTELWERT(B2:B10)` | Durchschnitt |
| `=MAX(B2:B10)` | größter Wert |
| `=ANZAHL(B2:B10)` | wie viele Zellen eine Zahl enthalten |

> Merke: Schreib in Formeln möglichst Zelladressen statt Zahlen. Ändert sich der Wert in der Zelle, rechnet die Formel von selbst neu.

## Relativ oder absolut?

Kopierst du eine Formel nach unten, wandern die Adressen mit. Aus `=B2*2` wird eine Zeile tiefer `=B3*2`. Das ist ein **relativer Bezug**.

Soll eine Adresse gleich bleiben, setzt du Dollarzeichen: `$E$1`. Das ist ein **absoluter Bezug**.

> Beispiel: In E1 steht der Rabatt 0,2, in Spalte B stehen Preise. In C2 schreibst du `=B2*(1-$E$1)` und ziehst die Formel nach unten. B2 wird zu B3, B4 und so weiter, E1 bleibt fest.

## Entscheiden mit WENN

`=WENN(Bedingung; Dann; Sonst)`

`=WENN(C2>=50; "bestanden"; "nicht bestanden")` prüft, ob in C2 mindestens 50 steht. Text gehört in Anführungszeichen.

## Das passende Diagramm

| Diagramm | Gut für |
|---|---|
| Säulen | Werte vergleichen |
| Linie | Entwicklung über die Zeit |
| Kreis | Anteile an einem Ganzen, bei wenigen Teilen |

> Fehler: Bei Säulen eine Achse, die nicht bei 0 beginnt. Kleine Unterschiede sehen dann riesig aus.

> Tipp: Zeigt eine Zelle `#####`, ist nur die Spalte zu schmal. Bei `#DIV/0!` teilst du durch null oder durch eine leere Zelle.

## Aufgaben
? In A1 bis A5 stehen Noten. Mit welcher Formel berechnest du den Durchschnitt?
! `=MITTELWERT(A1:A5)`
? In C2 steht `=A2+B2`. Du kopierst sie nach C5. Was steht dort?
! `=A5+B5`, denn beide Bezüge sind relativ.
? In D2 steht `=C2*$F$1`. Was steht nach dem Kopieren in D4?
! `=C4*$F$1`. C2 wandert mit, F1 bleibt fest.
? Schreib eine Formel, die *teuer* ausgibt, wenn B2 über 100 liegt, sonst *ok*.
! `=WENN(B2>100; "teuer"; "ok")`

## Karten
- Womit beginnt eine Formel? :: Mit einem Gleichheitszeichen
- Relativer Bezug :: Adresse wandert beim Kopieren mit, etwa `B2`
- Absoluter Bezug :: Adresse bleibt beim Kopieren gleich, etwa `$B$2`
- Bereich von B2 bis B10 :: B2:B10
- Aufbau der WENN-Funktion :: Bedingung; Dann; Sonst
- Diagramm für eine Entwicklung über die Zeit :: Liniendiagramm

# Binärsystem, Hexadezimalsystem und Zeichen
id: binaersystem
bereich: Daten und Codierung
stufe: 7-11
kurz: Zahlen zwischen Dezimal, Binär und Hexadezimal umrechnen und wissen, wie Text, Farben und Bilder zu Bits werden.
suche: Bit, Byte, Dualsystem, Hexadezimal, Umrechnung, ASCII, Unicode, UTF-8, Zweierkomplement, RGB, Kibibyte, Codierung
verwandt: informatik/logik-und-schaltungen, informatik/python-grundlagen, mathe/potenzen-wurzeln-logarithmen

Ein Computer unterscheidet technisch nur zwei Zustände, geschrieben 0 und 1. Alles andere, ob Zahl, Text oder Foto, ist eine Vereinbarung darüber, was eine Folge von Nullen und Einsen bedeutet.

## Stellenwertsysteme

Im Dezimalsystem ist jede Stelle zehnmal so viel wert wie die rechts davon. Im Binärsystem ist sie zweimal so viel wert:

| Stellenwert | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|---|
| Bits | 1 | 0 | 1 | 1 | 0 | 1 | 1 | 0 |

$$ 10110110_2 = 128 + 32 + 16 + 4 + 2 = 182 $$

Ein **Bit** ist eine Stelle, ein **Byte** sind acht. Mit $n$ Bits lassen sich $2^n$ verschiedene Werte darstellen. Ein Byte reicht für 256 Werte, etwa 0 bis 255.

## Umrechnen

**Dezimal nach binär:** Teile fortlaufend durch 2, notiere die Reste und lies sie von unten nach oben.

> Beispiel: 45 : 2 = 22 Rest 1, 22 : 2 = 11 Rest 0, 11 : 2 = 5 Rest 1, 5 : 2 = 2 Rest 1, 2 : 2 = 1 Rest 0, 1 : 2 = 0 Rest 1. Von unten gelesen: $101101_2$. Probe: $32 + 8 + 4 + 1 = 45$.

**Hexadezimal** hat die Basis 16 mit den Ziffern 0 bis 9 und A bis F (A = 10, F = 15). Es ist eine Kurzschrift für Binärzahlen: Vier Bits entsprechen genau einer Hexziffer.

$$ 1011\,0110_2 = \text{B}6_{16}, \qquad \text{denn } 1011_2 = 11 = \text{B} \text{ und } 0110_2 = 6 $$

> Fehler: Beginne beim Gruppieren in Vierer immer **rechts** und fülle links mit Nullen auf. $101101_2$ wird zu $0010\,1101_2 = 2\text{D}_{16}$.

## Binär addieren und negative Zahlen

Es gilt $1 + 1 = 10_2$, also 0 mit Übertrag 1. Negative Zahlen speichert man meist im **Zweierkomplement**: alle Bits umdrehen und 1 addieren. Bei 8 Bits wird aus $5 = 00000101$ so $-5 = 11111011$. Der Wertebereich ist dann $-128$ bis $127$. Der Vorteil: Dasselbe Addierwerk kann auch subtrahieren.

## Text, Farben, Bilder

- **Text**: ASCII ordnet 128 Zeichen je eine Zahl zu, A ist 65, a ist 97. **Unicode** gibt Zeichen aus fast allen Schriften der Welt eine Nummer. Die verbreitete Speicherform **UTF-8** braucht je Zeichen 1 bis 4 Byte: A eins, ä zwei.
- **Farben**: RGB speichert je ein Byte für Rot, Grün und Blau. `#FF8000` heißt Rot 255, Grün 128, Blau 0, ein Orange. Möglich sind $2^{24}$, also rund 16,8 Millionen Farben.
- **Bilder**: Ein unkomprimiertes Bild braucht Breite mal Höhe mal Farbtiefe. Verfahren wie PNG sparen ohne Verlust, JPEG lässt Details weg.

> Merke: Ein Kilobyte sind 1000 Byte, ein Kibibyte sind 1024 Byte. Im Alltag wird das oft vermischt, deshalb zeigt mancher Rechner für eine Festplatte weniger an, als auf der Packung steht.

## Aufgaben
? Rechne $110101_2$ ins Dezimalsystem um.
! $32 + 16 + 4 + 1 = 53$
? Schreibe 200 binär und hexadezimal.
! $200 = 128 + 64 + 8 = 11001000_2$. In Vierergruppen: $1100 = 12 = \text{C}$ und $1000 = 8$, also $\text{C}8_{16}$. Probe: $12 \cdot 16 + 8 = 200$.
? Addiere binär: $1011_2 + 0110_2$.
! $10001_2$. Probe dezimal: $11 + 6 = 17 = 16 + 1$.
? Stelle $-20$ im Zweierkomplement mit 8 Bits dar.
! $20 = 00010100$. Umdrehen: $11101011$. Plus 1: $11101100$. Probe: $-128 + 64 + 32 + 8 + 4 = -20$.
? Wie groß ist ein unkomprimiertes Bild mit 1920 mal 1080 Pixeln und 24 Bit Farbtiefe?
! $1920 \cdot 1080 = 2\,073\,600$ Pixel zu je 3 Byte ergeben $6\,220\,800$ Byte, also rund 6,2 MB.

## Karten
- Bit und Byte :: Ein Bit ist 0 oder 1, ein Byte sind 8 Bit
- Wie viele Werte lassen sich mit $n$ Bits darstellen? :: $2^n$
- Dezimal nach binär :: Fortlaufend durch 2 teilen und die Reste von unten nach oben lesen
- Eine Hexziffer entspricht wie vielen Bits? :: Vier
- Hexziffer F :: 15
- Zweierkomplement bilden :: Alle Bits umdrehen, dann 1 addieren
- Unicode und UTF-8 :: Unicode nummeriert die Zeichen, UTF-8 legt fest, wie die Nummern in Bytes gespeichert werden

# Logik und digitale Schaltungen
id: logik-und-schaltungen
bereich: Daten und Codierung
stufe: 9-12
kurz: UND, ODER, NICHT und XOR verknüpfen, Wahrheitstabellen aufstellen und verstehen, wie ein Rechner addiert.
suche: Boolesche Algebra, Wahrheitstabelle, Gatter, AND, OR, NOT, XOR, NAND, De Morgan, Halbaddierer, Volladdierer, Aussagenlogik
verwandt: informatik/binaersystem, informatik/python-grundlagen

Aus wenigen einfachen Verknüpfungen von Wahr und Falsch lässt sich ein kompletter Prozessor bauen. Dieselbe Logik benutzt du in jeder `if`-Bedingung.

## Die Grundverknüpfungen

| $a$ | $b$ | $a \wedge b$ (UND) | $a \vee b$ (ODER) | $a \oplus b$ (XOR) |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 |

NICHT ($\neg a$) kehrt den Wert um. ODER ist einschließend: Es ist auch wahr, wenn beides gilt. XOR heißt „entweder oder“ und ist nur bei verschiedenen Werten wahr. NAND ist das Gegenteil von UND. Allein aus NAND-Gattern lassen sich alle anderen Verknüpfungen bauen.

## Wahrheitstabellen aufstellen

Bei $n$ Variablen gibt es $2^n$ Zeilen. Zähle in den Eingangsspalten einfach binär hoch, dann vergisst du keine. Für Teilterme legst du Hilfsspalten an. Zwei Terme sind gleichwertig, wenn ihre Ergebnisspalten in jeder Zeile übereinstimmen.

## Rechenregeln

- Doppelte Verneinung: $\neg(\neg a) = a$
- Distributivgesetz: $a \wedge (b \vee c) = (a \wedge b) \vee (a \wedge c)$
- Absorption: $a \vee (a \wedge b) = a$
- Komplement: $a \wedge \neg a = 0$ und $a \vee \neg a = 1$
- **De Morgan**: $\neg(a \wedge b) = \neg a \vee \neg b$ und $\neg(a \vee b) = \neg a \wedge \neg b$

> Beispiel: „Nicht (Karte vorhanden und PIN richtig)“ bedeutet „Karte fehlt oder PIN falsch“. Beim Hineinziehen der Verneinung wird aus UND ein ODER.

> Fehler: Das Gegenteil von „alt und reich“ ist nicht „jung und arm“, sondern „nicht alt **oder** nicht reich“.

## Vom Gatter zum Addierer

Ein **Halbaddierer** addiert zwei Bits. Die Summe hat zwei Stellen: das Summenbit $s$ und den Übertrag $c$. Vergleiche mit der Tabelle oben: $s$ ist genau XOR, $c$ genau UND.

```svg Halbaddierer: XOR liefert das Summenbit, UND den Übertrag.
<svg viewBox="0 0 560 240">
<rect class="s-a" x="250" y="35" width="90" height="70"/>
<rect class="s-b" x="250" y="140" width="90" height="70"/>
<path class="s-line" d="M250 35H340V105H250ZM250 140H340V210H250ZM70 52H250M70 88H250M340 70H460M340 175H460"/>
<path class="s-line" d="M190 52V157H250M150 88V193H250"/>
<circle class="s-line" cx="190" cy="52" r="3"/>
<circle class="s-line" cx="150" cy="88" r="3"/>
<text class="s-tb" x="295" y="75" text-anchor="middle">XOR</text>
<text class="s-tb" x="295" y="180" text-anchor="middle">UND</text>
<text class="s-tb" x="52" y="57" text-anchor="middle">a</text>
<text class="s-tb" x="52" y="93" text-anchor="middle">b</text>
<text class="s-t" x="470" y="75">s (Summe)</text>
<text class="s-t" x="470" y="180">c (Übertrag)</text>
</svg>
```

Ab der zweiten Stelle kommt der Übertrag der vorherigen Stelle dazu, es sind also drei Bits zu addieren. Das leistet ein **Volladdierer** aus zwei Halbaddierern und einem ODER. Hintereinandergeschaltet addieren acht davon zwei Bytes.

## Term aus einer Tabelle ablesen

Für jede Zeile mit Ergebnis 1 schreibst du eine UND-Verknüpfung aller Variablen, wobei Nullen verneint werden. Diese Terme verbindest du mit ODER (**disjunktive Normalform**). Für XOR ergibt das $(\neg a \wedge b) \vee (a \wedge \neg b)$.

## Aufgaben
? Werte $\neg a \vee (b \wedge c)$ für $a = 1$, $b = 1$, $c = 0$ aus.
! $\neg 1 = 0$ und $1 \wedge 0 = 0$, also $0 \vee 0 = 0$.
? Vereinfache $(a \wedge b) \vee (a \wedge \neg b)$.
! Ausklammern: $a \wedge (b \vee \neg b) = a \wedge 1 = a$.
? Formuliere ohne `not` vor der Klammer: `not (alter < 18 or guthaben == 0)`
! Nach De Morgan: `alter >= 18 and guthaben != 0`. Beide Teilbedingungen werden verneint, aus `or` wird `and`.
? Eine Alarmanlage $A$ soll auslösen, wenn sie scharf ist ($s$) und Tür ($t$) oder Fenster ($f$) offen sind. Gib den Term an. In wie vielen Zeilen der Wahrheitstabelle steht eine 1?
! $A = s \wedge (t \vee f)$. Von 8 Zeilen ist das Ergebnis in 3 gleich 1: $s = 1$ zusammen mit $(t, f) = (0,1), (1,0), (1,1)$.

## Karten
- Wann ist $a \wedge b$ wahr? :: Nur wenn beide wahr sind
- Unterschied zwischen ODER und XOR :: ODER ist auch wahr, wenn beide wahr sind, XOR nur bei genau einem
- Gesetz von De Morgan für UND :: $\neg(a \wedge b) = \neg a \vee \neg b$
- Zeilen einer Wahrheitstabelle mit $n$ Variablen :: $2^n$
- Halbaddierer :: Summenbit mit XOR, Übertrag mit UND
- Besonderheit von NAND :: Aus NAND allein lassen sich alle Verknüpfungen aufbauen

# Bilder und Töne als Zahlen
id: bild-und-ton
bereich: Daten und Codierung
stufe: 9-12
kurz: Pixel, Farbtiefe, Abtastrate und Kompression: Du kannst Dateigrößen berechnen und Formate vergleichen.
suche: Pixel, Auflösung, Farbtiefe, RGB, Rastergrafik, Vektorgrafik, Abtastrate, Digitalisierung, Sampling, Kompression, verlustfrei, verlustbehaftet, JPEG, PNG, MP3
verwandt: informatik/binaersystem, informatik/computer-aufbau, physik/schall, kunst/farbenlehre

Ein Computer kennt nur 0 und 1. Trotzdem zeigt er Urlaubsfotos und spielt Musik. Dazu muss alles in Zahlen übersetzt werden.

## Bilder

Eine **Rastergrafik** besteht aus einzelnen Punkten, den **Pixeln**.

- **Auflösung:** Zahl der Pixel, etwa $1920 \times 1080$
- **Farbtiefe:** Bits pro Pixel. Mit $n$ Bit gibt es $2^n$ Farben.

Beim **RGB-Modell** mischt man Rot, Grün und Blau. Mit je 8 Bit, also 24 Bit pro Pixel, sind das $256^3 \approx 16{,}8$ Millionen Farben. Weiß ist (255, 255, 255), Schwarz (0, 0, 0), reines Rot (255, 0, 0).

> Merke: Größe eines unkomprimierten Bilds = Breite · Höhe · Farbtiefe. Das Ergebnis sind Bit, geteilt durch 8 sind es Byte.

> Beispiel: $1920 \cdot 1080 \cdot 24 = 49\,766\,400$ Bit, geteilt durch 8 sind das rund 6,2 Millionen Byte, also etwa 6,2 MB.

Eine **Vektorgrafik** speichert stattdessen Formen, etwa *Kreis mit Mittelpunkt und Radius*. Sie lässt sich ohne Qualitätsverlust vergrößern. Gut für Logos, ungeeignet für Fotos. Ein bekanntes Format ist SVG.

## Töne

Schall ist eine stetige Welle. Beim **Digitalisieren** misst man ihre Höhe in festen Abständen.

- **Abtastrate:** Messungen pro Sekunde, bei der CD 44.100 Hz
- **Abtasttiefe:** Bits pro Messwert, bei der CD 16
- **Kanäle:** Stereo hat zwei

**Abtasttheorem:** Die Abtastrate muss mehr als doppelt so groß sein wie die höchste Frequenz. Menschen hören bis etwa 20.000 Hz, deshalb reichen 44.100 Messungen pro Sekunde.

> Beispiel: Eine Minute Musik in CD-Qualität: $44\,100 \cdot 16 \cdot 2 \cdot 60 = 84\,672\,000$ Bit, also rund 10,6 MB.

## Kompression

| | verlustfrei | verlustbehaftet |
|---|---|---|
| Idee | Wiederholungen kürzer schreiben | weglassen, was man kaum wahrnimmt |
| Original wiederherstellbar? | ja | nein |
| Formate | PNG, FLAC, ZIP | JPEG, MP3 |
| Gut für | Text, Screenshots, Grafiken | Fotos, Musik zum Hören |

**Lauflängencodierung** ist ein einfaches verlustfreies Verfahren: Aus `WWWWWSSW` wird `5W2S1W`.

> Fehler: Ein JPEG immer wieder bearbeiten und neu speichern. Bei jedem Speichern gehen Details verloren. Behalte das Original.

## Aufgaben
? Wie viele Farben sind mit 4 Bit pro Pixel möglich?
! $2^4 = 16$
? Berechne die Größe eines unkomprimierten Bilds mit $800 \times 600$ Pixeln und 24 Bit in Byte.
! $800 \cdot 600 \cdot 24 : 8 = 1\,440\,000$ Byte, also 1,44 MB.
? Codiere `AAAABBBCCCCCC` mit Lauflängencodierung. Wann lohnt sich das Verfahren nicht?
! `4A3B6C`. Es lohnt sich nicht, wenn sich Zeichen selten wiederholen: Aus `ABC` würde `1A1B1C`, also doppelt so lang.
? Telefonate wurden früher mit 8.000 Hz abgetastet. Welche Frequenzen konnten höchstens übertragen werden?
! Solche unter 4.000 Hz, denn die Abtastrate muss mehr als doppelt so hoch sein wie die Frequenz. Für Sprache reicht das, Musik klingt dumpf.

## Karten
- Pixel :: Einzelner Bildpunkt einer Rastergrafik
- Farbtiefe :: Bits pro Pixel, mit n Bit gibt es 2ⁿ Farben
- Größe eines unkomprimierten Bilds :: Breite · Höhe · Farbtiefe, in Bit
- Vektorgrafik :: Speichert Formen statt Pixel, beliebig vergrößerbar
- Abtastrate :: Zahl der Messungen pro Sekunde
- Abtasttheorem :: Abtastrate mehr als doppelt so groß wie die höchste Frequenz
- Verlustbehaftete Kompression :: Weglassen kaum wahrnehmbarer Teile, etwa JPEG und MP3

# Künstliche Intelligenz verstehen
id: kuenstliche-intelligenz
bereich: Algorithmen
stufe: 8-13
kurz: Wie Maschinen aus Daten lernen, was neuronale Netze und Chatbots tun und wo ihre Grenzen liegen.
suche: KI, künstliche Intelligenz, maschinelles Lernen, neuronales Netz, Trainingsdaten, ChatGPT, Sprachmodell, Bias, Deepfake, überwachtes Lernen, bestärkendes Lernen, Halluzination, Overfitting
verwandt: lernen/ki, informatik/algorithmen, informatik/suchen-und-sortieren, philosophie/willensfreiheit

Niemand kann genau aufschreiben, woran man eine Katze auf einem Foto erkennt. Trotzdem schaffen es Computer. Sie haben die Regeln nicht bekommen, sondern aus Beispielen gelernt.

## Zwei Wege zum Programm

| Klassisches Programm | Maschinelles Lernen |
|---|---|
| Mensch schreibt Regeln | Mensch gibt Beispiele |
| Regeln + Daten ergeben Antwort | Daten + Antworten ergeben ein **Modell** |
| gut nachvollziehbar | oft schwer zu durchschauen |

## Drei Arten zu lernen

- **Überwachtes Lernen:** Beispiele mit richtiger Lösung, etwa 10.000 Fotos mit *Katze* oder *keine Katze*
- **Unüberwachtes Lernen:** Das System findet selbst Gruppen, etwa Kunden mit ähnlichem Verhalten.
- **Bestärkendes Lernen:** Ausprobieren mit Belohnung, etwa beim Spielen von Go

## Das neuronale Netz

```svg Einfaches neuronales Netz. Jede Verbindung hat ein Gewicht, das beim Training angepasst wird.
<svg viewBox="0 0 560 244">
<path class="s-thin" d="M100 50L280 34M100 50L280 88M100 50L280 142M100 50L280 196M100 115L280 34M100 115L280 88M100 115L280 142M100 115L280 196M100 180L280 34M100 180L280 88M100 180L280 142M100 180L280 196M280 34L460 85M280 88L460 85M280 142L460 85M280 196L460 85M280 34L460 150M280 88L460 150M280 142L460 150M280 196L460 150"/>
<g class="s-a"><circle cx="100" cy="50" r="17"/><circle cx="100" cy="115" r="17"/><circle cx="100" cy="180" r="17"/></g>
<g class="s-b"><circle cx="280" cy="34" r="17"/><circle cx="280" cy="88" r="17"/><circle cx="280" cy="142" r="17"/><circle cx="280" cy="196" r="17"/></g>
<g class="s-c"><circle cx="460" cy="85" r="17"/><circle cx="460" cy="150" r="17"/></g>
<text class="s-t" x="100" y="222" text-anchor="middle">Eingabe</text><text class="s-t" x="280" y="236" text-anchor="middle">versteckte Schicht</text><text class="s-t" x="460" y="192" text-anchor="middle">Ausgabe</text>
</svg>
```

Ein künstliches Neuron multipliziert Eingaben mit **Gewichten**, addiert sie und gibt das Ergebnis über eine Aktivierungsfunktion weiter. Beim **Training** vergleicht man die Ausgabe mit der richtigen Lösung und verändert die Gewichte ein kleines Stück so, dass der Fehler sinkt. Das wiederholt man sehr oft.

> Merke: Man testet ein Modell immer mit Daten, die es **nicht** aus dem Training kennt. Wer nur die Übungsaufgaben auswendig lernt, kann den Stoff noch nicht. Bei KI heißt das **Overfitting**.

## Sprachmodelle

Chatbots beruhen auf großen Sprachmodellen. Sie berechnen, welches Textstück (**Token**) als nächstes gut passt, Schritt für Schritt. Das Grundmuster lernen sie aus riesigen Textmengen, danach werden sie mit Rückmeldungen von Menschen verbessert.

Deshalb klingen Antworten überzeugend, auch wenn sie falsch sind. Erfundene Angaben heißen **Halluzinationen**. Wie du KI beim Lernen sinnvoll nutzt, steht unter [[lernen/ki|Mit KI lernen]].

## Chancen und Risiken

| Chancen | Risiken |
|---|---|
| Krankheiten früher erkennen | **Bias:** Vorurteile aus den Daten werden übernommen |
| Übersetzen, Barrieren abbauen | **Deepfakes:** gefälschte Bilder und Stimmen |
| langweilige Arbeit abnehmen | Arbeitsplätze verändern sich |
| Forschung beschleunigen | hoher Strombedarf, Datenschutz |

In der EU regelt der **AI Act** seit 2024 den Umgang mit KI: Je größer das Risiko, desto strenger die Regeln. Manche Anwendungen sind verboten, etwa das Bewerten von Menschen nach ihrem Sozialverhalten.

> Fehler: *Die KI hat entschieden, also ist es objektiv.* Ein Modell spiegelt seine Trainingsdaten. Wurden früher vor allem Männer eingestellt, kann ein Bewerbungsfilter Frauen benachteiligen.

## Aufgaben
? Überwacht, unüberwacht oder bestärkend? a) Spamfilter mit markierten Mails b) Roboter lernt laufen durch Versuch und Irrtum c) Musikdienst gruppiert ähnliche Lieder
! a) Überwacht, b) bestärkend, c) unüberwacht.
? Eine KI erkennt Hunde auf Trainingsfotos zu 99 Prozent, auf neuen Fotos nur zu 60 Prozent. Was ist passiert?
! Overfitting. Sie hat Einzelheiten der Trainingsbilder gelernt statt allgemeiner Merkmale. Mehr und vielfältigere Daten würden helfen.
? Ein Neuron hat die Eingaben 1 und 0,5 mit den Gewichten 0,4 und −0,6. Berechne die gewichtete Summe.
! $1 \cdot 0{,}4 + 0{,}5 \cdot (-0{,}6) = 0{,}4 - 0{,}3 = 0{,}1$
? Soll eine KI Aufsätze benoten dürfen? Nenne je ein Argument und dein Urteil.
! Dafür: schnelle Rückmeldung, keine schlechte Tagesform. Dagegen: Vorurteile in den Daten, fehlende Begründung, ungewöhnliche Ideen werden vielleicht schlecht bewertet. Ein mögliches Urteil: als Hilfe ja, die Note verantwortet die Lehrkraft.

## Karten
- Maschinelles Lernen :: Computer lernt Muster aus Beispielen statt aus fest geschriebenen Regeln
- Überwachtes Lernen :: Training mit Beispielen und richtigen Lösungen
- Overfitting :: Modell lernt Trainingsdaten auswendig und versagt bei neuen Daten
- Bias :: Verzerrung, etwa durch einseitige Trainingsdaten
- Halluzination :: Erfundene, überzeugend klingende Angabe einer KI
- Token :: Textstück, mit dem ein Sprachmodell arbeitet
- AI Act :: EU-Gesetz zu KI, strengere Regeln bei höherem Risiko

# Suchen, Sortieren und Laufzeit
id: suchen-und-sortieren
bereich: Algorithmen
stufe: 10-13
kurz: Lineare und binäre Suche, Selection Sort und Mergesort vergleichen und den Aufwand mit der O-Notation angeben.
suche: Sortieralgorithmus, Bubblesort, Insertionsort, Selectionsort, Mergesort, Quicksort, binäre Suche, Komplexität, O-Notation, Laufzeit
verwandt: informatik/algorithmen, informatik/rekursion, informatik/datenstrukturen, mathe/potenzen-wurzeln-logarithmen

Zwei Programme können dasselbe richtige Ergebnis liefern und sich in der Laufzeit um Welten unterscheiden. Bei zehn Einträgen merkst du nichts, bei zehn Millionen entscheidet der Algorithmus.

## Lineare und binäre Suche

Die **lineare Suche** prüft jedes Element der Reihe nach. Im schlechtesten Fall sind das $n$ Vergleiche.

Die **binäre Suche** braucht eine sortierte Liste. Sie schaut in die Mitte und verwirft danach die Hälfte, in der das Gesuchte nicht sein kann:

```python
def binaere_suche(liste, ziel):
    links, rechts = 0, len(liste) - 1
    while links <= rechts:
        mitte = (links + rechts) // 2
        if liste[mitte] == ziel:
            return mitte
        elif liste[mitte] < ziel:
            links = mitte + 1
        else:
            rechts = mitte - 1
    return -1   # nicht gefunden
```

Bei einer Million Einträgen genügen 20 Schritte, denn $2^{20} \approx 1{,}05$ Millionen.

> Fehler: Auf einer unsortierten Liste liefert die binäre Suche falsche Ergebnisse, ohne dass eine Fehlermeldung kommt.

## Selection Sort

Suche das kleinste Element des unsortierten Teils und tausche es an dessen Anfang. Wiederhole das mit dem Rest.

> Beispiel: 5, 2, 8, 1
> 1. Kleinstes ist 1, tausche mit 5: **1**, 2, 8, 5
> 2. Kleinstes im Rest ist 2, bleibt: **1, 2**, 8, 5
> 3. Kleinstes im Rest ist 5, tausche mit 8: **1, 2, 5, 8**

Die Zahl der Vergleiche ist immer $(n-1) + (n-2) + \dots + 1 = \frac{n(n-1)}{2}$. Verdoppelt sich $n$, vervierfacht sich ungefähr der Aufwand.

## Mergesort: teile und herrsche

Mergesort halbiert die Liste, bis nur Einzelelemente übrig sind, und fügt dann sortierte Teile zusammen. Das Zusammenfügen ist billig: Man vergleicht jeweils nur die beiden vordersten Elemente.

```svg Mergesort: erst zerlegen, dann sortiert zusammenfügen.
<svg viewBox="0 0 560 290">
<rect class="s-paper" x="200" y="15" width="160" height="34"/><rect class="s-line" x="200" y="15" width="160" height="34"/>
<rect class="s-line" x="110" y="75" width="100" height="34"/><rect class="s-line" x="350" y="75" width="100" height="34"/>
<rect class="s-line" x="80" y="135" width="50" height="34"/><rect class="s-line" x="190" y="135" width="50" height="34"/><rect class="s-line" x="320" y="135" width="50" height="34"/><rect class="s-line" x="430" y="135" width="50" height="34"/>
<rect class="s-a" x="110" y="195" width="100" height="34"/><rect class="s-a" x="350" y="195" width="100" height="34"/>
<rect class="s-b" x="200" y="248" width="160" height="34"/>
<path class="s-thin" d="M250 49L175 75M310 49L385 75M140 109L107 133M180 109L213 133M380 109L347 133M420 109L453 133M107 169L140 195M213 169L180 195M347 169L380 195M453 169L420 195M175 229L222 248M385 229L338 248"/>
<text class="s-t" x="280" y="37" text-anchor="middle">5, 2, 8, 1</text>
<text class="s-t" x="160" y="97" text-anchor="middle">5, 2</text><text class="s-t" x="400" y="97" text-anchor="middle">8, 1</text>
<text class="s-t" x="105" y="157" text-anchor="middle">5</text><text class="s-t" x="215" y="157" text-anchor="middle">2</text><text class="s-t" x="345" y="157" text-anchor="middle">8</text><text class="s-t" x="455" y="157" text-anchor="middle">1</text>
<text class="s-t" x="160" y="217" text-anchor="middle">2, 5</text><text class="s-t" x="400" y="217" text-anchor="middle">1, 8</text>
<text class="s-tb" x="280" y="270" text-anchor="middle">1, 2, 5, 8</text>
</svg>
```

Es gibt etwa $\log_2 n$ Ebenen, auf jeder werden $n$ Elemente bewegt. Der Aufwand wächst also wie $n \cdot \log n$.

## O-Notation

Die O-Notation beschreibt, wie der Aufwand mit der Eingabegröße **wächst**. Konstante Faktoren und kleinere Summanden lässt man weg: Aus $\frac{n(n-1)}{2}$ wird $O(n^2)$.

| Aufwand | Beispiel | Schritte bei $n = 1000$ |
|---|---|---|
| $O(\log n)$ | binäre Suche | rund 10 |
| $O(n)$ | lineare Suche | 1000 |
| $O(n \log n)$ | Mergesort | rund 10 000 |
| $O(n^2)$ | Selection Sort | rund 1 000 000 |

**Quicksort** braucht im Mittel $O(n \log n)$, im ungünstigsten Fall $O(n^2)$. In der Praxis ist er oft trotzdem schneller als Mergesort und braucht weniger zusätzlichen Speicher.

> Tipp: Zwei ineinandergeschachtelte Schleifen über alle Elemente deuten auf $O(n^2)$ hin, fortlaufendes Halbieren auf $O(\log n)$.

## Aufgaben
? Wie viele Vergleiche macht Selection Sort bei 100 Elementen?
! $\frac{100 \cdot 99}{2} = 4950$
? Suche die 23 binär in der Liste 3, 7, 12, 18, 23, 31, 40. Welche Elemente werden betrachtet?
! Indizes 0 bis 6, Mitte 3: 18 ist kleiner als 23, also rechts weiter. Indizes 4 bis 6, Mitte 5: 31 ist größer. Index 4: 23, gefunden. Betrachtet werden 18, 31, 23.
? Ein Verfahren mit $O(n^2)$ braucht für 1000 Datensätze 2 Sekunden. Wie lange ungefähr für 10 000?
! Zehnmal so viele Daten bedeuten $10^2 = 100$-fachen Aufwand, also rund 200 Sekunden.
? Du suchst ein einziges Mal in einer großen unsortierten Liste. Lohnt es sich, vorher zu sortieren?
! Nein. Sortieren kostet $O(n \log n)$, die lineare Suche nur $O(n)$. Sortieren lohnt sich erst, wenn du oft suchst.

## Karten
- Voraussetzung der binären Suche :: Die Liste muss sortiert sein
- Aufwand der binären Suche :: $O(\log n)$
- Idee von Selection Sort :: Immer das kleinste Element des Rests nach vorn tauschen
- Aufwand von Selection Sort :: $O(n^2)$, genau $\frac{n(n-1)}{2}$ Vergleiche
- Idee von Mergesort :: Halbieren, Teile sortieren, sortiert zusammenfügen
- Aufwand von Mergesort :: $O(n \log n)$, auch im schlechtesten Fall
- Was beschreibt die O-Notation? :: Wie der Aufwand mit der Eingabegröße wächst, ohne konstante Faktoren

# Rekursion
id: rekursion
bereich: Algorithmen
stufe: 10-13
kurz: Funktionen verstehen, die sich selbst aufrufen: Basisfall, Rekursionsschritt und der Aufrufstapel.
suche: rekursiv, Basisfall, Abbruchbedingung, Rekursionsschritt, Fakultät, Fibonacci, Türme von Hanoi, Call Stack, iterativ, Memoisation
verwandt: informatik/suchen-und-sortieren, informatik/datenstrukturen, informatik/python-grundlagen

Rekursion löst ein Problem, indem sie es auf eine kleinere Ausgabe desselben Problems zurückführt. Eine Funktion ruft dabei sich selbst auf, bis der Fall so einfach ist, dass die Antwort feststeht.

## Die zwei Teile

- **Basisfall**: Hier endet die Rekursion, das Ergebnis ist direkt bekannt.
- **Rekursionsschritt**: Das Problem wird verkleinert und die Funktion damit aufgerufen.

Die Fakultät $n! = n \cdot (n-1) \cdot \dots \cdot 1$ lässt sich so definieren: $0! = 1$ und $n! = n \cdot (n-1)!$ für $n \geq 1$. Das Programm ist fast eine Abschrift davon:

```python
def fakultaet(n):
    if n == 0:                       # Basisfall
        return 1
    return n * fakultaet(n - 1)      # Rekursionsschritt
```

## Was beim Aufruf passiert

Jeder Aufruf wartet auf das Ergebnis des nächsten. Die wartenden Aufrufe liegen auf dem **Aufrufstapel** (Call Stack) und werden in umgekehrter Reihenfolge fertig:

```svg Erst werden die Aufrufe gestapelt, dann laufen die Ergebnisse zurück.
<svg viewBox="0 0 560 270">
<rect class="s-a" x="40" y="20" width="230" height="40"/><rect class="s-a" x="80" y="80" width="230" height="40"/><rect class="s-a" x="120" y="140" width="230" height="40"/><rect class="s-c" x="160" y="200" width="230" height="40"/>
<path class="s-line" d="M60 60V100H80M73 95L80 100L73 105M100 120V160H120M113 155L120 160L113 165M140 180V220H160M153 215L160 220L153 225"/>
<path class="s-lb" d="M390 220H430V160H350M357 155L350 160L357 165M350 150H400V100H310M317 95L310 100L317 105M310 90H360V40H270M277 35L270 40L277 45"/>
<text class="s-t" x="54" y="45">fakultaet(3) = 3 · ?</text>
<text class="s-t" x="94" y="105">fakultaet(2) = 2 · ?</text>
<text class="s-t" x="134" y="165">fakultaet(1) = 1 · ?</text>
<text class="s-t" x="174" y="225">fakultaet(0) = 1</text>
<text class="s-t" x="440" y="195">liefert 1</text>
<text class="s-t" x="410" y="130">liefert 1</text>
<text class="s-t" x="370" y="70">liefert 2</text>
</svg>
```

Am Ende steht $3 \cdot 2 = 6$.

> Fehler: Ohne Basisfall, oder wenn er nie erreicht wird, ruft sich die Funktion endlos auf. Python bricht dann mit einem `RecursionError` ab. Im Beispiel passiert das bei `fakultaet(-1)`.

## Wann ist Rekursion gut?

Alles, was rekursiv geht, geht auch mit Schleifen und umgekehrt. Rekursion ist natürlich, wenn das Problem selbst verschachtelt ist: Ordner mit Unterordnern, Bäume, Mergesort. Für einfaches Hochzählen ist eine Schleife klarer und spart Speicher.

## Vorsicht vor doppelter Arbeit

Die Fibonacci-Zahlen 0, 1, 1, 2, 3, 5, 8 … entstehen als Summe der beiden Vorgänger. Die direkte Umsetzung berechnet vieles mehrfach, der Aufwand wächst exponentiell:

```python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
```

Schon `fib(30)` löst über eine Million Aufrufe aus. Merkt man sich berechnete Werte (**Memoisation**), genügt für jede Zahl eine Berechnung:

```python
gemerkt = {0: 0, 1: 1}

def fib_schnell(n):
    if n not in gemerkt:
        gemerkt[n] = fib_schnell(n - 1) + fib_schnell(n - 2)
    return gemerkt[n]
```

> Tipp: Beim Entwerfen hilft Vertrauen. Nimm an, die Funktion funktioniert für den kleineren Fall schon. Frage nur: Wie komme ich von dieser Lösung zur ganzen?

## Aufgaben
? Was liefert `f(4)`?

```python
def f(n):
    if n == 1:
        return 2
    return f(n - 1) + 3
```
! $f(1) = 2$, $f(2) = 5$, $f(3) = 8$, $f(4) = 11$.
? Schreibe eine rekursive Funktion für die Summe aller Elemente einer Liste.
! Basisfall ist die leere Liste mit der Summe 0. Sonst gilt: erstes Element plus Summe des Rests.

```python
def summe(liste):
    if liste == []:
        return 0
    return liste[0] + summe(liste[1:])
```
? Schreibe eine rekursive Funktion, die ein Wort umdreht.
! Das letzte Zeichen kommt nach vorn, der Rest wird rekursiv umgedreht.

```python
def rueckwaerts(wort):
    if len(wort) <= 1:
        return wort
    return wort[-1] + rueckwaerts(wort[:-1])
```
? Bei den Türmen von Hanoi braucht man für $n$ Scheiben mindestens $T(n) = 2 \cdot T(n-1) + 1$ Züge mit $T(1) = 1$. Berechne $T(5)$ und erkläre die Formel.
! $1, 3, 7, 15, 31$, also $T(5) = 31 = 2^5 - 1$. Man bringt $n - 1$ Scheiben auf den Hilfsstab, bewegt die größte und setzt die $n - 1$ Scheiben wieder darauf.

## Karten
- Basisfall :: Der Fall, der ohne weiteren Selbstaufruf gelöst wird und die Rekursion beendet
- Rekursionsschritt :: Aufruf derselben Funktion mit einem kleineren Problem
- Aufrufstapel :: Speicherbereich mit allen noch wartenden Funktionsaufrufen
- Folge eines fehlenden Basisfalls :: Endlose Aufrufe, bis der Stapel voll ist (`RecursionError` in Python)
- Memoisation :: Berechnete Teilergebnisse speichern, damit sie nicht doppelt berechnet werden
- Rekursive Definition der Fakultät :: $0! = 1$ und $n! = n \cdot (n-1)!$

# Objektorientierte Programmierung
id: objektorientierung
bereich: Programmieren
stufe: 10-13
kurz: Klassen, Objekte, Vererbung und Kapselung verstehen, als UML-Klassendiagramm zeichnen und in Python umsetzen.
suche: OOP, Klasse, Objekt, Attribut, Methode, Konstruktor, Vererbung, Polymorphie, Kapselung, UML, Klassendiagramm, self
verwandt: informatik/python-grundlagen, informatik/datenstrukturen

Größere Programme werden schnell unübersichtlich, wenn Daten und Funktionen lose nebeneinanderliegen. Die Objektorientierung packt zusammen, was zusammengehört: Ein Konto kennt seinen Stand **und** weiß, wie man einzahlt.

## Klasse und Objekt

Eine **Klasse** ist der Bauplan. Sie legt fest, welche Eigenschaften (**Attribute**) und Fähigkeiten (**Methoden**) ihre Objekte haben. Ein **Objekt** ist ein konkretes Exemplar mit eigenen Werten.

```python
class Konto:
    def __init__(self, inhaber):
        self.inhaber = inhaber
        self._stand = 0

    def einzahlen(self, betrag):
        if betrag <= 0:
            raise ValueError("Betrag muss positiv sein")
        self._stand = self._stand + betrag

    def get_stand(self):
        return self._stand

k = Konto("Mira")
k.einzahlen(50)
print(k.get_stand())   # 50
```

`__init__` ist der **Konstruktor**, er läuft beim Erzeugen eines Objekts. `self` steht für das Objekt, mit dem gerade gearbeitet wird. Beim Aufruf gibst du es nicht an.

## Kapselung

Von außen soll niemand den Stand beliebig ändern. Man versteckt Attribute deshalb und erlaubt den Zugriff nur über Methoden, die prüfen können. In Java sorgt das Schlüsselwort `private` dafür. In Python ist der führende Unterstrich nur eine Vereinbarung, der Zugriff bleibt technisch möglich.

## Vererbung

Eine Unterklasse übernimmt alles von ihrer Oberklasse und ergänzt oder verändert es. Die Prüffrage lautet: „Ist ein …?“ Ein Sparkonto **ist ein** Konto, also passt Vererbung.

```python
class Sparkonto(Konto):
    def __init__(self, inhaber, zinssatz):
        super().__init__(inhaber)
        self.zinssatz = zinssatz

    def verzinsen(self):
        self._stand = self._stand * (1 + self.zinssatz / 100)
```

`super().__init__` ruft den Konstruktor der Oberklasse auf.

```svg Klassendiagramm: Der Pfeil mit leerer Spitze zeigt zur Oberklasse.
<svg viewBox="0 0 560 300">
<rect class="s-paper" x="150" y="15" width="260" height="125"/><rect class="s-a" x="150" y="15" width="260" height="30"/>
<path class="s-line" d="M150 15H410V140H150ZM150 45H410M150 90H410"/>
<rect class="s-paper" x="150" y="190" width="260" height="95"/><rect class="s-a" x="150" y="190" width="260" height="30"/>
<path class="s-line" d="M150 190H410V285H150ZM150 220H410M150 250H410M280 190V156M270 156L280 140L290 156Z"/>
<text class="s-tb" x="280" y="35" text-anchor="middle">Konto</text>
<text class="s-t" x="162" y="64">− inhaber: Text</text>
<text class="s-t" x="162" y="83">− stand: Zahl</text>
<text class="s-t" x="162" y="110">+ einzahlen(betrag: Zahl)</text>
<text class="s-t" x="162" y="130">+ getStand(): Zahl</text>
<text class="s-tb" x="280" y="210" text-anchor="middle">Sparkonto</text>
<text class="s-t" x="162" y="240">− zinssatz: Zahl</text>
<text class="s-t" x="162" y="273">+ verzinsen()</text>
</svg>
```

Im Diagramm steht `+` für öffentlich und `-` für privat.

## Polymorphie

Verschiedene Klassen können dieselbe Methode unterschiedlich umsetzen. Haben Kreis und Rechteck beide eine Methode `flaeche()`, kann eine Schleife über alle Figuren laufen und `figur.flaeche()` aufrufen, ohne die Art zu kennen. Neue Figuren lassen sich ergänzen, ohne die Schleife zu ändern.

## Beziehungen

Neben Vererbung gibt es die **Assoziation**, ein Objekt kennt ein anderes („hat ein“). Eine Klasse `Kurs` hat eine Liste von `Schueler`-Objekten. An den Enden der Linie stehen Multiplizitäten wie `1` oder `0..*`.

> Fehler: Vererbung nur zu benutzen, um Code zu sparen. Ein Auto hat einen Motor, es **ist** keiner. Hier gehört der Motor als Attribut ins Auto.

## Aufgaben
? Ordne zu, was Klasse, Objekt, Attribut und Methode ist: Hund, bellen(), Rex, Alter.
! Hund ist die Klasse, Rex ein Objekt, Alter ein Attribut, bellen() eine Methode.
? Was gibt das Programm aus?

```python
a = Konto("Ali")
b = Konto("Bea")
a.einzahlen(20)
b.einzahlen(5)
a.einzahlen(10)
print(a.get_stand(), b.get_stand())
```
! `30 5`. Jedes Objekt hat seinen eigenen Stand.
? Ergänze die Klasse `Konto` um eine Methode `abheben`, die nur bei ausreichendem Stand abbucht und den Erfolg zurückmeldet.
! Die Prüfung gehört in die Methode, damit niemand sie umgehen muss oder vergisst.

```python
def abheben(self, betrag):
    if betrag <= 0 or betrag > self._stand:
        return False
    self._stand = self._stand - betrag
    return True
```
? Vererbung oder Attribut? a) Bibliothek und Buch. b) E-Bike und Fahrrad. c) Lehrkraft und Person.
! a) Attribut, eine Bibliothek hat Bücher. b) Vererbung, ein E-Bike ist ein Fahrrad. c) Vererbung, eine Lehrkraft ist eine Person.

## Karten
- Klasse und Objekt :: Die Klasse ist der Bauplan, ein Objekt ein konkretes Exemplar davon
- Konstruktor :: Methode, die beim Erzeugen eines Objekts läuft und die Attribute setzt, in Python `__init__`
- Kapselung :: Attribute verbergen und den Zugriff nur über Methoden erlauben
- Vererbung :: Eine Unterklasse übernimmt Attribute und Methoden der Oberklasse
- Polymorphie :: Derselbe Methodenaufruf verhält sich je nach Klasse des Objekts unterschiedlich
- Prüffrage für Vererbung :: „Ist ein …?“ Bei „hat ein“ gehört es als Attribut in die Klasse
- `+` und `-` im Klassendiagramm :: Öffentlich und privat

# Datenstrukturen: Stapel, Schlange, Liste, Baum
id: datenstrukturen
bereich: Algorithmen
stufe: 11-13
kurz: Stapel, Schlange, verkettete Liste und binärer Suchbaum: Aufbau, Zugriff und wann welche Struktur passt.
suche: Stack, Queue, LIFO, FIFO, verkettete Liste, Array, binärer Suchbaum, Baumtraversierung, Inorder, Preorder, Postorder, Knoten
verwandt: informatik/suchen-und-sortieren, informatik/rekursion, informatik/objektorientierung

Eine Datenstruktur legt fest, wie Daten angeordnet sind und wie man an sie herankommt. Die passende Wahl macht ein Programm oft einfacher und schneller als jede Feinarbeit am Code.

## Stapel und Schlange

| | Stapel (Stack) | Schlange (Queue) |
|---|---|---|
| Prinzip | LIFO: zuletzt hinein, zuerst heraus | FIFO: zuerst hinein, zuerst heraus |
| Einfügen | `push`, oben drauf | `enqueue`, hinten anstellen |
| Entnehmen | `pop`, von oben | `dequeue`, von vorn |
| Einsatz | Rückgängig-Funktion, Funktionsaufrufe | Druckaufträge, Warteschlangen |

Beide beschränken den Zugriff absichtlich. So kann man weniger falsch machen.

## Array und verkettete Liste

Ein **Array** liegt am Stück im Speicher. Der Zugriff auf das $i$-te Element ist sofort möglich, $O(1)$. Beim Einfügen am Anfang müssen dagegen alle anderen Elemente rücken, $O(n)$.

Bei einer **verketteten Liste** kennt jeder Knoten nur seinen Nachfolger. Einfügen am Anfang ist billig, $O(1)$, denn nur ein Verweis wird umgesetzt. Um das $i$-te Element zu finden, muss man sich aber von vorn durchhangeln, $O(n)$.

## Binärer Suchbaum

Ein Baum besteht aus Knoten, ganz oben steht die **Wurzel**. Knoten ohne Nachfolger heißen **Blätter**. Im binären Suchbaum gilt für jeden Knoten: Im linken Teilbaum stehen nur kleinere Werte, im rechten nur größere.

```svg Suchbaum, entstanden durch Einfügen von 50, 30, 70, 20, 40, 60, 80.
<svg viewBox="0 0 560 240">
<path class="s-line" d="M280 40L160 115M280 40L400 115M160 115L100 195M160 115L220 195M400 115L340 195M400 115L460 195"/>
<circle class="s-b" cx="280" cy="40" r="23"/><circle class="s-a" cx="160" cy="115" r="23"/><circle class="s-a" cx="400" cy="115" r="23"/><circle class="s-a" cx="100" cy="195" r="23"/><circle class="s-a" cx="220" cy="195" r="23"/><circle class="s-a" cx="340" cy="195" r="23"/><circle class="s-a" cx="460" cy="195" r="23"/>
<text class="s-tb" x="280" y="45" text-anchor="middle">50</text><text class="s-tb" x="160" y="120" text-anchor="middle">30</text><text class="s-tb" x="400" y="120" text-anchor="middle">70</text><text class="s-tb" x="100" y="200" text-anchor="middle">20</text><text class="s-tb" x="220" y="200" text-anchor="middle">40</text><text class="s-tb" x="340" y="200" text-anchor="middle">60</text><text class="s-tb" x="460" y="200" text-anchor="middle">80</text>
<text class="s-t" x="315" y="36">Wurzel</text>
</svg>
```

> Beispiel: Suche nach 60. Vergleich mit 50: größer, nach rechts. Mit 70: kleiner, nach links. Gefunden nach drei Vergleichen.

Ist der Baum gleichmäßig verzweigt, braucht die Suche $O(\log n)$ Schritte. Fügt man aber Werte schon sortiert ein, entsteht eine lange Kette, und die Suche dauert $O(n)$. Balancierte Bäume verhindern das, indem sie sich beim Einfügen selbst umbauen.

## Einen Baum durchlaufen

Die drei Reihenfolgen unterscheiden sich nur darin, wann die Wurzel drankommt. Teilbäume werden immer nach derselben Regel abgearbeitet, also [[informatik/rekursion|rekursiv]]:

- **Preorder**: Wurzel, links, rechts. Hier: 50, 30, 20, 40, 70, 60, 80
- **Inorder**: links, Wurzel, rechts. Hier: 20, 30, 40, 50, 60, 70, 80
- **Postorder**: links, rechts, Wurzel. Hier: 20, 40, 30, 60, 80, 70, 50

> Merke: Inorder liefert bei einem Suchbaum die Werte immer sortiert.

> Fehler: Es reicht nicht, dass jeder Knoten nur zu seinen direkten Kindern passt. Stünde unter der 40 rechts eine 55, wäre $55 > 40$ zwar richtig, der Wert läge aber links von der 50. Das ist kein Suchbaum.

## Aufgaben
? Auf einen leeren Stapel werden nacheinander A, B, C gelegt, dann zweimal `pop`, dann D gelegt. Was liegt von unten nach oben auf dem Stapel?
! Entfernt werden C und B. Übrig sind A und darauf D.
? Füge 8, 3, 10, 1, 6, 14 der Reihe nach in einen leeren Suchbaum ein. Welche Knoten sind Blätter?
! 8 ist die Wurzel, 3 links, 10 rechts. 1 und 6 hängen unter der 3, 14 rechts unter der 10. Blätter sind 1, 6 und 14.
? Gib Preorder und Postorder für den Baum aus der vorigen Aufgabe an.
! Preorder: 8, 3, 1, 6, 10, 14. Postorder: 1, 6, 3, 14, 10, 8.
? Welche Struktur passt? a) Zurück-Taste im Browser. b) Bestellungen in einer Küche. c) Messwerte, auf die ständig über ihre Nummer zugegriffen wird.
! a) Stapel, die letzte Seite kommt zuerst. b) Schlange, wer zuerst bestellt, wird zuerst bedient. c) Array, wegen des direkten Zugriffs.
? Wie viele Ebenen braucht ein vollständig gefüllter Suchbaum für 1000 Werte mindestens?
! Mit $h$ Ebenen passen höchstens $2^h - 1$ Knoten hinein. $2^9 - 1 = 511$ ist zu wenig, $2^{10} - 1 = 1023$ reicht. Es sind 10 Ebenen.

## Karten
- LIFO :: Zuletzt hinein, zuerst heraus: das Prinzip des Stapels
- FIFO :: Zuerst hinein, zuerst heraus: das Prinzip der Schlange
- Vorteil des Arrays gegenüber der verketteten Liste :: Direkter Zugriff auf jede Position in $O(1)$
- Ordnung im binären Suchbaum :: Links nur kleinere, rechts nur größere Werte als im Knoten
- Inorder beim Suchbaum :: Liefert die Werte aufsteigend sortiert
- Wann entartet ein Suchbaum? :: Wenn Werte sortiert eingefügt werden, dann entsteht eine Kette mit Suche in $O(n)$
- Preorder :: Wurzel, linker Teilbaum, rechter Teilbaum

# Datenbanken entwerfen
id: datenbanken-entwerfen
bereich: Datenbanken
stufe: 10-13
kurz: Vom ER-Modell zu Tabellen mit Schlüsseln und in dritter Normalform, damit nichts doppelt gespeichert wird.
suche: ER-Modell, Entity-Relationship, Primärschlüssel, Fremdschlüssel, Kardinalität, Normalisierung, Normalform, Redundanz, Anomalie, relationales Modell
verwandt: informatik/sql, informatik/objektorientierung

Eine Tabelle, in der alles steht, wirkt zunächst bequem. Ändert sich dann eine Telefonnummer, die in 40 Zeilen vorkommt, wird es gefährlich. Ein guter Entwurf speichert jede Tatsache genau einmal.

## Das ER-Modell

Bevor Tabellen entstehen, zeichnet man, worum es geht:

- **Entitätstypen** (Rechtecke): Dinge, über die man Daten speichert, etwa Schüler und Kurs
- **Attribute** (Ellipsen): ihre Eigenschaften, der Schlüssel wird unterstrichen
- **Beziehungen** (Rauten): wie sie zusammenhängen, etwa „belegt“

```svg ER-Diagramm: Viele Schüler belegen viele Kurse, jeder Kurs hat eine Lehrkraft.
<svg viewBox="0 0 560 250">
<path class="s-line" d="M120 65H195M295 65H400M455 90V128M455 182V205M65 90V150"/>
<rect class="s-a" x="10" y="40" width="110" height="50"/><rect class="s-line" x="10" y="40" width="110" height="50"/>
<rect class="s-a" x="400" y="40" width="110" height="50"/><rect class="s-line" x="400" y="40" width="110" height="50"/>
<rect class="s-a" x="400" y="205" width="110" height="40"/><rect class="s-line" x="400" y="205" width="110" height="40"/>
<path class="s-b" d="M245 32L295 65L245 98L195 65Z"/><path class="s-line" d="M245 32L295 65L245 98L195 65Z"/>
<path class="s-b" d="M455 128L510 155L455 182L400 155Z"/><path class="s-line" d="M455 128L510 155L455 182L400 155Z"/>
<ellipse class="s-paper" cx="65" cy="170" rx="50" ry="20"/><ellipse class="s-line" cx="65" cy="170" rx="50" ry="20"/>
<ellipse class="s-paper" cx="245" cy="170" rx="50" ry="20"/><ellipse class="s-line" cx="245" cy="170" rx="50" ry="20"/>
<path class="s-line" d="M245 98V150M57 177H73"/>
<text class="s-tb" x="65" y="70" text-anchor="middle">Schüler</text>
<text class="s-tb" x="455" y="70" text-anchor="middle">Kurs</text>
<text class="s-tb" x="455" y="230" text-anchor="middle">Lehrkraft</text>
<text class="s-t" x="245" y="70" text-anchor="middle">belegt</text>
<text class="s-t" x="455" y="160" text-anchor="middle">leitet</text>
<text class="s-t" x="65" y="174" text-anchor="middle">id</text>
<text class="s-t" x="245" y="175" text-anchor="middle">note</text>
<text class="s-t" x="135" y="56" text-anchor="middle">n</text>
<text class="s-t" x="385" y="56" text-anchor="middle">m</text>
<text class="s-t" x="470" y="112">n</text>
<text class="s-t" x="470" y="200">1</text>
</svg>
```

Die **Kardinalität** gibt an, wie viele Partner möglich sind: 1:1 (Person und Reisepass, vereinfacht), 1:n (eine Lehrkraft leitet viele Kurse), n:m (Schüler und Kurse).

## Vom Modell zu den Tabellen

1. Jeder Entitätstyp wird eine Tabelle. Der **Primärschlüssel** kennzeichnet jede Zeile eindeutig.
2. Bei 1:n kommt der Schlüssel der 1-Seite als **Fremdschlüssel** in die Tabelle der n-Seite.
3. Bei n:m entsteht eine eigene Tabelle mit beiden Fremdschlüsseln. Zusammen bilden sie meist den Primärschlüssel.

> Beispiel: Primärschlüssel fett, Fremdschlüssel mit Pfeil
> - Schueler(**id**, name, geburtsdatum)
> - Lehrkraft(**kuerzel**, name)
> - Kurs(**id**, fach, ↑kuerzel)
> - Belegt(**↑schueler_id, ↑kurs_id**, note)

> Fehler: Bei 1:n den Fremdschlüssel auf die falsche Seite zu setzen. Stünden die Kurse in der Tabelle Lehrkraft, bräuchte man mehrere Werte in einem Feld.

## Anomalien

Doppelt gespeicherte Daten (**Redundanz**) führen zu drei Problemen:

- **Änderungsanomalie**: Eine Angabe wird nur in manchen Zeilen geändert, die Daten widersprechen sich.
- **Einfügeanomalie**: Ein neuer Kurs lässt sich nicht speichern, solange ihn niemand belegt.
- **Löschanomalie**: Löscht man die letzte Belegung, verschwinden auch die Kursdaten.

## Normalformen

| Stufe | Bedingung |
|---|---|
| 1. Normalform | In jedem Feld steht genau ein Wert, keine Listen |
| 2. Normalform | 1NF, und jedes Nichtschlüsselattribut hängt vom **ganzen** Schlüssel ab |
| 3. Normalform | 2NF, und kein Nichtschlüsselattribut hängt nur über ein anderes Nichtschlüsselattribut vom Schlüssel ab |

Die zweite Form kann nur verletzt sein, wenn der Schlüssel aus mehreren Attributen besteht. Ein typischer Verstoß gegen die dritte: Eine Kundentabelle enthält Postleitzahl **und** Ort. Der Ort hängt, vereinfacht betrachtet, an der Postleitzahl und erst über sie am Kunden.

> Tipp: Ein bekannter Merksatz: Jedes Attribut hängt vom Schlüssel ab, vom ganzen Schlüssel und von nichts als dem Schlüssel.

## Aufgaben
? Bestimme die Kardinalität: a) Autor und Buch. b) Mutter und leibliches Kind. c) Land und Hauptstadt (vereinfacht).
! a) n:m, denn ein Buch kann mehrere Autoren haben. b) 1:n. c) 1:1.
? In einer Bibliothek leihen Mitglieder Bücher aus, jede Ausleihe hat ein Datum. Entwirf die Tabellen so, dass auch frühere Ausleihen erhalten bleiben.
! Mitglied(**id**, name), Buch(**id**, titel), Ausleihe(**id**, ↑mitglied_id, ↑buch_id, datum). Ein eigener Schlüssel für die Ausleihe ist sinnvoll, weil dieselbe Person dasselbe Buch mehrmals leihen kann.
? Welche Normalform verletzt Bestellposition(**bestell_nr, artikel_nr**, menge, artikelname)?
! Die zweite. `artikelname` hängt nur von `artikel_nr` ab, also von einem Teil des Schlüssels. Abhilfe: eine eigene Tabelle Artikel(**artikel_nr**, artikelname).
? In einer Tabelle steht im Feld `telefon` der Wert „0171 123, 0221 456“. Was ist das Problem, und wie löst du es?
! Zwei Werte in einem Feld verletzen die erste Normalform. Suchen und Ändern werden fehleranfällig. Lösung: eine Tabelle Telefon(**nummer**, ↑person_id) mit einer Zeile je Nummer. Teilen sich mehrere Personen eine Nummer, gehören beide Attribute in den Schlüssel.

## Karten
- Primärschlüssel :: Attribut oder Attributkombination, die jede Zeile eindeutig kennzeichnet
- Fremdschlüssel :: Attribut, das auf den Primärschlüssel einer (meist anderen) Tabelle verweist
- Umsetzung einer n:m-Beziehung :: Eigene Tabelle mit den Schlüsseln beider Seiten
- Umsetzung einer 1:n-Beziehung :: Fremdschlüssel in der Tabelle der n-Seite
- 1. Normalform :: Jedes Feld enthält genau einen Wert
- 3. Normalform :: 2NF und keine Abhängigkeit zwischen Nichtschlüsselattributen über den Umweg eines anderen
- Drei Anomalien bei Redundanz :: Änderungs-, Einfüge- und Löschanomalie

# SQL-Abfragen
id: sql
bereich: Datenbanken
stufe: 10-13
kurz: Daten mit SELECT filtern, sortieren, gruppieren und mit JOIN aus mehreren Tabellen zusammenführen.
suche: SELECT, FROM, WHERE, JOIN, GROUP BY, HAVING, ORDER BY, COUNT, AVG, INSERT, UPDATE, DELETE, Datenbankabfrage, SQL-Injection
verwandt: informatik/datenbanken-entwerfen, informatik/logik-und-schaltungen

SQL ist die gemeinsame Sprache fast aller relationalen Datenbanken. Du beschreibst, **welche** Daten du willst, nicht wie der Rechner sie finden soll. Das Beispiel hier ist eine kleine Schule:

**schueler**

| id | name | stufe |
|---|---|---|
| 1 | Ali | 11 |
| 2 | Bea | 12 |
| 3 | Cem | 11 |
| 4 | Dana | 12 |

**belegt**

| schueler_id | kurs | punkte |
|---|---|---|
| 1 | Mathe | 12 |
| 1 | Physik | 9 |
| 2 | Mathe | 7 |
| 3 | Mathe | 14 |
| 3 | Kunst | 10 |

## Auswählen, filtern, sortieren

```sql
SELECT name, stufe
FROM schueler
WHERE stufe = 11
ORDER BY name;
```

Das liefert Ali und Cem. `SELECT *` holt alle Spalten, `DISTINCT` entfernt doppelte Zeilen, `ORDER BY punkte DESC` sortiert absteigend. In `WHERE` verknüpfst du Bedingungen mit `AND`, `OR` und `NOT`. Nach Textmustern suchst du mit `name LIKE 'A%'`.

## Tabellen verbinden

Ein `JOIN` verbindet Zeilen, bei denen Schlüssel und Fremdschlüssel übereinstimmen:

```sql
SELECT s.name, b.kurs, b.punkte
FROM schueler s
JOIN belegt b ON s.id = b.schueler_id
WHERE b.punkte >= 10;
```

Ergebnis: Ali mit Mathe 12, Cem mit Mathe 14 und Cem mit Kunst 10. Dana kommt bei einem normalen `JOIN` nie vor, weil sie nichts belegt. Mit `LEFT JOIN` blieben alle Schüler erhalten, fehlende Werte wären `NULL`.

> Fehler: Ohne die Bedingung hinter `ON` wird jede Zeile mit jeder kombiniert. Aus 4 Schülern und 5 Belegungen würden 20 meist sinnlose Zeilen.

## Gruppieren und zusammenfassen

Aggregatfunktionen wie `COUNT`, `SUM`, `AVG`, `MIN` und `MAX` fassen viele Zeilen zusammen. `GROUP BY` bildet vorher Gruppen:

```sql
SELECT kurs, COUNT(*) AS anzahl, AVG(punkte) AS schnitt
FROM belegt
GROUP BY kurs
HAVING COUNT(*) >= 2;
```

Nur Mathe hat mindestens zwei Belegungen: 3 Personen, Schnitt 11.

> Merke: `WHERE` filtert einzelne Zeilen **vor** dem Gruppieren, `HAVING` filtert Gruppen **danach**.

Geschrieben wird immer in der Reihenfolge `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`. Gedanklich ausgewertet wird `SELECT` erst nach `HAVING`.

## Daten ändern

```sql
INSERT INTO schueler (id, name, stufe) VALUES (5, 'Emil', 13);
UPDATE schueler SET stufe = 12 WHERE id = 1;
DELETE FROM schueler WHERE id = 5;
```

> Fehler: `DELETE` und `UPDATE` ohne `WHERE` treffen die **ganze** Tabelle. Prüfe die Bedingung vorher mit einem `SELECT`.

## Sicherheit

Baut ein Programm Eingaben direkt in den SQL-Text ein, können Angreifer eigene Befehle einschleusen (**SQL-Injection**). Dagegen helfen vorbereitete Anweisungen (Prepared Statements), bei denen Eingaben getrennt vom Befehl übergeben und nie als Code gelesen werden.

> Tipp: `NULL` heißt „unbekannt“. Vergleiche damit gehen nur über `IS NULL` und `IS NOT NULL`, nicht über das Gleichheitszeichen.

## Aufgaben
? Schreibe eine Abfrage für die Namen aller Schüler der Stufe 12, alphabetisch absteigend.
! Ergebnis: Dana, Bea.

```sql
SELECT name FROM schueler
WHERE stufe = 12
ORDER BY name DESC;
```
? Bestimme zu jedem Schüler, der etwas belegt, den Namen und die Punktesumme.
! Ergebnis: Ali 21, Bea 7, Cem 24. Gruppiert wird zusätzlich nach `id`, damit zwei Personen mit gleichem Namen getrennt bleiben.

```sql
SELECT s.name, SUM(b.punkte) AS summe
FROM schueler s
JOIN belegt b ON s.id = b.schueler_id
GROUP BY s.id, s.name;
```
? Finde alle Schüler, die keinen Kurs belegen.
! Ergebnis: Dana. Der `LEFT JOIN` behält sie, ihre Kursspalten sind `NULL`.

```sql
SELECT s.name
FROM schueler s
LEFT JOIN belegt b ON s.id = b.schueler_id
WHERE b.schueler_id IS NULL;
```
? Warum ist diese Abfrage falsch? `SELECT kurs FROM belegt WHERE AVG(punkte) > 10 GROUP BY kurs;`
! Aggregatfunktionen sind in `WHERE` nicht erlaubt, denn dort gibt es noch keine Gruppen. Richtig: `SELECT kurs FROM belegt GROUP BY kurs HAVING AVG(punkte) > 10;` Das liefert nur Mathe mit Schnitt 11, Kunst liegt genau bei 10.

## Karten
- Reihenfolge der Klauseln :: `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`
- Unterschied zwischen `WHERE` und `HAVING` :: `WHERE` filtert Zeilen vor dem Gruppieren, `HAVING` Gruppen danach
- Was macht ein `JOIN`? :: Er verbindet Zeilen zweier Tabellen, die die `ON`-Bedingung erfüllen
- `LEFT JOIN` :: Behält alle Zeilen der linken Tabelle, fehlende Werte sind `NULL`
- Zeilen zählen :: `COUNT(*)`
- Auf fehlende Werte prüfen :: `IS NULL`
- Schutz vor SQL-Injection :: Prepared Statements, Eingaben nie in den Befehlstext einbauen

# Sicher im Netz
id: sicher-im-netz
bereich: Netze und Sicherheit
stufe: 5-9
kurz: Gute Passwörter, Phishing erkennen, Daten schützen und richtig reagieren, wenn etwas schiefgeht.
suche: Passwort, Zwei-Faktor, Phishing, Datenschutz, Cybermobbing, Recht am eigenen Bild, Virus, Trojaner, Privatsphäre, Fake Shop, WLAN, Cookies
verwandt: informatik/verschluesselung, informatik/netzwerke-und-internet, politik/kinderrechte, politik/politisches-urteil

*Dein Paket konnte nicht zugestellt werden. Klicke hier.* Solche Nachrichten bekommt fast jeder. Die meisten Angriffe treffen nicht die Technik, sondern Menschen, die in Eile sind.

## Gute Passwörter

- **Lang** ist wichtiger als kompliziert: mindestens 12 Zeichen
- Für **jeden Dienst ein eigenes**. Wird einer gehackt, sind die anderen sicher.
- Keine Namen, Geburtstage oder Tastenfolgen wie *qwertz*
- Mehrere zufällige Wörter hintereinander sind lang und gut zu merken.
- Ein **Passwortmanager** merkt sich den Rest.

**Zwei-Faktor-Anmeldung:** Zusätzlich zum Passwort braucht man einen Code aus einer App. Selbst wer dein Passwort kennt, kommt so nicht hinein. Neu und noch bequemer sind **Passkeys**, bei denen dein Gerät dich mit Fingerabdruck oder Gesicht anmeldet.

## Phishing erkennen

Phishing-Nachrichten wollen dich dazu bringen, Daten einzugeben. Warnzeichen:

1. **Druck:** *Sonst wird dein Konto heute gesperrt!*
2. **Seltsamer Absender** oder Link, etwa `paket-dhl.zustellung-info.com`
3. Du sollst **Passwort, Code oder Geld** schicken.
4. Es klingt zu gut: *Du hast ein iPhone gewonnen!*

> Merke: Beim Link zählt, was direkt vor der Endung steht. `bank.de.sicher-login.com` gehört zu *sicher-login.com*, nicht zu *bank.de*.

Rechtschreibfehler sind kein sicheres Zeichen mehr, denn KI schreibt fehlerfrei. Auch Stimmen und Videos lassen sich fälschen. Ruf im Zweifel über eine Nummer zurück, die du schon kennst.

## Was du preisgibst

Adresse, Schule, Urlaubszeiten und Standort gehören nicht in öffentliche Profile. Stell dein Profil auf privat. Bilder verbreiten sich weiter, auch wenn du sie löschst.

**Recht am eigenen Bild:** Du darfst Fotos anderer in der Regel nur mit ihrer Erlaubnis verbreiten, auch im Klassenchat. Dasselbe Recht hast du.

## Cybermobbing

Nicht mitmachen, nicht weiterleiten, Betroffenen beistehen. Bist du selbst betroffen: nicht antworten, **Beweise sichern** (Screenshot mit Datum), blockieren, melden und mit einem Erwachsenen sprechen. Hilfe gibt es bei *JUUUPORT* und der Nummer gegen Kummer 116 111. Wer dich mit Bildern erpresst oder nach Nacktbildern fragt, macht sich strafbar. Du bist nicht schuld. Solche Bilder nicht weiterleiten und auch nicht als Screenshot sichern, denn schon der Besitz kann strafbar sein. Hol sofort einen Erwachsenen und geht zusammen zur Polizei.

> Tipp: Schon geklickt? Passwort sofort ändern, auch überall sonst, wo du es benutzt. Eltern Bescheid geben, bei Bankdaten sofort die Karte sperren unter 116 116.

## Aufgaben
? Welches Passwort ist am besten und warum? a) *Fussball2013* b) *P@ssw0rt!* c) *Lampe-Igel-Rakete-Suppe*
! c). Es ist am längsten und besteht aus zufälligen Wörtern. a) und b) stehen so oder ähnlich in Listen, die Angreifer zuerst durchprobieren.
? Eine Freundin schreibt dir von einer fremden Nummer: *Handy kaputt, kannst du mir 50 Euro schicken?* Was tust du?
! Kein Geld schicken. Ihre alte Nummer anrufen oder sie persönlich fragen. Das ist eine bekannte Betrugsmasche.
? Zu welcher Seite führt `www.spiele-shop.de.gewinn24.net`?
! Zu *gewinn24.net*. Der Teil davor ist frei wählbar und soll täuschen.
? Jemand postet ein peinliches Foto von dir im Klassenchat. Nenne drei Schritte.
! Screenshot machen, zum Löschen auffordern und einer Vertrauensperson Bescheid geben. Du hast das Recht am eigenen Bild.

## Karten
- Phishing :: Gefälschte Nachrichten, die Passwörter oder Geld erbeuten sollen
- Zwei-Faktor-Anmeldung :: Passwort plus zweiter Nachweis, etwa ein Code
- Wichtigste Eigenschaft eines Passworts :: Lang und nur einmal verwendet
- Recht am eigenen Bild :: Fotos von dir dürfen meist nur mit deiner Erlaubnis verbreitet werden
- Erster Schritt bei Cybermobbing :: Nicht antworten, Beweise sichern
- Sperrnummer für Bankkarten :: 116 116

# Netzwerke und das Internet
id: netzwerke-und-internet
bereich: Netze und Sicherheit
stufe: 8-12
kurz: Was zwischen Klick und Webseite passiert: IP-Adressen, DNS, Router, Pakete und das Schichtenmodell.
suche: Internet, IP-Adresse, IPv6, DNS, Router, Switch, TCP, UDP, HTTP, HTTPS, Schichtenmodell, Protokoll, Client, Server, MAC-Adresse
verwandt: informatik/verschluesselung, informatik/binaersystem

Das Internet ist ein Verbund vieler einzelner Netze, die sich auf gemeinsame Regeln geeinigt haben. Solche Regeln heißen **Protokolle**. Das World Wide Web ist nur einer der Dienste, die darauf laufen, E-Mail ist ein anderer.

## Vom Klick zur Webseite

```svg Vereinfachter Ablauf beim Aufruf einer Webseite.
<svg viewBox="0 0 560 250">
<rect class="s-a" x="15" y="95" width="110" height="60"/><rect class="s-line" x="15" y="95" width="110" height="60"/>
<rect class="s-paper" x="220" y="95" width="110" height="60"/><rect class="s-line" x="220" y="95" width="110" height="60"/>
<rect class="s-c" x="430" y="15" width="115" height="60"/><rect class="s-line" x="430" y="15" width="115" height="60"/>
<rect class="s-b" x="430" y="175" width="115" height="60"/><rect class="s-line" x="430" y="175" width="115" height="60"/>
<path class="s-line" d="M125 125H220M330 110L430 50M330 140L430 200"/>
<text class="s-tb" x="70" y="121" text-anchor="middle">Dein Gerät</text><text class="s-t" x="70" y="141" text-anchor="middle">Client</text>
<text class="s-tb" x="275" y="130" text-anchor="middle">Router</text>
<text class="s-tb" x="487" y="50" text-anchor="middle">DNS-Server</text>
<text class="s-tb" x="487" y="210" text-anchor="middle">Webserver</text>
<text class="s-t" x="172" y="116" text-anchor="middle">WLAN</text>
<text class="s-t" x="365" y="55" text-anchor="end">1. Name in IP</text>
<text class="s-t" x="365" y="205" text-anchor="end">2. Seite abrufen</text>
</svg>
```

1. Der Browser fragt das **Domain Name System** (DNS): Welche IP-Adresse gehört zu diesem Namen?
2. Er baut eine Verbindung zum Webserver mit dieser Adresse auf, bei HTTPS verschlüsselt.
3. Er schickt eine HTTP-Anfrage, der Server antwortet mit dem HTML der Seite.
4. Der Browser lädt Bilder, Stile und Skripte nach und zeigt alles an.

## Adressen

- **IPv4** hat 32 Bit, geschrieben als vier Zahlen von 0 bis 255, etwa `192.168.0.10`. Das sind rund 4,3 Milliarden Adressen und damit zu wenige für alle Geräte.
- **IPv6** hat 128 Bit, geschrieben hexadezimal, etwa `2001:db8::1`. Der Vorrat ist praktisch unerschöpflich.
- Die **MAC-Adresse** kennzeichnet die Netzwerkkarte und gilt nur im lokalen Netz.

Eine **Subnetzmaske** teilt eine IPv4-Adresse in Netz und Gerät. Bei `/24` sind die ersten 24 Bit der Netzteil. Es bleiben 8 Bit, also 256 Adressen. Zwei davon sind reserviert (Netz und Broadcast), 254 stehen für Geräte bereit.

## Pakete und Vermittlung

Daten werden in kleine **Pakete** zerlegt. Jedes trägt Absender- und Zieladresse und wird einzeln weitergeleitet. Fällt eine Strecke aus, können Pakete einen anderen Weg nehmen.

- Ein **Switch** verbindet Geräte innerhalb eines Netzes.
- Ein **Router** verbindet verschiedene Netze und entscheidet, wohin ein Paket als Nächstes geht.

## Das Schichtenmodell

Jede Schicht löst eine Aufgabe und nutzt dafür die Schicht darunter. Dadurch läuft dieselbe Webseite über Kabel, WLAN oder Mobilfunk.

| Schicht (TCP/IP) | Aufgabe | Beispiele |
|---|---|---|
| Anwendung | Inhalte und Dienste | HTTP, DNS, SMTP |
| Transport | Verbindung zwischen Programmen | TCP, UDP |
| Internet | Weg durch die Netze | IP |
| Netzzugang | Übertragung im lokalen Netz | Ethernet, WLAN |

Das ausführlichere OSI-Modell unterscheidet sieben Schichten.

**TCP** prüft, ob alles ankommt, ordnet Pakete und fordert verlorene neu an. **UDP** schickt einfach los. Das ist schneller und passt zu Videotelefonie, wo ein verspätetes Paket nutzlos wäre.

> Fehler: Das Schloss im Browser heißt, dass die Verbindung verschlüsselt ist und der Server zur angezeigten Adresse gehört. Es sagt nichts darüber, ob der Anbieter ehrlich ist. Auch Betrugsseiten nutzen HTTPS.

## Aufgaben
? Erkläre den Unterschied zwischen Internet und World Wide Web.
! Das Internet ist die Infrastruktur aus verbundenen Netzen. Das Web ist ein Dienst darauf: verlinkte Seiten, die über HTTP übertragen werden.
? Ist `192.168.300.5` eine gültige IPv4-Adresse?
! Nein. Jede der vier Zahlen steht für 8 Bit und reicht deshalb nur von 0 bis 255.
? Wie viele Geräte passen in ein `/26`-Netz?
! Es bleiben $32 - 26 = 6$ Bit, also $2^6 = 64$ Adressen. Abzüglich Netz- und Broadcastadresse sind es 62 Geräte.
? TCP oder UDP? a) Datei herunterladen. b) Sprachanruf. Begründe.
! a) TCP, jedes Byte muss stimmen. b) UDP, geringe Verzögerung ist wichtiger, ein kurzer Aussetzer ist verkraftbar.
? Eine Webseite lässt sich über ihre IP-Adresse erreichen, aber nicht über ihren Namen. Wo suchst du den Fehler?
! Beim DNS. Die Verbindung selbst funktioniert, nur die Übersetzung vom Namen zur Adresse schlägt fehl.

## Karten
- Aufgabe des DNS :: Übersetzt Namen wie Domains in IP-Adressen
- Länge einer IPv4- und einer IPv6-Adresse :: 32 Bit und 128 Bit
- Switch und Router :: Ein Switch verbindet Geräte in einem Netz, ein Router verbindet Netze
- TCP und UDP :: TCP sichert vollständige, geordnete Übertragung, UDP ist schneller, aber ohne Garantie
- Vier Schichten im TCP/IP-Modell :: Anwendung, Transport, Internet, Netzzugang
- Protokoll :: Vereinbarte Regeln für die Kommunikation zwischen Geräten
- Was garantiert HTTPS nicht? :: Dass der Betreiber der Seite vertrauenswürdig ist

# Verschlüsselung
id: verschluesselung
bereich: Netze und Sicherheit
stufe: 9-13
kurz: Von Caesar bis RSA: symmetrische und asymmetrische Verfahren, Hashwerte und digitale Signaturen.
suche: Kryptographie, Caesar, Vigenère, RSA, AES, öffentlicher Schlüssel, privater Schlüssel, Hash, Signatur, Kerckhoffs, Diffie-Hellman
verwandt: informatik/netzwerke-und-internet, informatik/binaersystem

Jede Nachricht im Internet läuft über Geräte, die dir nicht gehören. Verschlüsselung sorgt dafür, dass unterwegs niemand mitlesen kann. Dazu kommen zwei weitere Ziele: Niemand soll etwas unbemerkt ändern (**Integrität**), und der Absender soll echt sein (**Authentizität**).

## Klassische Verfahren

Das **Caesar-Verfahren** verschiebt jeden Buchstaben um eine feste Zahl. Mit Schlüssel 3 wird aus HALLO das Wort KDOOR. Es gibt nur 25 sinnvolle Schlüssel, die man alle durchprobieren kann.

**Vigenère** benutzt ein Schlüsselwort und verschiebt jeden Buchstaben anders. Mit dem Schlüssel AB (Verschiebung 0 und 1 im Wechsel) wird aus HALLO das Wort HBLMO. Gleiche Buchstaben werden also verschieden verschlüsselt. Bei langen Texten lässt sich trotzdem die Schlüssellänge herausfinden und das Verfahren knacken.

> Merke: Nach dem **Prinzip von Kerckhoffs** darf die Sicherheit nur vom geheimen Schlüssel abhängen, nicht davon, dass das Verfahren geheim bleibt. Gute Verfahren sind öffentlich und von vielen geprüft.

## Symmetrisch und asymmetrisch

| | symmetrisch | asymmetrisch |
|---|---|---|
| Schlüssel | einer für beide Seiten | Paar aus öffentlichem und privatem |
| Beispiel | AES | RSA |
| Tempo | sehr schnell | deutlich langsamer |
| Problem | Schlüssel muss sicher zum Partner | Echtheit des öffentlichen Schlüssels |

Beim asymmetrischen Verfahren verschlüsselt jeder mit deinem **öffentlichen** Schlüssel. Nur dein **privater** kann es wieder entschlüsseln.

```svg Asymmetrische Verschlüsselung: Anna schreibt an Ben.
<svg viewBox="0 0 560 190">
<rect class="s-paper" x="10" y="70" width="110" height="56"/><rect class="s-line" x="10" y="70" width="110" height="56"/>
<rect class="s-c" x="225" y="70" width="110" height="56"/><rect class="s-line" x="225" y="70" width="110" height="56"/>
<rect class="s-paper" x="440" y="70" width="110" height="56"/><rect class="s-line" x="440" y="70" width="110" height="56"/>
<path class="s-line" d="M120 98H225M217 93L225 98L217 103M335 98H440M432 93L440 98L432 103"/>
<text class="s-tb" x="65" y="103" text-anchor="middle">Klartext</text>
<text class="s-tb" x="280" y="103" text-anchor="middle">Geheimtext</text>
<text class="s-tb" x="495" y="103" text-anchor="middle">Klartext</text>
<text class="s-t" x="172" y="30" text-anchor="middle">öffentlicher</text>
<text class="s-t" x="172" y="50" text-anchor="middle">Schlüssel von Ben</text>
<text class="s-t" x="388" y="30" text-anchor="middle">privater</text>
<text class="s-t" x="388" y="50" text-anchor="middle">Schlüssel von Ben</text>
<text class="s-t" x="65" y="155" text-anchor="middle">Anna</text>
<text class="s-t" x="280" y="155" text-anchor="middle">unterwegs</text>
<text class="s-t" x="495" y="155" text-anchor="middle">Ben</text>
</svg>
```

In der Praxis kombiniert man beides (**hybride Verschlüsselung**): Asymmetrisch einigt man sich auf einen Sitzungsschlüssel, danach läuft alles schnell mit AES. So arbeitet auch HTTPS.

## RSA im Kleinen

> Beispiel: Schlüssel erzeugen mit $p = 3$ und $q = 11$
> 1. $n = p \cdot q = 33$ und $\varphi(n) = (p-1)(q-1) = 20$
> 2. $e = 3$ wählen, teilerfremd zu 20
> 3. $d$ suchen mit $e \cdot d \bmod 20 = 1$: $d = 7$, denn $3 \cdot 7 = 21$
>
> Öffentlich ist $(33; 3)$, privat $d = 7$. Die Nachricht $m = 4$ wird zu $c = 4^3 \bmod 33 = 64 \bmod 33 = 31$. Zurück: $31^7 \bmod 33 = 4$.

Die Sicherheit beruht darauf, dass niemand ein schnelles Verfahren kennt, um eine sehr große Zahl $n$ auf üblichen Computern in ihre Primfaktoren zu zerlegen. Verwendet werden heute Zahlen mit mindestens 2048 Bit, empfohlen werden oft 3000 und mehr. Große Quantencomputer könnten RSA brechen, deshalb werden bereits neue Verfahren eingeführt.

## Hashwerte und Signaturen

Eine **Hashfunktion** wie SHA-256 macht aus beliebigen Daten einen Wert fester Länge. Zurückrechnen ist praktisch unmöglich, und schon ein geändertes Zeichen ergibt einen völlig anderen Wert. Passwörter speichert man deshalb als Hash, zusammen mit einem Zufallswert (**Salt**) und mit eigens dafür gebauten, absichtlich langsamen Verfahren.

Für eine **digitale Signatur** läuft das Schlüsselpaar andersherum: Der Absender unterschreibt den Hashwert mit seinem privaten Schlüssel. Jeder kann mit dem öffentlichen prüfen, ob Inhalt und Absender stimmen.

> Fehler: Hashen ist keine Verschlüsselung. Es gibt keinen Schlüssel, mit dem sich der Text zurückholen ließe.

## Aufgaben
? Entschlüssele LQIR. Es wurde mit Caesar und Schlüssel 3 verschlüsselt.
! Drei Buchstaben zurück: L wird I, Q wird N, I wird F, R wird O. Der Klartext ist INFO.
? 10 Personen wollen paarweise symmetrisch verschlüsselt kommunizieren. Wie viele Schlüssel sind nötig? Wie viele Schlüsselpaare bei einem asymmetrischen Verfahren?
! Symmetrisch: $\frac{10 \cdot 9}{2} = 45$ Schlüssel. Asymmetrisch genügt ein Paar je Person, also 10 Paare.
? Verschlüssele $m = 2$ mit dem öffentlichen RSA-Schlüssel $n = 33$, $e = 3$ und prüfe mit $d = 7$.
! $c = 2^3 \bmod 33 = 8$. Zurück: $8^7 = 2^{21} = 2\,097\,152$ und $2^{21} \bmod 33 = 2$, denn $2^{10} = 1024 = 31 \cdot 33 + 1$, also $2^{20} \bmod 33 = 1$.
? Anna will Ben eine vertrauliche und von ihr unterschriebene Nachricht schicken. Welche Schlüssel braucht sie?
! Ihren eigenen privaten Schlüssel zum Signieren und den öffentlichen Schlüssel von Ben zum Verschlüsseln.

## Karten
- Prinzip von Kerckhoffs :: Die Sicherheit hängt nur vom geheimen Schlüssel ab, nicht vom geheimen Verfahren
- Symmetrische Verschlüsselung :: Beide Seiten benutzen denselben geheimen Schlüssel, zum Beispiel AES
- Womit wird asymmetrisch verschlüsselt und entschlüsselt? :: Mit dem öffentlichen Schlüssel des Empfängers verschlüsselt, mit seinem privaten entschlüsselt
- Hybride Verschlüsselung :: Asymmetrisch einen Sitzungsschlüssel vereinbaren, dann symmetrisch weiterarbeiten
- Worauf beruht die Sicherheit von RSA? :: Große Zahlen lassen sich mit üblichen Computern nicht schnell in Primfaktoren zerlegen
- Hashfunktion :: Berechnet einen Wert fester Länge, der sich praktisch nicht zurückrechnen lässt
- Digitale Signatur :: Mit dem privaten Schlüssel des Absenders erzeugt, mit seinem öffentlichen geprüft

# Endliche Automaten und formale Sprachen
id: endliche-automaten
bereich: Theoretische Informatik
stufe: 11-13
kurz: Deterministische endliche Automaten zeichnen, Wörter prüfen und den Zusammenhang mit regulären Sprachen verstehen.
suche: DEA, NEA, Zustandsdiagramm, Zustandsübergang, Endzustand, reguläre Sprache, regulärer Ausdruck, Grammatik, Alphabet, Kellerautomat
verwandt: informatik/algorithmen, informatik/logik-und-schaltungen

Ein Getränkeautomat, eine Ampel, die Prüfung einer Postleitzahl: Alle lassen sich als System beschreiben, das in genau einem Zustand ist und auf Eingaben mit einem Wechsel reagiert. Das Modell dafür ist der endliche Automat.

## Alphabet, Wort, Sprache

- Ein **Alphabet** $\Sigma$ ist eine endliche Menge von Zeichen, etwa $\{0, 1\}$.
- Ein **Wort** ist eine endliche Folge davon. Das leere Wort heißt $\varepsilon$.
- Eine **Sprache** ist eine Menge von Wörtern, zum Beispiel alle Binärzahlen, die auf 0 enden.

## Aufbau eines DEA

Ein **deterministischer endlicher Automat** besteht aus fünf Teilen:

1. einer endlichen Menge von Zuständen $Z$
2. dem Eingabealphabet $\Sigma$
3. der Übergangsfunktion $\delta$, die zu Zustand und Zeichen den Folgezustand nennt
4. einem Startzustand
5. einer Menge von Endzuständen

Er liest ein Wort Zeichen für Zeichen. Steht er danach in einem Endzustand, **akzeptiert** er das Wort.

```svg Der Automat akzeptiert alle Wörter mit einer geraden Anzahl von Einsen.
<svg viewBox="0 0 560 230">
<path class="s-line" d="M95 125H162M154 120L162 125L154 130"/>
<circle class="s-a" cx="195" cy="125" r="32"/><circle class="s-line" cx="195" cy="125" r="32"/><circle class="s-line" cx="195" cy="125" r="26"/>
<circle class="s-paper" cx="385" cy="125" r="32"/><circle class="s-line" cx="385" cy="125" r="32"/>
<path class="s-line" d="M224 111Q290 80 356 111M346.500 111.500L356 111L350.300 103.200"/>
<path class="s-line" d="M356 139Q290 170 224 139M233.500 138.500L224 139L229.700 146.800"/>
<path class="s-line" d="M180 97C160 45 230 45 210 97M208.200 87.500L210 97L217.700 91.200"/>
<path class="s-line" d="M370 97C350 45 420 45 400 97M398.200 87.500L400 97L407.700 91.200"/>
<text class="s-tb" x="195" y="130" text-anchor="middle">g</text>
<text class="s-tb" x="385" y="130" text-anchor="middle">u</text>
<text class="s-t" x="66" y="130" text-anchor="middle">Start</text>
<text class="s-t" x="290" y="84" text-anchor="middle">1</text>
<text class="s-t" x="290" y="178" text-anchor="middle">1</text>
<text class="s-t" x="195" y="48" text-anchor="middle">0</text>
<text class="s-t" x="385" y="48" text-anchor="middle">0</text>
</svg>
```

Der doppelte Kreis markiert den Endzustand. Zustand $g$ bedeutet „bisher gerade viele Einsen“, $u$ „ungerade viele“.

> Beispiel: Das Wort 10110. Zustandsfolge: $g \to u \to u \to g \to u \to u$. Der letzte Zustand ist kein Endzustand, das Wort wird abgelehnt. Es enthält drei Einsen.

> Tipp: Frage beim Entwerfen: Was muss sich der Automat über das bisher Gelesene **merken**? Jede dieser Informationen wird ein Zustand.

Ein DEA braucht für jeden Zustand und jedes Zeichen genau einen Übergang. Führt ein Zeichen in eine Sackgasse, zeichnest du dafür einen **Fehlerzustand** ein, der nie mehr verlassen wird.

## Reguläre Ausdrücke

Dieselben Sprachen lassen sich auch als Muster aufschreiben:

- `ab`: erst a, dann b
- `a|b`: a oder b
- `a*`: beliebig oft a, auch gar nicht
- `(0|1)*0`: Binärwörter, die auf 0 enden

DEA, nichtdeterministische endliche Automaten (**NEA**), reguläre Ausdrücke und reguläre Grammatiken beschreiben genau dieselbe Klasse: die **regulären Sprachen**. Jeder NEA mit $n$ Zuständen lässt sich in einen DEA umwandeln, der allerdings bis zu $2^n$ Zustände haben kann.

## Grenzen

Ein endlicher Automat hat nur endlich viele Zustände und kann deshalb nicht beliebig weit zählen. Die Sprache $\{a^n b^n \mid n \geq 1\}$, also gleich viele a wie b, ist nicht regulär. Dasselbe gilt für korrekt geschachtelte Klammern. Dafür braucht man einen **Kellerautomaten**, der zusätzlich einen [[informatik/datenstrukturen|Stapel]] besitzt.

> Fehler: $a^n b^n$ ist nicht dasselbe wie `a*b*`. Der Ausdruck erlaubt auch aab, denn die Anzahlen sind dort unabhängig voneinander.

## Aufgaben
? Akzeptiert der Automat oben das leere Wort und das Wort 0110?
! Ja, beide. Beim leeren Wort bleibt er im Startzustand $g$, der ein Endzustand ist (null Einsen sind gerade viele). 0110 enthält zwei Einsen: $g \to g \to u \to g \to g$.
? Entwirf einen DEA über $\{0, 1\}$ für alle Wörter, die auf 01 enden.
! Drei Zustände: $A$ (Start, kein passender Anfang), $B$ (zuletzt 0), $C$ (zuletzt 01, Endzustand). Übergänge: $A$ mit 0 nach $B$, mit 1 nach $A$. $B$ mit 0 nach $B$, mit 1 nach $C$. $C$ mit 0 nach $B$, mit 1 nach $A$.
? Gib einen regulären Ausdruck für Wörter über $\{a, b\}$ an, die mit a beginnen und mit b enden.
! `a(a|b)*b`. Das kürzeste Wort ist ab.
? Warum kann kein endlicher Automat prüfen, ob in einem beliebig langen Text gleich viele öffnende wie schließende Klammern stehen?
! Er müsste sich die aktuelle Differenz merken. Sie kann beliebig groß werden, er hat aber nur endlich viele Zustände. Ab einer gewissen Tiefe wären zwei verschiedene Differenzen im selben Zustand und nicht mehr zu unterscheiden.

## Karten
- Bestandteile eines DEA :: Zustände, Eingabealphabet, Übergangsfunktion, Startzustand, Endzustände
- Wann akzeptiert ein Automat ein Wort? :: Wenn er nach dem letzten Zeichen in einem Endzustand steht
- Doppelter Kreis im Zustandsdiagramm :: Endzustand
- Deterministisch :: Zu jedem Zustand und Zeichen gibt es genau einen Folgezustand
- Reguläre Sprache :: Sprache, die ein endlicher Automat erkennen kann
- Beispiel einer nicht regulären Sprache :: $a^n b^n$, gleich viele a wie b
- Kellerautomat :: Endlicher Automat mit einem zusätzlichen Stapel als Speicher
