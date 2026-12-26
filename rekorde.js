/* NextClassmate – Lern-Rekorde (Premium): das ganze Schuljahr mit jedem Lerntag, dazu Rekorde und ein Rückblick je Monat.
   Alles kommt aus state.stats (track in app.js). Es wird nichts zusätzlich gezählt oder verschickt. */
'use strict';

const rk = { jahr: null, monat: null }; // Schuljahr (Jahr, in dem es im August beginnt) und offener Monat „2026-12“
const rkJahrVon = (tag) => +tag.slice(0, 4) - (+tag.slice(5, 7) < 8 ? 1 : 0);
const rkMonatName = (m, art = 'long') => parseIso(`${m}-01`).toLocaleDateString('de-DE', { month: art }).replace('.', '');
const rkZahl = (n) => n.toLocaleString('de-DE');
// Vier Stufen, damit auch kurze Tage sichtbar sind
const rkStufe = (s) => { const m = woMenge(s); return m <= 0 ? 0 : m < 1.5 ? 1 : m < 3 ? 2 : m < 5 ? 3 : 4; };
const rkSumme = (stats, tage) => WO_ARTEN.map((a) => tage.reduce((n, t) => n + a.n(stats[t] || {}), 0));

function rkWerte(stats, heute) {
  const tage = Object.keys(stats).filter((t) => t <= heute && woMenge(stats[t]) > 0).sort(), wochen = {};
  let best = { n: 0 }, lauf = 0, ab = '', alt = '';
  tage.forEach((t) => { if (alt && daysBetween(alt, t) === 1) lauf++; else { lauf = 1; ab = t; } if (lauf > best.n) best = { n: lauf, ab, bis: t }; alt = t; const w = iso(mondayOf(parseIso(t))); wochen[w] = (wochen[w] || 0) + 1; });
  const zeit = tage.reduce((x, t) => ((stats[t].focusMin || 0) > x.n ? { n: stats[t].focusMin, t } : x), { n: 0 }), fragen = tage.reduce((x, t) => { const n = (stats[t].cards || 0) + (stats[t].quiz || 0); return n > x.n ? { n, t } : x; }, { n: 0 });
  // Die Serie läuft noch, wenn heute oder gestern gelernt wurde
  return { tage, best, jetzt: alt && daysBetween(alt, heute) <= 1 ? lauf : 0, zeit, fragen, woche: Object.entries(wochen).reduce((x, [w, n]) => (n > x.n ? { n, w } : x), { n: 0 }) };
}
function rkMonat(m, stats, heute, tippen) {
  const d1 = parseIso(`${m}-01`), n = new Date(d1.getFullYear(), d1.getMonth() + 1, 0).getDate(), tage = Array.from({ length: n }, (_, i) => `${m}-${String(i + 1).padStart(2, '0')}`), lern = tage.filter((t) => t <= heute && rkStufe(stats[t])).length, kommt = m > heute.slice(0, 7);
  return el('button', { type: 'button', class: `rk-monat ${kommt ? 'kommt' : ''}`, disabled: kommt, 'aria-pressed': String(rk.monat === m), 'aria-label': `${rkMonatName(m)}: ${kommt ? 'kommt noch' : lern === 1 ? '1 Lerntag' : `${lern} Lerntage`}`, onclick: () => tippen(m) },
    el('span', { class: 'rk-mn' }, el('b', {}, rkMonatName(m)), lern > 0 && el('span', {}, lern)),
    el('span', { class: 'rk-tage', 'aria-hidden': 'true' }, tage.map((t, i) => el('i', { class: `${t > heute ? 'z' : `s${rkStufe(stats[t])}`} ${t === heute ? 'jetzt' : ''}`, style: i ? null : `grid-column:${weekdayIndex(d1) + 1}` }))));
}
function rkRueckblick(m, stats, heute) {
  const im = (x) => Object.keys(stats).filter((t) => t.startsWith(x) && t <= heute && woMenge(stats[t]) > 0), tage = im(m), davor = im(iso(addDays(parseIso(`${m}-01`), -1)).slice(0, 7)), s = rkSumme(stats, tage), a = rkSumme(stats, davor);
  const min = s[2] - a[2], beste = tage.reduce((x, t) => (!x || woMenge(stats[t]) > woMenge(stats[x]) ? t : x), null);
  return el('section', { class: 'card rk-blick', 'aria-live': 'polite' }, el('h2', {}, `Dein ${rkMonatName(m)}`),
    tage.length ? el('p', { class: 'rk-satz' }, `Du hast an ${tage.length === 1 ? 'einem Tag' : `${tage.length} Tagen`} gelernt. Am meisten war es am ${parseIso(beste).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}.`) : el('p', { class: 'rk-satz' }, 'In diesem Monat ist noch kein Lerntag dabei.'),
    tage.length > 0 && el('dl', {}, WO_ARTEN.map((x, i) => el('div', {}, el('dt', {}, x.name), el('dd', {}, x.text ? x.text(s[i]) : rkZahl(s[i]))))),
    davor.length > 0 && tage.length > 0 && Math.abs(min) >= 10 && (min > 0 || m < heute.slice(0, 7)) && el('p', { class: 'muted' }, `${fmtDuration(Math.abs(min))} ${min > 0 ? 'mehr' : 'weniger'} Fokus als im Monat davor.`));
}
function rkInhalt(stats, heute, neu) {
  const erste = Object.keys(stats).filter((t) => woMenge(stats[t]) > 0).sort()[0], dies = rkJahrVon(heute), start = erste ? rkJahrVon(erste) : dies, jahr = rk.jahr == null ? dies : Math.min(dies, Math.max(start, rk.jahr));
  const monate = Array.from({ length: 12 }, (_, i) => iso(new Date(jahr, 7 + i, 1)).slice(0, 7)), drin = Object.fromEntries(Object.entries(stats).filter(([t]) => rkJahrVon(t) === jahr)), w = rkWerte(drin, heute), summe = rkSumme(drin, w.tage);
  if (!monate.includes(rk.monat)) rk.monat = jahr === dies ? heute.slice(0, 7) : monate[11];
  const kurz = (t) => parseIso(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' }), blaettern = (n) => { rk.jahr = jahr + n; rk.monat = null; neu(); };
  const wert = (icon, n, was, wann) => el('div', { class: 'rk-wert' }, uiIcon(icon), el('b', {}, n), el('span', {}, was), wann && el('small', {}, wann));
  return el('div', { class: 'rk' },
    el('header', { class: 'rk-kopf' }, el('div', {}, el('b', {}, rkZahl(w.tage.length)), el('p', {}, w.tage.length === 1 ? 'Lerntag' : 'Lerntage', el('span', {}, `Schuljahr ${jahr}/${String(jahr + 1).slice(2)}`))),
      start < dies && el('div', { class: 'rk-jahre' }, el('button', { type: 'button', class: 'nc-icon', 'aria-label': 'Voriges Schuljahr', disabled: jahr <= start, onclick: () => blaettern(-1) }, uiIcon('chevron-left')), el('button', { type: 'button', class: 'nc-icon', 'aria-label': 'Nächstes Schuljahr', disabled: jahr >= dies, onclick: () => blaettern(1) }, uiIcon('chevron-right')))),
    el('div', { class: 'rk-jahr' }, monate.map((m) => rkMonat(m, drin, heute, (x) => { rk.monat = x; neu(); $(`.rk-monat[aria-pressed="true"]`)?.focus({ preventScroll: true }); $('.rk-blick')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }))),
    el('p', { class: 'rk-legende' }, 'Wenig', [1, 2, 3, 4].map((n) => el('i', { class: `s${n}` })), 'viel gelernt', erste && start === jahr && erste.slice(5) !== '08-01' && el('span', {}, `Gezählt seit ${parseIso(erste).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}`)),
    rkRueckblick(rk.monat, stats, heute),
    el('h2', { class: 'ui-label' }, 'Deine Rekorde'),
    el('div', { class: 'rk-werte' },
      wert('flame', w.best.n || 0, w.best.n === 1 ? 'Tag in Folge' : 'Tage in Folge', w.best.n > 1 ? `${kurz(w.best.ab)} bis ${kurz(w.best.bis)}` : ''),
      wert('timer', w.zeit.n ? fmtDuration(w.zeit.n) : '0 Min.', 'Fokus an einem Tag', w.zeit.t && kurz(w.zeit.t)),
      wert('layers', rkZahl(w.fragen.n), 'Karten und Fragen an einem Tag', w.fragen.t && kurz(w.fragen.t)),
      wert('calendar-check', `${w.woche.n} von 7`, 'Lerntage in einer Woche', w.woche.w && `Woche ab ${kurz(w.woche.w)}`)),
    jahr === dies && el('p', { class: 'muted' }, w.jetzt > 1 ? `Deine Serie läuft: ${w.jetzt} Tage in Folge.${w.jetzt >= w.best.n ? ' Das ist dein Rekord.' : ` Bis zum Rekord fehlen noch ${w.best.n - w.jetzt}.`}` : 'Lern an zwei Tagen hintereinander, dann startet eine neue Serie.'),
    summe[2] > 0 && el('p', { class: 'muted' }, `Zusammen sind das ${fmtDuration(summe[2])} Fokus und ${rkZahl(summe[1])} Karten und Fragen.`));
}
// Beispieljahr für alle ohne Premium, immer gleich
function rkBeispiel(heute) {
  const out = {}, start = `${rkJahrVon(heute)}-08-01`; let z = 7;
  for (let i = Math.min(180, Math.max(150, daysBetween(start, heute))); i >= 0; i--) { z = (z * 1103515245 + 12345) % 2147483648; const r = z / 2147483648, t = iso(addDays(parseIso(heute), -i)); if (r > 0.36 && weekdayIndex(parseIso(t)) !== 5) out[t] = { focusMin: Math.round(r * 9) * 5, cards: Math.round(r * 24), hw: r > 0.7 ? 2 : 1 }; }
  return out;
}
function renderRekorde() {
  const heute = todayIso();
  $('#rekorde-main').replaceChildren(hatPremium() ? rkInhalt(state.stats, heute, renderRekorde) : pmDavor('rekorde', rkInhalt(rkBeispiel(heute), heute, () => {})));
}
S_ORTE.push(['Lern-Rekorde', 'flame', 'rekorde', 'rekorde serie streak statistik jahr monat lerntage ruckblick']);
