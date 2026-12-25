/* NextClassmate – nach einer schlechten Note: ein freundlicher Hinweis auf „Heute“ mit dem passenden Thema.
   Den Lernzettel gibt es für alle, das gemeinsame Üben mit dem KI-Bot kommt mit Premium. Die Note selbst steht nicht im Hinweis.
   Alles wird auf dem Gerät entschieden. Ausgeblendet wird pro Note (g.hilfe), abschalten geht in den Einstellungen (settings.keineHilfe). */
'use strict';

const NH_TAGE = 14;

// Schlecht ist eine 4 oder schlechter (bis 4 Punkte) oder ein deutlicher Ausrutscher unter dem bisherigen Schnitt im Fach
function nhSchlecht(g, frueher) {
  const n = gradeNumber(g), p = g.scale === 'punkte', schnitt = mean(frueher.map(gradeNumber));
  if (p ? n <= 4 : n >= 3.7) return true;
  return schnitt != null && (p ? n <= 7 && schnitt - n >= 4 : n >= 2.7 && n - schnitt >= 1.3);
}
// Je Fach zählt nur die neueste Note: Wer sich verbessert hat, sieht keinen Hinweis mehr
function nhNote() {
  if (state.settings.keineHilfe) return null;
  const heute = todayIso(), alle = state.grades.filter((g) => g.date && g.date <= heute).map((g, i) => ({ g, i })).sort((a, b) => b.g.date.localeCompare(a.g.date) || b.i - a.i).map((x) => x.g), gesehen = [];
  for (const g of alle) {
    if (daysBetween(g.date, heute) > NH_TAGE) break;
    if (gesehen.some((s) => sameSubject(s, g.subject))) continue;
    gesehen.push(g.subject);
    const frueher = alle.slice(alle.indexOf(g) + 1).filter((x) => sameSubject(x.subject, g.subject) && (x.scale || 'noten') === (g.scale || 'noten'));
    if (!g.hilfe && fachOf(g.subject) && nhSchlecht(g, frueher)) return g;
  }
  return null;
}
// Das Thema steht bei der Note oder beim letzten Test in dem Fach
function nhThemen(g) {
  const test = state.events.filter((e) => DR_TESTS.includes(e.type) && sameSubject(e.subject, g.subject) && e.date <= g.date && daysBetween(e.date, g.date) <= 28 && topicsOf(e).length).sort((a, b) => b.date.localeCompare(a.date))[0];
  const l = [...drThemen({ subject: g.subject, title: g.label || '', note: '' }), ...(test && g.kind === 'schriftlich' ? drThemen(test) : [])];
  return l.filter((a, i) => l.indexOf(a) === i).slice(0, 2);
}
function nhKarte() {
  const g = nhNote(); if (!g || !wk.index) return null;
  const f = fachOf(g.subject), themen = nhThemen(g);
  const weg = () => { g.hilfe = 'weg'; save(); renderToday(); toast('Ausgeblendet. Abschalten geht in den Einstellungen.'); };
  const zeile = (icon, t, s, tun, ende = uiIcon('chevron-right', 'ui-chev')) => el('button', { type: 'button', class: 'ui-row', onclick: tun }, uiIcon(icon), el('span', { class: 'ui-row-t' }, el('b', {}, t), s && el('small', {}, s)), ende);
  return el('section', { class: 'card nh' },
    el('div', { class: 'nh-kopf' }, el('h2', {}, `${g.subject}: ein kleiner Ausrutscher?`), el('button', { type: 'button', class: 'nc-icon', 'aria-label': 'Hinweis ausblenden', onclick: weg }, uiIcon('x'))),
    el('p', {}, themen.length ? 'Kein Drama. Schau dir das Thema noch mal in Ruhe an.' : 'Kein Drama. Such dir das Thema raus und schau es dir noch mal in Ruhe an.'),
    themen.length ? themen.map((a) => zeile('book-open', a.t, 'Lernzettel und Aufgaben', () => themaAuf(a))) : zeile('book-open', 'Thema aussuchen', `Lernzettel und Aufgaben in ${wName(f)}`, () => wissenOpen(f)),
    MIT_PREMIUM && zeile('bot', 'Zusammen mit dem KI-Bot üben', '', () => premiumAuf('nachhilfe'), pmZeichen(true)));
}

$('#hilfe-toggle').addEventListener('change', (e) => { if (e.target.checked) delete state.settings.keineHilfe; else state.settings.keineHilfe = true; save(); });
{ const o = showView; showView = function (name, ...a) { const r = o.call(this, name, ...a); if (name === 'settings') $('#hilfe-toggle').checked = !state.settings.keineHilfe; return r; }; }
$('#hilfe-toggle').checked = !state.settings.keineHilfe;
if (currentView === 'today') renderToday();
