/* Kunst 8: Farbspiele, ein Motiv in zwölf Stilen, Mandala zeichnen und mehr Fragen */
'use strict';

const K8Q = {
  farbe: [
    { type: 'paare', text: 'Welche Farben stehen sich im Farbkreis gegenüber?', pairs: [['Rot', 'Grün'], ['Blau', 'Orange'], ['Gelb', 'Violett']], info: 'Komplementärfarben lassen sich gegenseitig besonders stark leuchten.' },
    { type: 'sortieren', text: 'Primärfarbe oder Sekundärfarbe (nach Itten)?', groups: ['Primärfarbe', 'Sekundärfarbe'], items: [['Rot', 'Primärfarbe'], ['Grün', 'Sekundärfarbe'], ['Gelb', 'Primärfarbe'], ['Orange', 'Sekundärfarbe'], ['Blau', 'Primärfarbe'], ['Violett', 'Sekundärfarbe']], info: 'Sekundärfarben mischt man aus zwei Primärfarben.' },
    { type: 'sortieren', text: 'Warme oder kalte Farbe?', groups: ['Warm', 'Kalt'], items: [['Orange', 'Warm'], ['Türkis', 'Kalt'], ['Karminrot', 'Warm'], ['Eisblau', 'Kalt'], ['Sonnengelb', 'Warm'], ['Blauviolett', 'Kalt']], info: 'Warme Farben wirken nah, kalte wirken weit weg.' },
    ['Ein Maler will, dass Berge weit entfernt wirken. Welche Farben nimmt er?', 'Helle, bläuliche Farben', ['Kräftiges Rot', 'Dunkles Braun mit harten Kanten', 'Leuchtendes Gelb'], 'So sieht die Natur auch aus: Die Luft macht Entferntes heller und blauer.'],
    ['Ein graues Feld liegt einmal auf Weiß und einmal auf Schwarz. Was siehst du?', 'Auf Schwarz wirkt das Grau heller', ['Beide wirken gleich', 'Auf Weiß wirkt es bunt', 'Auf Schwarz verschwindet es'], 'Farben wirken immer im Vergleich mit ihrer Umgebung (Simultankontrast).'],
    { type: 'mehrfach', text: 'Welche drei Druckfarben stecken neben Schwarz in einem Farbdrucker?', opts: ['Cyan', 'Magenta', 'Gelb', 'Grün'], ans: ['Cyan', 'Magenta', 'Gelb'], info: 'CMYK: Cyan, Magenta, Yellow und Key (Schwarz).' },
    { type: 'wahr', text: 'Mischt man rotes, grünes und blaues Licht gleich stark, entsteht Weiß.', ans: true, info: 'Bei Licht heißt das additive Mischung. Mit Malfarbe würde es dunkel.' },
    ['Wie dunkelt man eine Farbe ab, ohne dass sie schmutzig wirkt?', 'Etwas von der Komplementärfarbe oder einem dunkleren Nachbarn dazugeben', ['Viel Wasser nehmen', 'Weiß dazugeben', 'Schneller malen'], 'Reines Schwarz macht viele Farben stumpf.'],
  ],
  technik: [
    { type: 'sortieren', text: 'Zeichnen, Malen oder Drucken?', groups: ['Zeichnen', 'Malen', 'Drucken'], items: [['Kohle', 'Zeichnen'], ['Aquarell', 'Malen'], ['Linolschnitt', 'Drucken'], ['Bleistift', 'Zeichnen'], ['Ölfarbe', 'Malen'], ['Radierung', 'Drucken']], info: 'Bei der Radierung wird in eine Metallplatte geritzt oder geätzt.' },
    { type: 'ordnen', text: 'Wie macht man einen Linoldruck?', items: ['Motiv spiegelverkehrt aufzeichnen', 'Helle Stellen wegschneiden', 'Farbe mit der Walze auftragen', 'Papier auflegen und drücken', 'Papier abziehen'], info: 'Was du wegschneidest, bleibt weiß.' },
    { type: 'paare', text: 'Bleistifte: Was bedeutet die Härte?', pairs: [['4H', 'hart und hell'], ['HB', 'mittel, zum Schreiben'], ['6B', 'weich und dunkel']], info: 'H steht für hart, B für das englische „black“.' },
    ['Was ist Trompe-l’œil?', 'Malerei, die so echt wirkt, dass sie das Auge täuscht', ['Eine Farbe aus Öl', 'Ein französischer Pinsel', 'Ein Loch in der Leinwand'], 'Wörtlich: „Täusche das Auge“. Manche malten Fliegen auf Bilder, die man wegwischen wollte.'],
    ['Was ist ein Fresko?', 'Wandmalerei auf frischem, feuchtem Putz', ['Ein kaltes Getränk für Maler', 'Eine Skulptur aus Eis', 'Ein Bild auf Seide'], 'Die Farbe verbindet sich mit dem Kalk und hält Jahrhunderte.'],
    ['Wie entsteht bei der Fluchtpunktperspektive der Eindruck von Tiefe?', 'Linien nach hinten laufen in einem Punkt zusammen', ['Alles wird gleich groß gezeichnet', 'Hinten ist alles rot', 'Man lässt den Himmel weg'], 'Denk an Schienen, die sich am Horizont treffen.'],
  ],
  kuenstler: [
    { type: 'paare', text: 'Wer hat es geschaffen?', pairs: [['Leonardo da Vinci', 'Mona Lisa'], ['Vincent van Gogh', 'Sonnenblumen'], ['Edvard Munch', 'Der Schrei'], ['Claude Monet', 'Seerosen'], ['Gustav Klimt', 'Der Kuss']], info: 'Fünf Bilder, die fast jeder schon einmal gesehen hat.' },
    { type: 'ordnen', text: 'Wer lebte zuerst? Ordne von früh nach spät.', items: ['Albrecht Dürer', 'Rembrandt', 'Caspar David Friedrich', 'Pablo Picasso', 'Banksy'], info: 'Geboren 1471, 1606, 1774 und 1881. Wer Banksy ist, weiß man offiziell nicht.' },
    ['Welche Malerin aus Mexiko malte vor allem sich selbst?', 'Frida Kahlo', ['Georgia O’Keeffe', 'Paula Modersohn-Becker', 'Käthe Kollwitz'], 'Nach einem schweren Busunfall malte sie viel im Bett, mit einem Spiegel über sich.'],
    ['Welche deutsche Künstlerin zeigte Armut und Trauer in Zeichnungen und Skulpturen?', 'Käthe Kollwitz', ['Gabriele Münter', 'Frida Kahlo', 'Yoko Ono'], 'Ihre Figur „Mutter mit totem Sohn“ steht in Berlin in der Neuen Wache.'],
    ['Wer malte den berühmten Feldhasen und die Betenden Hände?', 'Albrecht Dürer', ['Lucas Cranach', 'Hans Holbein', 'Rembrandt'], 'Dürer kam aus Nürnberg und war einer der ersten Künstler mit eigenem Markenzeichen.'],
    ['Welcher Künstler verhüllte 1995 mit seiner Frau den Reichstag in Berlin?', 'Christo', ['Joseph Beuys', 'Anselm Kiefer', 'Gerhard Richter'], 'Christo und Jeanne-Claude kämpften über 20 Jahre lang für die Erlaubnis.'],
    ['Wer sagte „Jeder Mensch ist ein Künstler“?', 'Joseph Beuys', ['Andy Warhol', 'Paul Klee', 'Salvador Dalí'], 'Beuys arbeitete gern mit Fett und Filz.'],
  ],
  modern: [
    { type: 'ordnen', text: 'Ordne die Stile in der Reihenfolge ihrer Entstehung.', items: ['Impressionismus', 'Expressionismus', 'Surrealismus', 'Pop-Art'], info: 'Ab etwa 1870, 1905, 1920 und 1955.' },
    { type: 'paare', text: 'Wer gehört zu welchem Stil?', pairs: [['Monet', 'Impressionismus'], ['Kirchner', 'Expressionismus'], ['Dalí', 'Surrealismus'], ['Warhol', 'Pop-Art'], ['Mondrian', 'De Stijl']], info: 'Viele Künstler haben ihren Stil im Lauf des Lebens geändert.' },
    ['Woher kommt der Name „Impressionismus“?', 'Von einem Bild Monets mit dem Titel „Impression, Sonnenaufgang“', ['Von einem Maler namens Impress', 'Von einer Stadt', 'Vom Drucken'], 'Ein Kritiker wollte sich damit lustig machen. Die Maler übernahmen das Wort einfach.'],
    ['Was macht den Pointillismus aus?', 'Das Bild besteht aus vielen kleinen Farbpunkten', ['Es gibt nur einen Punkt', 'Man malt mit den Fingern', 'Alle Linien sind gerade'], 'Erst im Auge des Betrachters mischen sich die Farben. Georges Seurat machte es berühmt.'],
    ['Marcel Duchamp stellte 1917 ein Pissoir aus. Was wollte er damit fragen?', 'Was macht einen Gegenstand zu Kunst?', ['Wer putzt das Museum?', 'Wie baut man Bäder?', 'Was kostet Porzellan?'], 'Solche Alltagsdinge als Kunst nennt man Readymades.'],
  ],
  analyse: [
    { type: 'ordnen', text: 'In welcher Reihenfolge untersucht man ein Bild?', items: ['Erster Eindruck', 'Beschreiben', 'Aufbau und Farben untersuchen', 'Deuten'], info: 'Erst sehen, dann verstehen, dann bewerten.' },
    { type: 'paare', text: 'Welche Perspektive wirkt wie?', pairs: [['Froschperspektive', 'groß und mächtig'], ['Vogelperspektive', 'klein und überschaubar'], ['Augenhöhe', 'gleichberechtigt']], info: 'Im Film nutzt man das genauso.' },
    ['In vielen alten Stillleben liegt ein Totenkopf. Was bedeutet er?', 'Das Leben ist vergänglich', ['Der Maler war Arzt', 'Vorsicht, Gift', 'Es ist ein Piratenbild'], 'Solche Bilder heißen Vanitas-Stillleben. Auch Kerzen und Sanduhren gehören dazu.'],
    ['Ein Bild hat viele waagerechte Linien. Wie wirkt es meistens?', 'Ruhig', ['Hektisch', 'Gefährlich', 'Lustig'], 'Senkrechte wirken fest, Diagonalen bringen Bewegung.'],
  ],
  design: [
    ['Welche Farbkombination ist für Schrift am besten lesbar?', 'Schwarz auf Gelb oder Weiß', ['Rot auf Grün', 'Gelb auf Weiß', 'Blau auf Schwarz'], 'Entscheidend ist der Unterschied in der Helligkeit. Rund acht Prozent der Männer sehen Rot und Grün schlecht.'],
    { type: 'sortieren', text: 'Mit oder ohne Serifen (Füßchen)?', groups: ['Mit Serifen', 'Ohne Serifen'], items: [['Times New Roman', 'Mit Serifen'], ['Arial', 'Ohne Serifen'], ['Garamond', 'Mit Serifen'], ['Helvetica', 'Ohne Serifen']], info: 'Serifen findet man oft in Büchern.' },
    ['Was bedeutet „Form follows function“?', 'Die Form richtet sich nach dem Zweck', ['Alles muss rund sein', 'Schönes braucht keinen Zweck', 'Form ist wichtiger als Nutzen'], 'Der Satz geht auf den Architekten Louis Sullivan zurück und prägte auch das Bauhaus.'],
    ['Warum lassen gute Plakate viel Fläche leer?', 'Damit der Blick sofort auf das Wichtige fällt', ['Weil Farbe teuer ist', 'Damit man darauf schreiben kann', 'Aus Versehen'], 'Diese Leere nennt man Weißraum.'],
  ],
  architektur: [
    { type: 'ordnen', text: 'Ordne die Baustile.', items: ['Romanik', 'Gotik', 'Renaissance', 'Barock', 'Bauhaus'], info: 'Etwa ab 1000, 1150, 1420, 1600 und 1919.' },
    { type: 'sortieren', text: 'Romanik oder Gotik?', groups: ['Romanik', 'Gotik'], items: [['Rundbogen', 'Romanik'], ['Spitzbogen', 'Gotik'], ['Dicke Mauern', 'Romanik'], ['Große Buntglasfenster', 'Gotik'], ['Kleine Fenster', 'Romanik'], ['Strebepfeiler', 'Gotik']], info: 'Strebepfeiler tragen das Gewicht, darum passen große Fenster in die Wände.' },
    ['Welche Säule hat Blätter am Kapitell?', 'Die korinthische', ['Die dorische', 'Die ionische', 'Die gotische'], 'Dorisch ist schlicht, ionisch hat Schnecken, korinthisch hat Blätter.'],
    ['Warum fällt eine steinerne Brücke mit Bogen nicht ein?', 'Der Bogen leitet das Gewicht zu den Seiten ab', ['Sie ist innen aus Holz', 'Der Mörtel hält alles', 'Das Wasser trägt sie'], 'Die Römer nutzten das schon vor 2.000 Jahren.'],
    ['Welches Museum in Bilbao wurde durch seine geschwungene Titanhülle berühmt?', 'Das Guggenheim-Museum von Frank Gehry', ['Der Louvre', 'Das Pergamonmuseum', 'Die Uffizien'], 'Seitdem spricht man vom „Bilbao-Effekt“: Ein Gebäude verändert eine ganze Stadt.'],
  ],
  wirkung: [
    ['Welche Farbe nutzen Warnschilder in Deutschland oft?', 'Gelb oder Rot', ['Hellblau', 'Rosa', 'Beige'], 'Diese Farben fallen sofort auf. Auch Wespen warnen mit Gelb und Schwarz.'],
    ['Warum tragen Menschen im OP oft Grün oder Blau?', 'Das entspannt die Augen nach langem Blick auf Rot', ['Weil Weiß verboten ist', 'Weil es billiger ist', 'Damit man sie im Wald nicht sieht'], 'Wer lange Rot anschaut, sieht danach grüne Nachbilder. Auf grünem Stoff stören sie nicht.'],
    ['Welche Farbe trägt eine Braut in China traditionell?', 'Rot', ['Schwarz', 'Weiß', 'Grau'], 'Rot steht dort für Glück. Farben bedeuten nicht überall dasselbe.'],
    ['Warum war Purpur in der Antike die Farbe der Kaiser?', 'Der Farbstoff kam aus Tausenden Schnecken und war sehr teuer', ['Purpur war leicht zu finden', 'Er leuchtete im Dunkeln', 'Er roch gut'], 'Für ein einziges Gewand brauchte man über zehntausend Purpurschnecken.'],
    ['Aus welchem Stein machte man früher das teure Ultramarinblau?', 'Lapislazuli', ['Rubin', 'Marmor', 'Kohle'], 'Er kam aus dem heutigen Afghanistan. Das Blau war zeitweise so teuer wie Gold.'],
    { type: 'paare', text: 'Welche Stimmung verbindet man bei uns oft mit der Farbe?', pairs: [['Rot', 'Liebe und Gefahr'], ['Blau', 'Ruhe'], ['Grün', 'Natur'], ['Schwarz', 'Trauer']], info: 'Das sind Gewohnheiten unserer Kultur, keine festen Regeln.' },
    { type: 'wahr', text: 'Die Freiheitsstatue war ursprünglich kupferfarben.', ans: true, info: 'Ihre grüne Schicht heißt Patina und entstand an der Luft.' },
    { type: 'wahr', text: 'Antike griechische Statuen waren immer weiß.', ans: false, info: 'Sie waren bunt bemalt. Die Farbe ist über die Jahrhunderte verschwunden.' },
    ['Wie nennt man ein Bild, das nur Abstufungen einer einzigen Farbe zeigt?', 'Monochrom', ['Komplementär', 'Polychrom', 'Transparent'], '„Mono“ bedeutet eins, „chroma“ Farbe.'],
    ['Welcher Maler ist für seine Blaue und seine Rosa Periode bekannt?', 'Pablo Picasso', ['Henri Matisse', 'Paul Cézanne', 'Franz Marc'], 'In der Blauen Periode malte er vor allem traurige, arme Menschen.'],
    ['Welche Farbe hat das berühmteste Pferd von Franz Marc?', 'Blau', ['Grün', 'Weiß', 'Schwarz'], 'Blau stand für Marc für das Geistige. Er gehörte zur Gruppe „Der Blaue Reiter“.'],
  ],
  museum: [
    ['In welcher Stadt hängt die Mona Lisa?', 'Paris', ['Rom', 'London', 'Florenz'], 'Sie hängt im Louvre und ist kleiner, als viele denken: 77 mal 53 Zentimeter.'],
    ['Was macht eine Kuratorin?', 'Sie wählt Werke aus und plant Ausstellungen', ['Sie bewacht die Tür', 'Sie verkauft Eis', 'Sie repariert Autos'], 'Sie entscheidet auch, welche Bilder nebeneinander hängen.'],
    ['Was macht ein Restaurator?', 'Er erhält und repariert alte Kunstwerke', ['Er kocht im Museum', 'Er malt neue Bilder', 'Er schreibt Kritiken'], 'Oft arbeitet er mit Mikroskop und Wattestäbchen.'],
    ['Warum ist es in Museen oft recht dunkel?', 'Licht lässt Farben mit der Zeit verblassen', ['Um Strom zu sparen', 'Damit man schneller geht', 'Weil Bilder leuchten'], 'Zeichnungen auf Papier dürfen oft nur wenige Monate gezeigt werden.'],
    ['Was ist Provenienzforschung?', 'Man untersucht, wem ein Werk früher gehörte', ['Man misst die Größe', 'Man sucht neue Farben', 'Man zählt Besucher'], 'So findet man zum Beispiel Kunst, die in der NS-Zeit geraubt wurde.'],
    { type: 'paare', text: 'Welches Museum steht wo?', pairs: [['Louvre', 'Paris'], ['Prado', 'Madrid'], ['Uffizien', 'Florenz'], ['Pergamonmuseum', 'Berlin'], ['Rijksmuseum', 'Amsterdam']], info: 'Viele Museen zeigen ihre Sammlung auch im Internet.' },
    ['Was macht eine Fälschung zur Fälschung?', 'Jemand gibt sie bewusst als Original aus', ['Sie ist schlecht gemalt', 'Sie hat keinen Rahmen', 'Sie ist kleiner'], 'Eine Kopie zu malen ist erlaubt, damit zu täuschen nicht.'],
    { type: 'wahr', text: 'Vincent van Gogh wurde schon zu Lebzeiten reich.', ans: false, info: 'Er verkaufte nur sehr wenige Bilder. Heute kosten sie viele Millionen.' },
    ['Wo sind die ältesten Kunstwerke Europas zu finden?', 'In Höhlen', ['In Kirchen', 'In Schlössern', 'In Bibliotheken'], 'Die Tierfiguren aus Höhlen der Schwäbischen Alb sind rund 40.000 Jahre alt.'],
    { type: 'schaetzen', text: 'Wie hoch ist die Mona Lisa ungefähr?', min: 20, max: 300, step: 1, ans: 77, tol: 15, unit: 'cm', info: 'Viele Besucher sind überrascht, wie klein sie ist.' },
  ],
};

/* ===================== Farbspiele ===================== */
const k8Hsl = (h, s, l) => `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l * 10) / 10}%)`;
const k8Hue = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

// Adlerauge: ein Feld hat eine etwas andere Farbe
function k8Eye(back) {
  const card = f8Card('k8-eye'); let s = { lv: 0 }, timer;
  const next = () => { s.lv++; s.k = Math.min(7, 2 + Math.floor(s.lv / 2.2)); s.h = f8R(0, 359); s.s = f8R(50, 80); s.l = f8R(45, 62); const d = Math.max(1.6, 17 / (1 + s.lv * 0.26)); s.d = Math.random() < 0.5 ? d : -d; s.t = f8R(0, s.k * s.k - 1); draw(); };
  const start = () => { s = { lv: 0, end: 0, left: 30 }; s.end = Date.now() + 30000; clearInterval(timer); timer = setInterval(() => { if (!card.isConnected) return clearInterval(timer); const l = Math.max(0, (s.end - Date.now()) / 1000), b = card.querySelector('.f8-bar i'), c = card.querySelector('.f8-chip'); if (b) b.style.width = `${Math.min(100, l / 30 * 100)}%`; if (c) c.textContent = `${Math.ceil(l)} s`; if (!l) { clearInterval(timer); s.over = true; draw(); } }, 200); next(); };
  const draw = () => {
    if (!s.lv) return f8Put(card, back, f8Head('Adlerauge', 'Ein Feld hat eine etwas andere Farbe. Finde es, bevor die Zeit abläuft. Jeder Treffer gibt eine Sekunde dazu, jeder Fehler kostet drei.'), el('button', { class: 'btn primary', onclick: start }, 'Los geht’s'));
    if (s.over) { const n = s.lv - 1; return f8Put(card, back, f8Head('Adlerauge'), f8Done({ key: 'ku-eye', label: 'Adlerauge', stars: n >= 22 ? 3 : n >= 14 ? 2 : n >= 6 ? 1 : 0, big: n, unit: 'Treffer', score: n, again: start, lines: [n ? `Der letzte Unterschied betrug nur ${Math.abs(s.d).toFixed(1).replace('.', ',')} Prozent Helligkeit.` : null] })); }
    f8Put(card, back, f8Head('Adlerauge', `Stufe ${s.lv}`, `${Math.max(0, Math.ceil((s.end - Date.now()) / 1000))} s`), f8Bar((s.end - Date.now()) / 30000), el('div', { class: 'k8-grid', style: `--k:${s.k}` }, Array.from({ length: s.k * s.k }, (_, i) => el('button', { style: `background:${k8Hsl(s.h, s.s, s.l + (i === s.t ? s.d : 0))}`, 'aria-label': `Feld ${i + 1}`, onclick: (e) => {
      if (i === s.t) { s.end = Math.min(Date.now() + 30000, s.end + 1000); f8Snd('point'); buzz?.(6); next(); } else { s.end -= 3000; f8Snd('nope'); buzz?.([20, 40, 20]); e.currentTarget.classList.add('no'); }
    } }))));
  };
  draw(); return card;
}

// Farbgedächtnis: Farbe merken und mit drei Reglern nachstellen
function k8Mem(back) {
  const card = f8Card('k8-mem'), N = 5; let s = null, t;
  const start = () => { s = { n: 0, sum: 0 }; round(); };
  const round = () => { s.g = [f8R(0, 35) * 10, f8R(8, 18) * 5, f8R(6, 15) * 5]; s.c = [180, 50, 50]; s.st = 'look'; draw(); clearTimeout(t); t = setTimeout(() => { if (s.st === 'look') { s.st = 'mix'; draw(); } }, 3500); };
  const score = () => { const [h, a, l] = s.g, c = s.c, w = Math.min(1, a / 60); return Math.max(0, Math.round(100 - k8Hue(h, c[0]) * 0.9 * w - Math.abs(a - c[1]) * 0.45 - Math.abs(l - c[2]) * 1.2)); };
  const draw = () => {
    if (!s) return f8Put(card, back, f8Head('Farbgedächtnis', 'Du siehst eine Farbe für ein paar Sekunden. Danach stellst du sie aus dem Kopf nach.'), el('button', { class: 'btn primary', onclick: start }, 'Los geht’s'));
    if (s.n >= N) { const a = Math.round(s.sum / N); return f8Put(card, back, f8Head('Farbgedächtnis'), f8Done({ key: 'ku-mem', label: 'Farbgedächtnis', stars: a >= 85 ? 3 : a >= 70 ? 2 : a >= 50 ? 1 : 0, big: a, unit: '% getroffen', score: a, again: start })); }
    const head = f8Head('Farbgedächtnis', { look: 'Merk dir diese Farbe.', mix: 'Wie sah sie aus?', res: 'Links war das Original, rechts ist deine.' }[s.st], `${s.n + 1}/${N}`);
    if (s.st === 'look') return f8Put(card, back, head, el('div', { class: 'k8-swatch', style: `background:${k8Hsl(...s.g)}` }), el('div', { class: 'k8-count' }, el('i')));
    if (s.st === 'res') return f8Put(card, back, head, el('div', { class: 'k8-swatch two' }, el('i', { style: `background:${k8Hsl(...s.g)}` }), el('i', { style: `background:${k8Hsl(...s.c)}` })), el('p', { class: 'f8-q' }, `${s.p} % getroffen`), el('button', { class: 'btn primary', onclick: () => { s.n++; if (s.n >= N) draw(); else round(); } }, s.n + 1 >= N ? 'Ergebnis' : 'Nächste Farbe'));
    const sw = el('div', { class: 'k8-swatch' }), ins = [];
    const paint = () => { sw.style.background = k8Hsl(...s.c); const [h, a, l] = s.c; ins[0].style.background = `linear-gradient(90deg, ${[0, 60, 120, 180, 240, 300, 360].map((x) => k8Hsl(x, Math.max(a, 40), l)).join()})`; ins[1].style.background = `linear-gradient(90deg, ${k8Hsl(h, 0, l)}, ${k8Hsl(h, 100, l)})`; ins[2].style.background = `linear-gradient(90deg, #000, ${k8Hsl(h, a, 50)}, #fff)`; };
    const sl = [['Farbton', 359], ['Kräftigkeit', 100], ['Helligkeit', 100]].map(([n, m], i) => { ins[i] = el('input', { type: 'range', class: 'k8-range', min: 0, max: m, value: s.c[i], 'aria-label': n, oninput: (e) => { s.c[i] = +e.target.value; paint(); } }); return el('label', { class: 'p8-slide' }, el('span', {}, n), ins[i]); });
    f8Put(card, back, head, sw, sl, el('button', { class: 'btn primary', onclick: () => { s.p = score(); s.sum += s.p; s.st = 'res'; f8Snd(s.p > 85 ? 'perfect' : 'point'); draw(); } }, 'Vergleichen')); paint();
  };
  draw(); return card;
}

// Verlauf ordnen: Farbfelder durch Antippen tauschen
function k8Sort(back) {
  const card = f8Card('k8-sort'), N = 4; let s = null;
  const start = () => { s = { n: 0, sum: 0 }; round(); };
  const round = () => {
    const k = 6 + s.n, h = f8R(0, 359), span = [90, 70, 55, 45][s.n] * (Math.random() < 0.5 ? 1 : -1), l0 = f8R(38, 48), l1 = l0 + f8R(12, 24);
    s.c = Array.from({ length: k }, (_, i) => k8Hsl((h + span * i / (k - 1) + 360) % 360, 65, l0 + (l1 - l0) * i / (k - 1)));
    do s.o = [0, ...f8Mix(Array.from({ length: k - 2 }, (_, i) => i + 1)), k - 1]; while (s.o.filter((x, i) => x === i).length > k / 2);
    s.sel = null; s.moves = 0; s.min = 0; const o = [...s.o]; for (let i = 0; i < k; i++) while (o[i] !== i) { const j = o[i]; [o[i], o[j]] = [o[j], o[i]]; s.min++; } s.done = false; draw();
  };
  const tap = (i) => { if (s.done || !i || i === s.o.length - 1) return; if (s.sel == null) { s.sel = i; f8Snd('tap'); } else if (s.sel === i) s.sel = null; else { [s.o[i], s.o[s.sel]] = [s.o[s.sel], s.o[i]]; s.sel = null; s.moves++; f8Snd('tap'); buzz?.(6); if (s.o.every((x, j) => x === j)) { s.done = true; s.p = Math.max(4, 10 - (s.moves - s.min) * 2); s.sum += s.p; f8Snd('perfect'); } } draw(); };
  const draw = () => {
    if (!s) return f8Put(card, back, f8Head('Farbverlauf', 'Bring die Farben in eine fließende Reihe. Tippe zwei Felder an, um sie zu tauschen. Erstes und letztes Feld stimmen schon.'), el('button', { class: 'btn primary', onclick: start }, 'Los geht’s'));
    if (s.n >= N) return f8Put(card, back, f8Head('Farbverlauf'), f8Done({ key: 'ku-sort', label: 'Farbverlauf', stars: s.sum >= 36 ? 3 : s.sum >= 28 ? 2 : 1, big: `${s.sum}/40`, score: s.sum, again: start }));
    f8Put(card, back, f8Head('Farbverlauf', s.done ? `Geschafft mit ${s.moves} ${s.moves === 1 ? 'Tausch' : 'Tauschen'}, möglich waren ${s.min}.` : 'Tausche, bis der Übergang ganz weich ist.', `${s.n + 1}/${N}`), el('div', { class: `k8-strip ${s.done ? 'done' : ''}` }, s.o.map((x, i) => el('button', { class: i === s.sel ? 'sel' : '', style: `background:${s.c[x]}`, 'aria-label': `Farbfeld ${i + 1}`, onclick: () => tap(i) }, !i || i === s.o.length - 1 ? el('i') : null))),
      s.done ? el('button', { class: 'btn primary', onclick: () => { s.n++; if (s.n >= N) draw(); else round(); } }, s.n + 1 >= N ? 'Ergebnis' : 'Weiter') : null);
  };
  draw(); return card;
}

// Wort oder Farbe: Stroop
const K8_COL = [['Rot', '#e0392f'], ['Blau', '#2f6fe0'], ['Grün', '#2c9a50'], ['Gelb', '#e0ac00'], ['Lila', '#8a45c9'], ['Orange', '#ee7b1c']];
function k8Word(back) {
  const card = f8Card('k8-word'); let s = null, timer;
  const start = () => { s = { n: 0, bad: 0, end: Date.now() + 30000 }; clearInterval(timer); timer = setInterval(() => { if (!card.isConnected) return clearInterval(timer); const l = Math.max(0, s.end - Date.now()), b = card.querySelector('.f8-bar i'); if (b) b.style.width = `${l / 300}%`; if (!l) { clearInterval(timer); s.over = true; draw(); } }, 150); next(); };
  const next = () => { const [w, c] = f8Mix(K8_COL); s.w = w; s.c = c; s.rule = s.n < 6 ? 'c' : f8Pick(['c', 'c', 'w']); s.o = f8Mix([w, c, ...f8Mix(K8_COL.filter((x) => x !== w && x !== c)).slice(0, 2)]); draw(); };
  const draw = () => {
    if (!s) return f8Put(card, back, f8Head('Wort oder Farbe?', 'Dein Gehirn liest schneller, als es Farben erkennt. Achte genau darauf, wonach gefragt wird. 30 Sekunden.'), el('button', { class: 'btn primary', onclick: start }, 'Los geht’s'));
    if (s.over) { const p = Math.max(0, s.n - s.bad); return f8Put(card, back, f8Head('Wort oder Farbe?'), f8Done({ key: 'ku-word', label: 'Wort oder Farbe', stars: p >= 22 ? 3 : p >= 14 ? 2 : p >= 7 ? 1 : 0, big: p, unit: 'Punkte', score: p, again: start, lines: ['Das nennt man Stroop-Effekt. Der Psychologe John Ridley Stroop beschrieb ihn 1935.'] })); }
    f8Put(card, back, f8Head(s.rule === 'c' ? 'Welche Farbe siehst du?' : 'Was steht da?', null, `${s.n} richtig`), f8Bar((s.end - Date.now()) / 30000), el('p', { class: 'k8-bigword', style: `color:${s.c[1]}` }, s.w[0]), el('div', { class: 'geo-opts' }, s.o.map(([n]) => el('button', { class: 'geo-opt', onclick: () => { if (n === (s.rule === 'c' ? s.c : s.w)[0]) { s.n++; f8Snd('point'); buzz?.(6); } else { s.bad++; f8Snd('nope'); buzz?.([20, 40, 20]); } next(); } }, n))));
  };
  draw(); return card;
}

// Farbnamen raten
const K8_NAMES = [['Türkis', '#30c9c0'], ['Ocker', '#cc7f22'], ['Magenta', '#e0128a'], ['Indigo', '#3b2a8f'], ['Karminrot', '#a8102e'], ['Oliv', '#7b8030'], ['Lachs', '#fa9080'], ['Beige', '#eadfc4'], ['Petrol', '#0f5f6b'], ['Flieder', '#c3a2d8'], ['Mint', '#a5ecc7'], ['Bordeaux', '#5e1224'], ['Senf', '#d2a91b'], ['Himmelblau', '#82c8f2'], ['Koralle', '#ff7450'], ['Anthrazit', '#33393e'], ['Smaragd', '#17986a'], ['Terrakotta', '#c5603f'], ['Lavendel', '#b3aee8'], ['Aprikose', '#fbbd8a'], ['Khaki', '#bdb07c'], ['Kobaltblau', '#1546b0'], ['Purpur', '#7d1f86'], ['Elfenbein', '#fcf6e3']];
function k8Name(back) {
  const card = f8Card('k8-name'), N = 10; let s = null;
  const start = () => { s = { n: 0, ok: 0, l: f8Mix(K8_NAMES).slice(0, N) }; next(); };
  const next = () => { s.a = null; if (s.n < N) { s.rev = s.n % 2; s.o = f8Mix([s.l[s.n], ...f8Mix(K8_NAMES.filter((x) => x !== s.l[s.n])).slice(0, 3)]); } draw(); };
  const draw = () => {
    if (!s) return f8Put(card, back, f8Head('Farben raten', 'Kennst du Ocker, Petrol und Flieder? Mal siehst du die Farbe, mal den Namen.'), el('button', { class: 'btn primary', onclick: start }, 'Los geht’s'));
    if (s.n >= N) return f8Put(card, back, f8Head('Farben raten'), f8Done({ key: 'ku-name', label: 'Farben raten', stars: s.ok >= 9 ? 3 : s.ok >= 7 ? 2 : s.ok >= 4 ? 1 : 0, big: `${s.ok}/${N}`, score: s.ok, again: start }));
    const q = s.l[s.n], pick = (o) => { s.a = o; if (o === q) { s.ok++; f8Snd('point'); buzz?.(6); } else f8Snd('nope'); draw(); setTimeout(() => { if (card.isConnected && s.a) { s.n++; next(); } }, o === q ? 650 : 1700); };
    const cls = (o) => (s.a ? (o === q ? 'ok' : o === s.a ? 'bad' : '') : '');
    f8Put(card, back, f8Head(s.rev ? `Wo ist ${q[0]}?` : 'Wie heißt diese Farbe?', null, `${s.n + 1}/${N}`), f8Bar(s.n / N), s.rev ? el('div', { class: 'k8-four' }, s.o.map((o, i) => el('button', { class: cls(o), disabled: !!s.a, 'aria-label': s.a ? o[0] : `Farbe ${i + 1}`, style: `background:${o[1]}`, onclick: () => pick(o) }, s.a ? el('span', {}, o[0]) : null)))
      : [el('div', { class: 'k8-swatch', style: `background:${q[1]}` }), el('div', { class: 'geo-opts' }, s.o.map((o) => el('button', { class: `geo-opt ${cls(o)}`, disabled: !!s.a, onclick: () => pick(o) }, o[0])))]);
  };
  draw(); return card;
}
const K8_GAMES = [['name', 'Farben raten', 'Von Ocker bis Petrol', k8Name], ['eye', 'Adlerauge', 'Welches Feld ist anders?', k8Eye], ['mem', 'Farbgedächtnis', 'Merken und nachmischen', k8Mem], ['sort', 'Farbverlauf', 'Eine fließende Reihe', k8Sort], ['word', 'Wort oder Farbe?', 'Trick für dein Gehirn', k8Word]];
const K8_ART = {
  name: '<path d="M0 0H50V60H0z" fill="#cc7f22"/><path d="M50 0h50v60H50z" fill="#0f5f6b"/><path d="M100 0h50v60h-50z" fill="#c3a2d8"/><path d="M150 0h50v60h-50z" fill="#ff7450"/><path d="M0 60H50V120H0z" fill="#a5ecc7"/><path d="M50 60h50v60H50z" fill="#d2a91b"/><path d="M100 60h50v60h-50z" fill="#5e1224"/><path d="M150 60h50v60h-50z" fill="#82c8f2"/>',
  eye: `<rect width="200" height="120" fill="#e9eef6"/>${Array.from({ length: 15 }, (_, i) => `<rect x="${14 + (i % 5) * 35}" y="${10 + Math.floor(i / 5) * 35}" width="31" height="31" rx="7" fill="${i === 8 ? '#6fa0f2' : '#3f7fe0'}"/>`).join('')}`,
  mem: '<rect width="200" height="120" fill="#f6e9ef"/><rect x="22" y="22" width="72" height="76" rx="16" fill="#d9527e"/><rect x="106" y="22" width="72" height="76" rx="16" fill="none" stroke="#d9527e" stroke-width="4" stroke-dasharray="8 8"/><path d="M132 52q0-12 11-12t11 11q0 7-11 12v7M143 80v1" stroke="#d9527e" stroke-width="6" stroke-linecap="round" fill="none"/>',
  sort: Array.from({ length: 10 }, (_, i) => `<path d="M${i * 20} 0h21v120h-21z" fill="hsl(${190 + i * 15} 62% ${44 + i * 2.4}%)"/>`).join(''),
  word: '<rect width="200" height="120" fill="#1f2430"/><text x="100" y="56" text-anchor="middle" font-size="36" font-weight="800" fill="#2c9a50">Rot</text><text x="100" y="96" text-anchor="middle" font-size="36" font-weight="800" fill="#f0b429">Blau</text>',
};
function k8Hub() {
  const box = el('div', {});
  const home = () => f8Put(box, el('div', { class: 'k8-games' }, K8_GAMES.map(([k, n, sub, f]) => { const b = f8Load(`best.ku-${k}`, null); return el('button', { class: 'card k8-game', onclick: () => { f8Snd('tap'); f8Put(box, f(el('button', { class: 'btn k8-back', onclick: home }, 'Alle Farbspiele'))); } }, f8Svg(`<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${K8_ART[k]}</svg>`), el('b', {}, n), el('small', {}, b != null ? `Rekord: ${b}` : sub)); })));
  home(); return Object.assign(box, { className: 'f3-card' });
}

/* ===================== Ein Motiv, zwölf Stile ===================== */
const K8_W = 480, K8_H = 320;
const k8Rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
let k8Base = null;
// Grundbild: Haus am See mit Sonne und Baum
function k8Scene(g, W = K8_W, H = K8_H) {
  g.save(); g.scale(W / 480, H / 320); let q = g.createLinearGradient(0, 0, 0, 190); q.addColorStop(0, '#5aa3dc'); q.addColorStop(1, '#ffe2b0'); g.fillStyle = q; g.fillRect(0, 0, 480, 320);
  const P = (c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); }, C = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  C('#ffd23f', 372, 74, 34); P('#7f93b8', [[0, 190], [90, 96], [150, 150], [230, 80], [330, 190]]); P('#9fb0cc', [[260, 190], [380, 118], [480, 180], [480, 190]]);
  g.fillStyle = '#7cab58'; g.beginPath(); g.moveTo(0, 190); g.quadraticCurveTo(200, 150, 480, 192); g.lineTo(480, 320); g.lineTo(0, 320); g.fill();
  g.fillStyle = '#3f86b8'; g.beginPath(); g.moveTo(150, 320); g.quadraticCurveTo(210, 220, 480, 232); g.lineTo(480, 320); g.fill(); g.fillStyle = '#ffd98a'; g.fillRect(340, 246, 66, 5); g.fillRect(352, 262, 42, 5); g.fillRect(346, 280, 54, 5);
  P('#f2e5cc', [[190, 152], [280, 152], [280, 216], [190, 216]]); P('#c24a35', [[178, 154], [235, 106], [292, 154]]); P('#6b4326', [[224, 180], [246, 180], [246, 216], [224, 216]]); P('#3e5f7d', [[199, 170], [215, 170], [215, 188], [199, 188]]); P('#3e5f7d', [[255, 170], [271, 170], [271, 188], [255, 188]]);
  g.fillStyle = '#6b4326'; g.fillRect(82, 180, 16, 72); C('#3f7a3c', 90, 150, 44); C('#5a9a4a', 70, 136, 28); C('#4b8a41', 112, 132, 30); g.restore();
}
function k8Px() { if (k8Base) return k8Base; const c = document.createElement('canvas'); c.width = K8_W; c.height = K8_H; const g = c.getContext('2d', { willReadFrequently: true }); k8Scene(g); const d = g.getImageData(0, 0, K8_W, K8_H).data; return (k8Base = { c, at: (x, y) => { const i = (Math.max(0, Math.min(K8_H - 1, y | 0)) * K8_W + Math.max(0, Math.min(K8_W - 1, x | 0))) * 4; return [d[i], d[i + 1], d[i + 2]]; } }); }
const k8Rgb = (c, j = 0, r = Math.random) => `rgb(${c.map((v) => Math.max(0, Math.min(255, v + (r() - 0.5) * j)) | 0).join()})`;
const K8_STYLES = {
  impress: ['Impressionismus', 'ab etwa 1870', 'Kurze, lockere Pinselstriche fangen Licht und Augenblick ein. Aus der Nähe siehst du nur Flecken, von weitem ein Bild. Monet und Renoir malten gern draußen.', (g, r, B) => { g.fillStyle = '#cfe0e6'; g.fillRect(0, 0, 480, 320); g.lineCap = 'round'; for (let i = 0; i < 5200; i++) { const x = r() * 480, y = r() * 320, a = y > 235 ? 0 : (r() - 0.5) * 1.2 + 0.4, l = 5 + r() * 7; g.strokeStyle = k8Rgb(B.at(x, y), 58, r); g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }],
  punkt: ['Pointillismus', 'ab etwa 1886', 'Das ganze Bild besteht aus reinen Farbpunkten. Erst dein Auge mischt sie zusammen. Berühmt machten das Georges Seurat und Paul Signac.', (g, r, B) => { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, 480, 320); for (let y = 3; y < 320; y += 6.4) for (let x = 3; x < 480; x += 6.4) { const X = x + r() * 2.4, Y = y + r() * 2.4, c = B.at(X, Y), k = r(); g.fillStyle = k < 0.13 ? `rgb(${255 - c[0] * 0.6 | 0},${255 - c[1] * 0.6 | 0},${255 - c[2] * 0.6 | 0})` : k8Rgb(c, 80, r); g.beginPath(); g.arc(X, Y, 2.9, 0, 7); g.fill(); } }],
  express: ['Expressionismus', 'ab etwa 1905', 'Gefühle zählen mehr als die Wirklichkeit: grelle, falsche Farben, dicke dunkle Linien, verzerrte Formen. Typisch für Ernst Ludwig Kirchner und die Gruppe „Brücke“.', (g, r) => {
    const P = (c, pts) => { g.fillStyle = c; g.strokeStyle = '#17142b'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); };
    g.fillStyle = '#e8462d'; g.fillRect(0, 0, 480, 320); P('#f7a51c', [[-9, 60], [200, 30], [489, 90], [489, 210], [-9, 210]]); P('#ffe44d', [[350, 40], [398, 30], [420, 72], [396, 112], [346, 104], [330, 70]]); P('#4a2a9a', [[-9, 200], [70, 80], [140, 156], [238, 52], [340, 210]]); P('#d6246e', [[250, 206], [390, 104], [489, 186], [489, 210]]); P('#12997a', [[-9, 200], [200, 168], [489, 206], [489, 329], [-9, 329]]); P('#1b2fb8', [[140, 329], [220, 238], [489, 226], [489, 329]]);
    P('#ffd43b', [[186, 160], [286, 140], [276, 226], [200, 216]]); P('#e0245e', [[168, 164], [222, 90], [306, 142]]); P('#17142b', [[226, 178], [250, 174], [248, 218], [226, 216]]); P('#7a1f4b', [[80, 180], [104, 184], [96, 262], [72, 256]]); P('#0c7f6d', [[40, 150], [64, 92], [112, 84], [142, 130], [126, 186], [70, 194]]); g.strokeStyle = '#7fe3ff'; g.lineWidth = 5; for (let i = 0; i < 9; i++) { const x = 250 + r() * 190, y = 250 + r() * 56; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 36, y - 8 + r() * 14); g.stroke(); } }],
  kubis: ['Kubismus', 'ab etwa 1907', 'Dinge werden in eckige Flächen zerlegt und gleichzeitig von mehreren Seiten gezeigt, oft in Braun und Grau. Erfunden haben ihn Pablo Picasso und Georges Braque.', (g, r, B) => { const pts = []; for (let y = 0; y <= 6; y++) for (let x = 0; x <= 9; x++) pts.push([x * 53.4 + (x && x < 9 ? (r() - 0.5) * 46 : 0), y * 53.4 + (y && y < 6 ? (r() - 0.5) * 46 : 0)]); const T = (a, b, c) => { const m = [0, 1].map((k) => (a[k] + b[k] + c[k]) / 3), q = B.at(m[0] + (r() - 0.5) * 50, m[1] + (r() - 0.5) * 34), v = q[0] * 0.35 + q[1] * 0.45 + q[2] * 0.2, u = (0.72 + r() * 0.5), z = [v * 0.72 + q[0] * 0.38, v * 0.68 + q[1] * 0.27, v * 0.58 + q[2] * 0.2].map((x) => x * u), L = g.createLinearGradient(a[0], a[1], c[0], c[1]); L.addColorStop(0, k8Rgb(z)); L.addColorStop(1, k8Rgb(z.map((x) => x * 0.68))); g.fillStyle = L; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.closePath(); g.fill(); g.strokeStyle = 'rgba(35,24,14,.75)'; g.lineWidth = 1.8; g.stroke(); };
    for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) { const a = pts[y * 10 + x], b = pts[y * 10 + x + 1], c = pts[(y + 1) * 10 + x], d = pts[(y + 1) * 10 + x + 1]; if (r() < 0.5) { T(a, b, c); T(b, d, c); } else { T(a, b, d); T(a, d, c); } } g.strokeStyle = 'rgba(25,16,8,.85)'; g.lineWidth = 4; g.beginPath(); g.moveTo(176, 158); g.lineTo(236, 98); g.lineTo(300, 150); g.moveTo(206, 214); g.lineTo(196, 150); g.moveTo(288, 208); g.lineTo(272, 140); g.moveTo(90, 252); g.lineTo(98, 176); g.stroke(); g.beginPath(); g.arc(94, 144, 44, 0.6, 5); g.stroke(); }],
  stijl: ['De Stijl', 'ab etwa 1917', 'Nur gerade Linien, rechte Winkel und die Farben Rot, Blau und Gelb mit Schwarz, Weiß und Grau. Der bekannteste Vertreter ist Piet Mondrian.', (g, r) => { g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, 480, 320); const cut = (x, y, w, h, d) => { if (d && (w > 90 || h > 90) && (d > 2 || r() < 0.75)) { if (w > h) { const k = w * (0.28 + r() * 0.44); cut(x, y, k, h, d - 1); cut(x + k, y, w - k, h, d - 1); } else { const k = h * (0.28 + r() * 0.44); cut(x, y, w, k, d - 1); cut(x, y + k, w, h - k, d - 1); } } else { const z = r(); g.fillStyle = z < 0.18 ? '#d8261c' : z < 0.34 ? '#1d4ba8' : z < 0.5 ? '#f3c614' : z < 0.6 ? '#d9d8d2' : '#f6f3ea'; g.fillRect(x, y, w, h); g.strokeStyle = '#111'; g.lineWidth = 8; g.strokeRect(x, y, w, h); } }; cut(0, 0, 480, 320, 4); }],
  supre: ['Suprematismus', 'ab etwa 1915', 'Keine Gegenstände mehr, nur schwebende geometrische Formen auf hellem Grund. Kasimir Malewitsch wurde mit einem schwarzen Quadrat berühmt.', (g, r) => { g.fillStyle = '#f1ece0'; g.fillRect(0, 0, 480, 320); const R = (x, y, w, h, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }, a = -0.5 + r() * 0.25; R(210, 150, 170, 92, a, '#171717'); R(320, 204, 190, 22, a, '#c4281c'); R(336, 90, 98, 40, a, '#e0a51b'); R(120, 236, 130, 12, a, '#234d9c'); R(142, 258, 96, 8, a, '#171717'); R(392, 148, 44, 44, a, '#234d9c'); R(400, 262, 74, 10, a + 1.57, '#171717'); R(74, 92, 60, 10, a + 1.57, '#c4281c'); g.fillStyle = '#c4281c'; g.beginPath(); g.arc(104, 60, 24, 0, 7); g.fill(); }],
  surreal: ['Surrealismus', 'ab etwa 1920', 'Wie im Traum: Bekannte Dinge erscheinen an unmöglichen Orten. Salvador Dalí, René Magritte und Max Ernst malten das Unbewusste.', (g) => { let q = g.createLinearGradient(0, 0, 0, 220); q.addColorStop(0, '#24477a'); q.addColorStop(1, '#f6d9a8'); g.fillStyle = q; g.fillRect(0, 0, 480, 320); q = g.createLinearGradient(0, 210, 0, 320); q.addColorStop(0, '#e0b26c'); q.addColorStop(1, '#8a5a2e'); g.fillStyle = q; g.fillRect(0, 210, 480, 110);
    const E = (c, x, y, a, b) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }; E('rgba(40,20,10,.28)', 150, 276, 92, 10); E('rgba(40,20,10,.25)', 372, 296, 56, 8);
    g.fillStyle = '#efe7d6'; g.fillRect(108, 40, 84, 146); g.fillStyle = '#7fc1ea'; g.fillRect(118, 50, 64, 136); E('#fff', 142, 92, 18, 8); E('#fff', 156, 86, 14, 9); g.fillStyle = '#a5402f'; g.beginPath(); g.moveTo(182, 50); g.lineTo(224, 66); g.lineTo(224, 204); g.lineTo(182, 186); g.fill(); E('#f3cf6a', 216, 132, 4, 5);
    g.fillStyle = '#efe7d6'; for (let i = 0; i < 5; i++) g.fillRect(108 - i * 13, 186 + i * 13, 84 + i * 6, 9);
    E('#ece6da', 372, 92, 46, 46); E('#d2c9b8', 358, 80, 9, 7); E('#d2c9b8', 388, 104, 12, 9); E('#d2c9b8', 378, 70, 5, 4); g.strokeStyle = '#4a3622'; g.lineWidth = 2; g.beginPath(); g.moveTo(372, 138); g.quadraticCurveTo(364, 210, 374, 290); g.stroke();
    g.fillStyle = '#5b3a20'; g.fillRect(286, 178, 10, 104); g.fillRect(262, 178, 60, 7); g.fillStyle = '#f6f0dd'; g.strokeStyle = '#c99a2e'; g.lineWidth = 5; g.beginPath(); g.moveTo(258, 176); g.quadraticCurveTo(290, 160, 322, 176); g.quadraticCurveTo(334, 186, 330, 214); g.quadraticCurveTo(326, 246, 314, 232); g.quadraticCurveTo(306, 200, 284, 194); g.quadraticCurveTo(262, 192, 258, 176); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#2a1c10'; g.lineWidth = 3; g.beginPath(); g.moveTo(296, 180); g.lineTo(312, 178); g.moveTo(296, 180); g.quadraticCurveTo(312, 190, 316, 210); g.stroke(); }],
  pop: ['Pop-Art', 'ab etwa 1955', 'Knallige Farben, Wiederholungen und Rasterpunkte wie in Werbung und Comics. Andy Warhol und Roy Lichtenstein machten Alltag zu Kunst.', (g, r, B) => { const S = [['#ff2e88', '#ffe600', '#00b7eb', '#141414'], ['#00c2a8', '#ff5a1f', '#ffe600', '#2a0a5e'], ['#ffd400', '#e4002b', '#0057d9', '#141414'], ['#7a2cff', '#00e08a', '#ff8ad4', '#141414']]; for (let k = 0; k < 4; k++) { const ox = (k % 2) * 240, oy = (k >> 1) * 160, p = S[k]; g.fillStyle = p[0]; g.fillRect(ox, oy, 240, 160); for (let y = 0; y < 80; y++) for (let x = 0; x < 120; x++) { const c = B.at(x * 4, y * 4), v = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; if (v < 180) { g.fillStyle = v < 95 ? p[3] : v < 140 ? p[2] : p[1]; g.fillRect(ox + x * 2, oy + y * 2, 2.2, 2.2); } } g.fillStyle = p[3]; g.globalAlpha = 0.5; for (let y = 5; y < 62; y += 9) for (let x = 5; x < 240; x += 9) { g.beginPath(); g.arc(ox + x + (y % 2 ? 0 : 4), oy + y, 2.6 - y * 0.03, 0, 7); g.fill(); } g.globalAlpha = 1; } g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(240, 0); g.lineTo(240, 320); g.moveTo(0, 160); g.lineTo(480, 160); g.stroke(); }],
  op: ['Op-Art', 'ab etwa 1960', 'Muster, die das Auge austricksen: Eine flache Fläche scheint sich zu wölben oder zu flimmern. Victor Vasarely und Bridget Riley sind die Stars.', (g, r) => { const cx = 200 + r() * 80, cy = 160, R = 150, W = (x, y) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d >= R) return [x, y]; const k = Math.asin(d / R) / (Math.PI / 2) * R / (d || 1); return [cx + dx * k, cy + dy * k]; }; for (let y = 0; y < 320; y += 2) for (let x = 0; x < 480; x += 2) { const [u, v] = W(x, y); g.fillStyle = (Math.floor(u / 20) + Math.floor(v / 20)) & 1 ? '#111' : '#f7f7f4'; g.fillRect(x, y, 2, 2); } }],
  action: ['Action Painting', 'ab etwa 1947', 'Farbe wird getropft, gespritzt und geschüttet. Die Bewegung beim Malen ist wichtiger als ein Motiv. Jackson Pollock legte die Leinwand dafür auf den Boden.', (g, r) => { g.fillStyle = '#e6dcc6'; g.fillRect(0, 0, 480, 320); g.lineCap = 'round'; for (const c of ['#1a1a1a', '#8b8f94', '#a5401f', '#f4f0e6', '#1a1a1a', '#c79a2c', '#1a1a1a']) { g.strokeStyle = g.fillStyle = c; for (let i = 0; i < 8; i++) { let x = r() * 480, y = r() * 320, a = r() * 7, w = 1 + r() * 3.5; for (let k = 0; k < 70; k++) { const X = x + Math.cos(a) * 9, Y = y + Math.sin(a) * 9; g.lineWidth = Math.max(0.6, w * (0.6 + r() * 0.8)); g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); x = X; y = Y; a += (r() - 0.5) * 1.3; if (x < -20 || x > 500 || y < -20 || y > 340) a += 2.6; } } for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(r() * 480, r() * 320, r() * r() * 7, 0, 7); g.fill(); } } }],
  roman: ['Romantik', 'ab etwa 1795', 'Weite, Nebel und Sehnsucht: Der Mensch steht klein vor einer riesigen Natur, oft von hinten gemalt. Bekannt ist Caspar David Friedrich.', (g, r) => { let q = g.createLinearGradient(0, 0, 0, 320); q.addColorStop(0, '#5d6a92'); q.addColorStop(0.45, '#e9b48a'); q.addColorStop(0.62, '#f7dcb4'); q.addColorStop(1, '#8d9ab0'); g.fillStyle = q; g.fillRect(0, 0, 480, 320); q = g.createRadialGradient(300, 140, 4, 300, 140, 130); q.addColorStop(0, 'rgba(255,246,214,.95)'); q.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = q; g.fillRect(0, 0, 480, 320); [['#a7a6bd', 170, 34], ['#8288a6', 200, 40], ['#5f6889', 236, 36]].forEach(([c, y, h], k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 320); let Y = y; for (let x = 0; x <= 480; x += 16) { Y = y - Math.abs(Math.sin(x * 0.012 * (k + 1) + k * 2)) * h - r() * 7; g.lineTo(x, Y); } g.lineTo(480, 320); g.fill(); const f = g.createLinearGradient(0, y - 6, 0, y + 40); f.addColorStop(0, 'rgba(250,236,222,0)'); f.addColorStop(1, 'rgba(250,236,222,.62)'); g.fillStyle = f; g.fillRect(0, y - 6, 480, 46); }); g.fillStyle = '#1e1a22'; g.beginPath(); g.moveTo(60, 320); g.lineTo(120, 262); g.lineTo(158, 238); g.lineTo(204, 236); g.lineTo(240, 270); g.lineTo(300, 320); g.fill(); g.beginPath(); g.moveTo(170, 238); g.lineTo(174, 190); g.quadraticCurveTo(182, 180, 190, 190); g.lineTo(197, 238); g.fill(); g.beginPath(); g.arc(182, 176, 8, 0, 7); g.fill(); g.strokeStyle = '#1e1a22'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(194, 204); g.lineTo(206, 238); g.stroke(); }],
  jugend: ['Jugendstil', 'ab etwa 1890', 'Geschwungene Linien, Blüten und Ranken, oft mit Gold. Er schmückte Bilder, Häuser, Möbel und Plakate. Bekannt sind Gustav Klimt und Alfons Mucha.', (g) => { g.fillStyle = '#123f3c'; g.fillRect(0, 0, 480, 320); g.lineCap = 'round'; const L = (m) => { g.save(); g.translate(240, 0); g.scale(m, 1); g.strokeStyle = '#d9ae4b'; [[0, 9], [14, 5], [28, 3]].forEach(([o, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(8 + o, 330); g.bezierCurveTo(20 + o, 210, 190 + o * 0.4, 250, 186 - o * 0.5, 130 + o * 0.5); g.bezierCurveTo(182 - o, 40 + o, 84 + o, 40 + o, 92 + o * 0.6, 104); g.bezierCurveTo(98, 146, 146, 134, 138, 104 - o * 0.2); g.stroke(); }); [[186, 214, 0.6], [198, 160, -0.4], [120, 262, 1.2], [160, 52, -1.2]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#5fa37c'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(22, -22, 48, 0); g.quadraticCurveTo(22, 14, 0, 0); g.fill(); g.restore(); }); g.restore(); }; L(1); L(-1); for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) { g.save(); g.translate(240, 128); g.rotate(i * Math.PI / 4 + k * 0.39); g.fillStyle = k ? '#f4d9cf' : '#d9786a'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(k ? 16 : 26, -30, 0, k ? -44 : -66); g.quadraticCurveTo(k ? -16 : -26, -30, 0, 0); g.fill(); g.restore(); } g.fillStyle = '#d9ae4b'; g.beginPath(); g.arc(240, 128, 14, 0, 7); g.fill(); g.strokeStyle = '#d9ae4b'; g.lineWidth = 6; g.strokeRect(12, 12, 456, 296); }],
};
function k8Paint(id, seed = 7) { const c = document.createElement('canvas'); c.width = K8_W; c.height = K8_H; c.className = 'k8-canvas'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Ein Bild in einem bestimmten Kunststil'); const g = c.getContext('2d'); K8_STYLES[id][3](g, k8Rng(seed * 7919 + 13), k8Px()); return c; }
function k8Styles() {
  const card = f8Card('k8-styles'), ids = Object.keys(K8_STYLES), N = 8; let s = { m: 'look', id: 'impress' };
  const quiz = () => { s = { m: 'quiz', n: 0, ok: 0, l: f8Mix(ids).slice(0, N), seed: f8R(1, 900) }; next(); };
  const next = () => { s.a = null; if (s.n < N) { s.o = f8Mix([s.l[s.n], ...f8Mix(ids.filter((x) => x !== s.l[s.n])).slice(0, 3)]); s.pic = k8Paint(s.l[s.n], s.seed + s.n); } draw(); };
  const draw = () => {
    if (s.m === 'look') { const S = K8_STYLES[s.id]; return f8Put(card, f8Head('Zwölf Stile der Kunst', 'Jedes Bild malt der Computer gerade frisch für dich. Tippe einen Stil an.'), k8Paint(s.id, 3), el('div', { class: 'f8-info' }, el('h3', {}, `${S[0]}, ${S[1]}`), el('p', {}, S[2])), el('div', { class: 'k8-chips' }, ids.map((i) => el('button', { class: i === s.id ? 'active' : '', onclick: () => { s.id = i; f8Snd('tap'); draw(); } }, K8_STYLES[i][0]))), el('button', { class: 'btn primary', onclick: quiz }, 'Stile erkennen')); }
    if (s.n >= N) return f8Put(card, f8Head('Stile erkennen'), f8Done({ key: 'ku-stil', label: 'Stile erkennen', stars: s.ok >= 8 ? 3 : s.ok >= 6 ? 2 : s.ok >= 4 ? 1 : 0, big: `${s.ok}/${N}`, score: s.ok, again: quiz, extra: [el('button', { class: 'btn', onclick: () => { s = { m: 'look', id: 'impress' }; draw(); } }, 'Stile ansehen')] }));
    const q = s.l[s.n];
    f8Put(card, f8Head('Welcher Stil ist das?', null, `${s.n + 1}/${N}`), f8Bar(s.n / N), s.pic, el('div', { class: 'geo-opts' }, s.o.map((o) => el('button', { class: `geo-opt ${s.a ? (o === q ? 'ok' : o === s.a ? 'bad' : '') : ''}`, disabled: !!s.a, onclick: () => { s.a = o; if (o === q) s.ok++; f8Snd(o === q ? 'point' : 'nope'); buzz?.(8); draw(); } }, K8_STYLES[o][0]))),
      s.a ? el('div', {}, el('p', { class: `geo-fb ${s.a === q ? 'ok' : 'bad'}` }, `${s.a === q ? 'Richtig. ' : `Das ist ${K8_STYLES[q][0]}. `}${K8_STYLES[q][2]}`), el('button', { class: 'btn primary', onclick: () => { s.n++; next(); } }, s.n + 1 >= N ? 'Ergebnis' : 'Weiter')) : null);
  };
  draw(); return card;
}

/* ===================== Mandala ===================== */
function k8Mandala() {
  const card = f8Card('k8-mandala'), S = 900, C = document.createElement('canvas'); C.width = C.height = S; C.className = 'k8-draw'; const g = C.getContext('2d');
  const COL = ['#1f2430', '#d8402f', '#ee8a1d', '#f0c22b', '#3f9a55', '#1d9aa0', '#2f6fe0', '#7a4cc4', '#d6518e', '#ffffff'], s = { n: 8, w: 10, c: COL[6], mir: true, bg: '#fbf8f0', st: [] }; let cur = null;
  const seg = (p, a, b) => { g.strokeStyle = p.c; g.lineWidth = p.w; g.lineCap = g.lineJoin = 'round'; for (let k = 0; k < p.n; k++) for (const m of p.mir ? [1, -1] : [1]) { g.save(); g.translate(S / 2, S / 2); g.rotate(k * 2 * Math.PI / p.n); g.scale(m, 1); g.beginPath(); g.moveTo(...a); g.lineTo(b[0] + 0.01, b[1]); g.stroke(); g.restore(); } };
  const redraw = () => { g.fillStyle = s.bg; g.fillRect(0, 0, S, S); s.st.forEach((p) => p.p.forEach((q, i) => seg(p, p.p[Math.max(0, i - 1)], q))); if (!s.st.length) { g.strokeStyle = 'rgba(60,60,90,.13)'; g.lineWidth = 2; for (let r = 90; r < 450; r += 90) { g.beginPath(); g.arc(S / 2, S / 2, r, 0, 7); g.stroke(); } for (let k = 0; k < s.n; k++) { const a = k * 2 * Math.PI / s.n - Math.PI / 2; g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(S / 2 + Math.cos(a) * 450, S / 2 + Math.sin(a) * 450); g.stroke(); } } };
  const pos = (e) => { const r = C.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * S - S / 2, (e.clientY - r.top) / r.height * S - S / 2]; };
  C.addEventListener('pointerdown', (e) => { e.preventDefault(); if (cur) return; try { C.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } const q = pos(e); cur = { id: e.pointerId, c: s.c, w: s.w, n: s.n, mir: s.mir, p: [q] }; if (!s.st.length) { s.st.push(cur); redraw(); } else { s.st.push(cur); seg(cur, q, q); } });
  C.addEventListener('pointermove', (e) => { if (!cur || cur.id !== e.pointerId) return; for (const v of e.getCoalescedEvents?.() || [e]) { const q = pos(v), l = cur.p[cur.p.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) < 3) continue; seg(cur, l, q); cur.p.push(q); } });
  for (const t of ['pointerup', 'pointercancel']) C.addEventListener(t, (e) => { if (cur?.id === e.pointerId) cur = null; });
  const save = () => C.toBlob((b) => { if (!b) return; const a = el('a', { href: URL.createObjectURL(b), download: 'mandala.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  const tools = el('div', { class: 'k8-tools' });
  const draw = () => f8Put(tools, el('div', { class: 'k8-cols' }, COL.map((c, i) => el('button', { class: c === s.c ? 'on' : '', style: `--c:${c}`, 'aria-label': `Farbe ${i + 1}`, onclick: () => { s.c = c; draw(); } }))),
    el('div', { class: 'row gap wrap' }, el('div', { class: 'segmented' }, [4, 6, 8, 12, 16].map((n) => el('button', { class: s.n === n ? 'active' : '', 'aria-label': `${n} Teile`, onclick: () => { s.n = n; draw(); if (!s.st.length) redraw(); } }, String(n)))), el('div', { class: 'segmented' }, [[5, 'Fein'], [10, 'Mittel'], [24, 'Dick']].map(([w, n]) => el('button', { class: s.w === w ? 'active' : '', onclick: () => { s.w = w; draw(); } }, n)))),
    el('div', { class: 'row gap wrap' }, el('button', { class: 'btn', onclick: () => { s.st.pop(); redraw(); } }, 'Zurück'), el('button', { class: 'btn', onclick: () => { s.st = []; redraw(); } }, 'Leeren'), el('button', { class: 'btn', onclick: () => { s.bg = s.bg === '#fbf8f0' ? '#171a2b' : '#fbf8f0'; redraw(); } }, 'Hintergrund'), el('button', { class: 'btn primary', onclick: save }, 'Als Bild speichern')));
  redraw(); draw(); f8Put(card, f8Head('Mandala', 'Zeichne an einer Stelle, der Rest entsteht von selbst.'), C, tools); return card;
}

(() => {
  if (typeof KU_Q === 'undefined') return;
  const base = { ...KU_Q, ...(typeof F6_Q !== 'undefined' ? F6_Q.kunst : {}), ...(typeof F7_Q !== 'undefined' ? F7_Q.kunst : {}) };
  for (const id of Object.keys(K8Q)) if (base[id]) f8More('kunst', id, base[id], K8Q[id]);
  f8AddModes('kunst', [[6, 'wirkung', '🌈', 'Was Farben bedeuten', 'Purpur, Warnfarben, Gefühle', K8Q.wirkung], [8, 'museum', '🖼️', 'Museum und Kunstwelt', 'Louvre, Fälscher, Berufe', K8Q.museum]]);
  f8Tabs('kunst', [['farb', '🎯 Farbspiele', k8Hub], ['stile', '🖌️ Stile', k8Styles], ['mandala', '🌸 Mandala', k8Mandala]], true);
})();
