# Quadratische Funktionen und Parabeln
id: quadratische-funktionen
bereich: Funktionen
stufe: 8-10
kurz: Normalform, Scheitelpunktform und Nullstellen: Du liest eine Parabel aus der Gleichung ab und umgekehrt.
suche: Parabel, Scheitelpunkt, Scheitelpunktform, Normalform, quadratische Ergänzung, Normalparabel, Streckfaktor
verwandt: 

Wirfst du einen Ball, beschreibt seine Bahn näherungsweise eine Parabel. Jede Parabel, die nach oben oder unten geöffnet ist, gehört zu einer quadratischen Funktion. Wer die drei Schreibweisen kennt, sieht Scheitel, Nullstellen und Form ohne Wertetabelle.

## Drei Schreibweisen

| Form | Gleichung | Was du direkt abliest |
|---|---|---|
| Normalform | $f(x) = ax^2 + bx + c$ | Schnittpunkt mit der y-Achse $(0 \mid c)$ |
| Scheitelpunktform | $f(x) = a(x-d)^2 + e$ | Scheitelpunkt $S(d \mid e)$ |
| Linearfaktorform | $f(x) = a(x-x_1)(x-x_2)$ | Nullstellen $x_1$ und $x_2$ |

Der Faktor $a$ ist in allen drei Formen derselbe. Er bestimmt die Gestalt:

- $a > 0$: nach oben geöffnet, der Scheitel ist der tiefste Punkt.
- $a < 0$: nach unten geöffnet, der Scheitel ist der höchste Punkt.
- $|a| > 1$: schmaler als die Normalparabel. $0 < |a| < 1$: breiter.

```graph
x: -3..7
y: -5..6
f: (x-2)^2 - 4 | f(x) = (x − 2)² − 4
f: x^2 | Normalparabel y = x²
p: 2, -4 | S(2|−4)
p: 0, 0 | N₁(0|0)
p: 4, 0 | N₂(4|0)
```

## Von der Normalform zum Scheitel

Der Weg heißt quadratische Ergänzung. Du ergänzt so, dass eine binomische Formel entsteht, und ziehst das Ergänzte gleich wieder ab.

> Beispiel: Gesucht ist der Scheitel von $f(x) = x^2 - 6x + 5$.
> 1. Halbiere die Zahl vor $x$ und quadriere: $\left(\frac{6}{2}\right)^2 = 9$
> 2. Ergänze: $f(x) = x^2 - 6x + 9 - 9 + 5$
> 3. Fasse zusammen: $f(x) = (x-3)^2 - 4$
>
> Der Scheitel ist $S(3 \mid -4)$.

Schneller geht es mit einer Formel für die x-Koordinate. Den y-Wert bekommst du durch Einsetzen:

$$ x_S = -\frac{b}{2a}, \qquad y_S = f(x_S) $$

> Fehler: In der Scheitelpunktform steht ein Minus vor $d$. Bei $f(x) = (x+3)^2 - 1$ liegt der Scheitel deshalb bei $x = -3$ und nicht bei $x = 3$.

## Nullstellen und Diskriminante

Setze $f(x) = 0$. Für $ax^2 + bx + c = 0$ gilt:

$$ x_{1,2} = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a} $$

Der Ausdruck unter der Wurzel, die Diskriminante $D = b^2 - 4ac$, verrät die Anzahl: Bei $D > 0$ gibt es zwei Nullstellen, bei $D = 0$ genau eine, bei $D < 0$ keine reelle.

> Merke: Der Scheitel liegt genau in der Mitte zwischen den Nullstellen. Kennst du beide Nullstellen, kennst du auch $x_S$.

## Aufgaben
? Lies den Scheitelpunkt ab: $f(x) = -2(x+1)^2 + 8$. Ist die Parabel nach oben oder unten geöffnet?
! $S(-1 \mid 8)$. Wegen $a = -2 < 0$ ist sie nach unten geöffnet, der Scheitel ist also der höchste Punkt.
? Bestimme die Nullstellen von $f(x) = x^2 - 6x + 5$.
! Mit der Lösungsformel: $x_{1,2} = \frac{6 \pm \sqrt{36 - 20}}{2} = \frac{6 \pm 4}{2}$, also $x_1 = 5$ und $x_2 = 1$. Probe: Die Mitte ist $3$, das passt zum Scheitel $S(3 \mid -4)$.
? Für welche Werte von $c$ hat $f(x) = x^2 + 4x + c$ genau eine Nullstelle?
! Die Diskriminante muss null sein: $16 - 4c = 0$, also $c = 4$. Dann ist $f(x) = (x+2)^2$.
? Ein Ball fliegt nach $h(t) = -5t^2 + 10t + 1{,}8$ (Höhe in m, Zeit in s). Wie hoch fliegt er höchstens?
! $t_S = -\frac{10}{2 \cdot (-5)} = 1$ und $h(1) = -5 + 10 + 1{,}8 = 6{,}8$. Er erreicht nach einer Sekunde 6,8 m.

## Karten
- Scheitelpunktform :: $f(x) = a(x-d)^2 + e$ mit Scheitel $S(d \mid e)$
- x-Koordinate des Scheitels aus der Normalform :: $x_S = -\frac{b}{2a}$
- Wann ist eine Parabel nach unten geöffnet? :: Wenn $a < 0$
- Diskriminante :: $D = b^2 - 4ac$. $D > 0$: zwei, $D = 0$: eine, $D < 0$: keine Nullstelle
- Wo liegt der Scheitel im Vergleich zu den Nullstellen? :: Genau in der Mitte zwischen ihnen
