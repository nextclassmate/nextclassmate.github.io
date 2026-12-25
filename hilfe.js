/* NextClassmate – Hilfe: kurze Antworten mit einem Knopf, der direkt an die richtige Stelle führt. */
'use strict';
const HILFE = [
  ['Wie finde ich eine Erklärung zu einem Thema?', 'Tippe oben rechts auf die Lupe und gib das Thema ein, zum Beispiel „Dreisatz“. Oder geh auf „Lernen“ und wähle ein Fach. Auf der Themenseite findest du Erklärung, Übungen, Quiz und Karteikarten zusammen.', 'Thema suchen', () => sucheAuf()],
  ['Wie übe ich?', 'Geh auf „Lernen“ und dann oben auf „Üben“. Dort findest du Quiz, interaktive Übungen und Vokabeln. Unter „Aufgaben mit Lösungsweg“ bekommst du acht Aufgaben und kannst dir zu jeder die Lösung zeigen lassen.', 'Zum Üben', () => showView('ueben')],
  ['Wie trage ich meinen Stundenplan ein?', 'Geh auf „Plan“. Du kannst ein Foto von deinem Plan machen oder die Fächer selbst antippen. Prüfe danach kurz, ob alles stimmt.', 'Zum Stundenplan', () => showView('timetable')],
  ['Wie schreibe ich eine Hausaufgabe auf?', 'Geh auf „Plan“, dann oben auf „Hausaufgaben“ und auf das Plus. Wenn du sie erledigt hast, tippst du auf den Kreis davor.', 'Hausaufgabe aufschreiben', () => openHomework()],
  ['Wie bereite ich mich auf einen Test vor?', 'Trag den Test mit Datum und Themen ein. Die App teilt die Themen auf die Tage davor auf und zeigt dir auf „Heute“, was dran ist.', 'Test eintragen', () => openEvent()],
  ['Was sind Karteikarten?', 'Vorne steht eine Frage, hinten die Antwort. Du überlegst, drehst um und sagst, ob du es wusstest. Was du nicht wusstest, kommt bald wieder dran.', 'Zu den Karteikarten', () => { openDeckId = null; showView('cards'); }],
  ['Wo finde ich Spiele, Noten oder den Rechner?', 'Noten stehen unter „Plan“. Rechner, Fokus-Timer, Meine Schrift und Spiele findest du unter „Lernen“ bei „Werkzeuge“. Klasse, Belohnungen und Einstellungen stehen unter „Profil“.'],
  ['Brauche ich ein Konto?', 'Nein. Ohne Konto liegt alles nur auf diesem Gerät. Mit Konto (ab 16 Jahren) liegen deine Daten zusätzlich auf unserem Server in der EU, damit du sie auf jedem Gerät hast. NextClassmate ist kostenlos.'],
  ['Wie gehen meine Daten nicht verloren?', 'Ohne Konto: Speichere ab und zu eine Sicherung. Das ist eine Datei, aus der du alles wiederherstellen kannst. Du findest sie in den Einstellungen unter „Sicherung“.', 'Zu den Einstellungen', () => showView('settings')],
  ['Wie bekomme ich die App auf den Startbildschirm?', 'NextClassmate läuft im Browser, du musst nichts aus einem Store laden. Du kannst sie aber wie eine App auf den Startbildschirm legen.', 'Schritt für Schritt zeigen', () => showInstallGuide(0)],
  ['Die Schrift ist mir zu klein.', 'Schalte in den Einstellungen unter „Aussehen“ die große Schrift ein.', 'Große Schrift einschalten', () => { grosseSchrift(true); showView('today'); toast('Große Schrift ist an'); }],
  ['Etwas funktioniert nicht.', 'Lade die Seite einmal neu. Wenn das nicht hilft, schreib uns kurz, was passiert ist.', 'Fehler melden', () => { showView('settings'); $('#feedback-btn').click(); }],
];
function hilfeAuf() {
  if (document.querySelector('dialog[open]')) return;
  const dlg = el('dialog', { class: 'hilfe', 'aria-label': 'Hilfe' });
  const zu = () => dlg.close();
  dlg.append(el('div', { class: 'hilfe-top' }, el('h2', {}, 'Hilfe'), el('button', { class: 'nc-icon', type: 'button', 'aria-label': 'Hilfe schließen', onclick: zu }, uiIcon('x'))),
    el('div', { class: 'hilfe-list' }, HILFE.map(([q, a, knopf, go]) => el('details', { name: 'hilfe' }, el('summary', {}, el('span', {}, q), uiIcon('chevron-down')), el('p', {}, a), knopf && el('button', { class: 'btn primary', type: 'button', onclick: () => { zu(); go(); } }, knopf)))));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) zu(); });
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}
$$('[data-hilfe]').forEach((b) => b.addEventListener('click', hilfeAuf));

/* ---------- Große Schrift ---------- */
function grosseSchrift(an) { state.settings.gross = an; save(); applyTheme(); $('#gross-toggle').checked = an; }
$('#gross-toggle').addEventListener('change', (e) => grosseSchrift(e.target.checked));
{ const o = showView; showView = function (name, ...a) { const r = o.call(this, name, ...a); if (name === 'settings') $('#gross-toggle').checked = !!state.settings.gross; return r; }; }
