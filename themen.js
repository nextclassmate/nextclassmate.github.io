/* Themen: Zu jedem Lernzettel gehören eine Erklärung, interaktive Übungen, Aufgaben, ein Quiz und Karteikarten.
   Hier steht, welche Übungen und Fach-Quizze zu welchem Thema passen, und die Bausteine der Themenseite. Lädt nach entdecken.js. */
'use strict';

// Thema: 'Werkzeuge | Fach-Quizze'. „@Name“ ist ein Reiter der Fachseite, „fach:name“ gehört zu einem anderen Fach.
const TH_KARTE = {
  bio: {
    mikroskopieren: 'atlas | zelle zellbio', 'gehirn-und-reflexe': 'aktion reaktion | nerven neuro', gewaesser: 'raeuber kette | oeko',
    zelle: 'atlas beschriften | zelle zellbio', 'diffusion-osmose': 'osmose | zellbio', fotosynthese: 'fotolab | foto stoffw', zellatmung: ' | stoffw', enzyme: 'enzyme | enzyme', verdauung: 'verdauung | ernaehrung', 'herz-kreislauf': 'herzschlag | atmung',
    immunsystem: 'abwehr bakterien | immun mikro', nervenzelle: 'aktion reaktion | nerven neuro', 'mitose-meiose': 'zellteilung | genetik zellbio', 'mendel-vererbung': 'kreuzung | genetik',
    'gene-grundlagen': 'kreuzung | genetik', 'gregor-mendel': 'kreuzung | genetik', 'mendelsche-regeln': 'kreuzung | genetik', kreuzungsschema: 'kreuzung | genetik', 'intermediaer-kodominant': 'kreuzung | genetik', 'stammbaum-analyse': 'kreuzung | genetik', 'x-chromosomale-vererbung': 'kreuzung | genetik', humangenetik: 'kreuzung | genetik', 'gene-und-umwelt': ' | genetik',
    'dna-entdeckung': 'dna | molgen', genregulation: 'dna | molgen', epigenetik: ' | molgen', genkopplung: 'zellteilung kreuzung | genetik', 'zuechtung-klonen': ' | genetik molgen', 'dna-replikation': 'dna | molgen genetik', proteinbiosynthese: 'dna | molgen', 'mutation-gentechnik': ' | molgen', evolution: 'auslese tierbau | evolution artbildung', oekosystem: 'raeuber kette | oeko wald',
  },
  chemie: {
    'stoffe-trennen': 'trennen stofflexikon | stoffe raten', 'atombau-periodensystem': 'atombau pse elementjagd | atom pse symbole', 'chemische-bindung': 'ionen | bindung', reaktionsgleichungen: 'gleichung | reaktion', redoxreaktionen: ' | redox', 'saeuren-basen-ph': 'phwert | saeure', 'titration-puffer': 'phwert | saeure', 'galvanische-zelle': 'batterie | redox', kohlenwasserstoffe: 'ketten | organik', 'funktionelle-gruppen': ' | organik', 'alkohole-carbonsaeuren': ' | organik', aromaten: ' | organik', fette: ' | organik', farbstoffe: ' | organik', nachweisreaktionen: 'stofflexikon | stoffe',
  },
  deutsch: {
    'wortarten-und-satzglieder': '@Grammatik | wortart satzglied faelle', rechtschreibung: '@Rechtschreibung | rs gross dass g-dehn', kommasetzung: ' | komma g-komma infkomma', 'indirekte-rede-und-konjunktiv': ' | konj1 konj2 g-konj', inhaltsangabe: '@Lesen | g-aufsatz textsorte', eroerterung: '@Erörterung | arg', sachtextanalyse: ' | stil stil2 textsorte', gedichtanalyse: '@Gedichte | metrum stil', 'metrum-und-reim': '@Gedichte | metrum', stilmittel: ' | stil stil2',
    'erzaehltexte-analysieren': '@Lesen | erzaehl', literaturepochen: ' | epoche epoche2 autor', 'aufklaerung-bis-klassik': ' | epoche epoche2', romantik: ' | epoche2 autor', expressionismus: ' | epoche2 autor', faust: ' | autor', 'roman-novelle': ' | erzaehl autor', kafka: ' | autor epoche2', protokoll: ' | textsorte konj1', 'film-graphic-novel': ' | erzaehl', 'materialgestuetztes-schreiben': ' | arg textsorte', kommunikationsmodelle: ' | kommu',
  },
  englisch: {
    'simple-present-present-progressive': '@Zeitformen | prog s3 signal', 'simple-past-present-perfect': '@Zeitformen | past perf irr', 'if-saetze': ' | if', 'passive-voice': ' | passive', 'reported-speech': ' | report', 'gerund-infinitive': ' | gerund', 'relativsaetze-partizipien': ' | rel part', 'textanalyse-englisch': '@Lesen | style', 'stilmittel-englisch': ' | style', 'comment-essay': ' | link', review: ' | link', 'short-stories': ' | style',
  },
  franzoesisch: {
    'present-verben': '@Verben | konj verben', 'passe-compose': ' | zeiten unreg', 'imparfait-passe-compose': ' | g-imp zeiten', 'artikel-verneinung': '@Grammatik | g-art g-neg g-part', objektpronomen: ' | g-pron', subjonctif: ' | g-subj', 'deutsch-franzoesische-beziehungen': ' | land kultur',
  },
  spanisch: {
    'ser-estar-hay': '@Grammatik | g-seresta', 'presente-verben': '@Verben | konj verben', 'indefinido-formen': ' | zeiten unreg', 'indefinido-imperfecto': ' | zeiten', 'objektpronomen-gustar': ' | g-gustar g-pron', 'por-para': ' | g-porpara', subjuntivo: ' | g-subj', 'spanien-buergerkrieg-transicion': ' | land kultur',
  },
  latein: {
    praepositionen: ' | g-kasus', 'fragen-befehle': ' | g-konj',
    'deklinationen-kasus': '@Formen | g-kasus dekl', 'konjugationen-zeiten': '@Formen | konj formen', aci: ' | g-aci', 'participium-coniunctum': ' | g-ppp', 'ablativus-absolutus': ' | g-ablabs', 'konjunktiv-nebensaetze': ' | g-konj', 'uebersetzen-methode': '@Sätze | formen', 'caesar-de-bello-gallico': ' | voc-bellum g-republik',
  },
  geo: { 'karte-massstab-gradnetz': '@Karten @Nadel | ', bevoelkerung: '@Vergleich | ' },
  geschichte: {
    'griechenland-alltag': ' | griechen', voelkerwanderung: ' | rom', 'kloster-ritter': '@Erkunden | mittelalter', 'hanse-fugger': ' | mittelalter', 'widerstand-ns': ' | ns', 'welt-nach-1990': ' | welt', 'bundesrepublik-68': ' | teilung',
    'quellen-untersuchen': ' | quellen', 'athenische-demokratie': ' | griechen', 'roemische-republik': '@Bürgermeister | rom', 'mittelalter-gesellschaft': '@Erkunden | mittelalter', 'reformation-dreissigjaehriger-krieg': ' | reform', 'absolutismus-aufklaerung': ' | absol', 'franzoesische-revolution': ' | revol revvergl', 'revolution-1848': ' | kaiserreich', industrialisierung: ' | industrie', 'reichsgruendung-kaiserreich': ' | kaiserreich', imperialismus: ' | imperial',
    'erster-weltkrieg': ' | wk1', 'weimarer-republik': ' | weimar', 'ns-diktatur': ' | ns', 'zweiter-weltkrieg': ' | wk2', holocaust: ' | ', 'kalter-krieg': ' | kalt welt', 'deutsche-teilung-einheit': ' | teilung', 'ddr-alltag': ' | teilung',
  },
  informatik: {
    algorithmen: 'roboter | algo1', 'python-grundlagen': 'codelesen | prog', binaersystem: 'binaer pixel | daten', 'logik-und-schaltungen': 'gatter | logik', 'suchen-und-sortieren': 'sortieren suche | theorie', rekursion: 'hanoi | ', 'netzwerke-und-internet': 'paket | netz internet', verschluesselung: 'caesar passwort | krypto', 'endliche-automaten': ' | theorie',
  },
  kunst: { farbenlehre: '@Farbkreis @Farbmischer | farbe wirkung', bildanalyse: ' | analyse', kunstepochen: '@Stile | modern', 'impressionismus-expressionismus': '@Stile | kuenstler', 'kubismus-dada-surrealismus': '@Stile | modern', 'architektur-baustile': ' | architektur' },
  music: { 'notenschrift-dynamik': '@Noten | ', 'notenwerte-und-takt': '@Noten | ', 'tonleitern-und-intervalle': '@Noten @Spielen | ', 'akkorde-und-kadenz': '@Spielen | ' },
  astronomie: {
    mond: ' | physik:astro', 'keplersche-gesetze': 'physik:planeten | physik:astro', 'sterne-leben': ' | physik:astro', raumfahrt: 'physik:schub | physik:astro', teleskope: 'physik:linse | physik:astro',
  },
  mathe: {
    'funktionen-verschieben': 'plotter | quad',
    bruchrechnung: 'kuchen bruch | bruchteil brueche', prozentrechnung: 'prozentfeld dreisatz | prozent dreisatz', 'terme-und-binomische-formeln': 'termfeld binomfeld | terme binom', 'potenzen-wurzeln-logarithmen': 'wurzelfeld zehner | potenz wurzel log', 'lineare-gleichungssysteme': 'zweigeraden waage | lgs gleich', 'lineare-funktionen': 'plotter zweigeraden | linear', 'quadratische-funktionen': 'nullstellen plotter | quad', 'exponentielles-wachstum': 'wachstum falten | expo',
    sinusfunktion: 'trig | trig', 'ganzrationale-funktionen': 'plotter | kurven', 'satz-des-pythagoras': 'pyth | pyth', 'kreis-und-koerper': 'kreisflaeche koerper3d quader | zylinder koerper', trigonometrie: 'trig | trig', ableitung: 'tangente | ableit', ableitungsregeln: ' | ableit', kurvendiskussion: 'nullstellen tangente | extrem kurven', extremwertaufgaben: 'schachtel | extrem', 'e-funktion-und-ln': 'wachstum | log expo',
    integralrechnung: 'riemann | integral', vektoren: 'vektorfeld | vektor', 'geraden-im-raum': ' | vektor', ebenen: ' | vektor', 'abstaende-und-winkel': ' | vektor', wahrscheinlichkeit: 'urne tore zufall | wahrsch', binomialverteilung: 'galton | wahrsch', hypothesentests: ' | wahrsch',
  },
  physik: {
    fliegen: ' | newton mech1', 'gase-waermekraftmaschinen': 'teilchen | waerme', strahlenschutz: 'zerfall | atom', interferenz: 'wellen | optik1 schwing', halbleiter: 'stromkreis | strom1', relativitaet: ' | quanten',
    'optische-geraete': 'linse | optik1',
    'gleichfoermige-bewegung': 'rennen | bewegung', 'beschleunigte-bewegung': 'wurf | bewegung', 'newtonsche-gesetze': 'schub | newton mech1', 'dichte-druck-auftrieb': ' | mech1 stoffe', 'energie-arbeit-leistung': 'achterbahn wippe | energie', 'kreisbewegung-gravitation': 'planeten | astro', 'stromkreis-widerstand': 'stromkreis | ohm strom1', 'waerme-und-temperatur': 'mischen teilchen | waerme', 'lichtbrechung-linsen': 'brechung linse | optik1', 'schwingungen-wellen': 'wellen pendel ton | schwing akustik',
    'magnetfeld-lorentzkraft': 'magnetfeld | magnet induktion', induktion: 'induktion | induktion', radioaktivitaet: 'zerfall | atom', 'photoeffekt-quanten': 'fotoeffekt | quanten',
  },
  politik: {
    grundrechte: ' | grundrechte menschen', verfassungsorgane: '@Regieren | staat', bundestagswahl: '@Wahlrechner @Koalition | wahlen', gesetzgebung: ' | staat', 'foederalismus-kommune': ' | staat', 'parteien-verbaende': '@Koalition | demokratie', 'wehrhafte-demokratie': ' | demokratie', demokratietheorien: ' | demokratie', 'eu-institutionen': ' | eu', 'internationale-sicherheit': ' | global', 'politisches-urteil': '@Echt? | denker',
  },
  religion: { bibel: ' | bibelat', weltreligionen: '@Weltreligionen | weltrel haus', judentum: ' | judentum', islam: ' | islam', 'hinduismus-und-buddhismus': ' | asien', 'jesus-und-die-bergpredigt': ' | jesus', reformation: ' | konfession', theodizee: ' | gottesfrage', religionskritik: ' | kritik kritik2', 'ethische-urteilsbildung': '@Dilemmas @Entscheiden | ethiktheorie' },
  sport: { 'aufwaermen-und-puls': '@Puls | gesund', trainingsprinzipien: ' | koerper', ausdauertraining: ' | koerper', krafttraining: ' | koerper', 'bewegungslernen-und-biomechanik': '@Bewegungsabläufe | ' },
  wirtschaft: { 'angebot-und-nachfrage': 'politik:@Eisstand politik:@Markt | politik:wirtschaft', inflation: ' | politik:wirtschaft', 'beduerfnisse-und-gueter': ' | politik:geld', 'vertraege-und-geschaeftsfaehigkeit': ' | politik:recht', 'kosten-und-break-even': ' | politik:firma', 'zinsen-sparen-kredit': 'politik:@Sparen | politik:geld', gehaltsabrechnung: ' | politik:beruf' },
};
// Alles aus Entdecken, das zu diesem Thema gehört
function thZu(f, i) {
  const [w, q] = (TH_KARTE[f]?.[i] || ' | ').split('|').map((t) => t.trim().split(/\s+/).filter(Boolean)), alle = enListe();
  const teil = (s) => { const [a, b] = s.includes(':') ? s.split(':') : [f, s]; return [a, b]; };
  const proben = w.map((s) => { const [a, b] = teil(s); return alle.find((x) => x.t === 'werkzeug' && (b[0] === '@' ? x.f === a && x.n.startsWith(b.slice(1)) : x.id === b)); }).filter(Boolean);
  const quiz = q.map((s) => { const [a, b] = teil(s), m = (FQ_SUBJECTS[a]?.modes || []).find((y) => y.id === b); return m && alle.find((x) => x.t === 'quiz' && x.f === a && x.n === m.name); }).filter(Boolean);
  return { proben, quiz };
}

/* ---------- Ausprobieren ---------- */
function thProben(box, proben) {
  const innen = proben.filter((x) => x.id), aussen = proben.filter((x) => !x.id), platz = el('div'); let an = innen[0];
  const chips = el('div', { class: 'nc-chips', role: 'group', 'aria-label': 'Übung auswählen' });
  const zeichnen = () => { platz.replaceChildren(...(an ? [wzCard(an.id)] : [])); chips.replaceChildren(...innen.map((x) => el('button', { class: x === an ? 'active' : '', 'aria-pressed': String(x === an), onclick: () => { an = x; zeichnen(); } }, x.n))); };
  zeichnen();
  box.replaceChildren(...[innen.length > 1 && chips, platz, aussen.length > 0 && el('div', { class: 'ui-group' }, aussen.map(enZeile))].filter(Boolean));
}

/* ---------- Quiz aus den Karten des Themas ---------- */
const thBelohnt = new Set();
function thFragen(a) {
  return shuffle(a.karten.slice()).map(([q, x]) => {
    const andere = [...new Set(a.karten.map((k) => k[1]))].filter((y) => y.trim().toLowerCase() !== x.trim().toLowerCase());
    // Ähnlich lange Antworten, damit die Länge nichts verrät
    return { q, x, w: shuffle([x, ...andere.sort((m, n) => Math.abs(m.length - x.length) - Math.abs(n.length - x.length)).slice(0, 3)]) };
  }).filter((f) => f.w.length > 1);
}
function thQuiz(box, a, { mehr = [], fertig }) {
  let liste = thFragen(a), n = 0, ok = 0, falsch = [];
  const los = (l) => { liste = l; n = 0; ok = 0; falsch = []; zeichnen(); };
  const zeichnen = () => {
    const f = liste[n];
    if (!f) {
      const key = `${a.fach}/${a.id}`; track('quiz', liste.length); save();
      if (!thBelohnt.has(key) && ok >= liste.length / 2) { thBelohnt.add(key); earn(5, 'Quiz geschafft', null); }
      box.replaceChildren(...[el('div', { class: 'th-quiz' }, ergebnisRing(ok, liste.length), el('h2', {}, `${ok} von ${liste.length} richtig`),
        el('p', {}, ok === liste.length ? 'Alles gewusst. Wiederhole das Thema in ein paar Tagen noch einmal.' : falsch.length === 1 ? 'Eine Frage lohnt sich noch einmal.' : `${falsch.length} Fragen lohnen sich noch einmal.`),
        el('div', { class: 'nc-btns' }, falsch.length > 0 && el('button', { class: 'btn primary', onclick: () => { const s = new Set(falsch.map((y) => y.q)); los(thFragen(a).filter((y) => s.has(y.q))); } }, 'Fehler wiederholen'), el('button', { class: 'btn', onclick: () => los(thFragen(a)) }, 'Neue Runde')), nicoFazit(ok, liste.length)),
      fertig(), mehr.length > 0 && wHead('Mehr Quizze dazu'), mehr.length > 0 && el('div', { class: 'ui-group' }, mehr.map(enZeile))].filter(Boolean));
      return;
    }
    const weiter = el('div', { class: 'th-weiter', 'aria-live': 'polite' });
    const antworten = f.w.map((t) => el('button', { class: 'th-antwort', onclick: (e) => {
      const gut = t === f.x; if (gut) ok++; else falsch.push(f);
      antworten.forEach((b, i) => { b.disabled = true; if (f.w[i] === f.x) b.classList.add('richtig'); }); if (!gut) e.currentTarget.classList.add('falsch');
      weiter.replaceChildren(el('b', {}, gut ? 'Richtig' : 'Leider falsch, die richtige Antwort ist grün.'), el('button', { class: 'btn primary', onclick: () => { n++; zeichnen(); } }, n + 1 < liste.length ? 'Weiter' : 'Ergebnis'));
      nicoAntwort(box, gut);
      weiter.lastChild.focus({ preventScroll: true }); weiter.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } }, wInline(t)));
    box.replaceChildren(el('div', { class: 'th-quiz' }, el('p', { class: 'w-meta' }, `Frage ${n + 1} von ${liste.length}`), el('div', { class: 'ui-bar' }, el('i', { style: `width:${100 * n / liste.length}%` })),
      el('h2', {}, wInline(f.q)), el('div', { class: 'th-antworten' }, antworten), weiter, nicoDabei(!n)),
    ...(mehr.length ? [wHead('Mehr Quizze dazu'), el('div', { class: 'ui-group' }, mehr.map(enZeile))] : []));
  };
  zeichnen();
}

/* ---------- Karteikarten gleich hier umdrehen ---------- */
function thKarten(box, a) {
  let n = 0, um = false; const id = `${a.fach}/${a.id}`;
  const zeichnen = () => {
    const [q, x] = a.karten[n], geh = (d) => { n = (n + d + a.karten.length) % a.karten.length; um = false; zeichnen(); };
    box.replaceChildren(
      el('button', { class: `th-karte ${um ? 'um' : ''}`, onclick: () => { um = !um; zeichnen(); box.firstChild.focus({ preventScroll: true }); } }, el('small', {}, um ? 'Antwort' : 'Frage'), el('span', { 'aria-live': 'polite' }, wInline(um ? x : q)), el('small', {}, um ? 'Tippen für die Frage' : 'Tippen zum Umdrehen')),
      el('div', { class: 'th-blatt' }, el('button', { class: 'nc-icon', 'aria-label': 'Vorige Karte', onclick: () => geh(-1) }, uiIcon('chevron-left')), el('span', {}, `Karte ${n + 1} von ${a.karten.length}`), el('button', { class: 'nc-icon', 'aria-label': 'Nächste Karte', onclick: () => geh(1) }, uiIcon('chevron-right'))),
      el('div', { class: 'th-stapel' }, el('p', {}, 'Lerne sie mit Wiederholung: Was du kannst, kommt seltener dran, der Rest öfter.'), el('button', { class: 'btn', onclick: () => wDeck(a) }, state.decks.some((d) => d.wissen === id) ? 'Stapel lernen' : 'Als Stapel speichern')));
  };
  zeichnen();
}
