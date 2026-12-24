/* NextClassmate – Spiele-Ecke: Schlange im Schulgarten.
   Aufbau wie in arcade.js: snakeNew (Start), snakeTick (ein Spielschritt, 60 pro Sekunde), snakePaint (zeichnen).
   Dasselbe Spiel läuft stumm in der Vorschau (vorschau.js), dann ist g.demo gesetzt. */
'use strict';

const SN_X = 14, SN_Y = 18, SN_N = 25, SN_O = 5, SN_W = SN_X * SN_N + SN_O * 2, SN_H = SN_Y * SN_N + SN_O * 2;
const snPx = (v) => SN_O + (v + 0.5) * SN_N;
const snSame = (a, b) => a[0] === b[0] && a[1] === b[1];
// Farben der Schlange. Jede Medaille schaltet eine neue frei.
const SN_SKINS = [
  { name: 'Wiese', a: '#2f9e5b', b: '#54bf7a', dark: '#1d6b3b', hi: '#a9e6bd' },
  { name: 'Koralle', a: '#e2604a', b: '#f28a70', dark: '#9a3423', hi: '#ffd0c2', need: 0 },
  { name: 'Tinte', a: '#2f57c4', b: '#5f83e6', dark: '#1b3580', hi: '#c2d1ff', need: 1 },
  { name: 'Biene', a: '#f0b429', b: '#3a3226', dark: '#7a5608', hi: '#ffe9ab', need: 2 },
  { name: 'Regenbogen', a: '#e2604a', b: '#f0b429', dark: '#5b3a6e', hi: '#ffffff', need: 3, bunt: ['#e2604a', '#f0932b', '#f0c419', '#3fae68', '#2f7fd6', '#7a5cc9'] },
];
const snSkin = () => { const s = SN_SKINS[sp.skin]; return s && (s.need == null || spBestMedal('snake') >= s.need) ? s : SN_SKINS[0]; };
SP_MISSIONS.snake = [['5 Äpfel fressen', (g) => g.apples, 5, 3], ['3 Äpfel schnell hintereinander', (g) => (g.combo >= 3 ? 1 : 0), 1, 3], ['1 Extra holen', (g) => g.itemN || 0, 1, 4], ['12 Äpfel fressen', (g) => g.apples, 12, 6], ['Bis Länge 20 wachsen', (g) => (g.snake.length >= 20 ? 1 : 0), 1, 6]];

function snakeNew() {
  const g = sp.game, hard = sp.level === 'schwer' && !g.demo;
  Object.assign(g, { snake: [[6, 9], [5, 9], [4, 9], [3, 9]], tail: [3, 9], dir: [1, 0], q: [], st: 0, grace: 0, ang: 0, apple: null, item: null, hills: [], bulge: [], score: 0, apples: 0, steps: 0, lastEat: -99, combo: 0, fever: 0, slow: 0, pops: [], fx: [], t: 0, started: false, paused: false, hard, speed: hard ? 6.6 : 9 });
  g.apple = snakeFree(g, 1);
  if (g.demo) return;
  spKeys((e) => { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[e.key]; if (m) { e.preventDefault(); snakeTurn(m); } });
  const weg = () => { if (document.hidden) snakePause(g); };
  document.addEventListener('visibilitychange', weg);
  const old = g.cleanup; g.cleanup = () => { document.removeEventListener('visibilitychange', weg); old?.(); };
}
// Freies Feld suchen. rand = so viele Felder Abstand zum Zaun
function snakeFree(g, rand = 0, fern = 0) {
  const out = [];
  for (let y = rand; y < SN_Y - rand; y++) for (let x = rand; x < SN_X - rand; x++) {
    const p = [x, y], h = g.snake[0];
    if (g.snake.some((s) => snSame(s, p)) || (g.apple && snSame(g.apple, p)) || (g.item && snSame(g.item.p, p)) || g.hills.some((q) => snSame(q.p, p)) || Math.abs(h[0] - x) + Math.abs(h[1] - y) < fern) continue;
    out.push(p);
  }
  return out.length ? out[Math.floor(Math.random() * out.length)] : rand ? snakeFree(g, 0, 0) : null;
}
// Bis zu zwei Richtungen werden gemerkt, damit schnelle Wendungen nicht verloren gehen
function snakeTurn(d) {
  const g = sp.game; if (!g || g.id !== 'snake' || g.over || g.dead) return;
  const last = g.q.length ? g.q[g.q.length - 1] : g.dir;
  if (!(d[0] === -last[0] && d[1] === -last[1]) && !snSame(d, last) && g.q.length < 2) g.q.push(d);
  else if (g.started && !g.paused) return;
  if (!g.started || g.paused) { g.started = true; g.paused = false; g.lastTs = null; document.getElementById('snake-hint')?.remove(); snakeLoop(); }
}
function snakePause(g) {
  if (sp.game !== g || !g.started || g.paused || g.dead || g.over) return;
  g.paused = true; cancelAnimationFrame(g.raf); if (currentView === 'spiele') renderSpiele();
}
function snakeLoop(ts) {
  const g = sp.game; if (!g || g.id !== 'snake' || g.over || g.paused) return;
  if (currentView !== 'spiele') { g.paused = true; return; }
  if (spAdvance(g, ts, snakeTick)) { snakeDraw(); snakeFinish(g); return; }
  snakeDraw(); g.raf = requestAnimationFrame(snakeLoop);
}
function snakeFinish(g) {
  const rec = spRecord(g);
  spEnd(rec && g.score ? `🎉 Neuer Rekord: ${spPunkte(g.score)}!` : `${spPunkte(g.score)}, ${g.apples} ${g.apples === 1 ? 'Apfel' : 'Äpfel'}, Länge ${g.snake.length}`, rec && g.score > 0);
}
const snakeMult = (g) => (g.combo >= 5 ? 3 : g.combo >= 3 ? 2 : 1) * (g.fever > 0 ? 2 : 1);
const snakePop = (g, p, txt, big) => g.pops.push({ x: snPx(p[0]), y: snPx(p[1]) - 12, t: 0, txt, big });

function snakeTick() {
  const g = sp.game; g.t++; spFxTick(g); if (g.banner) g.banner.t++;
  g.pops.forEach((p) => p.t++); g.pops = g.pops.filter((p) => p.t < 46);
  const soll = Math.atan2(g.dir[1], g.dir[0]); g.ang += Math.atan2(Math.sin(soll - g.ang), Math.cos(soll - g.ang)) * 0.35;
  if (g.dead) return ++g.deadT > 62;
  if (g.fever > 0) g.fever--; if (g.slow > 0) g.slow--;
  if (g.item && --g.item.life <= 0) g.item = null;
  g.bulge.forEach((b) => { b.i += 0.42; }); g.bulge = g.bulge.filter((b) => b.i < g.snake.length);
  for (const h of g.hills) { // Der Maulwurf kündigt sich an, erst danach ist der Hügel fest
    if (h.t < 130) { h.t++; if (h.t % 12 === 0) spBurst(g, snPx(h.p[0]), snPx(h.p[1]), ['#7a5230', '#94683f'], 3, 1.6, { up: 1, life: 16 }); if (h.t === 130 && g.snake.some((s) => snSame(s, h.p))) h.t = 90; else if (h.t === 130) { spBurst(g, snPx(h.p[0]), snPx(h.p[1]), ['#7a5230', '#5d3d22'], 14, 3, { up: 1.5 }); sfx('pop'); } }
  }
  spMission(g); spRecordLive(g);
  g.st += 1 / (g.speed * (g.slow > 0 ? 1.55 : 1));
  if (g.st >= 1) return snakeStep(g);
  return false;
}
function snakeStep(g) {
  const d = g.q[0] || g.dir, h = [g.snake[0][0] + d[0], g.snake[0][1] + d[1]], frisst = snSame(h, g.apple || [-1, -1]);
  const hit = h[0] < 0 || h[1] < 0 || h[0] >= SN_X || h[1] >= SN_Y || g.snake.some((s, i) => (frisst || i < g.snake.length - 1) && snSame(s, h)) || g.hills.some((q) => q.t >= 130 && snSame(q.p, h));
  if (hit) {
    if (g.q.length) { g.q.shift(); if (!g.grace) g.grace = 1; g.st = 1; return g.grace++ > 7 ? snakeDie(g) : false; }
    if (g.grace++ < 6) { g.st = 1; return false; } // winziger Moment, um doch noch abzubiegen
    return snakeDie(g);
  }
  g.q.shift(); g.dir = d; g.grace = 0; g.st = Math.max(0, g.st - 1); g.steps++;
  g.snake.unshift(h); const x = snPx(h[0]), y = snPx(h[1]);
  if (frisst) {
    g.tail = g.snake[g.snake.length - 1]; g.bulge.push({ i: 0 });
    g.combo = g.steps - g.lastEat <= 24 ? g.combo + 1 : 1; g.lastEat = g.steps; g.apples++;
    const pts = snakeMult(g); g.score += pts; spBuzz(6); sfx(g.combo >= 3 ? 'point' : 'eat');
    spBurst(g, x, y, ['#d8382f', '#f2705f', '#fff3d6', '#4da84f'], 14, 3, { grav: 0.08 }); if (g.combo >= 3) spRing(g, x, y, '#ffe08a', 46);
    snakePop(g, h, `+${pts}`, g.combo >= 3); if (g.combo === 3 || g.combo === 5) spBanner(g, g.combo === 3 ? 'Doppelt!' : 'Dreifach!', 'Schnell zum nächsten Apfel', '#ffe08a');
    g.apple = null; g.apple = snakeFree(g);
    if (!g.apple) return snakeDie(g, true);
    if (!g.demo && !g.item && Math.random() < 0.24) { const r = Math.random(), k = r < 0.5 ? 'gold' : r < 0.75 && g.snake.length > 10 ? 'beere' : 'uhr', p = snakeFree(g); if (p) g.item = { k, p, life: 520, max: 520 }; }
    if (g.apples % 4 === 0 && g.speed > (g.hard ? 4 : 5)) g.speed -= 0.5;
    if (!g.demo && g.apples % (g.hard ? 6 : 9) === 0 && g.hills.length < (g.hard ? 8 : 5)) { const p = snakeFree(g, 2, 6); if (p) { g.hills.push({ p, t: 0 }); if (g.hills.length === 1) spBanner(g, 'Maulwurf!', 'Weich den Erdhügeln aus', '#ffd9a8'); } }
  } else g.tail = g.snake.pop();
  if (g.item && snSame(h, g.item.p)) {
    const k = g.item.k; g.item = null; g.itemN = (g.itemN || 0) + 1; sfx('fever'); spBuzz([10, 30, 10]);
    spBurst(g, x, y, { gold: ['#ffd84d', '#ffb800', '#fff'], beere: ['#4c63d2', '#8fa1ff', '#fff'], uhr: ['#ffffff', '#cfe3ff', '#8fb6e8'] }[k], 24, 4.4, { star: k === 'gold', grav: 0.04 }); spRing(g, x, y, '#fff', 80); spShake(g, 4);
    if (k === 'gold') { g.fever = 480; const p = 3 * snakeMult(g); g.score += p; snakePop(g, h, `+${p}`, true); spBanner(g, 'Goldapfel!', 'Alles zählt doppelt', '#ffe08a'); }
    if (k === 'beere') { const n = Math.min(4, g.snake.length - 4); for (let i = 0; i < n; i++) { const c = g.snake.pop(); spBurst(g, snPx(c[0]), snPx(c[1]), [snSkin().b, '#fff'], 5, 2); } g.tail = g.snake[g.snake.length - 1]; g.score += 2; spBanner(g, 'Blaubeere!', `${n} Felder kürzer`, '#c6d0ff'); }
    if (k === 'uhr') { g.slow = 420; g.score += 2; spBanner(g, 'Zeitlupe!', 'Kurz durchatmen', '#dcebff'); }
  }
  return false;
}
function snakeDie(g, voll) {
  g.dead = true; g.deadT = 0; g.st = 0; g.tail = g.snake[g.snake.length - 1];
  const x = snPx(g.snake[0][0]), y = snPx(g.snake[0][1]);
  if (voll) { spBanner(g, 'Garten voll!', 'Mehr geht nicht', '#ffe08a'); spConfetti(150); return false; }
  spShake(g, 12); sfx('crash'); spBuzz([30, 40, 30]); spBurst(g, x, y, ['#fff', '#ffe08a', '#e2604a'], 20, 4, { star: true }); return false;
}

/* ---------- Zeichnen ---------- */
let snBoden = null;
// Der Garten wird einmal gemalt und danach nur noch kopiert
function snakeGround() {
  if (snBoden) return snBoden;
  const cv = snBoden = document.createElement('canvas'); cv.width = SN_W * 2; cv.height = SN_H * 2;
  const c = cv.getContext('2d'); c.scale(2, 2);
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  c.fillStyle = '#8fc873'; c.fillRect(0, 0, SN_W, SN_H);
  for (let y = 0; y < SN_Y; y++) for (let x = 0; x < SN_X; x++) if ((x + y) % 2) { c.fillStyle = '#86c069'; c.fillRect(SN_O + x * SN_N, SN_O + y * SN_N, SN_N, SN_N); }
  c.lineCap = 'round';
  for (let i = 0; i < 900; i++) { const x = r() * SN_W, y = r() * SN_H, l = 2 + r() * 3.5; c.strokeStyle = r() < 0.5 ? 'rgba(58,122,46,.22)' : 'rgba(214,240,170,.3)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 2.5, y - l); c.stroke(); }
  for (let i = 0; i < 15; i++) { // Gänseblümchen
    const x = 16 + r() * (SN_W - 32), y = 16 + r() * (SN_H - 32), q = 1.5 + r() * 0.7; c.globalAlpha = 0.85; c.fillStyle = '#fdfdf6'; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(x + Math.cos(k * 0.9) * q * 1.6, y + Math.sin(k * 0.9) * q * 1.6, q * 0.8, 0, 7); c.fill(); } c.fillStyle = '#f0bf35'; c.beginPath(); c.arc(x, y, q * 0.9, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  // Holzrand mit Schatten auf dem Gras
  c.strokeStyle = 'rgba(40,70,25,.24)'; c.lineWidth = 5; c.strokeRect(6.5, 7.5, SN_W - 13, SN_H - 14);
  c.strokeStyle = '#b98a55'; c.lineWidth = SN_O * 2; c.strokeRect(0, 0, SN_W, SN_H); c.strokeStyle = '#d9b07a'; c.lineWidth = 2; c.strokeRect(1, 1, SN_W - 2, SN_H - 2); c.strokeStyle = 'rgba(90,55,20,.35)'; c.lineWidth = 1; c.strokeRect(SN_O, SN_O, SN_W - SN_O * 2, SN_H - SN_O * 2);
  return cv;
}
function snakeFruit(c, k, x, y, t, s = 1) {
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(30,60,15,.24)'; c.beginPath(); c.ellipse(1, 10 * s, 9 * s, 3.4 * s, 0, 0, 7); c.fill();
  c.translate(0, Math.sin(t / 16) * 1.3); c.scale(s, s);
  if (k === 'uhr') {
    c.fillStyle = '#d9534a'; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 6, -8, 3.4, 0, 7); c.fill(); } c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill(); c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(0, 0, 7.4, 0, 7); c.fill();
    c.strokeStyle = '#2b2f3a'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -5); c.moveTo(0, 0); c.lineTo(Math.cos(t / 18) * 4, Math.sin(t / 18) * 4); c.stroke();
  } else if (k === 'beere') {
    for (const [a, b] of [[-5, 2], [5, 2], [0, -4]]) { c.fillStyle = '#3b4db0'; c.beginPath(); c.arc(a, b, 6.2, 0, 7); c.fill(); c.fillStyle = '#6d80e0'; c.beginPath(); c.arc(a - 1.6, b - 1.8, 2.6, 0, 7); c.fill(); c.fillStyle = '#26337e'; c.beginPath(); c.arc(a + 1.2, b + 0.6, 1.5, 0, 7); c.fill(); }
    c.fillStyle = '#4b9b45'; c.beginPath(); c.ellipse(5, -10, 5, 2.4, -0.5, 0, 7); c.fill();
  } else {
    const gold = k === 'gold', a = c.createRadialGradient(-4, -4, 1, 0, 1, 12); a.addColorStop(0, gold ? '#fff0a8' : '#ff8a72'); a.addColorStop(0.45, gold ? '#fbc62d' : '#df3f33'); a.addColorStop(1, gold ? '#c98a08' : '#a82420');
    if (gold) spGlow(c, 0, 0, 24, '#ffd84d', 0.55 + Math.sin(t / 9) * 0.2);
    c.fillStyle = a; c.beginPath(); c.moveTo(0, -6); c.bezierCurveTo(4, -11, 12, -8, 11, 0); c.bezierCurveTo(10, 8, 4, 11, 0, 9); c.bezierCurveTo(-4, 11, -10, 8, -11, 0); c.bezierCurveTo(-12, -8, -4, -11, 0, -6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-5.4, -3.4, 1.8, 3, 0.5, 0, 7); c.fill();
    c.strokeStyle = '#6b4323'; c.lineWidth = 1.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(0.4, -10, 2.4, -12); c.stroke(); c.fillStyle = gold ? '#d8a11a' : '#4b9b45'; c.beginPath(); c.ellipse(6, -11, 4.6, 2.3, -0.45, 0, 7); c.fill();
  }
  c.restore();
}
function snakeHill(c, h) {
  const x = snPx(h.p[0]), y = snPx(h.p[1]), fest = h.t >= 130, k = fest ? 1 : h.t / 130 * 0.6; c.save(); c.translate(x + (fest ? 0 : Math.sin(h.t) * 1.1), y + 5); c.scale(k, k);
  c.fillStyle = 'rgba(30,60,15,.26)'; c.beginPath(); c.ellipse(1, 5, 14, 5, 0, 0, 7); c.fill(); c.fillStyle = '#6b4526'; c.beginPath(); c.moveTo(-13, 5); c.quadraticCurveTo(-9, -13, 0, -13); c.quadraticCurveTo(9, -13, 13, 5); c.quadraticCurveTo(0, 10, -13, 5); c.fill();
  c.fillStyle = '#8d6038'; c.beginPath(); c.moveTo(-9, 1); c.quadraticCurveTo(-6, -11, 0, -11); c.quadraticCurveTo(-1, -4, -3, 3); c.fill(); c.fillStyle = '#4e3018'; for (const [a, b, r] of [[5, -2, 1.8], [-3, 4, 1.5], [8, 3, 1.4], [1, -7, 1.3]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } c.restore();
}
// Punkte alle 5 Pixel entlang der Schlange, Ecken rund. Der Kopf gleitet ins nächste Feld, der Schwanz zieht nach.
function snakePath(g) {
  const k = g.dead ? 0 : Math.min(1, g.st), s = g.snake, last = s[s.length - 1];
  const P = s.map((q) => [snPx(q[0]), snPx(q[1])]), a = g.grace && !g.dead ? 1 : k, m = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  if (s.length > 1) P[0] = m(P[1], P[0], g.dead ? 1 : a);
  const t = [snPx(g.tail[0]), snPx(g.tail[1])], e = [snPx(last[0]), snPx(last[1])]; if (!g.dead) P.push(m(t, e, a));
  const out = []; let rest = 0;
  const line = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); while (rest <= d && d > 0) { out.push(m(p, q, rest / d)); rest += 5; } rest -= d; };
  let from = P[0];
  for (let i = 1; i < P.length; i++) {
    const p = P[i], n = P[i + 1];
    if (!n || !((n[0] - p[0]) * (p[1] - from[1]) - (n[1] - p[1]) * (p[0] - from[0]))) { line(from, p); from = p; continue; }
    const l1 = Math.hypot(p[0] - from[0], p[1] - from[1]), l2 = Math.hypot(n[0] - p[0], n[1] - p[1]), r = Math.min(11, l1, l2), A = m(p, from, r / l1), B = m(p, n, r / l2);
    line(from, A); let o = A; for (let j = 1; j <= 5; j++) { const f = j / 5, z = m(m(A, p, f), m(p, B, f), f); line(o, z); o = z; } from = B;
  }
  return out;
}
function snakePaint(c, g) {
  c.save(); spShakeApply(c, g); c.drawImage(snakeGround(), 0, 0, SN_W, SN_H);
  for (const h of g.hills) snakeHill(c, h);
  if (g.apple) snakeFruit(c, 'apfel', snPx(g.apple[0]), snPx(g.apple[1]), g.t);
  if (g.item) { const it = g.item, x = snPx(it.p[0]), y = snPx(it.p[1]); if (it.life > 120 || Math.floor(it.life / 9) % 2) snakeFruit(c, it.k, x, y, g.t, 1.05); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, 15.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * it.life / it.max); c.stroke(); }
  // Körper: dunkler Rand, Grundfarbe, Muster, Glanz
  const P = snakePath(g), n = P.length, sk = g.demo ? SN_SKINS[0] : snSkin(), hell = g.dead && g.deadT % 16 < 8;
  const rad = P.map((p, i) => { let r = 9.6 - Math.min(1, i / n) * 1.2; const e = n - i; if (e < 16) r *= 0.3 + 0.7 * Math.sqrt(e / 16); for (const b of g.bulge) { const d = i / 5 - b.i; if (d > -1.6 && d < 1.6) r += 3.2 * Math.exp(-d * d * 2.2); } return r; });
  const dots = (add, dx, dy, ok) => { c.beginPath(); for (let i = n - 1; i >= 0; i--) if (!ok || ok(i)) { const r = Math.max(0.6, rad[i] + add); c.moveTo(P[i][0] + dx + r, P[i][1] + dy); c.arc(P[i][0] + dx, P[i][1] + dy, r, 0, 7); } c.fill(); };
  c.fillStyle = 'rgba(30,60,15,.24)'; dots(0, 2, 5); c.fillStyle = hell ? '#fff' : sk.dark; dots(1.2, 0, 0.6); c.fillStyle = sk.a; dots(-0.4, 0, -0.3);
  if (sk.bunt) sk.bunt.forEach((f, j) => { c.fillStyle = f; dots(-0.4, 0, -0.3, (i) => Math.floor(i / 4) % 6 === j); }); else { c.fillStyle = sk.b; dots(-1.6, 0, -0.6, (i) => i % 10 < 4 && i > 3); }
  c.globalAlpha = 0.5; c.fillStyle = sk.hi; dots(-7, -1.8, -3.6, (i) => i % 10 < 8); c.globalAlpha = 1;
  if (g.fever > 0) for (let i = 0; i < n; i += 9) spGlow(c, P[i][0], P[i][1], 17, '#ffd84d', 0.28);
  // Kopf
  const [hx, hy] = P[0], nah = g.apple && !g.dead ? Math.hypot(snPx(g.apple[0]) - hx, snPx(g.apple[1]) - hy) : 99, auf = nah < 56 ? 1 - nah / 56 : 0;
  c.save(); c.translate(hx, hy); c.rotate(g.ang);
  if (!g.dead && g.t % 150 < 26) { const z = Math.sin(g.t % 150 / 26 * Math.PI) * 9; c.strokeStyle = '#c4302b'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(11, 0); c.lineTo(13 + z, 0); c.lineTo(16 + z, -2.6); c.moveTo(13 + z, 0); c.lineTo(16 + z, 2.6); c.stroke(); }
  const kopf = () => { c.beginPath(); c.moveTo(-8, -9.5); c.bezierCurveTo(-1, -14, 12, -11.5, 14.5, -4 - auf * 3); c.lineTo(14.5 - auf * 9, 0); c.lineTo(14.5, 4 + auf * 3); c.bezierCurveTo(12, 11.5, -1, 14, -8, 9.5); c.quadraticCurveTo(-12, 0, -8, -9.5); c.closePath(); };
  if (auf > 0.05) { c.fillStyle = '#7d1f1c'; c.beginPath(); c.arc(6, 0, 7.5, 0, 7); c.fill(); }
  c.fillStyle = sk.bunt ? sk.bunt[0] : sk.a; kopf(); c.fill(); c.strokeStyle = hell ? '#fff' : sk.dark; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
  c.globalAlpha = 0.35; c.fillStyle = sk.hi; c.beginPath(); c.ellipse(-1, 0, 6.5, 3.6, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  const zu = !g.dead && g.t % 190 < 7;
  for (const s of [-1, 1]) {
    c.fillStyle = sk.dark; c.beginPath(); c.arc(11.8, s * 2, 0.8, 0, 7); c.fill();
    if (g.dead) { c.strokeStyle = '#1b2230'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (const q of [-1, 1]) { c.moveTo(3 - 2.6, s * 7 - 2.6 * q); c.lineTo(3 + 2.6, s * 7 + 2.6 * q); } c.stroke(); continue; }
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(3.5, s * 7, 4.6, zu ? 0.8 : 4.6, 0, 0, 7); c.fill(); c.strokeStyle = sk.dark; c.lineWidth = 0.9; c.stroke();
    if (!zu) { c.fillStyle = '#1b2230'; c.beginPath(); c.arc(5, s * 7, 2.6, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(5.8, s * 7 - 1, 0.9, 0, 7); c.fill(); }
  }
  c.restore();
  spFxDraw(c, g, SN_W, SN_H);
  for (const p of g.pops) { c.globalAlpha = Math.min(1, (46 - p.t) / 16); const k = p.t < 7 ? 0.5 + p.t * 0.08 : 1; spText(c, p.txt, p.x, p.y - p.t * 0.6, (p.big ? 22 : 17) * k, p.big ? '#ffe08a' : '#fff', 4, 'rgba(30,50,20,.75)', 850); } c.globalAlpha = 1;
  if (g.fever > 0) { c.fillStyle = 'rgba(40,30,0,.3)'; c.fillRect(SN_O, SN_H - 9, SN_W - SN_O * 2, 4); c.fillStyle = '#ffd84d'; c.fillRect(SN_O, SN_H - 9, (SN_W - SN_O * 2) * g.fever / 480, 4); }
  spBannerDraw(c, g, SN_W, SN_H * 0.32); c.restore();
}
function snakeDraw() {
  const g = sp.game; if (!g || g.id !== 'snake') return; const c = spCtx('snake-cv', SN_W); if (!c) return; snakePaint(c, g);
  const set = (id, t) => { const e = document.getElementById(id); if (e && e.textContent !== t) e.textContent = t; }, m = snakeMult(g), da = g.steps - g.lastEat <= 24 || g.fever > 0;
  set('sn-p', spNum(g.score)); set('sn-l', String(g.snake.length)); set('sn-m', g.started && m > 1 && da ? `${m}×` : '1×');
  const mi = g.miFlash > 0 ? (g.miFlash--, g.miTxt) : g.mi ? `${g.mi.txt}${g.mi.n > 1 ? ` (${g.mi.v || 0}/${g.mi.n})` : ''}` : 'Friss Äpfel und stoß nirgends an'; set('sn-a', mi); document.getElementById('sn-a')?.classList.toggle('ok', g.miFlash > 0);
}
function snakeView() {
  const g = sp.game, cv = spCanvas('snake-cv', SN_W, SN_H); cv.classList.add('snake-cv');
  const zahl = (id, name) => el('span', {}, el('b', { id }, '0'), el('small', {}, name));
  const pad = el('div', { class: 'snake-pad' }, [['chevron-up', [0, -1], 'up', 'hoch'], ['chevron-left', [-1, 0], 'left', 'links'], ['chevron-right', [1, 0], 'right', 'rechts'], ['chevron-down', [0, 1], 'down', 'runter']].map(([ic, d, c, n]) =>
    el('button', { class: `btn snake-b ${c}`, 'aria-label': n, onpointerdown: (e) => { e.preventDefault(); snakeTurn(d); }, onclick: (e) => { if (!e.detail) snakeTurn(d); } }, uiIcon(ic))));
  setTimeout(snakeDraw, 0);
  const box = el('div', { class: 'card sp-play snake-play' }, el('div', { class: 'sn-hud' }, zahl('sn-p', 'Punkte'), zahl('sn-l', 'Länge'), zahl('sn-m', 'Faktor')), el('p', { class: 'sn-auf', id: 'sn-a' }, ''),
    el('div', { class: 'arcade-wrap snake-wrap' }, cv, g.over || (g.started && !g.paused) ? null : el('div', { class: 'arcade-hint', id: 'snake-hint' }, g.paused ? 'Pause. Wisch, um weiterzuspielen' : 'Wisch oder tipp auf einen Pfeil')), pad);
  // Wischen zählt sofort, nicht erst beim Loslassen. Mehrere Wendungen in einem Zug sind möglich.
  let p0 = null;
  box.addEventListener('pointerdown', (e) => { if (!e.target.closest('.snake-pad')) p0 = [e.clientX, e.clientY]; });
  box.addEventListener('pointermove', (e) => { if (!p0) return; const dx = e.clientX - p0[0], dy = e.clientY - p0[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; snakeTurn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); p0 = [e.clientX, e.clientY]; });
  for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => { p0 = null; });
  return box;
}
// Farbe aussuchen (auf der Spielseite)
function snakeSkinCard() {
  const best = spBestMedal('snake'), jetzt = snSkin();
  return el('div', { class: 'card' }, el('div', { class: 'ui-head' }, el('h2', {}, 'Deine Schlange')), el('div', { class: 'sn-skins' }, SN_SKINS.map((s, i) => { const frei = s.need == null || best >= s.need;
    return el('button', { class: s === jetzt ? 'on' : '', disabled: !frei, 'aria-pressed': String(s === jetzt), onclick: () => { sp.skin = i; spSave(); renderSpiele(); } }, el('i', { style: `background:repeating-linear-gradient(90deg,${(s.bunt || [s.a, s.a, s.b]).map((f, j) => `${f} ${j * 9}px ${j * 9 + 9}px`).join(',')})` }), el('b', {}, s.name), el('small', {}, frei ? (s === jetzt ? 'gewählt' : 'frei') : `ab ${SP_MEDAL[s.need].name}`)); })));
}
