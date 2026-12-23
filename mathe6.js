/* Mathe 6: Kopfrechnen (Blitz, Kette, Drei Leben, Rechentricks) und weitere Quizze */
'use strict';

const kr = (() => { let b = {}; try { b = JSON.parse(localStorage.getItem('schulplaner.kopf')) || {}; } catch (e) { b = {}; } return { best: b, mode: null, lv: b.lv || 'mittel' }; })();
const krSave = () => { try { localStorage.setItem('schulplaner.kopf', JSON.stringify({ ...kr.best, lv: kr.lv })); } catch (e) { /* egal */ } };
const KR_LV = [['leicht', 'Leicht'], ['mittel', 'Mittel'], ['schwer', 'Schwer']];
function krTask(lv = kr.lv) {
  const R = m4Ri, t = m4R(4);
  if (lv === 'leicht') { if (t === 0) { const a = R(3, 20), b = R(2, 20); return [`${a} + ${b}`, a + b]; } if (t === 1) { const a = R(8, 30), b = R(2, a - 1); return [`${a} − ${b}`, a - b]; } if (t === 2) { const a = R(2, 10), b = R(2, 6); return [`${a} · ${b}`, a * b]; } const a = R(2, 5), b = R(2, 10); return [`${a * b} : ${a}`, b]; }
  if (lv === 'mittel') { if (t === 0) { const a = R(14, 89), b = R(11, 79); return [`${a} + ${b}`, a + b]; } if (t === 1) { const a = R(40, 150), b = R(11, 39); return [`${a} − ${b}`, a - b]; } if (t === 2) { const a = R(3, 10), b = R(4, 12); return [`${a} · ${b}`, a * b]; } const a = R(3, 10), b = R(4, 12); return [`${a * b} : ${a}`, b]; }
  if (t === 0) { const a = R(120, 890), b = R(45, 480); return [`${a} + ${b}`, a + b]; } if (t === 1) { const a = R(12, 29), b = R(3, 9); return [`${a} · ${b}`, a * b]; } if (t === 2) { const p = fq.pick([5, 15, 20, 25, 30, 75]), g = 20 * R(2, 20); return [`${p} % von ${g}`, (p * g) / 100]; } const a = R(4, 12), b = R(11, 25); return [`${a * b} : ${a}`, b];
}
// Falsches Ergebnis, das auf den ersten Blick passen könnte
function krNear(q, v) { const c = [v + 10, v - 10, v + 1, v - 1, v + 2]; if (q.includes('·')) { const [a, b] = q.split(' · ').map(Number); c.push(v + a, v - b, v + b); } return fq.pick(c.filter((x) => x > 0 && x !== v)); }
const krPad = (on, go) => el('div', { class: 'kr-pad' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', ...(go ? ['OK'] : ['−'])].map((k) => el('button', { type: 'button', class: k === 'OK' ? 'go' : '', 'aria-label': { '⌫': 'Löschen', '−': 'Minus' }[k], onpointerdown: (e) => { e.preventDefault(); on(k); }, onclick: (e) => { if (e.detail === 0) on(k); } }, k === '⌫' ? uiIcon('undo-2') : k)));
let krKey = null;
document.addEventListener('keydown', (e) => { if (!krKey || currentView !== 'mathe' || e.target.closest?.('input,textarea')) return; const k = e.key === 'Backspace' ? '⌫' : e.key === 'Enter' ? 'OK' : e.key === '-' ? '−' : e.key === 'ArrowLeft' ? 'links' : e.key === 'ArrowRight' ? 'rechts' : e.key; if (/^\d$|^(⌫|OK|−|links|rechts)$/.test(k)) { e.preventDefault(); krKey(k); } });

const KR_TRICKS = [
  ['Mal 11', 'Zieh die beiden Ziffern auseinander und schreib ihre Summe in die Mitte: 35 · 11 → 3 (3+5) 5 = 385. Ist die Summe größer als 9, kommt die 1 zur ersten Ziffer: 78 · 11 → 7 (15) 8 = 858.', () => { const a = m4Ri(12, 98); return [`${a} · 11`, a * 11]; }],
  ['Mal 5', 'Rechne mal 10 und halbiere: 46 · 5 → 460 : 2 = 230.', () => { const a = m4Ri(12, 98); return [`${a} · 5`, a * 5]; }],
  ['Mal 9', 'Rechne mal 10 und zieh die Zahl einmal ab: 17 · 9 → 170 − 17 = 153.', () => { const a = m4Ri(12, 60); return [`${a} · 9`, a * 9]; }],
  ['Mal 25', 'Rechne durch 4 und häng zwei Nullen an: 36 · 25 → 36 : 4 = 9 → 900.', () => { const a = 4 * m4Ri(3, 24); return [`${a} · 25`, a * 25]; }],
  ['Quadrat mit 5 am Ende', 'Nimm die Zahl davor mal ihren Nachfolger und häng 25 an: 65² → 6 · 7 = 42 → 4225.', () => { const a = m4Ri(1, 9); return [`${a}5²`, (a * 10 + 5) ** 2]; }],
  ['Fast ein Hunderter', 'Runde auf und zieh den Rest wieder ab: 356 + 98 → 356 + 100 − 2 = 454.', () => { const a = m4Ri(120, 780), b = fq.pick([97, 98, 99, 198, 199]); return Math.random() < 0.5 ? [`${a} + ${b}`, a + b] : [`${a + 200} − ${b}`, a + 200 - b]; }],
  ['Knapp um die Mitte', '19 · 21 liegt um die 20 herum: 20² − 1² = 399. Und 18 · 22 = 20² − 2² = 396.', () => { const m = 10 * m4Ri(2, 9), d = m4Ri(1, 4); return [`${m - d} · ${m + d}`, m * m - d * d]; }],
  ['Prozent umdrehen', '8 % von 50 sind genauso viel wie 50 % von 8, also 4.', () => { const p = 2 * m4Ri(2, 22), g = fq.pick([25, 50]); const q = g === 25 ? 4 * m4Ri(2, 11) : p; return [`${q} % von ${g}`, (q * g) / 100]; }],
  ['Halbieren und verdoppeln', 'Halbiere eine Zahl und verdopple die andere: 14 · 35 → 7 · 70 = 490.', () => { const a = 2 * m4Ri(3, 12), b = 5 * (2 * m4Ri(1, 9) + 1); return [`${a} · ${b}`, a * b]; }],
];

function kopfCard() {
  const card = el('div', { class: 'card wz-card m3-card' });
  let timer = null;
  const stop = () => { clearInterval(timer); timer = null; krKey = null; };
  const every = (ms, f) => { clearInterval(timer); timer = setInterval(() => { if (!card.isConnected) return stop(); f(); }, ms); };
  const back = () => el('button', { class: 'btn small-btn', type: 'button', onclick: () => { stop(); menu(); } }, '‹ Kopfrechnen');
  const flash = (n, ok) => { n.classList.remove('ok', 'bad'); void n.offsetWidth; n.classList.add(ok ? 'ok' : 'bad'); if (typeof sfx === 'function') sfx(ok ? 'point' : 'nope'); buzz?.(ok ? 6 : [15, 30, 15]); };
  const end = (id, score, unit, txt, again) => {
    stop(); const key = `${id}-${kr.lv}`, rec = score > (kr.best[key] || 0); if (rec) { kr.best[key] = score; krSave(); if (score > 2) confetti?.(60); }
    if (score > 0 && typeof earn === 'function') earn(Math.min(8, 1 + Math.floor(score / 4)), `Kopfrechnen: ${score} ${unit}`, null);
    if (typeof earnTrophy === 'function') earnTrophy(score >= 25 ? 3 : score >= 15 ? 2 : score >= 7 ? 1 : 0, 'Kopfrechnen');
    card.replaceChildren(back(), el('div', { class: 'center' }, el('div', { class: 'geo-res-score' }, String(score), el('span', {}, ` ${unit}`)), el('p', {}, rec ? el('b', { class: 'wz-ok' }, 'Neuer Rekord! ') : `Rekord: ${kr.best[key] || 0}. `, txt), el('button', { class: 'btn primary', type: 'button', onclick: again }, 'Nochmal')));
  };
  // 1. Blitz: stimmt oder stimmt nicht, 45 Sekunden
  const blitz = () => {
    let n = 0, bad = 0, run = 0, cur, t1 = Date.now() + 45000;
    const q = el('div', { class: 'kr-q' }), bar = el('i'), sc = el('span', {}, '0'), left = el('span', {}, '45 s'), hint = el('p', { class: 'center muted small' }, 'Falsch getippt kostet 3 Sekunden.');
    const next = () => { const [t, v] = krTask(), ok = Math.random() < 0.5; cur = { t, v, ok }; q.textContent = `${t} = ${ok ? v : krNear(t, v)}`; };
    const go = (a) => { if (!cur) return; const ok = a === cur.ok; if (ok) { n++; run++; } else { bad++; run = 0; t1 -= 3000; hint.textContent = `${cur.t} = ${cur.v}`; } flash(q, ok); sc.textContent = run > 2 ? `${n} · ${run} in Folge` : String(n); next(); };
    krKey = (k) => { if (k === 'links') go(false); if (k === 'rechts') go(true); };
    card.replaceChildren(back(), el('div', { class: 'kr-top' }, sc, left), el('div', { class: 'kr-bar' }, bar), q, hint, el('div', { class: 'kr-tf' }, el('button', { type: 'button', class: 'n', onclick: () => go(false) }, 'Stimmt nicht'), el('button', { type: 'button', class: 'y', onclick: () => go(true) }, 'Stimmt')));
    next(); every(100, () => { const r = t1 - Date.now(); bar.style.transform = `scaleX(${Math.max(0, r / 45000)})`; left.textContent = `${Math.max(0, Math.ceil(r / 1000))} s`; if (r <= 0) { cur = null; end('blitz', n, 'richtig', bad ? `${bad} Fehler.` : 'Kein einziger Fehler!', blitz); } });
  };
  // 2. Kette: Rechnung kommt Stück für Stück
  const kette = () => {
    let lvl = 0;
    const round = () => {
      const len = 3 + Math.floor(lvl / 2), gap = Math.max(1000, (kr.lv === 'leicht' ? 2600 : kr.lv === 'mittel' ? 2100 : 1800) - lvl * 60), max = kr.lv === 'leicht' ? 30 : kr.lv === 'mittel' ? 100 : 250; let v = m4Ri(2, 12); const st = [String(v)];
      while (st.length <= len) { const o = [], a = m4Ri(2, kr.lv === 'leicht' ? 9 : 25); if (v + a <= max) o.push([`+ ${a}`, v + a]); if (v - a > 0) o.push([`− ${a}`, v - a]); for (const k of [2, 3, 4, 5]) { if (v * k <= max && v > 1) o.push([`· ${k}`, v * k]); if (v % k === 0 && v > k) o.push([`: ${k}`, v / k]); } const [t, w] = fq.pick(o); st.push(t); v = w; }
      const q = el('div', { class: 'kr-q' }, 'Bereit?'), dots = el('div', { class: 'wz-dots', style: 'justify-content:center' }, st.map(() => el('i')));
      card.replaceChildren(back(), el('div', { class: 'kr-top' }, el('span', {}, `Kette ${lvl + 1}`), el('span', {}, `${len} Schritte`)), q, dots, el('p', { class: 'center muted small' }, 'Rechne im Kopf mit. Am Ende gibst du das Ergebnis ein.'));
      let i = 0; every(gap, () => {
        if (i < st.length) { q.textContent = st[i]; dots.children[i].classList.add('on'); q.classList.remove('ok'); void q.offsetWidth; q.style.animation = 'fqBump .25s'; i++; return; }
        clearInterval(timer); let inp = ''; q.textContent = '= ?';
        krKey = (k) => { if (k === '⌫') inp = inp.slice(0, -1); else if (/^\d$/.test(k) && inp.length < 4) inp += k; else if (k === 'OK' && inp) { krKey = null; const ok = Number(inp) === v; flash(q, ok); if (ok) { lvl++; q.textContent = `= ${v}`; setTimeout(() => card.isConnected && kr.mode === 'kette' && round(), 800); } else { q.textContent = `= ${v}`; const s = st.join(' '); setTimeout(() => card.isConnected && kr.mode === 'kette' && end('kette', lvl, lvl === 1 ? 'Kette' : 'Ketten', `Die Rechnung war: ${s} = ${v}.`, kette), 1600); } return; } q.textContent = `= ${inp || '?'}`; };
        card.append(krPad((k) => krKey?.(k), true));
      });
    };
    round();
  };
  // 3. Drei Leben: die Zeit pro Aufgabe wird immer kürzer
  const leben = () => {
    let n = 0, hp = 3, cur, inp = '', t0, T;
    const q = el('div', { class: 'kr-q' }), bar = el('i'), sc = el('span', {}, '0'), hearts = el('span', { style: 'color:var(--red);display:inline-flex;gap:3px' }), hint = el('p', { class: 'center muted small' }, 'Die richtige Zahl wird sofort erkannt.');
    const show = () => { q.textContent = `${cur[0]} = ${inp || '?'}`; hearts.replaceChildren(...Array.from({ length: hp }, () => uiIcon('heart'))); hearts.setAttribute('aria-label', `${hp} Leben`); sc.textContent = String(n); };
    const next = () => { cur = krTask(); inp = ''; T = Math.max(3200, (kr.lv === 'schwer' ? 13000 : 9000) * 0.965 ** n); t0 = Date.now(); show(); };
    const lose = () => { hp--; hint.textContent = `${cur[0]} = ${cur[1]}`; flash(q, false); if (hp <= 0) { const s = n, l = cur; return end('leben', s, 'geschafft', `Zuletzt: ${l[0]} = ${l[1]}.`, leben); } next(); };
    krKey = (k) => { if (k === '⌫') inp = inp.slice(0, -1); else if (k === '−') inp = inp.startsWith('-') ? inp.slice(1) : `-${inp}`; else if (/^\d$/.test(k)) inp += k; const w = String(cur[1]); if (inp === w) { n++; flash(q, true); next(); } else if (inp.length >= w.length && inp !== '-') lose(); else show(); };
    card.replaceChildren(back(), el('div', { class: 'kr-top' }, sc, hearts), el('div', { class: 'kr-bar' }, bar), q, hint, krPad((k) => krKey?.(k)));
    next(); every(80, () => { const r = 1 - (Date.now() - t0) / T; bar.style.transform = `scaleX(${Math.max(0, r)})`; if (r <= 0) lose(); });
  };
  // 4. Tricks lesen und gleich üben
  const tricks = () => card.replaceChildren(back(), el('h2', {}, 'Rechentricks'), el('div', { class: 'kr-trick' }, KR_TRICKS.map(([n, t, g]) => { const e = g(); return el('details', {}, el('summary', {}, n, el('span', { class: 'muted small' }, `  ${e[0]}`)), el('p', {}, t), el('button', { class: 'btn small-btn', type: 'button', onclick: () => trickRun(n, t, g) }, '10 Aufgaben üben')); })));
  const trickRun = (name, tip, gen) => {
    let i = 0, right = 0, cur = gen(), inp = '', wait = false; const q = el('div', { class: 'kr-q' }), top = el('span'), hint = el('p', { class: 'center muted small' }, tip), show = () => { q.textContent = `${cur[0]} = ${inp || '?'}`; top.textContent = `${i + 1} von 10`; };
    krKey = (k) => { if (wait) return; if (k === '⌫') inp = inp.slice(0, -1); else if (/^\d$/.test(k) && inp.length < 5) inp += k; else if (k === 'OK' && inp) { const ok = Number(inp) === cur[1]; if (ok) right++; flash(q, ok); q.textContent = `${cur[0]} = ${cur[1]}`; wait = true; setTimeout(() => { if (!card.isConnected) return; wait = false; i++; if (i >= 10) return end(`trick-${name}`, right, 'von 10 richtig', right >= 8 ? 'Der Trick sitzt.' : 'Lies den Trick noch einmal und versuch es gleich wieder.', () => trickRun(name, tip, gen)); let c; do c = gen(); while (c[0] === cur[0]); cur = c; inp = ''; show(); }, ok ? 500 : 1700); return; } show(); };
    card.replaceChildren(back(), el('div', { class: 'kr-top' }, el('span', {}, name), top), q, hint, krPad((k) => krKey?.(k), true)); show();
  };
  const MODES = [['blitz', 'zap', 'var(--orange)', 'Blitz', 'Stimmt die Rechnung? 45 Sekunden', blitz], ['kette', 'link', 'var(--blue)', 'Kettenrechnung', 'Merken und weiterrechnen', kette], ['leben', 'heart', 'var(--red)', 'Drei Leben', 'Die Zeit wird immer knapper', leben],
    ['sprint', 'timer', 'var(--green)', '60-Sekunden-Sprint', 'Mit Weltbestenliste', () => { calc.mode = 'sprint'; saveCalc?.(); showView('calc'); }], ['tricks', 'lightbulb', 'var(--purple)', 'Rechentricks', 'Mal 11, mal 25, Quadrate', tricks]];
  const menu = () => { kr.mode = null; card.replaceChildren(el('div', { class: 'wz-head' }, uiTile('brain', 'var(--orange)', 'big'), el('div', {}, el('h2', {}, 'Kopfrechnen'), el('p', { class: 'muted small' }, 'Fünf Minuten am Tag machen dich spürbar schneller.'))), wzSeg(KR_LV, kr.lv, (k) => { kr.lv = k; krSave(); menu(); }),
    el('div', { class: 'kr-modes' }, MODES.map(([id, ic, col, n, sub, f]) => { const b = kr.best[`${id}-${kr.lv}`]; return el('button', { type: 'button', class: 'kr-mode', onclick: () => { kr.mode = id; f(); } }, uiTile(ic, col), el('b', {}, n), el('small', {}, sub), b ? el('em', {}, `Rekord ${b}`) : null); }))); };
  menu(); return card;
}
M3_EXTRA.kopf = kopfCard;

/* =====================  Neue Mathe-Quizze  ===================== */
const mType = (text, ans, info, o = {}) => ({ type: 'tippen', num: true, text, ans: typeof ans === 'number' ? String(Math.round(ans * 1e6) / 1e6).replace('.', ',') : ans, info, ...o });
const mPick = (text, ans, wrong, info, o = {}) => { const a = String(ans); return { text, ans: a, opts: lsOpts(a, wrong.map(String)), info, ...o }; };
const mPlot = (f, { x = [-5, 5], y = [-5, 5], pts = [] } = {}) => { const A = wzV.axes(320, 260, x, y, { lab: 1 }); return wzV.svg(320, 260, A.bg + A.plot(f, 'stroke:var(--accent)') + pts.map((p) => wzV.c(A.X(p[0]), A.Y(p[1]), 5, 'fill:var(--accent)')).join(''), 'Funktionsgraph'); };
// Winkelbild: Strahlen in Grad
const mAng = (rays, labs) => wzV.svg(320, 190, rays.map((d) => wzV.l(160, 120, 160 + 130 * Math.cos(m3Rad(d)), 120 - 100 * Math.sin(m3Rad(d)), 'stroke:var(--text);stroke-width:3;stroke-linecap:round')).join('') + labs.map(([a, b, t, c]) => { const r = 34, p = (d) => [160 + r * Math.cos(m3Rad(d)), 120 - r * Math.sin(m3Rad(d))], m = m3Rad((a + b) / 2); return wzV.p(`M160,120 L${p(a)} A${r},${r} 0 ${b - a > 180 ? 1 : 0} 0 ${p(b)} Z`, `fill:${c}33;stroke:${c};stroke-width:2`) + wzV.t(160 + 62 * Math.cos(m), 125 - 58 * Math.sin(m), t, { b: 1, s: 16, h: 1 }); }).join(''), 'Winkel');

const M6 = {
  einheit: [
    () => { const a = m4Ri(2, 45) / 10; return mType(`${wzN(a)} km sind wie viele Meter?`, a * 1000, '1 km = 1000 m', { unit: 'm' }); },
    () => { const a = m4Ri(3, 90) * 5; return mType(`${a} cm sind wie viele Meter?`, a / 100, '100 cm = 1 m, also durch 100.', { unit: 'm' }); },
    () => { const a = m4Ri(1, 5), b = 5 * m4Ri(1, 11); return mType(`Ein Film dauert ${a} h ${b} min. Wie viele Minuten sind das?`, a * 60 + b, `${a} · 60 + ${b}`, { unit: 'min' }); },
    () => { const a = m4Ri(2, 9) * 250; return mType(`${a} g sind wie viele Kilogramm?`, a / 1000, '1000 g = 1 kg', { unit: 'kg' }); },
    () => { const h = m4Ri(6, 20), m = 5 * m4Ri(1, 11), d = 5 * m4Ri(4, 25), e = h * 60 + m + d, f = (x) => `${Math.floor(x / 60) % 24}:${String(x % 60).padStart(2, '0')} Uhr`; return mPick(`Der Zug fährt um ${f(h * 60 + m)} los und braucht ${d} Minuten. Wann kommt er an?`, f(e), [f(e + 10), f(e - 60), f(e + 60), f(e - 5)], 'Erst bis zur vollen Stunde rechnen, dann den Rest.'); },
    () => { const a = m4Ri(2, 9); return mPick(`Wie viele Quadratzentimeter hat ein Quadrat mit ${a} dm²?`, `${a * 100} cm²`, [`${a * 10} cm²`, `${a * 1000} cm²`, `${a} cm²`], '1 dm² = 10 cm · 10 cm = 100 cm². Bei Flächen ist es immer mal 100.'); },
    { type: 'ordnen', text: 'Ordne vom Leichtesten zum Schwersten.', items: ['5 g', '0,05 kg', '500 g', '5 kg', '0,5 t'], info: '0,05 kg = 50 g und 0,5 t = 500 kg.' },
    { type: 'ordnen', text: 'Ordne von der kürzesten zur längsten Strecke.', items: ['80 mm', '0,8 m', '800 cm', '0,08 km', '8 km'], info: '80 mm = 8 cm, 0,8 m = 80 cm, 800 cm = 8 m, 0,08 km = 80 m.' },
    { type: 'paare', text: 'Was ist gleich lang?', pairs: [['3 m', '300 cm'], ['3 km', '3000 m'], ['3 cm', '30 mm'], ['3 dm', '0,3 m']], info: 'Immer in dieselbe Einheit umrechnen.' },
    { type: 'sortieren', text: 'Welche Einheit passt?', groups: ['Länge', 'Gewicht', 'Zeit'], items: [['Dezimeter', 'Länge'], ['Tonne', 'Gewicht'], ['Sekunde', 'Zeit'], ['Kilometer', 'Länge'], ['Milligramm', 'Gewicht'], ['Stunde', 'Zeit']], info: 'Milli heißt Tausendstel, Kilo heißt tausend.' },
    { type: 'schaetzen', text: 'Schätze: Wie viele Sekunden hat ein ganzer Tag?', min: 10000, max: 200000, step: 200, ans: 86400, tol: 6000, unit: 's', info: '24 · 60 · 60 = 86.400 Sekunden.' },
  ],
  sach: [
    () => { const n = m4Ri(3, 6), p = m4Ri(2, 9), r = m4Ri(1, 9); return mType(`${n} Kinder kaufen Eis für je ${p} €. Sie zahlen mit einem Schein über ${Math.ceil((n * p) / 50) * 50} €. Wie viel Geld bekommen sie zurück?`, Math.ceil((n * p) / 50) * 50 - n * p, `${n} · ${p} = ${n * p} €, dann vom Schein abziehen.`, { unit: '€' }); },
    () => { const s = m4Ri(3, 9), k = m4Ri(24, 31), r = Math.ceil(k / s); return mPick(`${k} Kinder fahren zum Zoo. In ein Auto passen ${s} Kinder. Wie viele Autos braucht man?`, r, [Math.floor(k / s) || 1, r + 1, k - s], k % s ? `${k} : ${s} = ${Math.floor(k / s)} Rest ${k % s}. Für den Rest braucht man noch ein Auto.` : `${k} : ${s} = ${r}`); },
    () => { const a = m4Ri(3, 9), z = m4Ri(8, 30); return mType(`Lena ist ${a} Jahre älter als Tom. Zusammen sind sie ${2 * z + a} Jahre alt. Wie alt ist Tom?`, z, `Erst die ${a} Jahre abziehen: ${2 * z}. Dann halbieren: ${z}.`); },
    () => { const n = m4Ri(5, 12); return mPick(`Ein Zaun ist ${n * 2} m lang. Alle 2 m steht ein Pfosten, auch ganz am Anfang und am Ende. Wie viele Pfosten sind es?`, n + 1, [n, n - 1, 2 * n], `${n} Lücken brauchen ${n + 1} Pfosten. Am Anfang steht auch einer!`); },
    () => { const v = m4Ri(3, 8) * 10, t = m4Ri(2, 5); return mType(`Ein Bus fährt ${v} km in einer Stunde. Wie weit kommt er in ${t} Stunden und 30 Minuten?`, v * (t + 0.5), `${t} · ${v} + ${v / 2} = ${v * (t + 0.5)} km`, { unit: 'km' }); },
    () => { const e = m4Ri(2, 9) * 2, w = m4Ri(12, 25); return mPick(`Ein Buch hat ${e * w} Seiten. Mia liest jeden Tag ${e} Seiten. Nach einer Woche fehlen ihr noch …`, `${e * w - 7 * e} Seiten`, [`${e * w - e} Seiten`, `${7 * e} Seiten`, `${e * w - 5 * e} Seiten`], `7 · ${e} = ${7 * e} Seiten hat sie gelesen.`); },
    ['Ein Schläger und ein Ball kosten zusammen 11 €. Der Schläger kostet 10 € mehr als der Ball. Was kostet der Ball?', '0,50 €', ['1 €', '1,50 €', '10 €'], 'Bei 1 € wäre der Schläger 11 € und beides zusammen 12 €. 0,50 € und 10,50 € passen.'],
    ['Fünf Maschinen bauen in fünf Minuten fünf Autos. Wie lange brauchen 100 Maschinen für 100 Autos?', '5 Minuten', ['100 Minuten', '1 Minute', '20 Minuten'], 'Jede Maschine braucht 5 Minuten für ein Auto, und alle arbeiten gleichzeitig.'],
    ['Eine Schnecke klettert tagsüber 3 m einen Brunnen hoch und rutscht nachts 2 m zurück. Der Brunnen ist 10 m tief. Am wievielten Tag ist sie oben?', 'Am 8. Tag', ['Am 10. Tag', 'Am 7. Tag', 'Am 5. Tag'], 'Nach 7 Tagen und Nächten ist sie bei 7 m. Am 8. Tag schafft sie die letzten 3 m.'],
    { type: 'mehrfach', text: 'Welche Angaben brauchst du, um den Preis für einen neuen Teppich im ganzen Zimmer auszurechnen?', opts: ['Länge des Zimmers', 'Breite des Zimmers', 'Preis pro m²', 'Höhe des Zimmers', 'Farbe der Wand'], ans: ['Länge des Zimmers', 'Breite des Zimmers', 'Preis pro m²'], info: 'Fläche = Länge · Breite, dann mal Preis pro m².' },
    { type: 'ordnen', text: 'So löst du eine Textaufgabe. Bring die Schritte in Ordnung.', items: ['Aufgabe genau lesen', 'Wichtige Zahlen und Frage markieren', 'Rechnung aufschreiben', 'Ausrechnen', 'Prüfen, ob das Ergebnis Sinn ergibt'], info: 'Der letzte Schritt fängt die meisten Fehler ab.' },
  ],
  winkel: [
    () => { const a = 5 * m4Ri(6, 28); return { ...mType(`Nebenwinkel: Ein Winkel ist ${a}° groß. Wie groß ist der andere?`, 180 - a, `Nebenwinkel ergeben zusammen 180°: 180 − ${a} = ${180 - a}.`, { unit: '°' }), pic: mAng([0, a, 180], [[0, a, `${a}°`, WZC.b], [a, 180, '?', WZC.o]]) }; },
    () => { const a = 5 * m4Ri(7, 20), b = 5 * m4Ri(5, Math.min(20, (175 - a) / 5 - 2)); return mType(`Ein Dreieck hat die Winkel ${a}° und ${b}°. Wie groß ist der dritte?`, 180 - a - b, `Winkelsumme im Dreieck: 180 − ${a} − ${b} = ${180 - a - b}`, { unit: '°' }); },
    () => { const a = 2 * m4Ri(10, 70); return mType(`Ein gleichschenkliges Dreieck hat an der Spitze ${a}°. Wie groß ist jeder Basiswinkel?`, (180 - a) / 2, `(180 − ${a}) : 2, denn beide Basiswinkel sind gleich.`, { unit: '°' }); },
    () => { const a = 5 * m4Ri(10, 26), b = 5 * m4Ri(10, 24), c = 5 * m4Ri(10, 20); return mType(`Ein Viereck hat die Winkel ${a}°, ${b}° und ${c}°. Wie groß ist der vierte?`, 360 - a - b - c, 'Winkelsumme im Viereck: 360°.', { unit: '°' }); },
    () => { const a = 5 * m4Ri(5, 32); return { ...mPick(`Scheitelwinkel: Wie groß ist der Winkel mit dem Fragezeichen, wenn der andere ${a}° hat?`, `${a}°`, [`${180 - a}°`, `${90 - (a % 90)}°`, `${360 - a}°`], 'Scheitelwinkel liegen sich gegenüber und sind immer gleich groß.'), pic: mAng([0, a, 180, 180 + a], [[0, a, `${a}°`, WZC.b], [180, 180 + a, '?', WZC.o]]) }; },
    () => { const h = m4Ri(1, 11), a = Math.min(h * 30, 360 - h * 30); return mPick(`Welchen Winkel bilden die Zeiger um ${h} Uhr (der kleinere Winkel)?`, `${a}°`, [`${a + 30}°`, `${a - 15}°`, `${h * 6}°`, `${360 - a}°`], `Von Zahl zu Zahl sind es 360° : 12 = 30°.`); },
    { type: 'sortieren', text: 'Welche Winkelart ist das?', groups: ['spitz', 'stumpf', 'überstumpf'], items: [['35°', 'spitz'], ['89°', 'spitz'], ['91°', 'stumpf'], ['175°', 'stumpf'], ['200°', 'überstumpf'], ['310°', 'überstumpf']], info: 'Spitz: unter 90°. Stumpf: zwischen 90° und 180°. Überstumpf: mehr als 180°.' },
    { type: 'wahr', text: 'Ein Dreieck kann zwei rechte Winkel haben.', ans: false, info: 'Zwei rechte Winkel sind schon 180°, für den dritten bleibt nichts übrig.' },
    { type: 'wahr', text: 'In einem gleichseitigen Dreieck sind alle Winkel 60° groß.', ans: true, info: '180° : 3 = 60°' },
    ['Wie groß ist die Winkelsumme in einem Fünfeck?', '540°', ['360°', '450°', '720°'], 'Man kann es in drei Dreiecke zerlegen: 3 · 180° = 540°.'],
    { type: 'schaetzen', text: 'Schätze, wie groß dieser Winkel ist.', pic: mAng([0, 125], [[0, 125, '?', WZC.v]]), min: 0, max: 180, step: 1, ans: 125, tol: 12, unit: '°', info: 'Er ist stumpf, also größer als 90°.' },
  ],
  dreisatz: [
    () => { const a = m4Ri(2, 6), p = m4Ri(3, 12) * 5, b = m4Ri(7, 12); return mType(`${a} Kinokarten kosten ${a * p / 5} €. Was kosten ${b} Karten?`, (b * p) / 5, `Eine Karte kostet ${wzN(p / 5)} €. Mal ${b}.`, { unit: '€' }); },
    () => { const [n, t, m] = fq.pick([[4, 6, 3], [3, 8, 6], [5, 12, 6], [6, 10, 4], [2, 9, 3], [8, 3, 4]]); return mPick(`${n} Pumpen leeren ein Becken in ${t} Stunden. Wie lange brauchen ${m} gleiche Pumpen?`, `${wzN((n * t) / m)} Stunden`, [`${wzN((t * m) / n)} Stunden`, `${t + n - m} Stunden`, `${t} Stunden`], `Mehr Pumpen, weniger Zeit (antiproportional): ${n} · ${t} = ${n * t}, dann durch ${m}.`); },
    () => { const v = fq.pick([5, 6, 7, 8]), k = fq.pick([150, 250, 350, 450]); return mType(`Ein Auto braucht ${v} Liter auf 100 km. Wie viel braucht es auf ${k} km?`, (v * k) / 100, `Auf 50 km braucht es ${wzN(v / 2)} Liter.`, { unit: 'Liter' }); },
    { type: 'sortieren', text: 'Proportional oder antiproportional?', groups: ['proportional', 'antiproportional'], items: [['Anzahl Brötchen und Preis', 'proportional'], ['Anzahl Arbeiter und Bauzeit', 'antiproportional'], ['Zeit und Weg bei gleichem Tempo', 'proportional'], ['Tempo und Fahrzeit für dieselbe Strecke', 'antiproportional'], ['Anzahl Gäste und Größe der Tortenstücke', 'antiproportional'], ['Füllmenge und Gewicht', 'proportional']], info: 'Proportional: doppelt so viel, doppelt so viel. Antiproportional: doppelt so viel, halb so viel.' },
    { type: 'mehrfach', text: 'Welche Wertepaare passen zu einer proportionalen Zuordnung mit 3 → 12?', opts: ['1 → 4', '5 → 20', '6 → 15', '10 → 40', '4 → 13'], ans: ['1 → 4', '5 → 20', '10 → 40'], info: 'Der Quotient ist immer 12 : 3 = 4.' },
    { type: 'wahr', text: 'Ein Orchester mit 60 Musikern spielt ein Stück in 40 Minuten. Mit 120 Musikern dauert es 20 Minuten.', ans: false, info: 'Nicht alles ist ein Dreisatz: Das Stück dauert immer gleich lang.' },
    ['Eine Kerze brennt pro Stunde 2 cm ab. Nach 3 Stunden ist sie 14 cm lang. Wie lang war sie am Anfang?', '20 cm', ['8 cm', '17 cm', '16 cm'], '3 · 2 cm = 6 cm sind abgebrannt, 14 + 6 = 20.'],
    ['Ein Rezept für 4 Personen braucht 300 g Mehl. Wie viel braucht man für 6 Personen?', '450 g', ['400 g', '500 g', '350 g'], 'Für 2 Personen sind es 150 g, für 6 also dreimal so viel.'],
  ],
  fehler: [
    ['Wo steckt der Fehler?  3 + 4 · 5 = 7 · 5 = 35', 'Punkt vor Strich wurde vergessen', ['7 · 5 ist nicht 35', '3 + 4 ist nicht 7', 'Alles richtig'], 'Richtig: 3 + 20 = 23.'],
    ['Wo steckt der Fehler?  ½ + ⅓ = 2/5', 'Zähler und Nenner einzeln addiert', ['½ und ⅓ darf man nicht addieren', 'Man hätte kürzen müssen', 'Alles richtig'], 'Erst gleichnamig machen: 3/6 + 2/6 = 5/6. 2/5 wäre sogar kleiner als ½!'],
    ['Wo steckt der Fehler?  −2(x − 3) = −2x − 6', 'Minus mal Minus ergibt Plus', ['−2 · x ist 2x', 'Die Klammer muss zuerst berechnet werden', 'Alles richtig'], 'Richtig: −2x + 6.'],
    ['Wo steckt der Fehler?  (x + 3)² = x² + 9', 'Das Mittelglied 6x fehlt', ['3² ist nicht 9', 'Es muss x² − 9 heißen', 'Alles richtig'], '(x + 3)² = x² + 2 · 3 · x + 9'],
    ['Wo steckt der Fehler?  x² = 16, also x = 4', 'Die Lösung x = −4 fehlt', ['x muss 8 sein', 'Es gibt keine Lösung', 'Alles richtig'], '(−4) · (−4) = 16. Quadratische Gleichungen haben oft zwei Lösungen.'],
    ['Wo steckt der Fehler?  0,3 · 0,2 = 0,6', 'Es fehlt eine Nachkommastelle', ['3 · 2 ist nicht 6', 'Das Komma gehört ganz nach rechts', 'Alles richtig'], 'Zehntel mal Zehntel sind Hundertstel: 0,06.'],
    ['Wo steckt der Fehler?  √(9 + 16) = 3 + 4 = 7', 'Aus einer Summe darf man nicht einzeln die Wurzel ziehen', ['√16 ist nicht 4', '9 + 16 ist nicht 25', 'Alles richtig'], '√25 = 5. Nur bei Mal und Geteilt darf man trennen.'],
    ['Wo steckt der Fehler?  2x + 6 = 10 → x + 6 = 5', 'Die 6 wurde nicht mitgeteilt', ['10 : 2 ist nicht 5', 'Man darf nicht durch 2 teilen', 'Alles richtig'], 'Beim Teilen muss jeder Summand geteilt werden: x + 3 = 5.'],
    ['Wo steckt der Fehler?  2³ · 2⁴ = 4⁷', 'Die Basis bleibt 2', ['Man muss die Exponenten malnehmen', 'Der Exponent muss 1 sein', 'Alles richtig'], 'Richtig: 2³ · 2⁴ = 2⁷ = 128.'],
    ['Wo steckt der Fehler?  Preis 100 €, erst +10 %, dann −10 %, also wieder 100 €', 'Der Grundwert hat sich geändert', ['+10 % sind 10 € zu viel', 'Rabatte darf man nicht addieren', 'Alles richtig'], '110 € minus 11 € sind 99 €.'],
    ['Wo steckt der Fehler?  6 : 0 = 0', 'Durch 0 kann man nicht teilen', ['Das Ergebnis ist 6', 'Das Ergebnis ist 1', 'Alles richtig'], 'Keine Zahl mal 0 ergibt 6.'],
    ['Wo steckt der Fehler?  (−3)² = −9', 'Minus mal Minus ergibt Plus', ['3² ist 6', 'Quadrate gibt es nur für positive Zahlen', 'Alles richtig'], '(−3) · (−3) = 9. Ohne Klammer wäre −3² = −9 richtig.'],
    ['Wo steckt der Fehler?  12 − (5 − 2) = 12 − 3 = 9', 'Alles richtig', ['Die Klammer kommt zuletzt', '5 − 2 ist nicht 3', 'Es muss 5 herauskommen'], 'Hier stimmt jeder Schritt. Nicht hereinlegen lassen!'],
    ['Wo steckt der Fehler?  f(x) = x³, also f′(x) = 3x³', 'Der Exponent muss um 1 kleiner werden', ['Der Faktor 3 ist falsch', 'Es fehlt + C', 'Alles richtig'], 'f′(x) = 3x²'],
  ],
  linear: [
    () => { const m = fq.pick([-3, -2, -1, 0.5, 1, 2, 3]), b = m4Ri(-3, 3); return { ...mPick('Welche Gleichung gehört zu dieser Geraden?', `y = ${linT(m, b)}`, [`y = ${linT(-m, b)}`, `y = ${linT(m, -b || 1)}`, `y = ${linT(b || 4, m)}`, `y = ${linT(m === 1 ? 2 : m / 2, b)}`], `Achsenabschnitt ${wzN(b)}, pro Schritt nach rechts ${wzN(Math.abs(m))} nach ${m > 0 ? 'oben' : 'unten'}.`), pic: mPlot((x) => m * x + b, { pts: [[0, b]] }) }; },
    () => { const m = m4Ri(2, 6), b = m4Ri(1, 9), x = m4Ri(2, 9); return mType(`f(x) = ${m}x + ${b}. Berechne f(${x}).`, m * x + b, `${m} · ${x} + ${b} = ${m * x + b}`); },
    () => { const m = m4Ri(2, 6), n = fq.pick([-5, -4, -3, -2, 2, 3, 4, 5]); return mType(`Wo ist die Nullstelle von f(x) = ${linT(m, -m * n)}?`, n, `${m}x = ${wzN(m * n)}, also x = ${wzN(n)}`); },
    () => { const x1 = m4Ri(-3, 1), d = m4Ri(1, 4), m = fq.pick([-3, -2, 2, 3, 4]), y1 = m4Ri(-4, 4); return mType(`Eine Gerade geht durch (${wzN(x1)} | ${wzN(y1)}) und (${wzN(x1 + d)} | ${wzN(y1 + m * d)}). Wie groß ist die Steigung?`, m, `Höhenunterschied durch Seitenunterschied: ${wzN(m * d)} : ${d}`); },
    () => { const g = m4Ri(5, 15), p = m4Ri(2, 9); return mPick(`Ein Taxi kostet ${g} € Grundpreis und ${p} € pro km. Welche Funktion passt?`, `f(x) = ${p}x + ${g}`, [`f(x) = ${g}x + ${p}`, `f(x) = ${g + p}x`, `f(x) = ${p}x − ${g}`], 'Der Grundpreis ist der y-Achsenabschnitt, der Kilometerpreis die Steigung.'); },
    { type: 'wahr', text: 'Die Geraden y = 2x + 1 und y = 2x − 4 schneiden sich nie.', ans: true, info: 'Gleiche Steigung, verschiedene Achsenabschnitte: Sie sind parallel.' },
    { type: 'sortieren', text: 'Steigt oder fällt die Gerade?', groups: ['steigt', 'fällt'], items: [['y = 3x − 8', 'steigt'], ['y = −x + 5', 'fällt'], ['y = 0,1x', 'steigt'], ['y = 4 − 2x', 'fällt'], ['y = −7 + x', 'steigt'], ['y = −0,5x + 10', 'fällt']], info: 'Nur das Vorzeichen vor dem x zählt.' },
    { type: 'ordnen', text: 'Ordne von der flachsten zur steilsten Geraden.', items: ['y = 0,2x + 9', 'y = ½x', 'y = x − 3', 'y = −3x + 1', 'y = 10x'], info: 'Für die Steilheit zählt der Betrag der Steigung.' },
    ['Welcher Punkt liegt auf y = 2x − 1?', '(3 | 5)', ['(5 | 3)', '(2 | 4)', '(0 | 1)'], '2 · 3 − 1 = 5'],
  ],
  daten: [
    () => { const a = Array.from({ length: 5 }, () => m4Ri(2, 14)); a[4] += (5 - (a.reduce((x, y) => x + y) % 5)) % 5; const s = a.reduce((x, y) => x + y); return mType(`Mittelwert (Durchschnitt) von ${a.join(', ')}?`, s / 5, `${s} : 5 = ${s / 5}`); },
    () => { const a = []; while (a.length < 5) { const v = m4Ri(1, 30); if (!a.includes(v)) a.push(v); } const s = [...a].sort((x, y) => x - y); return mPick(`Median von ${a.join(', ')}?`, s[2], [a[2] === s[2] ? s[1] : a[2], s[1], s[3], Math.round(a.reduce((x, y) => x + y) / 5) + 1], `Der Größe nach: ${s.join(', ')}. Der Median steht in der Mitte.`); },
    () => { const a = Array.from({ length: 6 }, () => m4Ri(3, 40)), h = Math.max(...a), l = Math.min(...a); return mType(`Spannweite von ${a.join(', ')}?`, h - l, `Größter minus kleinster Wert: ${h} − ${l}`); },
    () => { const v = [m4Ri(2, 9), m4Ri(2, 9), m4Ri(2, 9), m4Ri(2, 9)], n = ['Rad', 'Bus', 'Zu Fuß', 'Auto'], i = m4R(4), s = v.reduce((a, b) => a + b); return { ...mType(`Wie viele Kinder wurden insgesamt gefragt? ${n[i]} wurde ${v[i]}-mal genannt.`, s, `${v.join(' + ')} = ${s}`), pic: wzV.svg(320, 200, v.map((x, k) => wzV.r(30 + k * 72, 165 - x * 15, 48, x * 15, 6, `fill:${[WZC.b, WZC.o, WZC.g, WZC.v][k]}`) + wzV.t(54 + k * 72, 158 - x * 15, String(x), { b: 1 }) + wzV.t(54 + k * 72, 184, n[k])).join('') + wzV.l(20, 165, 305, 165, 'stroke:var(--muted);stroke-width:2'), 'Säulendiagramm') }; },
    ['Neun Leute verdienen 2000 € im Monat, einer verdient 100.000 €. Welcher Wert beschreibt die Gruppe besser?', 'Der Median', ['Der Mittelwert', 'Die Spannweite', 'Das Maximum'], 'Der Mittelwert wäre 11.800 €, so viel verdient hier niemand. Ein Ausreißer verzerrt ihn.'],
    ['In einem Diagramm beginnt die Achse bei 95 statt bei 0. Was bewirkt das?', 'Kleine Unterschiede sehen riesig aus', ['Die Werte werden größer', 'Das Diagramm wird genauer', 'Nichts'], 'Mit diesem Trick wird in Werbung und Nachrichten oft übertrieben.'],
    { type: 'paare', text: 'Welche Kennzahl ist das?', pairs: [['Durchschnitt', 'Summe durch Anzahl'], ['Median', 'Wert in der Mitte'], ['Modalwert', 'häufigster Wert'], ['Spannweite', 'Maximum minus Minimum']], info: 'Zum Median erst der Größe nach sortieren.' },
    { type: 'wahr', text: 'Eine Umfrage im Fußballverein zeigt gut, welcher Sport in der ganzen Stadt am beliebtesten ist.', ans: false, info: 'Die Stichprobe ist nicht repräsentativ: Im Fußballverein mögen fast alle Fußball.' },
    { type: 'mehrfach', text: 'Für welche Daten eignet sich ein Kreisdiagramm gut?', opts: ['Stimmanteile bei einer Wahl', 'Anteile der Verkehrsmittel', 'Temperatur über den Tag', 'Wachstum einer Pflanze'], ans: ['Stimmanteile bei einer Wahl', 'Anteile der Verkehrsmittel'], info: 'Kreise zeigen Anteile vom Ganzen. Verläufe zeigt man mit Linien.' },
  ],
  strahl: [
    () => { const a = m4Ri(2, 6), k = m4Ri(2, 4), b = m4Ri(3, 8); return mPick(`Zwei Dreiecke sind ähnlich. Eine Seite ist ${a} cm, im großen Dreieck ${a * k} cm. Eine andere ist ${b} cm. Wie lang ist sie im großen Dreieck?`, `${b * k} cm`, [`${b + a * k - a} cm`, `${b * k * k} cm`, `${b + k} cm`], `Streckfaktor ${k}: ${b} · ${k} = ${b * k}`); },
    () => { const h = m4Ri(1, 2) + 0.5, s = fq.pick([1, 2]), S = m4Ri(5, 14); return mType(`Ein ${wzN(h)} m großes Kind wirft einen ${s} m langen Schatten. Der Schatten eines Baumes ist ${S} m lang. Wie hoch ist der Baum?`, (h * S) / s, `Höhe durch Schatten ist gleich: ${wzN(h)} : ${s} = ${wzN(h / s)}, mal ${S}.`, { unit: 'm' }); },
    () => { const k = m4Ri(2, 5); return mPick(`Alle Seiten eines Rechtecks werden mal ${k} genommen. Wie ändert sich die Fläche?`, `mal ${k * k}`, [`mal ${k}`, `mal ${2 * k}`, `mal ${k * k * k}`], `Länge und Breite wachsen beide: ${k} · ${k} = ${k * k}.`); },
    () => { const k = m4Ri(2, 4); return mPick(`Ein Würfel wird in jeder Richtung ${k}-mal so groß. Wie ändert sich das Volumen?`, `mal ${k ** 3}`, [`mal ${k}`, `mal ${k * k}`, `mal ${3 * k}`], `${k} · ${k} · ${k} = ${k ** 3}`); },
    () => { const m = fq.pick([25000, 50000, 100000]), c = m4Ri(2, 9); return mType(`Karte im Maßstab 1 : ${m.toLocaleString('de-DE')}. Zwei Orte sind ${c} cm auseinander. Wie viele km sind das in echt?`, (c * m) / 100000, `${c} · ${m.toLocaleString('de-DE')} cm, und 100.000 cm sind 1 km.`, { unit: 'km' }); },
    { type: 'wahr', text: 'Alle Quadrate sind zueinander ähnlich.', ans: true, info: 'Alle Winkel sind 90° und alle Seiten im gleichen Verhältnis.' },
    { type: 'wahr', text: 'Alle Rechtecke sind zueinander ähnlich.', ans: false, info: 'Ein langes schmales und ein fast quadratisches Rechteck haben verschiedene Seitenverhältnisse.' },
    ['Eine Pizza mit 40 cm Durchmesser kostet doppelt so viel wie eine mit 20 cm. Lohnt sich die große?', 'Ja, sie hat viermal so viel Fläche', ['Nein, sie ist nur doppelt so groß', 'Es ist genau gleich', 'Nein, sie hat mehr Rand'], 'Doppelter Durchmesser heißt vierfache Fläche.'],
  ],
  kurven: [
    ['f′(2) = 0 und f″(2) = 5. Was liegt bei x = 2 vor?', 'Ein Tiefpunkt', ['Ein Hochpunkt', 'Ein Wendepunkt', 'Eine Nullstelle'], 'f″ > 0 heißt linksgekrümmt, also ein Tal.'],
    ['f′ wechselt bei x = 1 von plus nach minus. Was hat f dort?', 'Einen Hochpunkt', ['Einen Tiefpunkt', 'Eine Nullstelle', 'Einen Sattelpunkt'], 'Erst steigen, dann fallen.'],
    ['Der Graph von f ist überall steigend. Was gilt für f′?', 'f′ ist nirgends negativ', ['f′ ist steigend', 'f′ ist überall null', 'f′ ist negativ'], 'f′ gibt die Steigung an, nicht den Verlauf der Steigung.'],
    ['Wo f einen Wendepunkt hat, hat f′ …', 'einen Extrempunkt', ['eine Nullstelle', 'einen Wendepunkt', 'eine Lücke'], 'Am Wendepunkt ist die Steigung am größten oder am kleinsten.'],
    ['Welcher Grad hat eine ganzrationale Funktion mit drei Nullstellen mindestens?', '3', ['2', '4', '6'], 'Eine Funktion vom Grad n hat höchstens n Nullstellen.'],
    ['f(t) ist der Wasserstand. Was bedeutet f′(3) = −2 (in cm pro Stunde)?', 'Nach 3 Stunden sinkt er um 2 cm pro Stunde', ['Nach 3 Stunden steht er bei −2 cm', 'Er ist um 2 cm gesunken', 'In 3 Stunden sinkt er um 2 cm'], 'Die Ableitung ist die momentane Änderungsrate.'],
    ['Die Geschwindigkeit eines Zuges ist v(t). Was gibt das Integral von v an?', 'Den zurückgelegten Weg', ['Die Beschleunigung', 'Die Höchstgeschwindigkeit', 'Die Fahrzeit'], 'Weg ist Geschwindigkeit mal Zeit, aufsummiert.'],
    () => { const m = m4Ri(-2, 2), h = fq.pick([-3, -1, 2, 3]); return { ...mPick('Das ist der Graph von f. Wo ist f′(x) = 0?', `x = ${wzN(m)}`, [`x = ${wzN(m + 1)}`, `x = ${wzN(m - 2)}`, `x = ${wzN(h + 4)}`], 'Am Scheitel ist die Tangente waagerecht.'), pic: mPlot((x) => 0.6 * (x - m) ** 2 + h - 1) }; },
    () => { const a = m4Ri(2, 5), n = m4Ri(2, 5), x = m4Ri(1, 2); return mType(`f(x) = ${a}x${sup(n)}. Wie groß ist f′(${x})?`, a * n * x ** (n - 1), `f′(x) = ${a * n}x${n > 2 ? sup(n - 1) : ''}`); },
    { type: 'wahr', text: 'Ist f′(a) = 0, dann hat f bei a immer einen Hoch- oder Tiefpunkt.', ans: false, info: 'Gegenbeispiel: f(x) = x³ hat bei 0 einen Sattelpunkt.' },
    { type: 'ordnen', text: 'Kurvendiskussion: Bring die Schritte für einen Hochpunkt in Ordnung.', items: ['f′(x) bilden', 'f′(x) = 0 lösen', 'f″ an dieser Stelle prüfen', 'y-Wert mit f(x) berechnen'], info: 'Für den y-Wert immer in f einsetzen, nicht in f′.' },
    { type: 'paare', text: 'Welche Ableitung gehört dazu?', pairs: [['x³', '3x²'], ['sin(x)', 'cos(x)'], ['e²ˣ', '2e²ˣ'], ['ln(x)', '1/x']], info: 'Bei e²ˣ kommt die innere Ableitung 2 nach vorne.' },
  ],
  knobel: [
    ['Welche Zahl kommt als Nächstes?  1, 1, 2, 3, 5, 8, …', '13', ['11', '12', '16'], 'Fibonacci-Folge: Immer die letzten beiden addieren.'],
    ['Welche Zahl kommt als Nächstes?  2, 6, 12, 20, 30, …', '42', ['36', '40', '44'], '1·2, 2·3, 3·4, 4·5, 5·6, 6·7. Oder: Die Abstände wachsen um 2.'],
    ['Welche Zahl kommt als Nächstes?  1, 4, 9, 16, 25, …', '36', ['30', '34', '49'], 'Quadratzahlen'],
    ['Welche Zahl kommt als Nächstes?  3, 6, 5, 10, 9, 18, …', '17', ['36', '27', '19'], 'Abwechselnd mal 2 und minus 1.'],
    ['Eine Seerose verdoppelt jeden Tag ihre Fläche. Nach 30 Tagen ist der Teich voll. Wann war er halb voll?', 'Am 29. Tag', ['Am 15. Tag', 'Am 20. Tag', 'Am 28. Tag'], 'Einen Tag vor „voll“ war es die Hälfte.'],
    ['Wie viele Rechtecke gibt es in einem 2 × 2-Gitter aus vier Quadraten?', '9', ['4', '5', '8'], '4 kleine Quadrate, 4 Doppel-Rechtecke und das ganze Quadrat.'],
    ['In einer Schublade sind 10 rote und 10 blaue Socken. Wie viele musst du im Dunkeln ziehen, um sicher ein Paar zu haben?', '3', ['2', '11', '10'], 'Bei zwei Farben muss spätestens die dritte Socke passen.'],
    ['5 Freunde geben sich alle einmal die Hand. Wie oft werden Hände geschüttelt?', '10', ['20', '25', '5'], '4 + 3 + 2 + 1 = 10'],
    ['Du hast einen 3-Liter- und einen 5-Liter-Eimer. Wie viel Wasser kannst du damit genau abmessen?', '4 Liter', ['Nur 3 oder 5 Liter', 'Nur gerade Mengen', 'Gar nichts anderes'], '5 voll, 3 abgießen, die restlichen 2 umfüllen, 5 wieder voll, 1 abgießen: 4 Liter.'],
    ['Wie oft kommt die Ziffer 9 in den Zahlen von 1 bis 100 vor?', '20-mal', ['10-mal', '11-mal', '19-mal'], '10-mal hinten (9, 19 … 99) und 10-mal vorne (90 bis 99).'],
    ['Wie viele Tage braucht ein Bauer, um einen 10 m langen Stamm in 1-m-Stücke zu sägen, wenn er einen Schnitt pro Tag macht?', '9 Tage', ['10 Tage', '11 Tage', '5 Tage'], 'Der letzte Schnitt liefert zwei Stücke.'],
    ['Drei Schalter, eine Lampe im Nebenraum. Du darfst nur einmal nachsehen. Was hilft außer dem Licht?', 'Ob die Lampe warm ist', ['Die Farbe der Lampe', 'Das Geräusch', 'Nichts, es geht nicht'], 'Schalter 1 lange an und wieder aus, Schalter 2 an: An heißt 2, warm heißt 1, kalt heißt 3.'],
    { type: 'tippen', num: true, text: 'Addiere alle Zahlen von 1 bis 20. Wie viel kommt heraus?', ans: '210', info: '1 + 20 = 21, 2 + 19 = 21 …, zehn Paare: 10 · 21. Das war der Trick von Carl Friedrich Gauß.' },
    { type: 'tippen', num: true, text: 'Ich denke mir eine Zahl, verdopple sie, addiere 10 und halbiere. Dann ziehe ich meine Zahl wieder ab. Was kommt immer heraus?', ans: '5', info: '(2x + 10) : 2 − x = x + 5 − x = 5' },
    { type: 'ordnen', text: 'Vier Kinder laufen um die Wette: Ali ist vor Ben, Clara ist vor Ali, Ben ist vor Dana. Ordne vom ersten zum letzten Platz.', items: ['Clara', 'Ali', 'Ben', 'Dana'], info: 'Schreib die Hinweise als Kette auf.' },
  ],
};
[[5, 'einheit', '📏', 'Größen und Einheiten', 'Umrechnen, Uhrzeiten, Gewichte'], [5, 'sach', '🧩', 'Textaufgaben', 'Genau lesen, dann rechnen'], [6, 'winkel', '📐', 'Winkel', 'Dreieck, Nebenwinkel, Uhr'], [6, 'daten', '📊', 'Daten und Diagramme', 'Mittelwert, Median, Säulen'], [7, 'dreisatz', '⚖️', 'Dreisatz', 'Proportional oder nicht?'], [7, 'knobel', '🧠', 'Knobeln', 'Rätsel und Zahlenfolgen'], [8, 'linear', '📈', 'Lineare Funktionen', 'Steigung, Nullstelle, Graph'], [8, 'fehler', '🔍', 'Finde den Fehler', 'Falsche Rechnungen entlarven'], [9, 'strahl', '🔭', 'Ähnlichkeit und Maßstab', 'Schatten, Karten, Strecken'], [11, 'kurven', '🎢', 'Kurven verstehen', 'f, f′ und f″ deuten']]
  .forEach(([g, id, icon, name, sub]) => wzQuiz('mathe', g, id, icon, name, sub, M6[id]));
for (const id of ['einheit', 'winkel', 'daten', 'dreisatz', 'linear', 'strahl', 'sach', 'kurven']) { const m = FQ_SUBJECTS.mathe.modes.find((x) => x.id === id); if (m) m.make.pool = 40; } // Aufgaben werden jedes Mal neu erzeugt
FQ_SUBJECTS.mathe.modes.sort((a, b) => a.g - b.g);
FQ_SUBJECTS.mathe.intro = 'Quizze nach Klassenstufe. Zu fast jedem Thema gibt es ein Werkzeug zum Ausprobieren.';
Object.assign(WZ_QUIZ.mathe, { linear: 'plotter', kurven: 'tangente', winkel: 'trig', knobel: 'tore' });

/* =====================  WERKZEUGE FÜR EINHEITEN, DREISATZ, STRAHLENSATZ, DATEN UND TEXTAUFGABEN  ===================== */
const EH = {
  laenge: ['Länge', [['km', 1000], ['m', 10], ['dm', 10], ['cm', 10], ['mm', 1]], { km: 'zehn Fußballfelder hintereinander', m: 'ein großer Schritt', dm: 'eine Handbreite', cm: 'ein Fingernagel', mm: 'eine Bleistiftspitze' }],
  masse: ['Gewicht', [['t', 1000], ['kg', 1000], ['g', 1000], ['mg', 1]], { t: 'ein kleines Auto', kg: 'eine Packung Mehl', g: 'eine Büroklammer', mg: 'ein Salzkorn' }],
  flaeche: ['Fläche', [['m²', 100], ['dm²', 100], ['cm²', 100], ['mm²', 1]], { 'm²': 'eine kleine Tischplatte', 'dm²': 'eine Handfläche', 'cm²': 'ein Daumennagel', 'mm²': 'ein Stecknadelkopf' }],
  zeit: ['Zeit', [['Tag', 24], ['h', 60], ['min', 60], ['s', 1]], { Tag: 'einmal schlafen und aufstehen', h: 'eine Schulstunde mit Pause', min: 'halb so lang wie Zähneputzen', s: 'einmal „einundzwanzig“ sagen' }],
};
const ehFak = (s) => { const L = EH[s.art][1], [a, b] = [Math.min(s.von, s.nach), Math.max(s.von, s.nach)]; return L.slice(a, b).reduce((p, x) => p * x[1], 1); };
const ehRes = (s) => (s.nach >= s.von ? s.v * ehFak(s) : s.v / ehFak(s));
wz({ id: 'treppe', icon: 'ruler', col: 'var(--teal)', name: 'Einheiten-Treppe', sub: 'Tippe auf eine Stufe und rechne um. Runter wird malgenommen, hoch geteilt.',
  s: { art: 'laenge', v: 3, von: 1, nach: 3, arts: ['laenge'] },
  ctl: (s, api) => [wzSeg(Object.entries(EH).map(([k, x]) => [k, x[0]]), s.art, (k) => { Object.assign(s, { art: k, von: 1, nach: 2 }); if (!s.arts.includes(k)) s.arts.push(k); api.redo(); }), wzR(api, 'Zahl', 'v', 0.5, 20, 0.5), wzB('Richtung tauschen', () => { [s.von, s.nach] = [s.nach, s.von]; api.upd(); })],
  view: (s) => {
    const L = EH[s.art][1], n = L.length, w = 400 / n, h = 34; let g = '';
    L.forEach(([u], i) => {
      const x = 10 + i * w, y = 70 + i * h, a = i === s.von, b = i === s.nach;
      g += `<g data-k="${i}" style="cursor:pointer">${wzV.r(x, y, w - 3, 270 - y, 6, `fill:${a ? WZC.b : b ? WZC.o : 'var(--line)'}`)}${wzV.t(x + w / 2, y + 24, u, { s: 18, b: 1, f: a || b ? '#fff' : 'var(--text)' })}</g>`;
      if (i < n - 1) { const on = i >= Math.min(s.von, s.nach) && i < Math.max(s.von, s.nach), down = s.nach > s.von; g += wzV.t(x + w + 4, y - 10, `${down || !on ? '·' : ':'} ${L[i][1]}`, { s: 15, b: on, f: on ? 'var(--text)' : 'var(--muted)', a: 'middle' }); }
    });
    return wzV.svg(420, 280, g, 'Treppe der Einheiten');
  },
  tap: (s, k, api) => { s.nach = +k; api.upd(); },
  out: (s) => { const L = EH[s.art][1], [a, b] = [L[s.von][0], L[s.nach][0]]; return [wzBig(`${wzN(s.v)} ${a} = ${wzN(ehRes(s), 8)} ${b}`), wzSay(s.von === s.nach ? 'Gleiche Stufe, gleiche Zahl. Tippe auf eine andere Stufe.' : `${s.nach > s.von ? 'Kleinere Einheit, also brauchst du mehr davon: mal' : 'Größere Einheit, also brauchst du weniger davon: geteilt durch'} ${wzN(ehFak(s))}.`), wzSay(`1 ${b} ist ungefähr ${EH[s.art][2][b]}.`)]; },
  missions: [['Rechne 2,5 km in Meter um.', (s) => s.art === 'laenge' && s.v === 2.5 && s.von === 0 && s.nach === 1], ['Wie viele Sekunden hat eine Stunde? Stell es ein.', (s) => s.art === 'zeit' && s.v === 1 && s.von === 1 && s.nach === 3], ['Schau dir alle vier Treppen an.', (s) => s.arts.length === 4]],
  tip: 'Die Größe selbst ändert sich beim Umrechnen nie, nur die Zahl davor. Bei Flächen ist jede Stufe 100 statt 10, weil Länge und Breite beide zehnmal so groß werden. Bei der Zeit gelten 24 und 60. Mit „Richtung tauschen“ startest du bei einer anderen Einheit.' });

wz({ id: 'dreisatz', icon: 'list-ordered', col: 'var(--orange)', name: 'Dreisatz-Maschine', sub: 'Erst auf eins, dann auf die gesuchte Menge.',
  s: { art: 'pro', a: 4, b: 12, c: 7 },
  ctl: (s, api) => [wzSeg([['pro', 'Je mehr, desto mehr'], ['anti', 'Je mehr, desto weniger']], s.art, (k) => { s.art = k; api.redo(); }), wzR(api, s.art === 'pro' ? 'Bekannt: Brötchen' : 'Bekannt: Helfer', 'a', 1, 12, 1, String, WZC.b), wzR(api, s.art === 'pro' ? 'Preis dafür' : 'Zeit dafür', 'b', 1, 48, 1, (v) => (s.art === 'pro' ? `${v} €` : `${v} h`), WZC.o), wzR(api, s.art === 'pro' ? 'Gesucht: Brötchen' : 'Gesucht: Helfer', 'c', 1, 12, 1, String, WZC.g)],
  view: (s) => {
    const p = s.art === 'pro', u = p ? '€' : 'h', one = p ? s.b / s.a : s.b * s.a, r = p ? one * s.c : one / s.c, mx = Math.max(s.b, one, r), rows = [[s.a, s.b, WZC.b], [1, one, WZC.y], [s.c, r, WZC.g]];
    const it = (x, y, col) => (p ? wzV.e(x, y, 8, 6, 'fill:#d99a4e;stroke:#a86a26;stroke-width:1') + wzV.p(`M${x - 4},${y - 1} q4,-3 8,0`, 'fill:none;stroke:#f6d7a4;stroke-width:1.5') : wzV.c(x, y - 5, 4, `fill:${col}`) + wzV.p(`M${x - 6},${y + 8} q0,-10 6,-10 q6,0 6,10z`, `fill:${col}`));
    let g = '';
    rows.forEach(([n, v, col], i) => {
      const y = 44 + i * 86; g += wzV.r(48, y - 28, 324, 58, 12, 'fill:var(--bg)');
      for (let k = 0; k < n; k++) g += it(64 + (k % 6) * 20, y - (n > 6 ? 10 : 0) + Math.floor(k / 6) * 20, col === WZC.y ? '#ca8a04' : col);
      g += wzV.r(196, y - 8, 90 * (v / mx), 16, 5, `fill:${col}`) + wzV.t(364, y + 6, `${wzN(v)} ${u}`, { s: 16, b: 1, a: 'end' });
      if (i < 2) { const f = i ? s.c : s.a, [L, R] = i ? ['·', p ? '·' : ':'] : [':', p ? ':' : '·']; g += wzV.arrow(30, y + 14, 30, y + 72, 'var(--muted)', 2) + wzV.arrow(390, y + 14, 390, y + 72, 'var(--muted)', 2) + wzV.t(60, y + 48, `${L} ${f}`, { s: 14, b: 1, a: 'start' }) + wzV.t(360, y + 48, `${R} ${f}`, { s: 14, b: 1, a: 'end' }); }
    });
    return wzV.svg(420, 258, g, 'Dreisatz in drei Zeilen');
  },
  out: (s) => { const p = s.art === 'pro', r = p ? (s.b / s.a) * s.c : (s.b * s.a) / s.c; return [wzBig(p ? `${s.c} Brötchen kosten ${wzN(r)} €` : `${s.c} Helfer brauchen ${wzN(r)} h`), wzSay(p ? 'Links und rechts immer dasselbe rechnen.' : 'Links teilen heißt hier rechts malnehmen, denn weniger Helfer brauchen länger.')]; },
  missions: [['5 Brötchen kosten 2 €. Was kosten 10?', (s) => s.art === 'pro' && s.a === 5 && s.b === 2 && s.c === 10], ['3 Helfer brauchen 8 Stunden. Wie lange brauchen 6?', (s) => s.art === 'anti' && s.a === 3 && s.b === 8 && s.c === 6], ['Finde eine Aufgabe, bei der genau 36 € herauskommen.', (s) => s.art === 'pro' && s.a !== s.c && Math.abs((s.b / s.a) * s.c - 36) < 1e-9]],
  tip: 'Frag dich zuerst: Wird es mehr oder weniger, wenn die Menge steigt? Der Preis steigt mit (proportional). Die Arbeitszeit sinkt, wenn mehr Leute helfen (antiproportional).' });

wz({ id: 'beamer', icon: 'lightbulb', col: 'var(--indigo)', name: 'Schattentheater', sub: 'Zieh die Figur. Wie groß wird ihr Schatten?',
  s: { d: 2, D: 8, h: 1 },
  ctl: (s, api) => [wzR(api, 'Abstand Lampe zu Figur', 'd', 1, 8, 0.5, (v) => `${wzN(v)} m`, WZC.b), wzR(api, 'Abstand Lampe zu Wand', 'D', 8, 12, 0.5, (v) => `${wzN(v)} m`, WZC.v), wzR(api, 'Höhe der Figur', 'h', 0.5, 2, 0.25, (v) => `${wzN(v)} m`, WZC.o)],
  view: (s) => {
    const k = 30, x0 = 24, y0 = 210, X = x0 + s.d * k, W = x0 + s.D * k, H = (s.h * s.D) / s.d, hv = Math.min(H, 6.6), y = (v) => y0 - v * k;
    const cat = (x, h, col) => { const u = (h * k) / 60; return `<g transform="translate(${x} ${y0}) scale(${u})">${wzV.p('M-11,0 C-15,-22 -10,-34 -8,-40 L-10,-60 L-3,-51 L3,-51 L10,-60 L8,-40 C10,-34 15,-22 11,0Z', `fill:${col}`)}</g>`; };
    let g = wzV.r(0, 0, 420, 240, 0, 'fill:#1e1b3a') + wzV.poly([[x0, y0], [W, y0], [W, y(hv)], [x0 + ((W - x0) * hv) / H, y(hv)]], 'fill:#fde68a;opacity:.16') + wzV.r(W, 8, 12, y0 - 8, 0, 'fill:#cbd5e1') + wzV.r(W - 3, y(hv), 6, y0 - y(hv), 0, 'fill:#0b0a18') + wzV.l(0, y0, 420, y0, 'stroke:#6b678e;stroke-width:2');
    g += wzV.l(x0, y0, x0 + ((W - x0) * hv) / H, y(hv), 'stroke:#fde68a;stroke-width:2;stroke-dasharray:5 4') + wzV.c(x0, y0, 9, 'fill:#fde047') + cat(X, s.h, WZC.o);
    g += wzV.t(X, y0 + 20, `${wzN(s.d)} m`, { f: '#93c5fd' }) + wzV.t(Math.min(W, 390), y0 + 20, `${wzN(s.D)} m`, { f: '#c4b5fd' }) + wzV.t(W - 12, Math.max(18, y(hv) - 10), H > 6.6 ? 'höher als die Wand' : `${wzN(H)} m`, { f: '#fff', b: 1, a: 'end' });
    return wzV.svg(420, 240, g, 'Lampe, Figur und Schatten an der Wand');
  },
  drag: (s, p) => { s.d = wzClamp(Math.round(((p[0] - 24) / 30) * 2) / 2, 1, 8); },
  drop: (s, k, api) => api.redo(),
  out: (s) => { const f = s.D / s.d; return [wzBig(`${wzN(s.h)} m · ${wzN(f)} = ${wzN(s.h * f)} m`), wzFacts([['Streckfaktor', `${wzN(s.D)} : ${wzN(s.d)} = ${wzN(f)}`, WZC.v], ['Schatten', `${wzN(s.h * f)} m`, WZC.o], ['Fläche wird', `${wzN(f * f)}-mal so groß`]])]; },
  missions: [['Der Schatten soll genau doppelt so hoch sein wie die Figur.', (s) => s.D === 2 * s.d], ['Mach einen genau 5 m hohen Schatten.', (s) => Math.abs((s.h * s.D) / s.d - 5) < 1e-9], ['Figur und Schatten sollen gleich groß sein.', (s) => s.d === s.D]],
  tip: 'Lampe, Figur und Schatten bilden zwei ähnliche Dreiecke. Darum gilt der zweite Strahlensatz: Schatten : Figur = Abstand Wand : Abstand Figur. So hat Thales die Höhe der Pyramiden gemessen.' });

const dtSort = (s) => [...s.v].sort((a, b) => a - b), dtMean = (s) => s.v.reduce((a, b) => a + b, 0) / s.v.length, dtMed = (s) => { const o = dtSort(s), n = o.length; return n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2; };
wz({ id: 'mittel', icon: 'scale', col: 'var(--green)', name: 'Mittelwert-Wippe', sub: 'Zieh die Punkte. Wo bleibt das Brett im Gleichgewicht?',
  s: { v: [2, 3, 3, 5, 7] },
  ctl: (s, api) => [wzB('Wert dazu', () => { if (s.v.length < 9) s.v.push(m4Ri(0, 10)); api.upd(); }), wzB('Wert weg', () => { if (s.v.length > 2) s.v.pop(); api.upd(); }), wzB('Ausreißer', () => { s.v[s.v.length - 1] = 10; api.upd(); })],
  view: (s) => {
    const X = (v) => 30 + v * 36, m = dtMean(s), md = dtMed(s), st = {}; let g = '';
    for (let i = 0; i <= 10; i++) g += wzV.l(X(i), 176, X(i), 184, 'stroke:var(--muted);stroke-width:2') + wzV.t(X(i), 200, String(i), { s: 13, f: 'var(--muted)' });
    g += wzV.r(18, 168, 384, 8, 4, 'fill:#b7793f') + wzV.poly([[X(m), 178], [X(m) - 17, 226], [X(m) + 17, 226]], `fill:${WZC.g}`) + wzV.t(X(m) > 300 ? X(m) - 24 : X(m) + 24, 222, `Mittelwert ${wzN(m)}`, { s: 14, b: 1, a: X(m) > 300 ? 'end' : 'start' });
    s.v.forEach((v, i) => { const k = (st[v] = (st[v] || 0) + 1); g += wzV.c(X(v), 170 - k * 24 + 9, 11.5, `fill:${WZC.b};stroke:var(--card);stroke-width:2;cursor:grab`, `data-i="${i}"`); });
    g += wzV.l(X(md), 22, X(md), 166, `stroke:${WZC.o};stroke-width:2.5;stroke-dasharray:5 4`) + wzV.t(X(md) > 300 ? X(md) - 8 : X(md) + 8, 30, `Median ${wzN(md)}`, { s: 14, b: 1, f: WZC.o, a: X(md) > 300 ? 'end' : 'start' });
    return wzV.svg(420, 236, g, 'Datenpunkte auf einer Wippe');
  },
  grab: (s, p, t) => { if (t.dataset?.i) return { i: +t.dataset.i }; let b = 0; s.v.forEach((v, i) => { if (Math.abs(30 + v * 36 - p[0]) < Math.abs(30 + s.v[b] * 36 - p[0])) b = i; }); return Math.abs(30 + s.v[b] * 36 - p[0]) < 20 ? { i: b } : null; },
  drag: (s, p, h) => { s.v[h.i] = wzClamp(Math.round((p[0] - 30) / 36), 0, 10); },
  out: (s) => { const o = dtSort(s), c = {}; o.forEach((v) => { c[v] = (c[v] || 0) + 1; }); const mx = Math.max(...Object.values(c)), mo = Object.keys(c).filter((k) => c[k] === mx); return [wzSay(`(${o.join(' + ')}) : ${o.length} = ${wzN(dtMean(s))}`), wzFacts([['Mittelwert', wzN(dtMean(s)), WZC.g], ['Median', wzN(dtMed(s)), WZC.o], ['Spannweite', wzN(o[o.length - 1] - o[0])], ['Am häufigsten', mx > 1 ? mo.join(', ') : 'keiner']])]; },
  missions: [['Mittelwert und Median sollen genau 6 sein.', (s) => dtMean(s) === 6 && dtMed(s) === 6], ['Der Mittelwert soll mindestens 2 größer sein als der Median.', (s) => dtMean(s) - dtMed(s) >= 2], ['Mach die Spannweite 0.', (s) => new Set(s.v).size === 1]],
  tip: 'Der Mittelwert ist der Punkt, an dem die Wippe im Gleichgewicht ist. Ein einzelner Ausreißer zieht ihn stark mit. Der Median ist der mittlere Wert der sortierten Liste, ihn stören Ausreißer kaum. Darum nimmt man ihn zum Beispiel beim Einkommen.' });

wz({ id: 'balken', icon: 'puzzle', col: 'var(--pink)', name: 'Balken-Trick', sub: 'Mal die Textaufgabe als Balken, dann siehst du die Lösung.',
  s: { sum: 30, d: 6, step: 0 },
  ctl: (s, api) => [wzR(api, 'Zusammen', 'sum', 10, 60, 1, (v) => `${v} Jahre`, WZC.v), wzR(api, 'Lena ist älter um', 'd', 0, 10, 1, (v) => `${v} Jahre`, WZC.o), wzB(['Unterschied abschneiden', 'Durch 2 teilen', 'Von vorn'][s.step], () => { s.step = (s.step + 1) % 3; api.redo(); }, 'primary')],
  view: (s) => {
    const t = (s.sum - s.d) / 2, k = 300 / 35, w = t * k, b = (y, n, extra) => wzV.t(12, y + 26, n, { s: 16, b: 1, a: 'start' }) + wzV.r(64, y, w, 40, 8, `fill:${WZC.b}`) + wzV.t(64 + w / 2, y + 26, s.step === 2 ? wzN(t) : '?', { s: 17, b: 1, f: '#fff' }) + (extra && s.d ? wzV.r(64 + w + (s.step ? 14 : 2), y, s.d * k, 40, 8, `fill:${WZC.o};opacity:${s.step ? 0.45 : 1}`) + wzV.t(64 + w + (s.step ? 14 : 2) + (s.d * k) / 2, y + 26, String(s.d), { s: 15, b: 1, f: '#fff' }) : '');
    return wzV.svg(420, 170, b(16, 'Tom') + b(68, 'Lena', 1) + wzV.t(12, 146, s.step === 0 ? `Alles zusammen: ${s.sum}` : s.step === 1 ? `Ohne den Unterschied: ${s.sum} − ${s.d} = ${s.sum - s.d}` : `Zwei gleiche Balken: ${s.sum - s.d} : 2 = ${wzN(t)}`, { s: 16, b: 1, a: 'start' }), 'Zwei Balken für Tom und Lena');
  },
  out: (s) => { const t = (s.sum - s.d) / 2; return [wzSay(`Lena ist ${s.d} Jahre älter als Tom. Zusammen sind sie ${s.sum}. Wie alt sind beide?`), s.step === 2 ? wzBig(`Tom ${wzN(t)}, Lena ${wzN(t + s.d)}`) : null, s.step === 2 ? wzSay(`Probe: ${wzN(t)} + ${wzN(t + s.d)} = ${s.sum}`) : null]; },
  missions: [['Löse eine Aufgabe bis zum Ende.', (s) => s.step === 2], ['Tom soll genau 12 sein und Lena 20.', (s) => s.sum === 32 && s.d === 8], ['Lena soll doppelt so alt sein wie Tom.', (s) => s.d > 0 && s.sum === 3 * s.d]],
  tip: 'Balken zeichnen hilft bei fast jeder Textaufgabe mit „mehr als“, „zusammen“ oder „doppelt so viel“. Als Gleichung sieht es so aus: x + (x + Unterschied) = Summe.' });
M5_SHELF.alg.push('treppe', 'dreisatz', 'balken'); M5_SHELF.geo.push('beamer'); M5_SHELF.zufall.push('mittel');
Object.assign(WZ_QUIZ.mathe, { einheit: 'treppe', dreisatz: 'dreisatz', strahl: 'beamer', daten: 'mittel', sach: 'balken', fehler: 'rechenweg' });
FQ_SUBJECTS.mathe.intro = 'Quizze nach Klassenstufe. Zu jedem Thema gibt es ein Werkzeug zum Ausprobieren.';
