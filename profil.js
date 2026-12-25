/* NextClassmate – Tools: Rechner, Schrift, Fokus-Timer, Instrumente und Spiele. Dazu der Kopf der Einstellungen mit deinem Profil. */
'use strict';

function renderProfil() {
  const a = getAuth(), konto = a && a.mode === 'account', p = state.profile || {}, name = p.name || (konto ? a.username : 'Gast');
  const klasse = p.grade ? (/^\d/.test(p.grade) ? `Klasse ${p.grade}` : p.grade) : '';
  const ueberDich = () => { const d = $('#p-name').closest('details'); d.open = true; d.scrollIntoView({ block: 'center' }); };
  $('#profil-main').replaceChildren(el('span', { class: 'nn-avatar' }, name.slice(0, 1).toUpperCase()),
    el('div', {}, el('h2', {}, name), el('p', {}, [klasse, p.school].filter(Boolean).join(', ') || 'Klasse und Schule sind noch nicht eingetragen.')),
    el('button', { type: 'button', class: 'btn small-btn', onclick: ueberDich }, 'Bearbeiten'));
}

// Musikinstrumente gehören zu den Tools und zum Fach Musik. Von hier aus führt der Pfeil zurück zu den Tools
function musikAuf(teil, instrument = null) {
  musTab = teil; localStorage.setItem('schulplaner.musictab', teil);
  mi3.cur = instrument; mi3Save(); musikTools = true; showView('music');
}
function renderWerkzeuge() {
  const teil = (k) => () => rechnerAuf(k);
  const instr = (k, name, auf) => el('button', { type: 'button', class: 'to-instr', onclick: auf }, m8Art(k), el('b', {}, name));
  $('#werkzeuge-main').replaceChildren(
    el('div', { class: 'to-gross' },
      toKachel('rechner', 'Rechner', 'Mit Rechenweg und Graphen', toRechner(), teil()),
      toKachel('schrift', 'Meine Schrift', 'Text in deiner Handschrift', toSchrift(), () => showView('font')),
      toKachel('fokus', 'Fokus-Timer', 'Lernen ohne Ablenkung', toFokus(fokusW.min), () => showView('fokus')),
      toKachel('spiele', 'Spiele', 'Kurze Pause zwischendurch', toSpiele(), () => showView('spiele'))),
    el('h2', { class: 'ui-label' }, 'Musikinstrumente'),
    el('div', { class: 'to-musik' }, instr('klavier', 'Klavier', () => musikAuf('spielen')), Object.entries(MI3_DEFS).map(([k, d]) => instr(k, d.name, () => musikAuf('instrumente', k))),
      instr('drums', 'Schlagzeug', () => { musikAuf('spielen'); setTimeout(() => $('#music-main .mus-drums')?.scrollIntoView(), 60); })),
    el('div', { class: 'pr-spalten' },
      el('div', {}, ...lnGruppe('Mehr zum Rechnen', [
        lnZeile('percent', 'Prozent und Zinsen', 'Auch Dreisatz und Rabatt', teil('proz')),
        lnZeile('ruler', 'Einheiten umrechnen', 'Länge, Fläche, Zeit und mehr', teil('umr')),
        lnZeile('triangle-right', 'Geometrie', 'Flächen, Volumen und Umfang', teil('form')),
        lnZeile('hash', 'Zahlen untersuchen', 'Teiler, ggT, kgV und Primzahlen', teil('zahl')),
        lnZeile('target', 'Funktion bestimmen', 'Steckbriefaufgaben mit Rechenweg', teil('stk'))])),
      el('div', {}, ...lnGruppe('Mehr zur Musik', [
        lnZeile('timer', 'Metronom', 'Hält dein Tempo beim Üben', () => musikAuf('werkzeuge')),
        lnZeile('ear', 'Noten und Gehör üben', 'Noten lesen, Töne erkennen', () => musikAuf('ueben')),
        lnZeile('music', 'Noten schreiben', 'Eigene Melodien aufschreiben und anhören', () => musikAuf('schreiben'))]))));
  toNeu = false;
}
