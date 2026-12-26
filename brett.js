/* NextClassmate – Spiele-Ecke, Knobelspiele: Vier in einer Reihe, Tic-Tac-Toe und Paare finden.
   Während einer Runde wird die Seite nicht neu gebaut, nur das Spielfeld ändert sich. So laufen alle Bewegungen durch. */
'use strict';

/* ---------- Gemeinsames ---------- */
// Spielstand über mehrere Runden, solange die App offen ist
const duell = {};
const duellVon = (g) => (duell[`${g.id}-${g.duo ? 'duo' : 'nico'}`] ||= [0, 0]);
function duellBar(g, zeichen) {
  const d = duellVon(g), wer = (i, name) => el('span', { class: 'du-p', 'data-p': i }, zeichen[i], el('span', {}, el('b', {}, name), el('small', {}, '')), el('em', {}, String(d[i])));
  return el('div', { class: 'du-bar' }, wer(0, g.duo ? 'Spieler 1' : 'Du'), wer(1, g.duo ? 'Spieler 2' : 'Nico'));
}
// dran = 0 oder 1, bei -1 ist niemand dran
function duellSync(g, dran) {
  document.querySelectorAll('.du-p').forEach((n, i) => { n.classList.toggle('on', i === dran); n.querySelector('small').textContent = i === dran ? (i && !g.duo ? 'überlegt' : 'am Zug') : ''; n.querySelector('em').textContent = String(duellVon(g)[i]); });
}
function nicoSagt(g) { return g.duo ? null : el('div', { class: 'du-nico' }, nicoBild(g.pose || 'hallo'), el('b', { 'aria-live': 'polite' }, plain(g.say || (g.mode === 'hard' ? 'Heute schenke ich dir nichts.' : 'Viel Glück! Du fängst an.')))); }
function nicoZeigt(g, pose, say) {
  g.pose = pose; if (say) g.say = say;
  const box = document.querySelector('.du-nico'); if (!box) return;
  if (box.firstChild.dataset.pose !== pose) box.firstChild.replaceWith(nicoBild(pose));
  const t = plain(g.say || ''); if (t && box.lastChild.textContent !== t) box.lastChild.textContent = t;
}
const DU_SAY = { denkt: ['Hm, mal sehen …', 'Lass mich überlegen.', 'Interessant …', 'Moment …'], zug: ['Und jetzt du.', 'Was machst du daraus?', 'Dein Zug.', 'Pass gut auf.'], win: ['Stark gespielt!', 'Den habe ich nicht kommen sehen.', 'Verdient gewonnen!'], lose: ['Diesmal war ich dran.', 'Revanche?', 'Das war knapp!'], remis: ['Gleichstand. Noch eine?'] };
// Ende einer Partie: kurz wirken lassen, dann kommt das Ergebnis. wer: 0, 1 oder -1 (unentschieden)
function duellEnde(g, wer, text) {
  g.done = true; if (wer >= 0) duellVon(g)[wer]++;
  duellSync(g, -1);
  if (!g.duo) nicoZeigt(g, wer === 0 ? 'daumen' : wer === 1 ? 'jubelt' : 'hallo', fq.pick(DU_SAY[wer === 0 ? 'win' : wer === 1 ? 'lose' : 'remis']));
  if (g.duo && wer >= 0) { spConfetti(70); sfx('win'); }
  setTimeout(() => { if (sp.game === g) spEnd(text, !g.duo && wer === 0); }, wer >= 0 ? 1500 : 700);
}
// Auswahl vor dem Spiel: leichter Nico, guter Nico oder zu zweit
for (const [k, key] of [['tttMode', 'ttt'], ['fourMode', 'four']]) { const v = localStorage.getItem(`schulplaner.${key}`); sp[k] = ['easy', 'hard', 'duo'].includes(v) ? v : 'easy'; }
sp.tttArt = localStorage.getItem('schulplaner.tttArt') === 'drei' ? 'drei' : 'normal';
function vsSetupView(game) {
  const key = `${game}Mode`, opt = (k, store, id, name, sub) => el('button', { class: `memo-opt ${sp[k] === id ? 'on' : ''}`, 'aria-pressed': String(sp[k] === id), onclick: () => { sp[k] = id; localStorage.setItem(`schulplaner.${store}`, id); renderSpiele(); } }, el('b', {}, name), el('span', {}, sub));
  return el('div', { class: 'card memo-setup' }, el('h3', { class: 'mini' }, 'Gegen wen spielst du?'),
    el('div', { class: 'memo-opts' }, opt(key, game, 'easy', 'Nico leicht', 'Nico macht auch mal Fehler'), opt(key, game, 'hard', game === 'ttt' ? 'Nico schwer' : 'Nico gut', game === 'ttt' ? 'Nico spielt fast perfekt' : 'Nico denkt mit und stellt Fallen'), opt(key, game, 'duo', 'Zu zweit', 'Auf diesem Gerät')),
    ...(game === 'ttt' ? [el('h3', { class: 'mini' }, 'Regeln'), el('div', { class: 'memo-opts' }, opt('tttArt', 'tttArt', 'normal', 'Klassisch', 'Bis das Feld voll ist'), opt('tttArt', 'tttArt', 'drei', 'Nur drei Zeichen', 'Beim vierten verschwindet dein ältestes'))] : []));
}

/* ---------- Vier in einer Reihe ---------- */
const F_W = 7, F_H = 6;
const fourDrop = (b, c, p) => { for (let r = F_H - 1; r >= 0; r--) if (!b[r][c]) { b[r][c] = p; return r; } return -1; };
function fourWin(b, p) {
  for (let r = 0; r < F_H; r++) for (let c = 0; c < F_W; c++) {
    if (b[r][c] !== p) continue;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      let k = 1; while (k < 4 && b[r + dr * k]?.[c + dc * k] === p) k++;
      if (k === 4) return true;
    }
  }
  return false;
}
function fourScore(b) { // einfache Bewertung für Nico (2) gegen dich (1)
  let s = 0;
  for (let r = 0; r < F_H; r++) for (let c = 0; c < F_W; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const cells = [0, 1, 2, 3].map((k) => b[r + dr * k]?.[c + dc * k]); if (cells.some((x) => x === undefined)) continue;
    const a = cells.filter((x) => x === 2).length, h = cells.filter((x) => x === 1).length;
    if (a && !h) s += a === 3 ? 6 : a === 2 ? 2 : 0; if (h && !a) s -= h === 3 ? 8 : h === 2 ? 2 : 0;
  }
  for (let r = 0; r < F_H; r++) if (b[r][3] === 2) s += 2;
  return s;
}
function fourAi(g) {
  const cols = [...Array(F_W).keys()].filter((c) => !g.b[0][c]);
  const nach = (c, p) => { const b = g.b.map((x) => [...x]); fourDrop(b, c, p); return b; };
  let col = cols.find((c) => fourWin(nach(c, 2), 2));                      // selbst gewinnen
  if (col === undefined && (g.mode === 'hard' || Math.random() < 0.85)) col = cols.find((c) => fourWin(nach(c, 1), 1)); // dich blocken
  if (col === undefined && g.mode === 'hard') return fourSearch(g.b);
  if (col === undefined && Math.random() < 0.5) { // meistens kein Geschenk machen
    let best = -1e9;
    for (const c of fq.mix(cols)) { const b = nach(c, 2), schlecht = [...Array(F_W).keys()].some((x) => { if (b[0][x]) return false; const b2 = b.map((y) => [...y]); fourDrop(b2, x, 1); return fourWin(b2, 1); }); const v = fourScore(b) - Math.abs(3 - c) - (schlecht ? 100 : 0); if (v > best) { best = v; col = c; } }
  }
  return col ?? fq.pick(cols);
}
// Guter Nico: denkt 5 Züge voraus (Minimax mit Alpha-Beta), Mitte zuerst
function fourSearch(board) {
  const order = [3, 2, 4, 1, 5, 0, 6].filter((c) => c < F_W);
  const nega = (b, depth, alpha, beta, p) => {
    const o = p === 2 ? 1 : 2;
    if (fourWin(b, o)) return -1000 - depth;
    const moves = order.filter((c) => !b[0][c]);
    if (!moves.length) return 0;
    if (depth === 0) return (p === 2 ? 1 : -1) * fourScore(b);
    let best = -1e9;
    for (const c of moves) {
      const r = fourDrop(b, c, p);
      const v = -nega(b, depth - 1, -beta, -alpha, o);
      b[r][c] = 0;
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  };
  const b = board.map((x) => [...x]);
  let best = -1e9, col = order.find((c) => !b[0][c]);
  for (const c of order) {
    if (b[0][c]) continue;
    const r = fourDrop(b, c, 2);
    const v = -nega(b, 4, -1e9, 1e9, 1) + (Math.random() - 0.5);
    b[r][c] = 0;
    if (v > best) { best = v; col = c; }
  }
  return col;
}
function fourCells(b, p) {
  for (let r = 0; r < F_H; r++) for (let c = 0; c < F_W; c++) {
    if (b[r][c] !== p) continue;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const cells = [0, 1, 2, 3].map((k) => [r + dr * k, c + dc * k]);
      if (cells.every(([y, x]) => b[y]?.[x] === p)) return cells;
    }
  }
  return [];
}

const F4_W = 364, F4_H = 398, F4_N = 50, F4_X = 7, F4_Y = 58, F4_R = 20.5;
const F4_COL = [null, { a: '#e2604a', b: '#c44a36', c: '#f4907c' }, { a: '#f2b632', b: '#cf9214', c: '#ffd978' }];
function fourNew() { const g = sp.game; Object.assign(g, { b: Array.from({ length: F_H }, () => Array(F_W).fill(0)), turn: 1, fall: null, hover: 3, t: 0, wait: 0, fx: [], mode: sp.fourMode, duo: sp.fourMode === 'duo' }); }
function fourPut(g, c) {
  if (g.done || g.fall || g.b[0][c]) return false;
  const p = g.turn, r = fourDrop(g.b, c, p); g.fall = { r, c, p, y: -1.05, v: 0, n: 0 }; g.last = [r, c]; return true;
}
// Ein Schritt: Der Stein fällt, prallt leicht ab, danach ist der andere dran
function fourTick(g) {
  g.t++; spFxTick(g); const f = g.fall; if (!f) return;
  f.v += 0.018; f.y += f.v; if (f.y < f.r) return;
  f.y = f.r; if (!f.n) { sfx('tap'); spBuzz(8); } f.n++;
  if (f.n < 3 && f.v > 0.06) { f.v *= -0.28; return; }
  g.fall = null; const w = fourWin(g.b, f.p);
  if (w) { g.wins4 = fourCells(g.b, f.p); g.winT = g.t; for (const [r, c] of g.wins4) spBurst(g, F4_X + (c + 0.5) * F4_N, F4_Y + (r + 0.5) * F4_N, ['#ffe08a', '#fff', F4_COL[f.p].c], 12, 3.6, { star: true, grav: 0.05 }); }
  if (!g.demo) fourDanach(g, w ? f.p : 0); else g.turn = 3 - f.p;
}
function fourDanach(g, w) {
  if (w) { duellEnde(g, w - 1, g.duo ? `Spieler ${w} hat vier in einer Reihe!` : w === 1 ? 'Vier in einer Reihe, du hast gewonnen!' : 'Nico hat vier in einer Reihe.'); return; }
  if (g.b[0].every(Boolean)) { duellEnde(g, -1, 'Unentschieden, das Feld ist voll.'); return; }
  g.turn = 3 - g.turn; fourSync(g);
  if (g.duo) return;
  if (g.turn === 2) { nicoZeigt(g, 'denkt', Math.random() < 0.5 ? fq.pick(DU_SAY.denkt) : null); setTimeout(() => { if (sp.game !== g || g.done || g.turn !== 2 || g.fall) return; const c = fourAi(g); g.hover = c; setTimeout(() => { if (sp.game === g) fourPut(g, c); }, 260); }, 420); }
  else nicoZeigt(g, 'zeigt', Math.random() < 0.5 ? fq.pick(DU_SAY.zug) : null);
}
const fourDran = (g) => !g.done && !g.over && !g.fall && (g.duo || g.turn === 1);
function fourSync(g) {
  duellSync(g, g.done || g.over ? -1 : g.turn - 1);
  document.querySelectorAll('.f4-b').forEach((n, c) => { n.setAttribute('aria-label', `Spalte ${c + 1}`); n.disabled = g.done || g.over || !!g.b[0][c]; });
}
const f4Bild = {};
function fourStein(ctx, x, y, p) {
  let s = f4Bild[p];
  if (!s) {
    s = f4Bild[p] = document.createElement('canvas'); s.width = s.height = 96; const c = s.getContext('2d'), k = F4_COL[p]; c.scale(2, 2); c.translate(24, 24);
    c.fillStyle = k.b; c.beginPath(); c.arc(0, 0, 22.6, 0, 7); c.fill(); c.fillStyle = k.a; c.beginPath(); c.arc(0, -1.2, 21, 0, 7); c.fill();
    c.strokeStyle = k.b; c.lineWidth = 2; c.beginPath(); c.arc(0, 0.6, 14, 0, 7); c.stroke(); c.strokeStyle = k.c; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -1, 14, 0, 7); c.stroke();
    c.fillStyle = k.b; c.save(); c.translate(0, 0.8); if (p === 1) { spStarPath(c, 8.5); c.fill(); } else { c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); } c.restore(); c.fillStyle = k.c; c.translate(0, -0.6); if (p === 1) { spStarPath(c, 7.6); c.fill(); } else { c.beginPath(); c.arc(0, 0, 5.2, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0.4, 18, -2.5, -1.5); c.stroke();
  }
  ctx.drawImage(s, x - 24, y - 24, 48, 48);
}
function fourBrett() { // Vorderseite mit Löchern, einmal gezeichnet
  if (f4Bild.brett) return f4Bild.brett;
  const s = f4Bild.brett = document.createElement('canvas'); s.width = F4_W * 2; s.height = F4_H * 2; const c = s.getContext('2d'); c.scale(2, 2);
  const h = F_H * F4_N, y0 = F4_Y - 6;
  for (const x of [6, F4_W - 34]) { c.fillStyle = '#213c8e'; spRound(c, x, y0 + h, 28, 32, 6); c.fill(); c.fillStyle = '#3557bd'; spRound(c, x, y0 + h, 24, 29, 6); c.fill(); }
  c.fillStyle = '#213c8e'; spRound(c, 0, y0 + 5, F4_W, h + 12, 17); c.fill(); c.fillStyle = '#3f66d6'; spRound(c, 0, y0, F4_W, h + 12, 17); c.fill(); c.fillStyle = '#3558c2'; spRound(c, 2.5, y0 + 3, F4_W - 5, h + 7.5, 15); c.fill();
  const loch = (r, fn) => { for (let q = 0; q < F_H; q++) for (let x = 0; x < F_W; x++) { c.beginPath(); c.arc(F4_X + (x + 0.5) * F4_N, F4_Y + (q + 0.5) * F4_N, r, 0, 7); fn(); } };
  c.lineWidth = 3; c.strokeStyle = '#6486ea'; c.save(); c.translate(0, 1.4); loch(F4_R + 0.8, () => c.stroke()); c.restore(); c.strokeStyle = '#24429a'; c.save(); c.translate(0, -1); loch(F4_R + 0.6, () => c.stroke()); c.restore();
  c.globalCompositeOperation = 'destination-out'; loch(F4_R, () => c.fill()); c.globalCompositeOperation = 'source-over'; return s;
}
function fourPaint(ctx, g, dark) {
  const X = (c) => F4_X + (c + 0.5) * F4_N, Y = (r) => F4_Y + (r + 0.5) * F4_N, h = F_H * F4_N;
  ctx.fillStyle = dark ? 'rgba(0,0,0,.4)' : 'rgba(40,45,70,.13)'; ctx.beginPath(); ctx.ellipse(F4_W / 2, F4_H - 11, F4_W / 2 - 4, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = dark ? '#141a30' : '#e3e8f6'; spRound(ctx, 4, F4_Y - 3, F4_W - 8, h + 6, 14); ctx.fill();
  if (g.hover != null && !g.b[0][g.hover] && !g.done && !g.over && !g.fall && !g.demo) { // Vorschau: wo der Stein landet
    const p = g.turn; if (g.duo || p === 1) { let r = F_H - 1; while (r >= 0 && g.b[r][g.hover]) r--; ctx.globalAlpha = 0.26; fourStein(ctx, X(g.hover), Y(r), p); ctx.globalAlpha = 1; }
    fourStein(ctx, X(g.hover), 27 + Math.sin(g.t / 16) * 2, p);
  }
  for (let r = 0; r < F_H; r++) for (let c = 0; c < F_W; c++) if (g.b[r][c] && !(g.fall && g.fall.r === r && g.fall.c === c)) { ctx.globalAlpha = g.wins4 && !g.wins4.some(([y, x]) => y === r && x === c) ? 0.42 : 1; fourStein(ctx, X(c), Y(r), g.b[r][c]); } ctx.globalAlpha = 1;
  if (g.fall) fourStein(ctx, X(g.fall.c), Y(g.fall.y), g.fall.p);
  ctx.drawImage(fourBrett(), 0, 0, F4_W, F4_H);
  if (g.last && !g.fall && !g.wins4) { ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(X(g.last[1]), Y(g.last[0]), F4_R - 0.6, 0, 7); ctx.stroke(); }
  if (g.wins4) { const k = Math.min(1, (g.t - (g.winT || 0)) / 22) || 1, a = g.wins4[0], b = g.wins4[3]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; for (const [r, c] of g.wins4) { ctx.beginPath(); ctx.arc(X(c), Y(r), F4_R + Math.sin(g.t / 8) * 0.9, 0, 7); ctx.stroke(); } ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.moveTo(X(a[1]), Y(a[0])); ctx.lineTo(X(a[1]) + (X(b[1]) - X(a[1])) * k, Y(a[0]) + (Y(b[0]) - Y(a[0])) * k); ctx.stroke(); ctx.lineCap = 'butt'; }
  spFxDraw(ctx, g, F4_W, F4_H);
}
function fourDraw() { const g = sp.game, c = g?.id === 'four' && spCtx('four-cv', F4_W); if (!c) return; c.clearRect(0, 0, F4_W, F4_H); fourPaint(c, g, document.documentElement.dataset.theme === 'dark'); }
function fourLoop(ts) {
  const g = sp.game; if (!g || g.id !== 'four' || currentView !== 'spiele') return;
  spAdvance(g, ts, () => { fourTick(g); return false; }); fourDraw(); if (!g.over) g.raf = requestAnimationFrame(fourLoop);
}
function fourView() {
  const g = sp.game, cv = spCanvas('four-cv', F4_W, F4_H), stein = (p) => { const c = el('canvas', { class: 'du-st', width: 96, height: 96, 'aria-hidden': 'true' }), k = c.getContext('2d'); k.scale(2, 2); fourStein(k, 24, 24, p); return c; };
  const zug = (c) => { if (fourDran(g)) { g.hover = c; fourPut(g, c); } };
  const wrap = el('div', { class: 'f4' }, cv, el('div', { class: 'f4-bs' }, [...Array(F_W).keys()].map((c) => el('button', { class: 'f4-b', 'aria-label': `Spalte ${c + 1}`, onfocus: () => { g.hover = c; }, onclick: (e) => { if (!e.detail) zug(c); } }))));
  // Finger oder Maus wählen die Spalte, beim Loslassen fällt der Stein
  const col = (e) => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; return x < -0.05 || x > 1.05 || e.clientY > r.bottom + 30 ? null : Math.max(0, Math.min(F_W - 1, Math.floor((x * F4_W - F4_X) / F4_N))); };
  wrap.addEventListener('pointerdown', (e) => { g.druck = true; try { wrap.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } if (fourDran(g)) g.hover = col(e) ?? g.hover; });
  wrap.addEventListener('pointermove', (e) => { if (fourDran(g)) g.hover = col(e) ?? g.hover; });
  wrap.addEventListener('pointerup', (e) => { if (!g.druck) return; g.druck = false; const c = col(e); if (c != null) zug(c); });
  wrap.addEventListener('pointercancel', () => { g.druck = false; });
  cancelAnimationFrame(g.raf); g.lastTs = null; setTimeout(() => { if (sp.game !== g) return; fourSync(g); fourLoop(); }, 0);
  return el('div', { class: 'card sp-play du-play' }, nicoSagt(g), duellBar(g, [stein(1), stein(2)]), wrap);
}

/* ---------- Tic-Tac-Toe ---------- */
const TTT_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const tttWin = (b) => { for (const [a, c, d] of TTT_LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]; return b.every(Boolean) ? 'draw' : null; };
const tttLine = (b) => TTT_LINES.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d]) || [];
function tttNew() {
  const g = sp.game; Object.assign(g, { b: Array(9).fill(''), zug: { X: [], O: [] }, n: 0, mode: sp.tttMode, duo: sp.tttMode === 'duo', drei: sp.tttArt === 'drei' });
  g.turn = Math.random() < 0.5 ? 'X' : 'O'; if (!g.duo && g.turn === 'O') g.say = 'Ich fange an!';
}
// Bester Zug für Nico (◯). Bei „Nur drei Zeichen“ verschwindet beim vierten Zeichen das älteste, darum nur begrenzt weit rechnen.
function tttBest(g, tiefe) {
  const b = [...g.b], z = { X: [...g.zug.X], O: [...g.zug.O] };
  const suche = (me, d, al, be) => {
    const w = tttWin(b); if (w === 'X') return [-20 - d, -1]; if (w === 'O') return [20 + d, -1]; if (w === 'draw' || !d) return [0, -1];
    let best = [me === 'O' ? -99 : 99, -1];
    for (const i of [4, 0, 2, 6, 8, 1, 3, 5, 7]) {
      if (b[i]) continue; let weg = -1; if (g.drei && z[me].length > 2) { weg = z[me].shift(); b[weg] = ''; } b[i] = me; z[me].push(i);
      const v = suche(me === 'O' ? 'X' : 'O', d - 1, al, be)[0]; z[me].pop(); b[i] = ''; if (weg >= 0) { z[me].unshift(weg); b[weg] = me; }
      if (me === 'O' ? v > best[0] : v < best[0]) best = [v, i]; if (me === 'O') al = Math.max(al, v); else be = Math.min(be, v); if (al >= be) break;
    }
    return best;
  };
  return suche('O', tiefe, -99, 99)[1];
}
function tttAi(g) {
  const frei = g.b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  if (!g.n && !g.drei) return fq.pick([0, 2, 4, 6, 8]);
  return g.mode === 'hard' ? tttBest(g, g.drei ? 6 : 9) : Math.random() < 0.55 ? tttBest(g, 3) : fq.pick(frei);
}
function tttPut(g, i) {
  if (g.done || g.over || g.b[i]) return; const me = g.turn, z = g.zug[me];
  if (g.drei && z.length > 2) g.b[z.shift()] = '';
  g.b[i] = me; z.push(i); g.n++; sfx(me === 'X' ? 'tap' : 'pop'); spBuzz(5);
  const w = tttWin(g.b) || (g.drei && g.n >= 50 ? 'draw' : null);
  if (w) { g.line = tttLine(g.b); tttSync(g); duellEnde(g, w === 'draw' ? -1 : w === 'X' ? 0 : 1, w === 'draw' ? 'Unentschieden.' : g.duo ? `Spieler ${w === 'X' ? 1 : 2} hat gewonnen!` : w === 'X' ? 'Du hast gewonnen!' : 'Nico hat gewonnen.'); return; }
  g.turn = me === 'X' ? 'O' : 'X'; tttSync(g); tttNico(g);
}
function tttNico(g) {
  if (g.duo || g.done || g.over) return;
  if (g.turn !== 'O') { nicoZeigt(g, 'zeigt', Math.random() < 0.4 ? fq.pick(DU_SAY.zug) : null); return; }
  if (g.denkt) return; g.denkt = true; nicoZeigt(g, 'denkt', g.n && Math.random() < 0.4 ? fq.pick(DU_SAY.denkt) : null);
  setTimeout(() => { g.denkt = false; if (sp.game === g && !g.done && g.turn === 'O') tttPut(g, tttAi(g)); }, 650);
}
const TTT_SVG = { X: '<path pathLength="1" d="M13 14 Q28 29 47 46"/><path pathLength="1" d="M46 13 Q31 30 14 47"/>', O: '<path pathLength="1" d="M31 11 C12 10 8 30 14 41 C22 53 44 51 49 35 C53 20 42 11 29 11"/>' };
function tttSign(v) { const s = el('span', { class: `ttt-s ${v}` }); s.innerHTML = `<svg viewBox="0 0 60 60" aria-hidden="true">${TTT_SVG[v]}</svg>`; return s; }
function tttSync(g) {
  document.querySelectorAll('.ttt-c').forEach((n, i) => {
    const v = g.b[i], alt = n.dataset.v || ''; if (v !== alt) { n.dataset.v = v; n.replaceChildren(...(v ? [tttSign(v)] : [])); }
    n.classList.toggle('blass', !!v && g.drei && !g.line && !g.done && !g.over && g.turn === v && g.zug[v].length > 2 && g.zug[v][0] === i);
    n.disabled = !!v || g.done || g.over || (!g.duo && g.turn !== 'X'); n.setAttribute('aria-label', `Feld ${i + 1}${v ? `, ${v === 'X' ? 'Kreuz' : 'Kreis'}` : ''}`);
  });
  const l = g.line || [], q = document.querySelector('.ttt-strich'); if (q && l.length && !q.firstChild) { const p = (i) => [50 + (i % 3) * 100, 50 + Math.floor(i / 3) * 100], [a, b] = p(l[0]), [c, d] = p(l[2]), x = (c - a) * 0.17, y = (d - b) * 0.17; q.innerHTML = `<path pathLength="1" d="M${a - x} ${b - y} Q${(a + c) / 2 + 5} ${(b + d) / 2 - 5} ${c + x} ${d + y}"/>`; }
  duellSync(g, g.done || g.over ? -1 : g.turn === 'X' ? 0 : 1);
}
function tttView() {
  const g = sp.game, netz = el('span', { class: 'ttt-netz' }); netz.innerHTML = '<svg viewBox="0 0 300 300" aria-hidden="true"><path d="M101 8 Q98 150 102 293M199 6 Q203 140 198 294M7 99 Q150 103 294 98M6 201 Q160 197 293 202"/></svg><svg class="ttt-strich" viewBox="0 0 300 300" aria-hidden="true"></svg>';
  const feld = el('div', { class: 'ttt' }, netz, [...Array(9).keys()].map((i) => el('button', { class: 'ttt-c', 'aria-label': `Feld ${i + 1}`, onclick: () => { if (g.duo || g.turn === 'X') tttPut(g, i); } })));
  setTimeout(() => { if (sp.game === g) { tttSync(g); tttNico(g); } }, 0);
  return el('div', { class: 'card sp-play du-play' }, nicoSagt(g), duellBar(g, [tttSign('X'), tttSign('O')]), el('div', { class: 'ttt-blatt' }, feld), g.drei ? el('p', { class: 'muted small sp-hint' }, 'Jeder hat nur drei Zeichen. Das blasse verschwindet beim nächsten Zug.') : null);
}

/* ---------- Paare finden ---------- */
// Themen: Bilder oder Wissen (zum Beispiel Land und Hauptstadt). Allein oder gegen Nico.
const MEMO_THEMES = [
  { id: 'schule', name: 'Schule', img: [['bio', 'DNA'], ['chemie', 'Kolben'], ['deutsch', 'Bücher'], ['englisch', 'Englisch'], ['franzoesisch', 'Französisch'], ['geo', 'Landkarte'], ['geschichte', 'Säule'], ['informatik', 'Tasten'], ['kunst', 'Stifte'], ['lernen', 'Karteikasten'], ['mathe', 'Körper'], ['music', 'Klavier'], ['philosophie', 'Steine'], ['physik', 'Pendel'], ['politik', 'Wahlurne'], ['psychologie', 'Labyrinth'], ['religion', 'Kerzen'], ['sport', 'Ball'], ['wirtschaft', 'Münzen']].map(([f, t]) => [`img/fach/${f}.webp`, t]) },
  { id: 'tiere', name: 'Tiere', pics: ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐝', '🐢', '🐧', '🦋', '🐬', '🦒'] },
  { id: 'essen', name: 'Essen', pics: ['🍕', '🍩', '🍉', '🍔', '🌮', '🍓', '🧁', '🥨', '🍦', '🥐', '🍇', '🌽'] },
  { id: 'hobby', name: 'Hobbys', pics: ['⚽', '🎸', '🚀', '🎨', '🎲', '🏀', '🎧', '🪁', '🏓', '🎳', '🛹', '🎯'] },
  { id: 'haupt', name: 'Hauptstädte', pairs: [['Frankreich', 'Paris'], ['Italien', 'Rom'], ['Spanien', 'Madrid'], ['Polen', 'Warschau'], ['Österreich', 'Wien'], ['Schweiz', 'Bern'], ['Niederlande', 'Amsterdam'], ['Schweden', 'Stockholm'], ['Norwegen', 'Oslo'], ['Griechenland', 'Athen'], ['Portugal', 'Lissabon'], ['Tschechien', 'Prag'], ['Ungarn', 'Budapest'], ['Dänemark', 'Kopenhagen']] },
  { id: 'eng', name: 'Englisch', pairs: [['Hund', 'dog'], ['Katze', 'cat'], ['Haus', 'house'], ['Baum', 'tree'], ['Buch', 'book'], ['Schule', 'school'], ['Freund', 'friend'], ['Wasser', 'water'], ['Apfel', 'apple'], ['Fenster', 'window'], ['Stuhl', 'chair'], ['Vogel', 'bird'], ['Mond', 'moon'], ['Fluss', 'river']] },
  { id: 'mal', name: 'Einmaleins', mk: () => { const seen = new Set(), out = []; while (out.length < 14) { const x = 2 + Math.floor(Math.random() * 8), y = 3 + Math.floor(Math.random() * 7); if (seen.has(x * y)) continue; seen.add(x * y); out.push([`${x} · ${y}`, String(x * y)]); } return out; } },
];
const MEMO_SIZES = [{ n: 12, name: 'Klein', sub: '6 Paare' }, { n: 16, name: 'Mittel', sub: '8 Paare' }, { n: 24, name: 'Groß', sub: '12 Paare' }];
sp.memo = (() => { try { return { theme: 'schule', size: 16, vs: false, ...(JSON.parse(localStorage.getItem('schulplaner.memo')) || {}) }; } catch (e) { return { theme: 'schule', size: 16, vs: false }; } })();
const memoSaveCfg = () => localStorage.setItem('schulplaner.memo', JSON.stringify(sp.memo));

function memoSetupView() {
  const m = sp.memo, chip = (on, label, fn, sub) => el('button', { class: `memo-opt ${on ? 'on' : ''}`, 'aria-pressed': String(!!on), onclick: () => { fn(); memoSaveCfg(); renderSpiele(); } }, el('b', {}, label), sub ? el('span', {}, sub) : null);
  return el('div', { class: 'card memo-setup' }, el('h3', { class: 'mini' }, 'Thema'),
    el('div', { class: 'memo-opts' }, MEMO_THEMES.map((t) => chip(m.theme === t.id, t.name, () => { m.theme = t.id; }, t.pics || t.img ? 'Bilder' : 'Wissen'))),
    el('h3', { class: 'mini' }, 'Größe'), el('div', { class: 'memo-opts' }, MEMO_SIZES.map((z) => chip(m.size === z.n, z.name, () => { m.size = z.n; }, z.sub))),
    el('h3', { class: 'mini' }, 'Mitspieler'), el('div', { class: 'memo-opts' }, chip(!m.vs, 'Allein', () => { m.vs = false; }, 'Wenig Züge, schnell sein'), chip(m.vs && m.nico !== 'schlau', 'Nico leicht', () => { m.vs = true; m.nico = 'leicht'; }, 'Nico ist sehr vergesslich'), chip(m.vs && m.nico === 'schlau', 'Nico schlau', () => { m.vs = true; m.nico = 'schlau'; }, 'Nico passt gut auf')));
}
function memoNew() {
  const g = sp.game, m = sp.memo, th = MEMO_THEMES.find((t) => t.id === m.theme) || MEMO_THEMES[0], np = m.size / 2; let cards;
  if (th.img) cards = fq.mix(th.img).slice(0, np).flatMap(([src, t], k) => [{ k, t, src }, { k, t, src }]);
  else if (th.pics) cards = fq.mix(th.pics).slice(0, np).flatMap((e, k) => [{ k, t: e, pic: true }, { k, t: e, pic: true }]);
  else cards = fq.mix(th.mk ? th.mk() : th.pairs).slice(0, np).flatMap(([x, y], k) => [{ k, t: x }, { k, t: y, sec: true }]);
  Object.assign(g, { cards: fq.mix(cards).map((c) => ({ ...c, open: false, done: false })), pick: [], moves: 0, lock: false, combo: 0, bonus: 0, t0: 0, vs: m.vs, turn: 'me', mine: 0, flix: 0, mem: new Map(), theme: th, cols: m.size === 12 ? 3 : 4, neu: true });
}
// Wie gut Nico aufpasst: Anteil der Karten, die er sich merkt, und wie viele er höchstens gleichzeitig im Kopf hat.
// Eigene Einstellung, unabhängig von „Schwer“ in den Action-Spielen.
const MEMO_NICO = { leicht: { merkt: 0.22, platz: 3 }, schlau: { merkt: 0.5, platz: 6 } };
const memoRemember = (g, i) => {
  const n = MEMO_NICO[sp.memo.nico] || MEMO_NICO.leicht; if (!g.vs || Math.random() >= n.merkt) return;
  g.mem.delete(i); g.mem.set(i, g.cards[i].k); while (g.mem.size > n.platz) g.mem.delete(g.mem.keys().next().value); // die älteste vergisst er
};
const memoTime = (g) => { const s = g.t0 ? Math.floor(((g.t1 || Date.now()) - g.t0) / 1000) : 0; return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function memoFlip(i, who) {
  const g = sp.game, c = g.cards[i];
  if (!g.t0) { g.t0 = Date.now(); g.timer = setInterval(() => { if (sp.game === g) memoSync(g); }, 1000); }
  c.open = true; g.pick.push(i); memoRemember(g, i); sfx('tap'); spBuzz(4);
  if (g.pick.length < 2) { memoSync(g); return; }
  g.moves++; g.lock = true; const [a, b] = g.pick.map((k) => g.cards[k]), gleich = a.k === b.k; memoSync(g);
  // Erst fertig umdrehen lassen, dann zählt das Ergebnis
  setTimeout(() => {
    if (sp.game !== g) return;
    if (gleich) {
      a.done = b.done = true; a.by = b.by = who; g.pick.forEach((k) => g.mem.delete(k)); g.pick = []; g.lock = who !== 'me';
      if (who === 'me') { g.mine++; g.combo++; if (g.combo >= 2) { g.bonus += 5 * (g.combo - 1); g.pop = `${g.combo} Paare hintereinander!`; } else g.pop = ''; } else { g.flix++; g.pop = ''; }
      sfx(g.combo >= 2 && who === 'me' ? 'perfect' : 'eat'); spBuzz(8); memoSync(g);
      if (g.cards.every((x) => x.done)) { g.t1 = Date.now(); clearInterval(g.timer); g.fertig = true; memoSync(g); setTimeout(() => { if (sp.game === g) memoFinish(); }, 1000); return; }
      if (who === 'flix') setTimeout(() => memoFlixTurn(g), 700);
      return;
    }
    g.combo = 0; g.pop = ''; a.miss = b.miss = true; memoSync(g);
    setTimeout(() => {
      if (sp.game !== g) return; a.open = b.open = a.miss = b.miss = false; g.pick = []; g.lock = false;
      if (g.vs) g.turn = who === 'me' ? 'flix' : 'me'; if (g.turn === 'flix') { g.lock = true; setTimeout(() => memoFlixTurn(g), 650); }
      memoSync(g);
    }, who === 'flix' ? 1000 : 750);
  }, 340);
}
// Nico ist dran: nimmt ein Paar, das er sich gemerkt hat, sonst rät er
function memoFlixTurn(g) {
  if (sp.game !== g || g.over || g.fertig) return;
  g.turn = 'flix'; g.lock = true;
  const open = g.cards.map((c, i) => (c.done ? -1 : i)).filter((i) => i >= 0), known = [...g.mem.entries()].filter(([i]) => !g.cards[i].done); let a = -1, b = -1;
  for (const [i, k] of known) { const j = known.find(([x, y]) => y === k && x !== i); if (j) { a = i; b = j[0]; break; } }
  if (a < 0) { const fremd = open.filter((i) => !g.mem.has(i)); a = fq.pick(fremd.length ? fremd : open); }
  memoFlip(a, 'flix');
  setTimeout(() => {
    if (sp.game !== g || g.over) return;
    if (b < 0) { const k = g.cards[a].k, j = [...g.mem.entries()].find(([x, y]) => y === k && x !== a && !g.cards[x].done); b = j ? j[0] : fq.pick(open.filter((i) => i !== a)); }
    memoFlip(b, 'flix');
  }, 800);
}
function memoFinish() {
  const g = sp.game, np = g.cards.length / 2, sec = Math.floor((g.t1 - g.t0) / 1000);
  if (g.vs) { g.score = g.mine * 10; spEnd(g.mine > g.flix ? `Gewonnen! Du ${g.mine} : ${g.flix} Nico` : g.mine < g.flix ? `Nico gewinnt ${g.flix} : ${g.mine}` : `Unentschieden ${g.mine} : ${g.flix}`, g.mine > g.flix); return; }
  g.sterne = g.moves <= np * 1.4 ? 3 : g.moves <= np * 2 ? 2 : 1;
  g.score = Math.max(10, Math.min(1000, Math.round(np * 25 + g.bonus - (g.moves - np) * 5 - sec / 3)));
  const rec = g.score > (sp.best.memo2 || 0); if (rec) { sp.best.memo2 = g.score; spSave(); }
  spEnd(`${g.score} Punkte, ${g.moves} Züge in ${memoTime(g)}${rec ? '. Neuer Rekord!' : ''}`, true);
}
function memoSync(g) {
  document.querySelectorAll('.memo-c').forEach((n, i) => { const c = g.cards[i]; if (!c) return; for (const [k, v] of [['open', c.open || c.done], ['done', c.done], ['miss', c.miss], ['by-flix', c.by === 'flix'], ['fertig', g.fertig]]) n.classList.toggle(k, !!v);
    // Vorderseite erst beim Aufdecken einsetzen, sonst könnte man im Quelltext spicken
    const f = n.querySelector('.memo-front'); if ((c.open || c.done) && !f.firstChild) f.append(c.src ? el('img', { src: c.src, alt: '', draggable: 'false' }) : c.pic ? el('span', { class: 'keep-emo' }, c.t) : c.t);
    n.setAttribute('aria-label', c.open || c.done ? plain(c.t) || c.t : `Verdeckte Karte ${i + 1}`); });
  const set = (id, t) => { const e = document.getElementById(id); if (e && e.textContent !== t) e.textContent = t; };
  if (g.vs) { document.querySelectorAll('.du-p').forEach((n, i) => { const on = !g.over && !g.fertig && (g.turn === 'me') === !i; n.classList.toggle('on', on); n.querySelector('small').textContent = on ? (i ? 'sucht' : 'am Zug') : ''; n.querySelector('em').textContent = String(i ? g.flix : g.mine); }); }
  else { set('mm-z', String(g.moves)); set('mm-t', memoTime(g)); set('mm-p', `${g.cards.filter((c) => c.done).length / 2}/${g.cards.length / 2}`); }
  const p = document.getElementById('mm-pop'); if (p) { if (g.pop && p.textContent !== g.pop) { p.textContent = g.pop; p.classList.remove('da'); void p.offsetWidth; p.classList.add('da'); } else if (!g.pop) { p.textContent = g.theme.pics || g.theme.img ? '' : 'Finde, was zusammengehört'; p.classList.remove('da'); } }
}
function memoView() {
  const g = sp.game, neu = g.neu; g.neu = false; if (g.theme.img) for (const c of g.cards) { new Image().src = c.src; }
  const zahl = (id, name) => el('span', {}, el('b', { id }, '0'), el('small', {}, name)), kopf = () => nicoBild('kopf');
  const stats = g.vs ? el('div', { class: 'du-bar' }, [['Du', null], ['Nico', kopf()]].map(([name, ic]) => el('span', { class: 'du-p' }, ic, el('span', {}, el('b', {}, name), el('small', {}, '')), el('em', {}, '0')))) : el('div', { class: 'sn-hud' }, zahl('mm-z', 'Züge'), zahl('mm-t', 'Zeit'), zahl('mm-p', 'Paare'));
  setTimeout(() => { if (sp.game === g) memoSync(g); }, 0);
  return el('div', { class: 'card sp-play du-play' }, stats, el('p', { class: 'memo-pop', id: 'mm-pop' }, ''),
    el('div', { class: `memo memo-${g.cols} z${g.cards.length} ${neu ? 'neu' : ''}` }, g.cards.map((c, i) => el('button', { class: 'memo-c', style: `--i:${i}`, 'aria-label': `Verdeckte Karte ${i + 1}`, onclick: () => { if (g.lock || g.over || g.fertig || c.open || c.done || g.pick.length > 1 || (g.vs && g.turn !== 'me')) return; memoFlip(i, 'me'); } },
      el('span', { class: 'memo-in' }, el('span', { class: 'memo-back' }, kopf()), el('span', { class: `memo-front ${c.src ? 'bild' : c.pic ? '' : 'txt'} ${c.sec ? 'sec' : ''}` }))))));
}
