/* NextClassmate – Spiele-Ecke: Übersicht und Spielseiten mit bewegten Vorschaubildern und Bestenlisten.
   Die Vorschau ist das echte Spiel: Es spielt sich stumm selbst, und wer hineintippt, spielt eine Proberunde. */
'use strict';

/* ---------- Vorschau: ein kleines Spiel pro Karte ---------- */
const PV_W = 360, PV_H = 400;
const pvSims = {}, pvCanvases = {};
let pvRaf = 0;
// Etwas im Vorschau-Spiel ausführen: kurz als aktuelles Spiel einsetzen, ohne Ton und ohne Folgen
function pvWith(g, fn) { const old = sp.game; sp.game = g; spMute = true; try { return fn(); } finally { sp.game = old; spMute = false; } }
const PV = {
  fly: {
    y: 70, make: () => pvWith({ id: 'fly', demo: true, demoSky: 0 }, () => { flyNew(); sp.game.started = true; sp.game.t = 1; sp.game.banner = null; return sp.game; }),
    step(g) {
      if (g.dead && g.deadT > 40) return true;
      if (!g.userT) { const p = g.pipes.find((q) => q.x + 52 > FLY_X - FLY_R), aim = p ? p.top + p.gap / 2 : FLY_H / 2; if (g.y > aim + 24 && g.vy > -1) pvWith(g, () => flyUp(g)); } else g.userT--;
      pvWith(g, flyTick); return false;
    },
    paint: (ctx, g) => flyPaint(ctx, g), tap(g) { if (!g.dead) { pvWith(g, () => flyUp(g)); g.userT = 90; } }, score: (g) => g.score,
  },
  tower: {
    y: 82, make: () => pvWith({ id: 'tower', demo: true, demoFlix: true }, () => { towerNew(); const g = sp.game; g.started = true; for (let i = 0; i < 4; i++) { g.cur.x = g.stack[g.stack.length - 1].x + (i % 2 ? 6 : -7); towerPlace(g); } g.falling = []; g.fx = []; g.rings = []; g.shakeA = 0; g.banner = null; return g; }),
    step(g) {
      if (g.dead ? !g.falling.length : g.stack.length > 26 && !g.userT) return true;
      if (g.cur && !g.userT) { const top = g.stack[g.stack.length - 1]; g.aim ??= Math.random() < 0.7 ? 3 : 12; if (Math.abs(g.cur.x - top.x) < g.aim && g.t - (g.lastT || 0) > 40) { g.lastT = g.t; g.aim = null; pvWith(g, () => towerPlace(g)); } } else if (g.userT) g.userT--;
      pvWith(g, towerTick); g.banner = null; return false;
    },
    paint: (ctx, g) => towerPaint(ctx, g), tap(g) { if (g.cur) { g.userT = 260; pvWith(g, () => towerPlace(g)); } }, score: (g) => g.score,
  },
  brick: {
    y: 118, make: () => pvWith({ id: 'brick', demo: true }, () => { brickNew(); const g = sp.game; g.bricks.forEach((k) => { k.y += 66; }); g.started = true; g.top = 122; brickShoot(g); g.banner = null; return g; }),
    step(g) {
      if (g.over) return true;
      if (!g.userT) { const b = [...g.balls].filter((q) => !q.stuck).sort((p, q) => q.y - p.y)[0]; if (b) { const d = b.x + Math.sin(g.t / 50) * 18 - g.px; g.px += Math.max(-7, Math.min(7, d)); } } else g.userT--;
      return pvWith(g, () => { if (brickTick()) return true; if (g.balls.some((b) => b.stuck) && !g.userT) brickShoot(g); return false; });
    },
    paint: (ctx, g) => brickPaint(ctx, g), move(g, x) { g.px = x; g.userT = 120; }, tap(g, x) { g.px = x; g.userT = 120; pvWith(g, () => brickShoot(g)); }, score: (g) => g.score,
  },
  snake: {
    y: 0, make: () => ({ s: [[4, 6], [3, 6], [2, 6], [2, 7]], d: [1, 0], a: [8, 4], k: 0, t: 0, n: 0 }),
    step(g) {
      g.t++; if (g.userT) g.userT--; if (g.dead) return ++g.dead > 60; if (++g.k < 13) return false; g.k = 0;
      const free = (p) => p[0] >= 0 && p[1] >= 0 && p[0] < 9 && p[1] < 10 && !g.s.slice(0, -1).some((q) => q[0] === p[0] && q[1] === p[1]);
      if (!g.userT) { const h = g.s[0], o = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter((d) => free([h[0] + d[0], h[1] + d[1]])).sort((p, q) => Math.abs(h[0] + p[0] - g.a[0]) + Math.abs(h[1] + p[1] - g.a[1]) - Math.abs(h[0] + q[0] - g.a[0]) - Math.abs(h[1] + q[1] - g.a[1])); if (o.length) g.d = o[0]; }
      const n = [g.s[0][0] + g.d[0], g.s[0][1] + g.d[1]]; g.prev = g.s.map((q) => [...q]); if (!free(n)) { g.dead = 1; return false; }
      g.s.unshift(n); if (n[0] === g.a[0] && n[1] === g.a[1]) { g.n++; do { g.a = [Math.floor(Math.random() * 9), Math.floor(Math.random() * 10)]; } while (g.s.some((q) => q[0] === g.a[0] && q[1] === g.a[1])); } else g.s.pop();
      return g.s.length > 22;
    },
    paint(ctx, g) {
      const n = 40; for (let y = 0; y < 10; y++) for (let x = 0; x < 9; x++) { ctx.fillStyle = (x + y) % 2 ? '#d8efda' : '#e4f6e4'; ctx.fillRect(x * n, y * n, n, n); }
      const k = g.dead ? 1 : g.k / 13, P = g.s.map((q, i) => { const o = g.prev?.[i] || q; return [(o[0] + (q[0] - o[0]) * k + 0.5) * n, (o[1] + (q[1] - o[1]) * k + 0.5) * n]; });
      const ax = (g.a[0] + 0.5) * n, ay = (g.a[1] + 0.5) * n + Math.sin(g.t / 12) * 2; ctx.fillStyle = 'rgba(40,70,10,.2)'; ctx.beginPath(); ctx.ellipse(ax, (g.a[1] + 0.88) * n, 11, 4, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#dc2f2f'; ctx.beginPath(); ctx.arc(ax - 5, ay + 1, 10, 0, 7); ctx.arc(ax + 5, ay + 1, 10, 0, 7); ctx.fill(); ctx.strokeStyle = '#6b3f1d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax, ay - 6); ctx.lineTo(ax + 2, ay - 15); ctx.stroke(); ctx.fillStyle = '#3c8f3c'; ctx.beginPath(); ctx.ellipse(ax + 8, ay - 13, 7, 3.4, -0.5, 0, 7); ctx.fill();
      ctx.lineCap = ctx.lineJoin = 'round'; for (const [w, c, o] of [[30, 'rgba(40,70,10,.22)', 4], [28, g.dead ? '#64748b' : '#1f9d4d', 0], [12, g.dead ? '#94a3b8' : '#45c878', -4]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + o) : ctx.moveTo(x, y + o))); ctx.stroke(); }
      const [hx, hy] = P[0], [dx, dy] = g.d; for (const s of [-1, 1]) { const ex = hx + dx * 5 - dy * s * 8, ey = hy + dy * 5 + dx * s * 8; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#172554'; ctx.beginPath(); ctx.arc(ex + dx * 2, ey + dy * 2, 3, 0, 7); ctx.fill(); }
      ctx.lineCap = 'butt';
    },
    tap(g, x, y) { const hx = (g.s[0][0] + 0.5) * 40, hy = (g.s[0][1] + 0.5) * 40, d = Math.abs(x - hx) > Math.abs(y - hy) ? [Math.sign(x - hx), 0] : [0, Math.sign(y - hy)]; if (d[0] !== -g.d[0] || d[1] !== -g.d[1]) g.d = d; g.userT = 110; }, score: (g) => g.n,
  },
  four: {
    y: 0, make: () => ({ b: Array.from({ length: 6 }, () => Array(7).fill(0)), turn: 1, drop: null, wait: 20, t: 0 }),
    put(g, c) { const r = fourDrop(g.b, c, g.turn); if (r < 0) return; g.drop = { r, c, y: -1, v: 0 }; if (fourWin(g.b, g.turn)) { g.win = fourCells(g.b, g.turn); g.wait = 110; } else if (g.b[0].every(Boolean)) { g.win = []; g.wait = 70; } else g.wait = 34; g.turn = 3 - g.turn; },
    step(g) {
      g.t++; if (g.drop) { g.drop.v += 0.035; g.drop.y += g.drop.v; if (g.drop.y >= g.drop.r) g.drop = null; return false; }
      if (--g.wait > 0) return false; if (g.win) return true;
      const free = [0, 1, 2, 3, 4, 5, 6].filter((c) => !g.b[0][c]), can = (p) => free.find((c) => { const b = g.b.map((x) => [...x]); fourDrop(b, c, p); return fourWin(b, p); });
      this.put(g, can(g.turn) ?? can(3 - g.turn) ?? fq.pick([...free, ...free.filter((c) => c > 1 && c < 5)])); return false;
    },
    paint(ctx, g) {
      ctx.fillStyle = '#dbe7f7'; ctx.fillRect(0, 0, PV_W, PV_H); const n = 46, x0 = 19, y0 = 70, disc = (x, y, p) => { ctx.fillStyle = p === 1 ? '#d93a3a' : '#efb81f'; ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.fill(); ctx.strokeStyle = p === 1 ? '#a82424' : '#c08e0c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.stroke(); };
      if (g.drop) disc(x0 + (g.drop.c + 0.5) * n, y0 + (g.drop.y + 0.5) * n, g.b[g.drop.r][g.drop.c]);
      ctx.fillStyle = '#2f62b8'; ctx.beginPath(); ctx.roundRect?.(x0 - 8, y0 - 8, n * 7 + 16, n * 6 + 16, 18); for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { ctx.moveTo(x0 + (c + 0.5) * n + 19, y0 + (r + 0.5) * n); ctx.arc(x0 + (c + 0.5) * n, y0 + (r + 0.5) * n, 19, 0, Math.PI * 2, true); } ctx.fill('evenodd');
      ctx.fillStyle = '#234c91'; ctx.fillRect(x0 - 4, y0 + n * 6 + 8, 16, 40); ctx.fillRect(x0 + n * 7 - 12, y0 + n * 6 + 8, 16, 40);
      for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) if (g.b[r][c] && !(g.drop?.r === r && g.drop?.c === c)) disc(x0 + (c + 0.5) * n, y0 + (r + 0.5) * n, g.b[r][c]);
      if (g.win && !g.drop) for (const [r, c] of g.win) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4 + Math.sin(g.t / 7) * 2; ctx.beginPath(); ctx.arc(x0 + (c + 0.5) * n, y0 + (r + 0.5) * n, 17, 0, 7); ctx.stroke(); }
    },
    tap(g, x) { if (g.drop || g.win) return; const c = Math.max(0, Math.min(6, Math.floor((x - 19) / 46))); this.put(g, c); if (!g.win) g.wait = 50; },
  },
  ttt: {
    y: 0, make: () => ({ b: Array(9).fill(''), at: Array(9).fill(0), turn: 'X', wait: 20, t: 0 }),
    put(g, i) { if (g.b[i] || g.win) return; g.b[i] = g.turn; g.at[i] = g.t; g.turn = g.turn === 'X' ? 'O' : 'X'; const w = tttWin(g.b); if (w) { g.win = tttLine(g.b); g.winT = g.t + 22; g.wait = 110; } else g.wait = 42; },
    step(g) { g.t++; if (--g.wait > 0) return false; if (g.win) return true; const free = g.b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0), can = (p) => free.find((i) => { const b = [...g.b]; b[i] = p; return tttWin(b) === p; }); this.put(g, can(g.turn) ?? (Math.random() < 0.6 ? can(g.turn === 'X' ? 'O' : 'X') : undefined) ?? fq.pick(free)); return false; },
    paint(ctx, g) {
      ctx.fillStyle = '#fbf7ec'; ctx.fillRect(0, 0, PV_W, PV_H); ctx.strokeStyle = '#d3e2f2'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 1; i < 19; i++) { ctx.moveTo(i * 20, 0); ctx.lineTo(i * 20, PV_H); } for (let i = 1; i < 20; i++) { ctx.moveTo(0, i * 20); ctx.lineTo(PV_W, i * 20); } ctx.stroke();
      ctx.lineCap = 'round'; ctx.strokeStyle = '#4b5563'; ctx.lineWidth = 5; ctx.beginPath(); for (const [a, b, c, d] of [[130, 52, 128, 350], [231, 50, 233, 348], [32, 149, 330, 151], [30, 252, 328, 249]]) { ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 3, (b + d) / 2 - 2, c, d); } ctx.stroke();
      ctx.lineWidth = 11; g.b.forEach((v, i) => { if (!v) return; const x = 80 + (i % 3) * 101, y = 100 + Math.floor(i / 3) * 101, k = Math.min(1, (g.t - g.at[i]) / 16); if (v === 'X') { ctx.strokeStyle = '#6b46b8'; const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1); ctx.beginPath(); ctx.moveTo(x - 27, y - 27); ctx.lineTo(x - 27 + 54 * a, y - 27 + 54 * a); ctx.stroke(); if (b) { ctx.beginPath(); ctx.moveTo(x + 27, y - 27); ctx.lineTo(x + 27 - 54 * b, y - 27 + 54 * b); ctx.stroke(); } } else { ctx.strokeStyle = '#e0762f'; ctx.beginPath(); ctx.arc(x, y, 28, -1.6, -1.6 + k * 6.3); ctx.stroke(); } });
      if (g.win?.length && g.t > g.winT) { const p = (i) => [80 + (i % 3) * 101, 100 + Math.floor(i / 3) * 101], [a, b] = p(g.win[0]), [c, d] = p(g.win[2]), k = Math.min(1, (g.t - g.winT) / 18); ctx.strokeStyle = 'rgba(220,47,47,.85)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + (c - a) * k, b + (d - b) * k); ctx.stroke(); } ctx.lineCap = 'butt';
    },
    tap(g, x, y) { const c = Math.floor((x - 30) / 101), r = Math.floor((y - 50) / 101); if (c >= 0 && c < 3 && r >= 0 && r < 3) this.put(g, r * 3 + c); },
  },
  memo: {
    y: 0, make: () => ({ c: fq.mix(['🦊', '🦊', '🐸', '🐸', '🐧', '🐧', '🦋', '🦋', '🐢', '🐢', '🐙', '🐙']).map((e) => ({ e, f: 0, open: false })), pick: [], wait: 30, t: 0, seen: {} }),
    flip(g, i) { const c = g.c[i]; if (c.open || g.pick.length > 1) return; c.open = true; g.pick.push(i); g.seen[i] = c.e; g.wait = g.pick.length > 1 ? 50 : 30; },
    step(g) {
      g.t++; for (const c of g.c) c.f += ((c.open ? 1 : 0) - c.f) * 0.2; if (--g.wait > 0) return false;
      if (g.pick.length > 1) { const [a, b] = g.pick.map((i) => g.c[i]); if (a.e === b.e) a.done = b.done = g.t; else a.open = b.open = false; g.pick = []; g.wait = g.c.every((c) => c.done) ? 90 : 26; return false; }
      const free = g.c.map((c, i) => (c.open ? -1 : i)).filter((i) => i >= 0); if (!free.length) return true;
      const f = g.pick[0], know = f != null ? free.find((i) => g.seen[i] === g.c[f].e) : undefined; this.flip(g, know ?? fq.pick(free)); return false;
    },
    paint(ctx, g) {
      ctx.fillStyle = '#f3dfe9'; ctx.fillRect(0, 0, PV_W, PV_H);
      g.c.forEach((c, i) => { const x = 66 + (i % 3) * 114, y = 57 + Math.floor(i / 3) * 95, s = Math.abs(Math.cos(c.f * Math.PI)), front = c.f > 0.5, pop = c.done ? 1 + Math.max(0, 1 - (g.t - c.done) / 16) * 0.12 : 1; ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.04, s) * pop, pop); ctx.fillStyle = 'rgba(90,20,60,.16)'; spRound(ctx, -46, -36, 92, 80, 14); ctx.fill(); ctx.fillStyle = front ? (c.done ? '#e3f6e6' : '#fff') : '#b83a78'; spRound(ctx, -46, -40, 92, 80, 14); ctx.fill(); if (front) { ctx.font = '42px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(c.e, 0, 2); ctx.textBaseline = 'alphabetic'; } else { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; spRound(ctx, -39, -33, 78, 66, 9); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.75)'; spStarPath(ctx, 14); ctx.fill(); } ctx.restore(); });
    },
    tap(g, x, y) { const c = Math.floor((x - 14) / 110), r = Math.floor(y / 96); if (c >= 0 && c < 3 && r >= 0 && r < 4) { this.flip(g, r * 3 + c); } },
  },
};
// Zeichenfläche zu einem Spiel (bleibt beim Neuzeichnen der Seite dieselbe, damit nichts flackert)
function pvCanvas(id, big) {
  const key = id + (big ? '-gross' : ''); if (pvCanvases[key]) return pvCanvases[key].cv;
  const q = (big ? 1 : 0.62) * spDpr(), cv = el('canvas', { width: Math.round(PV_W * q), height: Math.round(PV_H * q), class: 'pv-cv', 'aria-hidden': 'true' });
  const o = pvCanvases[key] = { cv, id, q, on: true, tries: 0 }, at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * PV_W / r.width, (e.clientY - r.top) * PV_H / r.height + PV[id].y]; };
  cv.addEventListener('pointermove', (e) => { const g = pvSims[id]; if (g && PV[id].move) PV[id].move(g, at(e)[0]); });
  if (big) cv.addEventListener('pointerdown', (e) => { const g = pvSims[id]; if (g) { PV[id].tap(g, ...at(e)); o.touched = true; cv.parentNode?.querySelector('.pv-hint')?.classList.add('weg'); } });
  if (window.IntersectionObserver) new IntersectionObserver((l) => { o.on = l[l.length - 1].isIntersecting; }).observe(cv);
  return cv;
}
const pvCalm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function pvPaint(o) { const g = pvSims[o.id]; if (!g) return; const ctx = o.cv.getContext('2d'); ctx.setTransform(o.q, 0, 0, o.q, 0, -PV[o.id].y * o.q); PV[o.id].paint(ctx, g); }
function pvStep(id) { const g = pvSims[id] ||= PV[id].make(); if (PV[id].step(g)) pvSims[id] = PV[id].make(); }
function pvStart() {
  if (pvRaf || sp.game) return; let last = 0, acc = 0;
  if (pvCalm()) { requestAnimationFrame(() => { for (const o of Object.values(pvCanvases)) if (o.cv.isConnected) { if (!pvSims[o.id]) for (let i = 0; i < 170; i++) pvStep(o.id); pvPaint(o); } }); return; } // weniger Bewegung gewünscht: Standbild
  const loop = (ts) => {
    pvRaf = 0; const live = Object.values(pvCanvases).filter((o) => o.cv.isConnected); if (currentView !== 'spiele' || sp.game || !live.length) return;
    pvRaf = requestAnimationFrame(loop); if (ts - last < 30) return; acc += Math.min(100, ts - (last || ts)) + (last ? 0 : SP_STEP); last = ts;
    const seen = live.filter((o) => o.on), n = Math.floor(acc / SP_STEP); acc -= n * SP_STEP;
    for (const id of new Set(seen.map((o) => o.id))) for (let i = 0; i < n; i++) pvStep(id);
    for (const o of seen) pvPaint(o);
  };
  pvRaf = requestAnimationFrame(loop);
}

/* ---------- Bestenlisten schon vor dem Spielen ---------- */
const spBoards = {};
const spBoardKey = (id) => (id === 'memo' ? `arcade-memo-${sp.memo.size}` : `arcade-${id}`);
const spHasBoard = (id) => !!SP_MEDALS[id] || id === 'memo';
// Liste holen, höchstens alle 3 Minuten neu. Nur mit Konto, sonst bleibt alles auf dem Gerät.
function spBoard(id) {
  const key = spBoardKey(id), b = (spBoards[key] ||= { wbState: 'none', at: 0 });
  if (typeof isAccount !== 'function' || !isAccount()) { b.wbState = 'none'; b.wb = null; b.at = 0; return b; }
  if (Date.now() - b.at < 180000) return b;
  b.at = Date.now(); if (!b.wb) b.wbState = 'loading';
  (async () => {
    try { b.wb = await sb('/rest/v1/rpc/game_top', { method: 'POST', token: await accessToken(), body: { pgame: key } }) || { top: [] }; b.wbState = 'ok'; } catch (e) { if (!b.wb) b.wbState = 'off'; }
    if (currentView === 'spiele' && !sp.game && !sp.cool) renderSpiele();
  })();
  return b;
}
const spMyBest = (id) => (id === 'memo' ? sp.best.memo2 : sp.best[id]) || 0;
const spNum = (n) => Number(n || 0).toLocaleString('de-DE');

/* ---------- Übersicht ---------- */
function spCard(x) {
  const b = spHasBoard(x.id) ? spBoard(x.id) : null, top = (b?.wb?.top || []).slice(0, 3), mine = spMyBest(x.id), m = spBestMedal(x.id), open = () => { sp.setup = x.id; renderSpiele(); window.scrollTo(0, 0); };
  return el('button', { class: 'pv-card', style: `--c:${x.c}`, onclick: open, 'aria-label': `${x.name}: ${x.sub}` },
    el('span', { class: 'pv-art' }, el('img', { src: `img/szene/${x.id}.webp`, alt: '', loading: 'lazy', decoding: 'async', width: 480, height: 480 }), m >= 0 ? el('span', { class: 'pv-medal' }, SP_MEDAL[m].icon) : null, el('span', { class: 'pv-cost', title: 'Kosten pro Runde' }, uiIcon('trophy'), String(spCost(x.id)))),
    el('span', { class: 'pv-txt' }, el('b', {}, x.name),
      top.length ? el('span', { class: 'pv-top' }, top.map((p, i) => el('span', { class: p.me ? 'me' : '' }, el('i', {}, `${i + 1}`), el('span', { class: 'pv-name' }, p.name), el('em', {}, spNum(p.best)))))
        : el('small', {}, mine ? `Dein Rekord: ${spNum(mine)}` : sp.wins[x.id] ? `${sp.wins[x.id]}× gewonnen` : x.sub)));
}
function spHubView() {
  const n = spTrophies();
  const bal = el('div', { class: 'card sp-kasse' }, el('div', { class: 'sp-kasse-n' }, uiIcon('trophy'), el('span', { class: 'ui-num' }, String(n))),
    el('p', { class: 'muted small grow' }, n ? 'Trophäen gibt es in den Lernspielen und für jede neue Medaille.' : 'Mit 5 richtigen Antworten in einem Lernspiel bekommst du Trophäen.'),
    n < 3 ? el('button', { class: 'btn small-btn', onclick: () => showView('mathe') }, 'Zu den Lernspielen') : null,
    el('button', { class: 'btn sp-snd', 'aria-label': sp.sound ? 'Töne ausschalten' : 'Töne einschalten', title: sp.sound ? 'Töne an' : 'Töne aus', onclick: () => { sp.sound = !sp.sound; spSave(); renderSpiele(); if (sp.sound) sfx('point'); } }, uiIcon(sp.sound ? 'volume-2' : 'volume-x')));
  const sect = (name, grp) => [el('p', { class: 'ui-label' }, name), el('div', { class: 'pv-grid' }, SP_GAMES.filter((x) => x.group === grp).map(spCard))];
  return [bal, ...sect('Action', 'action'), ...sect('Knobeln', 'knobel'), el('p', { class: 'ui-label' }, 'Zum Runterkommen'), coolCard(), ...(typeof instaCard === 'function' ? [instaCard()].filter(Boolean) : [])];
}

/* ---------- Spielseite: große Vorschau zum Ausprobieren, Extras, Medaillen, Bestenliste ---------- */
const SP_EXTRAS = {
  fly: [['Schild', 'fängt einen Treffer ab', '🛡️'], ['Magnet', 'zieht Sterne an', '🧲'], ['Wecker', 'macht alles langsamer', '⏰'], ['Genau mittig', '3× hintereinander gibt doppelte Punkte', '🔥']],
  tower: [['Genau getroffen', 'ab 3× wächst das Buch wieder', '🎯'], ['Goldbuch', 'perfekt abgelegt gibt es 5 Extrapunkte', '⭐'], ['Zeitlupe', 'nach 5 perfekten Büchern', '🐌'], ['Flix hilft', 'rettet einmal pro Runde ein Buch', '🦊']],
  brick: [['Stifte-Laser', 'das Lineal schießt von selbst', '✏️'], ['Dynamit', 'reißt alle Nachbarn mit', '🧨'], ['Rettungslinie', 'fängt den Ball einmal auf', '🛟'], ['Totenkopf und Wasser', 'ausweichen, sonst schrumpft das Lineal', '💀']],
  snake: [['Goldapfel', 'kurze Zeit doppelte Punkte', '🌟'], ['Schnell hintereinander', 'gibt bis zu 3-fache Punkte', '⚡']],
};
function spDetailView(id) {
  const x = SP_GAMES.find((q) => q.id === id), broke = spTrophies() < spCost(id), o = pvCanvases[`${id}-gross`], m = SP_MEDALS[id], mine = spMyBest(id), arcade = !!m;
  const back = el('div', { class: 'geo-head' }, el('button', { class: 'btn small-btn', onclick: () => { sp.setup = null; renderSpiele(); window.scrollTo(0, 0); } }, uiIcon('chevron-left'), ' Alle Spiele'), el('span', { class: 'grow' }), el('span', { class: 'ui-chip', style: '--c:var(--orange)' }, uiIcon('trophy'), String(spTrophies())));
  const go = el('button', { class: 'btn primary pv-go', onclick: () => (broke ? showView('mathe') : spStart(id)) }, broke ? `${spLack(id)}. Zu den Lernspielen` : `Spielen für ${spCost(id)} ${spCost(id) === 1 ? 'Trophäe' : 'Trophäen'}`);
  const lvl = el('div', { class: 'segmented' }, [['leicht', 'Normal'], ['schwer', 'Schwer']].map(([l, t]) => el('button', { class: sp.level === l ? 'active' : '', onclick: () => { sp.level = l; spSave(); renderSpiele(); } }, t)));
  const left = el('div', { class: 'card pv-main', style: `--c:${x.c}` }, el('div', { class: 'pv-big' }, pvCanvas(id, true), el('span', { class: `pv-hint ${o?.touched ? 'weg' : ''}` }, 'Tipp rein und probier es aus')),
    el('h2', {}, x.name), el('p', { class: 'muted' }, x.sub), arcade ? lvl : null, go);
  const right = el('div', { class: 'pv-side' },
    id === 'memo' ? memoSetupView() : id === 'ttt' || id === 'four' ? vsSetupView(id) : null,
    SP_EXTRAS[id] ? el('div', { class: 'ui-group' }, SP_EXTRAS[id].map(([t, s, ic]) => el('div', { class: 'ui-row' }, el('span', { class: 'pv-ic' }, ic), el('span', { class: 'ui-row-t' }, el('b', {}, t), el('small', {}, s))))) : null,
    m ? el('div', { class: 'card' }, el('div', { class: 'ui-head' }, el('h2', {}, 'Medaillen'), mine ? el('span', { class: 'ui-chip' }, `Rekord ${spNum(mine)}`) : null),
      el('div', { class: 'pv-medals' }, SP_MEDAL.map((q, i) => el('div', { class: i <= spBestMedal(id) ? 'on' : '' }, el('i', {}, q.icon), el('b', {}, spNum(m[i])), el('small', {}, i <= spBestMedal(id) ? 'geschafft' : `+${q.pay} Trophäe${q.pay > 1 ? 'n' : ''}`))))) : null,
    spHasBoard(id) && !(id === 'memo' && sp.memo.vs) ? worldBoardCard(spBoard(id), 'P.') : null);
  return [back, el('div', { class: 'pv-detail' }, left, right)];
}
