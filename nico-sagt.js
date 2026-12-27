/* NextClassmate – Nico sagt etwas: kleine Kommentare beim Lernen und bei den Noten.
   Alle Sätze stehen fest in dieser Datei, es wird nichts gesendet und keine KI gefragt. Das x neben Nico oder der Schalter
   in den Einstellungen (state.settings.nicoStill) blendet ihn aus. Bei schwachen Noten macht er Mut und nennt nie ein schwaches Fach. */
'use strict';
const NS_START = ['Los geht’s, ich bin dabei.', 'Lies in Ruhe, du hast Zeit.', 'Bereit? Ich drück dir die Daumen.'];
const NS_GUT = ['Stark!', 'Genau so.', 'Das sitzt.', 'Weiter so!', 'Sauber.', 'Richtig gut.'];
const NS_FALSCH = ['Macht nichts, dafür übst du ja.', 'Kurz merken, dann weiter.', 'Kein Problem, passiert mir auch.', 'Aus Fehlern lernt man am meisten.', 'Ruhig bleiben, das wird.'];
const NS_FAZIT = [
  [0.9, 'jubelt', ['Das sitzt! Eine Pause hast du dir verdient.', 'Wow, fast nichts mehr zu tun!']],
  [0.6, 'daumen', ['Gut gemacht. Den Rest schaffst du auch noch.', 'Das meiste kannst du schon.']],
  [0, 'hallo', ['Dranbleiben! Beim nächsten Mal geht es leichter.', 'Aller Anfang ist schwer. Noch eine Runde?']],
];
// Nach dem Lernzettel, in der Reihenfolge von W_RATE
const NS_SICHER = [['hallo', 'Gut, dass du ehrlich bist. Bald schauen wir noch mal drauf.'], ['daumen', 'Fast geschafft. Einmal wiederholen hilft.'], ['jubelt', 'Super! Dann hast du das drauf.']];
// Grenzen wie bei goodness in app.js: Note 2 ist 0,8, Note 3 ist 0,6, Note 4 ist 0,4 und 5 Punkte sind 0,33
const NS_NOTE_NEU = [
  [0.73, 'jubelt', ['Stark! Die hast du dir verdient.', 'Darauf kannst du stolz sein!']],
  [0.53, 'daumen', ['Solide! Darauf kannst du aufbauen.', 'Das ist eine gute Grundlage.']],
  [0.33, 'daumen', ['Geschafft! Beim nächsten Mal ist noch mehr drin.', 'Abgehakt. Weiter geht’s.']],
  [0, 'hallo', ['Kopf hoch! Eine Note ist nur eine Momentaufnahme.', 'Doof gelaufen, das passiert jedem. Die nächste Chance kommt.']],
];
const NS_SCHNITT = [
  [0.73, 'jubelt', ['Das kann sich sehen lassen!', 'Richtig stark, mach weiter so.']],
  [0.53, 'daumen', ['Du bist gut unterwegs.', 'Das läuft doch. Bleib dran.']],
  [0, 'hallo', ['Schritt für Schritt. Ich bin beim Üben dabei.', 'Jede neue Note ist eine neue Chance.']],
];

const nicoAn = () => !state.settings.nicoStill;
let nsZuletzt = '', nsSerie = 0;
// Zufällig, aber nie zweimal derselbe Satz hintereinander
function nsZufall(liste) { return (nsZuletzt = fq.pick(liste.filter((t) => t !== nsZuletzt))); }
// Bleibt beim Neuzeichnen gleich: Der Satz hängt nur am Tag und an der Zahl
const nsFest = (liste, n) => liste[(new Date().getDate() + n) % liste.length];
function nsStufe(stufen, wert, n) { const [, pose, texte] = stufen.find(([ab]) => wert >= ab) || stufen[stufen.length - 1]; return [pose, nsFest(texte, n)]; }

function nicoKommentar(pose, text, { weg = false } = {}) {
  if (!nicoAn()) return null;
  return el('aside', { class: 'ns', 'aria-label': 'Nico' }, nicoBild(pose), text && el('p', {}, text),
    weg && el('button', { type: 'button', class: 'nc-icon', 'aria-label': 'Nico ausblenden', title: 'Nico ausblenden', onclick: nicoWeg }, uiIcon('x')));
}
function nicoStellen(an) {
  if (an) delete state.settings.nicoStill; else state.settings.nicoStill = true;
  save();
  if (!an) $$('.ns').forEach((x) => x.remove());
  if (currentView === 'grades') renderGrades();
  if (dlgGrades.open) renderGradeDialog();
}
function nicoWeg() { nicoStellen(false); undoToast('Nico ist ausgeblendet. Zurückholen geht in den Einstellungen.', () => nicoStellen(true)); }

/* ---------- Beim Lernen ---------- */
// Steht unter einer Frage. davor: ob die letzte Antwort stimmte, wenn gleich danach die nächste Frage kommt
function nicoDabei(erste, davor) {
  if (erste) { nsSerie = 0; return nicoKommentar('hallo', nsZufall(NS_START), { weg: true }); }
  return davor == null ? nicoKommentar('denkt') : nicoKommentar(...nsAntwort(davor));
}
function nsAntwort(gut) {
  nsSerie = gut ? nsSerie + 1 : 0;
  if (!gut) return ['zeigt', nsZufall(NS_FALSCH)];
  return nsSerie >= 3 ? ['jubelt', `${nsSerie} am Stück!`] : ['daumen', nsZufall(NS_GUT)];
}
function nicoAntwort(box, gut) { const n = $('.ns', box); if (n) n.replaceWith(nicoKommentar(...nsAntwort(gut))); }
const nicoFazit = (richtig, von) => (von ? nicoKommentar(...nsStufe(NS_FAZIT, richtig / von, richtig), { weg: true }) : null);
const nicoLernzettel = (r) => (r == null ? nicoKommentar('liest', 'Fertig gelesen? Dann sag mir, wie es war.', { weg: true }) : nicoKommentar(...NS_SICHER[r], { weg: true }));

/* ---------- Bei den Noten ---------- */
// Im Fach: neu ist die Note, die gerade eingetragen wurde
function nicoFach(grades, avg, scale, neu) {
  const n = grades.length, sag = (pose, text) => nicoKommentar(pose, text, { weg: true });
  if (!n) return sag('hallo', 'Hier steht noch nichts. Trag einfach deine erste Note ein.');
  if (neu) return sag(...nsStufe(NS_NOTE_NEU, goodness(gradeNumber(neu), scale), n));
  const t = gradeTrend(grades, scale);
  if (t > 0) return sag('jubelt', 'Deine letzte Note war besser als dein Schnitt davor. Weiter so!');
  if (t < 0) return sag('hallo', 'Eine schwächere Note passiert jedem. Das holst du wieder auf.');
  return sag(...nsStufe(NS_SCHNITT, goodness(avg, scale), n));
}
// In der Übersicht: Geht es in einem Fach nach oben, erzählt Nico abwechselnd davon
function nicoNoten(faecher, avg, scale) {
  const n = faecher.reduce((s, f) => s + f.count, 0), auf = faecher.filter((f) => gradeTrend(f.grades, scale) > 0);
  if (auf.length && n % 2) return nicoKommentar('jubelt', `In ${nsFest(auf, n).name} geht es gerade nach oben!`, { weg: true });
  return nicoKommentar(...nsStufe(NS_SCHNITT, goodness(avg, scale), n), { weg: true });
}

document.getElementById('nico-toggle').addEventListener('change', (e) => nicoStellen(e.target.checked));
