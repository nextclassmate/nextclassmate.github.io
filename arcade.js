/* NextClassmate – Spiele-Ecke, Action-Spiele: Nico fliegt, Bücherturm und Kreide-Knaller.
   Jedes Spiel hat drei Teile: …New (Start), …Tick (ein Spielschritt) und …Paint (zeichnen).
   Dieselben Teile laufen auch stumm in den bewegten Vorschaubildern (vorschau.js), dann ist g.demo gesetzt. */
'use strict';

/* ---------- Gemeinsames ---------- */
// Scharfe Zeichenfläche: so viele Bildpunkte, wie der Bildschirm wirklich hat (höchstens 2-fach, sonst wird es auf alten Handys langsam)
const spDpr = () => Math.min(2, Math.max(1, window.devicePixelRatio || 1));
function spCanvas(id, W, H) { const q = spDpr(); return el('canvas', { id, width: Math.round(W * q), height: Math.round(H * q), class: 'arcade-cv' }); }
function spCtx(id, W) {
  const cv = document.getElementById(id); if (!cv) return null;
  const ctx = cv.getContext('2d'), q = cv.width / W; ctx.setTransform(q, 0, 0, q, 0, 0); return ctx;
}
// Weicher Leuchtfleck, einmal gezeichnet und dann wiederverwendet (viel schneller als shadowBlur)
const spGlows = {};
function spGlow(ctx, x, y, r, c, a = 1) {
  let s = spGlows[c];
  if (!s) {
    s = spGlows[c] = document.createElement('canvas'); s.width = s.height = 64;
    const k = s.getContext('2d'), gr = k.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, c); gr.addColorStop(1, `${c}00`); k.fillStyle = gr; k.fillRect(0, 0, 64, 64);
  }
  const old = ctx.globalAlpha; ctx.globalAlpha = old * a; ctx.drawImage(s, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = old;
}
// Nico als Bild für die Spielfelder
const spFlixImgs = {};
function spFlix(mood = 'open') {
  const pose = { kopf: 'kopf', happy: 'jubelt', wow: 'denkt', sad: 'denkt' }[mood] || 'hallo';
  if (!spFlixImgs[pose]) { spFlixImgs[pose] = new Image(); spFlixImgs[pose].src = nicoSrc(pose); }
  return spFlixImgs[pose];
}
// Nico zeichnen: Mitte (x, y), Höhe w. head = nur der Kopf
function spFlixDraw(ctx, x, y, w, mood, head) {
  const img = spFlix(head ? 'kopf' : mood);
  if (!img.complete || !img.naturalWidth) return;
  const f = w / (head ? img.naturalWidth : img.naturalHeight), b = img.naturalWidth * f, h = img.naturalHeight * f;
  ctx.drawImage(img, x - b / 2, y - h / 2, b, h);
}
function spRound(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else ctx.rect(x, y, w, h); }
const spShade = (hex, t) => spMix(hex, t < 0 ? '#000000' : '#ffffff', Math.abs(t));
const spStage = (cols, v) => { const i = Math.max(0, Math.min(cols.length - 2, Math.floor(v))); return spMix(cols[i], cols[i + 1], v - i); };
const SP_FONT = 'system-ui, -apple-system, sans-serif';
function spText(ctx, txt, x, y, size, col = '#fff', line = 4, stroke = 'rgba(15,23,42,.6)', weight = 800) {
  ctx.font = `${weight} ${size}px ${SP_FONT}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = line; ctx.strokeStyle = stroke;
  if (line) ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y);
}
function spCloud(ctx, x, y, s, a = 1, dark = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.fillStyle = spMix('#c7d8ee', '#334155', dark); ctx.beginPath(); ctx.arc(-18, 5, 13, 0, 7); ctx.arc(0, 3, 19, 0, 7); ctx.arc(20, 5, 14, 0, 7); ctx.fill();
  ctx.fillStyle = spMix('#ffffff', '#64748b', dark); ctx.beginPath(); ctx.arc(-18, 1, 12, 0, 7); ctx.arc(-1, -4, 18, 0, 7); ctx.arc(19, 1, 13, 0, 7); ctx.fill();
  ctx.restore();
}
// Ansage in der Mitte ("Level 2", "Neuer Rekord!")
function spBanner(g, txt, sub, col) { g.banner = { txt, sub, col, t: 0 }; }
function spBannerDraw(ctx, g, W, y, still) {
  const b = g.banner; if (!b || b.t >= 100) return;
  const sc = still ? 1 : b.t < 12 ? 0.4 + b.t * 0.06 : 1.12 - Math.min(0.12, (b.t - 12) * 0.01);
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.globalAlpha = Math.min(1, (100 - b.t) / 20);
  let size = 40; ctx.font = `900 ${size}px ${SP_FONT}`; const w = ctx.measureText(b.txt).width; if (w > W - 40) size = Math.floor(size * (W - 40) / w);
  spText(ctx, b.txt, 0, 0, size, b.col || '#fde047', 8, 'rgba(15,23,42,.7)', 900);
  if (b.sub) { ctx.font = `800 15px ${SP_FONT}`; spText(ctx, b.sub, 0, 28, Math.min(15, 15 * (W - 36) / ctx.measureText(b.sub).width), '#fff', 4); }
  ctx.restore();
}
// Rekord eintragen (am Ende) und schon während des Spiels feiern
function spRecord(g) { if (g.demo) return false; const rec = g.score > (sp.best[g.id] || 0); if (rec) { sp.best[g.id] = g.score; spSave(); } return rec; }
function spRecordLive(g) {
  if (g.demo || g.recDone || !(g.prevBest > 0) || g.score <= g.prevBest) return;
  g.recDone = true; spBanner(g, 'Neuer Rekord!', `Alter Rekord: ${g.prevBest}`); spFlash(g, '#fde047', 0.35); spLater('level', 120); spConfetti(50); spBuzz([15, 40, 15]);
}
// Kleine Aufträge während der Runde: geschafft = Bonuspunkte, dann kommt der nächste
const SP_MISSIONS = {
  fly: [['6 Sterne sammeln', (g) => g.starN || 0, 6, 5], ['Durch einen Reifen fliegen', (g) => g.reifen || 0, 1, 4], ['3× perfekt fliegen', (g) => g.perfectN || 0, 3, 5], ['10 Stifte schaffen', (g) => g.passed, 10, 5], ['1 Extra holen', (g) => g.itemN || 0, 1, 3], ['12 Sterne sammeln', (g) => g.starN || 0, 12, 10], ['20 Stifte schaffen', (g) => g.passed, 20, 10]],
  tower: [['3× perfekt', (g) => g.perfectN || 0, 3, 5], ['8 Bücher stapeln', (g) => g.stack.length - 1, 8, 5], ['1 Goldbuch perfekt', (g) => g.goldN || 0, 1, 8], ['15 Bücher stapeln', (g) => g.stack.length - 1, 15, 8], ['6× perfekt', (g) => g.perfectN || 0, 6, 10]],
  brick: [['25 Steine zerschlagen', (g) => g.brokenN || 0, 25, 150], ['3 Extras fangen', (g) => g.itemN || 0, 3, 200], ['Combo 8 schaffen', (g) => (g.combo >= 8 ? 1 : 0), 1, 200], ['1 Dynamit zünden', (g) => g.tntN || 0, 1, 150], ['60 Steine zerschlagen', (g) => g.brokenN || 0, 60, 400]],
};
function spMission(g) {
  const list = SP_MISSIONS[g.id]; if (!list || g.demo) return;
  if (!g.mi) { g.miI = (g.miI ?? -1) + 1; const [txt, fn, n, pay] = list[g.miI % list.length], k = 1 + Math.floor(g.miI / list.length); g.mi = { txt, fn, n: k > 1 && n > 1 ? Math.round(n * 1.5) : n, pay: pay * k, base: fn(g) }; if (g.mi.fn(g) && g.mi.n === 1) g.mi.base = 0; }
  const m = g.mi; m.v = Math.max(0, Math.min(m.n, m.fn(g) - (m.n === 1 && g.id === 'brick' && /Combo/.test(m.txt) ? 0 : m.base)));
  if (m.v >= m.n) { g.score += m.pay; g.miDone = (g.miDone || 0) + 1; g.miFlash = 70; g.miTxt = `✓ ${m.txt}: +${m.pay}`; g.mi = null; spLater('coin', 90); spBuzz([8, 20, 8]); }
}
function spMissionDraw(ctx, g, W, y) {
  if (g.demo || g.over) return;
  const done = g.miFlash > 0, m = g.mi; if (done) g.miFlash--;
  const txt = done ? g.miTxt : m ? `${m.txt}  ${m.v || 0}/${m.n}` : ''; if (!txt) return;
  ctx.font = `700 12px ${SP_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(txt).width + 24;
  ctx.fillStyle = done ? '#16a34a' : 'rgba(15,23,42,.62)'; spRound(ctx, W / 2 - w / 2, y - 10, w, 20, 10); ctx.fill();
  if (!done && m && m.v) { ctx.save(); spRound(ctx, W / 2 - w / 2, y - 10, w, 20, 10); ctx.clip(); ctx.fillStyle = 'rgba(253,224,71,.38)'; ctx.fillRect(W / 2 - w / 2, y - 10, w * m.v / m.n, 20); ctx.restore(); }
  ctx.fillStyle = '#fff'; ctx.fillText(txt, W / 2, y + 0.5); ctx.textBaseline = 'alphabetic';
}
const spPunkte = (n) => `${n} ${n === 1 ? 'Punkt' : 'Punkte'}`;

// Gezeichnete Zeichen für Extras, überall gleich statt je nach Handy anders. (x, y) = Mitte, s = Größe
function spIcon(c, k, x, y, s = 1, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
  const kreis = (a, b, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); }, linie = (f, w, ...p) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); p.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); };
  if (k === 'shield') { c.fillStyle = '#2f7fd6'; c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(5, -7, 9, -7); c.quadraticCurveTo(9, 6, 0, 11); c.quadraticCurveTo(-9, 6, -9, -7); c.quadraticCurveTo(-5, -7, 0, -10); c.fill(); linie('#fff', 2.4, [-4, 0], [-1, 3], [4.5, -3]); }
  else if (k === 'magnet') { c.strokeStyle = '#dc3b34'; c.lineWidth = 5.4; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-6, 7); c.lineTo(-6, -1); c.arc(0, -1, 6, Math.PI, 0); c.lineTo(6, 7); c.stroke(); c.fillStyle = '#c3ccd8'; c.fillRect(-8.7, 5, 5.4, 4.6); c.fillRect(3.3, 5, 5.4, 4.6); }
  else if (k === 'slow') { kreis(-5.5, -7, 2.8, '#7a5cc9'); kreis(5.5, -7, 2.8, '#7a5cc9'); kreis(0, 0, 9, '#7a5cc9'); kreis(0, 0, 6.6, '#fff'); linie('#2b2f3a', 1.8, [0, -4], [0, 0], [3, 1.6]); }
  else if (k === 'fever' || k === 'fire') { c.fillStyle = '#ee6a24'; c.beginPath(); c.moveTo(1, -11); c.bezierCurveTo(2, -5, 9, -3, 8, 4); c.bezierCurveTo(7, 11, -7, 11, -8, 4); c.bezierCurveTo(-8, 0, -5, -2, -4, -5); c.bezierCurveTo(-2, -3, 1, -6, 1, -11); c.fill(); c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(0, -2); c.bezierCurveTo(4, 2, 5, 9, 0, 9); c.bezierCurveTo(-5, 9, -4, 3, 0, -2); c.fill(); }
  else if (k === 'wide') { linie('#2f7fd6', 3, [-9, 0], [9, 0]); linie('#2f7fd6', 3, [-5, -4.5], [-9.5, 0], [-5, 4.5]); linie('#2f7fd6', 3, [5, -4.5], [9.5, 0], [5, 4.5]); }
  else if (k === 'multi') { kreis(-5, 4, 4.2, '#7a5cc9'); kreis(5, 4, 4.2, '#7a5cc9'); kreis(0, -4.5, 4.2, '#7a5cc9'); for (const [a, b] of [[-6, 3], [4, 3], [-1, -5.5]]) kreis(a, b, 1.2, '#fff'); }
  else if (k === 'laser') { c.rotate(0.7); c.fillStyle = '#e2453c'; c.fillRect(-3, -4, 6, 13); c.fillStyle = '#f7d9a8'; c.beginPath(); c.moveTo(-3, -4); c.lineTo(3, -4); c.lineTo(0, -11); c.fill(); c.fillStyle = '#2b2f3a'; c.beginPath(); c.moveTo(-1.2, -8.2); c.lineTo(1.2, -8.2); c.lineTo(0, -11); c.fill(); c.fillStyle = '#f4a6b4'; c.fillRect(-3, 7, 6, 3); }
  else if (k === 'net') { c.strokeStyle = '#e2453c'; c.lineWidth = 4.4; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.stroke(); c.strokeStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, 7, i * 1.571 + 0.5, i * 1.571 + 1.05); c.stroke(); } }
  else if (k === 'life') { c.fillStyle = col || '#e2453c'; c.beginPath(); c.moveTo(0, 8.5); c.bezierCurveTo(-13, -1, -8, -10, 0, -4.5); c.bezierCurveTo(8, -10, 13, -1, 0, 8.5); c.fill(); kreis(-4, -3, 1.6, 'rgba(255,255,255,.65)'); }
  else if (k === 'mini') { kreis(0, -2, 7.5, '#f1f4f8'); c.fillStyle = '#f1f4f8'; c.fillRect(-4, 3, 8, 5.5); kreis(-3, -2, 2.1, '#2b2f3a'); kreis(3, -2, 2.1, '#2b2f3a'); linie('#2b2f3a', 1, [-1.4, 5], [-1.4, 8]); linie('#2b2f3a', 1, [1.4, 5], [1.4, 8]); }
  else if (k === 'bombe') { kreis(-1, 2, 7.6, '#2b3140'); kreis(-3.5, -0.5, 1.8, 'rgba(255,255,255,.6)'); linie('#8a6a45', 2, [3, -4], [6, -8]); kreis(7.4, -9, 2.6, '#ffb52e'); }
  c.restore();
}
// Dinge am Himmel über dem Bücherturm
function spHimmel(c, k, t) {
  const f = (col, fn) => { c.fillStyle = col; c.beginPath(); fn(); c.fill(); }, st = (col, w, fn) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); fn(); c.stroke(); }; c.lineCap = 'round';
  if (k === 'vogel') { const q = Math.sin(t / 130) * 6; for (const [x, y, s] of [[0, 0, 1], [-20, 9, 0.7], [19, 12, 0.75]]) st('#39424f', 2.4 * s, () => { c.moveTo(x - 9 * s, y - q * s); c.quadraticCurveTo(x - 4 * s, y - 5 * s, x, y); c.quadraticCurveTo(x + 4 * s, y - 5 * s, x + 9 * s, y - q * s); }); }
  else if (k === 'ballon') { f('#e2604a', () => c.arc(0, -8, 20, 0, 7)); f('#f2b632', () => c.ellipse(0, -8, 11, 20, 0, 0, 7)); f('#e2604a', () => c.ellipse(0, -8, 4, 20, 0, 0, 7)); f('rgba(255,255,255,.35)', () => c.ellipse(-9, -16, 4, 7, 0.5, 0, 7)); st('#7a5434', 1.2, () => { c.moveTo(-10, 9); c.lineTo(-5, 20); c.moveTo(10, 9); c.lineTo(5, 20); }); c.fillStyle = '#9a6a3c'; c.fillRect(-6, 20, 12, 8); }
  else if (k === 'drachen') { c.rotate(0.25); f('#2f8f57', () => { c.moveTo(0, -19); c.lineTo(13, -3); c.lineTo(0, 17); c.lineTo(-13, -3); }); f('#f2b632', () => { c.moveTo(0, -19); c.lineTo(13, -3); c.lineTo(0, -3); }); f('#e2604a', () => { c.moveTo(-13, -3); c.lineTo(0, 17); c.lineTo(0, -3); }); st('#fff', 1.6, () => { c.moveTo(0, 17); for (let i = 1; i < 9; i++) c.lineTo(Math.sin(t / 200 + i) * 5, 17 + i * 4); }); }
  else if (k === 'flugzeug') { f('#f7f9fc', () => c.ellipse(0, 0, 24, 6, 0, 0, 7)); f('#3558c2', () => { c.moveTo(-23, -2); c.lineTo(-29, -13); c.lineTo(-17, -4); }); f('#c9d3e3', () => { c.moveTo(-2, 1); c.lineTo(-14, 14); c.lineTo(-6, 14); c.lineTo(9, 1); }); f('#5b7285', () => { for (let i = 0; i < 5; i++) { c.moveTo(-9 + i * 5, -1.5); c.arc(-11 + i * 5, -1.5, 1.5, 0, 7); } }); }
  else if (k === 'mond') { spGlow(c, 0, 0, 44, '#fff6d8', 0.5); f('#f3efe0', () => c.arc(0, 0, 20, 0, 7)); f('#d8d2bd', () => { c.arc(-6, -5, 4.5, 0, 7); c.moveTo(11, 5); c.arc(7, 5, 4, 0, 7); c.moveTo(0, 11); c.arc(-3, 11, 3, 0, 7); }); }
  else if (k === 'satellit') { c.rotate(-0.4); c.fillStyle = '#3b67c9'; c.fillRect(-26, -5, 16, 10); c.fillRect(10, -5, 16, 10); st('#a9c0f0', 0.8, () => { for (const x of [-21, -15.5, 15, 20.5]) { c.moveTo(x, -5); c.lineTo(x, 5); } }); c.fillStyle = '#d5dbe4'; c.fillRect(-8, -8, 16, 16); st('#d5dbe4', 2, () => { c.moveTo(0, -8); c.lineTo(0, -14); }); f('#e2604a', () => c.arc(0, -15, 2.2, 0, 7)); }
  else if (k === 'planet') { st('#e7c98a', 4, () => c.ellipse(0, 0, 29, 8, -0.3, Math.PI, Math.PI * 2)); f('#d88a4a', () => c.arc(0, 0, 16, 0, 7)); f('#eab07a', () => c.ellipse(-2, -5, 13, 3, -0.3, 0, 7)); st('#f3dca8', 4, () => c.ellipse(0, 0, 29, 8, -0.3, 0, Math.PI)); }
  else { c.rotate(0.5); f('#ffb52e', () => { c.moveTo(-4, 15); c.lineTo(0, 26 + Math.sin(t / 60) * 4); c.lineTo(4, 15); }); f('#e2604a', () => { c.moveTo(-6, 5); c.lineTo(-13, 17); c.lineTo(13, 17); c.lineTo(6, 5); }); f('#f4f7fb', () => { c.moveTo(0, -22); c.quadraticCurveTo(12, -6, 7, 15); c.lineTo(-7, 15); c.quadraticCurveTo(-12, -6, 0, -22); }); f('#3558c2', () => c.arc(0, -4, 4, 0, 7)); }
}
// Das ganze Spielfeld samt Rand reagiert auf den Finger, nicht nur das Bild
function spFinger(box, fn) { box.classList.add('sp-finger'); box.addEventListener('pointerdown', (e) => { if (e.isPrimary !== false && !e.target.closest('button')) { e.preventDefault(); fn(e); } }); return box; }

/* ---------- Nico fliegt ---------- */
// Nico sitzt im Papierflieger. Tippen lässt ihn steigen. Zwischen den Buntstiften durch, nirgends anstoßen.
const FLY_W = 360, FLY_H = 540, FLY_X = 90, FLY_R = 15, FLY_GAP = 200;
const FLY_COLS = ['#f43f5e', '#f59e0b', '#8b5cf6', '#10b981', '#3b82f6'];
const FLY_ITEMS = { shield: { icon: '🛡️', name: 'Schutzschild!', c: '#38bdf8' }, magnet: { icon: '🧲', name: 'Sternen-Magnet!', c: '#f43f5e' }, slow: { icon: '⏰', name: 'Zeitlupe!', c: '#a78bfa' }, fever: { icon: '🔥', name: 'Doppelte Punkte!', c: '#f59e0b' } };
function flyNew() {
  const g = sp.game, hard = sp.level === 'schwer' && !g.demo;
  Object.assign(g, { y: FLY_H / 2, vy: 0, pipes: [], stars: [], items: [], rings2: [], spur: [], regen: 0, fx: [], pops: [], spark: [], t: 0, way: 0, next: 0, pipeN: 0, passed: 0, score: 0, started: false, paused: false, speed: hard ? 2.6 : 2.1, gap: hard ? 156 : 180, minGap: hard ? 126 : 140, combo: 0, fever: 0, magnet: 0, slow: 0, safe: 0, shield: false, clouds: [[40, 80, 0.9], [170, 150, 0.6], [270, 60, 1.1], [380, 190, 0.7]] });
  if (!g.demo) spKeys((e) => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); flyFlap(); } });
}
function flyUp(g) {
  g.vy = -6.4; g.flapT = 10; sfx('flap');
  spBurst(g, FLY_X - 18, g.y + 8, ['#ffffff', '#e0f2fe', '#fed7aa'], 5, 1.6, { grav: 0.04, life: 22, size: 3, dir: Math.PI * 0.8, spread: 1 });
}
function flyFlap() {
  const g = sp.game; if (!g || g.over || g.dead) return;
  flyUp(g);
  if (!g.started || g.paused) { g.started = true; g.paused = false; g.lastTs = null; document.getElementById('fly-hint')?.remove(); flyLoop(); }
}
function flySpawn(g) {
  if (g.regen > 0) { // Sternenregen: kurze Strecke ohne Stifte, dafür eine Welle aus Sternen
    g.regen--; const n = 7; for (let i = 0; i < n; i++) g.stars.push({ x: FLY_W + 30 + i * 28, y: 235 + Math.sin((i + (g.regen ? 0 : n)) * 0.45) * 85, a: i * 0.4 }); return;
  }
  if (!g.demo && g.pipeN && g.pipeN % 12 === 0 && g.regenAb !== g.pipeN) { g.regenAb = g.pipeN; g.regen = 2; spBanner(g, 'Sternenregen!', 'Sammel, so viele du kannst', '#fde047'); sfx('level'); }
  const n = ++g.pipeN, gap = Math.max(g.minGap, g.gap - n * 0.8), mv = n > 12 && Math.random() < Math.min(0.6, 0.2 + n * 0.008) ? 16 + Math.random() * 24 : 0;
  let base = g.demo ? FLY_H / 2 - gap / 2 + (Math.random() - 0.5) * 110 : 55 + Math.random() * (FLY_H - 30 - gap - 110);
  base = Math.max(45 + mv, Math.min(FLY_H - 75 - gap - mv, base));
  g.pipes.push({ x: FLY_W + 30, base, top: base, gap, mv, ph: Math.random() * 6, passed: false, c: n, n });
  const mid = base + gap / 2, cl = (y) => Math.max(60, Math.min(FLY_H - 90, y));
  if (n % 7 === 3) { g.items.push({ x: FLY_W + 158, y: cl(mid + (Math.random() - 0.5) * 80), k: fq.pick(['shield', 'shield', 'magnet', 'magnet', 'slow', 'fever']), a: 0 }); return; }
  if (n % 5 === 0) { g.rings2.push({ x: FLY_W + 158, y: cl(mid + (Math.random() - 0.5) * 150), a: 0 }); return; }
  const r = Math.random();
  if (r < 0.4) g.stars.push({ x: FLY_W + 158, y: cl(mid + (Math.random() - 0.5) * 120), a: 0 });
  else if (r < 0.65) { const d = Math.random() < 0.5 ? 1 : -1; for (let i = -1; i <= 1; i++) g.stars.push({ x: FLY_W + 158 + i * 28, y: cl(mid + d * (i * i * 18 - 20)), a: i }); }
}
function flyTick() {
  const g = sp.game;
  spFxTick(g); if (g.banner) g.banner.t++; if (g.flapT > 0) g.flapT--;
  g.pops.forEach((q) => { q.y -= 0.9; q.life--; }); g.pops = g.pops.filter((q) => q.life > 0);
  if (g.dead) { // Nico trudelt zu Boden, dann kommt das Ergebnis
    g.deadT++; g.vy = Math.min(g.vy + 0.5, 12); g.y = Math.min(g.y + g.vy, FLY_H - 44); g.spin = (g.spin || 0) + 0.25;
    return g.deadT > 55;
  }
  const v = g.speed * (g.slow > 0 ? 0.6 : 1), fx = FLY_X, r = FLY_R;
  g.t++; g.way += v; g.vy = Math.min(g.vy + 0.34, 9); g.y += g.vy;
  if (g.y < r + 2) { g.y = r + 2; g.vy = Math.max(0, g.vy); }
  if (g.way >= g.next) { g.next += FLY_GAP; flySpawn(g); }
  for (const p of g.pipes) { p.x -= v; if (p.mv) p.top = p.base + Math.sin(g.t / 34 + p.ph) * p.mv; }
  for (const st of g.stars) {
    st.x -= v; st.a += 0.08;
    const d = Math.hypot(st.x - fx, st.y - g.y);
    if (g.magnet > 0 && d < 150) { st.x += (fx - st.x) * 0.16; st.y += (g.y - st.y) * 0.16; }
    if (d < 27) {
      st.got = true; const pts = g.fever > 0 ? 2 : 1; g.score += pts; g.starN = (g.starN || 0) + 1; sfx('coin'); spBuzz(4);
      spBurst(g, st.x, st.y, ['#fde047', '#facc15', '#fff'], 12, 3.5, { star: true, grav: 0.04, size: 4 }); spRing(g, st.x, st.y, '#fde047', 40); flyPop(g, `+${pts}`, 'gold');
    }
  }
  g.stars = g.stars.filter((st) => !st.got && st.x > -30);
  // Goldreifen: mittendurch fliegen gibt Extrapunkte, mehrere hintereinander immer mehr
  for (const q of g.rings2) {
    q.x -= v; q.a += 0.05; if (q.got) { q.gt++; continue; }
    if (Math.abs(q.x - fx) < v + 1 && !q.vorbei) {
      if (Math.abs(q.y - g.y) < 32) { q.got = true; q.gt = 0; g.reifen = Math.min(5, (g.reifen || 0) + 1); const pts = (2 + g.reifen) * (g.fever > 0 ? 2 : 1); g.score += pts; sfx('perfect'); spLater('coin', 80); spBuzz([6, 20, 6]); flyPop(g, `Reifen! +${pts}`, 'gold'); spRing(g, q.x, q.y, '#fde047', 90); spBurst(g, q.x, q.y, ['#fde047', '#fff', '#f59e0b'], 20, 4.5, { star: true, grav: 0.03 }); }
      else { q.vorbei = true; g.reifen = 0; }
    }
  }
  g.rings2 = g.rings2.filter((q) => q.x > -40 && !(q.got && q.gt > 14));
  g.spur.forEach((q) => { q[0] -= v; }); if (g.t % 2 === 0) g.spur.push([fx - 26, g.y + 9]); if (g.spur.length > 34) g.spur.shift();
  for (const it of g.items) {
    it.x -= v; it.a += 0.06;
    if (Math.hypot(it.x - fx, it.y - g.y) < 32) {
      it.got = true; g.itemN = (g.itemN || 0) + 1; const d = FLY_ITEMS[it.k];
      if (it.k === 'shield') g.shield = true; if (it.k === 'magnet') g.magnet = 540; if (it.k === 'slow') g.slow = 360; if (it.k === 'fever') { g.fever = 420; g.feverN = (g.feverN || 0) + 1; }
      sfx('fever'); spBuzz([10, 20, 10]); flyPop(g, d.name, 'big'); spFlash(g, d.c, 0.3); spRing(g, it.x, it.y, d.c, 110); spBurst(g, it.x, it.y, [d.c, '#fff'], 22, 5, { star: true, grav: 0.04 });
    }
  }
  g.items = g.items.filter((it) => !it.got && it.x > -30);
  g.pipes = g.pipes.filter((p) => p.x > -70);
  g.clouds.forEach((c) => { c[0] -= v * 0.2 * c[2]; if (c[0] < -60) { c[0] = FLY_W + 60; c[1] = 50 + Math.random() * 170; } });
  let hit = false;
  if (g.y + r > FLY_H - 30) { if (g.safe > 0) { g.y = FLY_H - 30 - r; g.vy = -7; } else hit = true; }
  for (const p of g.pipes) {
    if (!(g.safe > 0) && flyHitsPencil(fx, g.y, r, p.x, p.top, p.gap)) hit = true;
    if (!hit && !p.passed && p.x + 52 < fx - r) {
      p.passed = true; g.passed++;
      // Perfekt: mitten durch die Lücke. 3 perfekte in Folge oder alle 10 Stifte: doppelte Punkte!
      const perfect = Math.abs(g.y - (p.top + p.gap / 2)) < p.gap * 0.2, near = Math.min(g.y - r - p.top, p.top + p.gap - g.y - r) < 9;
      g.combo = perfect ? g.combo + 1 : 0; if (perfect) g.perfectN = (g.perfectN || 0) + 1;
      if ((perfect && g.combo % 3 === 0) || g.passed % 10 === 0) { g.fever = 420; g.feverN = (g.feverN || 0) + 1; sfx('fever'); spBuzz([15, 30, 15]); flyPop(g, 'Doppelte Punkte!', 'big'); spFlash(g, '#fde047', 0.4); spShake(g, 6); }
      if (perfect) { spRing(g, fx, g.y, '#fff', 50); spBurst(g, fx, g.y, ['#fff', '#fde047'], 8, 3, { star: true, grav: 0.02, life: 26 }); }
      const pts = g.fever > 0 ? 2 : 1;
      g.score += pts; sfx(perfect ? 'perfect' : 'point');
      flyPop(g, `${perfect ? 'Perfekt! ' : near ? 'Puh, knapp! ' : ''}+${pts}`, pts > 1 ? 'gold' : '');
      if (g.passed % 10 === 0 && g.speed < 3.6) g.speed += 0.2;
    }
  }
  if (g.fever > 0) { g.fever--; if (g.t % 3 === 0) g.spark.push({ x: fx - 20, y: g.y + (Math.random() - 0.5) * 20, life: 30, c: ['#fde047', '#fb923c', '#f472b6'][(g.t / 3) % 3 | 0] }); }
  if (g.magnet > 0) g.magnet--; if (g.slow > 0) g.slow--; if (g.safe > 0) g.safe--;
  g.spark.forEach((q) => { q.x -= v + 0.6; q.life--; }); g.spark = g.spark.filter((q) => q.life > 0);
  if (hit && g.shield) { // Schild fängt einen Treffer ab
    g.shield = false; g.safe = 90; g.vy = -6; g.y = Math.min(g.y, FLY_H - 30 - r - 2); hit = false; sfx('crash'); spBuzz([20, 30, 20]); spShake(g, 10); flyPop(g, 'Schild gerettet!', 'big');
    spRing(g, fx, g.y, '#38bdf8', 120); spBurst(g, fx, g.y, ['#38bdf8', '#bae6fd', '#fff'], 26, 5, { grav: 0.05 });
  }
  if (hit) {
    g.dead = true; g.deadT = 0; g.vy = -6; sfx('crash'); spBuzz([30, 40, 30]); spShake(g, 18); spFlash(g, '#fff', 0.85);
    spBurst(g, fx, g.y, ['#fff', '#e2e8f0', '#fb923c', '#fed7aa'], 26, 5, { grav: 0.12 }); spBurst(g, fx, g.y, ['#fde047'], 8, 3, { star: true, grav: 0.02 });
  } else { spMission(g); spRecordLive(g); }
  return false;
}
// Genaue Kollision: Stiftkörper (Rechteck) und Spitze (Dreieck), nicht nur ein grober Kasten
function flyDistSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function flyHitsPencil(cx, cy, r, x, top, gap) {
  const w = 52, tip = 26;
  const rect = (y0, y1) => { if (y1 <= y0) return false; const nx = Math.max(x, Math.min(cx, x + w)), ny = Math.max(y0, Math.min(cy, y1)); return Math.hypot(cx - nx, cy - ny) < r; };
  const tri = (a, b, c) => {
    const sgn = (p, q, t) => (p[0] - t[0]) * (q[1] - t[1]) - (q[0] - t[0]) * (p[1] - t[1]);
    const P = [cx, cy], d1 = sgn(P, a, b), d2 = sgn(P, b, c), d3 = sgn(P, c, a);
    if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) return true;
    return flyDistSeg(cx, cy, ...a, ...b) < r || flyDistSeg(cx, cy, ...b, ...c) < r || flyDistSeg(cx, cy, ...c, ...a) < r;
  };
  const by = top + gap;
  return rect(0, top - tip) || (top > 0 && tri([x, top - tip], [x + w, top - tip], [x + w / 2, top]))
    || rect(by + tip, FLY_H - 30) || tri([x, by + tip], [x + w, by + tip], [x + w / 2, by]);
}
function flyPop(g, text, kind) { g.pops = g.pops.filter((q) => (kind === 'big') !== (q.kind === 'big') || q.life < 25); g.pops.push({ text, kind, x: kind === 'big' ? FLY_W / 2 : 130, y: kind === 'big' ? FLY_H / 2 - 90 : g.y - 32, life: kind === 'big' ? 80 : 45 }); }
function flyLoop(ts) {
  const g = sp.game; if (!g || g.id !== 'fly' || g.over) return;
  if (currentView !== 'spiele') { g.paused = true; g.lastTs = null; return; }
  const hit = spAdvance(g, ts, flyTick);
  flyDraw();
  if (hit) {
    if (g.passed > (sp.best.flyN || 0)) { sp.best.flyN = g.passed; spSave(); }
    const rec = spRecord(g);
    spEnd(rec && g.score ? `🎉 Neuer Rekord: ${spPunkte(g.score)}!` : `✏️ ${spPunkte(g.score)} (${g.passed} ${g.passed === 1 ? 'Stift' : 'Stifte'}${g.starN ? `, ${g.starN} ⭐` : ''}${g.miDone ? `, ${g.miDone} 🎯` : ''})`, rec && g.score > 0); return;
  }
  g.raf = requestAnimationFrame(flyLoop);
}
function flyDraw() { const g = sp.game; if (!g || g.id !== 'fly') return; const ctx = spCtx('fly-cv', FLY_W); if (ctx) flyPaint(ctx, g); }
function flyPaint(ctx, g) {
  const W = FLY_W, H = FLY_H;
  ctx.save(); spShakeApply(ctx, g);
  // Himmel: Morgen, Abendrot, Dämmerung, Nacht, je weiter du kommst
  g.skyV = (g.skyV || 0) + (Math.min(3, (g.demo ? g.demoSky || 0 : g.score) / 18) - (g.skyV || 0)) * 0.02;
  const v = g.skyV, night = Math.max(0, Math.min(1, v - 1.6));
  const sky = ctx.createLinearGradient(0, 0, 0, H - 60);
  sky.addColorStop(0, spStage(['#3ba4f0', '#e8663c', '#4c2a85', '#0b1026'], v)); sky.addColorStop(0.55, spStage(['#a5dcfb', '#fbb36b', '#b0579f', '#1d2350'], v)); sky.addColorStop(1, spStage(['#eaf7ff', '#fde9b0', '#f7a6b4', '#3b3a78'], v));
  ctx.fillStyle = sky; ctx.fillRect(-20, -20, W + 40, H + 40);
  if (night > 0) { ctx.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { ctx.globalAlpha = night * (0.35 + 0.65 * Math.abs(Math.sin(g.t / 34 + i))); const s = i % 7 ? 1.4 : 2.4; ctx.fillRect((i * 89 + 7) % W, (i * 53) % (H - 200), s, s); } ctx.globalAlpha = 1; }
  // Sonne sinkt, Mond geht auf
  if (v < 2) { const sy = 90 + v * 150; spGlow(ctx, 285, sy, 95, '#fff3c4', 0.85); ctx.fillStyle = spStage(['#fffbe6', '#ffd27a', '#ff9a5c', '#ff9a5c'], v); ctx.beginPath(); ctx.arc(285, sy, 24, 0, 7); ctx.fill(); }
  if (night > 0) { const my = 170 - night * 80; ctx.globalAlpha = night; spGlow(ctx, 285, my, 70, '#e2e8f0', 0.5); ctx.fillStyle = '#f1f5f9'; ctx.beginPath(); ctx.arc(285, my, 21, 0, 7); ctx.fill(); ctx.fillStyle = '#cbd5e1'; for (const [a, b, r] of [[-6, -5, 5], [7, 4, 4], [-3, 9, 3]]) { ctx.beginPath(); ctx.arc(285 + a, my + b, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  for (const [x, y, s] of g.clouds) spCloud(ctx, x, y, s, 0.95, night * 0.8);
  // Ferne Berge, Schulstadt und Wiese: drei Ebenen, die sich verschieden schnell bewegen
  const hill = (f, base, amp, len, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) { const q = (x + g.way * f) / len; ctx.lineTo(x, base - amp * (0.5 + 0.35 * Math.sin(q) + 0.15 * Math.sin(q * 2.3 + 1))); } ctx.lineTo(W + 12, H); ctx.fill(); };
  hill(0.12, H - 60, 110, 80, spStage(['#b5d9ee', '#d98f7a', '#6b4a8f', '#232a58'], v));
  flyTown(ctx, g, v, night);
  hill(0.55, H - 26, 62, 62, spStage(['#7fd08a', '#b9a94e', '#4f6a63', '#16323a'], v));
  const tree = spStage(['#3f9d58', '#8a7f33', '#365a55', '#0f272c'], v);
  for (let i = 0; i < 6; i++) { const x = ((i * 83 + 20 - g.way * 0.55) % 498 + 498) % 498 - 40, s = 0.8 + (i % 3) * 0.25; ctx.fillStyle = '#6b4a2f'; ctx.fillRect(x - 2, H - 56, 4, 26); ctx.fillStyle = tree; ctx.beginPath(); ctx.arc(x, H - 62, 15 * s, 0, 7); ctx.arc(x - 9 * s, H - 53, 11 * s, 0, 7); ctx.arc(x + 9 * s, H - 53, 11 * s, 0, 7); ctx.fill(); }
  // Rekordfahne an der Stelle, an der du beim letzten Mal am weitesten warst
  const flagN = g.demo ? 0 : sp.best.flyN || 0;
  for (const p of g.pipes) {
    const by = p.top + p.gap;
    flyPencil(ctx, p.x, p.top, false, p.c); flyPencil(ctx, p.x, by, true, p.c + 2);
    if (flagN && p.n === flagN + 1) { const x = p.x - 28; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(x, 40, 2.5, H - 70); ctx.fillStyle = '#e11d48'; ctx.beginPath(); ctx.moveTo(x, 104); ctx.lineTo(x - 58, 114); ctx.lineTo(x, 126); ctx.fill(); ctx.font = `800 9px ${SP_FONT}`; ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.fillText('REKORD', x - 4, 118); }
  }
  for (const st of g.stars) { ctx.save(); ctx.translate(st.x, st.y + Math.sin(st.a) * 4); spGlow(ctx, 0, 0, 26, '#fde047', 0.75); ctx.scale(0.35 + 0.65 * Math.abs(Math.cos(st.a * 0.6)), 1); ctx.fillStyle = '#eab308'; spStarPath(ctx, 14); ctx.fill(); ctx.fillStyle = '#fef08a'; spStarPath(ctx, 9); ctx.fill(); ctx.restore(); }
  for (const it of g.items) { const d = FLY_ITEMS[it.k], y = it.y + Math.sin(it.a) * 6; spGlow(ctx, it.x, y, 40, d.c, 0.7); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(it.x, y, 19, 0, 7); ctx.fill(); ctx.strokeStyle = d.c; ctx.lineWidth = 3; ctx.stroke(); spIcon(ctx, it.k, it.x, y, 1.12); }
  for (const q of g.rings2) flyReif(ctx, q, false);
  // Rasen
  const gr = ctx.createLinearGradient(0, H - 30, 0, H); gr.addColorStop(0, spStage(['#5cc46a', '#a89a3a', '#41615a', '#12303a'], v)); gr.addColorStop(1, spStage(['#2f8f46', '#7a6b22', '#2b4642', '#0a1d24'], v));
  ctx.fillStyle = gr; ctx.fillRect(-20, H - 30, W + 40, 50); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(-20, H - 30, W + 40, 2);
  ctx.strokeStyle = spStage(['#8be08f', '#cfc05a', '#5d847a', '#1f4a55'], v); ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i < 26; i++) { const x = ((i * 15 - g.way) % 390 + 390) % 390 - 10; ctx.moveTo(x, H - 29); ctx.lineTo(x + (i % 2 ? 3 : -3), H - 35 - (i % 3) * 2); } ctx.stroke();
  for (const q of g.spark) { ctx.globalAlpha = q.life / 30; ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x, q.y, 2 + (q.life / 30) * 4, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (g.spur.length > 2 && !g.dead) { ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; for (let i = 1; i < g.spur.length; i++) { if (i % 4 > 1) continue; ctx.globalAlpha = i / g.spur.length * 0.6; ctx.beginPath(); ctx.moveTo(...g.spur[i - 1]); ctx.lineTo(...g.spur[i]); ctx.stroke(); } ctx.globalAlpha = 1; ctx.lineCap = 'butt'; }
  flyFlixDraw(ctx, g);
  for (const q of g.rings2) flyReif(ctx, q, true);
  spFxDraw(ctx, g, W, H);
  if (g.fever > 0 && !g.demo) { // goldener Rahmen während der Bonus-Phase
    ctx.strokeStyle = g.fever < 90 && Math.floor(g.fever / 8) % 2 ? 'rgba(251,191,36,.3)' : `rgba(251,191,36,${0.7 + 0.3 * Math.sin(g.t / 5)})`; ctx.lineWidth = 8; spRound(ctx, 4, 4, W - 8, H - 8, 16); ctx.stroke();
  }
  if (!g.demo) {
    spText(ctx, String(g.score), W / 2, 58, 42, '#fff', 6, 'rgba(15,23,42,.45)', 900);
    if (g.fever > 0) spText(ctx, 'Punkte ×2', W / 2, 82, 15, '#fde047'); else if (g.combo % 3) spText(ctx, `Perfekt-Serie ${g.combo % 3}/3`, W / 2, 82, 13);
    // Laufende Extras links oben mit Restzeit
    let iy = 26; for (const [k, t, max] of [['shield', g.shield ? 1 : 0, 1], ['magnet', g.magnet, 540], ['slow', g.slow, 360]]) if (t > 0) {
      const d = FLY_ITEMS[k]; ctx.fillStyle = 'rgba(15,23,42,.5)'; ctx.beginPath(); ctx.arc(26, iy, 15, 0, 7); ctx.fill(); ctx.strokeStyle = d.c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(26, iy, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * t / max); ctx.stroke(); spIcon(ctx, k, 26, iy, 0.85); iy += 36;
    }
    spMissionDraw(ctx, g, W, H - 14);
  }
  for (const q of g.pops) {
    const big = q.kind === 'big'; if (g.demo && big) continue;
    ctx.globalAlpha = Math.min(1, q.life / 20); spText(ctx, q.text, q.x, q.y, Math.round((big ? 25 : 18) * (big ? 1 + Math.max(0, (q.life - 60) / 20) * 0.5 : 1)), big || q.kind === 'gold' ? '#fde047' : '#fff', big ? 6 : 4, 'rgba(15,23,42,.6)', 900);
  }
  ctx.globalAlpha = 1;
  if (!g.demo) spBannerDraw(ctx, g, W, H * 0.3);
  ctx.restore();
}
// Goldreifen in zwei Hälften: die hintere liegt hinter Nico, die vordere vor ihm
function flyReif(ctx, q, vorn) {
  const k = q.got ? 1 + q.gt * 0.06 : 1; ctx.save(); ctx.globalAlpha = q.got ? Math.max(0, 1 - q.gt / 14) : q.vorbei ? 0.45 : 1; ctx.translate(q.x, q.y + (q.got ? 0 : Math.sin(q.a) * 2)); ctx.scale(k, k);
  if (!vorn) spGlow(ctx, 0, 0, 52, '#fde047', 0.4); const von = vorn ? -Math.PI / 2 : Math.PI / 2;
  for (const [f, w, dx] of [['#b97a08', 9, 1], ['#f7bf2a', 6.5, 0], ['#fff1b0', 2, -1.4]]) { ctx.strokeStyle = f; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(dx, 0, 13, 37, 0, von, von + Math.PI); ctx.stroke(); } ctx.restore();
}
// Häuserzeile mit der Schule, nachts gehen die Fenster an
function flyTown(ctx, g, v, night) {
  const H = FLY_H, wall = spStage(['#8fb6cf', '#b57366', '#56407c', '#1a2148'], v), roof = spStage(['#7299b5', '#9a5a50', '#463269', '#141a3c'], v), lit = `rgba(255,214,120,${0.25 + night * 0.75})`;
  for (let k = 0; k < 9; k++) {
    const x = ((k * 62 - g.way * 0.25) % 558 + 558) % 558 - 100, school = k === 4, w = school ? 92 : 40 + (k * 7) % 16, h = school ? 66 : 38 + (k * 23) % 40, y = H - 62 - h;
    ctx.fillStyle = wall; ctx.fillRect(x, y, w, h + 40); ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + w / 2, y - (school ? 26 : 16)); ctx.lineTo(x + w + 4, y); ctx.fill();
    ctx.fillStyle = lit; for (let a = 0; a < (school ? 5 : 2); a++) for (let b = 0; b < 3; b++) if ((a + b + k) % 4) ctx.fillRect(x + 9 + a * 16, y + 9 + b * 16, 7, 9);
    if (school) { ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(x + w / 2, y - 8, 7, 0, 7); ctx.fill(); ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + w / 2, y - 12); ctx.lineTo(x + w / 2, y - 8); ctx.lineTo(x + w / 2 + 3.5, y - 6); ctx.stroke(); }
  }
}
function flyFlixDraw(ctx, g) {
  if (g.safe > 0 && !g.dead && Math.floor(g.safe / 5) % 2) return; // blinkt, solange er unverwundbar ist
  ctx.save(); ctx.translate(FLY_X, g.y); ctx.rotate(g.dead ? g.spin : Math.max(-0.42, Math.min(0.6, g.vy / 14)));
  if (g.fever > 0 && !g.dead) spGlow(ctx, 0, 0, 52, '#fbbf24', 0.85);
  // Schal flattert hinterher
  ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-8, 9); for (let i = 1; i <= 5; i++) ctx.lineTo(-8 - i * 6, 7 + Math.sin(g.t / 4 - i * 0.9) * i * 0.9); ctx.stroke(); ctx.lineCap = 'butt';
  // Papierflieger
  const f = g.flapT > 0 ? g.flapT * 0.5 : 0;
  ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(38, 9); ctx.lineTo(-30, 8); ctx.lineTo(-16, 26); ctx.fill();
  spFlixDraw(ctx, -2, -10, 42, g.dead ? 'wow' : g.fever > 0 || g.combo > 0 ? 'happy' : 'open', true);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(38, 9); ctx.lineTo(-36, 2 - f); ctx.lineTo(-22, 15); ctx.fill();
  ctx.fillStyle = '#e8eef6'; ctx.beginPath(); ctx.moveTo(38, 9); ctx.lineTo(-22, 15); ctx.lineTo(-16, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(71,85,105,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(38, 9); ctx.lineTo(-22, 15); ctx.stroke();
  ctx.restore();
  if (g.shield && !g.dead) { const r = 34 + Math.sin(g.t / 8) * 1.5; ctx.fillStyle = 'rgba(56,189,248,.16)'; ctx.strokeStyle = 'rgba(186,230,253,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(FLY_X, g.y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(FLY_X, g.y, r - 6, 3.6, 4.5); ctx.stroke(); }
}
// Ein Buntstift als Hindernis: einmal schön gezeichnet, dann nur noch kopiert. (x, y) = Höhe der Spitze
const flyPencils = {};
function flyPencil(ctx, x, y, up, n) {
  const c = FLY_COLS[n % FLY_COLS.length], w = 52, L = 520, tip = 26;
  let s = flyPencils[c];
  if (!s) {
    s = flyPencils[c] = document.createElement('canvas'); s.width = w * 2; s.height = L * 2; const k = s.getContext('2d'); k.scale(2, 2);
    const by = L - tip, body = k.createLinearGradient(0, 0, w, 0);
    for (const [p, q] of [[0, -0.3], [0.24, -0.16], [0.26, 0.12], [0.36, 0.34], [0.44, 0.06], [0.7, 0], [0.72, -0.24], [1, -0.42]]) body.addColorStop(p, spShade(c, q));
    const wood = k.createLinearGradient(0, 0, w, 0); wood.addColorStop(0, '#c98d4e'); wood.addColorStop(0.35, '#fbe0b4'); wood.addColorStop(1, '#b87b3f');
    k.fillStyle = wood; k.beginPath(); k.moveTo(0, by - 1); k.lineTo(w, by - 1); k.lineTo(w / 2, L); k.fill();
    k.strokeStyle = 'rgba(146,90,40,.35)'; k.lineWidth = 0.8; for (const q of [12, 20, 31, 40]) { k.beginPath(); k.moveTo(q, by); k.lineTo(w / 2 + (q - w / 2) * 0.25, L - 7); k.stroke(); }
    k.fillStyle = spShade(c, -0.15); k.beginPath(); k.moveTo(w / 2 - 9, L - 9); k.quadraticCurveTo(w / 2, L - 13, w / 2 + 9, L - 9); k.lineTo(w / 2, L); k.fill();
    k.fillStyle = body; k.fillRect(0, 0, w, by - 5); k.beginPath(); // gewellter Rand, wie frisch gespitzt
    k.moveTo(0, by - 6); for (const [a, b] of [[0, 13], [13, 37], [37, 52]]) k.quadraticCurveTo((a + b) / 2, by + 7, b, by - 6); k.fill();
    const gold = k.createLinearGradient(0, 0, w, 0); gold.addColorStop(0, '#a16207'); gold.addColorStop(0.35, '#fef9c3'); gold.addColorStop(1, '#854d0e');
    k.fillStyle = gold; k.fillRect(0, by - 34, w, 3); k.fillRect(0, by - 28, w, 1.5);
  }
  if (up) { ctx.save(); ctx.translate(x, y); ctx.scale(1, -1); ctx.drawImage(s, 0, -L, w, L); ctx.restore(); } else ctx.drawImage(s, x, y - L, w, L);
}
function flyView() {
  const g = sp.game, cv = spCanvas('fly-cv', FLY_W, FLY_H);
  spFlix('kopf'); setTimeout(flyDraw, 0); setTimeout(() => { if (sp.game === g && !g.started) flyDraw(); }, 250);
  return spFinger(el('div', { class: 'card sp-play' },
    el('p', { class: 'muted small sp-hint' }, `${sp.best.fly ? `Rekord: ${sp.best.fly} · ` : ''}3× genau mittig durch gibt doppelte Punkte`),
    el('div', { class: 'arcade-wrap' }, cv, g.over ? null : el('div', { class: 'arcade-hint', id: 'fly-hint' }, g.started ? 'Tippen zum Weiterfliegen' : 'Tipp irgendwo, dann steigt Nico'))), () => flyFlap());
}

/* ---------- Bücherturm ---------- */
// Ein Buch schwebt hin und her. Tippen lässt es fallen. Was übersteht, bricht ab.
const TW_W = 360, TW_H = 540, TW_BH = 26, TW_HOVER = 16;
const TW_COLS = ['#c0392b', '#d9702b', '#c99a1c', '#2f8f57', '#1f8a99', '#2f62b8', '#6b46b8', '#b83a78'];
const TW_TITLES = ['Mathe 8', 'Faust', 'Biologie', 'Atlas', 'English G', 'Physik', 'Die Räuber', 'Latein', 'Chemie', 'Geschichte', 'Duden', 'Emil', 'Musik', 'Krabat', 'Politik', 'Formeln', 'Español', 'Momo'];
const TW_SKY = [[6, 'vogel', 60], [11, 'ballon', 306], [17, 'drachen', 48], [23, 'flugzeug', 300], [30, 'mond', 60], [37, 'satellit', 300], [45, 'planet', 54], [54, 'rakete', 300], [63, 'satellit', 56], [72, 'planet', 300], [84, 'mond', 60], [95, 'rakete', 60]];
function towerNew() {
  const g = sp.game, w = 200, hard = sp.level === 'schwer' && !g.demo;
  Object.assign(g, { stack: [{ x: (TW_W - w) / 2, w, c: '#475569', title: 'NextClassmate' }], cur: null, dir: 1, speed: hard ? 3.4 : 2.6, score: 0, perfect: 0, bonus: 0, pops: [], falling: [], fx: [], cam: 0, t: 0, save: true, slow: 0, started: false, mood: 'open', moodT: 0 });
  towerNext();
  if (!g.demo) spKeys((e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); towerDrop(); } });
}
function towerNext() {
  const g = sp.game, n = g.stack.length, top = g.stack[n - 1];
  // Ab 12 Büchern bewegen sich manche ungleichmäßig, jedes 8. ist ein Goldbuch
  g.cur = { x: n % 2 ? -top.w * 0.5 : TW_W - top.w * 0.5, w: top.w, c: TW_COLS[n % TW_COLS.length], title: TW_TITLES[(n * 7 + (g.seed ||= 1 + Math.floor(Math.random() * 17))) % TW_TITLES.length], pages: n % 4 === 2, gold: n % 8 === 0, mag: n % 11 === 0 && n % 8 !== 0, wave: n > 12 && n % 3 === 0 };
  g.dir = n % 2 ? 1 : -1;
}
const towerMood = (g, m) => { g.mood = m; g.moodT = 55; };
function towerDrop() {
  const g = sp.game; if (!g || g.over || !g.cur) return;
  if (!g.started) { g.started = true; g.lastTs = null; document.getElementById('tower-hint')?.remove(); towerLoop(); return; }
  if (g.paused) { g.paused = false; g.lastTs = null; towerLoop(); return; }
  towerPlace(g);
}
function towerPlace(g) {
  const top = g.stack[g.stack.length - 1], c = g.cur, n = g.stack.length;
  let left = Math.max(c.x, top.x), right = Math.min(c.x + c.w, top.x + top.w);
  const by = TW_H - 40 - (n - g.cam) * TW_BH - TW_BH / 2;
  if (right - left <= 0) {
    if (g.save) { // einmal pro Runde fängt Nico ein daneben gegangenes Buch auf
      g.save = false; g.perfect = 0; const w = Math.max(40, top.w * 0.75); left = top.x + (top.w - w) / 2; right = left + w;
      towerMood(g, 'wow'); sfx('fever'); spBuzz([20, 40, 20]); spShake(g, 8); spFlash(g, '#fb923c', 0.3); spBanner(g, 'Gerettet!', 'Nico hat das Buch aufgefangen. Das geht nur 1×!', '#fdba74');
      spBurst(g, (left + right) / 2, by, ['#fb923c', '#fff', '#fde047'], 24, 5, { star: true, grav: 0.06 });
    } else { g.falling.push({ ...c, y: n, vy: 0, vx: g.dir * 1.5, rot: 0, vr: g.dir * 0.06 }); g.cur = null; g.dead = true; towerMood(g, 'sad'); g.moodT = 999; sfx('crash'); spShake(g, 14); spFlash(g, '#ef4444', 0.35); spBuzz([30, 40, 30]); towerFinish(g); return; }
  } else if (Math.abs(c.x - top.x) < (c.mag ? 24 : 5)) { // perfekt getroffen
    left = top.x; right = top.x + top.w; g.perfect++; g.perfectN = (g.perfectN || 0) + 1; sfx(g.perfect >= 3 ? 'fever' : 'perfect'); spBuzz(8); g.flash = 10; towerMood(g, 'happy');
    let b = g.perfect >= 3 ? g.perfect - 1 : 0; if (c.gold) { b += 5; g.goldN = (g.goldN || 0) + 1; sfx('coin'); } g.bonus += b;
    if (g.perfect >= 3 && right - left < 200) { const add = Math.min(10, 200 - (right - left)); left = Math.max(0, left - add / 2); right = Math.min(TW_W, right + add / 2); } // Buch wächst wieder
    if (g.perfect % 5 === 0) { g.slow = 3; spBanner(g, 'Zeitlupe!', '5× perfekt: Die nächsten 3 Bücher sind langsam', '#c4b5fd'); }
    g.pops.push({ t: 0, txt: c.mag ? 'Magnetbuch!' : c.gold ? `Goldbuch! +${1 + b}` : b ? `PERFEKT! +${1 + b}` : 'Perfekt!', y: n });
    spRing(g, (left + right) / 2, by, g.perfect >= 3 || c.gold ? '#fde047' : '#fff', 90 + Math.min(120, g.perfect * 15));
    spBurst(g, (left + right) / 2, by, ['#fde047', '#fff', c.c], 10 + Math.min(30, g.perfect * 4), 3 + Math.min(4, g.perfect * 0.5), { star: true, grav: 0.06 }); spShake(g, Math.min(8, 2 + g.perfect));
  } else {
    g.perfect = 0; sfx('pop'); const lft = c.x < top.x, cut = lft ? left : right;
    if (right - left < 40) towerMood(g, 'wow');
    if (lft) g.falling.push({ x: c.x, w: top.x - c.x, c: c.c, gold: c.gold, y: n, vy: 0, vx: -1.2, rot: 0, vr: -0.05 });
    else g.falling.push({ x: right, w: c.x + c.w - right, c: c.c, gold: c.gold, y: n, vy: 0, vx: 1.2, rot: 0, vr: 0.05 });
    spBurst(g, cut, by, ['#fef3c7', '#fff', c.c], 10, 2.2, { grav: 0.08, life: 28, dir: lft ? Math.PI : 0, spread: 2 }); spShake(g, 3);
  }
  g.wob = Math.min(5, 1.2 + Math.abs(c.x - top.x) * 0.09); g.wobT = 0;
  g.stack.push({ ...c, x: left, w: right - left, dr: 6 });
  if (g.slow > 0 && g.perfect % 5) g.slow--;
  if ((g.stack.length - 1) % 5 === 0) g.speed = Math.min(7, g.speed + 0.32);
  const h = g.stack.length - 1;
  if (h % 10 === 0) { spBanner(g, `${h} Bücher!`, h >= 40 ? 'Du stapelst im Weltall!' : h >= 30 ? 'Hallo Mond!' : h >= 20 ? 'Über den Wolken!' : 'Immer weiter!'); sfx('level'); spConfetti(40); }
  towerScore(g); spMission(g); towerScore(g); spRecordLive(g);
  towerNext();
}
// Punkte = Bücher + Perfekt-Bonus + erledigte Aufträge
function towerScore(g) { const base = g.stack.length - 1 + g.bonus; g.extra = (g.extra || 0) + Math.max(0, g.score - (g.lastScore ?? g.score)); g.score = base + g.extra; g.lastScore = g.score; }
function towerFinish(g) {
  if (g.demo) return;
  const h = g.stack.length - 1; if (h > (sp.best.towerH || 0)) { sp.best.towerH = h; spSave(); }
  const rec = spRecord(g);
  setTimeout(() => { if (sp.game === g) spEnd(rec && g.score ? `🎉 Neuer Rekord: ${spPunkte(g.score)}!` : `📚 ${spPunkte(g.score)} (${h} ${h === 1 ? 'Buch' : 'Bücher'}${g.bonus ? `, +${g.bonus} Perfekt-Bonus` : ''}${g.miDone ? `, ${g.miDone} 🎯` : ''})`, rec && g.score > 0); }, 900);
}
function towerTick() {
  const g = sp.game; g.t++;
  if (g.cur) { const v = g.speed * (g.slow > 0 ? 0.55 : 1) * (g.cur.wave ? 0.45 + 1.1 * Math.abs(Math.sin(g.t / 26)) : 1); g.cur.x += g.dir * v; if (g.cur.x > TW_W - g.cur.w * 0.15) g.dir = -1; if (g.cur.x < -g.cur.w * 0.85) g.dir = 1; }
  for (const f of g.falling) { f.vy += 0.05; f.y -= f.vy; f.x += f.vx || 0; f.rot = (f.rot || 0) + (f.vr || 0); }
  for (const b of g.stack) if (b.dr > 0) b.dr--; if (g.wob > 0.05) { g.wob *= 0.95; g.wobT++; }
  spFxTick(g); if (g.banner) g.banner.t++; if (g.moodT > 0 && --g.moodT === 0) g.mood = 'open'; if (g.flash > 0) g.flash--;
  g.pops.forEach((p) => p.t++); g.pops = g.pops.filter((p) => p.t < 40);
  g.falling = g.falling.filter((f) => f.y > g.cam - 20);
  g.cam += (Math.max(0, g.stack.length - 12) - g.cam) * 0.1;
  return false;
}
function towerLoop(ts) {
  const g = sp.game; if (!g || g.id !== 'tower' || g.over) return;
  if (currentView !== 'spiele') { g.paused = true; g.lastTs = null; return; }
  spAdvance(g, ts, towerTick); towerDraw();
  g.raf = requestAnimationFrame(towerLoop);
}
function towerDraw() { const g = sp.game; if (!g || g.id !== 'tower') return; const ctx = spCtx('tower-cv', TW_W); if (ctx) towerPaint(ctx, g); }
// Ein liegendes Buch: Buchrücken mit Titel und Goldstreifen, oder von vorne mit Seiten
function towerBook(ctx, b, y) {
  const h = TW_BH - 1, x = b.x, w = b.w, c = b.gold ? '#e0a800' : b.c; if (w < 1) return;
  const gr = ctx.createLinearGradient(0, y - h, 0, y); for (const [p, q] of [[0, 0.1], [0.18, 0.32], [0.45, 0], [1, -0.38]]) gr.addColorStop(p, spShade(c, q));
  if (b.pages) { // Seitenschnitt zwischen zwei Deckeln
    ctx.fillStyle = '#f5ecd7'; ctx.fillRect(x + 3, y - h + 4, Math.max(0, w - 6), h - 8); ctx.fillStyle = 'rgba(120,90,50,.28)'; for (let i = 0; i < 4; i++) ctx.fillRect(x + 3, y - h + 6.5 + i * 4, Math.max(0, w - 6), 0.9);
    ctx.fillStyle = gr; spRound(ctx, x, y - h, w, 4.5, 2); ctx.fill(); ctx.fillStyle = spShade(c, -0.25); spRound(ctx, x, y - 4.5, w, 4.5, 2); ctx.fill();
    if (w > 50) { ctx.fillStyle = '#e11d48'; ctx.fillRect(x + w * 0.72, y - 6, 5, 11); }
  } else {
    ctx.fillStyle = gr; spRound(ctx, x, y - h, w, h, 4); ctx.fill();
    if (w > 26) { ctx.fillStyle = b.gold ? '#fff7cc' : '#e9c46a'; for (const q of [8, 12, w - 14, w - 10]) ctx.fillRect(x + q, y - h + 1, 1.8, h - 2); }
    ctx.font = `800 ${b.gold ? 13 : 12}px Georgia, serif`; ctx.textAlign = 'center'; const t = b.gold ? '★ GOLD ★' : b.title;
    if (t && w > ctx.measureText(t).width + 38) { ctx.fillStyle = b.gold ? '#6b4a00' : '#fdf0cf'; ctx.fillText(t, x + w / 2, y - h / 2 + 4.5); }
  }
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x + 3, y - h + 2, Math.max(0, w - 6), 1.6);
}
function towerPaint(ctx, g) {
  const W = TW_W, H = TW_H, now = performance.now();
  ctx.save(); spShakeApply(ctx, g);
  // Je höher der Turm, desto höher am Himmel: Tag, Abend, Nacht, Weltall
  const cam = g.cam + (g.demo ? g.demoCam || 0 : 0), hv = Math.min(3, cam / 11), space = Math.max(0, Math.min(1, hv - 1));
  const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, spStage(['#4aaef2', '#e9713d', '#2b1f6b', '#05060f'], hv)); bg.addColorStop(1, spStage(['#dff3ff', '#ffe2a6', '#c86aa4', '#221c52'], hv));
  ctx.fillStyle = bg; ctx.fillRect(-20, -20, W + 40, H + 40);
  if (space > 0) { ctx.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { ctx.globalAlpha = space * (0.35 + 0.65 * Math.abs(Math.sin(i + now / 700))); const s = i % 9 ? 1.4 : 2.6; ctx.fillRect((i * 97) % W, (i * 61 + cam * 8) % H, s, s); } ctx.globalAlpha = 1; }
  if (hv < 2) for (let i = 0; i < 6; i++) { const x = ((i * 131 + now / 90 * (0.5 + (i % 3) * 0.25)) % (W + 120)) - 60, y = ((i * 118 + cam * 15) % (H + 120)) - 60; spCloud(ctx, x, y, 0.7 + (i % 3) * 0.3, Math.min(1, 2 - hv) * 0.85); }
  const yOf = (i) => H - 40 - (i - g.cam) * TW_BH, gy = H - 40 + cam * 13;
  // Schulhof ganz unten, zieht langsam nach unten weg
  if (gy < H + 220) {
    ctx.fillStyle = '#9cc7e4'; for (let i = 0; i < 7; i++) { const h = 40 + (i * 37) % 50; ctx.fillRect(i * 58 - 14, gy - h, 46, h + 60); }
    ctx.fillStyle = '#d98b62'; ctx.fillRect(14, gy - 104, 112, 150); ctx.fillStyle = '#b4543a'; ctx.beginPath(); ctx.moveTo(4, gy - 104); ctx.lineTo(70, gy - 144); ctx.lineTo(136, gy - 104); ctx.fill();
    ctx.fillStyle = '#e8f4ff'; for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) ctx.fillRect(24 + a * 25, gy - 92 + b * 28, 15, 18); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(70, gy - 119, 9, 0, 7); ctx.fill(); ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(70, gy - 125); ctx.lineTo(70, gy - 119); ctx.lineTo(75, gy - 116); ctx.stroke();
    for (const [x, s] of [[306, 1.2], [346, 0.9], [268, 0.8]]) { ctx.fillStyle = '#7a5434'; ctx.fillRect(x - 4, gy - 40 * s, 8, 50 * s); ctx.fillStyle = '#3f9d58'; ctx.beginPath(); ctx.arc(x, gy - 62 * s, 24 * s, 0, 7); ctx.arc(x - 15 * s, gy - 46 * s, 17 * s, 0, 7); ctx.arc(x + 15 * s, gy - 46 * s, 17 * s, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.arc(x - 7 * s, gy - 69 * s, 11 * s, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#6fc27a'; ctx.fillRect(-20, gy - 12, W + 40, 240);
  }
  ctx.textAlign = 'center'; for (const [h, ic, x] of TW_SKY) { const y = H - 200 - (h - cam) * 15; if (y < -40 || y > H + 40) continue; ctx.save(); ctx.translate(x + Math.sin(now / 900 + h) * 8, y + Math.cos(now / 1100 + h) * 4); spHimmel(ctx, ic, now); ctx.restore(); }
  // Tisch
  const ty = yOf(0); if (ty < H + 40) { const wd = ctx.createLinearGradient(0, ty, 0, ty + 60); wd.addColorStop(0, '#b9824c'); wd.addColorStop(1, '#7a4f28'); ctx.fillStyle = wd; ctx.fillRect(-20, ty, W + 40, 80); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-20, ty, W + 40, 2); ctx.fillStyle = 'rgba(70,40,15,.25)'; for (let i = 0; i < 4; i++) ctx.fillRect((i * 97) % 300, ty + 9 + i * 8, 90, 1.2); }
  // Rekordlinie
  const rh = g.demo ? 0 : sp.best.towerH || 0;
  if (rh > 2 && g.stack.length - 1 <= rh) { const y = yOf(rh + 1); ctx.strokeStyle = 'rgba(225,29,72,.8)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#e11d48'; spRound(ctx, W - 74, y - 9, 68, 18, 9); ctx.fill(); ctx.font = `800 10px ${SP_FONT}`; ctx.fillStyle = '#fff'; ctx.fillText(`Rekord ${rh}`, W - 40, y + 3.5); }
  const from = Math.max(0, Math.floor(g.cam) - 3);
  for (let i = from; i < g.stack.length; i++) { const b = g.stack[i]; const wx = g.wob > 0.05 ? Math.sin(g.wobT / 5) * g.wob * ((i - from) / 13) ** 2 : 0; towerBook(ctx, wx ? { ...b, x: b.x + wx } : b, yOf(i) - (b.dr > 0 ? (b.dr / 6) ** 2 * TW_HOVER : 0)); } // Der Turm schwankt nach jedem Buch leicht nach
  for (const f of g.falling) { const y = yOf(f.y); ctx.save(); ctx.translate(f.x + f.w / 2, y - TW_BH / 2); ctx.rotate(f.rot || 0); towerBook(ctx, { ...f, x: -f.w / 2, title: '' }, TW_BH / 2); ctx.restore(); }
  if (g.cur && !g.over) { // schwebendes Buch und sein Schatten auf dem Turm
    const c = g.cur, top = g.stack[g.stack.length - 1], a = Math.max(c.x, top.x), b = Math.min(c.x + c.w, top.x + top.w), y = yOf(g.stack.length);
    if (b > a) { ctx.fillStyle = 'rgba(15,23,42,.3)'; ctx.fillRect(a, y, b - a, 5); }
    if (c.gold) spGlow(ctx, c.x + c.w / 2, y - TW_HOVER - 12, c.w * 0.6 + 20, '#fde047', 0.6);
    if (c.mag) { spGlow(ctx, c.x + c.w / 2, y - TW_HOVER - 12, c.w * 0.5 + 20, '#7dd3fc', 0.6); }
    towerBook(ctx, c, y - TW_HOVER); if (c.mag) spIcon(ctx, 'magnet', c.x + c.w / 2, y - TW_HOVER - 46, 1.1);
    else { const gut = Math.abs(c.x - top.x) < 5; if (gut) { ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2; spRound(ctx, c.x - 1, y - TW_HOVER - TW_BH, c.w + 2, TW_BH + 1, 5); ctx.stroke(); } }
  }
  // Nico schaut von seiner Wolke aus zu
  if (!g.demo || g.demoFlix) { const fy = 122 + Math.sin(now / 700) * 4 - (g.mood === 'happy' && g.moodT > 25 ? Math.abs(Math.sin(g.moodT / 5)) * 12 : 0); spCloud(ctx, 48, 156, 1.05, 0.95, space * 0.4); spFlixDraw(ctx, 48, fy, 58, g.mood); }
  if (g.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${g.flash / 34})`; ctx.fillRect(0, 0, W, H); }
  spFxDraw(ctx, g, W, H);
  if (g.perfect >= 3) { ctx.strokeStyle = Math.floor(now / 90) % 2 ? '#facc15' : '#f59e0b'; ctx.lineWidth = 6; spRound(ctx, 3, 3, W - 6, H - 6, 16); ctx.stroke(); }
  for (const p of g.pops) { ctx.globalAlpha = 1 - p.t / 42; spText(ctx, p.txt, W / 2, yOf(p.y) - TW_BH - 26 - p.t, 22, '#fde047', 5, 'rgba(30,27,75,.8)', 900); } ctx.globalAlpha = 1;
  if (!g.demo) {
    spText(ctx, String(g.score), W / 2, 58, 42, '#fff', 6, 'rgba(15,23,42,.45)', 900);
    if (g.perfect >= 2) spText(ctx, `Perfekt ×${g.perfect}`, W / 2, 82, 15, '#fde047');
    if (g.save && g.started) { ctx.font = `700 11px ${SP_FONT}`; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(15,23,42,.5)'; spRound(ctx, W - 92, 12, 82, 22, 11); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText('1× retten', W - 20, 27); spFlixDraw(ctx, W - 82, 22, 17, 'kopf', true); }
    spMissionDraw(ctx, g, W, H - 14); spBannerDraw(ctx, g, W, H * 0.4);
  }
  ctx.restore();
}
function towerView() {
  const g = sp.game, cv = spCanvas('tower-cv', TW_W, TW_H);
  for (const m of ['open', 'happy', 'wow', 'sad']) spFlix(m); setTimeout(towerDraw, 0); setTimeout(() => { if (sp.game === g && !g.started) towerDraw(); }, 250);
  return spFinger(el('div', { class: 'card sp-play' },
    el('p', { class: 'muted small sp-hint' }, `${sp.best.tower ? `Rekord: ${sp.best.tower} · ` : ''}Triff genau, dann bleibt das Buch breit`),
    el('div', { class: 'arcade-wrap' }, cv, g.over ? null : el('div', { class: 'arcade-hint', id: 'tower-hint' }, g.started ? 'Tippen zum Weitermachen' : 'Tippen zum Starten, dann zum Fallenlassen'))), () => towerDrop());
}

/* ---------- Kreide-Knaller ---------- */
// Steine zerschlagen, Extras fangen, jedes 5. Level kommt der Tafelschwamm als Endgegner.
const BR_W = 360, BR_H = 540, BR_COLS = 8, BR_BW = 42, BR_BH = 16, BR_PY = 490;
const BR_COL = ['#f4617a', '#fb9a52', '#f5cf3d', '#62d58a', '#54b9f0', '#a48bf5', '#f283bd'];
// . leer, 1–3 so viele Treffer, S Stahl, T Dynamit, G Geschenk (immer ein Extra)
const BR_LEVELS = [
  { name: 'Aufwärmen', map: ['11111111', '111GG111', '11111111', '11111111'] },
  { name: 'Herz', map: ['.11..11.', '11111111', '111TT111', '.1G11G1.', '..1111..', '...11...'] },
  { name: 'Nico schaut zu', map: ['1......1', '11....11', '11111111', '1T1111T1', '11122111', '.11GG11.', '..1221..'] },
  { name: 'Schachbrett', map: ['2.2.2.2.', '.1.G.1.1', '1.1.1.1.', '.T.1.1.T', '1.1.G.1.', '.1.1.1.1'] },
  { name: 'Der Tafelschwamm', boss: true, map: ['........', '........', '........', '........', '........', '1.G..G.1', '11.TT.11'] },
  { name: 'Rakete', map: ['...22...', '..1221..', '..1GG1..', '..1111..', '.111111.', '1.1TT1.1', '1..11..1'] },
  { name: 'Diamant', map: ['..3333..', '.21TT12.', '211GG112', '.211112.', '..2112..', '...22...'] },
  { name: 'Note 1+', map: ['..11....', '.111..1.', '1.11.111', '..11..1.', '..1G....', '..11.T..', '.S11S.G.'] },
  { name: 'Tresor', map: ['22222222', '2S1111S2', '21GTTG12', '21111112', '2S1..1S2', '22....22'] },
  { name: 'Der große Schwamm', boss: true, map: ['........', '........', '........', '........', '........', '2.G..G.2', '2.G..G.2', '1T.11.T1'] },
  { name: 'Wellengang', slide: 20, map: ['11.1.11', '.11111.', '1G.1.G1', '.11T11.', '11.1.11', '.1.1.1.'] },
  { name: 'Burg', map: ['2.2..2.2', '222..222', '2G2222G2', '22.TT.22', '22....22', '11....11'] },
  { name: 'Fisch', slide: 16, map: ['..11..1', '.1T1.11', '1.1G11.', '111111.', '.1T1.11', '..11..1'] },
  { name: 'Smiley', map: ['.222222.', '2......2', '2.G..G.2', '2......2', '2.1..1.2', '2..TT..2', '.222222.'] },
  { name: 'Der Radiergummi', boss: 'gummi', map: ['........', '........', '........', '........', '........', '11G..G11', '2T.22.T2'] },
];
const BR_DROPS = { wide: { icon: '↔️', name: 'Langes Lineal!', c: '#38bdf8' }, multi: { icon: '⚾', name: '3 Bälle!', c: '#a78bfa' }, fire: { icon: '🔥', name: 'Feuerball!', c: '#fb923c' }, laser: { icon: '✏️', name: 'Stifte-Laser!', c: '#f43f5e' }, net: { icon: '🛟', name: 'Rettungslinie!', c: '#4ade80' }, slow: { icon: '🐌', name: 'Langsamer Ball!', c: '#a3e635' }, bombe: { icon: '💣', name: 'Bombenball!', c: '#f59e0b' }, life: { icon: '❤️', name: '+1 Leben!', c: '#f43f5e' }, mini: { icon: '💀', name: 'Mini-Lineal!', c: '#94a3b8' } };
function brickNew() {
  const g = sp.game;
  Object.assign(g, { score: 0, lives: 3, level: g.demo ? fq.pick([2, 3, 6, 7]) : 1, px: BR_W / 2, pw: 72, balls: [], bricks: [], drops: [], pops: [], bolts: [], shots: [], combo: 0, wide: 0, fire: 0, laser: 0, slow: 0, bombe: 0, net: 0, mini: 0, started: false, paused: false, fx: [], t: 0 });
  brickLevel(g);
  if (g.demo) return;
  spKeys((e) => { if (e.key === 'ArrowLeft') g.keyDir = -1; else if (e.key === 'ArrowRight') g.keyDir = 1; else if (e.key === ' ') { e.preventDefault(); brickLaunch(); } });
  const up = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') g.keyDir = 0; };
  document.addEventListener('keyup', up); const old = g.cleanup; g.cleanup = () => { document.removeEventListener('keyup', up); old?.(); };
}
function brickLevel(g) {
  const L = g.level, def = BR_LEVELS[(L - 1) % BR_LEVELS.length], loop = Math.floor((L - 1) / BR_LEVELS.length), hard = sp.level === 'schwer' && !g.demo;
  g.bricks = [];
  def.map.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === '.') return;
    let hp = Number(ch) || 1; if (ch >= '1' && ch <= '3') hp = Math.min(3, hp + loop + (hard && r === 0 ? 1 : 0));
    const x0 = 13 + (BR_COLS - row.length) * BR_BW / 2 + c * BR_BW;
    g.bricks.push({ x: x0, y: 72 + r * (BR_BH + 4), hp, max: hp, c: BR_COL[(def.name === 'Herz' ? 0 : r + L) % BR_COL.length], sl: def.slide || 0, r, x0, steel: ch === 'S', tnt: ch === 'T', gift: ch === 'G', w: BR_BW - 3, in: r * 3 + c });
  }));
  g.boss = def.boss ? { gummi: def.boss === 'gummi', x: BR_W / 2, y: 118, w: 116, h: 62, hp: 18 + loop * 10 + (L > 5 ? 8 : 0), vx: 1.3 + loop * 0.4, t: 0, hit: 0, mouth: 0 } : null; if (g.boss) g.boss.max = g.boss.hp;
  g.balls = [{ x: g.px, y: BR_PY - 8, vx: 0, vy: 0, stuck: true, trail: [] }];
  g.drops = []; g.bolts = []; g.shots = []; g.rally = 0; g.sink = 0; g.mini = 0; g.idle = 0;
  g.pw = Math.max(50, 74 - (L - 1) * 3); // Lineal wird jedes Level etwas kürzer
  spBanner(g, `Level ${L}`, def.name, def.boss ? '#fca5a5' : '#fde047');
}
// Der Ball wird mit jedem Abpraller am Lineal etwas schneller
const brickSpeed = (g) => Math.min(4.9 + g.level * 0.32 + (sp.level === 'schwer' && !g.demo ? 1 : 0) + Math.min(2.5, g.rally * 0.06), 10.5) * (g.slow > 0 ? 0.65 : 1);
const brickPW = (g) => (g.wide > 0 ? g.pw + 38 : g.pw) * (g.mini > 0 ? 0.6 : 1);
const brickAim = (g) => g.ziel ?? -Math.PI / 2 + Math.sin(g.t / 24) * 0.75; // Zielpfeil pendelt vor dem Abschuss
function brickLaunch() {
  const g = sp.game; if (!g || g.over) return;
  if (!g.started || g.paused) { const first = !g.started; g.started = true; g.paused = false; g.lastTs = null; document.getElementById('brick-hint')?.remove(); brickLoop(); if (first) return; }
  brickShoot(g);
}
function brickShoot(g) { for (const b of g.balls) if (b.stuck) { const s = brickSpeed(g), a = brickAim(g); b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s; b.stuck = false; sfx('tap'); } g.ziel = null; }
function brickPop(g, x, y, txt, col) { if (g.pops.length > 12) g.pops.shift(); g.pops.push({ x, y, txt, t: 0, col: col || '#fde047' }); }
const brickMult = (g) => (g.combo >= 12 ? 4 : g.combo >= 8 ? 3 : g.combo >= 4 ? 2 : 1);
// Ein Stein geht kaputt: Punkte, Kreidestaub, vielleicht ein Extra
function brickBreak(g, k) {
  k.hp = 0; g.combo++; g.brokenN = (g.brokenN || 0) + 1; g.idle = 0;
  const cx = k.x + k.w / 2, cy = k.y + BR_BH / 2, mult = brickMult(g), pts = 10 * k.max * mult; g.score += pts; brickPop(g, cx, k.y, `+${pts}`, mult > 1 ? '#fde047' : '#fff');
  spBurst(g, cx, cy, [k.c, '#ffffff', spShade(k.c, 0.4)], 12, 2.8, { grav: 0.12, life: 30, dust: true }); sfx(g.combo >= 8 ? 'perfect' : 'point'); spBuzz(4); spShake(g, k.max > 1 ? 4 : 2);
  if (g.combo === 4 || g.combo === 8 || g.combo === 12) { sfx('combo'); spRing(g, cx, cy, '#fde047', 90); brickPop(g, BR_W / 2, 300, `Combo ×${mult}!`, '#f9a8d4'); }
  if (k.tnt) { // Dynamit reißt die Nachbarn mit, auch Stahl
    g.tntN = (g.tntN || 0) + 1; sfx('crash'); spBuzz([20, 20, 30]); spShake(g, 12); spFlash(g, '#fb923c', 0.3); spRing(g, cx, cy, '#fb923c', 110); spBurst(g, cx, cy, ['#fb923c', '#fde047', '#ef4444', '#fff'], 34, 6, { grav: 0.08 });
    for (const q of g.bricks) if (q.hp > 0 && Math.hypot(q.x - k.x, (q.y - k.y) * 1.6) < 66) q.fuse = 5 + Math.floor(Math.random() * 5);
    if (g.boss && Math.hypot(g.boss.x - cx, g.boss.y - cy) < 130) brickBossHit(g, 3);
  }
  if (k.gift || Math.random() < 0.09) g.drops.push({ x: cx, y: k.y, a: 0, k: fq.pick(k.gift ? ['wide', 'multi', 'fire', 'laser', 'bombe', 'net', g.lives < 3 ? 'life' : 'multi'] : ['wide', 'multi', 'slow', 'net', 'mini', 'mini', 'fire']) });
}
// Bombenball: Die nächsten drei Treffer reißen auch die Nachbarn mit
function brickBumm(g, x, y) {
  g.bombe--; sfx('crash'); spBuzz([15, 20, 25]); spShake(g, 9); spRing(g, x, y, '#fbbf24', 95); spFlash(g, '#fbbf24', 0.18); spBurst(g, x, y, ['#fbbf24', '#fb923c', '#fff', '#64748b'], 26, 5, { grav: 0.08 });
  for (const q of g.bricks) if (q.hp > 0 && !q.steel && !q.fuse && Math.hypot(q.x + q.w / 2 - x, (q.y - y) * 1.5) < 58) { if (q.hp > 1) { q.hp--; q.hit = 6; } else q.fuse = 3 + Math.floor(Math.random() * 6); }
}
function brickHit(g, k, dmg = 1) { if (k.steel) { k.hit = 6; sfx('tap'); return; } k.hit = 6; k.hp -= dmg; if (k.hp <= 0) brickBreak(g, k); else { sfx('tap'); g.idle = 0; spBurst(g, k.x + k.w / 2, k.y + BR_BH / 2, ['#fff', k.c], 4, 1.6, { life: 18, dust: true }); } }
function brickBossHit(g, dmg) {
  const b = g.boss; if (!b || b.hp <= 0) return;
  b.hp -= dmg; b.hit = 10; g.idle = 0; const pts = 20 * dmg; g.score += pts; sfx('pop'); spBuzz(6); spShake(g, 4); spBurst(g, b.x, b.y + 20, ['#7dd3fc', '#e0f2fe', '#fde047'], 10, 3, { grav: 0.18 });
  if (b.hp <= 0) {
    const bonus = 500 + g.level * 60; g.score += bonus; g.boss = null; g.shots = []; sfx('crash'); spLater('win', 200); spConfetti(120); spBuzz([40, 40, 80]); spShake(g, 20); spFlash(g, '#fff', 0.7); brickPop(g, b.x, b.y, `${b.gummi ? 'Radiergummi' : 'Schwamm'} besiegt! +${bonus}`, '#4ade80');
    for (let i = 0; i < 3; i++) spRing(g, b.x, b.y, ['#fde047', '#fff', '#38bdf8'][i], 90 + i * 60);
    spBurst(g, b.x, b.y, ['#fde047', '#facc15', '#fff', '#7dd3fc'], 70, 8, { grav: 0.12, life: 60 });
    for (const k of g.bricks) if (k.hp > 0 && !k.steel) k.fuse = 10 + Math.floor(Math.random() * 40);
  }
}
function brickEnd(g, txt) {
  if (g.demo) return true;
  const rec = spRecord(g);
  spEnd(rec && g.score ? `🎉 Neuer Rekord: ${spPunkte(g.score)} (Level ${g.level})!` : `${txt} ${spPunkte(g.score)} · Level ${g.level}`, rec && g.score > 0); return true;
}
function brickTick() {
  const g = sp.game; g.t++;
  spFxTick(g); if (g.banner) g.banner.t++; if (g.squash > 0) g.squash--; for (const k of g.bricks) if (k.hit > 0) k.hit--;
  g.pops.forEach((p) => p.t++); g.pops = g.pops.filter((p) => p.t < 45);
  if (g.keyDir) g.px += g.keyDir * 7;
  const pw = brickPW(g); g.px = Math.max(pw / 2, Math.min(BR_W - pw / 2, g.px));
  for (const k of ['mini', 'wide', 'fire', 'laser', 'slow']) if (g[k] > 0) g[k]--;
  for (const k of g.bricks) if (k.fuse > 0 && --k.fuse === 0 && k.hp > 0) brickBreak(g, k);
  for (const k of g.bricks) if (k.sl) k.x = k.x0 + Math.sin(g.t / 46 + k.r * 0.9) * k.sl; // manche Level sind in Bewegung
  // Stifte-Laser schießt von selbst
  if (g.laser > 0 && g.laser % 20 === 0) { for (const s of [-1, 1]) g.bolts.push({ x: g.px + s * (pw / 2 - 5), y: BR_PY - 10 }); sfx('tap'); }
  for (const b of g.bolts) {
    b.y -= 9; const k = g.bricks.find((q) => q.hp > 0 && b.x > q.x - 2 && b.x < q.x + q.w + 2 && b.y < q.y + BR_BH && b.y > q.y - 6);
    if (k) { b.gone = true; brickHit(g, k); } else if (g.boss && Math.abs(b.x - g.boss.x) < g.boss.w / 2 && Math.abs(b.y - g.boss.y) < g.boss.h / 2) { b.gone = true; brickBossHit(g, 1); }
  }
  g.bolts = g.bolts.filter((b) => !b.gone && b.y > -10);
  const live = g.balls.some((b) => !b.stuck);
  // Endgegner: wandert hin und her und spritzt Wasser
  if (g.boss) {
    const b = g.boss; b.t++; if (b.hit > 0) b.hit--; if (b.mouth > 0) b.mouth--;
    const rage = b.hp < b.max / 2 ? 1.5 : 1; b.x += b.vx * rage; if (b.x < b.w / 2 + 8) b.vx = Math.abs(b.vx); if (b.x > BR_W - b.w / 2 - 8) b.vx = -Math.abs(b.vx); b.y = 118 + Math.sin(b.t / 40) * 12;
    if (live && b.t % Math.round(130 / rage) === 0) { b.mouth = 24; for (const q of b.gummi ? [-0.55, 0.55] : [0]) g.shots.push({ x: b.x, y: b.y + 30, vx: (g.px - b.x) / 170 + q, gummi: b.gummi }); sfx('flap'); }
  }
  for (const s of g.shots) {
    s.y += 2.7; s.x += s.vx;
    if (s.y > BR_PY - 6 && s.y < BR_PY + 14 && Math.abs(s.x - g.px) < pw / 2 + 8) { s.gone = true; g.mini = 300; g.wide = 0; sfx('nope'); spBuzz([20, 30, 20]); spShake(g, 8); brickPop(g, g.px, BR_PY - 28, s.gummi ? 'Radiert! Lineal schrumpft' : 'Nass! Lineal schrumpft', '#7dd3fc'); spBurst(g, s.x, BR_PY, ['#7dd3fc', '#e0f2fe'], 18, 4, { grav: 0.2 }); }
  }
  g.shots = g.shots.filter((s) => !s.gone && s.y < BR_H + 10);
  const spd = brickSpeed(g);
  for (const b of g.balls) {
    if (b.stuck) { b.x = g.px; b.y = BR_PY - 8; b.trail = []; continue; }
    // immer gleich schnell und nie ganz waagerecht, sonst dauert es ewig
    if (Math.abs(b.vy) < spd * 0.24) b.vy = (b.vy < 0 ? -1 : 1) * spd * 0.26;
    const l = Math.hypot(b.vx, b.vy) || 1; b.vx *= spd / l; b.vy *= spd / l;
    b.trail.push([b.x, b.y]); if (b.trail.length > 10) b.trail.shift();
    const steps = 3;
    for (let s = 0; s < steps; s++) {
      b.x += b.vx / steps; b.y += b.vy / steps;
      if (b.x < 14) { b.x = 14; b.vx = Math.abs(b.vx); } if (b.x > BR_W - 14) { b.x = BR_W - 14; b.vx = -Math.abs(b.vx); }
      if (b.y < (g.top || 50)) { b.y = g.top || 50; b.vy = Math.abs(b.vy); }
      // Lineal: der Abprallwinkel hängt davon ab, wo der Ball trifft
      if (b.vy > 0 && b.y >= BR_PY - 6 && b.y <= BR_PY + 8 && Math.abs(b.x - g.px) <= pw / 2 + 6) {
        g.rally++; const off = Math.max(-1, Math.min(1, (b.x - g.px) / (pw / 2))), a = -Math.PI / 2 + off * 1.05;
        b.vx = Math.cos(a) * spd; b.vy = Math.sin(a) * spd; b.y = BR_PY - 7; sfx('pop'); g.squash = 8;
        spBurst(g, b.x, BR_PY, ['#fde68a', '#fff'], 5, 2, { dir: -Math.PI / 2, spread: 1.6, life: 18, grav: 0.1, size: 2.5 }); g.combo = 0;
      }
      if (g.net && b.vy > 0 && b.y > BR_H - 26) { b.vy = -Math.abs(b.vy); g.net = 0; sfx('fever'); spRing(g, b.x, BR_H - 26, '#4ade80', 120); brickPop(g, b.x, BR_H - 50, 'Gerettet!', '#4ade80'); }
      const m = g.boss;
      if (m && Math.abs(b.x - m.x) < m.w / 2 + 6 && Math.abs(b.y - m.y) < m.h / 2 + 6) {
        const ox = m.w / 2 + 6 - Math.abs(b.x - m.x), oy = m.h / 2 + 6 - Math.abs(b.y - m.y);
        if (ox < oy) { b.vx = Math.sign(b.x - m.x || 1) * Math.abs(b.vx); b.x += Math.sign(b.x - m.x || 1) * ox; } else { b.vy = Math.sign(b.y - m.y || 1) * Math.abs(b.vy); b.y += Math.sign(b.y - m.y || 1) * oy; }
        brickBossHit(g, g.fire > 0 ? 2 : 1);
      }
      for (const k of g.bricks) {
        if (k.hp <= 0 || b.x < k.x - 6 || b.x > k.x + k.w + 6 || b.y < k.y - 6 || b.y > k.y + BR_BH + 6) continue;
        const fire = g.fire > 0 && !k.steel;
        if (!fire) { // abprallen an der näheren Seite, immer vom Stein weg
          const cx = k.x + k.w / 2, cy = k.y + BR_BH / 2, ox = k.w / 2 + 6 - Math.abs(b.x - cx), oy = BR_BH / 2 + 6 - Math.abs(b.y - cy);
          if (ox < oy) { b.vx = Math.sign(b.x - cx || 1) * Math.abs(b.vx); b.x += Math.sign(b.x - cx || 1) * ox; } else { b.vy = Math.sign(b.y - cy || 1) * Math.abs(b.vy); b.y += Math.sign(b.y - cy || 1) * oy; }
        }
        brickHit(g, k, fire ? 9 : 1); if (g.bombe > 0) brickBumm(g, k.x + k.w / 2, k.y + BR_BH / 2);
        if (!fire) break;
      }
    }
  }
  // Hängt der Ball lange ohne Treffer fest (z. B. zwischen Stahl), bekommt er einen Schubs
  if (live && ++g.idle > 540) { g.idle = 0; for (const b of g.balls) { const a = Math.atan2(b.vy, b.vx) + (Math.random() - 0.5) * 1.2; b.vx = Math.cos(a) * spd; b.vy = Math.sin(a) * spd; } }
  // Extras fallen herunter
  for (const d of g.drops) {
    d.y += 2.2 + g.level * 0.1; d.a += 0.09;
    if (d.y >= BR_PY - 12 && d.y <= BR_PY + 14 && Math.abs(d.x - g.px) <= pw / 2 + 14) {
      d.got = true; const D = BR_DROPS[d.k], bad = d.k === 'mini'; sfx(bad ? 'nope' : 'fever'); spBuzz([8, 20, 8]); if (!bad) g.itemN = (g.itemN || 0) + 1;
      if (d.k === 'wide') { g.wide = 720; g.mini = 0; } if (d.k === 'fire') g.fire = 420; if (d.k === 'laser') g.laser = 480; if (d.k === 'slow') g.slow = 420; if (d.k === 'net') g.net = 1; if (d.k === 'bombe') g.bombe = 3; if (bad) { g.mini = 420; g.wide = 0; spShake(g, 6); } if (d.k === 'life') g.lives = Math.min(3, g.lives + 1);
      if (d.k === 'multi') { const src = g.balls.find((b) => !b.stuck) || { x: g.px, y: BR_PY - 8 }; for (const a of [-0.5, 0.5]) g.balls.push({ x: src.x, y: src.y, vx: Math.sin(a) * spd, vy: -Math.cos(a) * spd, trail: [] }); }
      brickPop(g, g.px, BR_PY - 30, D.name, D.c); spRing(g, d.x, BR_PY, D.c, 70); spBurst(g, d.x, BR_PY - 6, [D.c, '#fff'], 14, 3.5, { star: !bad, grav: 0.06 });
    }
  }
  g.drops = g.drops.filter((d) => !d.got && d.y < BR_H + 20);
  // Ab Level 3 rücken die Steine langsam nach unten. Erreichen sie das Lineal, ist das Spiel vorbei.
  if (g.level >= 3 && !g.boss && live && ++g.sink >= Math.max(300, 780 - g.level * 40) * (sp.level === 'schwer' ? 0.75 : 1)) {
    g.sink = 0; for (const k of g.bricks) k.y += 10; spShake(g, 4); sfx('tap');
    if (g.bricks.some((k) => k.hp > 0 && !k.steel && k.y + BR_BH >= BR_PY - 14)) { g.balls = []; sfx('crash'); spFlash(g, '#ef4444', 0.6); spShake(g, 18); return brickEnd(g, '🧱 Die Steine haben dich erreicht!'); }
  }
  g.balls = g.balls.filter((b) => b.y < BR_H + 10);
  if (!g.balls.length) {
    g.lives--; g.combo = 0; g.wide = g.fire = g.mini = g.laser = g.slow = 0; g.rally = 0; g.shots = []; sfx('crash'); spBuzz([30, 40, 30]); spShake(g, 14); spFlash(g, '#ef4444', 0.4);
    if (g.lives <= 0) return brickEnd(g, '🧱');
    g.balls = [{ x: g.px, y: BR_PY - 8, vx: 0, vy: 0, stuck: true, trail: [] }];
  }
  if (!g.boss && !g.bricks.some((k) => k.hp > 0 && !k.steel)) {
    if (g.demo) return true;
    const bonus = 100 * g.level + 50 * g.lives; g.score += bonus; g.level++; sfx('win'); spConfetti(60); spLater('level', 350); spFlash(g, '#4ade80', 0.4);
    spBurst(g, BR_W / 2, BR_H / 2, ['#4ade80', '#fde047', '#38bdf8', '#f472b6'], 40, 7, { star: true, grav: 0.08 }); brickLevel(g); brickPop(g, BR_W / 2, BR_H / 2 + 80, `Level geschafft! +${bonus}`, '#4ade80');
  }
  spMission(g); spRecordLive(g);
  return false;
}
function brickLoop(ts) {
  const g = sp.game; if (!g || g.id !== 'brick' || g.over) return;
  if (currentView !== 'spiele') { g.paused = true; g.lastTs = null; return; }
  if (spAdvance(g, ts, brickTick)) return;
  brickDraw();
  if (!g.over) g.raf = requestAnimationFrame(brickLoop);
}
function brickDraw() { const g = sp.game; if (!g || g.id !== 'brick') return; const ctx = spCtx('brick-cv', BR_W); if (ctx) brickPaint(ctx, g); }
// Die Tafel: Holzrahmen, Wischspuren und blasse Formeln. Einmal gezeichnet, dann kopiert.
let brickBoardCv = null;
function brickBoard() {
  if (brickBoardCv) return brickBoardCv;
  const s = brickBoardCv = document.createElement('canvas'); s.width = BR_W * 2; s.height = BR_H * 2; const k = s.getContext('2d'); k.scale(2, 2);
  let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  const gr = k.createRadialGradient(170, 200, 40, 180, 270, 380); gr.addColorStop(0, '#2f5c48'); gr.addColorStop(1, '#173427'); k.fillStyle = gr; k.fillRect(0, 0, BR_W, BR_H);
  k.lineCap = 'round'; for (let i = 0; i < 26; i++) { k.strokeStyle = `rgba(255,255,255,${0.012 + rnd() * 0.022})`; k.lineWidth = 16 + rnd() * 34; const x = rnd() * BR_W, y = rnd() * BR_H; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + 60, y - 40 + rnd() * 80, x + 130, y + rnd() * 50); k.stroke(); }
  k.fillStyle = 'rgba(255,255,255,.13)'; for (const [t, x, y, a, z] of [['a² + b² = c²', 46, 300, -0.08, 17], ['E = m·c²', 232, 344, 0.07, 18], ['π ≈ 3,14', 60, 402, 0.05, 16], ['H₂O', 268, 268, -0.1, 19], ['7 · 8 = 56', 200, 428, -0.04, 16], ['∑', 150, 356, 0, 30]]) { k.save(); k.translate(x, y); k.rotate(a); k.font = `italic ${z}px "Chalkboard SE", "Comic Sans MS", cursive`; k.fillText(t, 0, 0); k.restore(); }
  for (let i = 0; i < 500; i++) { k.fillStyle = `rgba(255,255,255,${rnd() * 0.08})`; k.fillRect(rnd() * BR_W, rnd() * BR_H, 1, 1); }
  const wood = (x, y, w, h, vert) => { const q = vert ? k.createLinearGradient(x, 0, x + w, 0) : k.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#c08a52'); q.addColorStop(0.5, '#a06a36'); q.addColorStop(1, '#6f4520'); k.fillStyle = q; k.fillRect(x, y, w, h); k.fillStyle = 'rgba(60,32,10,.22)'; for (let i = 0; i < 9; i++) if (vert) k.fillRect(x + 1 + rnd() * (w - 2), rnd() * BR_H, 0.8, 90); else k.fillRect(rnd() * BR_W, y + 1 + rnd() * (h - 2), 90, 0.8); };
  wood(0, 0, 8, BR_H, true); wood(BR_W - 8, 0, 8, BR_H, true); wood(0, 36, BR_W, 8, false); k.fillStyle = '#12291f'; k.fillRect(0, 0, BR_W, 36);
  const sh = k.createLinearGradient(0, 44, 0, 58); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = sh; k.fillRect(8, 44, BR_W - 16, 14);
  return s;
}
// Ein Kreidestein, je Farbe und Zustand einmal mit körniger Oberfläche gezeichnet
const brickTex = {};
function brickSprite(k) {
  const key = k.steel ? 'S' : k.tnt ? 'T' : k.gift ? 'G' : `${k.c}${k.max}${k.hp}`; if (brickTex[key]) return brickTex[key];
  const s = brickTex[key] = document.createElement('canvas'), w = BR_BW - 3, h = BR_BH + 2; s.width = w * 3; s.height = h * 3; const x = s.getContext('2d'); x.scale(3, 3);
  const c = k.steel ? '#8fa0b5' : k.tnt ? '#d93a2b' : k.gift ? '#f2b91d' : k.c, gr = x.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, 0.38], [0.25, 0.12], [0.7, -0.05], [1, -0.35]]) gr.addColorStop(p, spShade(c, q));
  x.fillStyle = 'rgba(0,0,0,.35)'; spRound(x, 0, 2, w, BR_BH, 4); x.fill(); x.fillStyle = gr; spRound(x, 0, 0, w, BR_BH, 4); x.fill(); x.save(); spRound(x, 0, 0, w, BR_BH, 4); x.clip();
  if (!k.steel && !k.tnt) for (let i = 0; i < 70; i++) { x.fillStyle = i % 3 ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.13)'; x.fillRect(Math.random() * w, Math.random() * h, 0.9, 0.9); }
  if (k.steel) { x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(8, 0); x.lineTo(15, 0); x.lineTo(7, 16); x.lineTo(0, 16); x.fill(); x.fillStyle = '#4b5a6e'; for (const [a, b] of [[4, 4], [w - 4, 4], [4, 12], [w - 4, 12]]) { x.beginPath(); x.arc(a, b, 1.5, 0, 7); x.fill(); } }
  if (k.tnt) { x.fillStyle = '#fff4d6'; x.fillRect(0, 4.5, w, 7.5); x.fillStyle = '#1f2937'; x.font = `900 8px ${SP_FONT}`; x.textAlign = 'center'; x.fillText('TNT', w / 2, 11.2); }
  if (k.gift) { x.fillStyle = '#e11d48'; x.fillRect(w / 2 - 3, 0, 6, 16); x.fillRect(0, 6, w, 4); x.fillStyle = '#fff'; x.font = `900 11px ${SP_FONT}`; x.textAlign = 'center'; x.fillText('?', w / 2, 12); }
  if (k.max > 1 && k.hp > 1) { x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = k.hp > 2 ? 2.4 : 1.4; spRound(x, 2, 2, w - 4, BR_BH - 4, 3); x.stroke(); }
  if (k.hp < k.max) { x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(11, 0); x.lineTo(16, 7); x.lineTo(12, 16); x.moveTo(16, 7); x.lineTo(26, 5); x.lineTo(31, 11); x.stroke(); }
  x.restore(); return s;
}
// Der Tafelschwamm
function brickBossDraw(ctx, g) {
  const b = g.boss, w = b.w, h = b.h, ball = g.balls[0] || { x: b.x, y: 400 }; ctx.save(); ctx.translate(b.x + (b.hit > 0 ? (Math.random() - 0.5) * 5 : 0), b.y); ctx.scale(1 + Math.sin(b.t / 14) * 0.02 + b.hit * 0.006, 1 - Math.sin(b.t / 14) * 0.03 - b.hit * 0.008);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; spRound(ctx, -w / 2 + 3, -h / 2 + 6, w, h, 15); ctx.fill();
  const gr = ctx.createLinearGradient(0, -h / 2, 0, h / 2); const rage = b.hp < b.max / 2; const [f1, f2, f3, f4] = b.gummi ? [rage ? '#ff9d9d' : '#ffb9c6', rage ? '#dc4a55' : '#ec7f95', '#f4f6fa', '#c3ccda'] : [rage ? '#ffc38a' : '#ffe680', rage ? '#f08c3c' : '#f3bf2f', '#3f7fc4', '#27558c']; gr.addColorStop(0, f1); gr.addColorStop(0.68, f2); gr.addColorStop(0.69, f3); gr.addColorStop(1, f4); ctx.fillStyle = gr; spRound(ctx, -w / 2, -h / 2, w, h, 15); ctx.fill();
  ctx.fillStyle = 'rgba(150,95,10,.32)'; if (!b.gummi) for (const [x, y, r] of [[-46, -18, 4], [-38, 4, 3], [44, -20, 3.5], [48, 0, 4.5], [-26, -24, 2.5], [2, -25, 3], [24, -25, 2], [-50, 8, 2.4], [36, 9, 2.4], [0, 6, 2]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, 0.4, 0, 7); ctx.fill(); }
  for (const s of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(s * 19, -9, 11, 12, 0, 0, 7); ctx.fill(); const a = Math.atan2(ball.y - b.y, ball.x - b.x); ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(s * 19 + Math.cos(a) * 5, -9 + Math.sin(a) * 5, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 19 + Math.cos(a) * 5 - 1.5, -11 + Math.sin(a) * 5, 1.6, 0, 7); ctx.fill(); ctx.strokeStyle = '#7a4a08'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s * 31, -26 + (rage ? -2 : 1)); ctx.lineTo(s * 9, -20 + (rage ? 3 : 0)); ctx.stroke(); }
  ctx.fillStyle = '#6b1f1f'; ctx.beginPath(); if (b.mouth > 0) ctx.ellipse(0, 14, 9, 10, 0, 0, 7); else { ctx.moveTo(-15, 9); ctx.quadraticCurveTo(0, rage ? 6 : 24, 15, 9); ctx.quadraticCurveTo(0, rage ? 20 : 13, -15, 9); } ctx.fill();
  if (b.hit > 0) { ctx.globalAlpha = b.hit / 16; ctx.fillStyle = '#fff'; spRound(ctx, -w / 2, -h / 2, w, h, 15); ctx.fill(); } ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,.45)'; spRound(ctx, b.x - 50, b.y - h / 2 - 15, 100, 7, 4); ctx.fill(); ctx.fillStyle = b.hp < b.max / 2 ? '#fb923c' : '#4ade80'; spRound(ctx, b.x - 50, b.y - h / 2 - 15, Math.max(4, 100 * b.hp / b.max), 7, 4); ctx.fill();
}
function brickPaint(ctx, g) {
  const W = BR_W, H = BR_H, pw = brickPW(g);
  ctx.save(); spShakeApply(ctx, g); ctx.fillStyle = '#12291f'; ctx.fillRect(-20, -20, W + 40, H + 40); ctx.drawImage(brickBoard(), 0, 0, W, H);
  for (const k of g.bricks) {
    if (k.hp <= 0) continue; // fallen beim Levelstart an ihren Platz
    if (!k.t0) k.t0 = g.t; const a = Math.max(0, 1 - (g.t - k.t0 - k.in * 0.8) / 18), y = k.y - a * a * 60; ctx.globalAlpha = 1 - Math.min(1, a) * (g.started || g.demo ? 1 : 0);
    ctx.drawImage(brickSprite(k), k.x, g.started || g.demo ? y : k.y, k.w, BR_BH + 2);
    if (k.tnt && Math.random() < 0.12) spGlow(ctx, k.x + k.w - 4, k.y, 8, '#fde047');
    if (k.hit > 0 || k.fuse > 0) { ctx.fillStyle = `rgba(255,255,255,${k.fuse > 0 ? 0.7 : k.hit / 8})`; spRound(ctx, k.x, k.y, k.w, BR_BH, 4); ctx.fill(); } ctx.globalAlpha = 1;
  }
  if (g.boss) brickBossDraw(ctx, g);
  const low = Math.max(0, ...g.bricks.filter((k) => k.hp > 0 && !k.steel).map((k) => k.y + BR_BH));
  if (low > BR_PY - 110) { ctx.save(); ctx.globalAlpha = 0.5 + 0.4 * Math.sin(performance.now() / 120); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(8, BR_PY - 14); ctx.lineTo(W - 8, BR_PY - 14); ctx.stroke(); ctx.restore(); }
  for (const s of g.shots) { if (s.gummi) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(g.t / 9); ctx.fillStyle = '#b83f58'; spRound(ctx, -8, -5, 16, 11, 4); ctx.fill(); ctx.fillStyle = '#f08aa0'; spRound(ctx, -8, -6, 16, 10, 4); ctx.fill(); ctx.restore(); continue; } spGlow(ctx, s.x, s.y, 16, '#38bdf8', 0.6); ctx.fillStyle = '#7dd3fc'; ctx.beginPath(); ctx.moveTo(s.x, s.y - 12); ctx.quadraticCurveTo(s.x + 10, s.y + 3, s.x, s.y + 8); ctx.quadraticCurveTo(s.x - 10, s.y + 3, s.x, s.y - 12); ctx.fill(); }
  for (const b of g.bolts) { spGlow(ctx, b.x, b.y, 10, '#f43f5e', 0.8); ctx.fillStyle = '#fecdd3'; ctx.fillRect(b.x - 1.5, b.y - 7, 3, 13); }
  for (const d of g.drops) { const D = BR_DROPS[d.k]; spGlow(ctx, d.x, d.y, 26, D.c, 0.7); ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(Math.sin(d.a) * 0.25); ctx.fillStyle = d.k === 'mini' ? '#334155' : '#fff'; spRound(ctx, -14, -12, 28, 24, 9); ctx.fill(); ctx.strokeStyle = D.c; ctx.lineWidth = 2.5; ctx.stroke(); spIcon(ctx, d.k, 0, 0, 0.92); ctx.restore(); }
  if (g.net) { ctx.strokeStyle = 'rgba(187,247,208,.9)'; ctx.lineWidth = 3; ctx.setLineDash([10, 4]); ctx.beginPath(); ctx.moveTo(8, H - 26); ctx.lineTo(W - 8, H - 26); ctx.stroke(); ctx.setLineDash([]); }
  // Das Lineal
  const sq = (g.squash || 0) / 8, w2 = pw * (1 + sq * 0.12), ph = 13 * (1 - sq * 0.3), lx = g.px - w2 / 2, ly = BR_PY + 13 - ph, c = g.mini > 0 ? '#94a3b8' : g.wide > 0 ? '#38bdf8' : '#f2c14e';
  const pg = ctx.createLinearGradient(0, ly, 0, ly + ph); pg.addColorStop(0, spShade(c, 0.4)); pg.addColorStop(0.5, c); pg.addColorStop(1, spShade(c, -0.4)); ctx.fillStyle = 'rgba(0,0,0,.35)'; spRound(ctx, lx + 1, ly + 4, w2, ph, 4); ctx.fill(); ctx.fillStyle = pg; spRound(ctx, lx, ly, w2, ph, 4); ctx.fill();
  ctx.fillStyle = 'rgba(40,20,0,.6)'; for (let i = 1, x = lx + 5; x < lx + w2 - 4; x += 5, i++) ctx.fillRect(x, ly, 0.9, i % 5 ? 3 : 6);
  if (g.laser > 0) for (const s of [-1, 1]) { const x = g.px + s * (pw / 2 - 5); ctx.fillStyle = '#f43f5e'; ctx.fillRect(x - 3, ly - 8, 6, 10); ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.moveTo(x - 3, ly - 8); ctx.lineTo(x + 3, ly - 8); ctx.lineTo(x, ly - 14); ctx.fill(); }
  const bc = g.bombe > 0 ? '#f59e0b' : g.fire > 0 ? '#fb923c' : g.combo >= 8 ? '#facc15' : g.slow > 0 ? '#a3e635' : '#ffffff';
  for (const b of g.balls) {
    if (b.stuck && !g.demo && g.started) { const a = brickAim(g), lang = g.ziel != null ? 22 : 8; ctx.fillStyle = g.ziel != null ? '#fde047' : '#fff'; // Ziellinie, prallt an der Bande ab
      for (let i = 2; i < lang; i++) { let x = b.x + Math.cos(a) * i * 13; const y = b.y + Math.sin(a) * i * 13, L = 14, Q = W - 28; x = ((x - L) % (2 * Q) + 2 * Q) % (2 * Q); x = L + (x > Q ? 2 * Q - x : x); if (y < 50 || g.bricks.some((k) => k.hp > 0 && x > k.x - 3 && x < k.x + k.w + 3 && y > k.y - 3 && y < k.y + BR_BH + 3)) break; ctx.globalAlpha = 1 - i / (lang + 3); ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    ctx.fillStyle = bc; b.trail.forEach(([x, y], i, a) => { ctx.globalAlpha = (i + 1) / a.length * 0.35; ctx.beginPath(); ctx.arc(x, y, 1.5 + (i / a.length) * 4, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1;
    spGlow(ctx, b.x, b.y, g.fire > 0 ? 24 : 15, bc, 0.6); const q = ctx.createRadialGradient(b.x - 2, b.y - 2.5, 0.5, b.x, b.y, 6.5); q.addColorStop(0, '#fff'); q.addColorStop(1, g.fire > 0 ? '#ea580c' : spShade(bc, -0.18)); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, 7); ctx.fill();
  }
  spFxDraw(ctx, g, W, H);
  for (const p of g.pops) { ctx.globalAlpha = 1 - p.t / 46; spText(ctx, p.txt, Math.max(80, Math.min(W - 80, p.x)), p.y - p.t * 0.8, p.txt.length > 6 ? 18 : 15, p.col, 4, 'rgba(0,0,0,.65)', 900); } ctx.globalAlpha = 1;
  if (!g.demo) {
    ctx.textAlign = 'left'; ctx.font = `900 20px ${SP_FONT}`; ctx.fillStyle = '#fff'; ctx.fillText(g.score.toLocaleString('de-DE'), 12, 26);
    ctx.textAlign = 'right'; ctx.font = '13px sans-serif'; for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < g.lives ? 1 : 0.3; spIcon(ctx, 'life', W - 20 - i * 20, 20, 0.85, i < g.lives ? '#ef5350' : '#94a3b8'); } ctx.globalAlpha = 1;
    if (g.combo >= 4) spText(ctx, `Combo ${g.combo} · ×${brickMult(g)}`, W / 2, 25, 14, '#fde047', 0); else spText(ctx, `Level ${g.level}`, W / 2, 25, 14, '#d1fae5', 0);
    const run = [['fire', 420], ['wide', 720], ['laser', 480], ['slow', 420], ['mini', 420], ['bombe', 3]].filter(([k]) => g[k] > 0); run.forEach(([k, m], i) => { const x = W / 2 + (i - (run.length - 1) / 2) * 54; ctx.fillStyle = 'rgba(0,0,0,.4)'; spRound(ctx, x - 24, 49, 48, 15, 7); ctx.fill(); spIcon(ctx, k, x - 15, 56.5, 0.55); ctx.fillStyle = BR_DROPS[k].c; ctx.fillRect(x - 6, 54.5, 26 * Math.min(1, g[k] / m), 4); });
    if (g.combo >= 8 || g.fire > 0) { ctx.strokeStyle = g.fire > 0 ? '#fb923c' : '#facc15'; ctx.lineWidth = 5; spRound(ctx, 2.5, 2.5, W - 5, H - 5, 16); ctx.stroke(); }
    spMissionDraw(ctx, g, W, H - 14); spBannerDraw(ctx, g, W, H * 0.58, !g.started);
  }
  ctx.restore();
}
function brickView() {
  const g = sp.game, cv = spCanvas('brick-cv', BR_W, BR_H);
  // Finger: Das Lineal folgt der Bewegung, egal wo du hinfasst, und springt nicht. So verdeckt der Finger nichts.
  // Klebt der Ball am Lineal, zielst du durch Ziehen nach oben, und beim Loslassen fliegt er los.
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * BR_W / r.width, (e.clientY - r.top) * BR_W / r.width]; };
  const klebt = () => g.started && !g.paused && g.balls.some((b) => b.stuck); let f = null;
  const zielen = (e) => { const [x, y] = pos(e); if (klebt() && y < BR_PY - 45) g.ziel = Math.max(-Math.PI + 0.3, Math.min(-0.3, Math.atan2(y - (BR_PY - 8), x - g.px))); else g.ziel = null; return g.ziel != null; };
  const move = (e) => {
    if (sp.game !== g || g.over) return; const [x] = pos(e);
    if (e.pointerType === 'mouse') { if (!(f && zielen(e))) g.px = x; return; }
    if (!f || f.id !== e.pointerId) return; if (zielen(e)) { f.x = x; f.px = g.px; return; }
    const pw = brickPW(g) / 2, soll = f.px + (x - f.x) * 1.2; g.px = Math.max(pw, Math.min(BR_W - pw, soll)); if (g.px !== soll) { f.x = x; f.px = g.px; } // am Rand neu ansetzen
  };
  const runter = (e) => { if (f) return; if (!g.started || g.paused) { brickLaunch(); g.erst = true; } else g.erst = false; f = { id: e.pointerId, x: pos(e)[0], px: g.px }; try { box.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } if (e.pointerType === 'mouse') move(e); else zielen(e); };
  const hoch = (e) => { if (!f || f.id !== e.pointerId) return; f = null; if (e.type === 'pointerup' && klebt() && !(g.erst && g.ziel == null)) brickShoot(g); g.ziel = null; };
  setTimeout(brickDraw, 0);
  const box = spFinger(el('div', { class: 'card sp-play' },
    el('p', { class: 'muted small sp-hint' }, `${sp.best.brick ? `Rekord: ${sp.best.brick.toLocaleString('de-DE')} · ` : ''}Fang alles auf, nur Totenkopf und Wasser nicht`),
    el('div', { class: 'arcade-wrap' }, cv, g.over ? null : el('div', { class: 'arcade-hint', id: 'brick-hint' }, g.started ? 'Tippen zum Weitermachen' : 'Zieh nach oben zum Zielen, loslassen schießt'))), runter);
  box.addEventListener('pointermove', move); for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, hoch); return box;
}
