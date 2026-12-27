/* NextClassmate – Lernwege: ein Thema in kleinen Stationen, jede dauert 3 bis 5 Minuten und ist ein eigenes Spiel.
   Hier stehen die Übersicht, der Weg und der Ablauf einer Runde. Die Spielarten stehen in lernweg-spiele.js, die Inhalte in lernweg-mathe.js,
   lernweg-deutsch.js, lernweg-englisch.js und lernweg-bio.js. Dort meldet sich jeder Weg mit lwWeg({ … }) an:
   id, fach, titel, kurz, zettel: ['mathe/bruchrechnung'], bild: SVG-Inhalt 240 × 180, stationen: [{ id, name, sub, start, fragen: () => [Frage, …] }]
   Was falsch war, kommt am Ende der Runde noch einmal. Sterne zählen nur die ersten Versuche. Zeit läuft nur, wenn man es will.
   Gespeichert wird in state.settings.lernweg: { 'bruch/becher': Sterne }, Bestzeiten auf dem Gerät. */
'use strict';

const LW = [];
const lwWeg = (w) => { w.stationen.push({ id: 'meister', name: 'Meisterrunde', sub: 'Alles gemischt, auf Wunsch mit Uhr', start: 'Jetzt kommt alles durcheinander, wie im Test. Du kannst in Ruhe spielen oder die Uhr mitlaufen lassen.', zeit: true, fragen: () => lwMeister(w) }); LW.push(w); };
const lw = { weg: null, station: null, lauf: null };
const lwMix = (a) => fq.mix(a), lwNimm = (a, n) => fq.mix(a).slice(0, n), lwZ = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const lwStand = () => { const s = state.settings; return s.lernweg && typeof s.lernweg === 'object' ? s.lernweg : (s.lernweg = {}); };
const lwSterne = (w, s) => Math.min(3, Number(lwStand()[`${w.id}/${s.id}`]) || 0);
const lwSumme = (w) => w.stationen.reduce((n, s) => n + lwSterne(w, s), 0);
const lwDran = (w) => w.stationen.find((s) => !lwSterne(w, s));
const lwNico = () => !state.settings.nicoStill;
// Aus jeder Station ein paar Fragen, die Erklärung ausgenommen
function lwMeister(w) {
  const st = w.stationen.filter((s) => !s.zeit && !s.film), je = Math.ceil(12 / st.length);
  return lwMix(st.flatMap((s) => lwNimm(s.fragen().filter((q) => !q.gross), je))).slice(0, 12);
}

/* ---------- Text: *markiert* und {3|4} als Bruch ---------- */
function lwBruch(z, n) { return el('span', { class: 'lw-bruch', role: 'img', 'aria-label': `${z} geteilt durch ${n}` }, el('i', { 'aria-hidden': 'true' }, z), el('i', { 'aria-hidden': 'true' }, n)); }
function lwText(t) {
  return String(t ?? '').split(/(\*[^*]+\*|\{[^{}|]+\|[^{}|]+\})/).filter(Boolean).map((p) => {
    if (p[0] === '*' && p.length > 2) return el('mark', { class: 'lw-m' }, lwText(p.slice(1, -1)));
    const b = p.match(/^\{([^|]+)\|([^|]+)\}$/); return b ? lwBruch(b[1], b[2]) : p;
  });
}
const lwKlar = (t) => String(t ?? '').replace(/\*/g, '').replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2');

/* ---------- Übersicht ---------- */
const lwSterneBild = (n) => el('span', { class: 'lw-sterne', role: 'img', 'aria-label': `${n} von 3 Sternen` }, [1, 2, 3].map((k) => el('i', { class: k <= n ? 'an' : '', style: `--n:${k - 1}` }, uiIcon('star'))));
function lwBild(w) { const b = el('span', { class: 'to-bild', 'aria-hidden': 'true' }); b.innerHTML = `<svg viewBox="0 0 240 180">${w.bild}</svg>`; if (w.grund === 'b') b.style.background = 'var(--hell, var(--feld))'; return b; }
function lwKachel(w) {
  const n = lwSumme(w), max = w.stationen.length * 3;
  return el('button', { type: 'button', class: 'to-karte los', onclick: () => lwAuf(w.id) }, lwBild(w), el('b', {}, w.titel), el('small', {}, wName(w.fach)),
    n > 0 && el('span', { class: 'lw-stand' }, el('span', { class: 'ui-bar' }, el('i', { style: `width:${100 * n / max}%` })), `${n} von ${max} Sternen`));
}
const lwHash = () => `lernweg${lw.weg ? `/${lw.weg}` : ''}`;
function lwAuf(id = null, st = null) { lwSchliessen(); lw.weg = LW.some((w) => w.id === id) ? id : null; showView('lernweg'); const s = lw.weg && LW.find((w) => w.id === id).stationen.find((x) => x.id === st); if (s) lwSpielen(LW.find((w) => w.id === id), s); }
function lwZurueck() { if (lw.weg) lwAuf(); else showView('ueben'); }
function renderLernweg() {
  const box = $('#lernweg-main'), w = LW.find((x) => x.id === lw.weg); $('#top-back').hidden = false;
  if (lw.lauf && $('.lw-spiel', box)) return; // mitten im Spiel nichts neu bauen
  $('#view-title').textContent = w ? wName(w.fach) : 'Lernwege';
  if (!w) {
    const tage = lwTage();
    box.replaceChildren(...[el('p', { class: 'lw-kopf' }, `Such dir ein Thema aus und spiel dich Station für Station durch. Eine Station dauert 3 bis 5 Minuten.${tage > 1 ? ` Du hast ${tage} Tage in Folge gelernt.` : ''}`),
      ...[...new Set(LW.map((x) => x.fach))].flatMap((f) => [wHead(wName(f)), el('div', { class: 'lw-wahl' }, LW.filter((x) => x.fach === f).map(lwKachel))])]);
    return;
  }
  const dran = lwDran(w), weg = el('ol', { class: 'lw-weg' }, w.stationen.map((s, i) => {
    const n = lwSterne(w, s), jetzt = s === dran;
    return el('li', { class: jetzt ? 'dran' : n ? 'fertig' : '' }, el('span', { class: 'lw-nr', 'aria-hidden': 'true' }, n ? uiIcon('check') : i + 1),
      el('button', { type: 'button', class: 'lw-station', onclick: () => lwSpielen(w, s) }, el('span', {}, el('b', {}, s.name), el('small', {}, s.sub), n > 0 && lwSterneBild(n)), jetzt && lwNico() ? nicoBild('zeigt') : uiIcon('play')));
  }));
  box.replaceChildren(el('header', { class: 'lw-weg-kopf' }, lwBild(w), el('div', {}, el('h1', {}, w.titel), el('p', {}, w.kurz),
    el('div', { class: 'nc-btns' }, el('button', { class: 'btn primary', onclick: () => lwSpielen(w, dran || w.stationen[w.stationen.length - 1]) }, !dran ? 'Meisterrunde spielen' : lwSumme(w) ? 'Weiter' : 'Los geht’s'), el('button', { class: 'btn', onclick: () => wissenOpen(...w.zettel[0].split('/')) }, 'Lernzettel lesen')))), weg);
  requestAnimationFrame(() => lwLinie(weg));
}
// Tage in Folge: nur ein kleiner Hinweis, kein Druck
const lwTage = () => { try { return streak(); } catch (e) { return 0; } };
// Gestrichelte Linie von Nummer zu Nummer (nur wenn der Weg zweispaltig ist)
function lwLinie(weg) {
  $$(':scope > svg', weg).forEach((x) => x.remove()); if (!matchMedia('(min-width: 760px)').matches || !weg.isConnected) return;
  const r = weg.getBoundingClientRect(), p = $$('.lw-nr', weg).map((n) => { const b = n.getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2]; });
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), d = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  d.setAttribute('d', p.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = p[i - 1], aus = i % 2 ? 46 : -46; return `C${a + aus} ${b + (y - b) * 0.3} ${x + aus} ${b + (y - b) * 0.7} ${x} ${y}`; }).join('')); s.append(d); weg.prepend(s);
}
window.addEventListener('resize', () => { const w = currentView === 'lernweg' && $('#lernweg-main .lw-weg'); if (w) lwLinie(w); });

/* ---------- Eine Station spielen ---------- */
function lwSchliessen() { const l = lw.lauf; if (!l) return; lw.lauf = null; clearInterval(l.uhr); l.aus?.(); l.buehne.remove(); document.body.classList.remove('lw-an'); try { speechSynthesis?.cancel(); } catch (e) { /* egal */ } }
function lwSpielen(w, s) {
  lwSchliessen();
  const innen = el('div', { class: 'lw-innen' }), mitte = el('div', { class: 'lw-mitte' }, innen), unten = el('div', { class: 'lw-unten', 'aria-live': 'polite', hidden: true }), balken = el('i', { style: 'width:0%' }), zeit = el('span', { class: 'lw-zeit' });
  const zu = () => { lwSchliessen(); if (currentView === 'lernweg') renderLernweg(); };
  const buehne = el('section', { class: 'lw-spiel', role: 'dialog', 'aria-modal': 'true', 'aria-label': `${w.titel}: ${s.name}` }, el('div', { class: 'lw-oben' }, el('button', { type: 'button', class: 'nc-icon', 'aria-label': 'Station verlassen', onclick: zu }, uiIcon('x')), el('div', { class: 'ui-bar' }, balken), zeit), mitte, unten);
  lw.lauf = { w, s, buehne, innen, mitte, unten, balken, zeit, zu }; document.body.classList.add('lw-an'); $('#lernweg-main').append(buehne);
  lwStart();
}
function lwStart() {
  const { s, innen, unten } = lw.lauf; unten.hidden = true;
  const los = (uhr) => el('button', { class: `btn ${uhr ? '' : 'primary'}`, onclick: () => lwRunde(uhr) }, uhr ? 'Mit Uhr' : s.zeit ? 'Ohne Uhr' : 'Los');
  innen.replaceChildren(el('div', { class: 'lw-start' }, lwNico() && nicoBild(s.film ? 'liest' : 'hallo'), el('h1', {}, s.name), el('p', {}, s.start), el('div', { class: 'nc-btns' }, los(false), s.zeit && los(true))));
  $('.btn.primary', innen).focus({ preventScroll: true });
}
function lwRunde(uhr) {
  const l = lw.lauf, { s } = l; clearInterval(l.uhr); l.aus?.(); l.aus = null; l.zeit.textContent = ''; l.balken.style.width = '0%';
  if (s.film) { lwFilm(l.innen, s.film, (n) => { l.balken.style.width = `${100 * n}%`; }, () => { l.offen = []; l.gesamt = 1; l.gut = 1; l.falsch = []; lwErgebnis(); }); return; }
  l.offen = s.fragen().map((q) => ({ q, mal: 0 })); l.gesamt = l.offen.length; l.fertig = 0; l.gut = 0; l.serie = 0; l.falsch = []; l.mitUhr = uhr; l.t0 = Date.now();
  if (uhr) { const t = () => { l.zeit.textContent = lwDauer(Date.now() - l.t0); }; t(); l.uhr = setInterval(t, 500); }
  lwNaechste();
}
const lwDauer = (ms) => { const n = Math.floor(ms / 1000); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
function lwNaechste() {
  const l = lw.lauf; l.unten.hidden = true; l.unten.className = 'lw-unten'; l.aus?.(); l.aus = null; l.balken.style.width = `${100 * l.fertig / l.gesamt}%`;
  const dran = l.offen[0]; if (!dran) { lwErgebnis(); return; }
  const { q } = dran; let vorbei = false;
  const ende = (gut, notiz) => { if (vorbei || lw.lauf !== l) return; vorbei = true; lwAntwort(dran, gut, notiz); };
  const spiel = LW_ART[q.art](q, ende, l);
  l.innen.replaceChildren(...[q.fall && lwFall(q.fall), el('p', { class: 'lw-hinweis' }, dran.mal > 0 && el('b', { class: 'lw-nochmal' }, 'Noch einmal: '), q.hinweis || LW_HINWEIS[q.art] || ''), q.frage && el('h1', { class: 'lw-frage' }, lwText(q.frage)), spiel].filter(Boolean));
  l.mitte.scrollTop = 0; l.danach?.(); l.danach = null;
}
const LW_LOB = ['Richtig!', 'Genau.', 'Stimmt!', 'Sauber.', 'Passt!'];
function lwAntwort(dran, gut, notiz) {
  const l = lw.lauf, { q } = dran; l.offen.shift(); dran.mal++;
  if (gut) { if (dran.mal === 1) l.gut++; l.fertig++; l.serie++; } else {
    if (dran.mal === 1) l.falsch.push(q); l.serie = 0;
    if (dran.mal < 3) l.offen.splice(Math.min(l.offen.length, dran.mal === 1 ? 4 : 2), 0, dran); else l.fertig++;
  }
  sfx(gut ? (l.serie && l.serie % 5 === 0 ? 'combo' : 'point') : 'nope'); buzz(gut ? 8 : [20, 40, 20]); l.balken.style.width = `${100 * l.fertig / l.gesamt}%`;
  const weiter = el('button', { type: 'button', class: 'btn primary lw-weiter', onclick: lwNaechste }, 'Weiter');
  const loesung = !gut && !q.stumm && lwLoesung(q), wieder = !gut && dran.mal < 3;
  l.unten.className = `lw-unten auf ${gut ? 'gut' : 'schlecht'}`; l.unten.hidden = false;
  l.unten.replaceChildren(el('div', {}, lwNico() && nicoBild(gut ? (l.serie >= 5 ? 'jubelt' : 'daumen') : 'zeigt'), el('div', { class: 'lw-sagt' }, el('b', {}, gut ? (l.serie >= 5 ? `${l.serie} richtig am Stück!` : fq.pick(LW_LOB)) : 'Noch nicht ganz.'),
    [notiz, loesung && `Richtig: ${loesung}.`.replace(/([.?!])\.$/, '$1'), q.info, wieder && !l.offen.some((x) => x !== dran) ? 'Probier es gleich noch einmal.' : ''].filter(Boolean).map((t) => el('p', {}, lwText(t)))), weiter));
  weiter.focus({ preventScroll: true });
  // Die Karte unten darf die Antwort nicht verdecken
  requestAnimationFrame(() => { const x = $('.schlecht, .gut, .fehlt', l.innen); if (x && x.getBoundingClientRect().bottom > l.unten.getBoundingClientRect().top) x.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
}
function lwErgebnis() {
  const l = lw.lauf, { w, s } = l; clearInterval(l.uhr); l.unten.hidden = true; l.balken.style.width = '100%';
  const quote = l.gut / l.gesamt, n = quote >= 0.9 ? 3 : quote >= 0.6 ? 2 : 1, key = `${w.id}/${s.id}`, alt = lwSterne(w, s);
  if (n > alt) lwStand()[key] = n;
  if (!s.film) track('quiz', l.gesamt); earn(5, `${w.titel}: ${s.name}`, null); save();
  let zeit = null;
  if (l.mitUhr) {
    const ms = Date.now() - l.t0, k = `schulplaner.lernweg.zeit.${w.id}`, best = Number(localStorage.getItem(k)) || 0, neu = l.gut === l.gesamt && (!best || ms < best); if (neu) localStorage.setItem(k, String(ms));
    zeit = `Zeit: ${lwDauer(ms)}${neu ? (best ? ', deine neue Bestzeit' : '') : best ? `. Deine Bestzeit ohne Fehler ist ${lwDauer(best)}.` : ''}`;
  }
  if (n === 3) confetti(60); sfx(n === 3 ? 'win' : 'point');
  const i = w.stationen.indexOf(s), next = w.stationen[i + 1], satz = s.film ? 'Jetzt weißt du, worum es geht. Als Nächstes wird gespielt.' : n === 3 ? 'Das sitzt richtig gut.' : n === 2 ? 'Gut gemacht. Mit einer zweiten Runde sitzt auch der Rest.' : 'Geschafft! Beim nächsten Mal klappt schon mehr.';
  l.innen.replaceChildren(el('div', { class: 'lw-start' }, lwNico() && nicoBild(n === 3 ? 'jubelt' : 'daumen'), lwSterneBild(n), el('h1', {}, s.film ? 'Alles gesehen' : `${l.gut} von ${l.gesamt} auf Anhieb`), el('p', {}, satz), zeit && el('p', {}, zeit),
    el('div', { class: 'nc-btns' }, next ? el('button', { class: 'btn primary', onclick: () => lwSpielen(w, next) }, `Weiter: ${next.name}`) : el('button', { class: 'btn primary', onclick: l.zu }, 'Zum Lernweg'), el('button', { class: 'btn', onclick: () => (s.zeit ? lwStart() : lwRunde(false)) }, 'Noch einmal'), next && el('button', { class: 'btn', onclick: l.zu }, 'Zum Lernweg')),
    l.falsch.length > 0 && el('div', { class: 'lw-fehler' }, el('b', {}, 'Das schaust du dir am besten noch einmal an'), el('ul', {}, l.falsch.slice(0, 5).map((q) => el('li', {}, lwText(lwKurz(q)), el('small', {}, lwText([lwLoesung(q), q.info].filter(Boolean).join('. ').replace(/([.?!])\. /, '$1 '))))))))); 
  l.mitte.scrollTop = 0; $('.btn.primary', l.innen).focus({ preventScroll: true });
}
document.addEventListener('keydown', (e) => {
  const l = lw.lauf; if (!l || document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape') { l.zu(); return; }
  if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'INPUT') { const b = $('.lw-weiter', l.unten); if (b && !l.unten.hidden) { e.preventDefault(); b.click(); } }
  if (/^[1-6]$/.test(e.key) && e.target.tagName !== 'INPUT') $$('.lw-opts .lw-knopf, .lw-koerbe .lw-knopf', l.innen)[Number(e.key) - 1]?.click();
});

/* ---------- Einstiege ---------- */
const lwZu = (id) => LW.find((w) => w.zettel.includes(id));
function lwEinstieg(id) {
  const w = lwZu(id); if (!w) return null; const n = lwSumme(w);
  return el('button', { type: 'button', class: 'lw-einstieg', onclick: () => lwAuf(w.id) }, lwBild(w), el('span', {}, el('b', {}, `Spiel dich durch: ${w.titel}`), el('small', {}, n ? `${n} von ${w.stationen.length * 3} Sternen gesammelt` : `${w.stationen.length} kurze Stationen statt Text`)), uiIcon('chevron-right'));
}
// Auf „Üben“: angefangene Wege zuerst, dann die übrigen
function lwAufUeben() {
  const rang = (w) => { const n = lwSumme(w); return n && lwDran(w) ? 0 : n ? 2 : 1; }, l = LW.slice().sort((a, b) => rang(a) - rang(b));
  const kopf = wHead('Lernwege'); return l.length ? [kopf, el('div', { class: 'lw-wahl' }, l.slice(0, 4).map(lwKachel)), l.length > 4 && el('div', { class: 'ui-group', style: 'margin:-8px 0 28px' }, el('button', { type: 'button', class: 'ui-row', onclick: () => lwAuf() }, uiIcon('map'), el('span', { class: 'ui-row-t' }, el('b', {}, 'Alle Lernwege'), el('small', {}, `${l.length} Themen zum Durchspielen`)), el('span', { class: 'ui-chev' }, uiIcon('chevron-right'))))].filter(Boolean) : [];
}
