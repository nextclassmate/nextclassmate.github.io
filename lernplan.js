/* NextClassmate – Lernplan (Premium): verteilt den Stoff aller Tests auf die Tage davor.
   Jedes Thema wird erst gelernt und an einem späteren Tag geübt, am letzten Lerntag vor dem Test wird alles wiederholt.
   Verpasstes rückt von selbst nach, alles andere bleibt, wo es ist. Der einfache Plan für einen Test (studyPlan in app.js) bleibt gratis.
   Gespeichert wird in state.settings.lernplan: min (Minuten je Wochentag), tage (Aufgabe → Datum), fest (selbst verschoben), fertig (Aufgabe → Datum). */
'use strict';

const LP_MIN = [45, 45, 45, 45, 30, 0, 45]; // Montag bis Sonntag
const LP_VORLAUF = 14; // so viele Tage vor dem Test geht es frühestens los
const LP_ART = { lernen: 'Lernen', ueben: 'Üben', wdh: 'Wiederholen' };

function lpDaten() {
  const s = state.settings, d = s.lernplan && typeof s.lernplan === 'object' ? s.lernplan : (s.lernplan = {});
  if (!Array.isArray(d.min) || d.min.length !== 7) d.min = [...LP_MIN];
  for (const k of ['tage', 'fest', 'fertig']) if (!d[k] || typeof d[k] !== 'object') d[k] = {};
  return d;
}

/* ---------- Was zu tun ist ---------- */
const lpTests = () => state.events.filter((e) => DR_TESTS.includes(e.type) && e.date > todayIso() && daysBetween(todayIso(), e.date) <= 28).sort((a, b) => a.date.localeCompare(b.date));
// Lernzettel, der zu einer Themenzeile des Tests passt
const lpZettel = (e, thema) => (fachOf(e.subject) && drThemen({ ...e, note: thema })[0]) || null;
function lpAufgaben(e) {
  const themen = [...new Set(topicsOf(e))], liste = themen.length ? themen : ['Stoff durchgehen'], out = [];
  liste.forEach((t) => {
    const z = themen.length ? lpZettel(e, t) : null, sicher = z && wData().gelesen[`${z.f}/${z.i}`]?.r === 2;
    out.push({ id: `${e.id}|${t}|l`, e, z, t, art: 'lernen', min: z ? Math.min(30, 10 + Math.round(z.w * 0.4) * 5) : 20, sicher });
    out.push({ id: `${e.id}|${t}|u`, e, z, t, art: 'ueben', min: 15 });
  });
  // Bei nur einem Thema ist das Üben am letzten Tag schon die Wiederholung
  if (liste.length > 1) out.push({ id: `${e.id}||w`, e, t: 'Alle Themen', art: 'wdh', min: Math.min(30, 10 + liste.length * 5) });
  return out;
}

/* ---------- Verteilen ---------- */
// aufgaben: aus lpAufgaben, d: gespeicherte Daten (tage wird ergänzt), heute: Datum. Liefert, ob sich etwas geändert hat
function lpVerteilen(aufgaben, d, heute) {
  const last = {}, frei = (tag) => d.min[weekdayIndex(parseIso(tag))], vorher = JSON.stringify(d.tage);
  const offen = aufgaben.filter((a) => !a.sicher && !d.fertig[a.id]), dazu = (tag, n) => { last[tag] = (last[tag] || 0) + n; };
  aufgaben.forEach((a) => { if (d.fertig[a.id] === heute) dazu(heute, a.min); });
  const fenster = (e) => { const n = daysBetween(heute, e.date), ab = Math.max(0, n - LP_VORLAUF); return Array.from({ length: n - ab }, (_, i) => iso(addDays(parseIso(heute), ab + i))); };
  // Was schon einen gültigen Tag hat, bleibt dort
  offen.forEach((a) => { const t = d.tage[a.id]; if (t >= heute && t < a.e.date && (d.fest[a.id] || t === heute || frei(t) || !fenster(a.e).some(frei))) dazu(t, a.min); else { delete d.tage[a.id]; delete d.fest[a.id]; } });
  for (const e of new Set(offen.map((a) => a.e))) {
    const alle = fenster(e), lern = alle.filter(frei), tage = lern.length ? lern : alle;
    const seine = offen.filter((a) => a.e === e), schluss = tage[tage.length - 1], davor = tage.length > 1 ? tage.slice(0, -1) : tage;
    // Lieber ein Tag mit Luft als genau der Wunschtag; über die eingestellte Zeit nur, wenn es nicht anders geht
    const setz = (a, wahl, wunsch) => {
      if (d.tage[a.id]) return;
      const kosten = (t, i) => { const m = frei(t) || 30, l = (last[t] || 0) + a.min; return Math.max(0, l - m) / 5 + l / m * 1.2 + Math.abs(i - wunsch) * 0.35; };
      const best = wahl.reduce((x, t, i) => { const k = kosten(t, i); return !x || k < x.k ? { t, k } : x; }, null);
      d.tage[a.id] = best.t; dazu(best.t, a.min);
    };
    seine.filter((a) => a.art === 'wdh').forEach((a) => setz(a, [schluss], 0));
    const l = seine.filter((a) => a.art === 'lernen'); l.forEach((a, i) => setz(a, davor, (i + 0.5) / l.length * davor.length * 0.7 - 0.5));
    // Geübt wird frühestens am Tag nach dem Lernen
    seine.filter((a) => a.art === 'ueben').forEach((a) => {
      const gelernt = d.fertig[`${e.id}|${a.t}|l`] || d.tage[`${e.id}|${a.t}|l`] || '', spaeter = davor.filter((t) => t > gelernt);
      setz(a, spaeter.length && topicsOf(e).length > 1 ? spaeter : [schluss], 1);
    });
  }
  return JSON.stringify(d.tage) !== vorher;
}
// Der aktuelle Plan: Tests, Aufgaben mit Tag und die Minuten je Tag
function lpPlan() {
  const d = lpDaten(), heute = todayIso(), tests = lpTests(), alle = tests.flatMap(lpAufgaben), da = new Set(state.events.filter((e) => e.date >= heute).map((e) => String(e.id)));
  let neu = false;
  for (const k of ['tage', 'fest', 'fertig']) for (const id of Object.keys(d[k])) if (!da.has(id.split('|')[0])) { delete d[k][id]; neu = true; }
  if (lpVerteilen(alle, d, heute) || neu) save();
  return lpSicht(tests, alle, d, heute);
}
function lpSicht(tests, alle, d, heute) {
  const aufgaben = alle.map((a) => ({ ...a, fertig: Boolean(a.sicher || d.fertig[a.id]), tag: d.fertig[a.id] || (a.sicher ? null : d.tage[a.id]) })), tage = {};
  aufgaben.forEach((a) => { if (a.tag >= heute) (tage[a.tag] = tage[a.tag] || []).push(a); });
  return { d, heute, tests, aufgaben, tage };
}
function lpHaken(a) {
  const d = lpDaten(), heute = todayIso();
  if (d.fertig[a.id]) { if (d.fertig[a.id] === heute) { track('plan', -1); d.tage[a.id] = heute; } delete d.fertig[a.id]; }
  else { d.fertig[a.id] = heute; track('plan'); buzz(8); if (a.e.lohn !== heute) { a.e.lohn = heute; earn(5, 'Für den Test gelernt', 'plan'); } }
  save(); render();
}
// Antippen führt gleich zum passenden Lernzettel oder zu seinen Aufgaben
function lpAuf(a) {
  if (a.art === 'wdh' && fachOf(a.e.subject)) abAusTest(a.e); // dafür ist „Morgen Test?“ da
  else if (a.z) themaAuf(a.z, a.art === 'ueben' ? (a.z.n ? 'aufgaben' : a.z.c > 3 ? 'quiz' : 'lernen') : 'lernen');
  else viewTest(a.e);
}

/* ---------- Seite ---------- */
let lpMehr = false;
const lpTagName = (t, heute) => { const n = daysBetween(heute, t); return n === 0 ? 'Heute' : n === 1 ? 'Morgen' : parseIso(t).toLocaleDateString('de-DE', { weekday: 'long' }); };
const lpDatum = (t) => parseIso(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
const lpSumme = (l = []) => l.reduce((n, a) => n + a.min, 0);
const lpWas = (e) => EVENT_TYPES[e.type] || 'Test';

// Die nächsten zwei Wochen als Balken, Tests stehen als Marke darüber
function lpBand(p) {
  const tage = Array.from({ length: 14 }, (_, i) => iso(addDays(parseIso(p.heute), i))), max = Math.max(45, ...tage.map((t) => lpSumme(p.tage[t])));
  return el('div', { class: 'lp-band', role: 'group', 'aria-label': 'Die nächsten zwei Wochen' }, tage.map((t, i) => {
    const l = p.tage[t] || [], summe = lpSumme(l), fertig = lpSumme(l.filter((a) => a.fertig)), test = p.tests.filter((e) => e.date === t);
    return el('button', { type: 'button', class: `${i ? '' : 'heute'} ${test.length ? 'test' : ''}`, 'aria-label': `${lpTagName(t, p.heute)}, ${lpDatum(t)}: ${summe ? `${summe} Minuten` : 'frei'}${test.length ? `, ${test.map((e) => `${lpWas(e)} ${e.subject || ''}`).join(', ')}` : ''}`,
      onclick: () => { if (!$(`#lp-${t}`)) { lpMehr = true; renderLernplan(); } $(`#lp-${t}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); } },
      el('span', { class: 'lp-marke' }, test.length > 0 && uiIcon('flag')), el('span', { class: 'lp-balken' }, el('i', { style: `height:${summe / max * 100}%` }, el('u', { style: `height:${summe ? fertig / summe * 100 : 0}%` }))),
      el('span', {}, DAY_NAMES[weekdayIndex(parseIso(t))].slice(0, 2)), el('b', {}, parseIso(t).getDate()));
  }));
}
function lpZeile(a, p) {
  const bis = Array.from({ length: Math.min(28, daysBetween(p.heute, a.e.date)) }, (_, i) => iso(addDays(parseIso(p.heute), i)));
  const schieb = el('select', { 'aria-label': `${a.t}: Tag ändern`, onchange: (ev) => { p.d.tage[a.id] = ev.target.value; p.d.fest[a.id] = 1; save(); renderLernplan(); toast(`Verschoben auf ${lpTagName(ev.target.value, p.heute)}`); } }, bis.map((t) => el('option', { value: t, selected: t === a.tag }, `${lpTagName(t, p.heute)}, ${lpDatum(t)}`)));
  return el('li', { class: `tu ${a.fertig ? 'fertig' : ''}` },
    el('button', { type: 'button', class: `hw-check ${a.fertig ? 'on' : ''}`, 'aria-label': `${LP_ART[a.art]}, ${a.t}: ${a.fertig ? 'als offen markieren' : 'als erledigt markieren'}`, onclick: () => lpHaken(a) }, uiIcon('check')),
    el('button', { type: 'button', class: 'tu-t', onclick: () => lpAuf(a) }, el('b', {}, a.t), el('span', {}, a.e.subject && fachName(a.e.subject), `${LP_ART[a.art]}, ${a.min} Min.`)),
    !a.fertig && bis.length > 1 && el('span', { class: 'lp-schieb', title: 'Tag ändern' }, uiIcon('calendar-days'), schieb));
}
function lpTag(t, p) {
  const l = (p.tage[t] || []).slice().sort((a, b) => a.fertig - b.fertig || a.e.date.localeCompare(b.e.date)), test = p.tests.filter((e) => e.date === t), summe = lpSumme(l), frei = p.d.min[weekdayIndex(parseIso(t))], voll = summe > Math.max(frei, 15) + 10;
  return el('section', { class: `lp-tag ${t === p.heute ? 'heute' : ''}`, id: `lp-${t}` },
    el('header', {}, el('h2', {}, lpTagName(t, p.heute)), el('span', {}, lpDatum(t)), summe > 0 && el('b', { class: voll ? 'voll' : '' }, voll && frei ? `${summe} statt ${frei} Min.` : `${summe} Min.`)),
    test.map((e) => el('button', { type: 'button', class: 'lp-test', onclick: () => viewTest(e) }, uiIcon('flag'), el('b', {}, [e.subject, lpWas(e)].filter(Boolean).join(': ')))),
    l.length > 0 && el('ul', {}, l.map((a) => lpZeile(a, p))),
    !l.length && !test.length && el('p', { class: 'muted' }, frei ? 'Heute ist nichts geplant.' : 'Heute ist lernfrei.'));
}
function lpTestZeile(e, p) {
  const l = p.aufgaben.filter((a) => a.e === e), n = l.filter((a) => a.fertig).length, themen = topicsOf(e).length;
  return el('li', {}, el('button', { type: 'button', class: 'lp-t', onclick: () => viewTest(e) }, el('span', {}, el('b', {}, e.subject || e.title || lpWas(e)), el('small', {}, `${lpWas(e)} ${drWann(e.date)}`)), el('span', { class: 'lp-n' }, `${n} von ${l.length}`), el('span', { class: 'ui-bar', 'aria-hidden': 'true' }, el('i', { style: `width:${l.length ? 100 * n / l.length : 0}%` }))),
    !themen && el('button', { type: 'button', class: 'nc-link', onclick: () => { if (fachOf(e.subject)) { drW.test = e.id; drW.wahl = true; showView('ueben'); } else openEvent(e); } }, 'Themen wählen'));
}
function lpZeiten(p) {
  const stufen = [0, 15, 30, 45, 60, 90, 120];
  return el('section', { class: 'card lp-zeiten' }, el('h2', {}, 'So viel Zeit hast du'), el('p', { class: 'muted' }, 'Wenn du etwas änderst, verteilt sich der Plan neu.'),
    el('div', { class: 'lp-woche' }, DAY_NAMES.map((n, i) => el('label', {}, el('span', {}, n), el('select', { onchange: (e) => { p.d.min[i] = +e.target.value; p.d.tage = Object.fromEntries(Object.entries(p.d.tage).filter(([id]) => p.d.fest[id])); save(); renderLernplan(); } },
      stufen.concat(stufen.includes(p.d.min[i]) ? [] : p.d.min[i]).map((m) => el('option', { value: m, selected: m === p.d.min[i] }, m ? `${m} Min.` : 'Frei')))))),
    el('button', { type: 'button', class: 'nc-link', onclick: () => { p.d.tage = {}; p.d.fest = {}; save(); renderLernplan(); toast('Plan neu verteilt'); } }, 'Alles neu verteilen'));
}
function lpInhalt(p) {
  const tage = [...new Set([p.heute, ...Object.keys(p.tage), ...p.tests.map((e) => e.date)])].sort(), zeig = lpMehr ? tage : tage.slice(0, 5);
  const heute = p.tage[p.heute] || [], offen = heute.filter((a) => !a.fertig);
  return el('div', { class: 'lp' },
    el('header', { class: 'lp-kopf' }, el('h2', {}, offen.length ? `Heute ${lpSumme(offen)} Minuten` : heute.length ? 'Für heute geschafft' : 'Heute frei'),
      el('p', {}, `${p.tests.length === 1 ? 'Ein Test' : `${p.tests.length} Tests`} im Plan, der nächste ist ${drWann(p.tests[0].date)}.`), lpBand(p)),
    el('div', { class: 'lp-spalten' }, el('div', {}, zeig.map((t) => lpTag(t, p)), zeig.length < tage.length && el('button', { type: 'button', class: 'btn', onclick: () => { lpMehr = true; renderLernplan(); } }, 'Weitere Tage anzeigen')),
      el('div', {}, el('section', { class: 'card lp-tests' }, el('div', { class: 'td-h' }, el('h2', {}, 'Deine Tests'), el('button', { type: 'button', class: 'nc-more', onclick: () => openEvent() }, 'Eintragen')), el('ul', {}, p.tests.map((e) => lpTestZeile(e, p)))), lpZeiten(p))));
}
// Beispielwoche für alle ohne Premium
function lpBeispiel() {
  const heute = todayIso(), in_ = (n) => iso(addDays(parseIso(heute), n)), tests = [['a', 'Mathe', 'klassenarbeit', 4, 'Lineare Funktionen\nSteigung'], ['b', 'Bio', 'test', 7, 'Fotosynthese\nZellatmung'], ['c', 'Englisch', 'test', 10, 'Simple Past']].map(([id, subject, type, n, note]) => ({ id, subject, type, date: in_(n), note }));
  const d = { min: [45, 45, 45, 45, 45, 45, 45], tage: {}, fest: {}, fertig: {} }, alle = tests.flatMap(lpAufgaben).map((a) => ({ ...a, sicher: false })); lpVerteilen(alle, d, heute);
  const erste = alle.find((a) => d.tage[a.id] === heute); if (erste) d.fertig[erste.id] = heute;
  return lpSicht(tests, alle, d, heute);
}
function renderLernplan() {
  const box = $('#lernplan-main');
  if (!wk.index && !wk.fail) { box.replaceChildren(wSkeleton()); wIndex().catch(() => {}).then(() => currentView === 'lernplan' && renderLernplan()); return; }
  if (!hatPremium()) { box.replaceChildren(pmDavor('lernplan', lpInhalt(lpBeispiel()))); return; }
  const p = lpPlan();
  box.replaceChildren(p.tests.length ? lpInhalt(p) : leerStand('calendar-check', 'Noch kein Test eingetragen', 'Trag deinen nächsten Test mit Datum und Themen ein. Der Lernplan verteilt den Stoff dann auf die Tage davor.', el('button', { type: 'button', class: 'btn primary', onclick: () => openEvent() }, 'Test eintragen')));
}

/* ---------- Aufgaben auf „Heute“ ---------- */
// Mit Premium stehen dort die Aufgaben aus dem Plan statt nur die für den nächsten Test. Ohne Premium oder ohne Test: null
function lpHeute() {
  if (!hatPremium() || !(wk.index || wk.fail) || !lpTests().length) return null;
  const p = lpPlan(), ohne = p.tests.find((e) => !topicsOf(e).length && fachOf(e.subject));
  const l = (p.tage[p.heute] || []).map((a) => ({ fertig: a.fertig, fach: a.e.subject, t: `${LP_ART[a.art]}: ${a.t}`, s: `${a.min} Min., ${lpWas(a.e)} ${drWann(a.e.date)}`, auf: () => lpAuf(a), haken: () => lpHaken(a) }));
  if (ohne) l.push({ icon: 'calendar-check', fach: ohne.subject, t: 'Themen für den Test auswählen', s: `${lpWas(ohne)} ${drWann(ohne.date)}`, auf: () => { drW.test = ohne.id; drW.wahl = true; showView('ueben'); } });
  return l;
}
S_ORTE.push(['Lernplan', 'calendar-check', 'lernplan', 'lernplan plan lernen verteilen zeitplan tests vorbereitung']);
