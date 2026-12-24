/* NextClassmate – Spiele-Ecke: kleine Spiele zum Runterkommen.
   Bezahlt wird mit Trophäen (🏆), die es nur in den Lernspielen gibt. */
'use strict';

const SP_COST = 1; // 🏆 pro Runde (Standard)
// Jedes Spiel kostet unterschiedlich viel: Klassiker günstig, Action-Spiele teurer
const SP_PRICE = { ttt: 1, memo: 1, four: 1, snake: 2, tower: 2, fly: 3, brick: 3 };
const spCost = (id) => SP_PRICE[id] || SP_COST;
const spLack = (id) => `Dir ${spCost(id) - spTrophies() === 1 ? 'fehlt 1 🏆' : `fehlen ${spCost(id) - spTrophies()} 🏆`}`;

// Trophäen verdienen (aus Lernspielen aufgerufen). Gibt die Anzahl zurück.
function earnTrophy(n, reason) {
  n = Math.max(0, Math.floor(n || 0));
  if (!n || typeof state === 'undefined' || !state.rewards) return 0;
  state.rewards.trophies = (Number(state.rewards.trophies) || 0) + n;
  state.rewards.trophiesTotal = (Number(state.rewards.trophiesTotal) || 0) + n;
  save();
  if (reason !== 'Startbonus') setTimeout(() => toast?.(`+${n} 🏆 ${reason ? `(${reason}) ` : ''}für die Spiele-Ecke`), 1400);
  spBadge();
  return n;
}
const spTrophies = () => Number(state?.rewards?.trophies) || 0;
function spBadge() { const b = document.getElementById('sp-troph-menu'); if (b) b.textContent = `${spTrophies()} Trophäen`; }

const SP_GAMES = [
  { id: 'brick', icon: '🧱', name: 'Kreide-Knaller', sub: 'Zerschlag die Kreidesteine. Jedes 5. Level kommt der Tafelschwamm.', c: '#1f7a55', group: 'action' },
  { id: 'fly', icon: '🦊', name: 'Flix fliegt', sub: 'Im Papierflieger zwischen den Buntstiften durch.', c: '#2f8fdc', group: 'action' },
  { id: 'tower', icon: '📚', name: 'Bücherturm', sub: 'Stapel Bücher vom Schulhof bis ins Weltall.', c: '#d9702b', group: 'action' },
  { id: 'snake', icon: '🐍', name: 'Schlange', sub: 'Sammle Äpfel und stoß nirgends an.', c: '#2f9e55', group: 'action' },
  { id: 'four', icon: '🔴', name: 'Vier in einer Reihe', sub: 'Gegen Flix oder zu zweit auf einem Gerät.', c: '#2f62b8', group: 'knobel' },
  { id: 'ttt', icon: '⭕', name: 'Tic-Tac-Toe', sub: 'Drei in einer Reihe, gegen Flix oder zu zweit.', c: '#6b46b8', group: 'knobel' },
  { id: 'memo', icon: '🃏', name: 'Paare finden', sub: 'Karten umdrehen, merken und Paare sammeln.', c: '#b83a78', group: 'knobel' },
];
// Kleine Töne (ohne Dateien), abschaltbar
let spAudio = null;
// In den Vorschaubildern laufen die Spiele stumm: kein Ton, kein Vibrieren, kein Konfetti
let spMute = false;
const spBuzz = (p) => { if (!spMute) buzz?.(p); };
const spConfetti = (n) => { if (!spMute) confetti?.(n); };
const spLater = (kind, ms) => { if (!spMute) setTimeout(() => sfx(kind), ms); };
function sfx(kind) {
  if (!sp.sound || spMute) return;
  try {
    spAudio = spAudio || new (window.AudioContext || window.webkitAudioContext)();
    const t = spAudio.currentTime, seq = { tap: [[520, 0.05]], pop: [[700, 0.06]], eat: [[660, 0.05], [990, 0.07]], flap: [[440, 0.04]],
      win: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.22]], lose: [[392, 0.14], [311, 0.14], [233, 0.3]], point: [[880, 0.06]], fever: [[659, 0.07], [880, 0.07], [1175, 0.07], [1568, 0.18]], perfect: [[784, 0.06], [1175, 0.12]], nope: [[330, 0.08], [262, 0.12]], combo: [[784, 0.05], [988, 0.05], [1319, 0.1]], coin: [[988, 0.05], [1319, 0.12]], level: [[523, 0.08], [784, 0.08], [1047, 0.08], [1319, 0.08], [1568, 0.25]], medal: [[1047, 0.1], [1319, 0.1], [1568, 0.1], [2093, 0.35]], speed: [[440, 0.05], [660, 0.05], [880, 0.08]], crash: [[160, 0.12], [90, 0.25]] }[kind] || [[500, 0.05]];
    if (kind === 'crash') { // Rauschen für Zusammenstöße
      const len = Math.floor(spAudio.sampleRate * 0.35), buf = spAudio.createBuffer(1, len, spAudio.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = spAudio.createBufferSource(), f = spAudio.createBiquadFilter(), g = spAudio.createGain();
      src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0.35;
      src.connect(f).connect(g).connect(spAudio.destination); src.start(t);
    }
    let at = t;
    for (const [f, d] of seq) {
      const o = spAudio.createOscillator(), g = spAudio.createGain();
      o.type = ['lose', 'nope', 'crash'].includes(kind) ? 'triangle' : ['level', 'medal', 'coin'].includes(kind) ? 'square' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(['level', 'medal', 'coin'].includes(kind) ? 0.07 : 0.18, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g).connect(spAudio.destination); o.start(at); o.stop(at + d + 0.02); at += d * 0.9;
    }
  } catch (e) { /* kein Ton möglich */ }
}
// Flix kommentiert das Spiel
const SP_SAY = { win: ['Wow, gut gespielt! 🎉', 'Du bist echt stark!', 'Okay, okay, du hast gewonnen 😅'], lose: ['Hehe, diesmal ich! 😎', 'Revanche? 🦊', 'Knapp! Nochmal?'], move: ['Hmm …', 'Gute Idee!', 'Jetzt wird’s spannend!', 'Pass auf! 👀', 'Na warte!'] };
const spSay = (k) => { if (sp.game) sp.game.say = fq.pick(SP_SAY[k]); };
const sp = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.spiele')) || {}; } catch (e) { s = {}; } return { best: s.best || {}, wins: s.wins || {}, medals: s.medals || {}, streak: s.streak || {}, level: s.level || 'leicht', sound: s.sound !== false, garden: Array.isArray(s.garden) ? s.garden : [], coolDay: s.coolDay || {}, game: null }; })();
function spSave() { localStorage.setItem('schulplaner.spiele', JSON.stringify({ best: sp.best, wins: sp.wins, medals: sp.medals, streak: sp.streak, level: sp.level, sound: sp.sound, garden: sp.garden, coolDay: sp.coolDay })); }

/* ---------- Effekte für alle Arcade-Spiele: Partikel, Druckwellen, Wackeln, Blitz ---------- */
function spBurst(g, x, y, col, n = 12, pow = 4, o = {}) {
  const P = (g.fx ||= []);
  for (let i = 0; i < n; i++) {
    const a = o.dir != null ? o.dir + (Math.random() - 0.5) * (o.spread ?? 1) : Math.random() * Math.PI * 2, v = pow * (0.4 + Math.random() * 0.8);
    P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), t: 0, life: (o.life || 34) + Math.random() * 14, s: o.size || 3 + Math.random() * 3, c: Array.isArray(col) ? col[i % col.length] : col, gr: o.grav ?? 0.15, star: o.star, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 });
  }
  if (P.length > 450) P.splice(0, P.length - 450);
}
const spRing = (g, x, y, c, max = 80) => (g.rings ||= []).push({ x, y, c, r: 6, max, t: 0 });
const spShake = (g, a) => { g.shakeA = Math.max(g.shakeA || 0, a); };
const spFlash = (g, c = '#fff', a = 0.7) => { g.flashA = a; g.flashC = c; };
function spFxTick(g) {
  if (g.fx) { for (const p of g.fx) { p.x += p.vx; p.y += p.vy; p.vy += p.gr; p.vx *= 0.98; p.rot += p.vr; p.t++; } g.fx = g.fx.filter((p) => p.t < p.life); }
  if (g.rings) { for (const r of g.rings) { r.t++; r.r += (r.max - r.r) * 0.16; } g.rings = g.rings.filter((r) => r.t < 26); }
  if (g.shakeA > 0) g.shakeA = Math.max(0, g.shakeA * 0.88 - 0.05);
  if (g.flashA > 0) g.flashA = Math.max(0, g.flashA - 0.05);
}
function spShakeApply(ctx, g) { if (g.shakeA > 0.3) ctx.translate((Math.random() - 0.5) * g.shakeA, (Math.random() - 0.5) * g.shakeA); }
function spStarPath(ctx, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); }
function spFxDraw(ctx, g, W, H) {
  for (const r of g.rings || []) { ctx.globalAlpha = 1 - r.t / 26; ctx.strokeStyle = r.c; ctx.lineWidth = 5 * (1 - r.t / 26) + 1; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.stroke(); }
  for (const p of g.fx || []) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.c;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    if (p.star) { spStarPath(ctx, p.s * 1.5); ctx.fill(); } else ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (g.flashA > 0) { ctx.globalAlpha = Math.min(1, g.flashA); ctx.fillStyle = g.flashC || '#fff'; ctx.fillRect(-30, -30, W + 60, H + 60); ctx.globalAlpha = 1; }
}
// Zwei Farben mischen (#rrggbb), für Himmel, der sich mit dem Punktestand verändert
function spMix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t)))).join(',')})`;
}
function spSky(stops, v) { const i = Math.min(stops.length - 2, Math.floor(v)), f = Math.min(1, v - i); return [0, 1].map((k) => spMix(stops[i][k], stops[i + 1][k], f)); }

/* ---------- Medaillen: Bronze, Silber, Gold, Diamant. Jede Medaille bringt einmalig Trophäen ---------- */
const SP_MEDALS = { snake: [10, 25, 50, 100], fly: [5, 15, 30, 60], tower: [10, 25, 45, 80], brick: [500, 2000, 5000, 10000] };
const SP_MEDAL = [{ icon: '🥉', name: 'Bronze', pay: 1 }, { icon: '🥈', name: 'Silber', pay: 2 }, { icon: '🥇', name: 'Gold', pay: 3 }, { icon: '💎', name: 'Diamant', pay: 5 }];
const spMedalOf = (id, s) => (SP_MEDALS[id] || []).reduce((m, v, i) => (s >= v ? i : m), -1);
const spBestMedal = (id) => (sp.medals[id] ?? -1);

function spStart(id) {
  if (spTrophies() < spCost(id)) { toast(`${spLack(id)}. Spiel eine Runde in den Lernspielen!`); spBuzz([30, 40, 30]); return; }
  state.rewards.trophies -= spCost(id); save(); spBadge();
  spStop(); sp.setup = null;
  sp.game = { id, over: false, prevBest: sp.best[id] || 0 };
  ({ ttt: tttNew, memo: memoNew, four: fourNew, snake: snakeNew, fly: flyNew, tower: towerNew, brick: brickNew })[id]();
  renderSpiele();
}
function spStop() { if (sp.game?.raf) cancelAnimationFrame(sp.game.raf); if (sp.game?.timer) clearInterval(sp.game.timer); if (sp.game?.cleanup) sp.game.cleanup(); sp.game = null; }
function spEnd(text, win) {
  const g = sp.game; if (!g || g.over || g.demo) return;
  g.over = true; g.result = text;
  if (g.timer) clearInterval(g.timer);
  if (g.raf) cancelAnimationFrame(g.raf);
  if (win) { sp.wins[g.id] = (sp.wins[g.id] || 0) + 1; spSave(); spConfetti(80); spBuzz(12); sfx('win'); } else sfx('lose');
  if (SP_MEDALS[g.id]) { // Medaille? Neue Medaillen bringen einmalig Trophäen zurück
    g.rec = win; g.medal = spMedalOf(g.id, g.score || 0);
    const had = spBestMedal(g.id);
    if (g.medal > had) {
      let pay = 0; for (let i = had + 1; i <= g.medal; i++) pay += SP_MEDAL[i].pay;
      sp.medals[g.id] = g.medal; spSave(); g.medalNew = pay;
      earnTrophy(pay, `${SP_MEDAL[g.medal].name}-Medaille`);
      setTimeout(() => { sfx('medal'); spConfetti(120); }, 700);
    }
  }
  // Siegesserie gegen Flix: jeder 3. Sieg in Folge gibt 1 🏆 zurück
  const vsFlix = (['ttt', 'four'].includes(g.id) && !g.duo) || (g.id === 'memo' && g.vs);
  if (vsFlix) {
    sp.streak[g.id] = win ? (sp.streak[g.id] || 0) + 1 : 0; g.streak = sp.streak[g.id]; spSave();
    if (win && g.streak % 3 === 0) { g.streakPay = earnTrophy(1, `${g.streak} Siege in Folge`); setTimeout(() => sfx('medal'), 600); }
  }
  if ((['fly', 'tower', 'snake', 'brick'].includes(g.id) || (g.id === 'memo' && !g.vs)) && typeof worldBoard === 'function') worldBoard(g.id === 'memo' ? `arcade-memo-${g.cards.length}` : `arcade-${g.id}`, g.score || 0, g, () => { if (sp.game === g) renderSpiele(); });
  renderSpiele();
}

function renderSpiele() {
  const box = document.getElementById('spiele-main');
  if (!box) return;
  const g = sp.game;
  spFixed(box, g);
  // Übersicht, Spielseite mit Vorschau (vorschau.js) und Cooldown (cooldown.js)
  if (!g) { box.replaceChildren(...(sp.cool ? coolView() : sp.setup ? spDetailView(sp.setup) : spHubView())); pvStart(); return; }
  const info = SP_GAMES.find((x) => x.id === g.id);
  const canFs = !!document.documentElement.requestFullscreen;
  const top = el('div', { class: 'geo-head' }, el('button', { class: 'btn small-btn', 'aria-label': 'Spiel verlassen', title: 'Zurück', onclick: () => { const id = g.id; spStop(); sp.setup = id; renderSpiele(); } }, uiIcon('chevron-left')),
    canFs ? el('button', { class: 'btn small-btn sp-fs-btn', 'aria-label': 'Ganzer Bildschirm', title: 'Ganzer Bildschirm', onclick: () => spFullscreen() }, document.fullscreenElement ? '🗗' : '⛶') : null, el('b', { class: 'grow' }, info.name), el('span', { class: 'geo-stats' }, `${spTrophies()} 🏆`));
  const body = ({ ttt: tttView, memo: memoView, four: fourView, snake: snakeView, fly: flyView, tower: towerView, brick: brickView })[g.id]();
  if (g.say && ['ttt', 'four'].includes(g.id)) body.prepend(el('div', { class: 'sp-say' }, el('span', {}, '🦊'), el('b', {}, g.say)));
  const end = g.over ? el('div', { class: 'card sp-over' }, SP_MEDALS[g.id] ? spResultView(g, info) : null, g.streak >= 2 ? el('div', { class: 'sp-streak' }, `🔥 ${g.streak} Siege in Folge gegen Flix!${g.streakPay ? ' +1 🏆' : ` Noch ${3 - (g.streak % 3)} bis +1 🏆`}`) : null, el('b', {}, g.result),
    el('div', { class: 'sp-over-btns' }, el('button', { class: 'btn', onclick: () => { spStop(); renderSpiele(); } }, 'Fertig'),
      el('button', { class: 'btn primary', disabled: spTrophies() < spCost(g.id), onclick: () => spStart(g.id) }, spTrophies() < spCost(g.id) ? spLack(g.id) : `Nochmal (${spCost(g.id)} 🏆)`))) : null;
  const board = g.over && (['fly', 'tower', 'snake', 'brick'].includes(g.id) || (g.id === 'memo' && !g.vs)) && typeof worldBoardCard === 'function' ? worldBoardCard(g, 'P.') : null;
  // Arcade-Spiele: Ergebnis liegt über dem eingefrorenen Spielfeld, im selben festen Bildschirm
  const arcade = SP_FIXED_ARCADE.includes(g.id);
  const tail = end ? (arcade ? [el('div', { class: 'sp-fs-end' }, end, ...(board ? [board] : []))] : [end, ...(board ? [board] : [])]) : [];
  box.replaceChildren(top, body, ...tail);
  if (end && !g.counted) { g.counted = true; spCountUp(box.querySelector('.sp-score')); if (!arcade) end.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' }); }
}
/* ---------- Fester Spiel-Bildschirm: während des Spiels scrollt, zoomt und wackelt nichts ---------- */
const SP_FIXED_ARCADE = ['snake', 'fly', 'tower', 'brick'];
function spFixed(box, g) {
  const on = !!g && currentView === 'spiele';
  box.classList.toggle('sp-fs', on);
  box.classList.toggle('sp-fs-arcade', on && SP_FIXED_ARCADE.includes(g.id));
  document.documentElement.classList.toggle('sp-lock', on);
  if (on) { window.scrollTo(0, 0); try { screen.orientation?.lock?.('portrait').catch(() => {}); } catch (e) { /* geht nicht überall */ } }
  else { try { screen.orientation?.unlock?.(); } catch (e) { /* egal */ } if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); }
  if (!box.spFixInit) { // Wischen bewegt nur das Spiel, nie die Seite (Ergebnis-Fenster darf scrollen)
    box.spFixInit = true;
    box.addEventListener('touchmove', (e) => { if (box.classList.contains('sp-fs-arcade') && !e.target.closest('.sp-fs-end')) e.preventDefault(); }, { passive: false });
    for (const ev of ['gesturestart', 'gesturechange']) box.addEventListener(ev, (e) => { if (box.classList.contains('sp-fs')) e.preventDefault(); });
    box.addEventListener('dblclick', (e) => { if (box.classList.contains('sp-fs')) e.preventDefault(); });
  }
}
// Echter Vollbild-Modus (wo der Browser es kann, z. B. Android): Adressleiste weg, Hochformat festhalten
async function spFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); try { await screen.orientation?.lock?.('portrait'); } catch (e) { /* egal */ } }
  } catch (e) { /* nicht erlaubt */ }
  setTimeout(() => { if (sp.game) renderSpiele(); }, 120);
}
// Ergebnis mit Medaille, hochzählender Punktzahl und Fortschritt zur nächsten Medaille
function spResultView(g, info) {
  const t = SP_MEDALS[g.id], m = g.medal ?? -1, nx = m + 1, s = g.score || 0;
  return el('div', { class: `sp-res ${g.rec ? 'rec' : ''}` },
    el('div', { class: `sp-medal m${m}` }, m >= 0 ? SP_MEDAL[m].icon : info.icon),
    el('div', { class: 'sp-score', 'data-to': s }, g.counted ? String(s) : '0'),
    g.rec ? el('div', { class: 'sp-rec' }, '🎉 NEUER REKORD!') : el('div', { class: 'muted small' }, `Rekord: ${sp.best[g.id] || 0}`),
    g.medalNew ? el('div', { class: 'sp-medal-new' }, `${SP_MEDAL[m].icon} ${SP_MEDAL[m].name}-Medaille freigeschaltet: +${g.medalNew} 🏆`) : null,
    nx < t.length ? el('div', { class: 'sp-next' }, el('span', {}, `Nächstes Ziel: ${SP_MEDAL[nx].icon} ${SP_MEDAL[nx].name} ab ${t[nx]}${spBestMedal(g.id) < nx ? ` · +${SP_MEDAL[nx].pay} 🏆` : ''}`),
      el('div', { class: 'sp-bar' }, el('i', { style: `width:${Math.min(100, Math.round(s / t[nx] * 100))}%` })))
      : el('div', { class: 'sp-next' }, '💎 Diamant! Mehr geht nicht.'));
}
function spCountUp(e) {
  if (!e) return;
  const to = Number(e.dataset.to) || 0, t0 = performance.now(), dur = Math.min(1200, 400 + to * 8);
  const step = (now) => { const k = Math.min(1, (now - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3))); e.textContent = String(v); if (k < 1 && e.isConnected) requestAnimationFrame(step); else { e.textContent = String(to); e.classList.add('done'); } };
  requestAnimationFrame(step);
}

/* ---------- Tic-Tac-Toe (gegen Flix) ---------- */
const TTT_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const tttWin = (b) => { for (const [a, c, d] of TTT_LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]; return b.every(Boolean) ? 'draw' : null; };
const tttLine = (b) => TTT_LINES.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d]) || [];
function tttNew() {
  const g = sp.game; g.b = Array(9).fill(''); g.mode = sp.tttMode; g.duo = g.mode === 'duo';
  g.first = Math.random() < 0.5 ? 'X' : 'O'; g.turn = g.duo ? g.first : 'X';
  if (!g.duo && g.first === 'O') tttAi();
}
// Auswahl vor dem Spiel: leichter Bot, schwerer Bot oder zu zweit auf einem Gerät
sp.tttMode = (() => { const v = localStorage.getItem('schulplaner.ttt'); return ['easy', 'hard', 'duo'].includes(v) ? v : 'easy'; })();
function tttSetupView() { return vsSetupView('ttt'); }
// Auswahl für Tic-Tac-Toe und Vier in einer Reihe: leichter Bot, guter Bot oder zu zweit
function vsSetupView(game) {
  const key = game === 'ttt' ? 'tttMode' : 'fourMode';
  const opt = (id, icon, name, sub) => el('button', { class: `memo-opt ${sp[key] === id ? 'on' : ''}`, onclick: () => { sp[key] = id; localStorage.setItem(`schulplaner.${game}`, id); renderSpiele(); } }, el('b', {}, name), el('span', {}, sub));
  return el('div', { class: 'card memo-setup' }, el('h3', { class: 'mini' }, 'Gegen wen spielst du?'),
    el('div', { class: 'memo-opts' }, opt('easy', '🙂', 'Flix leicht', 'Flix macht auch mal Fehler'), opt('hard', '😈', game === 'ttt' ? 'Flix schwer' : 'Flix gut', game === 'ttt' ? 'Flix spielt perfekt' : 'Flix denkt mit und stellt Fallen'), opt('duo', '👥', 'Zu zweit', 'Auf diesem Gerät')));
}
sp.fourMode = (() => { const v = localStorage.getItem('schulplaner.four'); return ['easy', 'hard', 'duo'].includes(v) ? v : 'easy'; })();
function tttBest(b, me) {
  const w = tttWin(b); if (w) return { s: w === 'O' ? 10 : w === 'X' ? -10 : 0 };
  let best = { s: me === 'O' ? -99 : 99, i: -1 };
  b.forEach((v, i) => { if (v) return; b[i] = me; const r = tttBest(b, me === 'O' ? 'X' : 'O'); b[i] = '';
    if ((me === 'O' && r.s > best.s) || (me === 'X' && r.s < best.s)) best = { s: r.s, i }; });
  return best;
}
function tttAi() {
  const g = sp.game, free = g.b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  if (!free.length) return;
  const i = (g.mode ? g.mode === 'hard' : sp.level === 'schwer') || Math.random() < 0.45 ? tttBest(g.b, 'O').i : free[Math.floor(Math.random() * free.length)];
  g.b[i] = 'O'; g.turn = 'X'; g.lastO = i; sfx('pop');
  if (Math.random() < 0.35) spSay('move');
}
function tttCheck() {
  const g = sp.game, w = tttWin(g.b); if (!w) return false;
  g.line = tttLine(g.b);
  if (g.duo) {
    g.say = null; if (w !== 'draw') { spConfetti(60); }
    spEnd(w === 'X' ? '🎉 Spieler ✕ hat gewonnen!' : w === 'O' ? '🎉 Spieler ◯ hat gewonnen!' : '🤝 Unentschieden.', false);
    return true;
  }
  if (w !== 'draw') spSay(w === 'X' ? 'win' : 'lose'); else g.say = 'Unentschieden! Wir sind gleich gut 🤝';
  spEnd(w === 'X' ? '🎉 Du hast gewonnen!' : w === 'O' ? '🦊 Flix hat gewonnen.' : '🤝 Unentschieden.', w === 'X'); return true;
}
// Zeichen als Strich gezeichnet, damit sie wie mit dem Stift gemalt erscheinen
function tttSign(v) {
  const s = el('span', { class: 'ttt-s' }); if (v) s.innerHTML = `<svg viewBox="0 0 60 60" aria-hidden="true">${v === 'X' ? '<path pathLength="1" d="M14 14 Q28 29 46 46"/><path pathLength="1" d="M46 14 Q31 30 14 46"/>' : '<path pathLength="1" d="M31 11 C12 10 8 30 14 41 C22 53 44 51 49 35 C53 20 42 11 29 11"/>'}</svg>`; return s;
}
function tttView() {
  const g = sp.game;
  const hint = g.duo ? el('div', { class: 'memo-score' }, el('span', { class: `memo-pl ${!g.over && g.turn === 'X' ? 'on' : ''}` }, '✕ Spieler 1'), el('span', { class: 'muted small' }, g.over ? '' : 'ist dran'), el('span', { class: `memo-pl ${!g.over && g.turn === 'O' ? 'on' : ''}` }, '◯ Spieler 2'))
    : el('p', { class: 'muted small sp-hint' }, g.over ? '' : `Du bist ✕, Flix ist ◯ (${g.mode === 'hard' ? 'schwer' : 'leicht'}).`);
  return el('div', { class: 'card sp-play' }, hint,
    el('div', { class: 'ttt' }, g.b.map((v, i) => el('button', { class: `ttt-c ${v ? `on ${v}` : ''} ${(g.line || []).includes(i) ? 'win' : ''} ${g.lastO === i || g.lastX === i ? 'pop' : ''}`, 'aria-label': `Feld ${i + 1}`, disabled: !!v || g.over, onclick: () => {
      if (g.over || g.b[i]) return;
      if (g.duo) { const me = g.turn; g.b[i] = me; g.lastX = me === 'X' ? i : null; g.lastO = me === 'O' ? i : null; spBuzz(5); sfx('tap'); if (!tttCheck()) { g.turn = me === 'X' ? 'O' : 'X'; renderSpiele(); } return; }
      if (g.turn !== 'X') return;
      g.b[i] = 'X'; g.lastX = i; g.lastO = null; spBuzz(5); sfx('tap');
      if (!tttCheck()) { g.turn = 'O'; renderSpiele(); setTimeout(() => { if (sp.game !== g) return; tttAi(); if (!tttCheck()) renderSpiele(); }, 350); }
    } }, tttSign(v)))));
}

/* ---------- Paare finden ---------- */
// Themen: Bilder-Paare oder Wissens-Paare (z. B. Land und Hauptstadt). Allein oder gegen Flix.
const MEMO_THEMES = [
  { id: 'tiere', icon: '🦊', name: 'Tiere', pics: ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐝', '🐢', '🐧', '🦋', '🐬', '🦒'] },
  { id: 'essen', icon: '🍕', name: 'Essen', pics: ['🍕', '🍩', '🍉', '🍔', '🌮', '🍓', '🧁', '🥨', '🍦', '🥐', '🍇', '🌽'] },
  { id: 'hobby', icon: '⚽', name: 'Hobbys', pics: ['⚽', '🎸', '🚀', '🎨', '🎲', '🏀', '🎧', '🪁', '🏓', '🎳', '🛹', '🎯'] },
  { id: 'haupt', icon: '🏛️', name: 'Hauptstädte', pairs: [['Frankreich', 'Paris'], ['Italien', 'Rom'], ['Spanien', 'Madrid'], ['Polen', 'Warschau'], ['Österreich', 'Wien'], ['Schweiz', 'Bern'], ['Niederlande', 'Amsterdam'], ['Schweden', 'Stockholm'], ['Norwegen', 'Oslo'], ['Griechenland', 'Athen'], ['Portugal', 'Lissabon'], ['Tschechien', 'Prag'], ['Ungarn', 'Budapest'], ['Dänemark', 'Kopenhagen']] },
  { id: 'eng', icon: '🇬🇧', name: 'Englisch', pairs: [['Hund', 'dog'], ['Katze', 'cat'], ['Haus', 'house'], ['Baum', 'tree'], ['Buch', 'book'], ['Schule', 'school'], ['Freund', 'friend'], ['Wasser', 'water'], ['Apfel', 'apple'], ['Fenster', 'window'], ['Stuhl', 'chair'], ['Vogel', 'bird'], ['Mond', 'moon'], ['Fluss', 'river']] },
  { id: 'mal', icon: '✖️', name: 'Einmaleins', mk: () => { const seen = new Set(), out = []; while (out.length < 14) { const x = 2 + Math.floor(Math.random() * 8), y = 3 + Math.floor(Math.random() * 7); if (seen.has(x * y)) continue; seen.add(x * y); out.push([`${x} · ${y}`, String(x * y)]); } return out; } },
];
const MEMO_SIZES = [{ n: 12, name: 'Klein', sub: '6 Paare' }, { n: 16, name: 'Mittel', sub: '8 Paare' }, { n: 24, name: 'Groß', sub: '12 Paare' }];
sp.memo = (() => { try { return { theme: 'tiere', size: 16, vs: false, ...(JSON.parse(localStorage.getItem('schulplaner.memo')) || {}) }; } catch (e) { return { theme: 'tiere', size: 16, vs: false }; } })();
const memoSaveCfg = () => localStorage.setItem('schulplaner.memo', JSON.stringify(sp.memo));

function memoSetupView() {
  const m = sp.memo;
  const chip = (on, label, fn, sub) => el('button', { class: `memo-opt ${on ? 'on' : ''}`, onclick: () => { fn(); memoSaveCfg(); renderSpiele(); } }, el('b', {}, label), sub ? el('span', {}, sub) : null);
  return el('div', { class: 'card memo-setup' },
    el('h3', { class: 'mini' }, 'Thema'),
    el('div', { class: 'memo-opts' }, MEMO_THEMES.map((t) => chip(m.theme === t.id, `${t.icon} ${t.name}`, () => { m.theme = t.id; }, t.pics ? 'Bilder' : 'Wissen'))),
    el('h3', { class: 'mini' }, 'Größe'),
    el('div', { class: 'memo-opts' }, MEMO_SIZES.map((z) => chip(m.size === z.n, z.name, () => { m.size = z.n; }, z.sub))),
    el('h3', { class: 'mini' }, 'Mitspieler'),
    el('div', { class: 'memo-opts' }, chip(!m.vs, '🙋 Allein', () => { m.vs = false; }, 'Wenig Züge, schnell sein'), chip(m.vs, '🦊 Gegen Flix', () => { m.vs = true; }, sp.level === 'schwer' ? 'Flix merkt sich fast alles' : 'Flix vergisst manchmal')));
}
function memoNew() {
  const g = sp.game, m = sp.memo, th = MEMO_THEMES.find((t) => t.id === m.theme) || MEMO_THEMES[0], np = m.size / 2;
  let cards;
  if (th.pics) cards = fq.mix(th.pics).slice(0, np).flatMap((e, k) => [{ k, t: e, pic: true }, { k, t: e, pic: true }]);
  else cards = fq.mix(th.mk ? th.mk() : th.pairs).slice(0, np).flatMap(([x, y], k) => [{ k, t: x }, { k, t: y, sec: true }]);
  Object.assign(g, { cards: fq.mix(cards).map((c) => ({ ...c, open: false, done: false })), pick: [], moves: 0, lock: false, combo: 0, bonus: 0, t0: 0, vs: m.vs, turn: 'me', mine: 0, flix: 0, mem: new Map(), theme: th, cols: m.size === 24 ? 6 : 4 });
}
const memoRemember = (g, i) => { if (g.vs && Math.random() < (sp.level === 'schwer' ? 0.9 : 0.45)) g.mem.set(i, g.cards[i].k); };
function memoFlip(i, who) {
  const g = sp.game, c = g.cards[i];
  if (!g.t0) { g.t0 = Date.now(); g.timer = setInterval(() => { const e = document.getElementById('memo-time'); if (e && sp.game === g) e.textContent = memoTime(g); }, 1000); }
  c.open = true; g.pick.push(i); memoRemember(g, i); sfx('tap'); spBuzz(4);
  if (g.pick.length < 2) { renderSpiele(); return; }
  g.moves++;
  const [a, b] = g.pick.map((k) => g.cards[k]);
  if (a.k === b.k) {
    a.done = b.done = true; g.pick.forEach((k) => g.mem.delete(k)); g.pick = [];
    g.cards.forEach((x) => { x.justDone = false; }); a.justDone = b.justDone = true; a.by = b.by = who;
    if (who === 'me') { g.mine++; g.combo++; if (g.combo >= 2) { g.bonus += 5 * (g.combo - 1); g.pop = `Combo ×${g.combo}! 🔥`; } else g.pop = null; } else { g.flix++; g.pop = null; }
    sfx(g.combo >= 2 && who === 'me' ? 'perfect' : 'eat');
    if (g.cards.every((x) => x.done)) { memoFinish(); return; }
    renderSpiele();
    if (who === 'flix') setTimeout(() => memoFlixTurn(g), 700);
  } else {
    g.combo = 0; g.pop = null; g.lock = true; a.miss = b.miss = true;
    renderSpiele();
    setTimeout(() => {
      if (sp.game !== g) return;
      a.open = b.open = a.miss = b.miss = false; g.pick = []; g.lock = false;
      if (g.vs) { g.turn = who === 'me' ? 'flix' : 'me'; if (g.turn === 'flix') { renderSpiele(); setTimeout(() => memoFlixTurn(g), 600); return; } }
      renderSpiele();
    }, who === 'flix' ? 1000 : 850);
  }
}
// Flix ist dran: nimmt ein Paar, das er sich gemerkt hat, sonst rät er
function memoFlixTurn(g) {
  if (sp.game !== g || g.over) return;
  g.turn = 'flix'; g.lock = true;
  const open = g.cards.map((c, i) => (c.done ? -1 : i)).filter((i) => i >= 0);
  const known = [...g.mem.entries()].filter(([i]) => !g.cards[i].done);
  let a = -1, b = -1;
  for (const [i, k] of known) { const j = known.find(([x, y]) => y === k && x !== i); if (j) { a = i; b = j[0]; break; } }
  if (a < 0) {
    const unknown = open.filter((i) => !g.mem.has(i));
    a = (unknown.length ? unknown : open)[Math.floor(Math.random() * (unknown.length || open.length))];
  }
  g.lock = false; memoFlip(a, 'flix'); g.lock = true;
  setTimeout(() => {
    if (sp.game !== g || g.over) return;
    if (b < 0) { const k = g.cards[a].k, j = [...g.mem.entries()].find(([x, y]) => y === k && x !== a && !g.cards[x].done); b = j ? j[0] : fq.pick(open.filter((i) => i !== a)); }
    g.lock = false; memoFlip(b, 'flix');
  }, 750);
}
const memoTime = (g) => { const s = g.t0 ? Math.floor((Date.now() - g.t0) / 1000) : 0; return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function memoFinish() {
  const g = sp.game, np = g.cards.length / 2, sec = Math.floor((Date.now() - g.t0) / 1000);
  if (g.vs) {
    g.score = g.mine * 10;
    if (g.mine > g.flix) { spSay('win'); spEnd(`🎉 Gewonnen! Du ${g.mine} : ${g.flix} Flix`, true); }
    else if (g.mine < g.flix) { spSay('lose'); spEnd(`🦊 Flix gewinnt ${g.flix} : ${g.mine}`, false); }
    else spEnd(`🤝 Unentschieden ${g.mine} : ${g.flix}`, false);
    return;
  }
  const stars = g.moves <= np * 1.4 ? 3 : g.moves <= np * 2 ? 2 : 1;
  g.score = Math.max(10, Math.min(1000, Math.round(np * 25 + g.bonus - (g.moves - np) * 5 - sec / 3)));
  const rec = g.score > (sp.best.memo2 || 0); if (rec) { sp.best.memo2 = g.score; spSave(); }
  spEnd(`${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}  ${g.moves} Züge in ${memoTime(g)} · ${g.score} Punkte${rec ? ' · Neuer Rekord!' : ''}`, true);
}
function memoView() {
  const g = sp.game, np = g.cards.length / 2;
  const stats = g.vs
    ? el('div', { class: 'memo-score' }, el('span', { class: `memo-pl ${g.turn === 'me' && !g.over ? 'on' : ''}` }, `🙋 Du: ${g.mine}`), el('span', { class: 'muted small' }, g.over ? '' : g.turn === 'me' ? 'Du bist dran' : 'Flix ist dran …'), el('span', { class: `memo-pl ${g.turn === 'flix' && !g.over ? 'on' : ''}` }, `🦊 Flix: ${g.flix}`))
    : el('div', { class: 'memo-score' }, el('span', {}, `🃏 ${g.moves} Züge`), el('span', { id: 'memo-time' }, `⏱ ${memoTime(g)}`), el('span', {}, `✅ ${g.cards.filter((c) => c.done).length / 2}/${np}`));
  const grid = el('div', { class: `memo memo-${g.cols}` }, g.cards.map((c, i) => el('button', {
    class: `memo-c ${c.open || c.done ? 'open' : ''} ${c.done ? 'done' : ''} ${c.justDone ? 'match' : ''} ${c.miss ? 'miss' : ''} ${c.by === 'flix' ? 'by-flix' : ''}`,
    'aria-label': c.open || c.done ? c.t : 'Verdeckte Karte',
    onclick: () => { if (g.lock || g.over || c.open || c.done || (g.vs && g.turn !== 'me')) return; memoFlip(i, 'me'); },
  }, el('span', { class: 'memo-in' }, el('span', { class: 'memo-back' }, el('i', {}, '🦊')), el('span', { class: `memo-front ${c.pic ? '' : 'txt'} ${c.sec ? 'sec' : ''}` }, c.t)))));
  return el('div', { class: 'card sp-play' }, stats, g.pop ? el('div', { class: 'memo-pop' }, g.pop) : null, grid,
    el('p', { class: 'muted small sp-hint' }, g.theme.pics ? '' : 'Finde die Paare, die zusammengehören.'));
}

/* ---------- Vier in einer Reihe ---------- */
const F_W = 7, F_H = 6;
function fourNew() { const g = sp.game; g.b = Array.from({ length: F_H }, () => Array(F_W).fill(0)); g.turn = 1; g.last = null; g.mode = sp.fourMode; g.duo = g.mode === 'duo'; }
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
function fourScore(b) { // einfache Bewertung für Flix (2) gegen dich (1)
  let s = 0;
  for (let r = 0; r < F_H; r++) for (let c = 0; c < F_W; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const cells = [0, 1, 2, 3].map((k) => b[r + dr * k]?.[c + dc * k]); if (cells.some((x) => x === undefined)) continue;
    const a = cells.filter((x) => x === 2).length, h = cells.filter((x) => x === 1).length;
    if (a && !h) s += a === 3 ? 6 : a === 2 ? 2 : 0; if (h && !a) s -= h === 3 ? 8 : h === 2 ? 2 : 0;
  }
  for (let r = 0; r < F_H; r++) if (b[r][3] === 2) s += 2;
  return s;
}
function fourAi() {
  const g = sp.game, cols = [...Array(F_W).keys()].filter((c) => !g.b[0][c]);
  const tryMove = (c, p) => { const b = g.b.map((x) => [...x]); fourDrop(b, c, p); return b; };
  let col = cols.find((c) => fourWin(tryMove(c, 2), 2));                       // selbst gewinnen
  if (col === undefined) col = cols.find((c) => fourWin(tryMove(c, 1), 1));    // dich blocken
  if (col === undefined) {
    if ((g.mode ? g.mode === 'easy' : sp.level === 'leicht') && Math.random() < 0.5) col = cols[Math.floor(Math.random() * cols.length)];
    else if (g.mode === 'hard') col = fourSearch(g.b);
    else {
      let best = -1e9;
      for (const c of fq.mix(cols)) {
        const b = tryMove(c, 2);
        const opp = [...Array(F_W).keys()].filter((x) => !b[0][x]);
        if (opp.some((x) => { const b2 = b.map((y) => [...y]); fourDrop(b2, x, 1); return fourWin(b2, 1); })) { if (best === -1e9) col = c; continue; } // kein Geschenk machen
        const v = fourScore(b) - Math.abs(3 - c);
        if (v > best) { best = v; col = c; }
      }
    }
  }
  if (col === undefined) col = cols[0];
  const r = fourDrop(g.b, col, 2); g.last = [r, col]; g.turn = 1; sfx('pop');
  if (Math.random() < 0.3) spSay('move');
}
// Guter Flix: denkt 5 Züge voraus (Minimax mit Alpha-Beta), Mitte zuerst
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
function fourCheck() {
  const b = sp.game.b;
  if (sp.game.duo) {
    for (const p of [1, 2]) if (fourWin(b, p)) { sp.game.wins4 = fourCells(b, p); spConfetti(60); spEnd(p === 1 ? '🎉 🔴 Spieler 1 hat gewonnen!' : '🎉 🟡 Spieler 2 hat gewonnen!', false); return true; }
    if (b[0].every(Boolean)) { spEnd('🤝 Unentschieden, das Feld ist voll.', false); return true; }
    return false;
  }
  if (fourWin(b, 1)) { sp.game.wins4 = fourCells(b, 1); spSay('win'); spEnd('🎉 Vier in einer Reihe! Du hast gewonnen!', true); return true; }
  if (fourWin(b, 2)) { sp.game.wins4 = fourCells(b, 2); spSay('lose'); spEnd('🦊 Flix hat vier in einer Reihe.', false); return true; }
  if (b[0].every(Boolean)) { spEnd('🤝 Unentschieden, das Feld ist voll.', false); return true; }
  return false;
}
function fourView() {
  const g = sp.game;
  const play = (c) => {
    if (g.over || g.b[0][c]) return;
    if (g.duo) { const r = fourDrop(g.b, c, g.turn); g.last = [r, c]; spBuzz(6); sfx('tap'); if (!fourCheck()) { g.turn = g.turn === 1 ? 2 : 1; renderSpiele(); } return; }
    if (g.turn !== 1) return;
    const r = fourDrop(g.b, c, 1); g.last = [r, c]; spBuzz(6); sfx('tap');
    if (!fourCheck()) { g.turn = 2; renderSpiele(); setTimeout(() => { if (sp.game !== g) return; fourAi(); if (!fourCheck()) renderSpiele(); }, 450); }
  };
  const hint = g.duo ? el('div', { class: 'memo-score' }, el('span', { class: `memo-pl ${!g.over && g.turn === 1 ? 'on' : ''}` }, '🔴 Spieler 1'), el('span', { class: 'muted small' }, g.over ? '' : 'ist dran'), el('span', { class: `memo-pl ${!g.over && g.turn === 2 ? 'on' : ''}` }, '🟡 Spieler 2'))
    : el('p', { class: 'muted small sp-hint' }, g.over ? '' : g.turn === 1 ? `Du bist 🔴, Flix ist 🟡 (${g.mode === 'hard' ? 'gut' : 'leicht'}). Tipp auf eine Spalte.` : 'Flix überlegt …');
  return el('div', { class: 'card sp-play' }, hint,
    el('div', { class: 'four', style: `--w:${F_W}` }, [...Array(F_W).keys()].map((c) => el('button', { class: 'four-col', 'aria-label': `Spalte ${c + 1}`, disabled: g.over || (!g.duo && g.turn !== 1) || !!g.b[0][c], onclick: () => play(c) },
      g.b.map((row, r) => el('span', { class: `four-c ${row[c] === 1 ? 'p1' : row[c] === 2 ? 'p2' : ''} ${g.last && g.last[0] === r && g.last[1] === c ? 'last drop' : ''} ${(g.wins4 || []).some(([y, x]) => y === r && x === c) ? 'win' : ''}`, style: `--r:${r + 1}` }))))));
}

/* ---------- Schlange ---------- */
const SN = 16;
function snakeNew() {
  const g = sp.game;
  Object.assign(g, { snake: [[8, 8], [7, 8], [6, 8]], prev: [[8, 8], [7, 8], [6, 8]], stepAt: 0, dir: [1, 0], next: [1, 0], apple: null, score: 0, apples: 0, steps: 0, lastEat: 0, combo: 0, fever: 0, gold: null, pops: [], started: false, speed: sp.level === 'schwer' ? 95 : 150 });
  snakeApple();
  const key = (e) => {
    const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[e.key];
    if (!m || currentView !== 'spiele' || sp.game !== g) return;
    e.preventDefault(); snakeTurn(m);
  };
  document.addEventListener('keydown', key);
  g.cleanup = () => document.removeEventListener('keydown', key);
}
function snakeApple() { const g = sp.game; let p; do { p = [Math.floor(Math.random() * SN), Math.floor(Math.random() * SN)]; } while (g.snake.some((s) => s[0] === p[0] && s[1] === p[1])); g.apple = p; }
function snakeTurn(d) {
  const g = sp.game; if (!g || g.over) return;
  if (d[0] === -g.dir[0] && d[1] === -g.dir[1]) return;
  g.next = d;
  if (!g.started) { g.started = true; clearInterval(g.timer); g.timer = setInterval(snakeStep, g.speed); document.getElementById('snake-hint')?.remove(); }
  if (!g.rafOn) snakeLoop();
}
// Flüssige Darstellung: zwischen zwei Schritten gleitet die Schlange weiter, Effekte laufen mit 60 Bildern pro Sekunde
function snakeLoop(ts) {
  const g = sp.game; if (!g || g.id !== 'snake' || g.over || currentView !== 'spiele') { if (g) g.rafOn = false; return; }
  g.rafOn = true;
  spAdvance(g, ts, () => { spFxTick(g); if (g.banner) g.banner.t++; for (const p of g.pops) p.t++; return false; });
  snakeDraw();
  g.raf = requestAnimationFrame(snakeLoop);
}
function snakeStep() {
  const g = sp.game; if (!g || g.id !== 'snake' || g.over) return;
  if (currentView !== 'spiele') { clearInterval(g.timer); g.started = false; return; } // pausiert, wenn du weggehst
  g.dir = g.next;
  const h = [g.snake[0][0] + g.dir[0], g.snake[0][1] + g.dir[1]];
  if (h[0] < 0 || h[1] < 0 || h[0] >= SN || h[1] >= SN || g.snake.some((s) => s[0] === h[0] && s[1] === h[1])) {
    if (g.dying) return;
    const rec = g.score > (sp.best.snake || 0); if (rec) { sp.best.snake = g.score; spSave(); }
    clearInterval(g.timer); g.timer = null; g.dying = true; g.prev = g.snake.map((q) => [...q]);
    const n = 480 / SN; g.snake.forEach((q, i) => setTimeout(() => { if (sp.game === g) spBurst(g, (q[0] + 0.5) * n, (q[1] + 0.5) * n, [`hsl(${142 - Math.min(i, 30)} 70% 45%)`, '#bbf7d0', '#facc15'], 5, 3); }, i * 25));
    spShake(g, 16); spFlash(g, '#ef4444', 0.45); sfx('crash');
    spBuzz([30, 40, 30]); setTimeout(() => { if (sp.game === g) spEnd(`${rec && g.score ? '🎉 Neuer Rekord: ' : '🐍 '}${g.score} Punkte (${g.apples} Äpfel${g.goldN ? `, ${g.goldN}× Goldapfel` : ''})`, rec && g.score > 0); }, 650 + Math.min(g.snake.length, 30) * 25); return;
  }
  g.prev = g.snake.map((q) => [...q]); g.stepAt = performance.now();
  g.snake.unshift(h); g.steps++;
  if (g.fever > 0) g.fever--;
  if (g.gold && --g.gold.life <= 0) g.gold = null;
  const mult = () => (g.combo >= 5 ? 3 : g.combo >= 3 ? 2 : 1) * (g.fever > 0 ? 2 : 1);
  if (g.gold && h[0] === g.gold.x && h[1] === g.gold.y) { // Goldapfel: Bonuszeit mit doppelten Punkten
    g.fever = 60; g.goldN = (g.goldN || 0) + 1; const pts = 3 * mult(); g.score += pts; sfx('fever'); spBuzz([10, 30, 10]);
    g.pops.push({ x: h[0], y: h[1], t: 0, txt: `+${pts} 🌟 2×!` }); g.gold = null;
    const n = 480 / SN; spBurst(g, (h[0] + 0.5) * n, (h[1] + 0.5) * n, ['#fde047', '#facc15', '#fff'], 26, 6, { star: true, grav: 0.05 }); spRing(g, (h[0] + 0.5) * n, (h[1] + 0.5) * n, '#facc15', 140); spShake(g, 8); spFlash(g, '#fde047', 0.35);
  }
  if (h[0] === g.apple[0] && h[1] === g.apple[1]) {
    g.combo = g.steps - g.lastEat <= 22 ? g.combo + 1 : 1; g.lastEat = g.steps; g.apples++;
    const pts = mult(); g.score += pts; spBuzz(5); sfx(g.combo >= 3 ? 'point' : 'eat');
    { const n = 480 / SN, cx = (h[0] + 0.5) * n, cy = (h[1] + 0.5) * n; spBurst(g, cx, cy, ['#ef4444', '#f87171', '#fde047', '#22c55e'], 14, 4, { grav: 0.08 }); if (g.combo >= 3) { spRing(g, cx, cy, '#fde047', 70); spShake(g, 3); } }
    g.pops.push({ x: h[0], y: h[1], t: 0, txt: `+${pts}${g.combo >= 3 ? ` Combo ${g.combo}` : ''}` }); snakeApple();
    if (!g.gold && Math.random() < 1 / 6) { let p; do { p = [Math.floor(Math.random() * SN), Math.floor(Math.random() * SN)]; } while (g.snake.some((q) => q[0] === p[0] && q[1] === p[1]) || (p[0] === g.apple[0] && p[1] === g.apple[1])); g.gold = { x: p[0], y: p[1], life: 40 }; }
    if (g.apples % 4 === 0 && g.speed > 60) { g.speed -= 10; clearInterval(g.timer); g.timer = setInterval(snakeStep, g.speed); g.banner = { txt: '⚡ Schneller!', t: 0 }; setTimeout(() => sfx('speed'), 120); } // wird schneller
  } else g.snake.pop();
  if (!g.rafOn) snakeDraw();
}
function snakeDraw() {
  const g = sp.game, cv = document.getElementById('snake-cv'); if (!cv || !g || g.id !== 'snake') return;
  const ctx = cv.getContext('2d'), n = cv.width / SN, dark = document.documentElement.dataset.theme === 'dark', now = performance.now();
  const k = g.dying || !g.started ? 1 : Math.min(1, (now - g.stepAt) / g.speed);
  ctx.save(); spShakeApply(ctx, g);
  for (let y = 0; y < SN; y++) for (let x = 0; x < SN; x++) { ctx.fillStyle = (x + y) % 2 ? (dark ? '#1f2a1f' : '#dff5e1') : (dark ? '#243324' : '#e9fbe9'); ctx.fillRect(x * n, y * n, n, n); }
  if (g.fever > 0) { ctx.fillStyle = `hsla(${(now / 8) % 360} 90% 60% / .12)`; ctx.fillRect(0, 0, cv.width, cv.height); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Apfel pulsiert, Goldapfel dreht sich mit Leuchten
  const ps = 1 + Math.sin(now / 160) * 0.08;
  ctx.save(); ctx.translate(g.apple[0] * n + n / 2, g.apple[1] * n + n / 2 + 1); ctx.scale(ps, ps); ctx.font = `${n * 0.85}px sans-serif`; ctx.fillText('🍎', 0, 0); ctx.restore();
  if (g.gold && (g.gold.life > 10 || Math.floor(now / 120) % 2)) {
    ctx.save(); ctx.translate(g.gold.x * n + n / 2, g.gold.y * n + n / 2); ctx.rotate(Math.sin(now / 200) * 0.4);
    ctx.shadowColor = '#facc15'; ctx.shadowBlur = 18 + Math.sin(now / 100) * 6; ctx.font = `${n * 0.95}px sans-serif`; ctx.fillText('🌟', 0, 1); ctx.restore();
  }
  // Schlange: jedes Glied gleitet von seiner alten zur neuen Stelle
  const pos = g.snake.map((q, i) => { const o = g.prev[i] || g.prev[g.prev.length - 1] || q; return [(o[0] + (q[0] - o[0]) * k + 0.5) * n, (o[1] + (q[1] - o[1]) * k + 0.5) * n]; });
  const col = (i) => g.fever > 0 ? `hsl(${(now / 6 + i * 22) % 360} 85% 55%)` : `hsl(${142 - Math.min(i, 30)} 70% ${45 + (i % 2) * 6}%)`;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (g.dying) ctx.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(now / 70));
  for (let i = pos.length - 1; i > 0; i--) { ctx.strokeStyle = col(i); ctx.lineWidth = n * (0.78 - Math.min(i, 20) * 0.008); ctx.beginPath(); ctx.moveTo(...pos[i]); ctx.lineTo(...pos[i - 1]); ctx.stroke(); }
  const hp = pos[0];
  ctx.fillStyle = g.fever > 0 ? col(0) : '#15803d'; ctx.beginPath(); ctx.arc(hp[0], hp[1], n * 0.46, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
  const ex = g.dir[1] !== 0 ? 0.22 : 0, ey = g.dir[0] !== 0 ? 0.22 : 0;
  for (const sg of [-1, 1]) {
    const cx = hp[0] + (ex * sg + g.dir[0] * 0.15) * n, cy = hp[1] + (ey * sg + g.dir[1] * 0.15) * n;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, n * 0.16, 0, 7); ctx.fill();
    if (g.dying) { ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 4, cy - 4); ctx.lineTo(cx + 4, cy + 4); ctx.moveTo(cx + 4, cy - 4); ctx.lineTo(cx - 4, cy + 4); ctx.stroke(); }
    else { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(cx + g.dir[0] * n * 0.05, cy + g.dir[1] * n * 0.05, n * 0.08, 0, 7); ctx.fill(); }
  }
  if (!g.dying && Math.floor(now / 260) % 7 === 0) { // Zunge
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.beginPath(); const tx = hp[0] + g.dir[0] * n * 0.45, ty = hp[1] + g.dir[1] * n * 0.45;
    ctx.moveTo(tx, ty); ctx.lineTo(tx + g.dir[0] * n * 0.3, ty + g.dir[1] * n * 0.3); ctx.stroke();
  }
  spFxDraw(ctx, g, cv.width, cv.height);
  g.pops = g.pops.filter((p) => p.t < 40);
  ctx.font = `900 ${n * 0.75}px system-ui, sans-serif`; ctx.lineWidth = 4;
  for (const p of g.pops) { const px = Math.min(Math.max(p.x * n + n / 2, n * 2.5), cv.width - n * 2.5), py = p.y * n - p.t * n * 0.04, sc = p.t < 6 ? 0.6 + p.t * 0.08 : 1; ctx.save(); ctx.translate(px, py); ctx.scale(sc, sc); ctx.globalAlpha = Math.min(1, (40 - p.t) / 15); ctx.strokeStyle = '#000'; ctx.strokeText(p.txt, 0, 0); ctx.fillStyle = '#fde047'; ctx.fillText(p.txt, 0, 0); ctx.restore(); }
  ctx.globalAlpha = 1;
  if (g.banner && g.banner.t < 60) { // großer Hinweis in der Mitte
    const b = g.banner, sc = b.t < 10 ? 0.5 + b.t * 0.06 : 1.1 - Math.min(0.1, (b.t - 10) * 0.01);
    ctx.save(); ctx.translate(cv.width / 2, cv.height / 2); ctx.scale(sc, sc); ctx.globalAlpha = Math.min(1, (60 - b.t) / 15);
    ctx.font = `900 ${n * 1.4}px system-ui, sans-serif`; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(15,23,42,.7)'; ctx.strokeText(b.txt, 0, 0); ctx.fillStyle = '#fff'; ctx.fillText(b.txt, 0, 0); ctx.restore();
  }
  if (g.fever > 0) { ctx.strokeStyle = Math.floor(now / 100) % 2 ? '#facc15' : '#f59e0b'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, cv.width - 8, cv.height - 8);
    ctx.fillStyle = '#facc15'; ctx.fillRect(8, cv.height - 14, (cv.width - 16) * g.fever / 60, 6); }
  ctx.restore();
  const m = (g.combo >= 5 ? 3 : g.combo >= 3 ? 2 : 1) * (g.fever > 0 ? 2 : 1), fresh = g.steps - g.lastEat <= 22;
  const sc = document.getElementById('snake-score'), txt = `⭐ ${g.score} Punkte · 🍎 ${g.apples || 0}${m > 1 && (fresh || g.fever > 0) ? ` · 🔥 ${m}×` : ''}${sp.best.snake ? ` · Rekord ${sp.best.snake}` : ''}`;
  if (sc && sc.textContent !== txt) sc.textContent = txt;
}
function snakeView() {
  const g = sp.game;
  const cv = el('canvas', { id: 'snake-cv', width: 480, height: 480, class: 'snake-cv' });
  let t0 = null;
  cv.addEventListener('touchstart', (e) => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  cv.addEventListener('touchmove', (e) => { if (t0) e.preventDefault(); }, { passive: false });
  cv.addEventListener('touchend', (e) => {
    if (!t0) return; const t = e.changedTouches[0], dx = t.clientX - t0[0], dy = t.clientY - t0[1]; t0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    snakeTurn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
  });
  const pad = el('div', { class: 'snake-pad' }, [['▲', [0, -1], 'up'], ['◀', [-1, 0], 'left'], ['▶', [1, 0], 'right'], ['▼', [0, 1], 'down']].map(([t, d, c]) =>
    el('button', { class: `btn snake-b ${c}`, 'aria-label': { up: 'hoch', left: 'links', right: 'rechts', down: 'runter' }[c], onclick: () => snakeTurn(d) }, t)));
  setTimeout(snakeDraw, 0);
  return el('div', { class: 'card sp-play' }, el('p', { class: 'muted small sp-hint', id: 'snake-score' }, '🍎 0'),
    el('p', { class: 'muted small sp-hint', id: 'snake-hint' }, g.over ? '' : g.started ? '' : 'Wisch über das Feld, nutz die Pfeile oder die Tastatur, um loszulegen.'),
    cv, g.over ? null : pad);
}

/* ---------- Tastatur und feste Spielschritte für alle Action-Spiele (die Spiele selbst: arcade.js) ---------- */
function spKeys(fn) {
  const g = sp.game, h = (e) => { if (currentView === 'spiele' && sp.game === g && !g.over) fn(e); };
  document.addEventListener('keydown', h);
  const old = g.cleanup; g.cleanup = () => { document.removeEventListener('keydown', h); old?.(); };
}
// Feste Spielschritte (60 pro Sekunde), damit das Spiel auf jedem Bildschirm gleich schnell läuft (60 Hz, 120 Hz …)
const SP_STEP = 1000 / 60;
function spAdvance(g, ts, tick) {
  const now = ts ?? performance.now();
  if (g.lastTs == null) { g.lastTs = now; g.acc = SP_STEP; }
  g.acc += Math.min(now - g.lastTs, 100); g.lastTs = now;
  while (g.acc >= SP_STEP) { g.acc -= SP_STEP; if (tick()) return true; }
  return false;
}

/* ---------- Einbau ---------- */
(function spieleEinbauen() {
  const orig = render;
  render = function (...a) { const r = orig.apply(this, a); if (currentView === 'spiele' && !sp.game && !(sp.cool?.id && !sp.cool.over)) renderSpiele(); spBadge(); return r; };
  const origShow = window.showView;
  window.showView = function (name, ...rest) {
    if (name !== 'spiele' && sp.game?.id === 'snake' && sp.game.timer) { clearInterval(sp.game.timer); sp.game.timer = null; sp.game.started = false; }
    const r = origShow.call(this, name, ...rest);
    if (name === 'spiele') renderSpiele(); else { const b = document.getElementById('spiele-main'); if (b) spFixed(b, null); }
    return r;
  };
  spBadge();
})();

/* ---------- Alte Rekorde einmal in die weltweite Bestenliste übertragen ---------- */
// Damit die Liste nicht leer startet: beste Ergebnisse von diesem Gerät, einmal pro Konto.
function wbBackfill() {
  if (typeof isAccount !== 'function' || !isAccount()) return;
  const a = getAuth(), flag = `schulplaner.wbBackfill.${a.userId}`;
  if (localStorage.getItem(flag)) return;
  const out = {}, put = (k, v) => { v = Math.round(Number(v) || 0); k = String(k).toLowerCase().slice(0, 24); if (v > 0 && v <= 1000000 && /^[a-z0-9_-]{2,24}$/.test(k)) out[k] = Math.max(out[k] || 0, v); };
  try { for (const [k, list] of Object.entries(fqs?.scores || {})) put(k, Math.max(0, ...(list || []).map((x) => x.score))); } catch (e) { /* egal */ }
  try { for (const [k, list] of Object.entries(geo?.scores || {})) put(`geo-${k}`, Math.max(0, ...(list || []).map((x) => x.score))); } catch (e) { /* egal */ }
  try { for (const [k, v] of Object.entries(sprint?.best || {})) put(`mathe-${k}`, v); } catch (e) { /* egal */ }
  for (const k of ['fly', 'tower', 'snake', 'brick']) put(`arcade-${k}`, sp.best[k]);
  if (!Object.keys(out).length) { localStorage.setItem(flag, '1'); return; }
  (async () => {
    try {
      await sb('/rest/v1/rpc/submit_scores', { method: 'POST', token: await accessToken(), body: { scores: out } });
      localStorage.setItem(flag, '1');
    } catch (e) { /* SQL noch nicht ausgeführt oder offline: beim nächsten Start nochmal */ }
  })();
}
setTimeout(wbBackfill, 6000);

/* ---------- Startbonus: Trophäen für Runden, die vor der Spiele-Ecke gespielt wurden ---------- */
// Einmal pro Konto/Gerät-Stand: 5 🏆 Willkommen + 1 🏆 je gespeicherter guter Runde (ab 5 richtig), höchstens 30.
function trophyStartBonus() {
  const r = typeof state !== 'undefined' && state.rewards;
  if (!r || r.trophyStart) return;
  let n = 0;
  const count = (obj) => { for (const list of Object.values(obj || {})) n += (list || []).filter((x) => (Number(x.right) || 0) >= 5).length; };
  try { count(fqs.scores); } catch (e) { /* egal */ }
  try { count(geo.scores); } catch (e) { /* egal */ }
  r.trophyStart = todayIso();
  earnTrophy(5 + Math.min(30, n), 'Startbonus');
}
setTimeout(trophyStartBonus, 2500);
