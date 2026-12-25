# Lernzettel schreiben

Pro Fach eine Datei `wissen/<fach>.md` mit vielen Lernzetteln hintereinander. Prüfen: `node werkzeuge/wissen-pruefen.cjs <fach>`. Ohne Fach wird auch der Suchindex `wissen/index.json` neu geschrieben.

## Aufbau

```
# Lineare Funktionen
id: lineare-funktionen
bereich: Funktionen
stufe: 8-9
kurz: Ein Satz, was man danach kann oder weiß. 20 bis 170 Zeichen.
suche: Synonyme und Begriffe, nach denen jemand suchen würde, mit Komma
verwandt: mathe/quadratische-funktionen, physik/gleichfoermige-bewegung

Einstieg: ein bis drei Sätze, die sagen, worum es geht und wozu.

## Zwischenüberschrift
Text mit **fett**, *kursiv*, `code`, $y = mx + b$ und [[mathe/steigung|einem Link]].

- Liste
1. nummeriert

| Spalte | Spalte |
|---|---|
| a | b |

$$ x_{1,2} = -\frac p2 \pm \sqrt{\left(\frac p2\right)^2 - q} $$

> Merke: Kasten. Es gibt Merke, Beispiel, Fehler, Tipp, Quelle (Originaltext in Übersetzung oder gemeinfrei).
> Er darf mehrere Zeilen, Listen und Formeln haben.

## Aufgaben
? Aufgabe, darf mehrere Zeilen haben.
! Lösung mit Rechenweg oder Begründung.

## Karten
- Vorderseite :: Rückseite
```

`## Aufgaben` (4 bis 12, von leicht nach schwer) und `## Karten` (5 bis 10) stehen immer am Ende. `stufe` geht von 5 bis 13, 11 bis 13 ist Oberstufe.

Formeln sind LaTeX (KaTeX). In Chemie geht auch `$\ce{2H2 + O2 -> 2H2O}$`.

## Bilder

Funktionsgraph (Ausdrücke wie in math.js):

    ```graph
    x: -4..6
    y: -3..7
    xname: t in s
    f: 0.5*x^2 - 2 | f(x) = ½x² − 2
    p: 2, 0 | N(2|0)
    ```

Schema als SVG, Text hinter `svg` ist die Bildunterschrift:

    ```svg Aufbau einer Nervenzelle
    <svg viewBox="0 0 560 260">…</svg>
    ```

Farben nur über Klassen, damit Hell und Dunkel stimmen: `s-line` (Linie), `s-thin` (dünne Linie), `s-dash` (gestrichelt), `s-a` `s-b` `s-c` `s-d` (Flächen in vier Farben), `s-la` `s-lb` `s-lc` (farbige Linien), `s-paper` (Fläche im Hintergrundton), `s-t` (Text), `s-tb` (Text fett), `s-tm` (kleiner grauer Text). Keine festen Farben, kein `style`, kein `<style>`. Breite des viewBox 560, Text ab Größe 13 (Klassen setzen die Größe schon). Beschriftungen dürfen sich nicht überdecken.
