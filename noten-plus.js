/* NextClassmate – mehr aus den Noten (Premium): „Was wäre wenn“, Ziel-Schnitt und Noten-Bericht als PDF.
   Gerechnet wird überall mit subjectAverage aus app.js, damit jede Zahl zur Notenansicht passt. Alles läuft auf dem Gerät, auch das PDF.
   Ohne Premium (hatPremium in config.js) öffnen die drei Zeilen die Vorschau aus premium.js. Der kleine Rechner „Welche Note brauche ich?“ im Fach bleibt gratis. */
'use strict';

/* ---------- Rechnen ---------- */
const npWerte = (scale) => (scale === 'punkte' ? Array.from({ length: 16 }, (_, i) => String(15 - i)) : [...NOTEN_VALUES]);
const npZahl = (v, scale) => (scale === 'punkte' ? Number(v) : notenToNumber(v));
// Verglichen wird, was auch angezeigt wird: Bei Noten zwei Stellen, bei Punkten eine
const npRund = (n, scale) => (scale === 'punkte' ? Math.round(n * 10) / 10 : Math.round(n * 100) / 100);
const npGenug = (n, ziel, scale) => (scale === 'punkte' ? npRund(n, scale) >= ziel : npRund(n, scale) <= ziel);
const npNeu = (subject, value, kind, scale) => ({ subject, value, kind, scale });
// Schnitt in jedem Fach und insgesamt, auf Wunsch mit ausgedachten Noten dazu
function npStand(dazu = []) {
  const noten = [...state.grades, ...dazu], faecher = {};
  for (const name of new Set([...gradeSubjects(), ...dazu.map((g) => g.subject)])) { const a = subjectAverage(name, noten).avg; if (a != null) faecher[name] = a; }
  return { faecher, alle: mean(Object.values(faecher)) };
}
// Zählt diese Notenart im Fach gar nicht, wird mit der anderen gerechnet
const npArt = (fach, kind) => { const w = weightFor(fach); return kind === 'schriftlich' ? (w ? kind : 'muendlich') : (w < 100 ? kind : 'schriftlich'); };
// Die schwächste Note, mit der das Fach sein Ziel erreicht, wenn sie n-mal kommt. null: Damit geht es nicht
function npFachNote(fach, ziel, kind, n) {
  const scale = gradeScale(), art = npArt(fach, kind);
  return npWerte(scale).reverse().find((v) => npGenug(subjectAverage(fach, [...state.grades, ...Array(n).fill(npNeu(fach, v, art, scale))]).avg, ziel, scale)) ?? null;
}
// Plan für den Gesamtschnitt: Jedes Fach hält erst einmal seinen Stand. Dann wird immer dort eine Stufe mehr verlangt,
// wo sie dem Schnitt am meisten bringt und am wenigsten über dem liegt, was man in dem Fach sonst schreibt
function npPlan(ziel, kind, n) {
  const scale = gradeScale(), werte = npWerte(scale).reverse(), jetzt = npStand(), namen = Object.keys(jetzt.faecher);
  const mit = (f, i) => subjectAverage(f, [...state.grades, ...Array(n).fill(npNeu(f, werte[i], npArt(f, kind), scale))]).avg;
  const bestens = scale === 'punkte' ? 15 : werte.indexOf('1'); // eine 1+ verlangt der Plan nie
  const l = namen.map((name) => {
    const avg = jetzt.faecher[name], schnitt = werte.map((_, i) => mit(name, i));
    let i = schnitt.findIndex((x) => goodness(x, scale) >= goodness(avg, scale) - 1e-9); if (i < 0) i = werte.length - 1;
    return { name, avg, schnitt, i, start: i, ende: Math.max(i, bestens) };
  });
  const gesamt = () => mean(l.map((x) => x.schnitt[x.i]));
  const muehe = (x, i) => Math.max(0, goodness(npZahl(werte[i], scale), scale) - goodness(x.avg, scale)) ** 2;
  while (!npGenug(gesamt(), ziel, scale)) {
    const frei = l.filter((x) => x.i < x.ende); if (!frei.length) return null;
    const wert = (x) => (goodness(x.schnitt[x.i + 1], scale) - goodness(x.schnitt[x.i], scale)) / (muehe(x, x.i + 1) - muehe(x, x.i) + 0.004);
    frei.reduce((a, b) => (wert(b) > wert(a) ? b : a)).i++;
  }
  return { alle: gesamt(), faecher: l.map((x) => ({ name: x.name, avg: x.avg, note: werte[x.i], danach: x.schnitt[x.i], mehr: x.i > x.start })) };
}
// Ziele stehen getrennt für Noten und Punkte in den Einstellungen, '' ist der Schnitt aus allen Fächern
const npZiel = (fach = '') => state.gradeSettings.ziele?.[gradeScale()]?.[fach] ?? null;
function npZielSetzen(fach, wert) {
  const scale = gradeScale(), z = { ...state.gradeSettings.ziele?.[scale] };
  if (wert == null) delete z[fach]; else z[fach] = wert;
  state.gradeSettings.ziele = { ...state.gradeSettings.ziele, [scale]: z }; save();
}
const npFehlt = (avg, ziel, scale) => fmtAvg(Math.abs(npRund(avg, scale) - ziel), scale);

/* ---------- Fenster ---------- */
const npDlgs = [];
function npDialog(titel, klasse, inhalt) {
  const dlg = el('dialog', { class: `np ${klasse}`, 'aria-labelledby': `np-t${npDlgs.length}` });
  dlg.append(el('div', { class: 'np-kopf' }, el('h2', { id: `np-t${npDlgs.length}` }, titel), el('button', { type: 'button', class: 'nc-icon', 'aria-label': 'Schließen', onclick: () => dlg.close() }, uiIcon('x'))), inhalt);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { npDlgs.splice(npDlgs.indexOf(dlg), 1); dlg.remove(); });
  npDlgs.push(dlg); document.body.append(dlg); dlg.showModal(); dlg.scrollTop = 0;
  return dlg;
}
const npWahl = (name, werte, an, tun) => el('div', { class: 'segmented', role: 'group', 'aria-label': name }, werte.map(([k, t]) => el('button', { type: 'button', class: k === an() ? 'active' : '', 'aria-pressed': String(k === an()), onclick: (e) => {
  tun(k); $$('button', e.currentTarget.parentNode).forEach((b, i) => { b.classList.toggle('active', werte[i][0] === an()); b.setAttribute('aria-pressed', String(werte[i][0] === an())); });
} }, t)));
const npFach = (faecher, an, tun, alle) => el('label', { class: 'np-feld' }, el('span', {}, 'Fach'), el('select', { onchange: (e) => tun(e.target.value) }, alle && el('option', { value: '', selected: an === '' }, 'Alle Fächer'), faecher.map((f) => el('option', { value: f, selected: f === an }, f))));
const NP_ARTEN = [['schriftlich', 'Schriftlich'], ['muendlich', 'Mündlich']];
const npKlasse = (vor, nach, scale) => { const d = vor == null ? 0 : goodness(npRund(nach, scale), scale) - goodness(npRund(vor, scale), scale); return Math.abs(d) < 1e-9 ? '' : d > 0 ? 'gut' : 'ab'; };

/* ---------- Was wäre wenn ---------- */
function npWennAuf(fach) {
  const scale = gradeScale(), faecher = gradeSubjects(), mitNoten = faecher.filter((f) => subjectAverage(f).avg != null);
  let wahl = fach || mitNoten[0] || faecher[0], art = 'schriftlich', neu = [];
  const oben = el('div', { class: 'np-erg', 'aria-live': 'polite' }), liste = el('div', { class: 'np-neu' }), noten = el('div', { class: 'np-noten', role: 'group', 'aria-label': 'Note ausprobieren' });
  const zahl = (name, vor, nach) => el('div', { class: 'np-zahl' }, el('span', {}, name), el('div', {}, neu.length > 0 && el('s', { 'aria-label': `vorher ${fmtAvg(vor, scale)}` }, fmtAvg(vor, scale)), el('b', { class: neu.length ? npKlasse(vor, nach, scale) : '' }, fmtAvg(nach, scale))));
  const zeig = () => {
    const vor = npStand(), nach = npStand(neu);
    oben.replaceChildren(zahl(wahl, vor.faecher[wahl], nach.faecher[wahl]), zahl('Alle Fächer', vor.alle, nach.alle));
    liste.replaceChildren(...(neu.length ? [...neu.map((g, i) => el('button', { type: 'button', class: 'np-chip', 'aria-label': `${g.subject} ${g.value} wegnehmen`, onclick: () => { neu.splice(i, 1); zeig(); } }, el('span', {}, g.subject), g.value, uiIcon('x'))), el('button', { type: 'button', class: 'nc-link', onclick: () => { neu = []; zeig(); } }, 'Alle weg')]
      : [el('p', {}, 'Tippe auf eine Note. Du kannst auch mehrere ausprobieren.')]));
    noten.replaceChildren(...npWerte(scale).map((v) => {
      const a = npStand([...neu, npNeu(wahl, v, art, scale)]).faecher[wahl];
      return el('button', { type: 'button', 'aria-label': `${v}, dann ${wahl} ${fmtAvg(a, scale)}`, onclick: () => { neu.push(npNeu(wahl, v, art, scale)); buzz(8); zeig(); $$('button', noten)[npWerte(scale).indexOf(v)].focus({ preventScroll: true }); } }, el('b', {}, v), el('small', { class: npKlasse(nach.faecher[wahl], a, scale) }, fmtAvg(a, scale)));
    }));
  };
  zeig();
  npDialog('Was wäre wenn?', 'np-wenn', el('div', { class: 'np-in' }, oben, liste,
    el('div', { class: 'np-zwei' }, npFach(faecher, wahl, (f) => { wahl = f; zeig(); }), npWahl('Art der Note', NP_ARTEN, () => art, (k) => { art = k; zeig(); })),
    noten, el('p', { class: 'np-klein' }, `Unter jeder Note steht der Schnitt, den du dann in dem Fach hättest. Hier wird nichts eingetragen.`)));
}

/* ---------- Ziel-Schnitt ---------- */
function npVorschlag(avg, scale) {
  if (scale === 'punkte') return avg == null ? 10 : Math.min(15, Math.floor(avg * 2 + 1.5) / 2);
  return avg == null ? 2 : Math.max(1, Math.round((Math.ceil(avg * 10 - 1e-9) - 2)) / 10);
}
function npZielAuf(fach = '') {
  const scale = gradeScale(), punkte = scale === 'punkte', schritt = punkte ? 0.5 : 0.1, faecher = gradeSubjects().filter((f) => subjectAverage(f).avg != null);
  const jetzt = () => (fach ? subjectAverage(fach).avg : npStand().alle);
  let ziel = npZiel(fach) ?? npVorschlag(jetzt(), scale), art = 'schriftlich', n = 1;
  if (fach && !faecher.includes(fach)) faecher.push(fach);
  const zahl = el('b', { class: 'np-z', role: 'status' }), stand = el('div', { class: 'np-stand' }), plan = el('div', { class: 'np-plan' }), knopf = el('div', { class: 'np-knopf' });
  const um = (d) => { ziel = Math.min(punkte ? 15 : 6, Math.max(punkte ? 0 : 1, Math.round((ziel + d * schritt) * 10) / 10)); zeig(); };
  const zielText = () => ziel.toLocaleString('de-DE', { minimumFractionDigits: 1 });
  const mal = () => (n === 1 ? 'Nächste Note' : `${n} Noten, je`);
  const zeile = (name, sub, note, klasse = '') => el('li', { class: klasse }, el('span', { class: 'np-fach' }, name && el('i', { style: `--c:${subjectColor(name)}` }), el('span', {}, el('b', {}, name), el('small', {}, sub))), el('span', { class: 'np-min' }, el('small', {}, mal()), el('b', {}, note)));
  function fachPlan(avg) {
    if (avg != null && npGenug(avg, ziel, scale)) {
      const v = npFachNote(fach, ziel, art, n);
      return [el('h3', {}, 'Ziel erreicht'), el('p', {}, v === npWerte(scale).at(-1) ? 'Das bleibt so, egal welche Note jetzt kommt.' : `Damit es so bleibt, brauchst du ${n === 1 ? 'als Nächstes mindestens' : `in den nächsten ${n} Noten jeweils mindestens`} ${punkte ? `${v} ${v === '1' ? 'Punkt' : 'Punkte'}` : `eine ${v}`}.`)];
    }
    const wege = [1, 2, 3, 4].map((k) => [k, npFachNote(fach, ziel, art, k)]), moeglich = wege.filter(([, v]) => v != null);
    if (!moeglich.length) return [el('h3', {}, 'Das ist gerade weit weg'), el('p', {}, `Auch mit vier ${art === 'schriftlich' ? 'schriftlichen' : 'mündlichen'} Bestnoten klappt ${zielText()} noch nicht. Nimm dir erst ein Zwischenziel vor.`)];
    return [el('h3', {}, 'Das brauchst du'), el('ul', { class: 'np-wege' }, wege.map(([k, v]) => el('li', { class: v == null ? 'aus' : '' }, el('span', {}, k === 1 ? 'Mit 1 Note' : `Mit ${k} Noten`), el('b', {}, v == null ? 'reicht nicht' : `${k > 1 ? 'je ' : ''}${v}${punkte ? (v === '1' ? ' Punkt' : ' Punkte') : ''}`)))),
      el('p', { class: 'np-klein' }, 'Das sind die Noten, die du mindestens brauchst.')];
  }
  function allePlan(avg) {
    const p = npPlan(ziel, art, n);
    if (npGenug(avg, ziel, scale)) return [el('h3', {}, 'Ziel erreicht'), el('p', {}, 'Halte deinen Stand, oder nimm dir mehr vor.')];
    if (!p) {
      const k = [2, 3, 4].find((x) => x > n && npPlan(ziel, art, x));
      return [el('h3', {}, 'Das ist gerade weit weg'), el('p', {}, k ? `Mit ${n === 1 ? 'einer Note' : `${n} Noten`} pro Fach klappt ${zielText()} noch nicht, mit ${k} schon.` : `Auch mit vier Bestnoten in jedem Fach klappt ${zielText()} noch nicht. Nimm dir erst ein Zwischenziel vor.`),
        k && el('button', { type: 'button', class: 'btn', onclick: () => { n = k; zeig(true); } }, `Mit ${k} Noten rechnen`)].filter(Boolean);
    }
    const mehr = p.faecher.filter((f) => f.mehr).sort((a, b) => goodness(b.danach, scale) - goodness(b.avg, scale) - goodness(a.danach, scale) + goodness(a.avg, scale)), rest = p.faecher.filter((f) => !f.mehr);
    return [el('h3', {}, 'So könntest du es schaffen'), el('ul', { class: 'np-liste' }, mehr.map((f) => zeile(f.name, `${fmtAvg(f.avg, scale)}, danach ${fmtAvg(f.danach, scale)}`, f.note))),
      rest.length > 0 && el('p', { class: 'np-klein' }, `${rest.length === 1 ? `In ${rest[0].name}` : `In ${rest.length} weiteren Fächern`} reicht es, wenn du deinen Stand hältst.`),
      el('p', { class: 'np-klein' }, 'Das ist ein Vorschlag. Bist du in einem Fach besser, brauchst du woanders weniger.')].filter(Boolean);
  }
  const anzahl = el('div', {});
  function zeig(neuAnzahl) {
    const avg = jetzt(), alt = npZiel(fach), da = avg != null && npGenug(avg, ziel, scale);
    zahl.textContent = zielText();
    const g = avg == null ? 0 : goodness(avg, scale), z = goodness(ziel, scale);
    stand.replaceChildren(el('div', { class: `np-bahn ${da ? 'da' : ''}`, 'aria-hidden': 'true' }, el('i', { style: `width:${Math.max(2, Math.min(1, g) * 100)}%` }), el('u', { style: `left:${Math.min(1, z) * 100}%` })),
      el('p', {}, avg == null ? 'In diesem Fach hast du noch keine Note.' : da ? `Du stehst bei ${fmtAvg(avg, scale)}.` : `Du stehst bei ${fmtAvg(avg, scale)}. Es fehlen noch ${npFehlt(avg, ziel, scale)}.`));
    plan.replaceChildren(...(fach ? fachPlan(avg) : allePlan(avg)));
    anzahl.hidden = !!fach && !da;
    if (neuAnzahl || !anzahl.firstChild) anzahl.replaceChildren(el('span', { class: 'np-name' }, 'So viele Noten kommen noch in jedem Fach'), npWahl('So viele Noten kommen noch', [1, 2, 3, 4].map((k) => [k, String(k)]), () => n, (k) => { n = k; zeig(); }));
    anzahl.firstChild.textContent = fach ? 'So viele Noten kommen noch' : 'So viele Noten kommen noch in jedem Fach';
    knopf.replaceChildren(alt === ziel ? el('p', { class: 'np-gemerkt' }, uiIcon('check'), 'Als Ziel gespeichert') : el('button', { type: 'button', class: 'btn primary', onclick: () => { npZielSetzen(fach, ziel); npNeuZeichnen(); zeig(); toast(`Ziel ${zielText()} gespeichert`); } }, alt == null ? 'Als Ziel speichern' : 'Neues Ziel speichern'),
      ...(alt == null ? [] : [el('button', { type: 'button', class: 'nc-link', onclick: () => { npZielSetzen(fach, null); npNeuZeichnen(); zeig(); toast('Ziel gelöscht'); } }, 'Ziel löschen')]));
  }
  zeig();
  npDialog('Ziel-Schnitt', 'np-ziel', el('div', { class: 'np-in' }, npFach(faecher, fach, (f) => { fach = f; ziel = npZiel(fach) ?? npVorschlag(jetzt(), scale); zeig(); }, true),
    el('div', { class: 'np-stell' }, el('button', { type: 'button', 'aria-label': 'Ziel kleiner', onclick: () => um(-1) }, uiIcon('minus')), el('div', {}, zahl, el('span', {}, punkte ? 'Punkte sind dein Ziel' : 'ist dein Ziel')), el('button', { type: 'button', 'aria-label': 'Ziel größer', onclick: () => um(1) }, uiIcon('plus'))),
    stand, el('div', {}, el('span', { class: 'np-name' }, 'Die nächsten Noten sind'), npWahl('Art der nächsten Noten', NP_ARTEN, () => art, (k) => { art = k; zeig(); })), anzahl, plan, knopf));
}

/* ---------- In der Notenansicht ---------- */
const NP_ZEILEN = [
  ['wenn', 'flask-conical', 'Was wäre wenn?', () => 'Probier aus, was eine Note mit deinem Schnitt macht', () => npWennAuf()],
  ['ziel', 'target', 'Ziel-Schnitt', (frei) => {
    const z = frei ? npZiel() : null, scale = gradeScale(), avg = z == null ? null : npStand().alle; if (z == null || avg == null) return 'Sieh, welche Noten du für dein Ziel brauchst';
    return npGenug(avg, z, scale) ? `Ziel ${fmtAvg(z, scale)} erreicht` : `Ziel ${fmtAvg(z, scale)}, es fehlen noch ${npFehlt(avg, z, scale)}`;
  }, () => npZielAuf()],
  ['bericht', 'file-text', 'Noten-Bericht', () => 'Alle Noten als PDF, zum Beispiel für deine Eltern', () => npBerichtAuf()],
];
const npZeile = ([k, icon, titel, text, auf], frei) => el('button', { type: 'button', class: 'ui-row', onclick: () => (hatPremium() ? auf() : premiumAuf(k)) }, uiIcon(icon), el('span', { class: 'ui-row-t' }, el('b', {}, titel), el('small', {}, text(frei))), frei ? uiIcon('chevron-right', 'ui-chev') : pmZeichen());
function npZeigen() {
  const box = $('#grades-plus'), da = MIT_PREMIUM && npStand().alle != null, frei = da && hatPremium();
  box.hidden = !da;
  box.replaceChildren(...(da ? NP_ZEILEN.map((z) => npZeile(z, frei)) : []));
}
// Im Fach selbst nur mit Premium, dort soll nichts von den eigenen Noten ablenken
function npImFach(fach) {
  const box = $('#g-plus'), da = MIT_PREMIUM && hatPremium(); box.hidden = !da; if (!da) return;
  const scale = gradeScale(), z = npZiel(fach), avg = subjectAverage(fach).avg;
  const zeile = (icon, t, s, auf) => el('button', { type: 'button', class: 'ui-row', onclick: auf }, uiIcon(icon), el('span', { class: 'ui-row-t' }, el('b', {}, t), s && el('small', {}, s)), uiIcon('chevron-right', 'ui-chev'));
  box.replaceChildren(zeile('flask-conical', 'Was wäre wenn?', '', () => npWennAuf(fach)),
    zeile('target', z == null ? 'Ziel für dieses Fach' : `Ziel ${fmtAvg(z, scale)}`, z == null || avg == null ? '' : npGenug(avg, z, scale) ? 'Erreicht' : `Es fehlen noch ${npFehlt(avg, z, scale)}`, () => npZielAuf(fach)));
}
function npNeuZeichnen() { if (currentView === 'grades') renderGrades(); if (dlgGrades.open) npImFach(gradeSubject); }

/* ---------- Beispielbilder für „Premium kommt bald“ ---------- */
function npBildWenn() {
  return `<g class="alt"><text x="112" y="122">2,3</text><path d="M66 108H158"/></g><path class="pfeil" d="M184 105H222M210 92L223 105L210 118"/><text class="neu" x="298" y="126">2,0</text>
    <g class="note"><rect x="82" y="22" width="60" height="42" rx="10"/><text x="112" y="52">1</text></g>`;
}
function npBildZiel() {
  return `<path class="ziel" d="M30 58H370"/><path class="zug" pathLength="1" style="--lang:1.5s" d="M34 166C80 160 100 128 146 134S214 112 250 92S310 66 342 58"/><circle class="punkt" cx="342" cy="58" r="9"/><g class="fahne"><rect x="36" y="22" width="86" height="28" rx="8"/><text x="79" y="42">Ziel 1,8</text></g>`;
}
function npBildBericht() {
  const f = [['Mathe', '2,0', '#2563eb'], ['Deutsch', '2,3', '#dc2626'], ['Englisch', '1,5', '#15803d'], ['Bio', '1,8', '#ea580c']];
  return `<g transform="rotate(-3 200 120)"><rect class="blatt" x="106" y="22" width="188" height="230" rx="6"/><text class="h" x="126" y="54">Noten-Bericht</text>
    ${f.map(([n, z, c], i) => `<g class="zeile" style="--n:${i}"><path d="M126 ${74 + i * 30}H274"/><circle cx="131" cy="${91 + i * 30}" r="4.5" fill="${c}"/><text x="144" y="${96 + i * 30}">${n}</text><text class="z" x="274" y="${96 + i * 30}">${z}</text></g>`).join('')}</g>`;
}
Object.assign(PREMIUM, {
  wenn: { name: 'Was wäre wenn?', kurz: 'Was wenn', icon: 'flask-conical', bild: npBildWenn, text: 'Tippe auf eine Note und sieh sofort, was sie mit deinem Schnitt macht, im Fach und insgesamt.' },
  ziel: { name: 'Dein Ziel-Schnitt', kurz: 'Ziel', icon: 'target', bild: npBildZiel, text: 'Sag, welchen Schnitt du willst. Die App rechnet aus, welche Noten du in welchem Fach dafür brauchst.' },
  bericht: { name: 'Noten-Bericht als PDF', kurz: 'Bericht', icon: 'file-text', bild: npBildBericht, text: 'Alle Fächer, dein Verlauf und jede Note auf einem sauberen Blatt, zum Beispiel für deine Eltern.' },
});

if (currentView === 'grades') renderGrades();
