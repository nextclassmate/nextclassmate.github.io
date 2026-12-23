/* Werkzeuge zum Ausprobieren: gemeinsamer Baukasten für Mathe, Physik, Chemie, Bio und Informatik.
   Ein Werkzeug hat Regler (ctl), ein Bild (view) und drei Missionen. Es steht im Regal seines Fachs
   und zusätzlich direkt unter dem passenden Quiz (WZ_QUIZ). */
'use strict';

const WZ_TOOLS = {};
const WZ_QUIZ = {}; // WZ_QUIZ[fach][quiz-id] = Werkzeug-id
const wzDone = (() => { try { return JSON.parse(localStorage.getItem('schulplaner.wz')) || {}; } catch (e) { return {}; } })();
const wzSave = () => { try { localStorage.setItem('schulplaner.wz', JSON.stringify(wzDone)); } catch (e) { /* voll: egal */ } };
const wzCount = (id) => (Array.isArray(wzDone[id]) ? wzDone[id].length : 0);

/* --- kleine SVG-Helfer --- */
const wzV = {
  svg: (w, h, body, label = '', cls = '') => `<svg viewBox="0 0 ${w} ${h}" class="wz-svg ${cls}" role="img" aria-label="${label}">${body}</svg>`,
  l: (x1, y1, x2, y2, st = '', at = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="${st}" ${at}/>`,
  c: (x, y, r, st = '', at = '') => `<circle cx="${x}" cy="${y}" r="${Math.max(0, r)}" style="${st}" ${at}/>`,
  e: (x, y, rx, ry, st = '', at = '') => `<ellipse cx="${x}" cy="${y}" rx="${Math.max(0, rx)}" ry="${Math.max(0, ry)}" style="${st}" ${at}/>`,
  r: (x, y, w, h, rx = 0, st = '', at = '') => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" style="${st}" ${at}/>`,
  p: (d, st = '', at = '') => `<path d="${d}" style="${st}" ${at}/>`,
  // o: s Größe, b fett, f Farbe, a Anker, h heller Rand
  t: (x, y, txt, o = {}) => `<text x="${x}" y="${y}" class="wz-t ${o.h ? 'halo' : ''}" style="font-size:${o.s || 13}px;font-weight:${o.b ? 800 : 600};fill:${o.f || 'var(--text)'};${o.st || ''}" text-anchor="${o.a || 'middle'}">${txt}</text>`,
  poly: (pts, st = '', at = '') => `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" style="${st}" ${at}/>`,
  line: (pts, st = '') => `<polyline points="${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}" style="fill:none;${st}"/>`,
  arrow: (x1, y1, x2, y2, col = 'var(--text)', w = 3) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), k = Math.min(12, L * 0.6);
    if (L < 1) return '';
    const bx = x2 - k * 0.8 * Math.cos(a), by = y2 - k * 0.8 * Math.sin(a);
    return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" style="stroke:${col};stroke-width:${w};stroke-linecap:round"/><polygon points="${x2},${y2} ${x2 - k * Math.cos(a - 0.45)},${y2 - k * Math.sin(a - 0.45)} ${x2 - k * Math.cos(a + 0.45)},${y2 - k * Math.sin(a + 0.45)}" style="fill:${col}"/>`;
  },
  // Koordinatensystem: gibt Umrechner und fertigen Hintergrund zurück
  axes: (W, H, [x0, x1], [y0, y1], { step = 1, lab = 2, m = [10, 10, 10, 10], fx = String, fy = String, laby = lab, stepy = step } = {}) => {
    const X = (x) => m[3] + ((x - x0) / (x1 - x0)) * (W - m[1] - m[3]), Y = (y) => H - m[2] - ((y - y0) / (y1 - y0)) * (H - m[0] - m[2]);
    const ax = Math.max(x0, Math.min(x1, 0)), ay = Math.max(y0, Math.min(y1, 0));
    let s = '';
    for (let x = Math.ceil(x0 / step) * step; x <= x1 + 1e-9; x += step) s += `<line x1="${X(x)}" x2="${X(x)}" y1="${Y(y0)}" y2="${Y(y1)}" class="m3-grid"/>`;
    for (let y = Math.ceil(y0 / stepy) * stepy; y <= y1 + 1e-9; y += stepy) s += `<line y1="${Y(y)}" y2="${Y(y)}" x1="${X(x0)}" x2="${X(x1)}" class="m3-grid"/>`;
    s += `<line x1="${X(x0)}" x2="${X(x1)}" y1="${Y(ay)}" y2="${Y(ay)}" class="m3-axis"/><line y1="${Y(y0)}" y2="${Y(y1)}" x1="${X(ax)}" x2="${X(ax)}" class="m3-axis"/>`;
    for (let x = Math.ceil(x0 / lab) * lab; x <= x1 + 1e-9; x += lab) if (Math.abs(x) > 1e-9) s += `<text x="${X(x)}" y="${Math.min(H - 2, Y(ay) + 14)}" class="m3-t" text-anchor="middle">${fx(Math.round(x * 100) / 100).replace('-', '−').replace('.', ',')}</text>`;
    for (let y = Math.ceil(y0 / laby) * laby; y <= y1 + 1e-9; y += laby) if (Math.abs(y) > 1e-9) s += `<text x="${X(ax) - 5}" y="${Y(y) + 4}" class="m3-t" text-anchor="end">${fy(Math.round(y * 100) / 100).replace('-', '−').replace('.', ',')}</text>`;
    const plot = (f, st, n = 240) => {
      let d = '', pen = false;
      for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = f(x); if (!isFinite(y) || y > y1 + (y1 - y0) * 0.3 || y < y0 - (y1 - y0) * 0.3) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`; pen = true; }
      return `<path d="${d}" style="fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;${st}"/>`;
    };
    const inv = (px, py) => [x0 + ((px - m[3]) / (W - m[1] - m[3])) * (x1 - x0), y0 + ((H - m[2] - py) / (H - m[0] - m[2])) * (y1 - y0)];
    return { X, Y, bg: s, plot, inv };
  },
};
const WZC = { b: '#3b82f6', o: '#f97316', g: '#22c55e', r: '#ef4444', v: '#8b5cf6', y: '#facc15', t: '#14b8a6', p: '#ec4899' };
const wzN = (v, d = 2) => { const r = Math.round(v * 10 ** d) / 10 ** d; return (Object.is(r, -0) ? 0 : r).toLocaleString('de-DE', { maximumFractionDigits: d }).replace('-', '−'); };
const wzClamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* --- Bedienelemente --- */
// icon = Name aus icons.js, col = Farbe der Kachel
const wzTile = (T, cls = '') => uiTile(T.icon, T.col || 'var(--accent)', cls);
const wzB = (txt, on, cls = '') => el('button', { class: `btn ${cls}`, type: 'button', onclick: on }, txt);
const wzSeg = (items, cur, on) => el('div', { class: 'wz-seg' }, items.map(([k, n]) => el('button', { type: 'button', class: cur === k ? 'on' : '', 'aria-pressed': cur === k ? 'true' : 'false', onclick: () => on(k) }, n)));
// Regler, der direkt einen Wert im Zustand ändert
function wzR(api, label, key, min, max, step = 1, fmt = (v) => wzN(v), col) {
  const s = api.s, out = el('b', {}, fmt(s[key])), fill = (v) => `${(100 * (v - min)) / (max - min)}%`;
  return el('label', { class: 'wz-range', style: col ? `--c:${col}` : null }, el('span', {}, label, out),
    el('input', { type: 'range', min, max, step, value: s[key], 'aria-label': label, style: `--p:${fill(s[key])}`, oninput: (e) => { s[key] = +e.target.value; e.target.style.setProperty('--p', fill(s[key])); out.textContent = fmt(s[key]); api.upd(); } }));
}
const wzFacts = (list) => el('div', { class: 'wz-facts' }, list.filter(Boolean).map(([k, v, c]) => el('div', { style: c ? `--c:${c}` : null }, el('span', {}, k), el('b', {}, v))));
const wzBig = (...x) => el('div', { class: 'wz-big' }, ...x);
const wzSay = (...x) => el('p', { class: 'wz-say' }, ...x);

function wz(def) { WZ_TOOLS[def.id] = def; return def; }

function wzMission(def, i) {
  const list = (wzDone[def.id] = Array.isArray(wzDone[def.id]) ? wzDone[def.id] : []);
  if (list.includes(i)) return;
  list.push(i); wzSave();
  const all = list.length === def.missions.length;
  confetti?.(all ? 80 : 30); if (typeof sfx === 'function') sfx(all ? 'medal' : 'perfect'); buzz?.(12);
  if (typeof earn === 'function') earn(all ? 4 : 2, all ? `${def.name}: alle Missionen` : `Mission: ${def.name}`, null);
  if (all && typeof earnTrophy === 'function') earnTrophy(1, def.name);
}

function wzCard(id, { embed = false } = {}) {
  const def = WZ_TOOLS[id];
  if (def.raw) return def.raw();
  def.s = def.s || def.init?.() || {};
  const s = def.s, card = el('div', { class: `card wz-card m3-card f3-card ch-card bio-card ${embed ? 'embed' : ''}` });
  const ctl = el('div', { class: 'wz-ctl' }), stage = el('div', { class: `wz-stage ${def.free ? 'free' : ''} ${def.plain ? 'plain' : ''}` }), out = el('div', { class: 'wz-out' }), mis = el('div', { class: 'wz-mis' });
  let last = '';
  const paint = () => {
    const v = def.view(s, api);
    if (typeof v === 'string') { if (v !== last) { stage.innerHTML = v; last = v; } } else if (v) { stage.replaceChildren(...[v].flat().filter(Boolean)); last = ''; }
    if (def.out) { const o = def.out(s, api); out.replaceChildren(...[o].flat(2).filter(Boolean)); }
  };
  const missions = () => {
    const ok = wzDone[id] || [];
    mis.replaceChildren(el('div', { class: 'wz-mis-h' }, el('b', {}, 'Missionen'), el('span', {}, `${ok.length}/${def.missions.length}`)),
      ...def.missions.map(([t], i) => el('div', { class: `wz-mi ${ok.includes(i) ? 'done' : ''}` }, el('i', {}, ok.includes(i) ? uiIcon('check') : String(i + 1)), el('span', {}, t))));
  };
  const check = () => {
    if (!def.missions) return;
    let hit = false;
    def.missions.forEach(([, f], i) => { if (!(wzDone[id] || []).includes(i) && f(s)) { wzMission(def, i); hit = true; } });
    if (hit) missions();
  };
  const api = { s, card, stage, upd: () => { paint(); check(); }, paint, check,
    redo: () => { ctl.replaceChildren(...[def.ctl ? def.ctl(s, api) : null].flat(2).filter(Boolean)); paint(); check(); },
    later: (ms, f) => setTimeout(() => { if (card.isConnected) f(); }, ms) };
  const pt = (e) => { const g = stage.querySelector('svg,canvas'); if (!g) return [0, 0]; const b = g.getBoundingClientRect(), vb = g.viewBox?.baseVal; const w = vb?.width || +g.dataset.w || b.width, h = vb?.height || +g.dataset.h || b.height; const k = Math.min(b.width / w, b.height / h) || 1; return [(e.clientX - b.left - (b.width - w * k) / 2) / k, (e.clientY - b.top - (b.height - h * k) / 2) / k]; };
  if (def.drag) {
    let h = null;
    stage.addEventListener('pointerdown', (e) => {
      const p = pt(e); h = def.grab ? def.grab(s, p, e.target) : true; if (!h) return;
      try { stage.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
      e.preventDefault(); def.drag(s, p, h, api, true); api.upd();
    });
    stage.addEventListener('pointermove', (e) => { if (!h) return; def.drag(s, pt(e), h, api, false); api.upd(); });
    const end = () => { if (!h) return; const k = h; h = null; def.drop?.(s, k, api); };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  }
  if (def.tap) stage.addEventListener('click', (e) => { const g = e.target.closest('[data-k]'); if (g && stage.contains(g)) { buzz?.(4); def.tap(s, g.dataset.k, api); } });
  card.replaceChildren(...[
    embed ? null : el('div', { class: 'wz-head' }, wzTile(def, 'big'), el('div', {}, el('h2', {}, def.name), el('p', { class: 'muted small' }, def.sub))),
    embed ? el('p', { class: 'muted small' }, def.sub) : null,
    ctl, stage, out, def.missions ? mis : null, def.tip ? el('details', { class: 'fq-tip' }, el('summary', {}, 'Was steckt dahinter?'), el('p', { class: 'small' }, def.tip)) : null].filter(Boolean));
  ctl.replaceChildren(...[def.ctl ? def.ctl(s, api) : null].flat(2).filter(Boolean)); paint(); if (def.missions) missions();
  if (def.tick) {
    let t0 = 0, born = performance.now();
    const loop = (t) => {
      if (!card.isConnected) { if (performance.now() - born < 1500) return requestAnimationFrame(loop); def.stop?.(s); return; }
      born = -1e9;
      if (card.offsetParent !== null && !document.hidden) { const dt = Math.min(0.05, (t - t0) / 1000 || 0); if (def.tick(s, dt, api) !== false) paint(); }
      t0 = t; requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  return card;
}

/* --- Regal: Kacheln zur Auswahl, darunter das gewählte Werkzeug --- */
function wzShelf(key, ids) {
  const store = `schulplaner.wzshelf.${key}`, wrap = el('div', { class: 'wz-shelf-wrap' });
  let cur = localStorage.getItem(store); if (!ids.includes(cur)) cur = ids[0];
  const draw = (jump) => {
    const row = el('div', { class: 'wz-shelf', role: 'tablist' }, ids.map((id) => {
      const T = WZ_TOOLS[id], n = T.missions?.length || 0, d = wzCount(id);
      return el('button', { type: 'button', role: 'tab', 'aria-selected': id === cur ? 'true' : 'false', class: `wz-tile ${id === cur ? 'on' : ''}`, onclick: () => { cur = id; localStorage.setItem(store, id); draw(true); } },
        wzTile(T, 'big'), el('b', {}, T.name), n ? el('span', { class: 'wz-dots', 'aria-label': `${d} von ${n} Missionen` }, Array.from({ length: n }, (_, i) => el('i', { class: i < d ? 'on' : '' }))) : null);
    }));
    wrap.replaceChildren(row, wzCard(cur));
    const on = row.querySelector('.on'); if (on && jump) row.scrollLeft = on.offsetLeft - row.clientWidth / 2 + on.clientWidth / 2;
    else setTimeout(() => { const o = row.querySelector('.on'); if (o) row.scrollLeft = o.offsetLeft - row.clientWidth / 2 + o.clientWidth / 2; }, 0);
  };
  draw(); return wrap;
}

/* --- Werkzeug unter dem passenden Quiz und Hinweis auf den Quiz-Karten --- */
const wzEmbed = { run: null, node: null };
function wzAttach(subj) {
  const map = WZ_QUIZ[subj], box = $(`#${subj}-main`); if (!map || !box) return;
  const mode = fqs.mode[subj];
  if (!mode) {
    const by = new Map(FQ_SUBJECTS[subj].modes.filter((m) => map[m.id]).map((m) => [m.name, WZ_TOOLS[map[m.id]]]));
    box.querySelectorAll('.geo-mode').forEach((c) => { const T = by.get(c.querySelector('b')?.textContent); if (T && !c.querySelector('.wz-hint')) c.append(el('span', { class: 'wz-hint' }, uiIcon(T.icon), T.name)); });
    return;
  }
  const T = WZ_TOOLS[map[mode]]; if (!T) return;
  const key = `${subj}:${mode}`;
  if (wzEmbed.run !== key) {
    wzEmbed.run = key;
    const body = el('div'); let made = false;
    const d = el('details', { class: 'card wz-emb' }, el('summary', {}, wzTile(T), el('span', { class: 'grow' }, el('b', {}, `Ausprobieren: ${T.name}`), el('span', { class: 'muted small' }, T.sub)), el('span', { class: 'wz-chev' }, uiIcon('chevron-right'))), body);
    d.addEventListener('toggle', () => { if (d.open && !made) { made = true; body.append(wzCard(map[mode], { embed: !T.raw })); } });
    wzEmbed.node = d;
  }
  if (wzEmbed.node.parentNode !== box) box.append(wzEmbed.node);
}
// Beim Neuzeichnen das offene Werkzeug behalten (erst nach allen anderen Dateien einhängen)
function wzInstall() {
  const orig = renderFach;
  renderFach = function (subj, ...a) { const r = orig.call(this, subj, ...a); try { wzAttach(subj); } catch (e) { console.warn('Werkzeug', e); } return r; };
}

/* --- Fragen: Liste aus [Frage, richtig, [falsch], Erklärung] und Objekten mit eigenem Fragetyp --- */
function wzMk(bank) {
  const f = () => {
    const x = fq.pick(bank);
    if (typeof x === 'function') { const q = x(); if (q.opts?.some((o) => o.length > 34)) q.long = true; return q; }
    if (!Array.isArray(x)) return { info: '', ...x, ...(x.opts ? { opts: fq.mix(x.opts) } : {}) };
    const opts = fq.mix([x[1], ...fq.mix(x[2]).slice(0, 3)]);
    return { text: x[0], ans: x[1], opts, info: x[3] || `Richtig ist: ${x[1]}`, long: opts.some((o) => o.length > 34) };
  };
  return Object.assign(f, { pool: bank.length });
}
// Vorhandenes Quiz mit neuen Fragen erweitern
function wzMore(subj, id, old, neu) {
  const m = FQ_SUBJECTS[subj]?.modes.find((x) => x.id === id); if (!m) return;
  m.make = wzMk([...(old || []), ...neu]);
}
// Neues Quiz anlegen
function wzQuiz(subj, g, id, icon, name, sub, bank, extra = {}) {
  const S = FQ_SUBJECTS[subj]; if (!S || S.modes.some((m) => m.id === id)) return;
  S.modes.push({ g, id, icon, name, sub, make: Array.isArray(bank) ? wzMk(bank) : bank, ...extra });
  if (S.grades && !S.grades.includes(g)) { S.grades.push(g); S.grades.sort((a, b) => a - b); }
}
