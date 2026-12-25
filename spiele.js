/* NextClassmate – Spiele-Ecke: kleine Spiele zum Runterkommen.
   Bezahlt wird mit Trophäen (🏆), die es nur in den Lernspielen gibt. */
'use strict';

const SP_COST = 1; // 🏆 pro Runde (Standard)
// Jedes Spiel kostet unterschiedlich viel: Klassiker günstig, Action-Spiele teurer
const SP_PRICE = { ttt: 1, memo: 1, four: 1, snake: 2, tower: 2, fly: 3, brick: 3 };
const spCost = (id) => (MIT_LOHN ? SP_PRICE[id] || SP_COST : 0);
const spLack = (id) => `Dir ${spCost(id) - spTrophies() === 1 ? 'fehlt 1 🏆' : `fehlen ${spCost(id) - spTrophies()} 🏆`}`;

// Trophäen verdienen (aus Lernspielen aufgerufen). Gibt die Anzahl zurück.
function earnTrophy(n, reason) {
  n = Math.max(0, Math.floor(n || 0));
  if (!MIT_LOHN || !n || typeof state === 'undefined' || !state.rewards) return 0;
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
  { id: 'fly', icon: '🦡', name: 'Nico fliegt', sub: 'Im Papierflieger zwischen den Buntstiften durch.', c: '#2f8fdc', group: 'action' },
  { id: 'tower', icon: '📚', name: 'Bücherturm', sub: 'Stapel Bücher vom Schulhof bis ins Weltall.', c: '#d9702b', group: 'action' },
  { id: 'snake', icon: '🐍', name: 'Schlange', sub: 'Sammle Äpfel und stoß nirgends an.', c: '#2f9e55', group: 'action' },
  { id: 'four', icon: '🔴', name: 'Vier in einer Reihe', sub: 'Gegen Nico oder zu zweit auf einem Gerät.', c: '#2f62b8', group: 'knobel' },
  { id: 'ttt', icon: '⭕', name: 'Tic-Tac-Toe', sub: 'Drei in einer Reihe, gegen Nico oder zu zweit.', c: '#6b46b8', group: 'knobel' },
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
const sp = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.spiele')) || {}; } catch (e) { s = {}; } return { best: s.best || {}, wins: s.wins || {}, medals: s.medals || {}, streak: s.streak || {}, level: s.level || 'leicht', sound: s.sound !== false, garden: Array.isArray(s.garden) ? s.garden : [], coolDay: s.coolDay || {}, skin: Number(s.skin) || 0, day: s.day || {}, game: null }; })();
function spSave() { localStorage.setItem('schulplaner.spiele', JSON.stringify({ best: sp.best, wins: sp.wins, medals: sp.medals, streak: sp.streak, level: sp.level, sound: sp.sound, garden: sp.garden, coolDay: sp.coolDay, skin: sp.skin, day: sp.day })); }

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
  g.over = true; g.result = text; spTagCheck(g, win);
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
  // Siegesserie gegen Nico: jeder 3. Sieg in Folge gibt 1 🏆 zurück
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
    canFs ? el('button', { class: 'btn small-btn sp-fs-btn', 'aria-label': 'Ganzer Bildschirm', title: 'Ganzer Bildschirm', onclick: () => spFullscreen() }, document.fullscreenElement ? '🗗' : '⛶') : null, el('b', { class: 'grow' }, info.name), MIT_LOHN && el('span', { class: 'geo-stats' }, `${spTrophies()} 🏆`));
  const body = ({ ttt: tttView, memo: memoView, four: fourView, snake: snakeView, fly: flyView, tower: towerView, brick: brickView })[g.id]();
  const end = g.over ? el('div', { class: 'card sp-over' }, SP_MEDALS[g.id] ? spResultView(g, info) : null, g.streak >= 2 ? el('div', { class: 'sp-streak' }, `🔥 ${g.streak} Siege in Folge gegen Nico!${!MIT_LOHN ? '' : g.streakPay ? ' +1 🏆' : ` Noch ${3 - (g.streak % 3)} bis +1 🏆`}`) : null, g.sterne ? el('div', { class: 'sp-sterne', role: 'img', 'aria-label': `${g.sterne} von 3 Sternen` }, [1, 2, 3].map((i) => el('i', { class: i <= g.sterne ? 'on' : '' }, uiIcon('star')))) : null, el('b', {}, g.result), g.tagDa ? el('div', { class: 'sp-tag-da' }, uiIcon('check'), `Tagesaufgabe geschafft, +${SP_TAG_LOHN} Trophäen`) : null,
    el('div', { class: 'sp-over-btns' }, el('button', { class: 'btn', onclick: () => { spStop(); renderSpiele(); } }, 'Fertig'),
      el('button', { class: 'btn primary', disabled: spTrophies() < spCost(g.id), onclick: () => spStart(g.id) }, spTrophies() < spCost(g.id) ? spLack(g.id) : MIT_LOHN ? `Nochmal (${spCost(g.id)} 🏆)` : 'Nochmal'))) : null;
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
    g.medalNew ? el('div', { class: 'sp-medal-new' }, `${SP_MEDAL[m].icon} ${SP_MEDAL[m].name}-Medaille freigeschaltet${MIT_LOHN ? `: +${g.medalNew} 🏆` : ''}`) : null,
    nx < t.length ? el('div', { class: 'sp-next' }, el('span', {}, `Nächstes Ziel: ${SP_MEDAL[nx].icon} ${SP_MEDAL[nx].name} ab ${t[nx]}${MIT_LOHN && spBestMedal(g.id) < nx ? ` · +${SP_MEDAL[nx].pay} 🏆` : ''}`),
      el('div', { class: 'sp-bar' }, el('i', { style: `width:${Math.min(100, Math.round(s / t[nx] * 100))}%` })))
      : el('div', { class: 'sp-next' }, '💎 Diamant! Mehr geht nicht.'));
}
function spCountUp(e) {
  if (!e) return;
  const to = Number(e.dataset.to) || 0, t0 = performance.now(), dur = Math.min(1200, 400 + to * 8);
  const step = (now) => { const k = Math.min(1, (now - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3))); e.textContent = String(v); if (k < 1 && e.isConnected) requestAnimationFrame(step); else { e.textContent = String(to); e.classList.add('done'); } };
  requestAnimationFrame(step);
}

/* ---------- Tagesaufgabe: jeden Tag ein Spiel mit einem Ziel, für alle dasselbe ---------- */
const SP_TAG_LOHN = 4;
const SP_TAGE = [
  ['snake', 'Friss 12 Äpfel in einer Runde', (g) => g.apples >= 12], ['four', 'Gewinne einmal gegen Nico', (g, win) => win && !g.duo], ['fly', 'Flieg an 8 Stiften vorbei', (g) => g.passed >= 8],
  ['memo', 'Finde alle Paare mit mindestens 2 Sternen', (g) => g.sterne >= 2], ['tower', 'Stapel 10 Bücher', (g) => (g.stack?.length || 0) > 10], ['ttt', 'Gewinne einmal gegen Nico', (g, win) => win && !g.duo], ['brick', 'Erreiche Level 2', (g) => g.level >= 2],
];
const spTag = () => { const [y, m, d] = todayIso().split('-').map(Number); return SP_TAGE[Math.floor(Date.UTC(y, m - 1, d) / 864e5) % SP_TAGE.length]; };
const spTagFertig = () => sp.day.d === todayIso();
function spTagCheck(g, win) {
  const [id, , ok] = spTag(); if (g.id !== id || spTagFertig() || !ok(g, win)) return;
  const [y, m, d] = todayIso().split('-').map(Number), gestern = new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
  sp.day = { d: todayIso(), n: sp.day.d === gestern ? (sp.day.n || 0) + 1 : 1 }; spSave(); g.tagDa = true; earnTrophy(SP_TAG_LOHN, 'Tagesaufgabe'); spLater('medal', 500);
}

/* ---------- Tastatur und feste Spielschritte für alle Action-Spiele (die Spiele selbst: arcade.js, schlange.js, brett.js) ---------- */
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
  // Bildschirme liefern ihre Bilder nie ganz pünktlich. Kleine Abweichungen werden geglättet, sonst ruckelt die Bewegung.
  let d = Math.min(now - g.lastTs, 100); const n = Math.round(d / SP_STEP); if (n && Math.abs(d - n * SP_STEP) < 2.5) d = n * SP_STEP;
  g.acc = Math.min(g.acc + d, SP_STEP * 6) + 1e-6; g.lastTs = now;
  while (g.acc >= SP_STEP) { g.acc -= SP_STEP; if (tick()) return true; }
  return false;
}

/* ---------- Einbau ---------- */
(function spieleEinbauen() {
  const orig = render;
  render = function (...a) { const r = orig.apply(this, a); if (currentView === 'spiele' && !sp.game && !(sp.cool?.id && !sp.cool.over)) renderSpiele(); spBadge(); return r; };
  const origShow = window.showView;
  window.showView = function (name, ...rest) {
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
  if (!MIT_LOHN || !r || r.trophyStart) return;
  let n = 0;
  const count = (obj) => { for (const list of Object.values(obj || {})) n += (list || []).filter((x) => (Number(x.right) || 0) >= 5).length; };
  try { count(fqs.scores); } catch (e) { /* egal */ }
  try { count(geo.scores); } catch (e) { /* egal */ }
  r.trophyStart = todayIso();
  earnTrophy(5 + Math.min(30, n), 'Startbonus');
}
setTimeout(trophyStartBonus, 2500);
