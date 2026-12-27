/* NextClassmate – Lernplan: die Übersicht, wenn der Plan läuft. Oben der Weg zum Test als Spielfeld, darunter was heute dran ist und die nächsten Tage.
   Gerechnet wird in lernplan.js, eingegeben in lernplan-neu.js. Aussehen in lernplan.css. */
'use strict';

let lpWahl = '', lpMehr = false, lpBild = ''; // gezeigter Test, alle Tage aufgeklappt, welcher Weg schon aufgebaut wurde
const lpTagName = (t, heute) => { const n = daysBetween(heute, t); return n === 0 ? 'Heute' : n === 1 ? 'Morgen' : parseIso(t).toLocaleDateString('de-DE', { weekday: 'long' }); };
const lpDatum = (t) => parseIso(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
const lpSumme = (l = []) => l.reduce((n, a) => n + a.min, 0);
const lpArt = (a) => (a.von > 1 ? `${a.runde}. Mal üben` : LP_ART[a.art]);
// Was genau dran ist: erst lesen, dann abwechselnd Quiz und Aufgaben, zum Schluss das große Quiz. Danach richtet sich auch die Lernrunde
const lpEigene = (e, t) => e.karten?.[t] || [];
const lpModus = (a) => (a.art === 'wdh' ? 'Großes Quiz' : a.art === 'lernen' ? (a.z ? 'Lesen' : 'Nachlesen') : a.z ? (a.runde % 2 ? 'Quiz' : 'Aufgaben') : lpEigene(a.e, a.t).length ? 'Abfragen' : 'Üben');
const lpTitel = (a) => `${lpModus(a)}: ${a.t}`;
const lpWas = (e) => EVENT_TYPES[e.type] || 'Test';
const lpName = (e) => e.subject || e.title || lpWas(e);

/* ---------- Der Weg zum Test ---------- */
// Alle Tage vom Anfang des Plans bis zum Test, eine Reihe hin, eine zurück. Lange Pläne zeigen die Tage ab der laufenden Woche
function lpWeg(e, p) {
  const seine = p.aufgaben.filter((a) => a.e === e), erster = [e.plan, ...(e.lerntage || []), p.heute].filter((t) => t && t <= p.heute).sort()[0], sp = 7;
  let ab = erster; while (daysBetween(ab, e.date) + 1 > 35 && daysBetween(ab, p.heute) >= sp) ab = iso(addDays(parseIso(ab), sp));
  const n = daysBetween(ab, e.date) + 1, k = Math.min(sp, n);
  const neu = `${e.id}|${n}`, spiel = neu !== lpBild; lpBild = neu;
  return el('ol', { class: `lp-weg ${spiel ? 'neu' : ''}`, style: `--sp:${k}`, 'aria-label': `Dein Weg bis zum Test am ${lpDatum(e.date)}` }, Array.from({ length: n }, (_, i) => {
    const t = iso(addDays(parseIso(ab), i)), r = Math.floor(i / k), c = i % k, rueck = r % 2, l = seine.filter((a) => a.tag === t), test = t === e.date, zu = l.length > 0 && l.every((a) => a.fertig), war = t < p.heute && seine.some((a) => p.d.fertig[a.id] === t), lern = test || l.length > 0 || war || (t < p.heute && e.lerntage?.includes(t));
    const kl = [test ? 'test' : zu || war ? 'da' : lern ? (t < p.heute ? 'aus' : 'lern') : '', t === p.heute ? 'heute' : '', i === n - 1 ? '' : c === k - 1 ? 'runter' : rueck ? 'links' : 'rechts'].join(' ');
    const sagt = `${lpTagName(t, p.heute)}, ${lpDatum(t)}: ${test ? lpWas(e) : war || zu ? 'geschafft' : l.length ? `${lpSumme(l)} Minuten lernen` : lern ? 'nicht gelernt' : 'frei'}`;
    const innen = [el('small', {}, DAY_SHORT[weekdayIndex(parseIso(t))]), test ? uiIcon('flag') : zu || war ? uiIcon('check') : el('b', {}, parseIso(t).getDate())];
    return el('li', { class: kl, style: `grid-area:${r + 1}/${(rueck ? k - 1 - c : c) + 1};--n:${i}`, 'aria-current': t === p.heute ? 'date' : null },
      l.length && t >= p.heute ? el('button', { type: 'button', 'aria-label': sagt, onclick: () => { if (!$(`#lp-${t}`)) { lpMehr = true; renderLernplan(); } $(`#lp-${t}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, innen) : el('span', { role: 'img', 'aria-label': sagt }, innen));
  }));
}
// Der große Knopf: ein Tipp, und die Runde für heute läuft
function lpLos(p) {
  const l = (p.tage[p.heute] || []).filter((a) => !a.fertig).sort((a, b) => a.e.date.localeCompare(b.e.date)), a = l.find((x) => x.id === lprPause?.id) || l[0]; if (!a) return null;
  return el('button', { type: 'button', class: 'lp-los', onclick: () => lprAuf(a) }, el('i', { 'aria-hidden': 'true' }, uiIcon('play')), el('span', {}, el('b', {}, a.id === lprPause?.id ? 'Weiterlernen' : 'Heute lernen'), el('small', {}, `${lpTitel(a)}${l.length > 1 ? ` und ${l.length - 1} mehr` : ''}, ${lpSumme(l)} Minuten`)));
}
function lpKopf(e, p) {
  const l = p.aufgaben.filter((a) => a.e === e), n = l.filter((a) => a.fertig).length, tage = daysBetween(p.heute, e.date);
  return el('header', { class: 'lp-kopf' },
    el('div', { class: 'lp-zahl' }, p.tests.length > 1 && el('div', { class: 'lp-wahl', role: 'group', 'aria-label': 'Deine Tests' }, p.tests.map((x) => el('button', { type: 'button', 'aria-pressed': String(x === e), onclick: () => { lpWahl = x.id; renderLernplan(); } }, p.tests.some((y) => y !== x && lpName(y) === lpName(x)) ? `${lpName(x)}, ${parseIso(x.date).getDate()}.${parseIso(x.date).getMonth() + 1}.` : lpName(x)))),
      el('h2', {}, el('b', {}, tage), el('span', {}, tage === 1 ? 'Tag bis' : 'Tage bis', el('br'), lpName(e))),
      el('p', {}, `${lpWas(e)} am ${parseIso(e.date).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}`),
      el('div', { class: 'lp-stand' }, el('span', { 'aria-hidden': 'true' }, el('i', { style: `width:${l.length ? 100 * n / l.length : 0}%` })), el('b', {}, n === l.length && l.length ? 'Alles geschafft' : `${n} von ${l.length} geschafft`)), lpLos(p)),
    lpWeg(e, p));
}

/* ---------- Heute und die nächsten Tage ---------- */
// Einmal alles für heute abgehakt: Konfetti, aber nur in dem Moment
function lpAbhaken(a, p) {
  const heute = p.tage[p.heute] || [], letzte = !a.fertig && a.tag === p.heute && heute.filter((x) => !x.fertig).length === 1;
  lpHaken(a); if (letzte) confetti(44);
}
const lpHakenKnopf = (a, p) => el('button', { type: 'button', class: `hw-check ${a.fertig ? 'on' : ''}`, 'aria-label': `${LP_ART[a.art]}, ${a.t}: ${a.fertig ? 'als offen markieren' : 'als erledigt markieren'}`, onclick: () => lpAbhaken(a, p) }, uiIcon('check'));
function lpKarte(a, p) {
  return el('li', { class: `lp-karte ${a.art} ${a.fertig ? 'fertig' : ''}` }, lpHakenKnopf(a, p),
    el('div', {}, el('b', {}, lpTitel(a)), el('span', {}, p.tests.length > 1 && fachName(lpName(a.e)), `${lpArt(a)}, ${a.min} Min.`)),
    !a.fertig && el('button', { type: 'button', class: 'btn', 'aria-label': `${a.t} starten`, onclick: () => lprAuf(a) }, lprPause?.id === a.id ? 'Weiter' : 'Starten'), !a.fertig && lpSchieb(a, p));
}
function lpSchieb(a, p) {
  const bis = Array.from({ length: Math.min(LP_WEIT, daysBetween(p.heute, a.e.date)) }, (_, i) => iso(addDays(parseIso(p.heute), i))); if (bis.length < 2) return null;
  return el('span', { class: 'lp-schieb', title: 'Tag ändern' }, uiIcon('calendar-days'), el('select', { 'aria-label': `${a.t}: Tag ändern`, onchange: (ev) => { p.d.tage[a.id] = ev.target.value; p.d.fest[a.id] = 1; save(); renderLernplan(); toast(`Verschoben auf ${lpTagName(ev.target.value, p.heute)}`); } }, bis.map((t) => el('option', { value: t, selected: t === a.tag }, `${lpTagName(t, p.heute)}, ${lpDatum(t)}`))));
}
function lpHeuteTeil(p) {
  const l = (p.tage[p.heute] || []).slice().sort((a, b) => a.fertig - b.fertig || a.e.date.localeCompare(b.e.date)), offen = l.filter((a) => !a.fertig), naechster = Object.keys(p.tage).filter((t) => t > p.heute && p.tage[t].some((a) => !a.fertig)).sort()[0];
  const eng = p.tests.find((e) => e.lerntage?.length && lpSumme(offen.filter((a) => a.e === e)) > (e.min || 30) + 15), weiter = naechster ? `Weiter geht es ${lpTagName(naechster, p.heute) === 'Morgen' ? 'morgen' : `am ${lpTagName(naechster, p.heute)}`}.` : p.tests.length ? 'Dein Plan ist abgearbeitet. Viel Erfolg!' : '';
  return el('section', { class: 'lp-heute', id: `lp-${p.heute}` }, el('header', {}, el('h2', {}, 'Heute'), offen.length > 0 && el('b', {}, `${lpSumme(offen)} Min.`)),
    !offen.length && el('div', { class: 'lp-frei' }, nicoBild(l.length ? 'jubelt' : 'schlaeft'), el('div', {}, el('b', {}, l.length ? 'Für heute geschafft' : 'Heute hast du frei'), el('p', {}, weiter))),
    eng && el('p', { class: 'lp-eng' }, 'Heute ist es mehr als geplant, weil etwas liegen geblieben ist. ', el('button', { type: 'button', onclick: () => lpNeuAuf(eng, 'tage') }, 'Lerntage ändern')),
    l.length > 0 && el('ul', {}, l.map((a) => lpKarte(a, p))));
}
function lpTag(t, p) {
  const l = p.tage[t] || [], test = p.tests.filter((e) => e.date === t), summe = lpSumme(l);
  return el('section', { class: `lp-tag ${test.length ? 'mit-test' : ''}`, id: `lp-${t}` },
    el('header', {}, el('h3', {}, lpTagName(t, p.heute)), el('span', {}, lpDatum(t)), summe > 0 && el('b', {}, `${summe} Min.`)),
    test.map((e) => el('button', { type: 'button', class: 'lp-test', onclick: () => viewTest(e) }, uiIcon('flag'), el('b', {}, [e.subject, lpWas(e)].filter(Boolean).join(': ')))),
    l.length > 0 && el('ul', {}, l.map((a) => el('li', { class: `tu ${a.fertig ? 'fertig' : ''}` }, lpHakenKnopf(a, p), el('button', { type: 'button', class: 'tu-t', onclick: () => lprAuf(a) }, el('b', {}, lpTitel(a)), el('span', {}, p.tests.length > 1 && fachName(lpName(a.e)), `${lpArt(a)}, ${a.min} Min.`)), !a.fertig && lpSchieb(a, p)))));
}

/* ---------- Themen des Tests ---------- */
function lpThemen(e, p) {
  const l = p.aufgaben.filter((a) => a.e === e), themen = topicsOf(e).length ? [...new Set(l.filter((a) => a.art !== 'wdh').map((a) => a.t))] : [];
  if (!e.lerntage?.length) return el('section', { class: 'lp-karten' }, el('h2', {}, 'Mach einen richtigen Plan daraus'), el('p', {}, themen.length ? 'Sag, an wie vielen Tagen du lernen willst, dann passt er zu dir.' : 'Sag, was drankommt und an wie vielen Tagen du lernen willst.'), el('button', { type: 'button', class: 'btn primary', onclick: () => lpNeuAuf(e) }, 'Plan einstellen'));
  return el('section', { class: 'lp-karten' }, el('h2', {}, 'Deine Themen'), el('ul', {}, themen.map((t) => {
    const s = l.filter((a) => a.t === t && a.art !== 'wdh'), n = s.filter((a) => a.fertig).length, z = s.find((a) => a.z);
    const k = e.stand?.[t] ?? (n ? 1 : null);
    return el('li', {}, el('button', { type: 'button', disabled: !z, onclick: () => z && themaAuf(z.z) }, el('span', { class: 'lp-tn' }, el('b', {}, t), el('small', {}, k == null ? 'Noch nicht angefangen' : ['Wackelt noch', 'Fast sicher', 'Sitzt'][k])), el('span', { class: 'lp-punkte', role: 'img', 'aria-label': `${n} von ${s.length} geschafft` }, s.map((a) => el('i', { class: a.fertig ? 'da' : '' })))));
  })));
}

function lpInhalt(p) {
  const e = p.tests.find((x) => x.id === lpWahl) || p.tests[0], tage = [...new Set([...Object.keys(p.tage), ...p.tests.map((x) => x.date)])].filter((t) => t > p.heute).sort(), zeig = lpMehr ? tage : tage.slice(0, 4);
  const knopf = (icon, t, tun) => el('button', { type: 'button', class: 'btn', onclick: tun }, uiIcon(icon), t);
  return el('div', { class: 'lp' }, lpKopf(e, p),
    el('div', { class: 'lp-spalten' },
      el('div', {}, lpHeuteTeil(p), el('div', { class: 'lp-danach' }, zeig.map((t) => lpTag(t, p))), zeig.length < tage.length && el('button', { type: 'button', class: 'btn', onclick: () => { lpMehr = true; renderLernplan(); } }, `Alle ${tage.length} Tage anzeigen`)),
      el('div', {}, lpThemen(e, p), el('div', { class: 'lp-tun' }, knopf('sliders-horizontal', 'Plan ändern', () => lpnAendern(e)), knopf('bell', lpErinnernAn() ? 'Erinnerung an' : 'Erinnern', () => lpErinnernAuf()), knopf('calendar-days', 'In den Kalender', () => lpErinnernAuf(true)), knopf('plus', 'Neuer Test', () => lpNeuAuf())))));
}
function renderLernplan() {
  const box = $('#lernplan-main');
  if (!wk.index && !wk.fail) { box.replaceChildren(wSkeleton()); wIndex().catch(() => {}).then(() => currentView === 'lernplan' && renderLernplan()); return; }
  const p = lpPlan();
  box.replaceChildren(p.tests.length ? lpInhalt(p) : el('div', { class: 'lp-leer' }, el('div', {}, el('h2', {}, 'Wann schreibst du?'), el('p', {}, 'Sag, was drankommt und an wie vielen Tagen du lernen willst. Der Plan verteilt alles und rückt nach, wenn du mal nicht dazu kommst.'), el('button', { type: 'button', class: 'btn', onclick: () => lpNeuAuf() }, lpnMerk ? 'Weiter eingeben' : 'Lernplan erstellen')), nicoBild('zeigt')), !p.tests.length ? lpProbe() : '');
}

/* ---------- Vorschau, solange es noch keinen Plan gibt: ein Quiz und ein Plan zum Ausprobieren ---------- */
const LP_PROBE = [['Was brauchen Pflanzen für die Fotosynthese?', 'Licht, Wasser und Kohlenstoffdioxid', 'Sauerstoff und Traubenzucker', 'Nur Erde und Dünger'], ['Was entsteht bei der Fotosynthese?', 'Traubenzucker und Sauerstoff', 'Kohlenstoffdioxid und Wasser', 'Stickstoff und Licht'], ['Wo läuft die Fotosynthese ab?', 'In den Chloroplasten', 'Im Zellkern', 'In den Wurzelhaaren']];
const LP_PROBE_TAGE = [['Mo', 'l', 'Lesen: Fotosynthese', 0], ['Di', 'u', 'Quiz: Fotosynthese', 0], ['Mi', 'u', 'Aufgaben: Fotosynthese', 1], ['Do', 'u', 'Quiz: Fotosynthese', 2], ['Fr', 'w', 'Großes Quiz: Alle Themen', 0]]; // letzter Wert: ab wann der Tag dabei ist (0 immer, 1 außer bei „Kann ich“, 2 nur bei „Schwer“)
function lpProbe() {
  let n = 0; const quiz = el('div', { class: 'lp-pq' }), liste = el('ol', { class: 'lp-pl' }), satz = el('p', { role: 'status' }), wahl = el('div', { class: 'lpr-wie', role: 'group', 'aria-label': 'Wie gut kannst du das?' });
  const frage = () => {
    const [q, x, ...rest] = LP_PROBE[n % 3], sagt = el('p', { role: 'status' }, 'Tippe auf eine Antwort.'), ball = el('i', { class: 'lpr-ball' }), bahn = el('div', { class: 'lpr-bahn', style: `--p:${n % 3 / 3}`, 'aria-hidden': 'true' }, el('i'), ball, uiIcon('flag'));
    const tasten = shuffle([x, ...rest]).map((t) => el('button', { type: 'button', class: 'th-antwort', onclick: (ev) => {
      const gut = t === x; buzz(gut ? 10 : [20, 40, 20]); tasten.forEach((k) => { k.disabled = true; if (k.textContent === x) k.classList.add('richtig'); }); if (!gut) ev.currentTarget.classList.add('falsch');
      bahn.style.setProperty('--p', (n % 3 + 1) / 3); quiz.classList.toggle('hopp', gut); n++; const w = el('button', { type: 'button', class: 'btn', onclick: () => { quiz.classList.remove('hopp'); frage(); $('.th-antwort', quiz).focus({ preventScroll: true }); } }, n % 3 ? 'Nächste Frage' : 'Noch einmal');
      sagt.textContent = gut ? 'Richtig.' : 'Im Lernplan käme die Frage gleich noch einmal.'; sagt.after(w); w.focus({ preventScroll: true });
    } }, t));
    quiz.replaceChildren(bahn, el('h3', {}, q), el('div', { class: 'lp-pa' }, tasten), el('div', { class: 'lp-pf' }, sagt));
  };
  const plan = (k) => {
    [...wahl.children].forEach((x, i) => x.setAttribute('aria-pressed', String(i === k)));
    liste.replaceChildren(...LP_PROBE_TAGE.map(([tag, art, t, ab]) => { const da = k + ab <= 2; return el('li', { class: da ? art : 'frei' }, el('b', {}, tag), el('span', {}, da ? t : 'Frei')); }));
    satz.textContent = ['Was schwer war, übst du öfter.', 'Du übst das Thema noch zweimal.', 'Was sitzt, frischst du nur kurz auf.'][k];
  };
  wahl.append(...LP_STAND.map((x, k) => el('button', { type: 'button', onclick: () => { buzz(6); plan(k); } }, el('span', { 'aria-hidden': 'true' }, [0, 1, 2].map((i) => el('i', { class: i <= k ? 'da' : '' }))), x)));
  frage(); plan(1);
  return el('div', { class: 'lp-probe' }, el('section', {}, el('h2', {}, 'So lernst du'), quiz), el('section', {}, el('h2', {}, 'So passt sich dein Plan an'), el('div', { class: 'lp-pp' }, wahl, satz, liste)));
}
S_ORTE.push(['Lernplan', 'calendar-check', 'lernplan', 'lernplan plan lernen verteilen zeitplan tests vorbereitung']);
