/* NextClassmate – KI-Bot: So sieht die Seite später aus. Noch ist nichts dahinter: Das Feld ist aus,
   es wird nichts gespeichert und nichts verschickt. Schalter MIT_KI und Ziel KI_AB_NUTZERN in config.js. */
'use strict';

const KI_BEISPIELE = ['Warum ist der Himmel blau?', 'Wann schreibe ich das und wann dass?', 'Wie löse ich 3x + 5 = 20?'];
function renderKi() {
  const hinweis = el('section', { class: 'ki-hinweis', 'aria-live': 'polite' }, el('h2', {}, `Startet ab ${KI_AB_NUTZERN.toLocaleString('de-DE')} Nutzern`),
    el('p', {}, 'Das hier ist eine Vorschau. Du kannst noch nichts fragen.'),
    el('div', { class: 'ki-knoepfe' }, el('button', { type: 'button', class: 'btn', onclick: () => shareApp() }, 'Freunden zeigen'), el('button', { type: 'button', class: 'btn leise', onclick: () => sucheAuf() }, 'Thema suchen')));
  // Wer auf die Vorschau tippt, sieht gleich, warum nichts passiert
  const zeig = () => { hinweis.classList.remove('da'); void hinweis.offsetWidth; hinweis.classList.add('da'); hinweis.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  $('#ki-main').replaceChildren(
    el('div', { class: 'ki-mitte' }, el('span', { class: 'ki-bild', 'aria-hidden': 'true' }, uiIcon('bot')), el('h1', {}, 'Was möchtest du wissen?'),
      el('ul', { class: 'ki-fragen', 'aria-label': 'Beispielfragen', onclick: zeig }, KI_BEISPIELE.map((f) => el('li', {}, f)))),
    hinweis,
    el('div', { class: 'ki-feld', onclick: zeig }, el('input', { type: 'text', disabled: true, placeholder: 'Frag den KI-Bot', 'aria-label': 'Frage an den KI-Bot, noch nicht verfügbar' }), el('button', { type: 'button', disabled: true, 'aria-label': 'Abschicken, noch nicht verfügbar' }, uiIcon('arrow-up'))));
}
