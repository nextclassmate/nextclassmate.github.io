/* NextClassmate – Bausteine, die auf allen Seiten gleich aussehen (Gestaltung: system.css). */
'use strict';

// Kachel mit dem Symbol eines Fachs. Die Farbe kommt aus dem Stundenplan und bleibt gedeckt
function fachZeichen(name, cls = '') {
  const eigen = Object.keys(state.subjects || {}).find((s) => s === name || (typeof fachOf === 'function' && fachOf(s) && fachOf(s) === fachOf(name)));
  return el('span', { class: `fz ${cls}`, style: eigen ? `--c:${subjectColor(eigen)}` : null, 'aria-hidden': 'true' }, uiIcon(subjectIcon(name)));
}
// Fachname mit kleinem Farbpunkt
const fachName = (name) => el('span', { class: 'fach', style: `--c:${subjectColor(name)}` }, name);

// Zeile, die irgendwohin führt: Symbol, Titel, kurze Erklärung
function lnZeile(icon, titel, sub, go, wert) {
  return el('button', { type: 'button', class: 'ui-row', onclick: go }, uiIcon(icon), el('span', { class: 'ui-row-t' }, el('b', {}, titel), sub && el('small', {}, sub)), wert && el('span', { class: 'ui-val' }, wert), uiIcon('chevron-right', 'ui-chev'));
}
const lnGruppe = (titel, zeilen) => [titel && el('h2', { class: 'ui-label' }, titel), el('div', { class: 'ui-group' }, zeilen)];

// Nichts da: kurz sagen, was los ist und was man tun kann
function leerStand(icon, titel, text, knopf) {
  return el('div', { class: 'leer' }, uiIcon(icon), el('div', {}, el('h2', {}, titel), text && el('p', {}, text), knopf));
}

// Ergebnis einer Runde als Ring
function ergebnisRing(richtig, von) {
  const p = von ? richtig / von : 0, t = document.createElement('template');
  t.innerHTML = `<svg class="ergebnis" viewBox="0 0 120 120" role="img" aria-label="${Math.round(p * 100)} Prozent richtig"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${p * 100} 100" transform="rotate(-90 60 60)"/><text x="60" y="60">${Math.round(p * 100)} %</text></svg>`;
  return t.content.firstChild;
}
