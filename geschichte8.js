/* Geschichte 8: mehr Fragen in vielen Arten, „Wer war das?“, Burg und Pyramide erkunden, Ratsherr im Mittelalter */
'use strict';

const G8Q = {
  urzeit: [
    { type: 'ordnen', text: 'Ordne vom ältesten zum jüngsten Zeitalter.', items: ['Altsteinzeit', 'Jungsteinzeit', 'Bronzezeit', 'Eisenzeit'], info: 'Die Zeitalter heißen nach dem wichtigsten Werkstoff.' },
    { type: 'sortieren', text: 'Altsteinzeit oder Jungsteinzeit?', groups: ['Altsteinzeit', 'Jungsteinzeit'], items: [['Umherziehen', 'Altsteinzeit'], ['Ackerbau', 'Jungsteinzeit'], ['Mammutjagd', 'Altsteinzeit'], ['Feste Häuser', 'Jungsteinzeit'], ['Viehzucht', 'Jungsteinzeit'], ['Höhlenmalerei', 'Altsteinzeit']], info: 'Mit dem Ackerbau wurden die Menschen sesshaft.' },
    { type: 'mehrfach', text: 'Was hatte Ötzi bei sich oder am Körper?', opts: ['Kupferbeil', 'Tätowierungen', 'Eisenschwert', 'Pfeile'], ans: ['Kupferbeil', 'Tätowierungen', 'Pfeile'], info: 'Eisen kannte man zu seiner Zeit in Europa noch nicht.' },
    ['Warum war das Feuer für die Menschen so wichtig?', 'Es gab Wärme, Schutz und gegartes Essen', ['Man konnte damit schreiben', 'Man konnte damit Eisen finden', 'Es lockte Tiere an'], 'Gegartes Essen ist leichter zu verdauen, und wilde Tiere halten Abstand.'],
    ['Ein Forscher findet in einer Siedlung Getreidekörner und Tonkrüge. Aus welcher Zeit stammt sie frühestens?', 'Aus der Jungsteinzeit', ['Aus der Altsteinzeit', 'Aus der Eiszeit', 'Aus der Zeit der Dinosaurier'], 'Getreide und Vorratsgefäße passen zu sesshaften Bauern.'],
  ],
  aegypten: [
    { type: 'ordnen', text: 'Ordne die ägyptische Gesellschaft von oben nach unten.', items: ['Pharao', 'Wesir', 'Schreiber', 'Bauern'], info: 'Ganz unten standen Bauern, Diener und Unfreie, die meisten Menschen.' },
    { type: 'paare', text: 'Welcher Gott gehört zu welcher Aufgabe?', pairs: [['Re', 'Sonne'], ['Osiris', 'Totenreich'], ['Anubis', 'Einbalsamierung'], ['Thot', 'Schreibkunst']], info: 'Viele Götter wurden mit Tierköpfen dargestellt.' },
    { type: 'wahr', text: 'Die Pyramiden von Gizeh waren zur Zeit Kleopatras schon über 2.000 Jahre alt.', ans: true, info: 'Kleopatra lebte näher an der Mondlandung als am Bau der Cheops-Pyramide.' },
    ['Warum war die jährliche Nilflut für die Bauern ein Glück?', 'Sie ließ fruchtbaren Schlamm auf den Feldern zurück', ['Sie vertrieb die Feinde', 'Sie brachte Salz', 'Sie kühlte die Häuser'], 'Der dunkle Schlamm machte die Felder fruchtbar.'],
    ['Warum waren Schreiber in Ägypten so angesehen?', 'Nur wenige konnten lesen und schreiben, und der Staat brauchte sie', ['Sie waren alle mit dem Pharao verwandt', 'Sie kämpften in der ersten Reihe', 'Sie bauten die Boote'], 'Sie zählten Ernten, Steuern und Vorräte.'],
  ],
  griechen: [
    { type: 'sortieren', text: 'Athen oder Sparta?', groups: ['Athen', 'Sparta'], items: [['Volksversammlung', 'Athen'], ['Strenge Kriegerausbildung', 'Sparta'], ['Akropolis', 'Athen'], ['Zwei Könige', 'Sparta'], ['Theater des Dionysos', 'Athen'], ['Heloten', 'Sparta']], info: 'Heloten waren unterworfene Bauern, die für die Spartaner arbeiten mussten.' },
    { type: 'paare', text: 'Welcher Gott ist wofür zuständig?', pairs: [['Poseidon', 'Meer'], ['Athene', 'Weisheit'], ['Ares', 'Krieg'], ['Aphrodite', 'Liebe'], ['Hades', 'Unterwelt']], info: 'Die Römer übernahmen viele dieser Götter unter anderen Namen.' },
    { type: 'mehrfach', text: 'Wer durfte in Athen NICHT mitbestimmen?', opts: ['Frauen', 'Sklaven', 'Zugezogene (Metöken)', 'Erwachsene männliche Bürger'], ans: ['Frauen', 'Sklaven', 'Zugezogene (Metöken)'], info: 'Nur eine Minderheit der Bewohner hatte politische Rechte.' },
    ['Was war das Scherbengericht (Ostrakismos)?', 'Eine Abstimmung, mit der man Politiker für zehn Jahre verbannen konnte', ['Ein Wettbewerb im Töpfern', 'Eine Strafe für Diebe', 'Ein Fest für Zeus'], 'Der Name wurde in eine Tonscherbe (ostrakon) geritzt.'],
    ['Welche Erfindung der Griechen steckt noch heute in unserer Schrift?', 'Eigene Buchstaben für Vokale', ['Die Leertaste', 'Hieroglyphen', 'Der Buchdruck'], 'Die Griechen ergänzten das phönizische Alphabet um Vokale.'],
  ],
  rom: [
    { type: 'ordnen', text: 'Ordne die römische Geschichte.', items: ['Königszeit', 'Republik', 'Kaiserzeit', 'Ende Westroms 476'], info: 'Nach den Königen regierten rund 500 Jahre lang gewählte Beamte und der Senat.' },
    { type: 'schaetzen', text: 'Wie viele Zuschauer passten ungefähr ins Kolosseum?', min: 5000, max: 100000, step: 5000, ans: 50000, tol: 10000, unit: 'Zuschauer', info: 'Etwa so viele wie heute in ein großes Fußballstadion.' },
    { type: 'paare', text: 'Welche deutsche Stadt hieß wie?', pairs: [['Köln', 'Colonia Claudia Ara Agrippinensium'], ['Trier', 'Augusta Treverorum'], ['Mainz', 'Mogontiacum'], ['Augsburg', 'Augusta Vindelicorum']], info: 'Viele Städte an Rhein, Mosel und Donau sind römische Gründungen.' },
    ['Warum bauten die Römer so gute Straßen?', 'Damit Soldaten, Boten und Händler schnell vorankamen', ['Damit Wagenrennen möglich waren', 'Weil die Germanen es verlangten', 'Damit niemand sich verlief'], 'Das Straßennetz war über 80.000 Kilometer lang.'],
    ['Was meinte der Dichter Juvenal mit „Brot und Spiele“?', 'Das Volk wurde mit Essen und Unterhaltung ruhig gehalten', ['Römer aßen nur beim Sport', 'Bäcker veranstalteten Wettkämpfe', 'Jeder Bürger musste kämpfen'], 'Kostenloses Getreide und Spiele sicherten dem Kaiser Beliebtheit.'],
  ],
  mittelalter: [
    { type: 'ordnen', text: 'Wie wurde man Ritter?', items: ['Page', 'Knappe', 'Schwertleite', 'Ritter mit eigenem Lehen'], info: 'Mit etwa 7 Jahren begann die Zeit als Page, mit 14 die als Knappe.' },
    { type: 'sortieren', text: 'Zu welchem Stand gehören sie?', groups: ['Klerus', 'Adel', 'Dritter Stand'], items: [['Bischof', 'Klerus'], ['Graf', 'Adel'], ['Bauer', 'Dritter Stand'], ['Nonne', 'Klerus'], ['Ritter', 'Adel'], ['Handwerker', 'Dritter Stand']], info: 'Beten, Schützen, Arbeiten: So erklärte man damals die Ordnung.' },
    { type: 'wahr', text: 'Die meisten Menschen im Mittelalter lebten in Städten.', ans: false, info: 'Rund neun von zehn Menschen lebten auf dem Land.' },
    ['Warum hatten viele Städte im Mittelalter Mauern?', 'Zum Schutz, und weil am Tor Zoll kassiert wurde', ['Damit niemand hineinsehen konnte', 'Weil der Papst es befahl', 'Gegen Hochwasser'], 'Nachts wurden die Tore geschlossen.'],
    ['Warum gaben Menschen während der Pest oft Juden die Schuld?', 'Man kannte die Ursache nicht und suchte Sündenböcke', ['Weil es bewiesen war', 'Weil sie Ärzte waren', 'Weil sie die Stadt verlassen hatten'], 'Der Vorwurf war falsch. Viele jüdische Gemeinden wurden trotzdem ermordet oder vertrieben.'],
  ],
  entdeck: [
    { type: 'paare', text: 'Wer hat was erreicht?', pairs: [['Kolumbus', 'Karibik 1492'], ['Vasco da Gama', 'Seeweg nach Indien'], ['Magellan', 'Erste Weltumsegelung (Beginn)'], ['Kopernikus', 'Sonne im Mittelpunkt']], info: 'Magellan starb unterwegs, Elcano brachte das Schiff zurück.' },
    { type: 'sortieren', text: 'Woher kam das ursprünglich?', groups: ['Amerika', 'Europa und Asien'], items: [['Kartoffel', 'Amerika'], ['Tomate', 'Amerika'], ['Pferd (als Reittier)', 'Europa und Asien'], ['Mais', 'Amerika'], ['Weizen', 'Europa und Asien'], ['Kakao', 'Amerika']], info: 'Diesen Austausch nennt man Kolumbianischen Austausch.' },
    ['Warum starben nach 1492 so viele Ureinwohner Amerikas?', 'An eingeschleppten Krankheiten, Zwangsarbeit und Gewalt', ['An einer Eiszeit', 'An Vulkanausbrüchen', 'Weil sie auswanderten'], 'Gegen Pocken und Masern hatten sie keine Abwehrkräfte.'],
    ['Warum veränderte der Buchdruck Europa so stark?', 'Wissen und neue Ideen verbreiteten sich schnell und günstig', ['Bücher wurden teurer', 'Mönche schrieben mehr ab', 'Niemand musste mehr lesen'], 'Auch Luthers Schriften wurden so in kurzer Zeit bekannt.'],
    { type: 'wahr', text: 'Kolumbus wusste bis zu seinem Tod, dass er einen neuen Kontinent erreicht hatte.', ans: false, info: 'Er glaubte, in Asien gewesen zu sein. Darum hieß es „Indianer“.' },
  ],
  reform: [
    { type: 'ordnen', text: 'Bringe die Ereignisse in die richtige Reihenfolge.', items: ['95 Thesen', 'Reichstag zu Worms', 'Augsburger Religionsfrieden', 'Dreißigjähriger Krieg'], info: '1517, 1521, 1555, 1618.' },
    { type: 'schaetzen', text: 'In welchem Jahr endete der Dreißigjährige Krieg?', min: 1600, max: 1700, step: 1, ans: 1648, tol: 3, info: 'Beginn 1618, dazu 30 Jahre: 1648.' },
    ['Was versprach ein Ablassbrief?', 'Weniger Strafe für Sünden gegen Geld', ['Ein Stück Land', 'Einen Platz im Kloster', 'Befreiung vom Kriegsdienst'], 'Mit dem Geld wurde auch der Petersdom in Rom bezahlt.'],
    ['Was forderten die Bauern 1525 in ihren „Zwölf Artikeln“?', 'Weniger Abgaben und das Ende der Leibeigenschaft', ['Einen eigenen König', 'Mehr Klöster', 'Einen Krieg gegen Frankreich'], 'Sie beriefen sich auf die Bibel. Luther stellte sich trotzdem gegen den Aufstand.'],
  ],
  revol: [
    { type: 'ordnen', text: 'Ordne die Stationen der Französischen Revolution.', items: ['Generalstände treffen sich', 'Sturm auf die Bastille', 'Hinrichtung Ludwigs XVI.', 'Napoleon wird Kaiser'], info: 'Mai 1789, Juli 1789, Januar 1793, Dezember 1804.' },
    { type: 'paare', text: 'Wer dachte was?', pairs: [['Montesquieu', 'Gewaltenteilung'], ['Rousseau', 'Volkssouveränität'], ['Voltaire', 'Toleranz'], ['Kant', 'Selbst denken']], info: 'Diese Ideen der Aufklärung prägen Verfassungen bis heute.' },
    ['Welches Problem hatte der Dritte Stand vor 1789?', 'Er zahlte fast alle Steuern, hatte aber kaum Einfluss', ['Er musste in Versailles wohnen', 'Er war zu klein', 'Er durfte nicht arbeiten'], 'Er stellte etwa 98 Prozent der Bevölkerung.'],
    ['Wer verfasste 1791 die „Rechte der Frau und Bürgerin“?', 'Olympe de Gouges', ['Marie-Antoinette', 'Charlotte Corday', 'Madame de Pompadour'], 'Sie kritisierte, dass die Menschenrechte nur für Männer galten, und wurde 1793 hingerichtet.'],
  ],
  industrie: [
    { type: 'sortieren', text: 'Folge der Industrialisierung: Vorteil oder Problem?', groups: ['Vorteil', 'Problem'], items: [['Schnelle Eisenbahn', 'Vorteil'], ['Kinderarbeit', 'Problem'], ['Günstigere Kleidung', 'Vorteil'], ['Enge Mietskasernen', 'Problem'], ['Neue Arbeitsplätze', 'Vorteil'], ['Rauch und Schmutz', 'Problem']], info: 'Historiker sprechen von der sozialen Frage, wenn es um die Probleme geht.' },
    { type: 'schaetzen', text: 'Wie viele Stunden am Tag arbeiteten Fabrikarbeiter um 1850 oft?', min: 6, max: 20, step: 1, ans: 14, tol: 2, unit: 'Stunden', info: 'Üblich waren 12 bis 16 Stunden, sechs Tage pro Woche.' },
    { type: 'paare', text: 'Wer entwickelte oder verbesserte was?', pairs: [['James Watt', 'Dampfmaschine'], ['Carl Benz', 'Auto'], ['Thomas Edison', 'Glühlampe'], ['Alexander Graham Bell', 'Telefon']], info: 'Oft hatten mehrere Erfinder gleichzeitig ähnliche Ideen.' },
    ['Warum begann die Industrialisierung gerade in England?', 'Es gab Kohle, Kapital, Kolonien und Erfinder', ['Dort war es am wärmsten', 'Dort gab es keine Bauern', 'Der König verbot Handarbeit'], 'Viele günstige Bedingungen kamen zusammen.'],
  ],
  kaiserreich: [
    { type: 'ordnen', text: 'Ordne die Einigungskriege.', items: ['Gegen Dänemark', 'Gegen Österreich', 'Gegen Frankreich'], info: '1864, 1866, 1870/71.' },
    ['Warum lehnte der preußische König 1849 die Kaiserkrone ab?', 'Er wollte sie nicht vom Volk annehmen', ['Er war zu jung', 'Er wollte lieber Bischof werden', 'Die Krone war gestohlen'], 'Er sprach verächtlich von einem „Reif aus Dreck und Letten“.'],
    ['Welche zwei Ziele hatten Bismarcks Sozialversicherungen?', 'Not lindern und die Arbeiter von der SPD fernhalten', ['Kolonien und Flotte bezahlen', 'Den Adel abschaffen und das Wahlrecht ändern', 'Kirche und Schule trennen'], 'Man nennt das „Zuckerbrot und Peitsche“, denn gleichzeitig galt das Sozialistengesetz.'],
  ],
  wk1: [
    { type: 'sortieren', text: 'Auf welcher Seite kämpften sie?', groups: ['Mittelmächte', 'Entente'], items: [['Deutsches Reich', 'Mittelmächte'], ['Frankreich', 'Entente'], ['Österreich-Ungarn', 'Mittelmächte'], ['Großbritannien', 'Entente'], ['Osmanisches Reich', 'Mittelmächte'], ['Russland (bis 1917)', 'Entente']], info: 'Italien wechselte 1915 auf die Seite der Entente.' },
    { type: 'mehrfach', text: 'Was waren Bestimmungen des Versailler Vertrags?', opts: ['Reparationen', 'Kleines Heer mit 100.000 Mann', 'Verlust von Elsass-Lothringen', 'Deutschland bekommt neue Kolonien'], ans: ['Reparationen', 'Kleines Heer mit 100.000 Mann', 'Verlust von Elsass-Lothringen'], info: 'Alle Kolonien musste Deutschland abgeben.' },
    ['Was ist der Unterschied zwischen Anlass und Ursache?', 'Der Anlass löst etwas aus, die Ursachen liegen tiefer', ['Es gibt keinen', 'Die Ursache kommt danach', 'Der Anlass ist immer ein Krieg'], 'Anlass 1914: das Attentat von Sarajevo. Ursachen: Bündnisse, Wettrüsten, Nationalismus.'],
  ],
  weimar: [
    { type: 'ordnen', text: 'Ordne die Weimarer Republik.', items: ['Ausrufung der Republik', 'Hyperinflation', 'Börsenkrach in New York', 'Hitler wird Reichskanzler'], info: '1918, 1923, 1929, 1933.' },
    { type: 'mehrfach', text: 'Was schwächte die Weimarer Republik?', opts: ['Hohe Arbeitslosigkeit', 'Viele Splitterparteien im Reichstag', 'Gegner von rechts und links', 'Ein zu mächtiger Kaiser'], ans: ['Hohe Arbeitslosigkeit', 'Viele Splitterparteien im Reichstag', 'Gegner von rechts und links'], info: 'Einen Kaiser gab es seit 1918 nicht mehr.' },
    ['Welches Recht bekamen Frauen in Deutschland 1918?', 'Das Wahlrecht', ['Das Recht auf Schulbesuch', 'Das Recht zu heiraten', 'Das Recht zu arbeiten'], 'Im Januar 1919 durften sie zum ersten Mal wählen und gewählt werden.'],
  ],
  ns: [
    { type: 'ordnen', text: 'Wie wurde aus der Demokratie eine Diktatur?', items: ['Hitler wird Reichskanzler', 'Reichstagsbrand', 'Ermächtigungsgesetz', 'Verbot aller anderen Parteien'], info: 'Das alles geschah in nur sechs Monaten, von Januar bis Juli 1933.' },
    { type: 'paare', text: 'Wer leistete wie Widerstand?', pairs: [['Hans und Sophie Scholl', 'Flugblätter'], ['Georg Elser', 'Bombe im Bürgerbräukeller'], ['Claus von Stauffenberg', 'Attentat am 20. Juli'], ['Dietrich Bonhoeffer', 'Widerstand aus dem Glauben']], info: 'Sie alle bezahlten ihren Mut mit dem Leben.' },
    ['Welche Folge hatte die Reichstagsbrandverordnung?', 'Wichtige Grundrechte wurden außer Kraft gesetzt', ['Der Reichstag wurde vergrößert', 'Neue Wahlen wurden verboten', 'Der Reichspräsident trat zurück'], 'Politische Gegner konnten nun ohne Urteil verhaftet werden.'],
    ['Warum ist es wichtig, an die Opfer des Nationalsozialismus zu erinnern?', 'Damit sich so etwas nicht wiederholt und die Opfer nicht vergessen werden', ['Weil es Geld bringt', 'Weil es vorgeschrieben ist, mehr nicht', 'Weil niemand sonst Geschichte lernt'], 'Zum Beispiel am 27. Januar oder mit Stolpersteinen vor früheren Wohnhäusern.'],
  ],
  wk2: [
    { type: 'ordnen', text: 'Ordne den Zweiten Weltkrieg.', items: ['Überfall auf Polen', 'Angriff auf die Sowjetunion', 'Niederlage bei Stalingrad', 'Landung in der Normandie', 'Bedingungslose Kapitulation'], info: '1939, 1941, 1943, 1944, 1945.' },
    { type: 'schaetzen', text: 'Wie viele Menschen starben im Zweiten Weltkrieg ungefähr (in Millionen)?', min: 5, max: 100, step: 5, ans: 65, tol: 15, unit: 'Millionen', info: 'Schätzungen liegen meist zwischen 60 und 70 Millionen, darunter vor allem Zivilisten.' },
    ['Was geschah auf der Wannseekonferenz im Januar 1942?', 'NS-Beamte planten die Organisation des Massenmords an den Juden', ['Deutschland wurde geteilt', 'Der Krieg wurde beendet', 'Die UNO wurde gegründet'], 'Der Mord hatte schon vorher begonnen. Hier stimmten sich die Behörden ab.'],
  ],
  kalt: [
    { type: 'sortieren', text: 'NATO oder Warschauer Pakt?', groups: ['NATO', 'Warschauer Pakt'], items: [['USA', 'NATO'], ['DDR', 'Warschauer Pakt'], ['Bundesrepublik', 'NATO'], ['Sowjetunion', 'Warschauer Pakt'], ['Großbritannien', 'NATO'], ['Polen', 'Warschauer Pakt']], info: 'Polen gehört heute zur NATO.' },
    { type: 'schaetzen', text: 'In welchem Jahr betrat der erste Mensch den Mond?', min: 1945, max: 1990, step: 1, ans: 1969, tol: 2, info: 'Neil Armstrong am 21. Juli 1969 (deutsche Zeit).' },
    ['Warum heißt der Kalte Krieg „kalt“?', 'Die Supermächte kämpften nie direkt gegeneinander', ['Er fand in Sibirien statt', 'Er begann im Winter', 'Es ging um Heizöl'], 'Es gab aber Stellvertreterkriege, zum Beispiel in Korea und Vietnam.'],
  ],
  teilung: [
    { type: 'ordnen', text: 'Ordne die Geschichte der Teilung.', items: ['Zwei Staaten entstehen', 'Volksaufstand in der DDR', 'Mauerbau', 'Mauerfall', 'Wiedervereinigung'], info: '1949, 1953, 1961, 1989, 1990.' },
    { type: 'schaetzen', text: 'Wie viele Jahre stand die Berliner Mauer?', min: 5, max: 60, step: 1, ans: 28, tol: 2, unit: 'Jahre', info: 'Vom 13. August 1961 bis zum 9. November 1989.' },
    { type: 'sortieren', text: 'BRD oder DDR?', groups: ['BRD', 'DDR'], items: [['Konrad Adenauer', 'BRD'], ['Erich Honecker', 'DDR'], ['Trabant', 'DDR'], ['Soziale Marktwirtschaft', 'BRD'], ['Planwirtschaft', 'DDR'], ['Hauptstadt Bonn', 'BRD']], info: 'In der Planwirtschaft legte der Staat fest, was hergestellt wird.' },
    ['Warum baute die DDR die Mauer?', 'Um die Flucht in den Westen zu stoppen', ['Um sich vor Hochwasser zu schützen', 'Weil der Westen es verlangte', 'Als Denkmal'], 'Bis 1961 waren über 2,5 Millionen Menschen geflohen.'],
  ],
  // neue Themen
  alltag: [
    ['Womit putzten viele Menschen im Mittelalter ihre Zähne?', 'Mit Tüchern, Kräutern und Zweigen', ['Mit Zahnbürsten aus Plastik', 'Mit Seife und Sand', 'Gar niemand tat das'], 'Karies war sogar seltener, weil es kaum Zucker gab.'],
    ['Was aßen Bauern im Mittelalter am häufigsten?', 'Getreidebrei und Brot', ['Kartoffeln', 'Braten', 'Nudeln mit Tomaten'], 'Kartoffeln und Tomaten kamen erst nach 1492 aus Amerika.'],
    ['Wie heizten Römer ihre Bäder und Villen?', 'Mit warmer Luft unter dem Fußboden', ['Mit Heizkörpern', 'Mit Öllampen', 'Mit heißen Quellen in jedem Haus'], 'Die Fußbodenheizung hieß Hypokaustum.'],
    ['Warum gingen viele Kinder um 1800 nicht regelmäßig in die Schule?', 'Sie mussten auf dem Hof oder in der Fabrik mitarbeiten', ['Es gab noch keine Bücher', 'Schule war verboten', 'Sie hatten zu lange Ferien'], 'Die Schulpflicht setzte sich in Deutschland erst nach und nach durch.'],
    ['Was war ein Badehaus in einer mittelalterlichen Stadt?', 'Ein Ort zum Waschen, Essen und Treffen', ['Eine Schwimmschule', 'Ein Teil der Burgmauer', 'Ein Lager für Wasser'], 'Der Bader schnitt auch Haare und zog Zähne.'],
    { type: 'ordnen', text: 'Womit hat man geschrieben? Ordne vom ältesten zum jüngsten.', items: ['Keil in Tontafel', 'Gänsefeder', 'Schreibmaschine', 'Smartphone'], info: 'Die Keilschrift ist über 5.000 Jahre alt.' },
    { type: 'mehrfach', text: 'Was gab es im Mittelalter in Europa noch nicht?', opts: ['Kartoffeln', 'Brillen', 'Tomaten', 'Schokolade'], ans: ['Kartoffeln', 'Tomaten', 'Schokolade'], info: 'Brillen gab es ab etwa 1290 in Italien.' },
    { type: 'wahr', text: 'Im alten Rom gab es schon eine Art Schnellimbiss.', ans: true, info: 'Er hieß Thermopolium. In Pompeji hat man viele davon gefunden.' },
    { type: 'schaetzen', text: 'In welchem Jahr wurde in der Bundesrepublik das Farbfernsehen eingeführt?', min: 1945, max: 1995, step: 1, ans: 1967, tol: 4, info: 'Willy Brandt drückte dafür auf einen roten Knopf, der nur eine Attrappe war.' },
    ['Was war eine Lebensmittelkarte im Krieg?', 'Ein Schein, mit dem man eine feste Menge Essen kaufen durfte', ['Eine Speisekarte', 'Ein Rezept vom Arzt', 'Eine Landkarte mit Läden'], 'Essen war knapp und wurde zugeteilt.'],
    ['Warum trugen Ärzte in der Pestzeit manchmal Masken mit Schnabel?', 'Im Schnabel lagen Kräuter, die gegen schlechte Luft helfen sollten', ['Um Kinder zu erschrecken', 'Als Zeichen des Königs', 'Damit man sie besser hörte'], 'Man glaubte damals an krank machende Dünste. Die Masken sind vor allem aus dem 17. Jahrhundert bekannt.'],
    ['Wie erfuhr man in einer Stadt um 1500 meistens Neuigkeiten?', 'Von Ausrufern, Reisenden und Flugblättern', ['Aus der Tageszeitung', 'Aus dem Radio', 'Per Brieftaube an jeden Haushalt'], 'Die erste gedruckte Zeitung erschien 1605 in Straßburg.'],
  ],
  frauen: [
    ['Welche Forscherin bekam als Erste zwei Nobelpreise?', 'Marie Curie', ['Lise Meitner', 'Ada Lovelace', 'Rosalind Franklin'], '1903 für Physik und 1911 für Chemie.'],
    ['Welche Äbtissin schrieb im 12. Jahrhundert über Heilkunde und Musik?', 'Hildegard von Bingen', ['Katharina von Bora', 'Jeanne d’Arc', 'Maria Theresia'], 'Sie beriet auch Kaiser und Päpste.'],
    ['Welche Königin Ägyptens verbündete sich mit Caesar und Marcus Antonius?', 'Kleopatra', ['Nofretete', 'Hatschepsut', 'Isis'], 'Mit ihr endete 30 v. Chr. das Reich der Ptolemäer.'],
    ['Welche Bäuerin führte im Hundertjährigen Krieg französische Truppen an?', 'Jeanne d’Arc', ['Marie-Antoinette', 'Eleonore von Aquitanien', 'Olympe de Gouges'], 'Sie wurde 1431 mit etwa 19 Jahren verbrannt.'],
    ['Wer schrieb 1843 das erste veröffentlichte Computerprogramm?', 'Ada Lovelace', ['Grace Hopper', 'Marie Curie', 'Clara Zetkin'], 'Es war für eine Maschine von Charles Babbage gedacht, die nie fertig wurde.'],
    ['Wer weigerte sich 1955 in Montgomery, ihren Platz im Bus aufzugeben?', 'Rosa Parks', ['Coretta King', 'Angela Davis', 'Harriet Tubman'], 'Daraus entstand ein Busboykott, der über ein Jahr dauerte.'],
    ['Welche Herrscherin regierte ab 1740 die habsburgischen Länder?', 'Maria Theresia', ['Katharina die Große', 'Königin Luise', 'Elisabeth I.'], 'Sie führte in Österreich die Schulpflicht ein.'],
    ['Wofür kämpften die Suffragetten in England um 1900?', 'Für das Frauenwahlrecht', ['Für die Rente', 'Gegen die Eisenbahn', 'Für einen neuen König'], 'Eine ihrer Anführerinnen war Emmeline Pankhurst.'],
    { type: 'ordnen', text: 'Ordne: Seit wann dürfen Frauen auf nationaler Ebene wählen?', items: ['Neuseeland', 'Deutschland', 'Frankreich', 'Schweiz'], info: '1893, 1918, 1944 und 1971.' },
    { type: 'paare', text: 'Wer war sie?', pairs: [['Anne Frank', 'Tagebuch im Versteck'], ['Sophie Scholl', 'Weiße Rose'], ['Bertha von Suttner', 'Friedensnobelpreis 1905'], ['Bertha Benz', 'Erste Fernfahrt mit dem Auto']], info: 'Bertha Benz fuhr 1888 von Mannheim nach Pforzheim.' },
    { type: 'wahr', text: 'In der Bundesrepublik durfte ein Ehemann bis 1977 unter Umständen gegen die Arbeit seiner Frau vorgehen.', ans: true, info: 'Sie durfte nur arbeiten, wenn es mit „Pflichten in Ehe und Familie“ vereinbar war.' },
    { type: 'schaetzen', text: 'Wann wurde mit Angela Merkel zum ersten Mal eine Frau Bundeskanzlerin?', min: 1980, max: 2020, step: 1, ans: 2005, tol: 1, info: 'Sie blieb 16 Jahre im Amt.' },
  ],
  weltreiche: [
    ['Welches Reich baute Machu Picchu?', 'Das Reich der Inka', ['Das Reich der Azteken', 'Das Reich der Maya', 'Das Reich der Perser'], 'Die Stadt liegt hoch in den Anden, im heutigen Peru.'],
    ['Wer gründete um 1206 das Mongolische Reich?', 'Dschingis Khan', ['Kublai Khan', 'Attila', 'Saladin'], 'Es wurde das größte zusammenhängende Landreich der Geschichte.'],
    ['Wodurch wurde Mansa Musa von Mali berühmt?', 'Durch seinen riesigen Reichtum an Gold', ['Durch eine Weltumsegelung', 'Durch den Bau der Pyramiden', 'Durch eine Seeschlacht'], 'Auf seiner Pilgerreise 1324 verschenkte er in Kairo so viel Gold, dass der Preis fiel.'],
    ['Welche Stadt eroberten die Osmanen 1453?', 'Konstantinopel', ['Wien', 'Jerusalem', 'Athen'], 'Das war das Ende des Byzantinischen Reichs. Heute heißt die Stadt Istanbul.'],
    ['Was verband China schon in der Antike mit dem Mittelmeer?', 'Die Seidenstraße', ['Der Suezkanal', 'Die Chinesische Mauer', 'Der Limes'], 'Neben Seide wanderten auch Papier, Gewürze, Ideen und Krankheiten.'],
    { type: 'mehrfach', text: 'Welche Erfindungen kommen aus China?', opts: ['Papier', 'Schwarzpulver', 'Kompass', 'Dampfmaschine'], ans: ['Papier', 'Schwarzpulver', 'Kompass'], info: 'Auch das Porzellan stammt aus China.' },
    { type: 'paare', text: 'Welche Hauptstadt gehört zu welchem Reich?', pairs: [['Azteken', 'Tenochtitlan'], ['Inka', 'Cusco'], ['Byzanz', 'Konstantinopel'], ['Perser', 'Persepolis']], info: 'Auf den Trümmern von Tenochtitlan steht heute Mexiko-Stadt.' },
    { type: 'wahr', text: 'Gelehrte in Bagdad übersetzten im 9. Jahrhundert griechische Bücher ins Arabische.', ans: true, info: 'Ohne das „Haus der Weisheit“ wäre viel antikes Wissen verloren.' },
    ['Welches Wort kommt aus der arabischen Mathematik?', 'Algebra', ['Geometrie', 'Quotient', 'Vektor'], 'Von „al-dschabr“ aus einem Buch von al-Chwarizmi.'],
    ['Warum bauten chinesische Kaiser die Große Mauer?', 'Zum Schutz vor Angriffen aus dem Norden', ['Als Straße für Händler aus Europa', 'Um Hochwasser zu stoppen', 'Als Grabmal'], 'Die meisten sichtbaren Teile stammen aus der Ming-Zeit (1368 bis 1644).'],
    ['Wer schrieb um 1300 einen berühmten Bericht über seine Reise nach China?', 'Marco Polo', ['Vasco da Gama', 'Ibn Battuta', 'Kolumbus'], 'Der Venezianer lebte nach eigener Aussage viele Jahre am Hof von Kublai Khan.'],
  ],
  warum: [
    { type: 'ordnen', text: 'Bringe Ursache und Folge in die richtige Reihenfolge.', items: ['Börsenkrach 1929', 'Banken fordern Kredite zurück', 'Firmen gehen pleite', 'Massenarbeitslosigkeit', 'Extreme Parteien gewinnen Stimmen'], info: 'So wurde aus einer Finanzkrise eine Krise der Demokratie.' },
    { type: 'ordnen', text: 'Wie führte ein Attentat zum Weltkrieg?', items: ['Attentat in Sarajevo', 'Ultimatum an Serbien', 'Kriegserklärung an Serbien', 'Russland macht mobil', 'Deutschland erklärt Russland den Krieg'], info: 'Das alles geschah zwischen dem 28. Juni und dem 1. August 1914.' },
    ['Was ist der beste Grund, warum Rom nicht „an einem Tag“ unterging?', 'Krisen, Kriege, Geldnot und Angriffe wirkten über lange Zeit zusammen', ['Es gab einen einzigen großen Krieg', 'Alle Römer wanderten aus', 'Der Kaiser löste es freiwillig auf'], 'Große Ereignisse haben fast immer mehrere Ursachen.'],
    ['Eine Zeitung von 1914 nennt den Krieg „ein großes Abenteuer“. Was sagt dir das als Historiker?', 'Wie manche damals dachten, nicht wie der Krieg wirklich war', ['Dass der Krieg Spaß machte', 'Dass die Zeitung gefälscht ist', 'Gar nichts'], 'Quellen zeigen immer eine Sicht. Man fragt: Wer schreibt für wen und warum?'],
    ['Warum war die Hyperinflation 1923 für Sparer schlimm, für Schuldner aber günstig?', 'Geld verlor seinen Wert, Guthaben ebenso wie Schulden', ['Die Banken schenkten Schuldnern Gold', 'Sparen war verboten', 'Schulden wurden verdoppelt'], 'Ein Brot kostete im November 1923 über 200 Milliarden Mark.'],
    ['Welche langfristige Folge hatte der Buchdruck?', 'Mehr Menschen lernten lesen und bildeten sich eine eigene Meinung', ['Klöster wurden reicher', 'Es gab weniger Sprachen', 'Könige verloren sofort ihre Macht'], 'Technik verändert oft auch Gesellschaft und Politik.'],
    ['Was wäre eine typische Folge, wenn eine Ernte im Mittelalter ausfiel?', 'Brot wurde teuer und viele hungerten', ['Man importierte Reis aus China', 'Die Steuern wurden abgeschafft', 'Es änderte sich nichts'], 'Vorräte und Transport reichten selten aus.'],
    { type: 'sortieren', text: 'Ursache oder Folge des Ersten Weltkriegs?', groups: ['Ursache', 'Folge'], items: [['Wettrüsten', 'Ursache'], ['Vertrag von Versailles', 'Folge'], ['Bündnissysteme', 'Ursache'], ['Ende der Monarchie in Deutschland', 'Folge'], ['Nationalismus', 'Ursache'], ['Neue Staaten wie Polen', 'Folge']], info: 'Der Nationalismus blieb auch nach dem Krieg ein Problem.' },
    ['Warum gelang 1989 in der DDR eine friedliche Revolution?', 'Massendemonstrationen, Reformen in Moskau und der Verzicht auf Gewalt kamen zusammen', ['Die NATO marschierte ein', 'Die Stasi führte den Protest an', 'Es gab freie Wahlen seit 1949'], '„Wir sind das Volk“ riefen die Menschen in Leipzig.'],
    { type: 'wahr', text: 'Dass zwei Ereignisse nacheinander passieren, beweist, dass das erste das zweite verursacht hat.', ans: false, info: 'Historiker müssen den Zusammenhang erst belegen.' },
  ],
};

// Wer war das? Hinweise von schwer nach leicht
const G8_WHO = [
  ['Kleopatra', ['Ich sprach neben Griechisch auch Ägyptisch, anders als meine Vorfahren.', 'Mein Reich lebte vom Getreide am großen Fluss.', 'Zwei mächtige Römer waren meine Partner.', 'Ich war die letzte Pharaonin Ägyptens.'], 'Sie regierte von 51 bis 30 v. Chr.', 'a'],
  ['Julius Caesar', ['Ich schrieb ein Buch über meinen Krieg in Gallien.', 'Mein Kalender galt in Europa über 1.500 Jahre lang.', 'Ich überschritt mit meinen Soldaten den Rubikon.', 'An den Iden des März 44 v. Chr. wurde ich im Senat ermordet.'], 'Von seinem Namen kommen die Wörter „Kaiser“ und „Zar“.', 'a'],
  ['Alexander der Große', ['Mein Lehrer war Aristoteles.', 'Ich gründete viele Städte und nannte sie nach mir.', 'Mein Heer zog von Griechenland bis nach Indien.', 'Ich besiegte das Perserreich und starb mit 32 Jahren.'], 'Er lebte von 356 bis 323 v. Chr.', 'a'],
  ['Augustus', ['Früher hieß ich Octavian.', 'Ein Monat trägt meinen Namen.', 'Ich beendete die Bürgerkriege in Rom.', 'Ich war der erste römische Kaiser.'], 'In seiner Zeit wurde nach der Bibel Jesus geboren.', 'a'],
  ['Karl der Große', ['Ich ließ Schulen gründen, konnte selbst aber kaum schreiben.', 'Am liebsten war ich in Aachen, wegen der warmen Quellen.', 'Ich führte lange Kriege gegen die Sachsen.', 'Weihnachten 800 krönte mich der Papst zum Kaiser.'], 'Er wird „Vater Europas“ genannt.', 'm'],
  ['Hildegard von Bingen', ['Ich schrieb Lieder, die heute noch gesungen werden.', 'Schon als Kind kam ich ins Kloster.', 'Ich gründete ein Kloster am Rhein.', 'Bekannt bin ich für mein Wissen über Heilpflanzen.'], 'Sie lebte von 1098 bis 1179.', 'm'],
  ['Jeanne d’Arc', ['Ich konnte weder lesen noch schreiben.', 'Ich trug als Frau eine Rüstung.', 'Ich half, die Stadt Orléans zu befreien.', 'Man nannte mich die Jungfrau von Orléans.'], 'Sie wurde 1431 hingerichtet und später heiliggesprochen.', 'm'],
  ['Johannes Gutenberg', ['Ich lebte in Mainz und hatte oft Geldsorgen.', 'Mein bekanntestes Werk ist eine Bibel mit 42 Zeilen je Seite.', 'Ich goss einzelne Buchstaben aus Metall.', 'Ich erfand in Europa den Druck mit beweglichen Lettern.'], 'Um 1450 begann damit ein neues Zeitalter.', 'm'],
  ['Martin Luther', ['Als „Junker Jörg“ versteckte ich mich auf einer Burg.', 'Ein Gewitter brachte mich dazu, Mönch zu werden.', 'Ich übersetzte die Bibel ins Deutsche.', 'Ich kritisierte 1517 mit 95 Thesen den Ablasshandel.'], 'Er löste die Reformation aus.', 'n'],
  ['Ludwig XIV.', ['Ich wurde mit vier Jahren König.', 'Ich tanzte gern im Ballett und trug rote Absätze.', 'Mein Adel musste in meiner Nähe wohnen.', 'Man nannte mich Sonnenkönig, und ich baute Versailles aus.'], 'Er regierte über 72 Jahre.', 'n'],
  ['Napoleon Bonaparte', ['Ich wurde auf Korsika geboren.', 'Mein Gesetzbuch beeinflusst bis heute das Recht in Europa.', 'Mein Feldzug nach Russland endete in einer Katastrophe.', 'Ich krönte mich selbst zum Kaiser und verlor bei Waterloo.'], 'Er starb 1821 auf der Insel St. Helena.', 'n'],
  ['Otto von Bismarck', ['Ein Hering und viele Türme sind nach mir benannt.', 'Ich wollte Politik mit „Eisen und Blut“ machen.', 'Ich führte Kranken- und Unfallversicherung ein.', 'Ich war der erste deutsche Reichskanzler.'], 'Wilhelm II. entließ ihn 1890.', 'n'],
  ['Marie Curie', ['Ich wurde in Warschau geboren und durfte dort nicht studieren.', 'Ein chemisches Element nannte ich nach meiner Heimat.', 'Ich forschte über Strahlung.', 'Als Erste bekam ich zwei Nobelpreise.'], 'Sie entdeckte Polonium und Radium.', 'z'],
  ['Rosa Luxemburg', ['Ich wurde in Polen geboren und promovierte in Zürich.', 'Von mir stammt: „Freiheit ist immer Freiheit der Andersdenkenden.“', 'Im Ersten Weltkrieg saß ich im Gefängnis, weil ich gegen den Krieg war.', 'Mit Karl Liebknecht gründete ich den Spartakusbund und wurde 1919 ermordet.'], 'Sie war eine wichtige Denkerin der Arbeiterbewegung.', 'z'],
  ['Mahatma Gandhi', ['Ich studierte Jura in London.', 'Ich spann meine Kleidung selbst.', 'Mein berühmter Marsch führte ans Meer, um Salz zu gewinnen.', 'Ich führte Indien gewaltfrei in die Unabhängigkeit.'], 'Er wurde 1948 ermordet.', 'z'],
  ['Sophie Scholl', ['Ich studierte Biologie und Philosophie in München.', 'Mein Bruder Hans war auch dabei.', 'Wir verteilten Flugblätter in der Universität.', 'Ich gehörte zur Weißen Rose und wurde 1943 hingerichtet.'], 'Sie wurde nur 21 Jahre alt.', 'z'],
  ['Willy Brandt', ['Im Exil in Norwegen nahm ich einen neuen Namen an.', 'Ich war Bürgermeister von Berlin, als die Mauer gebaut wurde.', 'Ich wollte „mehr Demokratie wagen“.', 'Mein Kniefall in Warschau 1970 ging um die Welt.'], 'Er bekam 1971 den Friedensnobelpreis.', 'z'],
  ['Nelson Mandela', ['Mein Vorname bei der Geburt war Rolihlahla.', 'Ich saß 27 Jahre im Gefängnis.', 'Ich kämpfte gegen die Apartheid.', '1994 wurde ich der erste schwarze Präsident Südafrikas.'], 'Er bekam 1993 den Friedensnobelpreis.', 'z'],
];

// Bilder zum Erkunden
const G8_BURG = `<svg viewBox="0 0 800 560" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g8s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc1de"/><stop offset="1" stop-color="#e9f1ea"/></linearGradient><linearGradient id="g8w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9bfae"/><stop offset="1" stop-color="#a3978a"/></linearGradient><linearGradient id="g8r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b4563f"/><stop offset="1" stop-color="#7f3527"/></linearGradient><linearGradient id="g8m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f97b5"/><stop offset="1" stop-color="#376680"/></linearGradient><pattern id="g8p" width="44" height="24" patternUnits="userSpaceOnUse"><path d="M0 .5H44M0 12.5H44M10 0V12M34 12V24" stroke="#5a4e41" stroke-opacity=".28" fill="none"/></pattern></defs>
<rect width="800" height="560" fill="url(#g8s)"/><path d="M0 330Q130 250 270 300T560 280T800 320V560H0z" fill="#9db58a"/><path d="M0 400Q200 350 420 370T800 380V560H0z" fill="#7d9b68"/>
<g data-a="bergfried"><rect x="350" y="70" width="104" height="280" fill="url(#g8w)"/><rect x="350" y="70" width="104" height="280" fill="url(#g8p)"/><path d="M340 72V48H358V58H376V48H394V58H412V48H430V58H446V48H464V72z" fill="#b5a999" stroke="#6d6154" stroke-width="1.5"/><path d="M396 120q8-10 16 0v24h-16zM396 210q8-10 16 0v24h-16z" fill="#3b332b"/><path d="M402 48V12" stroke="#4a3d30" stroke-width="3"/><path d="M403 13l40 9-40 12z" fill="#c23b32"/></g>
<g data-a="palas"><rect x="180" y="196" width="170" height="160" fill="#d8cdb9"/><rect x="180" y="196" width="170" height="160" fill="url(#g8p)"/><path d="M166 200L200 126H330L364 200z" fill="url(#g8r)"/><g fill="#40505c"><path d="M204 240q11-16 22 0v34h-22zM254 240q11-16 22 0v34h-22zM304 240q11-16 22 0v34h-22z"/></g><rect x="300" y="100" width="14" height="44" fill="#8d8172"/></g>
<g data-a="kapelle"><rect x="478" y="220" width="96" height="136" fill="#e2d8c6"/><rect x="478" y="220" width="96" height="136" fill="url(#g8p)"/><path d="M468 224L526 150L584 224z" fill="url(#g8r)"/><path d="M526 150V120M517 130H535" stroke="#4a3d30" stroke-width="4"/><path d="M514 256q12-18 24 0v50h-24z" fill="#4f7ba6"/><path d="M526 246V306M514 274H538" stroke="#e2d8c6" stroke-width="2.5"/></g>
<g data-a="wehrgang"><path d="M70 330H730V352H70z" fill="#7b5a3a"/><path d="M70 352v14M130 352v14M190 352v14M250 352v14M540 352v14M600 352v14M660 352v14M722 352v14" stroke="#5a4028" stroke-width="5"/></g>
<g data-a="mauer"><rect x="60" y="362" width="680" height="96" fill="url(#g8w)"/><rect x="60" y="362" width="680" height="96" fill="url(#g8p)"/></g>
<g data-a="zinnen"><path d="M60 364V340H84V352H108V340H132V352H156V340H180V352H204V340H228V352H252V340H276V352H300V340H324V364zM476 364V340H500V352H524V340H548V352H572V340H596V352H620V340H644V352H668V340H692V352H716V340H740V364z" fill="#beb2a1" stroke="#6d6154" stroke-width="1.5"/></g>
<g data-a="tor"><rect x="324" y="300" width="152" height="158" fill="#b8ac9a"/><rect x="324" y="300" width="152" height="158" fill="url(#g8p)"/><path d="M318 304V280H340V291H362V280H384V291H416V280H438V291H460V280H482V304z" fill="#beb2a1" stroke="#6d6154" stroke-width="1.5"/><path d="M356 458V380q44-52 88 0V458z" fill="#2f2720"/></g>
<g data-a="gitter"><path d="M356 380q44-52 88 0V424H356z" fill="#1f1914" fill-opacity=".01"/><path d="M368 368V428M384 358V428M400 354V428M416 358V428M432 368V428M356 384H444M356 402H444M356 420H444" stroke="#8a7a62" stroke-width="5"/><path d="M364 428l4 10 4-10M380 428l4 10 4-10M396 428l4 10 4-10M412 428l4 10 4-10M428 428l4 10 4-10" fill="#8a7a62"/></g>
<g data-a="graben"><path d="M0 458H800V516H0z" fill="url(#g8m)"/><path d="M30 478h60M150 496h70M560 480h80M680 500h70M250 474h40" stroke="#cfe6f0" stroke-opacity=".6" stroke-width="2.5"/></g>
<path d="M0 512H800V560H0z" fill="#6c8a57"/>
<g data-a="bruecke"><path d="M352 454H448L476 536H324z" fill="#8a6540"/><path d="M346 472H454M340 490H460M334 508H466M329 524H471" stroke="#5e4226" stroke-width="3"/><path d="M356 456L346 340M444 456L454 340" stroke="#3c3630" stroke-width="3" stroke-dasharray="7 4"/></g>
<g data-a="brunnen"><path d="M606 442h64v-26h-64z" fill="#a1968a"/><path d="M606 442h64v-26h-64z" fill="url(#g8p)"/><ellipse cx="638" cy="416" rx="32" ry="8" fill="#2f4a57"/><path d="M610 416V372M666 416V372M604 374L638 352L672 374z" stroke="#5a4028" stroke-width="4" fill="#8f4a34"/><path d="M638 374V408" stroke="#3c3630" stroke-width="2"/></g></svg>`;
const G8_PYR = `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g8k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb0dc"/><stop offset="1" stop-color="#fbe6bf"/></linearGradient><linearGradient id="g8y" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9c98a"/><stop offset="1" stop-color="#b98c4b"/></linearGradient><pattern id="g8q" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 .5H40M0 10.5H40M12 0V10M32 10V20" stroke="#7d5a26" stroke-opacity=".3" fill="none"/></pattern></defs>
<rect width="800" height="520" fill="url(#g8k)"/><circle cx="700" cy="80" r="34" fill="#fff3c4"/><path d="M0 390Q200 360 400 380T800 372V520H0z" fill="#e2bf83"/><path d="M640 384L720 296L800 384z" fill="#cfa765"/>
<g data-a="aussen"><path d="M110 440L380 66L650 440z" fill="url(#g8y)" stroke="#8b6430" stroke-width="2"/><path d="M110 440L380 66L650 440z" fill="url(#g8q)"/></g>
<g data-a="spitze"><path d="M380 66L352 105H408z" fill="#f7d668" stroke="#a87b12" stroke-width="2"/></g>
<g data-a="felsen"><path d="M0 440H800V520H0z" fill="#b28a55"/><path d="M40 470h90M210 494h120M560 476h100M690 500h80" stroke="#8c683a" stroke-width="3"/></g>
<g data-a="eingang"><path d="M182 340l34-8v24z" fill="#4a3415"/><path d="M200 342L330 440" stroke="#4a3415" stroke-width="13"/></g>
<g data-a="gang"><path d="M284 402L330 340" stroke="#5d431d" stroke-width="12"/></g>
<g data-a="galerie"><path d="M330 344L396 252" stroke="#6b4d22" stroke-width="26"/><path d="M330 344L396 252" stroke="#e8c98f" stroke-width="3" stroke-dasharray="3 9"/></g>
<g data-a="koenig"><rect x="396" y="222" width="76" height="40" fill="#53391a" stroke="#f0d49c" stroke-width="2"/><rect x="438" y="244" width="24" height="14" fill="#a56b5b"/></g>
<g data-a="entlast"><path d="M400 206h68v10h-68zM400 190h68v10h-68zM400 174h68v10h-68zM400 170l34-20 34 20z" fill="#53391a" stroke="#f0d49c" stroke-width="1.5"/></g>
<g data-a="koenigin"><path d="M330 340H390" stroke="#5d431d" stroke-width="10"/><path d="M386 348V326l18-12 18 12v22z" fill="#53391a" stroke="#f0d49c" stroke-width="2"/></g>
<g data-a="schacht"><path d="M404 224L262 232M466 224L528 272" stroke="#7a5a2a" stroke-width="6"/></g>
<g data-a="unter"><path d="M326 436L356 474" stroke="#3a2910" stroke-width="12"/><rect x="350" y="462" width="80" height="34" fill="#3a2910" stroke="#d9b777" stroke-width="2"/></g></svg>`;
const G8_SCENES = [
  { name: 'Ritterburg', svg: G8_BURG, parts: {
    bergfried: ['Bergfried', 'Der höchste und stärkste Turm. Er war Ausguck und letzte Zuflucht, gewohnt hat man dort meist nicht.'], palas: ['Palas', 'Das Wohnhaus des Burgherrn mit dem großen Saal. Oft der einzige Bau mit Kamin.'], kapelle: ['Kapelle', 'Hier betete die Burgfamilie. Der Kaplan konnte oft als Einziger gut lesen und schreiben.'],
    wehrgang: ['Wehrgang', 'Der Holzgang hinter der Mauer. Von hier aus hielten Wachen Ausschau und verteidigten die Burg.'], mauer: ['Ringmauer', 'Bis zu drei Meter dick. Innen ist sie oft mit Schutt und Mörtel gefüllt.'], zinnen: ['Zinnen', 'Hinter den hohen Teilen konnte man sich verstecken, durch die Lücken schießen.'],
    tor: ['Torhaus', 'Die schwächste Stelle einer Burg und deshalb besonders gut gesichert.'], gitter: ['Fallgitter', 'Es ließ sich bei Gefahr in Sekunden herunterlassen.'], graben: ['Burggraben', 'Er hielt Angreifer und Belagerungstürme fern. Viele Gräben waren trocken.'], bruecke: ['Zugbrücke', 'Mit Ketten wurde sie hochgezogen und verschloss dann gleichzeitig das Tor.'], brunnen: ['Brunnen', 'Ohne Wasser keine lange Verteidigung. Manche Burgbrunnen sind über 100 Meter tief.'] } },
  { name: 'Cheops-Pyramide', svg: G8_PYR, parts: {
    aussen: ['Außenmauern', 'Rund 2,3 Millionen Steinblöcke. Früher war alles mit hellem, glattem Kalkstein verkleidet.'], spitze: ['Pyramidion', 'Der Schlussstein an der Spitze. Er fehlt heute, vielleicht war er mit Gold überzogen.'], eingang: ['Eingang', 'Er liegt an der Nordseite in etwa 17 Metern Höhe.'], gang: ['Aufsteigender Gang', 'Niedrig und steil: Man muss sich bücken. Granitblöcke sollten Räuber aufhalten.'],
    galerie: ['Große Galerie', 'Ein fast 47 Meter langer, hoher Gang, gebaut ohne ein einziges Gewölbe.'], koenig: ['Königskammer', 'Hier steht der leere Sarkophag aus Granit. Gefunden wurde darin niemand.'], entlast: ['Entlastungskammern', 'Fünf Hohlräume verteilen das Gewicht, damit die Kammer darunter nicht einstürzt.'], koenigin: ['Königinnenkammer', 'Der Name täuscht: Eine Königin wurde hier wohl nie bestattet.'],
    schacht: ['Schächte', 'Schmale Schächte nach außen. Vielleicht sollten sie der Seele des Pharaos den Weg zu den Sternen zeigen.'], unter: ['Felsenkammer', 'Eine unfertige Kammer, tief in den Felsen gehauen.'], felsen: ['Felsplateau', 'Der feste Untergrund trägt etwa sechs Millionen Tonnen.'] } },
];

// Ratsherr im Mittelalter
const G8_RAT = {
  intro: 'Du bist Bürgermeister einer Stadt um 1350. Entscheide zehnmal so, dass keine der vier Leisten auf null fällt.', unit: 'Jahr', rounds: 10, win: 'Zehn Jahre sind vorbei und deine Stadt steht noch. In der Chronik wird man deinen Namen lesen.',
  meters: [['volk', 'Volk', '#3f8f5b'], ['geld', 'Stadtkasse', '#c99700'], ['kirche', 'Kirche', '#7a5cc0'], ['wehr', 'Sicherheit', '#b5473c']],
  lost: { volk: 'Die Bürger stürmen das Rathaus und jagen dich aus der Stadt.', geld: 'Die Kasse ist leer. Ein reicher Kaufmann kauft dein Amt.', kirche: 'Der Bischof belegt die Stadt mit dem Kirchenbann. Du musst gehen.', wehr: 'Ein Raubritter überfällt die ungeschützte Stadt. Deine Zeit als Bürgermeister ist vorbei.' },
  art: G8_BURG,
  cards: [
    ['Fremde am Tor', 'Ein Händler aus einer Pestgegend will Stoffe verkaufen. Sie wären günstig.', ['Hereinlassen', { geld: 10, volk: -18, wehr: -5 }, 'Drei Wochen später sind die ersten Menschen krank. Niemand weiß, dass Flöhe die Pest übertragen.'], ['40 Tage draußen warten lassen', { geld: -6, volk: 10 }, 'Das ist klug. Von „quaranta giorni“, 40 Tage, kommt das Wort Quarantäne.']],
    ['Die Zunft der Bäcker', 'Die Bäcker wollen, dass nur Zunftmitglieder Brot backen dürfen.', ['Zustimmen', { geld: 12, volk: -10 }, 'Die Zunft zahlt gut, aber Brot wird teurer. Dafür prüft sie Gewicht und Qualität.'], ['Ablehnen', { geld: -8, volk: 10 }, 'Brot bleibt günstig. Die Meister sind beleidigt und zahlen weniger in die Kasse.']],
    ['Ein Riss in der Mauer', 'Der Baumeister warnt: Die Stadtmauer bröckelt.', ['Sofort ausbessern', { geld: -16, wehr: 18 }, 'Teuer, aber sicher. Mauern waren oft der größte Posten im Haushalt einer Stadt.'], ['Nächstes Jahr', { wehr: -16, geld: 4 }, 'Das Geld bleibt in der Truhe. Der Riss wird größer.']],
    ['Der Dom', 'Der Bischof bittet um Geld für den neuen Dom. Er soll höher werden als der in der Nachbarstadt.', ['Großzügig spenden', { geld: -15, kirche: 18, volk: 4 }, 'Handwerker aus ganz Europa kommen. An manchen Domen baute man über 600 Jahre.'], ['Nur wenig geben', { kirche: -14, geld: 2 }, 'Der Bischof predigt am Sonntag über geizige Bürgermeister.']],
    ['Missernte', 'Es hat den ganzen Sommer geregnet. Korn ist knapp.', ['Kornspeicher öffnen', { volk: 18, geld: -10 }, 'Die Menschen danken dir. Kluge Städte legten Vorräte für zwei Jahre an.'], ['Korn teuer verkaufen', { geld: 16, volk: -20 }, 'Die Kasse ist voll, aber vor dem Rathaus sammeln sich wütende Leute.']],
    ['Falsche Beschuldigung', 'In der Pestzeit behaupten Leute, die jüdische Gemeinde habe Brunnen vergiftet. Es gibt keinen Beweis.', ['Die Gemeinde schützen', { volk: -8, kirche: 6, wehr: -4 }, 'Du hast richtig gehandelt. Auch Papst Clemens VI. erklärte den Vorwurf für falsch. In vielen Städten wurden Juden trotzdem ermordet.'], ['Nichts tun', { volk: -12, geld: -14, kirche: -12 }, 'Ein Mob greift an, Unschuldige sterben. Wegsehen macht dich mitschuldig.']],
    ['Der Raubritter', 'Ritter Kunibert überfällt Händler auf der Landstraße. Er verlangt Schutzgeld.', ['Zahlen', { geld: -12, wehr: -8 }, 'Er lässt euch ein Jahr in Ruhe. Dann will er mehr.'], ['Soldaten schicken', { geld: -8, wehr: 14, volk: 6 }, 'Seine Burg fällt. Viele Städte schlossen sich gegen Raubritter zusammen.']],
    ['Stadtluft', 'Ein Bauer ist vor seinem Grundherrn in die Stadt geflohen. Der Herr will ihn zurück.', ['Er darf bleiben', { volk: 8, wehr: -8 }, 'Nach Jahr und Tag ist er frei. „Stadtluft macht frei.“'], ['Zurückschicken', { volk: -10, wehr: 6 }, 'Der Grundherr ist zufrieden, die Bürger murren.']],
    ['Müll in den Gassen', 'Abfall und Nachttöpfe landen auf der Straße. Es stinkt.', ['Gassen reinigen lassen', { geld: -8, volk: 12 }, 'Sauberer und gesünder. Einige Städte stellten schon im Mittelalter Straßenreiniger an.'], ['Das war immer so', { volk: -12, geld: 2 }, 'Ratten freuen sich. Die Bürger weniger.']],
    ['Einladung der Hanse', 'Kaufleute aus Lübeck laden deine Stadt in ihren Bund ein. Der Beitrag ist hoch.', ['Beitreten', { geld: 10, wehr: 6, kirche: -4 }, 'Salz, Pelze und Hering bringen Gewinn. Der Bund schützt seine Schiffe gemeinsam.'], ['Allein bleiben', { geld: -10, volk: 4 }, 'Die Händler machen nun einen Bogen um eure Stadt.']],
    ['Feuer', 'Ein Haus brennt. Fast alle Häuser sind aus Holz.', ['Nachbarhäuser abreißen', { volk: -8, geld: -6, wehr: 14 }, 'Hart, aber die Schneise stoppt das Feuer.'], ['Nur mit Eimern löschen', { volk: 4, wehr: -16 }, 'Eine ganze Gasse brennt ab. Danach verbietet der Rat Strohdächer.']],
    ['Die Schule', 'Kaufleute wünschen sich eine Schule, in der auf Deutsch gerechnet und geschrieben wird. Bisher unterrichtet nur die Kirche.', ['Stadtschule gründen', { volk: 12, kirche: -12, geld: 4 }, 'Kaufleute brauchen Leute, die rechnen können. Die Kirche verliert Einfluss.'], ['Bei der Domschule bleiben', { kirche: 10, volk: -6 }, 'Der Bischof lobt dich. Die Kaufleute schicken ihre Söhne in andere Städte.']],
    ['Das Turnier', 'Ein Graf will in der Stadt ein Ritterturnier abhalten.', ['Erlauben', { volk: 12, geld: 8, kirche: -10 }, 'Die Wirtshäuser sind voll. Die Kirche hatte Turniere mehrmals verboten.'], ['Verbieten', { kirche: 10, volk: -10 }, 'Der Bischof ist froh, die Wirte sind es nicht.']],
  ],
};

(() => {
  if (typeof GE === 'undefined') return;
  for (const id of Object.keys(G8Q)) if (GE[id]) f8More('geschichte', id, GE[id], G8Q[id]);
  f8AddModes('geschichte', [
    [6, 'alltag', '🧺', 'Alltag früher', 'Essen, Schule, Waschen', G8Q.alltag], [7, 'weltreiche', '🧭', 'Große Reiche der Welt', 'Mongolen, Inka, Mali, China', G8Q.weltreiche],
    [9, 'frauen', '👩‍🔬', 'Frauen, die Geschichte machten', 'Kleopatra bis Merkel', G8Q.frauen], [10, 'warum', '🔗', 'Ursache und Folge', 'Warum ist das passiert?', G8Q.warum],
  ]);
  f8Tabs('geschichte', [['wer', '👤 Wer war das?', () => f8Who('ge-wer', 'Wer war das?', G8_WHO)], ['bild', '🏰 Erkunden', () => f8Scene('ge', 'Bauwerke erkunden', G8_SCENES)], ['rat', '📜 Bürgermeister', () => f8Decide('ge-rat', 'Bürgermeister um 1350', G8_RAT)]], true);
})();
