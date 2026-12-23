/* Politik und Wirtschaft 8: Regieren, eigener Eisstand, Koalition bauen, Nachrichten prüfen, Sparen und viele neue Fragen */
'use strict';

const P8Q = {
  kinder: [
    { type: 'ordnen', text: 'Ordne von klein nach groß.', items: ['Klasse', 'Schule', 'Gemeinde', 'Bundesland', 'Deutschland', 'Europäische Union'], info: 'Auf jeder Ebene wird etwas anderes entschieden.' },
    { type: 'sortieren', text: 'Wer kümmert sich darum?', groups: ['Gemeinde', 'Land', 'Bund'], items: [['Spielplatz', 'Gemeinde'], ['Schulferien', 'Land'], ['Bundeswehr', 'Bund'], ['Müllabfuhr', 'Gemeinde'], ['Polizei auf der Straße (meist)', 'Land'], ['Reisepass-Regeln', 'Bund']], info: 'Ferien und Lehrpläne sind Ländersache. Darum sind sie überall anders.' },
    ['Ihr sollt entscheiden, wohin der Klassenausflug geht. Was ist am demokratischsten?', 'Alle dürfen Vorschläge machen und dann wird abgestimmt', ['Die Lautesten entscheiden', 'Die Klassensprecherin entscheidet allein', 'Man nimmt immer den ersten Vorschlag'], 'Vor der Abstimmung sollten alle zu Wort kommen.'],
    ['Was kann eine Minderheit nach einer Abstimmung erwarten?', 'Dass ihre Rechte trotzdem geschützt bleiben', ['Dass sie die Klasse verlassen muss', 'Dass neu abgestimmt wird, bis sie gewinnt', 'Dass sie nichts mehr sagen darf'], 'Demokratie heißt Mehrheit und Schutz der Minderheit.'],
    ['Was ist ein Jugendparlament?', 'Eine Gruppe von Jugendlichen, die die Stadt berät und Wünsche einbringt', ['Eine Schulklasse im Bundestag', 'Eine Partei nur für Kinder', 'Ein Fernsehquiz'], 'In vielen Städten kannst du dafür kandidieren.'],
    { type: 'mehrfach', text: 'Was wird mit Steuern bezahlt?', opts: ['Schulen', 'Straßen', 'Feuerwehr', 'Dein Taschengeld'], ans: ['Schulen', 'Straßen', 'Feuerwehr'], info: 'Auch du zahlst schon: Bei jedem Einkauf steckt Mehrwertsteuer im Preis.' },
    { type: 'wahr', text: 'Auch Kinder dürfen eine Petition an den Bundestag schreiben.', ans: true, info: 'Das Petitionsrecht in Artikel 17 des Grundgesetzes gilt für jeden Menschen.' },
    ['Die Rutsche im Park ist kaputt. Wer ist der richtige Ansprechpartner?', 'Die Stadt oder Gemeinde', ['Der Bundespräsident', 'Die Europäische Union', 'Das Gericht'], 'Viele Städte haben dafür einen Mängelmelder im Internet.'],
  ],
  demokratie: [
    { type: 'sortieren', text: 'Demokratie oder Diktatur?', groups: ['Demokratie', 'Diktatur'], items: [['Freie Wahlen', 'Demokratie'], ['Zensierte Zeitungen', 'Diktatur'], ['Unabhängige Gerichte', 'Demokratie'], ['Nur eine erlaubte Partei', 'Diktatur'], ['Opposition darf kritisieren', 'Demokratie'], ['Geheimpolizei verfolgt Gegner', 'Diktatur']], info: 'Auch in Diktaturen gibt es manchmal Wahlen, aber ohne echte Auswahl.' },
    { type: 'paare', text: 'Was bedeuten die Wahlgrundsätze?', pairs: [['Allgemein', 'Alle Bürger dürfen ab dem Wahlalter wählen'], ['Unmittelbar', 'Ohne Wahlmänner dazwischen'], ['Frei', 'Ohne Druck'], ['Gleich', 'Jede Stimme zählt gleich viel'], ['Geheim', 'Niemand sieht, was du wählst']], info: 'Sie stehen in Artikel 38 des Grundgesetzes.' },
    ['Was unterscheidet direkte und repräsentative Demokratie?', 'Bei der einen stimmt das Volk selbst ab, bei der anderen wählt es Vertreter', ['Die eine gibt es nur im Dorf', 'In der einen gibt es keine Gesetze', 'Es gibt keinen Unterschied'], 'Die Schweiz nutzt viele Volksabstimmungen, Deutschland setzt vor allem auf Abgeordnete.'],
    ['Warum ist die Opposition im Bundestag wichtig?', 'Sie kontrolliert die Regierung und zeigt andere Lösungen', ['Sie leitet die Ministerien', 'Sie wählt die Richter allein', 'Sie muss immer zustimmen'], 'Sie kann zum Beispiel einen Untersuchungsausschuss verlangen.'],
    ['Was meint „wehrhafte Demokratie“?', 'Die Demokratie darf sich gegen ihre Feinde schützen', ['Jeder muss zur Armee', 'Politiker tragen Waffen', 'Demokratien führen öfter Krieg'], 'Verfassungsfeindliche Parteien kann nur das Bundesverfassungsgericht verbieten.'],
    ['Eine Abgeordnete stimmt anders als ihre Fraktion. Darf sie das?', 'Ja, sie ist nur ihrem Gewissen verpflichtet', ['Nein, das ist strafbar', 'Nur mit Erlaubnis des Kanzlers', 'Nur an Feiertagen'], 'Das nennt man freies Mandat (Artikel 38 Grundgesetz).'],
  ],
  medien: [
    { type: 'ordnen', text: 'So prüfst du ein Bild aus dem Netz. Ordne sinnvoll.', items: ['Nicht sofort teilen', 'Schauen, wer es gepostet hat', 'Rückwärtssuche mit dem Bild', 'Mit anderen Quellen vergleichen', 'Entscheiden'], info: 'Oft sind Bilder echt, stammen aber aus einem ganz anderen Zusammenhang.' },
    { type: 'sortieren', text: 'Tatsache oder Meinung?', groups: ['Tatsache', 'Meinung'], items: [['Berlin hat über 3 Millionen Einwohner.', 'Tatsache'], ['Berlin ist die schönste Stadt.', 'Meinung'], ['Der Bundestag tagt im Reichstagsgebäude.', 'Tatsache'], ['Politiker reden zu viel.', 'Meinung'], ['Das Grundgesetz trat 1949 in Kraft.', 'Tatsache'], ['Schuluniformen wären toll.', 'Meinung']], info: 'Tatsachen kann man überprüfen, Meinungen kann man begründen.' },
    ['Was ist ein Deepfake?', 'Ein täuschend echtes, künstlich erzeugtes Bild, Video oder eine Stimme', ['Ein Foto unter Wasser', 'Ein sehr langer Artikel', 'Ein gehacktes Passwort'], 'Achte auf Hände, Schatten und Lippen, vor allem aber auf die Quelle.'],
    ['Warum zeigen soziale Netzwerke dir oft aufregende Beiträge?', 'Weil du dann länger bleibst und mehr Werbung siehst', ['Weil sie immer wahr sind', 'Weil es das Gesetz verlangt', 'Weil andere Beiträge verboten sind'], 'Der Algorithmus belohnt Aufmerksamkeit, nicht Wahrheit.'],
    ['Wer bezahlt den öffentlich-rechtlichen Rundfunk wie ARD und ZDF hauptsächlich?', 'Alle Haushalte über den Rundfunkbeitrag', ['Die Parteien', 'Nur die Zuschauer eines Films', 'Die Vereinten Nationen'], 'So soll er unabhängig von Staat und Werbekunden sein.'],
    ['Eine Überschrift lautet: „Du wirst NICHT glauben, was dann geschah!“ Was ist das?', 'Clickbait', ['Eine Reportage', 'Ein Interview', 'Ein Leserbrief'], 'Der Klick ist das Ziel, der Inhalt enttäuscht oft.'],
  ],
  staat: [
    { type: 'paare', text: 'Welche Gewalt macht was?', pairs: [['Legislative', 'beschließt Gesetze'], ['Exekutive', 'führt Gesetze aus'], ['Judikative', 'spricht Recht']], info: 'Bundestag, Bundesregierung und Gerichte sind Beispiele dafür.' },
    { type: 'sortieren', text: 'Wer gehört wozu?', groups: ['Legislative', 'Exekutive', 'Judikative'], items: [['Bundestag', 'Legislative'], ['Polizei', 'Exekutive'], ['Amtsgericht', 'Judikative'], ['Bundesregierung', 'Exekutive'], ['Landtag', 'Legislative'], ['Bundesverfassungsgericht', 'Judikative']], info: 'Die drei Gewalten kontrollieren sich gegenseitig.' },
    { type: 'ordnen', text: 'Wie entsteht ein Bundesgesetz?', items: ['Gesetzentwurf wird eingebracht', 'Drei Lesungen im Bundestag', 'Bundesrat wird beteiligt', 'Bundespräsident unterschreibt', 'Veröffentlichung im Bundesgesetzblatt'], info: 'Dazwischen arbeiten Ausschüsse an den Einzelheiten.' },
    { type: 'schaetzen', text: 'Wie viele Sitze hat der Bundestag seit der Wahl 2025?', min: 300, max: 800, step: 10, ans: 630, tol: 30, unit: 'Sitze', info: 'Eine Wahlrechtsreform hat die Zahl auf 630 festgelegt. Vorher waren es zeitweise über 730.' },
    ['Was ist ein konstruktives Misstrauensvotum?', 'Der Bundestag wählt einen neuen Kanzler und stürzt damit den alten', ['Der Kanzler entlässt den Bundestag', 'Das Volk stimmt über den Kanzler ab', 'Der Bundesrat löst sich auf'], 'So kam 1982 Helmut Kohl ins Amt. Es soll Lücken ohne Regierung verhindern.'],
    ['Wer kann ein Gesetz stoppen, das gegen das Grundgesetz verstößt?', 'Das Bundesverfassungsgericht', ['Die Polizei', 'Die Mehrheit im Stadtrat', 'Die Presse'], 'Es sitzt in Karlsruhe, weit weg von der Regierung in Berlin.'],
    ['Was macht die Bundespräsidentin oder der Bundespräsident hauptsächlich?', 'Das Land vertreten, Gesetze prüfen und unterschreiben', ['Die Richtung der Politik bestimmen', 'Die Steuern festlegen', 'Die Bundeswehr führen'], 'Die Richtlinien der Politik bestimmt der Kanzler oder die Kanzlerin.'],
  ],
  wirtschaft: [
    { type: 'paare', text: 'Was passt zusammen?', pairs: [['Angebot', 'was Verkäufer anbieten'], ['Nachfrage', 'was Käufer haben wollen'], ['Umsatz', 'alle Einnahmen'], ['Gewinn', 'Einnahmen minus Kosten']], info: 'Umsatz und Gewinn werden sehr oft verwechselt.' },
    { type: 'tippen', text: 'Ein Kiosk nimmt 800 € ein und hat 550 € Kosten. Wie hoch ist der Gewinn in Euro?', ans: '250', num: true, accept: [], unit: '€', info: '800 € minus 550 € sind 250 €.' },
    { type: 'ordnen', text: 'Ordne die Phasen eines Konjunkturzyklus, beginnend mit dem Aufschwung.', items: ['Aufschwung', 'Boom', 'Abschwung (Rezession)', 'Tief (Depression)'], info: 'Danach beginnt es wieder von vorn.' },
    { type: 'sortieren', text: 'Fixe oder variable Kosten einer Bäckerei?', groups: ['Fixe Kosten', 'Variable Kosten'], items: [['Ladenmiete', 'Fixe Kosten'], ['Mehl', 'Variable Kosten'], ['Versicherung', 'Fixe Kosten'], ['Brottüten', 'Variable Kosten']], info: 'Fixe Kosten fallen an, auch wenn man kein einziges Brot verkauft.' },
    ['Ein Frost zerstört die halbe Kaffee-Ernte. Was passiert wahrscheinlich?', 'Der Kaffeepreis steigt', ['Der Kaffeepreis sinkt', 'Alle trinken mehr Kaffee', 'Der Preis bleibt sicher gleich'], 'Weniger Angebot bei gleicher Nachfrage macht eine Ware teurer.'],
    ['Warum verbietet das Kartellamt Preisabsprachen zwischen Firmen?', 'Weil Kunden sonst ohne Wettbewerb zu viel zahlen', ['Weil Firmen nicht telefonieren dürfen', 'Weil Preise geheim sind', 'Weil der Staat die Preise festlegt'], 'Wettbewerb sorgt für bessere Preise und neue Ideen.'],
    ['Was besagt das „ökonomische Prinzip“ in der Minimal-Form?', 'Ein bestimmtes Ziel mit möglichst wenig Mitteln erreichen', ['Möglichst viel ausgeben', 'Immer das Billigste kaufen', 'Keine Ziele setzen'], 'Beim Maximalprinzip holt man aus festen Mitteln möglichst viel heraus.'],
    ['Was ist eine Aktie?', 'Ein kleiner Anteil an einem Unternehmen', ['Ein Kredit von der Oma', 'Ein Sparbuch', 'Eine Versicherung'], 'Ihr Wert kann steigen, aber auch stark fallen.'],
  ],
  eu: [
    { type: 'ordnen', text: 'Ordne die Geschichte der EU.', items: ['Montanunion', 'Römische Verträge', 'Vertrag von Maastricht', 'Euro-Bargeld kommt', 'Austritt Großbritanniens'], info: '1952 in Kraft, 1957, 1992, 2002, 2020.' },
    { type: 'paare', text: 'Welches Organ macht was?', pairs: [['Kommission', 'schlägt Gesetze vor'], ['Parlament', 'vertritt die Bürger'], ['Ministerrat', 'vertritt die Regierungen'], ['Gerichtshof', 'legt EU-Recht aus']], info: 'Gesetze brauchen meist die Zustimmung von Parlament und Ministerrat.' },
    { type: 'mehrfach', text: 'Welche Länder sind NICHT in der EU?', opts: ['Schweiz', 'Norwegen', 'Österreich', 'Großbritannien'], ans: ['Schweiz', 'Norwegen', 'Großbritannien'], info: 'Schweiz und Norwegen gehören aber zum Schengen-Raum.' },
    { type: 'wahr', text: 'Alle EU-Länder bezahlen mit dem Euro.', ans: false, info: 'Dänemark, Schweden und Polen haben zum Beispiel eigene Währungen.' },
    ['Wie viele Sterne hat die Europaflagge und warum?', 'Zwölf, als Zeichen für Vollkommenheit und Einheit', ['27, einer je Land', 'Sechs, für die Gründer', '15, für die Hauptstädte'], 'Die Zahl ändert sich nicht, wenn Länder dazukommen.'],
    ['Was hast du im Urlaub von der EU, wenn du dein Handy nutzt?', 'Keine extra Roaming-Gebühren bei normaler Nutzung', ['Kostenloses Internet weltweit', 'Ein neues Handy', 'Eine zweite Nummer'], 'Diese Regel gilt seit 2017.'],
    ['Warum ist Einstimmigkeit in der EU manchmal ein Problem?', 'Ein einzelnes Land kann eine Entscheidung blockieren', ['Niemand darf reden', 'Es wird gewürfelt', 'Kleine Länder haben keine Stimme'], 'Sie gilt zum Beispiel in der Außenpolitik.'],
  ],
  global: [
    { type: 'mehrfach', text: 'Welche Staaten sind ständige Mitglieder im UN-Sicherheitsrat?', opts: ['USA', 'China', 'Frankreich', 'Deutschland'], ans: ['USA', 'China', 'Frankreich'], info: 'Dazu kommen Russland und Großbritannien. Alle fünf haben ein Veto-Recht.' },
    { type: 'paare', text: 'Wofür steht die Organisation?', pairs: [['WHO', 'Gesundheit'], ['NATO', 'Verteidigung'], ['WTO', 'Handel'], ['UNESCO', 'Bildung und Kultur']], info: 'WHO und UNESCO gehören zu den Vereinten Nationen.' },
    ['Warum kann der UN-Sicherheitsrat oft nicht eingreifen?', 'Ein Veto eines ständigen Mitglieds verhindert den Beschluss', ['Er trifft sich nur alle zehn Jahre', 'Er hat keine Mitglieder', 'Er ist nur für Handel zuständig'], 'Über eine Reform wird seit Jahrzehnten gestritten.'],
    ['Was ist ein Zoll?', 'Eine Abgabe auf Waren, die über die Grenze kommen', ['Ein Rabatt', 'Eine Exportförderung', 'Ein Wechselkurs'], 'Zölle schützen heimische Firmen, machen Waren aber teurer.'],
    ['Warum trifft eine Pause in einer Chipfabrik in Taiwan auch deutsche Autowerke?', 'Weil Lieferketten weltweit verbunden sind', ['Weil Autos dort lackiert werden', 'Weil Taiwan zur EU gehört', 'Sie trifft sie nicht'], 'Ohne Chips steht heute fast jede Produktion still.'],
    { type: 'wahr', text: 'Entwicklungszusammenarbeit besteht nur aus Geldgeschenken.', ans: false, info: 'Es geht auch um Ausbildung, Technik, Kredite und Partnerschaften.' },
  ],
  grundrechte: [
    { type: 'paare', text: 'Welcher Artikel im Grundgesetz schützt was?', pairs: [['Artikel 1', 'Menschenwürde'], ['Artikel 3', 'Gleichheit'], ['Artikel 4', 'Glaubensfreiheit'], ['Artikel 5', 'Meinungsfreiheit'], ['Artikel 8', 'Versammlungsfreiheit']], info: 'Die Grundrechte stehen ganz vorn in den Artikeln 1 bis 19.' },
    { type: 'mehrfach', text: 'Was ist NICHT von der Meinungsfreiheit gedeckt?', opts: ['Beleidigung', 'Volksverhetzung', 'Kritik an der Regierung', 'Verleumdung'], ans: ['Beleidigung', 'Volksverhetzung', 'Verleumdung'], info: 'Kritik an der Regierung ist sogar besonders geschützt.' },
    { type: 'sortieren', text: 'Menschenrecht oder Bürgerrecht (nur für Deutsche)?', groups: ['Für alle', 'Nur für Deutsche'], items: [['Meinungsfreiheit', 'Für alle'], ['Wahl zum Bundestag', 'Nur für Deutsche'], ['Religionsfreiheit', 'Für alle'], ['Versammlungsfreiheit (Artikel 8)', 'Nur für Deutsche']], info: 'Auch andere dürfen demonstrieren. Das regeln die Versammlungsgesetze.' },
    ['Die Polizei will deine Wohnung durchsuchen. Was braucht sie normalerweise?', 'Einen Beschluss von einem Richter', ['Einen Schlüssel vom Vermieter', 'Die Erlaubnis der Nachbarn', 'Gar nichts'], 'Nur bei Gefahr im Verzug geht es ohne. Artikel 13 schützt die Wohnung.'],
    ['Zwei Grundrechte stoßen zusammen, etwa Pressefreiheit und Privatsphäre. Was tun Gerichte?', 'Sie wägen ab, was im Einzelfall schwerer wiegt', ['Die Presse gewinnt immer', 'Sie werfen eine Münze', 'Sie streichen ein Recht'], 'Absolut geschützt ist nur die Menschenwürde.'],
  ],
  wahlen: [
    { type: 'ordnen', text: 'Was passiert am Wahltag?', items: ['Wahlbenachrichtigung zeigen', 'Stimmzettel bekommen', 'In der Kabine ankreuzen', 'Zettel in die Urne werfen', 'Stimmen werden öffentlich ausgezählt'], info: 'Bei der Auszählung darf jeder zuschauen.' },
    { type: 'tippen', text: 'Im Parlament sitzen 101 Abgeordnete. Wie viele Stimmen braucht man für die absolute Mehrheit?', ans: '51', num: true, accept: [], info: 'Mehr als die Hälfte: 101 geteilt durch 2 ist 50,5, also 51.' },
    { type: 'wahr', text: 'In einigen Bundesländern darf man schon mit 16 den Landtag wählen.', ans: true, info: 'Zum Beispiel in Brandenburg und Schleswig-Holstein. Bei der Europawahl gilt in Deutschland seit 2024 auch 16.' },
    ['Was ist die Folge, wenn viele Menschen nicht wählen gehen?', 'Die Stimmen der anderen haben mehr Gewicht', ['Die Wahl wird ungültig', 'Die Sitze bleiben leer', 'Der Bundespräsident entscheidet'], 'Eine Mindestbeteiligung gibt es bei der Bundestagswahl nicht.'],
    ['Was ist Briefwahl?', 'Man füllt den Stimmzettel zu Hause aus und schickt ihn ab', ['Man schreibt der Kanzlerin', 'Man wählt den Postchef', 'Man stimmt per E-Mail ab'], 'Man muss sie vorher beantragen, einen Grund braucht man nicht.'],
    ['Warum gibt es Koalitionsverträge?', 'Die Partner halten fest, was sie gemeinsam erreichen wollen', ['Damit es keine Wahl mehr gibt', 'Damit die Opposition bezahlt wird', 'Weil das Volk darüber abstimmt'], 'Jede Partei muss dabei Kompromisse machen.'],
  ],
  geld: [
    { type: 'tippen', text: 'Du bekommst 20 € Taschengeld und sparst jeden Monat ein Viertel. Wie viel Euro hast du nach 6 Monaten gespart?', ans: '30', num: true, accept: [], unit: '€', info: 'Ein Viertel von 20 € sind 5 €. Mal 6 Monate macht 30 €.' },
    { type: 'sortieren', text: 'Bedürfnis oder Wunsch?', groups: ['Grundbedürfnis', 'Wunsch'], items: [['Essen und Trinken', 'Grundbedürfnis'], ['Neues Handy', 'Wunsch'], ['Wohnung', 'Grundbedürfnis'], ['Markenschuhe', 'Wunsch'], ['Warme Kleidung', 'Grundbedürfnis'], ['Konzertkarte', 'Wunsch']], info: 'Erst die Bedürfnisse, dann die Wünsche: So plant man ein Budget.' },
    { type: 'mehrfach', text: 'Woran erkennst du einen Fake-Shop?', opts: ['Preise sind viel zu niedrig', 'Kein echtes Impressum', 'Nur Vorkasse möglich', 'Es gibt ein Rückgaberecht'], ans: ['Preise sind viel zu niedrig', 'Kein echtes Impressum', 'Nur Vorkasse möglich'], info: 'Die Verbraucherzentrale hat einen Fakeshop-Finder.' },
    ['Warum kostet etwas oft 9,99 € statt 10 €?', 'Der Preis wirkt deutlich kleiner', ['Es gibt keine 10-Euro-Scheine', 'Das ist gesetzlich vorgeschrieben', 'Der Cent geht an die Bank'], 'Unser Gehirn achtet stark auf die erste Ziffer.'],
    ['Was ist an „Jetzt kaufen, später zahlen“ gefährlich?', 'Man verliert leicht den Überblick und macht Schulden', ['Man bekommt die Ware nie', 'Es ist verboten', 'Man zahlt immer die Hälfte'], 'Viele kleine Beträge werden schnell ein großer.'],
    ['Ein Spiel verkauft „Gems“ statt Dinge direkt in Euro. Warum?', 'So merkt man weniger, wie viel echtes Geld man ausgibt', ['Gems sind sicherer', 'Euro sind im Internet verboten', 'Damit es billiger wird'], 'Rechne immer in Euro um, bevor du klickst.'],
    ['Du hast 14 Tage Zeit, einen Online-Kauf zurückzugeben. Wie heißt dieses Recht?', 'Widerrufsrecht', ['Hausrecht', 'Garantie', 'Urheberrecht'], 'Im Laden gibt es das nicht automatisch. Dort ist ein Umtausch oft Kulanz.'],
  ],
  beruf: [
    { type: 'ordnen', text: 'Der Weg zum Ausbildungsplatz: Ordne.', items: ['Stärken herausfinden', 'Praktikum machen', 'Bewerbung schreiben', 'Vorstellungsgespräch', 'Vertrag unterschreiben'], info: 'Die Berufsberatung der Agentur für Arbeit hilft kostenlos.' },
    { type: 'paare', text: 'Welche Versicherung hilft wann?', pairs: [['Krankenversicherung', 'beim Arztbesuch'], ['Rentenversicherung', 'im Alter'], ['Arbeitslosenversicherung', 'ohne Job'], ['Unfallversicherung', 'nach einem Arbeitsunfall'], ['Pflegeversicherung', 'wenn man Hilfe im Alltag braucht']], info: 'Das sind die fünf Säulen der Sozialversicherung.' },
    ['Was ist der Unterschied zwischen brutto und netto?', 'Brutto ist vor Abzügen, netto kommt auf dem Konto an', ['Netto ist immer mehr', 'Brutto gilt nur für Chefs', 'Beides ist dasselbe'], 'Eselsbrücke: Netto ist, was nett übrig bleibt.'],
    ['Was darf eine Gewerkschaft, wenn die Verhandlungen scheitern?', 'Zum Streik aufrufen', ['Die Firma verkaufen', 'Gesetze beschließen', 'Den Chef entlassen'], 'Das Streikrecht folgt aus Artikel 9 des Grundgesetzes.'],
    ['Was ist ein Betriebsrat?', 'Eine gewählte Vertretung der Beschäftigten', ['Die Chefetage', 'Eine Unternehmensberatung', 'Ein Raum für Pausen'], 'Auch Auszubildende haben mit der JAV eine eigene Vertretung.'],
    { type: 'wahr', text: 'Eine Fünfzehnjährige darf im Ferienjob nachts in einer Bar arbeiten.', ans: false, info: 'Das Jugendarbeitsschutzgesetz verbietet Nachtarbeit und gefährliche Arbeit.' },
  ],
  umwelt: [
    { type: 'sortieren', text: 'Erneuerbar oder fossil?', groups: ['Erneuerbar', 'Fossil'], items: [['Windkraft', 'Erneuerbar'], ['Braunkohle', 'Fossil'], ['Solarenergie', 'Erneuerbar'], ['Erdgas', 'Fossil'], ['Wasserkraft', 'Erneuerbar'], ['Erdöl', 'Fossil']], info: 'Fossile Energie entstand über Millionen Jahre aus Lebewesen.' },
    { type: 'ordnen', text: 'Was ist am besten für die Umwelt? Beginne mit dem Besten.', items: ['Vermeiden', 'Wiederverwenden', 'Recyceln', 'Verbrennen', 'Auf die Deponie bringen'], info: 'Diese Reihenfolge heißt Abfallhierarchie und steht sogar im Gesetz.' },
    ['Wie funktioniert der Handel mit CO₂-Zertifikaten?', 'Wer CO₂ ausstößt, braucht dafür Rechte, und die werden knapper', ['CO₂ wird in Flaschen verkauft', 'Bäume bekommen Geld', 'Fabriken tauschen Schornsteine'], 'So lohnt es sich, weniger auszustoßen.'],
    ['Warum ist Klimaschutz ein weltweites Problem?', 'CO₂ verteilt sich in der ganzen Atmosphäre', ['Nur die UNO darf messen', 'Es betrifft nur die Meere', 'Jedes Land hat seine eigene Luft'], 'Kein Land kann es allein lösen, jedes kann seinen Teil beitragen.'],
    { type: 'wahr', text: 'Ein kleiner Erdrutsch im Klima wie das Tauen des Permafrosts kann die Erwärmung selbst verstärken.', ans: true, info: 'Dabei wird Methan frei. Das nennt man Rückkopplung.' },
  ],
  menschen: [
    { type: 'ordnen', text: 'Ordne vom ältesten zum jüngsten Dokument.', items: ['Magna Carta', 'Erklärung der Menschen- und Bürgerrechte', 'Allgemeine Erklärung der Menschenrechte', 'UN-Kinderrechtskonvention'], info: '1215, 1789, 1948, 1989.' },
    ['Was macht der Internationale Strafgerichtshof in Den Haag?', 'Er urteilt über Personen, etwa wegen Kriegsverbrechen', ['Er regelt Fußballspiele', 'Er entscheidet über Zölle', 'Er wählt die UN-Spitze'], 'Nicht alle Staaten erkennen ihn an.'],
    ['Was bedeutet Asyl?', 'Schutz für Menschen, die in ihrer Heimat politisch verfolgt werden', ['Ein Urlaub im Ausland', 'Ein Arbeitsvertrag', 'Ein Reisepass für alle'], 'Das Recht darauf steht in Artikel 16a des Grundgesetzes.'],
    { type: 'wahr', text: 'Die meisten Geflüchteten weltweit leben in reichen Ländern.', ans: false, info: 'Die meisten bleiben im eigenen Land oder in Nachbarländern, die oft selbst arm sind.' },
  ],
  // neue Themen
  recht: [
    ['Ab welchem Alter ist man in Deutschland strafmündig?', '14', ['12', '16', '18'], 'Von 14 bis 17 gilt das Jugendstrafrecht. Bis 20 kann es noch gelten.'],
    ['Worauf zielt das Jugendstrafrecht vor allem?', 'Auf Erziehung', ['Auf Vergeltung', 'Auf hohe Geldstrafen', 'Auf Abschreckung anderer'], 'Darum gibt es zum Beispiel Sozialstunden.'],
    ['Was bedeutet die Unschuldsvermutung?', 'Man gilt als unschuldig, bis die Schuld bewiesen ist', ['Kinder sind immer unschuldig', 'Man muss seine Unschuld beweisen', 'Der Richter rät'], 'Im Zweifel für den Angeklagten: „in dubio pro reo“.'],
    { type: 'sortieren', text: 'Zivilrecht oder Strafrecht?', groups: ['Zivilrecht', 'Strafrecht'], items: [['Streit um die Miete', 'Zivilrecht'], ['Raub', 'Strafrecht'], ['Kaputtes Handy nach dem Kauf', 'Zivilrecht'], ['Körperverletzung', 'Strafrecht'], ['Nachbar baut Zaun zu hoch', 'Zivilrecht'], ['Betrug', 'Strafrecht']], info: 'Im Strafrecht klagt der Staat an, im Zivilrecht streiten Bürger miteinander.' },
    { type: 'paare', text: 'Wer hat welche Rolle vor Gericht?', pairs: [['Staatsanwältin', 'klagt an'], ['Verteidiger', 'hilft dem Angeklagten'], ['Richterin', 'spricht das Urteil'], ['Zeuge', 'erzählt, was er gesehen hat']], info: 'Schöffen sind Bürger, die ohne Jurastudium mitentscheiden.' },
    { type: 'ordnen', text: 'Ordne den Ablauf eines Strafverfahrens.', items: ['Anzeige', 'Ermittlungen', 'Anklage', 'Hauptverhandlung', 'Urteil'], info: 'Gegen viele Urteile kann man Berufung oder Revision einlegen.' },
    ['Was darf eine Zwölfjährige ohne Zustimmung der Eltern kaufen?', 'Etwas Kleines vom eigenen Taschengeld', ['Ein Mofa auf Raten', 'Einen Handyvertrag', 'Alles, was sie bezahlen kann'], 'Zwischen 7 und 17 ist man beschränkt geschäftsfähig (Paragraf 110 BGB).'],
    ['Du findest ein Lied im Netz und nutzt es für dein Video. Woran musst du denken?', 'An das Urheberrecht', ['An das Wahlrecht', 'An das Mietrecht', 'An gar nichts'], 'Es gibt aber freie Musik mit passenden Lizenzen.'],
    { type: 'wahr', text: 'Selbstjustiz ist in Deutschland erlaubt, wenn die Polizei zu langsam ist.', ans: false, info: 'Das Gewaltmonopol liegt beim Staat. Notwehr in einem Angriff ist aber erlaubt.' },
    ['Wer sorgt dafür, dass alle Gerichte unabhängig bleiben?', 'Richter dürfen von niemandem Anweisungen bekommen', ['Der Kanzler prüft jedes Urteil', 'Die Polizei wählt die Richter', 'Urteile werden abgestimmt'], 'So steht es in Artikel 97 des Grundgesetzes.'],
  ],
  firma: [
    ['Was gehört in einen Businessplan?', 'Idee, Kunden, Kosten und erwartete Einnahmen', ['Nur das Logo', 'Die Noten der Gründer', 'Eine Liste der Feiertage'], 'Banken wollen ihn sehen, bevor sie Geld leihen.'],
    ['Was ist die Gewinnschwelle (Break-even)?', 'Der Punkt, an dem die Einnahmen genau die Kosten decken', ['Der höchste Gewinn', 'Der Tag der Gründung', 'Die Steuergrenze'], 'Ab dort macht jedes weitere verkaufte Stück Gewinn.'],
    { type: 'tippen', text: 'Fixkosten 120 €, pro verkauftem Becher bleiben 2 € übrig. Ab wie vielen Bechern sind die Kosten gedeckt?', ans: '60', num: true, accept: [], unit: 'Becher', info: '120 € geteilt durch 2 € sind 60 Becher.' },
    ['Wofür haftet man bei einer GmbH normalerweise?', 'Nur mit dem Vermögen der Firma', ['Mit dem Privathaus', 'Gar nicht, auch die Firma nicht', 'Mit dem Geld der Kunden'], 'GmbH heißt Gesellschaft mit beschränkter Haftung.'],
    ['Was ist Marketing?', 'Alles, was hilft, ein Produkt passend anzubieten und bekannt zu machen', ['Nur Fernsehwerbung', 'Das Einräumen der Regale', 'Die Buchhaltung'], 'Man spricht von den vier P: Produkt, Preis, Ort (Place) und Werbung (Promotion).'],
    { type: 'sortieren', text: 'In welchem Wirtschaftssektor arbeiten sie?', groups: ['Rohstoffe (1.)', 'Industrie (2.)', 'Dienstleistung (3.)'], items: [['Landwirtin', 'Rohstoffe (1.)'], ['Autobauer', 'Industrie (2.)'], ['Friseurin', 'Dienstleistung (3.)'], ['Fischer', 'Rohstoffe (1.)'], ['Tischlerin', 'Industrie (2.)'], ['Lehrer', 'Dienstleistung (3.)']], info: 'In Deutschland arbeiten rund drei von vier Menschen in Dienstleistungen.' },
    { type: 'mehrfach', text: 'Welche Produktionsfaktoren kennt die Volkswirtschaft klassisch?', opts: ['Arbeit', 'Boden', 'Kapital', 'Glück'], ans: ['Arbeit', 'Boden', 'Kapital'], info: 'Heute nennt man oft auch Wissen als vierten Faktor.' },
    ['Eine Firma senkt den Preis stark und verkauft kaum mehr als vorher. Wie nennt man diese Nachfrage?', 'Unelastisch', ['Elastisch', 'Monopolistisch', 'Inflationär'], 'Typisch bei Dingen, die man sowieso braucht, etwa Salz.'],
    { type: 'wahr', text: 'Viel Umsatz bedeutet automatisch viel Gewinn.', ans: false, info: 'Sind die Kosten höher als der Umsatz, macht die Firma Verlust.' },
    ['Was ist Outsourcing?', 'Eine Firma lässt Arbeit von anderen Firmen erledigen', ['Arbeiten im Freien', 'Der Verkauf im Ausland', 'Eine Betriebsfeier'], 'Das spart oft Geld, macht aber abhängig.'],
  ],
  denker: [
    ['Eine Studie zeigt: Wo viele Störche leben, werden mehr Kinder geboren. Was folgt daraus?', 'Nichts über die Ursache, beides ist auf dem Land häufiger', ['Störche bringen Kinder', 'Kinder locken Störche an', 'Die Studie ist strafbar'], 'Ein Zusammenhang (Korrelation) ist noch keine Ursache.'],
    ['Eine Umfrage fragt nur Leute vor einem Fitnessstudio, ob Sport wichtig ist. Was ist das Problem?', 'Die Befragten stehen nicht für alle Menschen', ['Es sind zu viele Fragen', 'Sport ist kein Thema', 'Umfragen sind immer falsch'], 'Eine gute Stichprobe ist repräsentativ.'],
    ['Ein Diagramm beginnt auf der Achse bei 95 statt bei 0. Was bewirkt das?', 'Kleine Unterschiede sehen riesig aus', ['Das Diagramm wird genauer', 'Es wird schwarz-weiß', 'Nichts'], 'Schau immer zuerst auf die Achsen.'],
    ['„Die Arbeitslosigkeit stieg von 2 auf 3 Prozent.“ Welche Aussage stimmt?', 'Um einen Prozentpunkt, das sind 50 Prozent mehr', ['Um ein Prozent, genau wie es klingt', 'Um 3 Prozent', 'Sie hat sich verdoppelt'], 'Prozent und Prozentpunkte zu verwechseln ist ein beliebter Trick.'],
    ['„Wer gegen das Schwimmbad ist, hasst Kinder.“ Was ist an diesem Argument falsch?', 'Es greift Menschen an, statt Gründe zu nennen', ['Schwimmbäder sind teuer', 'Kinder können schwimmen', 'Nichts, es ist logisch'], 'Vielleicht geht es den Gegnern nur um die Kosten.'],
    ['Alle Fischer sparen eine Zeit lang Fische, nur einer fängt weiter, so viel er kann. Wie heißt dieses Problem?', 'Trittbrettfahrer-Problem', ['Inflation', 'Föderalismus', 'Monopol'], 'Darum braucht man bei gemeinsamen Gütern oft Regeln für alle.'],
    ['Bei gleichem Gehalt steigen alle Preise um 10 Prozent. Was gilt?', 'Du kannst dir weniger kaufen, der Reallohn sinkt', ['Du bist genauso reich', 'Du bist reicher', 'Das Gehalt steigt automatisch mit'], 'Wichtig ist nicht die Zahl auf dem Konto, sondern was man dafür bekommt.'],
    { type: 'tippen', text: 'Das Durchschnittseinkommen von 4 Leuten ist 2.000 €. Eine fünfte Person verdient 12.000 €. Wie hoch ist der neue Durchschnitt in Euro?', ans: '4000', num: true, accept: ['4.000'], unit: '€', info: '4 mal 2.000 plus 12.000 sind 20.000. Geteilt durch 5 ergibt 4.000. Der Median bleibt bei 2.000, wenn alle vier gleich viel verdienen.' },
    ['Warum sagt der Median oft mehr über das Einkommen aus als der Durchschnitt?', 'Einzelne sehr hohe Einkommen verzerren ihn nicht', ['Er ist immer höher', 'Er zählt nur Reiche', 'Er ist leichter zu tippen'], 'Der Median ist der Wert genau in der Mitte.'],
  ],
};

const P8_REG = {
  intro: 'Du regierst ein erfundenes Land. Zehn Entscheidungen, vier Leisten. Fällt eine auf null, ist deine Regierung am Ende.', unit: 'Entscheidung', rounds: 10, win: 'Du hast deine Amtszeit geschafft. Es war nicht immer leicht, es allen recht zu machen, und genau das ist Politik.',
  meters: [['volk', 'Zustimmung', '#3f7fe0'], ['geld', 'Haushalt', '#c99700'], ['umwelt', 'Umwelt', '#3f8f5b'], ['wirt', 'Wirtschaft', '#b5673c']],
  lost: { volk: 'Die Menschen wählen dich ab. Das ist ihr gutes Recht.', geld: 'Der Staat ist pleite. Neuwahlen!', umwelt: 'Flüsse sind verschmutzt und die Luft ist schlecht. Deine Regierung zerbricht.', wirt: 'Zu viele Firmen schließen. Du verlierst die Mehrheit im Parlament.' },
  art: '<svg viewBox="0 0 800 340" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="340" fill="#b9d8e6"/><path d="M0 280H800V340H0z" fill="#8fae78"/><path d="M130 140H670V280H130z" fill="#e4dccb"/><path d="M300 140L400 84L500 140z" fill="#d3c8b2" stroke="#a99b80" stroke-width="3"/><path d="M290 140H510V280H290z" fill="#efe8d9"/><g fill="#fbf8f0" stroke="#b3a589"><path d="M306 150h18v122h-18zM344 150h18v122h-18zM382 150h18v122h-18zM420 150h18v122h-18zM474 150h18v122h-18z"/></g><path d="M336 84q64-66 128 0z" fill="#9fc6d2" stroke="#6f97a5" stroke-width="3"/><path d="M400 50V20" stroke="#6b5c42" stroke-width="4"/><path d="M401 20h38v20h-38z" fill="#3f7fe0"/><g fill="#7d93a0"><path d="M150 166h22v34h-22zM190 166h22v34h-22zM230 166h22v34h-22zM150 222h22v34h-22zM190 222h22v34h-22zM230 222h22v34h-22zM548 166h22v34h-22zM588 166h22v34h-22zM628 166h22v34h-22zM548 222h22v34h-22zM588 222h22v34h-22zM628 222h22v34h-22z"/></g><path d="M280 272H520V290H280z" fill="#cfc4ae"/><g fill="#5f8a52"><circle cx="70" cy="240" r="38"/><circle cx="736" cy="236" r="42"/></g></svg>',
  cards: [
    ['Kostenloser Nahverkehr', 'Busse und Bahnen sollen für alle unter 18 kostenlos werden.', ['Einführen', { volk: 14, geld: -14, umwelt: 8 }, 'Familien freuen sich. Jetzt fehlen aber Busse, denn es wollen mehr mitfahren.'], ['Ablehnen', { volk: -8, geld: 4 }, 'Der Haushalt bleibt stabil. Schülervertretungen protestieren.']],
    ['Die neue Fabrik', 'Eine Firma verspricht 2.000 Arbeitsplätze, will aber in einem Wald bauen.', ['Genehmigen', { wirt: 16, geld: 6, umwelt: -18 }, 'Die Region boomt. Der Wald war die Heimat seltener Vögel.'], ['Nur auf altem Industriegelände', { wirt: 4, umwelt: 6, geld: -6 }, 'Der Umbau kostet Geld, die Firma kommt trotzdem, mit 1.200 Stellen.']],
    ['Mindestlohn', 'Gewerkschaften fordern einen höheren Mindestlohn, Betriebe warnen.', ['Erhöhen', { volk: 12, wirt: -8 }, 'Viele haben mehr Geld zum Ausgeben. Einige kleine Betriebe erhöhen die Preise.'], ['So lassen', { volk: -10, wirt: 6 }, 'Betriebe atmen auf. Vor dem Parlament gibt es eine Demonstration.']],
    ['Schulen', 'In vielen Schulen regnet es durchs Dach.', ['Großes Bauprogramm', { volk: 12, geld: -18, wirt: 8 }, 'Handwerker haben gut zu tun. In zwei Jahren sind alle Dächer dicht.'], ['Nur das Nötigste', { volk: -8, geld: -4 }, 'Die Eimer stehen weiter im Flur.']],
    ['Zuckersteuer', 'Ärztinnen und Ärzte empfehlen eine Steuer auf sehr süße Getränke.', ['Einführen', { geld: 10, volk: -8 }, 'Hersteller nehmen Zucker heraus. Genau das ist in Großbritannien auch passiert.'], ['Nur informieren', { volk: 2, geld: -6 }, 'Es gibt schöne Plakate. Am Zucker ändert sich wenig.']],
    ['Hochwasser', 'Nach Starkregen stehen Dörfer unter Wasser.', ['Hilfe und Deichbau', { geld: -16, volk: 14, umwelt: 6 }, 'Du bist noch am selben Tag vor Ort. Der Fluss bekommt mehr Platz.'], ['Versicherungen sollen zahlen', { volk: -18, geld: 2 }, 'Viele waren gar nicht versichert. Das kostet dich Vertrauen.']],
    ['Kritik in der Zeitung', 'Eine Zeitung deckt auf, dass dein Minister Geschenke annahm.', ['Den Minister entlassen', { volk: 10, wirt: -4 }, 'Unangenehm, aber richtig. Die Presse hat ihre Aufgabe als Kontrolle erfüllt.'], ['Die Zeitung unter Druck setzen', { volk: -22 }, 'Das ist ein Angriff auf die Pressefreiheit. Das Verfassungsgericht stoppt dich.']],
    ['CO₂-Preis', 'Benzin und Heizöl sollen teurer werden, um das Klima zu schützen.', ['Einführen und Geld zurückgeben', { umwelt: 16, volk: -4, geld: -4 }, 'Alle bekommen denselben Betrag zurück. Wer wenig verbraucht, macht Plus.'], ['Verschieben', { umwelt: -14, volk: 4, wirt: 4 }, 'An der Tankstelle freut man sich. Das Klimaziel rückt in die Ferne.']],
    ['Windräder', 'Ein Ort wehrt sich gegen einen Windpark.', ['Bauen, der Ort verdient mit', { umwelt: 14, volk: 2, geld: -4 }, 'Von den Einnahmen baut der Ort ein Schwimmbad.'], ['Nicht bauen', { umwelt: -10, volk: 6 }, 'Der Ort feiert. Der Strom kommt weiter aus Kohle.']],
    ['Steuern senken', 'Die Umfragen sind schlecht. Dein Berater rät zu einer Steuersenkung.', ['Senken', { volk: 12, wirt: 8, geld: -20 }, 'Alle freuen sich, bis das Geld für Kitas fehlt.'], ['Ehrlich bleiben', { volk: -6, geld: 8 }, '„Dafür ist kein Geld da.“ Einige rechnen dir das hoch an.']],
    ['Schulden', 'Die Zinsen sind niedrig. Du könntest Kredite für neue Bahnstrecken aufnehmen.', ['Kredite aufnehmen', { geld: -10, wirt: 14, umwelt: 8 }, 'Die Strecken helfen noch deinen Enkeln. Zurückzahlen müssen sie auch.'], ['Keine neuen Schulden', { geld: 8, wirt: -8 }, 'Der Haushalt ist ausgeglichen, die Züge bleiben unpünktlich.']],
    ['Wählen mit 16', 'Jugendliche fordern, mit 16 wählen zu dürfen.', ['Dafür stimmen', { volk: 8 }, 'Politik muss sich jetzt mehr um junge Themen kümmern.'], ['Dagegen stimmen', { volk: -6, geld: 2 }, 'Die Schülervertretung lädt dich zu einer Diskussion ein. Du gehst hin.']],
    ['Einsame Dörfer', 'Auf dem Land gibt es kaum noch Ärzte und schnelles Internet.', ['Fördern', { geld: -12, volk: 10, wirt: 8 }, 'Eine junge Ärztin zieht aufs Land. Im alten Laden arbeitet jetzt eine Firma.'], ['Städte zuerst', { volk: -10, wirt: 4 }, 'Die Stadt wächst, die Mieten auch.']],
  ],
};

/* --- Eisstand: sieben Tage Wetter, Einkauf und Preis --- */
const P8_W = [['Regen', '#7f98a8', 14, 0.35], ['Bewölkt', '#9fb6c4', 19, 0.7], ['Sonnig', '#7cc0e8', 25, 1.1], ['Heiß', '#ffb75a', 32, 1.6]];
function p8Stand() {
  const card = f8Card('p8-stand'), DAYS = 7, COST = 0.6, RENT = 15;
  let s = null;
  const weather = () => P8_W[f8Pick([0, 1, 1, 2, 2, 2, 3])];
  const start = () => { s = { d: 0, geld: 60, ruf: 1, n: 40, p: 1.8, w: weather(), log: [], res: null, sum: 0 }; draw(); };
  const art = (w, q) => f8Svg(`<svg viewBox="0 0 640 230"><rect width="640" height="230" fill="${w[1]}"/>${w[0] === 'Regen' ? '<g stroke="#e4eef4" stroke-width="3" stroke-linecap="round" opacity=".7">' + Array.from({ length: 26 }, (_, i) => `<path d="M${(i * 71) % 640} ${(i * 37) % 150}l-6 16"/>`).join('') + '</g>' : w[0] === 'Bewölkt' ? '<g fill="#fff" opacity=".85"><ellipse cx="150" cy="54" rx="58" ry="20"/><ellipse cx="180" cy="42" rx="34" ry="20"/><ellipse cx="500" cy="66" rx="52" ry="17"/></g>' : `<circle cx="556" cy="52" r="${w[0] === 'Heiß' ? 36 : 28}" fill="#fff0b0"/>`}<path d="M0 184H640V230H0z" fill="#d9c49a"/><path d="M230 118H410V198H230z" fill="#f7efe2"/><path d="M230 118h30v80h-30zM290 118h30v80h-30zM350 118h30v80h-30z" fill="#e5727f"/><path d="M214 72H426L410 104H230z" fill="#e5727f"/><path d="M256 72h34l-6 32h-28zM324 72h34l4 32h-32zM392 72h34l-16 32h-18z" fill="#fff"/><path d="M236 104V118M404 104V118" stroke="#8d6338" stroke-width="6"/><path d="M308 46l12 26 12-26z" fill="#d9a05b"/><circle cx="313" cy="38" r="10" fill="#f6b6c1"/><circle cx="327" cy="38" r="10" fill="#fbe7a1"/><circle cx="320" cy="26" r="10" fill="#9fd3b6"/>${Array.from({ length: Math.min(9, Math.round(q / 9)) }, (_, i) => `<g transform="translate(${446 + i * 21} ${150 + (i % 2) * 5})"><circle r="8" fill="${['#c98f68', '#8a5a3c', '#f0c8a4'][i % 3]}"/><path d="M-9 34v-14q9-16 18 0v14z" fill="${['#3f7fe0', '#3f8f5b', '#c99700', '#7a5cc0'][i % 4]}"/></g>`).join('')}</svg>`, 'f8-pic');
  const sell = () => {
    const w = s.w, demand = Math.max(0, Math.round(70 * w[3] * s.ruf * Math.max(0, 1.75 - s.p / 2.4) * (0.88 + Math.random() * 0.24))), q = Math.min(demand, s.n), cost = s.n * COST + RENT, inc = q * s.p, g = inc - cost;
    s.geld += g; s.sum += g; const left = s.n - q, miss = demand - q;
    s.ruf = Math.max(0.6, Math.min(1.5, s.ruf + (miss > 12 ? -0.04 : 0.03) + (s.p > 3 ? -0.06 : s.p < 1.6 ? 0.03 : 0)));
    s.res = { q, inc, cost, g, left, miss }; s.log.push(g); f8Snd(g > 0 ? 'coin' : 'nope'); draw();
  };
  const eur = (x) => `${x < 0 ? '−' : ''}${Math.abs(x).toFixed(2).replace('.', ',')} €`;
  const bars = () => { const m = Math.max(20, ...s.log.map(Math.abs)); return el('div', { class: 'p8-days', 'aria-hidden': 'true' }, Array.from({ length: DAYS }, (_, i) => el('i', { class: s.log[i] == null ? '' : s.log[i] >= 0 ? 'up' : 'down', style: `height:${s.log[i] == null ? 4 : Math.max(5, 40 * Math.abs(s.log[i]) / m)}px` }))); };
  const slide = (label, key, min, max, step, show) => { const out = el('b', {}, show(s[key])), inp = el('input', { type: 'range', min, max, step, value: s[key], 'aria-label': label, oninput: (e) => { s[key] = +e.target.value; out.textContent = show(s[key]); cost(); } }); return el('label', { class: 'p8-slide' }, el('span', {}, label, out), inp); };
  let costEl; const cost = () => { if (costEl) costEl.textContent = `Einkauf ${eur(s.n * COST)} plus Standmiete ${eur(RENT)}. Du brauchst ${Math.ceil((s.n * COST + RENT) / s.p)} Verkäufe, um die Kosten zu decken.`; };
  const draw = () => {
    if (!s) return f8Put(card, f8Head('Dein Eisstand', 'Sieben Tage, 60 € Startgeld. Kauf ein, wähle deinen Preis und achte auf das Wetter.'), art(P8_W[2], 50), el('button', { class: 'btn primary', onclick: start }, 'Stand eröffnen'));
    if (s.d >= DAYS || s.geld < RENT) { const pl = Math.round(s.sum); return f8Put(card, f8Head('Dein Eisstand'), bars(), f8Done({ key: 'po-stand', label: 'Eisstand', stars: pl >= 400 ? 3 : pl >= 220 ? 2 : pl > 0 ? 1 : 0, big: pl, unit: '€ Gewinn', score: pl, again: start, lines: [s.d < DAYS ? 'Das Geld reicht nicht mehr für die Standmiete.' : 'Tipp: An heißen Tagen zahlen Leute mehr und kaufen mehr. An Regentagen klein einkaufen.'] })); }
    const w = s.w, r = s.res; costEl = el('p', { class: 'muted small' });
    f8Put(card, f8Head('Dein Eisstand', `${w[0]}, ${w[2]} Grad`, `Tag ${s.d + 1}/${DAYS}`), art(w, r ? r.q : 30), el('div', { class: 'p8-top' }, el('div', {}, el('small', {}, 'Kasse'), el('b', {}, eur(s.geld))), el('div', {}, el('small', {}, 'Beliebtheit'), el('b', {}, `${Math.round(s.ruf * 100)} %`)), bars()),
      r ? el('div', { class: 'f8-letter' }, el('h3', {}, r.g >= 0 ? `Gewinn: ${eur(r.g)}` : `Verlust: ${eur(r.g)}`), el('p', {}, `${r.q} Eis verkauft, Umsatz ${eur(r.inc)}, Kosten ${eur(r.cost)}. `, r.miss > 5 ? `${r.miss} Leute gingen leer aus, du hättest mehr verkaufen können.` : r.left > 5 ? `${r.left} Eis sind geschmolzen. Das ist verlorenes Geld.` : 'Sehr gut geplant, fast alles verkauft.'), el('button', { class: 'btn primary', onclick: () => { s.d++; s.res = null; s.w = weather(); draw(); } }, s.d + 1 >= DAYS ? 'Abrechnung' : 'Nächster Tag'))
        : [slide('Eis einkaufen (0,60 € pro Stück)', 'n', 0, Math.max(5, Math.min(160, Math.floor(Math.max(0, s.geld - RENT) / COST / 5) * 5)), 5, (v) => `${v} Stück`), slide('Verkaufspreis', 'p', 0.8, 4, 0.1, eur), costEl, el('button', { class: 'btn primary', onclick: sell }, 'Verkaufen')]);
    if (!r) { s.n = Math.min(s.n, +card.querySelector('input').max); cost(); }
  };
  draw(); return card;
}

/* --- Koalition: erfundene Parteien, Mehrheit suchen --- */
const P8_PART = [['Mitte-Partei', '#4a5a68', [2, 2, 2, 2]], ['Grünland', '#3f8f5b', [3, 1, 3, 2]], ['Soziales Bündnis', '#c8453d', [2, 3, 3, 3]], ['Freie Wirtschaft', '#d9a400', [1, 1, 1, 1]], ['Heimatliste', '#5d7fb8', [1, 2, 1, 2]], ['Zukunft Digital', '#8a5cc0', [2, 2, 1, 3]]];
const P8_THEMA = ['Klima', 'Soziales', 'Steuern', 'Bildung'];
function p8Koal() {
  const card = f8Card('p8-koal'), N = 101; let s;
  const start = (round = 1, pts = 0) => {
    const w = P8_PART.map(() => 0.5 + Math.random() * 1.6), t = w.reduce((a, b) => a + b, 0), seats = w.map((x) => Math.floor(x / t * N)); seats[w.indexOf(Math.max(...w))] += N - seats.reduce((a, b) => a + b, 0);
    s = { seats, sel: [], fb: null, round, pts }; draw();
  };
  const dist = (sel) => { let d = 0; for (const a of sel) for (const b of sel) if (a < b) d = Math.max(d, P8_PART[a][2].reduce((x, v, i) => x + Math.abs(v - P8_PART[b][2][i]), 0)); return d; };
  const all = () => { const out = []; for (let m = 1; m < 64; m++) { const c = [0, 1, 2, 3, 4, 5].filter((i) => m & (1 << i)), n = c.reduce((a, i) => a + s.seats[i], 0); if (n >= 51 && c.every((i) => n - s.seats[i] < 51)) out.push({ c, d: dist(c) }); } return out.sort((a, b) => a.d - b.d); };
  const half = () => {
    const pts = []; for (let r = 0; r < 5; r++) { const k = [14, 17, 20, 23, 27][r]; for (let i = 0; i < k; i++) pts.push([r, Math.PI - Math.PI * (i / (k - 1))]); }
    pts.sort((a, b) => b[1] - a[1] || a[0] - b[0]); const own = []; [2, 1, 5, 0, 4, 3].forEach((p) => { for (let i = 0; i < s.seats[p]; i++) own.push(p); });
    return f8Svg(`<svg viewBox="0 0 400 208" role="img" aria-label="Sitzverteilung">${pts.map(([r, a], i) => { const R = 82 + r * 26, p = own[i]; return `<circle cx="${(200 + R * Math.cos(a)).toFixed(1)}" cy="${(196 - R * Math.sin(a)).toFixed(1)}" r="8" fill="${P8_PART[p][1]}" opacity="${!s.sel.length || s.sel.includes(p) ? 1 : 0.22}"/>`; }).join('')}<text x="200" y="172" text-anchor="middle" font-size="34" font-weight="800" fill="currentColor">${s.sel.reduce((a, i) => a + s.seats[i], 0)}</text><text x="200" y="194" text-anchor="middle" font-size="13" fill="currentColor" opacity=".65">von 101, nötig 51</text></svg>`, 'p8-half');
  };
  const draw = () => {
    if (s.round > 4) return f8Put(card, f8Head('Koalition bauen'), f8Done({ key: 'po-koal', label: 'Koalition', stars: s.pts >= 11 ? 3 : s.pts >= 8 ? 2 : s.pts >= 4 ? 1 : 0, big: s.pts, unit: 'Punkte', score: s.pts, again: () => start(), lines: ['Möglich waren 12 Punkte.'] }));
    const n = s.sel.reduce((a, i) => a + s.seats[i], 0);
    f8Put(card, f8Head('Koalition bauen', 'Finde Parteien, die zusammen die Mehrheit haben und gut zueinander passen. Punkte zeigen, wie viel eine Partei dafür ausgeben oder verlangen will. Alle Parteien sind erfunden.', `Wahl ${s.round}/4 · ${s.pts} P.`), half(),
      el('div', { class: 'p8-parties' }, P8_PART.map(([name, c, v], i) => el('button', { class: s.sel.includes(i) ? 'on' : '', style: `--c:${c}`, disabled: !!s.fb, 'aria-pressed': s.sel.includes(i) ? 'true' : 'false', onclick: () => { s.sel = s.sel.includes(i) ? s.sel.filter((x) => x !== i) : [...s.sel, i]; f8Snd('tap'); draw(); } }, el('span', {}, el('b', {}, name), el('i', {}, String(s.seats[i]))), v.map((x, k) => el('small', {}, P8_THEMA[k], el('em', {}, [1, 2, 3].map((q) => el('u', { class: q <= x ? 'f' : '' })))))))),
      s.fb ? el('div', { class: 'f8-letter' }, el('h3', {}, s.fb[0]), el('p', {}, s.fb[1]), el('button', { class: 'btn primary', onclick: () => { if (s.round >= 4) { s.round = 5; draw(); } else start(s.round + 1, s.pts); } }, s.round >= 4 ? 'Ergebnis' : 'Nächste Wahl'))
        : el('button', { class: 'btn primary', disabled: n < 51, onclick: () => {
          const best = all(), d = dist(s.sel), extra = s.sel.some((i) => n - s.seats[i] >= 51), p = extra ? 1 : d <= best[0].d ? 3 : d <= best[0].d + 2 ? 2 : 1, B = best[0].c.map((i) => P8_PART[i][0]).join(' und ');
          s.pts += p; s.fb = [p === 3 ? 'Eine stabile Koalition, 3 Punkte' : p === 2 ? 'Das kann klappen, 2 Punkte' : 'Das wird schwierig, 1 Punkt', extra ? 'Eine Partei wird für die Mehrheit gar nicht gebraucht. Das macht Verhandlungen unnötig schwer.' : p === 3 ? 'Die Programme liegen so nah beieinander wie möglich.' : `Näher beieinander wären: ${B}.`]; f8Snd(p === 3 ? 'perfect' : 'point'); draw();
        } }, n < 51 ? `Noch ${51 - n} Sitze bis zur Mehrheit` : 'Koalition bilden'));
  };
  start(); return card;
}

/* --- Nachrichten-Check: erfundene Beiträge einordnen --- */
const P8_POSTS = [
  ['Tagesblatt Musterstadt', 'Stadtrat beschließt neuen Radweg', 'Der Stadtrat hat gestern mit 24 zu 15 Stimmen für den Radweg an der Hauptstraße gestimmt. Baubeginn ist im Frühjahr. Kritik kam von den Ladenbesitzern.', 'Nachricht', 'Wer, was, wann, wo, dazu Zahlen und beide Seiten. So sieht eine sachliche Nachricht aus.'],
  ['wahrheit-jetzt24.info', 'SCHOCK!!! Schulen schaffen ab Montag ALLE Ferien ab', 'Das verschweigen sie dir! Teile das, bevor es gelöscht wird!!!', 'Falschmeldung', 'Großbuchstaben, keine Quelle und der Druck, schnell zu teilen, sind klare Warnzeichen.'],
  ['lea.fit', 'Mein Geheimnis für mehr Energie', 'Ohne meinen PowerShake starte ich in keinen Tag. Mit dem Code LEA15 bekommt ihr Rabatt!', 'Werbung', 'Ein Rabattcode heißt: Hier wird verkauft. Solche Beiträge müssen gekennzeichnet sein.'],
  ['Tagesblatt, Seite 2', 'Endlich ein Radweg, das wurde auch Zeit', 'Wer morgens durch die Hauptstraße fährt, braucht Nerven. Die Entscheidung ist mutig und richtig, findet unsere Autorin.', 'Meinung', '„Findet unsere Autorin“: Das ist ein Kommentar. Er bewertet und darf das auch.'],
  ['Institut für Wetterkunde', 'März war wärmer als im langjährigen Mittel', 'Die mittlere Temperatur lag 1,4 Grad über dem Durchschnitt. Die Daten aller Messstationen sind öffentlich abrufbar.', 'Nachricht', 'Genaue Daten, und man kann sie selbst nachprüfen.'],
  ['Klassengruppe', 'Weitergeleitet: Die Polizei warnt!!', 'Ein Freund von der Cousine meiner Nachbarin sagt, morgen gibt es kein Internet in ganz Europa. Leitet das an 10 Leute weiter!', 'Falschmeldung', 'Ein Kettenbrief. Niemand nennt eine echte Quelle, und du sollst ihn verbreiten.'],
  ['Magazin „Zuhause“', 'Fünf Tricks für ein ruhiges Kinderzimmer', 'Anzeige: Die Lampen der Firma Hellmann sorgen für sanftes Licht und erholsamen Schlaf.', 'Werbung', 'Das kleine Wort „Anzeige“ verrät es. Das Layout sieht absichtlich aus wie ein Artikel.'],
  ['Schülerzeitung', 'Handyverbot? Nein danke!', 'Ich glaube, wir lernen den Umgang nur, wenn wir Handys benutzen dürfen. Ein Verbot löst das Problem nicht.', 'Meinung', '„Ich glaube“ zeigt eine persönliche Ansicht. Sie kann gut begründet sein, bleibt aber eine Meinung.'],
  ['promi-express.buzz', 'Berühmter Sänger heimlich auf dem Mars?', 'Insider wollen ihn dort gesehen haben. Ein verschwommenes Foto soll alles beweisen.', 'Falschmeldung', '„Insider“ ohne Namen, ein verschwommenes Foto und ein Fragezeichen in der Überschrift.'],
  ['Nachrichtenagentur', 'Bahnstreik endet am Freitag', 'Bahn und Gewerkschaft einigten sich am Abend auf neue Gespräche. Das bestätigten beide Seiten.', 'Nachricht', 'Zwei Quellen, die sich gegenseitig bestätigen: das ist guter Journalismus.'],
  ['Kolumne am Samstag', 'Früher war gar nicht alles besser', 'Mein Opa schwärmt von seiner Kindheit. Dass es nur ein Bad pro Woche gab, vergisst er gern.', 'Meinung', 'Eine Kolumne ist ein persönlicher, oft witziger Text mit Sicht des Autors.'],
  ['gamerking_tim', 'Dieses Headset hat mein Leben verändert', 'Danke an SoundX für das Geschenk! Link in der Bio, nur noch heute zum halben Preis.', 'Werbung', 'Geschenkt bekommen und künstlicher Zeitdruck: Das ist keine unabhängige Meinung.'],
];
function p8News() {
  const card = f8Card('p8-news'), N = 8, KINDS = ['Nachricht', 'Meinung', 'Werbung', 'Falschmeldung']; let s;
  const start = () => { s = { l: f8Mix(P8_POSTS).slice(0, N), n: 0, ok: 0, a: null }; draw(); };
  const draw = () => {
    if (s.n >= N) return f8Put(card, f8Head('Nachrichten-Check'), f8Done({ key: 'po-news', label: 'Nachrichten-Check', stars: s.ok >= 8 ? 3 : s.ok >= 6 ? 2 : s.ok >= 4 ? 1 : 0, big: `${s.ok}/${N}`, score: s.ok, again: start }));
    const [src, t, x, k, why] = s.l[s.n];
    f8Put(card, f8Head('Nachrichten-Check', 'Was ist das für ein Beitrag? Alle Beispiele sind erfunden.', `${s.n + 1}/${N}`), f8Bar(s.n / N), el('article', { class: 'p8-post' }, el('header', {}, el('i', {}, src[0].toUpperCase()), el('span', {}, src)), el('h3', {}, t), el('p', {}, x)),
      el('div', { class: 'geo-opts' }, KINDS.map((o) => el('button', { class: `geo-opt ${s.a ? (o === k ? 'ok' : o === s.a ? 'bad' : '') : ''}`, disabled: !!s.a, onclick: () => { s.a = o; const r = o === k; if (r) s.ok++; f8Snd(r ? 'point' : 'nope'); buzz?.(r ? 8 : [20, 40, 20]); draw(); } }, o))),
      s.a ? el('div', {}, el('p', { class: `geo-fb ${s.a === k ? 'ok' : 'bad'}` }, `${s.a === k ? 'Richtig. ' : `Es ist: ${k}. `}${why}`), el('button', { class: 'btn primary', onclick: () => { s.n++; s.a = null; draw(); } }, s.n + 1 >= N ? 'Ergebnis' : 'Weiter')) : null);
  };
  start(); return card;
}

/* --- Sparen: Zinseszins und Inflation zum Ausprobieren --- */
function p8Spar() {
  const card = f8Card('p8-spar'), s = { m: 25, z: 3, j: 20, i: 2 }, out = el('div', {}), eur = (x) => `${f8Num(x)} €`;
  const calc = () => { const pts = [[0, 0, 0]]; let g = 0, e = 0; for (let y = 1; y <= s.j; y++) { for (let k = 0; k < 12; k++) { g = (g + s.m) * (1 + s.z / 1200); e += s.m; } pts.push([e, g, g / (1 + s.i / 100) ** y]); } return pts; };
  const draw = () => {
    const p = calc(), [e, g, r] = p[p.length - 1], M = Math.max(g, 1), X = (i) => 10 + 620 * i / s.j, Y = (v) => 210 - 190 * v / M, line = (k) => p.map((q, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(q[k]).toFixed(1)}`).join('');
    f8Put(out, f8Svg(`<svg viewBox="0 0 640 220" role="img" aria-label="Verlauf des Sparens"><path d="${line(1)}L630 210L10 210z" fill="var(--accent)" opacity=".16"/><path d="${line(0)}L630 210L10 210z" fill="var(--accent)" opacity=".3"/><path d="${line(1)}" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/><path d="${line(2)}" fill="none" stroke="#e08a1e" stroke-width="3.5" stroke-dasharray="2 9" stroke-linecap="round"/><path d="M10 210H630" stroke="currentColor" opacity=".25"/></svg>`, 'p8-chart'),
      el('div', { class: 'p8-top' }, [['Eingezahlt', e], ['Mit Zinsen', g], ['Kaufkraft heute', r]].map(([n, v]) => el('div', {}, el('small', {}, n), el('b', {}, eur(v))))),
      el('p', { class: 'small' }, g - e > e ? 'Die Zinsen sind schon mehr als das, was du selbst eingezahlt hast. Das macht der Zinseszins.' : s.z < s.i ? 'Achtung: Die Inflation ist höher als der Zins. Du hast mehr Geld, kannst aber weniger dafür kaufen.' : `Du bekommst ${eur(g - e)} an Zinsen dazu. Stell die Jahre höher und schau, wie die Linie immer steiler wird.`));
  };
  const sl = (label, k, a, b, st, f) => { const o = el('b', {}, f(s[k])); return el('label', { class: 'p8-slide' }, el('span', {}, label, o), el('input', { type: 'range', min: a, max: b, step: st, value: s[k], 'aria-label': label, oninput: (ev) => { s[k] = +ev.target.value; o.textContent = f(s[k]); draw(); } })); };
  const pc = (v) => `${String(v).replace('.', ',')} %`;
  f8Put(card, f8Head('Sparen und Zinseszins', 'Verschiebe die Regler und sieh, was aus deinem Geld wird.'), out, sl('Jeden Monat', 'm', 5, 200, 5, (v) => `${v} €`), sl('Zinsen pro Jahr', 'z', 0, 8, 0.5, pc), sl('Inflation pro Jahr', 'i', 0, 8, 0.5, pc), sl('Dauer', 'j', 1, 50, 1, (v) => `${v} ${v === 1 ? 'Jahr' : 'Jahre'}`), el('p', { class: 'muted small' }, 'Das ist ein Rechenmodell. Echte Zinsen und Preise ändern sich.'));
  draw(); return card;
}

(() => {
  if (typeof PO_Q === 'undefined') return;
  const base = { ...PO_Q, ...(typeof F6_Q !== 'undefined' ? F6_Q.politik : {}) };
  for (const id of Object.keys(P8Q)) if (base[id]) f8More('politik', id, base[id], P8Q[id]);
  f8AddModes('politik', [
    [8, 'recht', '⚖️', 'Recht und Gericht', 'Strafmündig, Anklage, Urteil', P8Q.recht], [9, 'firma', '🏭', 'Unternehmen', 'Kosten, Gewinn, Marketing', P8Q.firma], [10, 'denker', '🧠', 'Kritisch denken', 'Statistik und Argumente', P8Q.denker],
  ]);
  f8Tabs('politik', [['reg', '🏛️ Regieren', () => f8Decide('po-reg', 'Du regierst', P8_REG)], ['stand', '🍦 Eisstand', p8Stand], ['koal', '🤝 Koalition', p8Koal], ['news', '📰 Echt?', p8News], ['spar', '🐖 Sparen', p8Spar]], true);
})();
