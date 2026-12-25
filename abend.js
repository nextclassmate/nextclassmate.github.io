/* NextClassmate – „Morgen Test?“, der Plan für den Abend: kurzer Check, die schwächsten Themen zuerst, Probetest und Merkzettel.
   Am nächsten Tag wartet auf „Heute“ eine kurze Runde mit dem, was noch wackelt. Der Plan lässt sich als Link an die Klasse schicken,
   im Link stehen nur Themen und Datum. Alles läuft auf dem Gerät. Lädt nach schnell.js und benutzt dessen Lese- und Übungsseiten. */
'use strict';

const AB_KEY = 'schulplaner.abend', AB_MAX = 8;
const AB_TEILE = ['plan', 'abend', 'pause', 'zettel']; // Seiten aus dieser Datei; Lesen und Üben kommen aus schnell.js
const AB_STUFEN = { schnell: ['Schnell', 'Nur das Wichtigste'], normal: ['Normal', 'Lesen, üben, Probetest'], gruendlich: ['Gründlich', 'Mit vielen Aufgaben'] };
const abThemen = {}; // geladene Themen: „mathe/bruchrechnung“ → Lernzettel
const pl = { ids: [], date: null, stufe: 'normal', geteilt: false }; // Entwurf, bis man auf „Los geht’s“ tippt
let ab = null, abLink = null;

/* ---------- Merken ---------- */
function abHolen() {
  try { const o = JSON.parse(localStorage.getItem(AB_KEY)); return o && Array.isArray(o.ids) && Array.isArray(o.teile) && o.date >= todayIso() ? o : null; } catch (e) { return null; }
}
function abMerken() { try { localStorage.setItem(AB_KEY, JSON.stringify(ab)); } catch (e) { /* egal */ } }
ab = abHolen();
const abGueltig = () => { if (ab && ab.date < todayIso()) ab = null; return ab; };
const abFach = (ids) => { const f = ids[0].split('/')[0]; return Object.keys(state.subjects).find((s) => fachOf(s) === f) || wName(f); };
const abWann = (d) => { const n = daysBetween(todayIso(), d); return n === 0 ? 'heute' : n === 1 ? 'morgen' : n === 2 ? 'übermorgen' : `am ${parseIso(d).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}`; };

/* ---------- Laden ---------- */
const abBraucht = () => (sn.ab || ['abend', 'pause', 'zettel'].includes(sn.teil) ? ab?.ids || [] : []);
const abFehlt = () => Boolean(abLink) || abBraucht().some((id) => !abThemen[id]);
async function abLaden() {
  if (abLink) abLinkLesen();
  await Promise.all(abBraucht().filter((id) => !abThemen[id]).map(async (id) => {
    const [f, i] = id.split('/'), a = (await wFile(f)).find((x) => x.id === i); if (a) { await wNeeds(a); abThemen[id] = a; }
  }));
  // Ein Thema, das es nicht mehr gibt, fällt still aus dem Plan
  const weg = abBraucht().filter((id) => !abThemen[id]);
  if (weg.length) { ab.ids = ab.ids.filter((id) => !weg.includes(id)); ab.teile = ab.teile.filter((t) => !t.id || ab.ids.includes(t.id)); if (ab.ids.length) abMerken(); else { ab = null; sn.ab = null; sn.teil = 'wahl'; } }
}

/* ---------- Eine Liste wie „Mathe: Brüche, Dreisatz und Prozent“ verstehen ---------- */
function abListeLesen(q, fach) {
  const vor = q.match(/^\s*([^:,;]{2,30}):\s*(.+)$/), f = (vor && fachOf(vor[1])) || fach, rest = vor && fachOf(vor[1]) ? vor[2] : q;
  let teile = rest.split(/[,;\n]/).map((t) => t.trim()).filter((t) => t.length > 1); if (teile.length < 2 && !(vor && f)) { if (!/\s(und|\+|&)\s/.test(rest)) return null; }
  // „und“ trennt nur, wenn es kein Thema gibt, das so heißt („Dichte und Druck“)
  teile = teile.flatMap((t) => (/\s(und|\+|&)\s/.test(t) && !sucheIn(t.replace(/\s(und|\+|&)\s/g, ' '), { fach: f }).some(snPasst) ? t.split(/\s(?:und|\+|&)\s/).map((x) => x.trim()) : [t])).filter(Boolean).slice(0, 12);
  if (teile.length < 2 && !(vor && f)) return null;
  // Steht das Wort im Titel, geht das Thema vor, auch in der Einzahl: „Zellen“ meint „Die Zelle“
  const treffer = (t) => { const w = sNorm(t), eins = w.length > 4 ? w.replace(/n$/, '') : w, l = [...sucheIn(t, { fach: f }), ...sucheIn(eins, { fach: f }), ...sucheIn(t, { fach: f, oder: true })].filter(snPasst), vorn = (a) => ` ${sNorm(a.t)}`.includes(` ${eins}`); return [...l.filter(vorn), ...l.filter((a) => !vorn(a))]; };
  const alle = teile.map((t) => [t, treffer(t)]);
  // Ohne Fach gewinnt das Fach, in dem die meisten Themen vorkommen: „Zellen, Enzyme“ ist Bio
  const zahl = {}; if (!f) alle.forEach(([, l]) => new Set(l.slice(0, 5).map((a) => a.f)).forEach((x) => { zahl[x] = (zahl[x] || 0) + 1; }));
  const best = f || Object.entries(zahl).sort((a, b) => b[1] - a[1])[0]?.[0], da = [], fehlt = [];
  for (const [t, l] of alle) { const a = l.find((x) => x.f === best) || l[0]; if (!a) fehlt.push(t); else if (!da.includes(a)) da.push(a); }
  return { da, fehlt };
}

/* ---------- Den Abend planen ---------- */
const abUebung = (t) => (t.quiz || 0) * 0.5 + (t.auf || 0) * 1.5; // eine halbe Minute je Frage, anderthalb je Aufgabe
const abAnteil = (p) => (p && p[1] ? p[0] / p[1] : null);
function abPlanen(ids, stufe, vor = null) {
  const c = ids.length === 1 ? 4 : ids.length < 4 ? 3 : 2, out = [{ art: 'check', quiz: c * ids.length, je: c }];
  // Was im Check komplett sitzt, kommt erst im Probetest wieder. Der Rest: das Schwächste zuerst, solange man frisch ist
  const offen = ids.filter((id) => !vor || abAnteil(vor[id]) !== 1); if (vor) offen.sort((a, b) => (abAnteil(vor[a]) ?? 0) - (abAnteil(vor[b]) ?? 0));
  let seit = 0;
  offen.forEach((id, k) => {
    const a = wFind(id), schwach = vor && (abAnteil(vor[id]) ?? 0) < 0.5, kurz = stufe === 'schnell' && !schwach;
    const t = { art: 'lernen', id, kurz, lese: kurz ? 1 : a.w, quiz: Math.min(a.c, { schnell: 3, normal: 4, gruendlich: 7 }[stufe]), auf: Math.min(a.n, { schnell: 0, normal: schwach ? 2 : 1, gruendlich: schwach ? 4 : 3 }[stufe]) };
    out.push(t); seit += t.lese + abUebung(t);
    if (seit >= 25 && k < offen.length - 1) { out.push({ art: 'pause' }); seit = 0; }
  });
  const n = Math.max({ schnell: 5, normal: 8, gruendlich: 12 }[stufe], ids.length), auf = Math.min({ schnell: 1, normal: 2, gruendlich: 4 }[stufe], ids.reduce((m, id) => m + wFind(id).n, 0));
  out.push({ art: 'probe', quiz: Math.min(n - auf, ids.reduce((m, id) => m + wFind(id).c, 0)), auf }, { art: 'zettel' });
  return out.map((t) => ({ ...t, min: t.art === 'pause' ? 5 : t.art === 'zettel' ? 2 : Math.max(1, Math.round((t.lese || 0) + abUebung(t))) }));
}
const abSumme = (teile) => teile.filter((t) => !t.fertig).reduce((m, t) => m + t.min, 0);
const abUhr = (min) => new Date(Date.now() + min * 60000).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const abName = (t) => ({ check: 'Kurzer Check', pause: 'Pause', probe: 'Probetest', zettel: 'Merkzettel' }[t.art] || wFind(t.id)?.t || 'Thema');
const abSub = (t) => ({ check: wPl(t.quiz, 'Frage', 'Fragen'), pause: 'Aufstehen, etwas trinken', probe: 'Alles gemischt, wie im Test', zettel: 'Das Wichtigste auf einer Seite' }[t.art] || [t.kurz ? 'Kurzfassung lesen' : 'Lesen', wPl(t.quiz, 'Frage', 'Fragen'), t.auf > 0 && wPl(t.auf, 'Aufgabe', 'Aufgaben')].filter(Boolean).join(', '));

/* ---------- Wege hinein ---------- */
function abVorbereiten(ids, { date = null, geteilt = false } = {}) {
  ids = ids.filter((id) => wFind(id)).slice(0, AB_MAX); if (!ids.length) return schnellWahl();
  const test = drTests().find((e) => fachOf(e.subject) === ids[0].split('/')[0]);
  Object.assign(pl, { ids, date: date || test?.date || iso(addDays(new Date(), 1)), geteilt, stufe: new Date().getHours() >= 21 ? 'schnell' : 'normal' });
  Object.assign(sn, { id: null, a: null, ab: null, liste: null, teil: 'plan', neu: true }); showView('schnell');
}
function abAusTest(e) {
  const ids = drThemen(e).filter(snPasst).map((a) => `${a.f}/${a.i}`);
  if (ids.length) abVorbereiten(ids, { date: e.date }); else { schnellWahl(fachOf(e.subject)); sn.datum = e.date; }
}
function abHub() { Object.assign(sn, { teil: 'abend', neu: true }); if (currentView === 'schnell') renderSchnell(true); else showView('schnell'); }
function abZurueck() {
  if (sn.teil === 'plan') { const { ids, date } = pl; schnellWahl(ids[0].split('/')[0], ids); sn.datum = date; return true; }
  if (sn.teil === 'abend') { showView('today'); return true; }
  if (sn.ab || AB_TEILE.includes(sn.teil)) { abHub(); return true; }
  return false;
}
// Karte auf „Heute“ und „Lernen“: [Titel, Text, Weg]
function abKarte() {
  if (!abGueltig() || !wk.index) return null;
  const fach = abFach(ab.ids);
  if (!ab.fertig) return ab.start >= iso(addDays(new Date(), -1)) ? [`Weiter mit ${fach}`, `Noch etwa ${abSumme(ab.teile)} Minuten.`, abHub] : null;
  if (ab.fertig === todayIso()) return [`${fach}: Plan geschafft`, 'Merkzettel ansehen oder noch eine Runde üben.', abHub];
  if (ab.frisch === todayIso()) return ab.date === todayIso() ? [`Viel Erfolg in ${fach}!`, 'Noch ein Blick auf den Merkzettel?', () => { abHub(); sn.teil = 'zettel'; renderSchnell(true); }] : null;
  return [`${fach}: kurz auffrischen`, `Drei Minuten, dann bist du wieder drin. Der Test ist ${abWann(ab.date)}.`, abFrisch];
}

/* ---------- Teilen: #schnell/plan/mathe.bruchrechnung.prozentrechnung/2027-01-12 ---------- */
function abPfad(ids, date) {
  const f = {}; ids.forEach((id) => { const [a, b] = id.split('/'); (f[a] = f[a] || []).push(b); });
  return `plan/${Object.entries(f).map(([a, l]) => [a, ...l].join('.')).join('~')}/${date}`;
}
const abHash = () => (abLink ? `plan/${abLink.roh}` : sn.teil === 'plan' && pl.ids.length ? abPfad(pl.ids, pl.date) : ab && (sn.ab || AB_TEILE.includes(sn.teil)) ? 'plan' : null);
function abOeffnen(themen, date) {
  if (!themen) { if (abGueltig()) abHub(); else schnellWahl(); return; }
  abLink = { ids: themen.split('~').flatMap((g) => { const [f, ...l] = g.split('.'); return l.map((i) => `${f}/${i}`); }), date, roh: [themen, date].filter(Boolean).join('/') };
  Object.assign(sn, { id: null, a: null, ab: null, liste: null, teil: 'wahl', wahl: [], fach: null, q: '', neu: true });
  if (wk.index) abLinkLesen(); showView('schnell');
}
// Erst wenn das Verzeichnis da ist, lässt sich prüfen, ob es die Themen aus dem Link gibt
function abLinkLesen() {
  const { ids: roh, date: d } = abLink; abLink = null;
  const ids = [...new Set(roh)].filter((id) => { const a = wFind(id); return a && snPasst(a); }).slice(0, AB_MAX);
  if (!ids.length) { toast('In diesem Link steckt kein Thema, das es hier gibt.'); return; }
  if (abGueltig() && ab.ids.length === ids.length && ids.every((id) => ab.ids.includes(id))) { sn.teil = 'abend'; return; }
  const gut = /^\d{4}-\d\d-\d\d$/.test(d || '') && !isNaN(parseIso(d)) && d >= todayIso() && daysBetween(todayIso(), d) < 366;
  Object.assign(pl, { ids, date: gut ? d : iso(addDays(new Date(), 1)), geteilt: true, stufe: 'normal' }); sn.teil = 'plan';
}
function abTeilen(ids, date) {
  const fach = wName(ids[0].split('/')[0]), tag = parseIso(date).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  shareText(`Lernplan ${fach}`, `${fach}-Test am ${tag}: ${ids.map((id) => wFind(id)?.t).filter(Boolean).join(', ')}. Hier ist ein Lernplan genau dafür, mit Probetest. Kostenlos und ohne Konto:`, `${APP_URL}#schnell/${abPfad(ids, date)}`, 'Text und Link kopiert');
}
const abTeilenKnopf = (ids, date) => el('button', { type: 'button', class: 'btn', onclick: () => abTeilen(ids, date) }, uiIcon('share'), 'An die Klasse schicken');

/* ---------- Seite 1: Plan ansehen und losgehen ---------- */
function abZeile(t, i, uhr, { an = false, auf } = {}) {
  const inhalt = [el('span', { class: 'ab-uhr' }, t.fertig ? uiIcon('check') : uhr), el('span', { class: 'ab-was' }, el('b', {}, abName(t)), el('small', {}, abSub(t))), el('span', { class: 'ab-min' }, t.fertig ? 'Fertig' : `${t.min} Min.`)];
  return el('li', { class: `${t.fertig ? 'fertig' : ''} ${an ? 'an' : ''}` }, auf ? el('button', { type: 'button', onclick: auf }, inhalt) : el('div', {}, inhalt));
}
function abListeHtml(teile, auf) { let m = 0; const an = teile.findIndex((t) => !t.fertig); return el('ol', { class: 'ab-zeit' }, teile.map((t, i) => { const z = abZeile(t, i, abUhr(m), { an: Boolean(auf) && i === an, auf: auf && !t.fertig ? () => auf(i) : null }); if (!t.fertig) m += t.min; return z; })); }
function abPlanSeite() {
  const { ids } = pl, fach = abFach(ids), neu = () => renderSchnell(), teile = abPlanen(ids, pl.stufe), spaet = new Date().getHours() >= 21 && daysBetween(todayIso(), pl.date) <= 1;
  const tage = [[iso(addDays(new Date(), 1)), 'Morgen'], [iso(addDays(new Date(), 2)), 'Übermorgen']], anders = !tage.some(([d]) => d === pl.date);
  const datum = el('input', { type: 'date', class: anders ? 'an' : '', value: pl.date, min: todayIso(), 'aria-label': 'Anderer Tag', onchange: (e) => { if (e.target.value >= todayIso()) { pl.date = e.target.value; neu(); } } });
  return [el('header', { class: 'sn-kopf ab-kopf' }, pl.geteilt && el('p', { class: 'ab-von' }, 'Diesen Lernplan hat dir jemand geschickt.'), el('h1', {}, `${fach}-Test ${abWann(pl.date)}`), el('p', {}, `Etwa ${abSumme(teile)} Minuten. Wenn du jetzt anfängst, bist du um ${abUhr(abSumme(teile))} Uhr fertig.`)),
    el('div', { class: 'ab-themen' }, ids.map((id) => el('button', { type: 'button', 'aria-label': `${wFind(id).t} entfernen`, onclick: () => { if (ids.length < 2) { abZurueck(); return; } pl.ids = ids.filter((x) => x !== id); neu(); } }, wFind(id).t, uiIcon('x'))), ids.length < AB_MAX && el('button', { type: 'button', class: 'dazu', onclick: abZurueck }, uiIcon('plus'), 'Thema')),
    el('h2', { class: 'ab-h' }, 'Wann ist der Test?'),
    el('div', { class: 'ab-tage' }, tage.map(([d, n]) => el('button', { type: 'button', class: d === pl.date ? 'an' : '', 'aria-pressed': String(d === pl.date), onclick: () => { pl.date = d; neu(); } }, n)), datum),
    el('h2', { class: 'ab-h' }, 'Wie gründlich?'),
    el('div', { class: 'ab-stufen' }, Object.entries(AB_STUFEN).map(([k, [n, s]]) => el('button', { type: 'button', class: k === pl.stufe ? 'an' : '', 'aria-pressed': String(k === pl.stufe), onclick: () => { pl.stufe = k; neu(); } }, el('b', {}, n), el('span', {}, `${abSumme(abPlanen(ids, k))} Min.`), el('small', {}, s)))),
    spaet && el('p', { class: 'ab-hinweis' }, uiIcon('moon'), 'Es ist schon spät. Mach lieber die kurze Runde und schlaf dann, im Schlaf merkt sich dein Kopf das Gelernte.'),
    el('div', { class: 'sn-fuss' }, el('button', { type: 'button', class: 'btn primary', onclick: abLos }, 'Los geht’s')),
    el('h2', { class: 'ab-h' }, 'So läuft es ab'), abListeHtml(teile), el('p', { class: 'ab-klein' }, 'Was im Check schon sitzt, fällt danach weg. Dann geht es schneller.'),
    el('section', { class: 'ab-klasse' }, el('div', {}, el('b', {}, 'Lernt zusammen'), el('span', {}, 'Schick den Plan in den Klassenchat. Wer den Link öffnet, kann sofort anfangen.')), abTeilenKnopf(ids, pl.date))];
}
function abLos() {
  const { ids, date, stufe } = pl, fach = abFach(ids), namen = ids.map((id) => wFind(id).t);
  // Der Test steht danach auch im Kalender. Gibt es ihn schon, bekommt er nur fehlende Themen dazu, wenn noch keine drinstehen
  ensureSubject(fach); const e = state.events.find((x) => DR_TESTS.includes(x.type) && x.date === date && fachOf(x.subject) === fachOf(fach));
  if (!e) state.events.push({ id: uid(), type: 'test', title: `Test ${fach}`, subject: fach, date, note: namen.join('\n') }); else if (!topicsOf(e).length) e.note = namen.join('\n');
  save();
  ab = { ids, date, stufe, start: todayIso(), teile: abPlanen(ids, stufe), vor: {}, nach: {}, war: {}, sek: 0, gezaehlt: 0, fertig: null, frisch: null };
  abMerken(); abStart(0);
}

/* ---------- Ein Teil des Plans ---------- */
function abStart(i) {
  const t = ab.teile[i];
  if (sn.lauf?.t === t && sn.liste && sn.n < sn.liste.length) { // mittendrin zurückgegangen: Was schon beantwortet ist, kommt nicht noch einmal
    sn.ab = t; sn.teil = 'ueben'; if (sn.fertigBis === sn.n) { sn.n++; if (sn.n >= sn.liste.length) snFertig(); }
    if (currentView === 'schnell') renderSchnell(true); else showView('schnell'); return;
  }
  Object.assign(sn, { ab: t, lauf: { t }, id: null, a: null, liste: null, erg: null, fertigBis: -1, n: 0, sek: 0, neu: true }); snTipp = Date.now();
  if (t.art === 'lernen') { sn.id = t.id; sn.a = abThemen[t.id] || null; }
  if (t.art === 'pause') sn.pause = Date.now() + 5 * 60000;
  sn.teil = t.art === 'lernen' ? 'lesen' : t.art === 'pause' || t.art === 'zettel' ? t.art : 'ueben';
  if (currentView === 'schnell') renderSchnell(true); else showView('schnell');
}
function abFrisch() {
  Object.assign(sn, { ab: { art: 'frisch' }, lauf: null, id: null, a: null, liste: null, erg: null, n: 0, sek: 0, teil: 'ueben', neu: true }); snTipp = Date.now();
  if (currentView === 'schnell') renderSchnell(true); else showView('schnell');
}
function abKopf(anteil) {
  const k = ab.teile.indexOf(sn.ab), name = sn.ab.art === 'frisch' ? 'Kurz auffrischen' : sn.ab.art === 'extra' ? 'Noch eine Runde' : abName(sn.ab);
  return el('div', { class: 'ab-lauf' }, el('p', {}, el('b', {}, name), k >= 0 && el('span', {}, `Teil ${k + 1} von ${ab.teile.length}`)), el('div', { class: 'ui-bar' }, el('i', { style: `width:${Math.round(anteil * 100)}%` })));
}
// Für wenig Zeit: der Kern des Themas statt des ganzen Textes
function abMerke(a) {
  const out = []; let zaun = false, box = null;
  for (const z of a.body.split('\n')) { if (/^```/.test(z)) zaun = !zaun; if (!zaun && /^> Merke:/.test(z)) out.push(box = [z]); else if (box && /^>/.test(z)) box.push(z); else box = null; }
  return out.map((b) => b.join('\n'));
}
const abPunkte = (karten) => karten.map(([q, x]) => `- **${q.replace(/\*\*/g, '')}**${/[?:!.]$/.test(q) ? ' ' : ': '}${x}`).join('\n');
const abKurzfassung = (a) => [a.kurz, ...abMerke(a), '## Das musst du wissen', abPunkte(a.karten)].join('\n\n');

/* ---------- Fragen auswählen ---------- */
const abKey = (id, q) => `${id}|${q}`;
function abPool(id, art) {
  const a = abThemen[id], l = art === 'quiz' ? thFragen(a).map((f) => ({ art, ...f })) : shuffle(a.aufgaben.slice()).map((x) => ({ art, ...x }));
  // Zuerst, was falsch war, dann Neues, zuletzt, was schon saß
  const rang = (x) => ({ 0: 0, 1: 2 }[ab.war[abKey(id, x.q)]] ?? 1);
  return l.map((x) => ({ ...x, von: id, id: abKey(id, x.q) })).sort((x, y) => rang(x) - rang(y));
}
// Reihum aus jedem Thema: Gemischt fühlt es sich schwerer an, bleibt aber besser hängen
function abReihum(ids, art, n) {
  const l = shuffle(ids.slice()).map((id) => abPool(id, art)), out = [];
  while (out.length < n && l.some((x) => x.length)) for (const x of l) if (x.length && out.length < n) out.push(x.shift());
  return out;
}
function abListe(t) {
  if (t.art === 'check') return abReihum(ab.ids, 'quiz', t.quiz);
  if (t.art === 'lernen') return [...abPool(t.id, 'quiz').slice(0, t.quiz), ...abPool(t.id, 'aufgabe').slice(0, t.auf)];
  if (t.art === 'frisch') { const l = ab.ids.flatMap((id) => [...abPool(id, 'quiz'), ...abPool(id, 'aufgabe')].filter((x) => ab.war[x.id] === 0)).slice(0, 8); return l.length > 2 ? shuffle(l) : [...l, ...abReihum(ab.ids, 'quiz', 8).filter((x) => !l.some((y) => y.id === x.id))].slice(0, 5); }
  return shuffle([...abReihum(ab.ids, 'quiz', t.quiz), ...abReihum(ab.ids, 'aufgabe', t.auf)]);
}

/* ---------- Teil geschafft ---------- */
function abTeilFertig() {
  const t = sn.ab, je = {};
  for (const { x, gut } of sn.erg || []) { ab.war[x.id] = gut ? 1 : 0; const p = je[x.von] = je[x.von] || [0, 0]; p[1]++; if (gut) p[0]++; }
  if (sn.erg?.length) track('quiz', sn.erg.length);
  ab.sek += sn.sek; const min = Math.floor(ab.sek / 60) - ab.gezaehlt; if (min > 0) { track('focusMin', min); ab.gezaehlt += min; }
  t.fertig = true;
  if (t.art === 'check') { ab.vor = je; ab.teile = [t, ...abPlanen(ab.ids, ab.stufe, je).slice(1)]; }
  if (t.art === 'probe' || t.art === 'extra') ab.nach = je;
  if (t.art === 'frisch') ab.frisch = todayIso();
  Object.assign(sn, { ab: null, lauf: null, id: null, a: null, liste: null, teil: 'abend' });
  if (!ab.fertig && ab.teile.every((x) => x.fertig)) abSchluss();
  abMerken(); save();
}
function abWeiter() { abTeilFertig(); renderSchnell(true); }
function abSchluss() {
  ab.fertig = todayIso();
  // Auf „Heute“ ist das Lernen für diesen Test damit für heute abgehakt
  const e = state.events.find((x) => DR_TESTS.includes(x.type) && x.date === ab.date && fachOf(x.subject) === ab.ids[0].split('/')[0]);
  if (e && !(e.learned || []).includes(ab.fertig)) e.learned = [...(e.learned || []), ab.fertig];
  for (const id of ab.ids) { const w = abStand(id); if (w != null) wRate(id, w); }
  if (typeof sfx === 'function') sfx('win');
}
// Wie sicher sitzt ein Thema? 2 sitzt, 1 fast, 0 noch nicht. Es zählt die letzte Antwort auf jede Frage
function abStand(id) {
  const l = Object.entries(ab.war).filter(([k]) => k.startsWith(`${id}|`)).map(([, v]) => v); if (!l.length) return null;
  const g = l.reduce((a, b) => a + b, 0) / l.length; return g === 1 ? 2 : g >= 0.6 ? 1 : 0;
}
const AB_STAND = ['Noch unsicher', 'Fast sicher', 'Sitzt'];

/* ---------- Seite 2: Wo stehe ich? ---------- */
function abUebersicht() {
  const fach = abFach(ab.ids); if (ab.fertig) return abErgebnis(fach);
  const i = ab.teile.findIndex((t) => !t.fertig), t = ab.teile[i], rest = abSumme(ab.teile), nachCheck = i === 1 && Object.keys(ab.vor).length > 0;
  const sitzt = ab.ids.filter((id) => abAnteil(ab.vor[id]) === 1), los = { check: 'Check starten', pause: 'Pause machen', probe: 'Probetest starten', zettel: 'Merkzettel ansehen' }[t.art] || `Weiter mit: ${abName(t)}`;
  const satz = !nachCheck ? '' : sitzt.length === ab.ids.length ? 'Stark, alles richtig. Du kannst direkt in den Probetest.' : sitzt.length ? `Schon sicher: ${sitzt.map((id) => wFind(id).t).join(', ')}. Das kommt erst im Probetest wieder.` : ab.ids.length > 1 ? 'Jetzt weiß dein Plan, womit du anfangen solltest: mit dem, was dir am schwersten fällt.' : 'Jetzt schauen wir uns das Thema in Ruhe an.';
  return [el('header', { class: 'sn-kopf' }, el('h1', {}, `${fach}-Test ${abWann(ab.date)}`), el('p', {}, `Noch etwa ${rest} Minuten, fertig um ${abUhr(rest)} Uhr.`)),
    satz && el('p', { class: 'ab-hinweis' }, satz), abListeHtml(ab.teile, abStart),
    el('div', { class: 'sn-fuss' }, el('button', { type: 'button', class: 'btn primary', onclick: () => abStart(i) }, los)),
    el('div', { class: 'ab-unten' }, i > 0 && el('button', { type: 'button', class: 'nc-link', onclick: () => { abSchluss(); abMerken(); save(); renderSchnell(true); } }, 'Für heute reicht es'), el('button', { type: 'button', class: 'nc-link', onclick: () => abTeilen(ab.ids, ab.date) }, 'An die Klasse schicken'))];
}
function abErgebnis(fach) {
  const summe = (o) => Object.values(o).reduce((m, p) => [m[0] + p[0], m[1] + p[1]], [0, 0]), v = summe(ab.vor), n = summe(ab.nach), wackelt = Object.values(ab.war).filter((x) => x === 0).length, min = Math.round(ab.sek / 60);
  const gut = n[1] ? n[0] / n[1] : 0, morgen = daysBetween(todayIso(), ab.date) > 0;
  const balken = (t, p) => p[1] > 0 && el('div', { class: 'ab-balken' }, el('span', {}, t), el('div', { class: 'ui-bar' }, el('i', { style: `width:${Math.round(100 * p[0] / p[1])}%` })), el('b', {}, `${p[0]} von ${p[1]}`));
  return [el('header', { class: 'ab-ende' }, el('div', {}, el('h1', {}, !n[1] ? 'Für heute reicht es.' : gut >= 0.8 ? 'Du bist bereit.' : gut >= 0.5 ? 'Gut vorangekommen.' : 'Der Anfang ist gemacht.'), el('p', {}, `${fach}-Test ${abWann(ab.date)}.${min > 0 ? ` Du hast ${wPl(min, 'Minute', 'Minuten')} gelernt.` : ''}`)), nicoBild(gut >= 0.8 ? 'jubelt' : 'daumen')),
    el('div', { class: 'ab-vergleich' }, balken('Check', v), balken('Probetest', n)),
    el('ul', { class: 'ab-stand' }, ab.ids.map((id) => { const s = abStand(id); return el('li', {}, el('button', { type: 'button', onclick: () => themaAuf(wFind(id)) }, el('i', { class: `s${s ?? 0}`, 'aria-hidden': 'true' }), el('b', {}, wFind(id).t), el('span', {}, s == null ? 'Noch nicht geübt' : AB_STAND[s]))); })),
    morgen && el('p', { class: 'ab-hinweis' }, uiIcon('sun'), wackelt > 0 ? `Morgen wartet auf „Heute“ eine kurze Runde mit ${wackelt === 1 ? 'der Frage, die' : `den ${wackelt} Fragen, die`} noch nicht ${wackelt === 1 ? 'saß' : 'saßen'}.` : 'Morgen wartet auf „Heute“ eine kurze Runde zum Auffrischen.'),
    el('div', { class: 'sn-fuss' }, el('button', { type: 'button', class: 'btn', onclick: () => { Object.assign(sn, { ab: null, teil: 'zettel' }); renderSchnell(true); } }, 'Merkzettel'), el('button', { type: 'button', class: `btn ${gut < 0.8 ? 'primary' : ''}`, onclick: abExtra }, n[1] ? 'Neuer Probetest' : 'Probetest')),
    el('section', { class: 'ab-klasse' }, el('div', {}, el('b', {}, 'Hilf deiner Klasse'), el('span', {}, 'Schick den Plan in den Klassenchat. Wer den Link öffnet, kann sofort anfangen.')), abTeilenKnopf(ab.ids, ab.date)),
    el('div', { class: 'ab-unten' }, el('button', { type: 'button', class: 'nc-link', onclick: () => schnellWahl() }, 'Plan für einen anderen Test'))];
}
function abExtra() {
  const { quiz, auf } = abPlanen(ab.ids, ab.stufe).find((t) => t.art === 'probe');
  Object.assign(sn, { ab: { art: 'extra', quiz, auf }, lauf: null, liste: null, erg: null, n: 0, sek: 0, teil: 'ueben' }); snTipp = Date.now(); renderSchnell(true);
}

/* ---------- Pause und Merkzettel ---------- */
const abPauseText = () => { const s = Math.max(0, Math.ceil((sn.pause - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
setInterval(() => { const z = sn.teil === 'pause' && currentView === 'schnell' && $('#ab-pause'); if (!z || z.textContent === abPauseText()) return; z.textContent = abPauseText(); if (sn.pause <= Date.now() && typeof sfx === 'function') sfx('win'); }, 500);
function abPause() {
  return [abKopf(0), el('div', { class: 'ab-pause' }, nicoBild('schlaeft'), el('b', { id: 'ab-pause' }, abPauseText()), el('h1', {}, 'Kurz Pause'), el('p', {}, 'Steh auf, trink etwas und schau aus dem Fenster. Das Handy darf liegen bleiben.')), el('div', { class: 'sn-fuss' }, el('button', { type: 'button', class: 'btn primary', onclick: abWeiter }, 'Weiterlernen'))];
}
function abZettel() {
  const teil = (id) => {
    const a = abThemen[id], m = abMerke(a), offen = a.karten.filter(([q]) => ab.war[abKey(id, q)] === 0), body = el('div', { class: 'w-body' });
    const rest = a.karten.filter((k) => !offen.includes(k)).slice(0, m.length ? 2 : 4);
    body.append(...wHtml([...m, abPunkte(rest), offen.length ? `### Das saß noch nicht\n\n${abPunkte(offen)}` : ''].filter(Boolean).join('\n\n')));
    return el('section', {}, el('h2', {}, a.titel), body);
  };
  return [sn.ab && abKopf(1), el('header', { class: 'sn-kopf' }, el('h1', {}, `Merkzettel ${abFach(ab.ids)}`), el('p', { class: 'ab-nurschirm' }, 'Schreib ihn mit der Hand ab, am besten in eigenen Worten. Dabei bleibt am meisten hängen.')),
    el('div', { class: 'ab-zettel' }, ab.ids.map(teil)),
    el('div', { class: 'sn-fuss' }, el('button', { type: 'button', class: 'btn', onclick: () => print() }, uiIcon('printer'), 'Drucken'), el('button', { type: 'button', class: 'btn primary', onclick: () => (sn.ab ? abWeiter() : abHub()) }, 'Fertig'))];
}
const abZeigen = () => (sn.teil === 'plan' ? abPlanSeite() : sn.teil === 'pause' ? abPause() : sn.teil === 'zettel' ? abZettel() : abUebersicht());

if (['today', 'wissen'].includes(currentView)) render();
