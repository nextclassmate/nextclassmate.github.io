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
