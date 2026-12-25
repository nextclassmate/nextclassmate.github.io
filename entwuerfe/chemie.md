# Elektrolyse
id: elektrolyse
bereich: Elektrochemie
stufe: 9-13
kurz: Mit Strom eine Reaktion erzwingen: Vorgänge an Kathode und Anode, Wasserstoff, Kupfer und das Faraday-Gesetz.
suche: Elektrolyse, Kathode, Anode, Elektrolyt, Wasserstoff, Hofmannscher Apparat, Zersetzungsspannung, Überspannung, Faraday, Galvanisieren, Kupferraffination, Chloralkali
verwandt: chemie/galvanische-zelle, chemie/redoxreaktionen, chemie/metalle-und-rost, chemie/stoffmenge-stoechiometrie

Eine Batterie macht aus einer Reaktion Strom. Die Elektrolyse macht es umgekehrt: Strom erzwingt eine Reaktion, die von allein nicht abläuft.

## Aufbau

Zwei Elektroden tauchen in einen **Elektrolyten**, also eine Lösung oder Schmelze mit beweglichen Ionen. Eine Gleichspannungsquelle liefert die Energie.

| | Kathode | Anode |
|---|---|---|
| Pol | Minuspol | Pluspol |
| Wandern dorthin | positive Ionen (Kationen) | negative Ionen (Anionen) |
| Vorgang | **Reduktion**: Elektronen werden aufgenommen | **Oxidation**: Elektronen werden abgegeben |

> Merke: An der Kathode wird *immer* reduziert, an der Anode *immer* oxidiert. Nur das Vorzeichen ist bei galvanischer Zelle und Elektrolyse vertauscht.

## Ein einfaches Beispiel

Elektrolyse einer Lösung von Zinkbromid:

- Kathode: $\ce{Zn^2+ + 2e- -> Zn}$, ein silbrig-grauer Belag
- Anode: $\ce{2Br- -> Br2 + 2e-}$, braune Schlieren
- Gesamt: $\ce{ZnBr2 -> Zn + Br2}$

## Wasser zerlegen

Reines Wasser leitet kaum. Man gibt zum Beispiel etwas Schwefelsäure oder Natriumsulfat dazu.

$$ \ce{2H2O -> 2H2 + O2} $$

An der Kathode entsteht Wasserstoff, an der Anode Sauerstoff, im Volumenverhältnis **2 : 1**. Nachweis: Knallgasprobe und Glimmspanprobe.

Kommt der Strom aus erneuerbaren Quellen, spricht man von **grünem Wasserstoff**. Er soll zum Beispiel Kohle in der Stahlherstellung ersetzen. Bei der Umwandlung geht allerdings ein Teil der Energie verloren.

## Wie viel Spannung?

Die Spannung muss mindestens so groß sein wie die **Zersetzungsspannung**. Sie ergibt sich aus der Differenz der Elektrodenpotenziale plus **Überspannung**, die vor allem bei Gasen auftritt. Für Wasser sind es theoretisch 1,23 V, praktisch deutlich mehr.

Gibt es mehrere mögliche Reaktionen, läuft die mit der kleinsten nötigen Spannung ab.

## Das Faraday-Gesetz

$$ n = \frac{I \cdot t}{z \cdot F} \qquad F \approx 96485\ \tfrac{\text{C}}{\text{mol}} $$

$z$ ist die Zahl der Elektronen je Teilchen.

> Beispiel: Kupferabscheidung mit 2 A, 30 min: $n = \frac{2 \cdot 1800}{2 \cdot 96485} \approx 0{,}0187$ mol. Mit $M = 63{,}5\ \tfrac{\text{g}}{\text{mol}}$ sind das etwa 1,18 g Kupfer.

## Anwendungen

- **Galvanisieren:** Ein Gegenstand wird mit Metall überzogen. Er ist die *Kathode*.
- **Kupferraffination:** Rohkupfer als Anode löst sich auf, reines Kupfer scheidet sich an der Kathode ab.
- **Schmelzflusselektrolyse:** Aluminium aus Aluminiumoxid
- **Chloralkali-Elektrolyse:** Chlor, Wasserstoff und Natronlauge aus Kochsalzlösung

> Fehler: Aluminium lässt sich nicht aus einer *wässrigen* Lösung abscheiden. Dort entsteht an der Kathode Wasserstoff.

## Aufgaben
? Schreibe die Teilreaktionen für die Elektrolyse einer Kupferchloridlösung auf.
! Kathode: $\ce{Cu^2+ + 2e- -> Cu}$. Anode: $\ce{2Cl- -> Cl2 + 2e-}$.
? Ein Löffel soll versilbert werden. Wo wird er angeschlossen, und woraus besteht die andere Elektrode?
! Am Minuspol, also als Kathode, dort werden Silberionen reduziert. Als Anode nimmt man meist Silber, das sich auflöst und Ionen nachliefert.
? Bei der Wasserelektrolyse entstehen 30 ml Sauerstoff. Wie viel Wasserstoff entsteht?
! 60 ml, denn das Volumenverhältnis von Wasserstoff zu Sauerstoff ist 2 : 1.
? Wie lange dauert es, bei 5 A genau 0,1 mol Silber abzuscheiden ($z = 1$)?
! $t = \frac{n \cdot z \cdot F}{I} = \frac{0{,}1 \cdot 1 \cdot 96485}{5} \approx 1930$ s, also gut 32 Minuten.

## Karten
- Elektrolyse :: Durch Strom erzwungene Redoxreaktion
- Vorgang an der Kathode :: Reduktion
- Vorgang an der Anode :: Oxidation
- Pol der Kathode bei der Elektrolyse :: Minuspol
- Produkte der Wasserelektrolyse :: Wasserstoff und Sauerstoff, Volumen 2 : 1
- Faraday-Gesetz :: $n = \frac{I \cdot t}{z \cdot F}$
- Zersetzungsspannung :: Mindestspannung, ab der die Elektrolyse abläuft

# Seifen und Tenside
id: seifen-tenside
bereich: Organische Chemie
stufe: 10-13
kurz: Warum Seife Fett löst: Fette, Verseifung, Micellen und der Unterschied zwischen Seife und modernen Tensiden.
suche: Seife, Tenside, Verseifung, Fette, Fettsäuren, Glycerin, Micelle, hydrophil, hydrophob, Oberflächenspannung, Kalkseife, Wasserhärte, Waschmittel, Ester
verwandt: chemie/funktionelle-gruppen, chemie/kohlenwasserstoffe, chemie/chemische-bindung

Ohne Seife perlt Wasser von fettigen Händen einfach ab. Mit Seife ist das Fett weg. Der Trick ist ein Molekül mit zwei Gesichtern.

## Fette

Fette sind **Ester** aus **Glycerin** (Propan-1,2,3-triol) und drei **Fettsäuren**, langkettigen Carbonsäuren.

- **Gesättigte** Fettsäuren haben nur Einfachbindungen, die Ketten liegen eng beieinander. Solche Fette sind bei Raumtemperatur meist fest (Butter, Kokosfett).
- **Ungesättigte** haben C=C-Doppelbindungen. Diese erzeugen meist einen Knick, die Moleküle haften schwächer aneinander. Öle sind deshalb flüssig.

## Verseifung

Kocht man Fett mit Natronlauge, wird der Ester gespalten. Es entstehen Glycerin und die Natriumsalze der Fettsäuren: **Seife**.

> Merke: Fett + Lauge ergibt Seife + Glycerin. Pro Fettmolekül brauchst du drei Hydroxid-Ionen, denn es gibt drei Esterbindungen.

## Zwei Gesichter

Ein Seifen-Anion besteht aus

- einem langen Kohlenwasserstoffrest: **hydrophob** (wasserabweisend), löst sich in Fett
- der Gruppe $\ce{-COO-}$: **hydrophil** (wasserliebend), löst sich in Wasser

Stoffe mit diesem Bau heißen **Tenside**.

```svg Eine Micelle: Die Schwänze zeigen zum Fett, die Köpfe zum Wasser.
<svg viewBox="0 0 560 240">
<circle class="s-b" cx="190" cy="120" r="42"/><text class="s-tb" x="190" y="125" text-anchor="middle">Fett</text>
<path class="s-line" d="M190 82V38M190 158V202M152 120H108M228 120H272M163 93L132 62M217 93L248 62M163 147L132 178M217 147L248 178"/>
<circle class="s-a" cx="190" cy="30" r="10"/><circle class="s-a" cx="190" cy="210" r="10"/><circle class="s-a" cx="100" cy="120" r="10"/><circle class="s-a" cx="280" cy="120" r="10"/><circle class="s-a" cx="126" cy="56" r="10"/><circle class="s-a" cx="254" cy="56" r="10"/><circle class="s-a" cx="126" cy="184" r="10"/><circle class="s-a" cx="254" cy="184" r="10"/>
<circle class="s-a" cx="380" cy="85" r="10"/><text class="s-t" x="402" y="90">hydrophiler Kopf</text>
<path class="s-line" d="M368 145H394"/><text class="s-t" x="402" y="150">hydrophober Rest</text>
</svg>
```

## So wird sauber gemacht

1. Tenside senken die **Oberflächenspannung**. Wasser benetzt den Stoff besser.
2. Die hydrophoben Teile dringen in den Fettfleck ein.
3. Bewegung löst Tröpfchen ab. Sie sind außen von hydrophilen Köpfen umgeben (**Micelle**) und bleiben im Wasser fein verteilt.
4. Beim Spülen fließen sie mit ab.

## Nachteile der Seife

| Problem | Grund |
|---|---|
| Kalkseife in hartem Wasser | Mit $\ce{Ca^2+}$ entstehen schwer lösliche Salze, es bleibt ein grauer Belag |
| alkalische Lösung | Das Carboxylat-Ion ist eine schwache Base, die Haut kann austrocknen |
| wirkungslos in Säure | Es bilden sich freie Fettsäuren, die nicht wasserlöslich sind |

**Synthetische Tenside** (etwa Alkylsulfate mit der Gruppe $\ce{-OSO3-}$) bilden kaum Kalkseife und reagieren fast neutral. In der EU müssen Tenside in Waschmitteln biologisch abbaubar sein.

> Tipp: Dosiere Waschmittel nach der Wasserhärte in deinem Ort. Mehr Pulver macht nicht sauberer, belastet aber das Abwasser.

## Aufgaben
? Warum mischen sich Öl und Wasser nicht, mit Spülmittel aber schon?
! Wasser ist polar, Öl unpolar. Tenside haben einen Teil für jede Seite. Sie umschließen kleine Öltröpfchen und halten sie im Wasser verteilt.
? Warum ist Olivenöl flüssig, Kokosfett aber bei 20 °C fest?
! Olivenöl enthält viele ungesättigte Fettsäuren. Deren Knicke verhindern eine enge Anordnung, die Anziehungskräfte sind kleiner und die Schmelztemperatur niedriger.
? Wie viel Mol Natriumhydroxid braucht man für die Verseifung von 0,5 mol Fett?
! $3 \cdot 0{,}5 = 1{,}5$ mol.
? In einer Stadt mit hartem Wasser schäumt Seife schlecht. Erkläre.
! Calcium- und Magnesium-Ionen bilden mit den Seifen-Anionen schwer lösliche Kalkseife. Diese Anionen fehlen zum Waschen und Schäumen.

## Karten
- Fett (chemisch) :: Ester aus Glycerin und drei Fettsäuren
- Verseifung :: Spaltung von Fett mit Lauge zu Seife und Glycerin
- hydrophil und hydrophob :: wasserliebend; wasserabweisend
- Tensid :: Stoff mit hydrophilem und hydrophobem Teil, senkt die Oberflächenspannung
- Micelle :: Kugel aus Tensidteilchen, außen hydrophil, innen hydrophob
- Kalkseife :: Schwer lösliches Salz aus Seifen-Anionen und Calcium-Ionen
- Warum sind Öle flüssig? :: Knicke durch Doppelbindungen verhindern enge Packung
