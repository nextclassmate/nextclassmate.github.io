/* Geografie 3: Kartenspiel (alle Kontinente, Bundesländer, Kantone, US-Staaten, Flüsse, Städte, Gebirge),
   Weltreise über Landgrenzen, Städte mit der Nadel treffen, Ländervergleich und Länder-Lexikon.
   Die Karten liegen in geo-maps.js und werden erst geladen, wenn man sie braucht. */
'use strict';

/* --- Karten laden --- */
const g3 = { loading: null };
function g3Load() {
  if (window.GEO_MAPS) return Promise.resolve();
  if (!g3.loading) g3.loading = new Promise((ok, no) => {
    const me = document.querySelector('script[src*="geo3.js"]')?.getAttribute('src') || 'geo3.js';
    const s = el('script', { src: me.replace('geo3.js', 'geo-maps.js') });
    s.onload = ok; s.onerror = () => { g3.loading = null; s.remove(); no(new Error('Karten nicht geladen')); };
    document.head.append(s);
  });
  return g3.loading;
}
// Karte erst zeigen, wenn die Daten da sind
function g3Lazy(make) {
  if (window.GEO_MAPS) return make();
  const card = f8Card();
  const go = () => { f8Put(card, el('p', { class: 'muted' }, 'Die Karten werden geladen …')); g3Load().then(() => { if (card.isConnected) card.replaceWith(make()); }).catch(() => f8Put(card, el('p', {}, 'Die Karten konnten nicht geladen werden. Bist du online?'), el('button', { class: 'btn', onclick: go }, 'Nochmal versuchen'))); };
  go(); return card;
}
const g3L = (a2) => { const l = GEO_LANDS[a2]; return l && { a2, name: l[0], cont: l[1], cap: l[2], pop: l[3], area: l[4], nb: l[5] ? l[5].split(' ') : [], lon: l[6], lat: l[7] }; };
const G3_CONT = { eu: 'Europa', af: 'Afrika', as: 'Asien', na: 'Nord- und Mittelamerika', sa: 'Südamerika', oz: 'Australien und Ozeanien' };
const g3Pop = (p) => (p >= 1e9 ? `${(p / 1e9).toFixed(2).replace('.', ',')} Milliarden` : p >= 1e6 ? `${String(Math.round(p / 1e5) / 10).replace('.', ',')} Millionen` : f8Num(p));
const g3Flag = (a2) => { if (typeof geoFlagFont === 'function') geoFlagFont(); return el('span', { class: 'geo-flag g3-flag', role: 'img', 'aria-label': 'Flagge' }, geoFlag(a2)); };

/* --- Karte mit Verschieben und Zoomen. Der Ausschnitt wird nur über viewBox geändert, dadurch bleibt es flüssig --- */
function g3Colors(map) { // Nachbarflächen bekommen verschiedene ruhige Farben
  if (map.col) return map.col;
  const col = {}, items = map.items;
  items.forEach((it) => {
    const near = items.filter((o) => o !== it && col[o[0]] != null).map((o) => [Math.hypot(o[2] - it[2], o[3] - it[3]) / (Math.sqrt(o[4]) + Math.sqrt(it[4]) + 1), o]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((x) => col[x[1][0]]);
    const free = [0, 1, 2, 3, 4, 5].filter((c) => !near.includes(c)); col[it[0]] = free.length ? free[(it[0].charCodeAt(0) + it[0].charCodeAt(it[0].length - 1)) % free.length] : 0;
  });
  return (map.col = col);
}
function g3Map({ id, layer = 'items', onTap, onPin, preview = false, names = false }) {
  const M = GEO_MAPS[id], NS = 'http://www.w3.org/2000/svg', col = g3Colors(M), pts = Array.isArray(M[layer]) && layer !== 'items' && layer !== 'rivers' ? M[layer] : null;
  const box = el('div', { style: preview ? null : `--ar:${M.W / M.H}`, class: `g3-map ${id === 'us' ? 'zr' : id === 'welt' ? 'wide' : ''} ${preview ? 'prev' : ''} ${layer !== 'items' ? 'quiet' : ''}` });
  const land = M.items.map((i) => (i[1] ? `<path d="${i[1]}" class="g3-c k${col[i[0]]}" data-id="${i[0]}"/>` : '')).join('');
  const riv = layer === 'rivers' ? M.rivers.map((r) => `<g class="g3-r" data-id="${r[0]}"><path d="${r[2]}" class="hit"/><path d="${r[2]}" class="ln"/></g>`).join('') : '';
  box.innerHTML = `<svg viewBox="0 0 ${M.W} ${M.H}" preserveAspectRatio="${preview ? "xMidYMid slice" : "xMidYMid meet"}" role="img" aria-label="Karte"><rect x="-2000" y="-2000" width="${M.W + 4000}" height="${M.H + 4000}" class="g3-sea"/><path d="${M.bg}" class="g3-bg"/>${land}${riv}<g class="g3-dots"></g><g class="g3-top"></g></svg>`;
  const svg = box.firstChild, dots = svg.querySelector('.g3-dots'), top = svg.querySelector('.g3-top');
  if (preview) { // Vorschau: Orte als feste Punkte
    dots.innerHTML = (pts || []).map((p) => `<circle cx="${p[1]}" cy="${p[2]}" r="${M.W / 70}" class="g3-pt" stroke-width="${M.W / 220}"/>`).join('');
    return { box };
  }
  const V = { z: 1, x: M.W / 2, y: M.H / 2 }, MAXZ = 12, state = {}, labels = new Map(); let pins = [], raf = 0;
  const wide = id === 'welt', dotPx = onPin ? 0 : wide ? 5 : 10, dotR = wide ? 4 : 6;
  // Grundausschnitt bei Zoom 1: die Karte füllt das Feld. Breite Karten kann man am Handy seitlich schieben oder ganz herauszoomen
  let base = [M.W, M.H]; const px = () => box.clientWidth || 360;
  const size = () => { const r = px() / (box.clientHeight || px() * M.H / M.W); base = M.W / M.H > r ? [M.H * r, M.H] : [M.W, M.W / r]; };
  const minZ = () => Math.min(1, base[0] / M.W, base[1] / M.H), vw = () => base[0] / V.z, vh = () => base[1] / V.z, unit = () => vw() / px(); // Karteneinheiten je Bildpunkt
  const small = layer === 'items' ? M.items.filter((i) => Math.sqrt(i[4]) < M.W / 45) : [];
  const mk = (n, a) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
  const paint = () => {
    raf = 0;
    size(); const w = vw(), h = vh(); V.x = w >= M.W ? M.W / 2 : Math.max(w / 2, Math.min(M.W - w / 2, V.x)); V.y = h >= M.H ? M.H / 2 : Math.max(h / 2, Math.min(M.H - h / 2, V.y));
    svg.setAttribute('viewBox', `${V.x - w / 2} ${V.y - h / 2} ${w} ${h}`);
    box.style.touchAction = V.z > 1.02 ? 'none' : 'pan-y';
    const u = unit();
    dots.replaceChildren(...small.filter((i) => Math.sqrt(i[4]) / u < dotPx).map((i) => mk('circle', { cx: i[2], cy: i[3], r: dotR * u, class: `g3-dot k${col[i[0]]} ${state[i[0]] || ''}`, 'data-id': i[0], 'stroke-width': 1.5 * u })),
      ...(pts || []).map((p) => mk('circle', { cx: p[1], cy: p[2], r: 7 * u, class: `g3-pt ${state[p[0]] || ''}`, 'data-id': p[0], 'stroke-width': 2 * u })));
    top.replaceChildren(...pins.flatMap((p) => (p.line ? [mk('line', { x1: p.x, y1: p.y, x2: p.x2, y2: p.y2, class: 'g3-line', 'stroke-width': 2 * u, 'stroke-dasharray': `${6 * u} ${5 * u}` })] : [mk('path', { d: `M${p.x} ${p.y}l${-7 * u}${-13 * u}a${8.6 * u} ${8.6 * u} 0 1 1 ${14 * u} 0z`.replace(/([\d.])(-)/g, '$1 $2'), class: `g3-pin ${p.cls || ''}` })])),
      ...[...labels].map(([k, t]) => { const p = pos(k); if (!p) return null; const e = mk('text', { x: p[0], y: p[1] - (pts || layer === 'rivers' ? 12 * u : 0), class: 'g3-label', 'font-size': 13 * u, 'stroke-width': 3.5 * u }); e.textContent = t; return e; }).filter(Boolean));
  };
  const pos = (k) => { const i = M.items.find((x) => x[0] === k); if (i && layer === 'items') return [i[2], i[3]]; const p = pts?.find((x) => x[0] === k); if (p) return [p[1], p[2]]; const r = layer === 'rivers' && M.rivers.find((x) => x[0] === k); return r ? [r[3], r[4]] : i ? [i[2], i[3]] : null; };
  const draw = () => { if (!raf) raf = requestAnimationFrame(paint); };
  const at = (cx, cy) => { const r = box.getBoundingClientRect(), w = vw(), h = vh(); return [V.x - w / 2 + (cx - r.left) / r.width * w, V.y - h / 2 + (cy - r.top) / r.height * h]; };
  const zoomTo = (z, cx, cy) => { const r = box.getBoundingClientRect(); cx ??= r.left + r.width / 2; cy ??= r.top + r.height / 2; const [mx, my] = at(cx, cy); V.z = Math.max(minZ(), Math.min(MAXZ, z)); const w = vw(), h = vh(); V.x = mx - (cx - r.left) / r.width * w + w / 2; V.y = my - (cy - r.top) / r.height * h + h / 2; draw(); };
  const P = new Map(); let pinch = null, drag = null, moved = false, vel = null;
  box.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.g3-zoom')) return;
    P.set(e.pointerId, [e.clientX, e.clientY]); vel = null;
    if (P.size === 1) { moved = false; drag = { x: e.clientX, y: e.clientY, vx: V.x, vy: V.y }; }
    if (P.size === 2) { const [a, b] = [...P.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: V.z }; moved = true; drag = null; }
  });
  box.addEventListener('pointermove', (e) => {
    if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && P.size >= 2) { const [a, b] = [...P.values()]; zoomTo(pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return; }
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) > 7) { moved = true; try { box.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } }
    if (moved) { const u = unit(); V.x = drag.vx - dx * u; V.y = drag.vy - dy * u; draw(); }
  });
  const hit = (cx, cy) => {
    const [x, y] = at(cx, cy), u = unit(), near = (list, ix, iy, max) => { let b = null, d = max * u; for (const i of list) { const q = Math.hypot(i[ix] - x, i[iy] - y); if (q < d) { d = q; b = i[0]; } } return b; };
    if (pts) return near(pts, 1, 2, 34);
    if (layer === 'rivers') { for (const [ox, oy] of [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7], [12, 12], [-12, -12], [12, -12], [-12, 12]]) { const g = document.elementFromPoint(cx + ox, cy + oy)?.closest?.('.g3-r'); if (g && box.contains(g)) return g.dataset.id; } return null; }
    return near(small.filter((i) => Math.sqrt(i[4]) / u < dotPx), 2, 3, wide ? 9 : 13) || document.elementFromPoint(cx, cy)?.dataset?.id || near(small, 2, 3, 26);
  };
  const up = (e) => {
    const was = P.delete(e.pointerId); if (P.size < 2) pinch = null;
    if (!was || P.size) { drag = null; return; }
    if (e.type === 'pointerup' && !moved) { if (onPin) onPin(...at(e.clientX, e.clientY)); else { const k = hit(e.clientX, e.clientY); if (k) onTap?.(k); } }
    drag = null;
  };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  box.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomTo(V.z * (e.deltaY < 0 ? 1.18 : 0.85), e.clientX, e.clientY); }, { passive: false });
  const zb = (ic, t, f) => el('button', { 'aria-label': t, onclick: f }, typeof uiIcon === 'function' ? uiIcon(ic) : t);
  box.append(el('div', { class: 'g3-zoom' }, zb('plus', 'Vergrößern', () => zoomTo(V.z * 1.7)), zb('minus', 'Verkleinern', () => zoomTo(V.z / 1.7))));
  const node = (k) => svg.querySelectorAll(`[data-id="${CSS.escape(k)}"]`);
  const api = {
    box, M,
    set(k, cls) { const old = state[k]; if (old) node(k).forEach((n) => n.classList.remove(old)); if (cls) { state[k] = cls; node(k).forEach((n) => n.classList.add(cls)); } else delete state[k]; draw(); },
    label(k, t) { if (t) labels.set(k, t); else labels.delete(k); draw(); },
    clear() { Object.keys(state).forEach((k) => api.set(k)); labels.clear(); pins = []; draw(); },
    pins(p) { pins = p; draw(); },
    focus(keys, pad = 2.2, maxZ = 7) { // Ausschnitt so wählen, dass alle keys gut zu sehen sind
      const ps = keys.map((k) => { const i = M.items.find((x) => x[0] === k), p = pos(k); return p && [p[0], p[1], i && layer === 'items' ? Math.sqrt(i[4]) / 2 : 20]; }).filter(Boolean); if (!ps.length) return; size();
      const x0 = Math.min(...ps.map((p) => p[0] - p[2])), x1 = Math.max(...ps.map((p) => p[0] + p[2])), y0 = Math.min(...ps.map((p) => p[1] - p[2])), y1 = Math.max(...ps.map((p) => p[1] + p[2]));
      const z = Math.max(minZ(), Math.min(maxZ, 1 / Math.max((x1 - x0) * pad / base[0], (y1 - y0) * pad / base[1], 0.01))), from = { ...V }, to = { z, x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, t0 = performance.now(), D = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 450;
      const step = (t) => { const p = Math.min(1, (t - t0) / D), q = 1 - (1 - p) ** 3; V.z = from.z + (to.z - from.z) * q; V.x = from.x + (to.x - from.x) * q; V.y = from.y + (to.y - from.y) * q; draw(); if (p < 1 && box.isConnected) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    },
    reset() { V.z = 1; draw(); },
  };
  new ResizeObserver(draw).observe(box);
  if (names) M.items.forEach((i) => labels.set(i[0], i[0]));
  size(); if (wide) { V.x = 1080; V.y = M.H / 2; }
  paint();
  return api;
}

/* --- Kartenspiel --- */
const G3_GAMES = [
  { id: 'eu', map: 'eu', name: 'Europa', what: 'Länder', kind: 'land', c: '#5b8def' },
  { id: 'de', map: 'de', name: 'Bundesländer', what: 'Deutschland', kind: 'state', c: '#e0a100' },
  { id: 'de-s', map: 'de', layer: 'cities', name: 'Deutsche Städte', what: '28 Städte', kind: 'pt', c: '#d9534f' },
  { id: 'de-f', map: 'de', layer: 'rivers', name: 'Deutsche Flüsse', what: 'Rhein bis Neiße', kind: 'riv', c: '#2b8ac6' },
  { id: 'de-b', map: 'de', layer: 'berge', name: 'Mittelgebirge', what: 'Harz bis Alpen', kind: 'pt', c: '#7c8f4e' },
  { id: 'eu-f', map: 'eu', layer: 'rivers', name: 'Europas Flüsse', what: 'Tejo bis Wolga', kind: 'riv', c: '#2b8ac6' },
  { id: 'af', map: 'af', name: 'Afrika', what: 'Länder', kind: 'land', c: '#d98032' },
  { id: 'as', map: 'as', name: 'Asien', what: 'Länder', kind: 'land', c: '#c0567c' },
  { id: 'sa', map: 'sa', name: 'Südamerika', what: 'Länder', kind: 'land', c: '#3f9b67' },
  { id: 'ma', map: 'ma', name: 'Mittelamerika', what: 'mit Karibik', kind: 'land', c: '#1f9e9e' },
  { id: 'oz', map: 'oz', name: 'Ozeanien', what: 'mit Australien', kind: 'land', c: '#4a7fc1' },
  { id: 'us', map: 'us', name: 'USA', what: '50 Staaten', kind: 'state', c: '#8566c4' },
  { id: 'at', map: 'at', name: 'Österreich', what: 'Bundesländer', kind: 'state', c: '#c9473d' },
  { id: 'ch', map: 'ch', name: 'Schweiz', what: 'Kantone', kind: 'state', c: '#c9473d' },
  { id: 'meer', map: 'welt', layer: 'meere', name: 'Meere und Ozeane', what: 'Welt', kind: 'pt', c: '#2b8ac6' },
  { id: 'berg', map: 'welt', layer: 'berge', name: 'Gebirge der Welt', what: 'Anden bis Altai', kind: 'pt', c: '#7c8f4e' },
  { id: 'wuest', map: 'welt', layer: 'wueste', name: 'Wüsten der Welt', what: 'Sahara bis Thar', kind: 'pt', c: '#d9a441' },
];
const G3_NOCAP = ['IL', 'PS', 'NR', 'SG', 'MC', 'VA', 'SM']; // Hauptstadt strittig oder gleich dem Land
function g3Items(G) {
  const M = GEO_MAPS[G.map];
  if (G.kind === 'land') return M.items.map((i) => { const l = g3L(i[0]); return { id: i[0], name: l.name, cap: G3_NOCAP.includes(i[0]) ? null : l.cap, flag: i[0] }; });
  if (G.kind === 'state') return M.items.map((i) => ({ id: i[0], name: GEO_STATES[i[0]][0], cap: GEO_STATES[i[0]][1] === GEO_STATES[i[0]][0] ? null : GEO_STATES[i[0]][1] }));
  if (G.kind === 'riv') return M.rivers.map((r) => ({ id: r[0], name: r[1] }));
  return M[G.layer].map((p) => ({ id: p[0], name: p[0] }));
}
const g3Modes = (G) => [['find', 'Finden', 'Name lesen, Ort antippen'], G.kind === 'land' && ['flag', 'Flaggen', 'Flagge sehen, Land antippen'], ['land', 'state'].includes(G.kind) && ['cap', 'Hauptstädte', 'Hauptstadt lesen, Land antippen'], ['type', 'Schreiben', 'Ort leuchtet, du tippst den Namen'], ['learn', 'Lernen', 'Antippen und Namen ansehen']].filter(Boolean);
const g3Norm = (s) => String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[^a-z]/g, '').replace(/^(der|die|das)(?=.{4})/, '');
function g3Near(a, b) { // ein Tippfehler ist bei längeren Wörtern erlaubt
  a = g3Norm(a); b = g3Norm(b); if (a === b) return true; if (b.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++; const ra = a.slice(i), rb = b.slice(i);
  return ra.slice(1) === rb.slice(1) || ra === rb.slice(1) || ra.slice(1) === rb || (ra[0] === rb[1] && ra[1] === rb[0] && ra.slice(2) === rb.slice(2));
}
const G3_ALT = { GB: ['Großbritannien', 'England', 'UK'], US: ['Vereinigte Staaten', 'Amerika'], BA: ['Bosnien'], CD: ['Kongo', 'Demokratische Republik Kongo'], CG: ['Kongo'], AE: ['VAE', 'Vereinigte Arabische Emirate', 'Emirate'], CF: ['Zentralafrikanische Republik', 'Zentralafrika'], DO: ['Dominikanische Republik'], MK: ['Mazedonien'], NL: ['Holland'], CZ: ['Tschechische Republik'], SZ: ['Swasiland'], MM: ['Birma'], VA: ['Vatikan'], BY: ['Weißrussland'], CI: ['Côte d’Ivoire'], TT: ['Trinidad'], VC: ['St. Vincent'], AG: ['Antigua'], KN: ['St. Kitts'], ST: ['São Tomé'], PG: ['Papua Neuguinea'], 'Frankfurt am Main': ['Frankfurt'], 'Freiburg im Breisgau': ['Freiburg'], neisse: ['Neiße'], 'Rub al-Chali (Arabische Wüste)': ['Arabische Wüste', 'Rub al Chali'], 'Mojave-Wüste': ['Mojave'], tejo: ['Tajo'], dnepr: ['Dnepr', 'Dnjepr'], 'Arktischer Ozean': ['Nordpolarmeer'], 'Atlantischer Ozean': ['Atlantik'], 'Pazifischer Ozean': ['Pazifik'], 'Karibisches Meer': ['Karibik'], Kilimandscharo: ['Kilimanjaro'] };

function g3GameCard() {
  const card = f8Card('g3-card'); let clock = 0;
  const S = f8Load('karte', {}); // Bestwerte: { "eu-find": 87 }
  const menu = () => {
    clearInterval(clock);
    const tile = (G) => {
      const got = g3Modes(G).filter(([m]) => m !== 'learn').map(([m]) => S[`${G.id}-${m}`] || 0), best = Math.max(0, ...got), full = got.filter((x) => x >= 90).length;
      return el('button', { class: 'ui-pick g3-pick', style: `--c:${G.c}`, onclick: () => setup(G) }, el('span', { class: 'g3-art' }, g3Map({ id: G.map, layer: G.layer, preview: true }).box), el('b', {}, G.name), el('small', {}, best ? `Bestes: ${best} %` : G.what), full ? el('i', { class: 'g3-medal', title: `${full} Modi gemeistert` }, String(full)) : null);
    };
    f8Put(card, f8Head('Kartenspiel', 'Such dir eine Karte aus. Jeder Ort kommt genau einmal dran.'), el('div', { class: 'ui-grid g3-grid' }, G3_GAMES.map(tile)));
  };
  const setup = (G) => {
    clearInterval(clock); const n = g3Items(G).length, len = f8Load('karteLen', 'kurz');
    const prev = g3Map({ id: G.map, layer: G.layer, preview: true }).box; prev.classList.add('big');
    f8Put(card, el('button', { class: 'btn small-btn', onclick: menu }, 'Alle Karten'), f8Head(G.name, `${n} Orte auf der Karte`), prev,
      n > 15 ? el('div', { class: 'segmented' }, [['kurz', '15 zufällige'], ['alle', `Alle ${n}`]].map(([k, t]) => el('button', { class: len === k ? 'active' : '', onclick: () => { f8Store('karteLen', k); setup(G); } }, t))) : null,
      el('div', { class: 'ui-group g3-modes' }, g3Modes(G).map(([m, t, sub]) => el('button', { class: 'ui-row', onclick: () => (m === 'learn' ? learn(G) : play(G, m)) }, el('span', { class: 'ui-row-t' }, el('b', {}, t), el('small', {}, sub)), m !== 'learn' && S[`${G.id}-${m}`] ? el('span', { class: 'ui-val' }, `${S[`${G.id}-${m}`]} %`) : null, el('span', { class: 'ui-chev' }, '›')))));
  };
  const learn = (G) => {
    const items = g3Items(G), info = el('div', { class: 'f8-info' }, 'Tippe etwas auf der Karte an.'), seen = new Set();
    const map = g3Map({ id: G.map, layer: G.layer, onTap: (k) => { const it = items.find((x) => x.id === k); if (!it) return; [...seen].forEach((s) => map.set(s, 'seen')); seen.add(k); map.set(k, 'sel'); map.label(k, it.name); f8Snd('tap'); f8Put(info, el('div', { class: 'row gap' }, it.flag ? g3Flag(it.flag) : null, el('div', { class: 'grow' }, el('h3', {}, it.name), it.cap ? el('p', {}, `Hauptstadt: ${it.cap}`) : null), el('span', { class: 'f8-chip' }, `${seen.size}/${items.length}`))); } });
    f8Put(card, el('button', { class: 'btn small-btn', onclick: () => setup(G) }, 'Zurück'), f8Head(`${G.name} lernen`), map.box, info, el('button', { class: 'btn', onclick: () => { items.forEach((i) => map.label(i.id, i.name)); } }, 'Alle Namen zeigen'));
  };
  const play = (G, mode, only) => {
    clearInterval(clock); if (typeof geoFlagFont === 'function') geoFlagFont();
    const all = g3Items(G).filter((i) => mode !== 'cap' || i.cap), len = f8Load('karteLen', 'kurz');
    let list = f8Mix(only || all); if (!only && len === 'kurz' && list.length > 15) list = list.slice(0, 15);
    const st = { n: 0, tries: 0, pts: 0, combo: 0, missed: [], t0: Date.now(), busy: false, force: false };
    const ask = el('div', { class: 'g3-ask' }), time = el('span', {}), pct = el('span', { class: 'g3-pct' }, '100 %'), bar = f8Bar(0), fb = el('p', { class: 'geo-fb' }), inp = el('div', {});
    const map = g3Map({ id: G.map, layer: G.layer, onTap: (k) => tap(k) });
    const cur = () => list[st.n];
    const next = () => {
      st.tries = 0; st.force = false; st.busy = false; bar.firstChild.style.width = `${100 * st.n / list.length}%`;
      if (st.n >= list.length) return finish();
      const c = cur();
      f8Put(ask, mode === 'flag' ? [g3Flag(c.flag), el('b', {}, 'Wo liegt dieses Land?')] : mode === 'cap' ? [el('small', {}, G.kind === 'land' ? 'Welches Land hat die Hauptstadt' : 'Wo ist die Hauptstadt'), el('b', {}, c.cap)] : mode === 'type' ? [el('b', {}, 'Wie heißt das?')] : [el('small', {}, 'Finde'), el('b', {}, c.name)], el('span', { class: 'f8-chip' }, `${st.n + 1}/${list.length}`));
      if (mode === 'type') { map.set(c.id, 'ask'); if (G.kind === 'riv') map.reset(); else map.focus([c.id], 5, 5); field(); }
    };
    const color = () => (st.tries === 0 ? 't0' : st.tries === 1 ? 't1' : st.tries === 2 ? 't2' : 't3');
    const good = (c) => {
      const p = [1, 0.6, 0.3, 0][Math.min(3, st.tries)]; st.pts += p; st.combo = st.tries ? 0 : st.combo + 1; if (st.tries) st.missed.push(c);
      map.set(c.id, color()); map.label(c.id, c.name); setTimeout(() => map.label(c.id), 1300);
      f8Snd(st.combo && st.combo % 5 === 0 ? 'combo' : 'point'); buzz?.(8); if (st.combo && st.combo % 10 === 0) confetti?.(24);
      fb.textContent = st.tries ? `${c.name}` : st.combo >= 3 ? `${st.combo} in Folge!` : 'Richtig!'; fb.className = `geo-fb ${st.tries ? '' : 'ok'}`;
      st.n++; pct.textContent = `${Math.round(100 * st.pts / st.n)} %`; next();
    };
    const tap = (k) => {
      if (mode === 'type' || st.busy || st.n >= list.length) return; const c = cur();
      if (k === c.id) return good(c);
      const w = g3Items(G).find((x) => x.id === k); st.tries++; st.combo = 0; f8Snd('nope'); buzz?.([20, 40, 20]);
      fb.textContent = w ? `Das ist ${w.name}.${st.tries >= 3 ? ` Tippe jetzt auf das blinkende Ziel.` : ''}` : 'Nicht ganz.'; fb.className = 'geo-fb bad';
      if (w) { map.label(k, w.name); setTimeout(() => map.label(k), 1100); }
      if (st.tries >= 3) { map.set(c.id, 'hint'); if (G.kind === 'riv') map.reset(); else map.focus([c.id], 6, 4); }
    };
    const field = () => {
      const c = cur(), i = el('input', { type: 'text', autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', placeholder: 'Name eintippen', 'aria-label': 'Name' });
      const ok = () => { const v = i.value.trim(); if (!v) return; if ([c.name, ...(G3_ALT[c.id] || [])].some((n) => g3Near(v, n))) { good(c); return; } st.tries++; f8Snd('nope'); i.value = ''; fb.className = 'geo-fb bad'; if (st.tries >= 3) { fb.textContent = `Das ist ${c.name}.`; st.busy = true; st.pts += 0; st.missed.push(c); map.set(c.id, 't3'); map.label(c.id, c.name); setTimeout(() => { map.label(c.id); st.n++; pct.textContent = `${Math.round(100 * st.pts / st.n)} %`; next(); }, 1700); } else fb.textContent = `Noch nicht. Tipp: ${c.name.slice(0, st.tries * 2)}…`; };
      f8Put(inp, el('form', { class: 'g3-form', onsubmit: (e) => { e.preventDefault(); if (!st.busy) ok(); } }, i, el('button', { class: 'btn primary' }, 'OK'))); i.focus({ preventScroll: true });
    };
    const finish = () => {
      clearInterval(clock); const p = Math.round(100 * st.pts / list.length), sec = Math.round((Date.now() - st.t0) / 1000), k = `${G.id}-${mode}`;
      if (!only && p > (S[k] || 0)) { S[k] = p; f8Store('karte', S); }
      f8Put(inp); f8Put(ask, el('b', {}, 'Geschafft')); map.reset(); st.missed.forEach((c) => map.label(c.id, c.name));
      fin.replaceChildren(f8Done({ key: `karte-${k}${only ? '-fehler' : ''}`, label: `Karte ${G.name}`, stars: only ? 0 : p >= 90 ? 3 : p >= 70 ? 2 : p >= 45 ? 1 : 0, big: p, unit: '%', score: p, lines: [`${list.length} Orte in ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} Minuten`, st.missed.length ? `Noch unsicher: ${st.missed.map((c) => c.name).join(', ')}` : 'Alles beim ersten Mal getroffen.'], again: () => play(G, mode),
        extra: [st.missed.length ? el('button', { class: 'btn', onclick: () => play(G, mode, st.missed) }, `${st.missed.length} Fehler üben`) : null, el('button', { class: 'btn', onclick: () => setup(G) }, 'Andere Karte')].filter(Boolean) }));
    };
    const fin = el('div', {});
    f8Put(card, el('div', { class: 'g3-play' }, el('div', { class: 'row gap g3-bar' }, el('button', { class: 'btn small-btn', onclick: () => setup(G) }, 'Beenden'), el('span', { class: 'grow' }), time, pct), bar, ask, inp, map.box, fb,
      el('div', { class: 'g3-legend' }, [['t0', 'sofort'], ['t1', '2. Versuch'], ['t2', '3. Versuch'], ['t3', 'gezeigt']].map(([c, t]) => el('span', {}, el('i', { class: c }), t)))), fin);
    clock = setInterval(() => { if (!card.isConnected) return clearInterval(clock); const s = Math.round((Date.now() - st.t0) / 1000); time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500);
    next(); card.scrollIntoView?.({ block: 'start' });
  };
  menu(); return card;
}

/* --- Weltreise: von Land zu Land, nur über echte Landgrenzen --- */
function g3Path(a, b, skip = []) { // kürzester Weg (Breitensuche)
  const from = { [a]: null }, q = [a]; while (q.length) { const x = q.shift(); if (x === b) { const p = []; for (let c = b; c; c = from[c]) p.unshift(c); return p; } for (const n of g3L(x).nb) if (!(n in from) && !skip.includes(n)) { from[n] = x; q.push(n); } } return null;
}
const G3_LEVELS = [['leicht', 'Leicht', 2, 3, ['eu']], ['mittel', 'Mittel', 3, 5, ['eu', 'as', 'af']], ['schwer', 'Schwer', 5, 9, ['eu', 'as', 'af', 'sa', 'na']]];
function g3TripCard() {
  const card = f8Card('g3-card'); let lvl = f8Load('reiseLvl', 'leicht');
  const intro = () => f8Put(card, f8Head('Weltreise', 'Du reist nur über Land: Tippe immer ein Nachbarland an, bis du am Ziel bist. Schaffst du den kürzesten Weg?'),
    el('div', { class: 'segmented' }, G3_LEVELS.map(([k, n]) => el('button', { class: lvl === k ? 'active' : '', onclick: () => { lvl = k; f8Store('reiseLvl', k); intro(); } }, n))),
    el('p', { class: 'muted small' }, `${f8Load('reisen', 0)} Reisen geschafft, davon ${f8Load('reisenTop', 0)} auf dem kürzesten Weg.`), el('button', { class: 'btn primary', onclick: go }, 'Reise starten'));
  const go = () => {
    const [, , lo, hi, conts] = G3_LEVELS.find((l) => l[0] === lvl), pool = Object.keys(GEO_LANDS).filter((k) => conts.includes(GEO_LANDS[k][1]) && g3L(k).nb.length && GEO_LANDS[k][4] > 5000);
    let a, b, best, i = 0; do { a = f8Pick(pool); b = f8Pick(pool); best = a !== b ? g3Path(a, b) : null; i++; } while (i < 2000 && (!best || best.length - 1 < lo || best.length - 1 > hi));
    const id = lvl === 'leicht' && best.every((k) => GEO_MAPS.eu.items.some((x) => x[0] === k)) ? 'eu' : 'welt', st = { at: a, way: [a], miss: 0, help: 0 };
    const map = g3Map({ id, onTap: (k) => tap(k) }), stat = el('div', { class: 'g3-ask' }), way = el('div', { class: 'g3-way' }), fb = el('p', { class: 'geo-fb' }, `Los geht es in ${g3L(a).name}.`), foot = el('div', { class: 'row gap wrap' });
    const nm = (k) => g3L(k).name;
    const show = () => {
      f8Put(stat, el('small', {}, 'Ziel'), g3Flag(b), el('b', {}, nm(b)), el('span', { class: 'f8-chip' }, `${st.way.length - 1} ${st.way.length === 2 ? 'Grenze' : 'Grenzen'}`));
      f8Put(way, st.way.flatMap((k, i2) => [i2 ? el('i', {}, '→') : null, el('span', { class: k === st.at ? 'now' : '' }, nm(k))]));
    };
    const tap = (k) => {
      if (st.done || k === st.at || !GEO_LANDS[k]) return;
      if (!g3L(st.at).nb.includes(k)) { st.miss++; f8Snd('nope'); buzz?.([20, 40, 20]); fb.textContent = `${nm(k)} grenzt nicht an ${nm(st.at)}.`; fb.className = 'geo-fb bad'; map.label(k, nm(k)); setTimeout(() => { if (!st.way.includes(k) && k !== b) map.label(k); }, 1300); return; }
      map.set(st.at, 'way'); st.at = k; st.way.push(k); map.set(k, k === b ? 't0' : 'sel'); map.label(k, nm(k)); f8Snd('point'); buzz?.(8);
      fb.textContent = k === b ? 'Angekommen!' : `Willkommen in ${nm(k)}.`; fb.className = 'geo-fb ok'; show(); if (k === b) end(); else map.focus([k, b], 1.7, 6);
    };
    const end = () => {
      st.done = true; const n = st.way.length - 1, par = best.length - 1, top = n === par && !st.help, stars = top && st.miss <= 1 ? 3 : n <= par + 1 && st.miss <= 4 && st.help <= 1 ? 2 : 1;
      f8Store('reisen', f8Load('reisen', 0) + 1); if (top) f8Store('reisenTop', f8Load('reisenTop', 0) + 1);
      map.focus(st.way, 1.5, 6);
      foot.replaceChildren(f8Done({ key: 'reise', label: 'Weltreise', stars, big: n, unit: n === 1 ? 'Grenze' : 'Grenzen', again: go, lines: [n === par ? 'Das ist der kürzeste Weg.' : `Kürzer ging es so: ${best.map(nm).join(' → ')}`, st.miss ? `${st.miss} falsche ${st.miss === 1 ? 'Grenze' : 'Grenzen'}` : null], extra: [el('button', { class: 'btn', onclick: intro }, 'Stufe ändern')] }));
    };
    f8Put(foot, el('button', { class: 'btn', onclick: () => { const p = g3Path(st.at, b); if (!p) return; st.help++; map.set(p[1], 'hint'); fb.textContent = `Tipp: Das blinkende Land heißt ${nm(p[1])}.`; fb.className = 'geo-fb'; } }, 'Tipp'), el('button', { class: 'btn', onclick: intro }, 'Aufgeben'));
    map.set(a, 'sel'); map.label(a, nm(a)); map.set(b, 'goal'); map.label(b, nm(b)); show(); f8Put(card, stat, way, map.box, fb, foot); map.focus([a, b], 1.7, 6);
  };
  intro(); return card;
}

/* --- Nadel setzen: Wo liegt diese Stadt? --- */
const G3_PLACES = [['New York', -74, 40.7, 'USA, an der Ostküste'], ['Los Angeles', -118.2, 34.1, 'USA, am Pazifik'], ['Sydney', 151.2, -33.9, 'Australien, an der Südostküste'], ['Rio de Janeiro', -43.2, -22.9, 'Brasilien, am Atlantik'], ['Istanbul', 29, 41, 'Türkei, auf zwei Kontinenten'], ['Dubai', 55.3, 25.2, 'Vereinigte Arabische Emirate, am Persischen Golf'], ['Mumbai', 72.9, 19.1, 'Indien, an der Westküste'], ['Shanghai', 121.5, 31.2, 'China, an der Mündung des Jangtse'], ['Kapstadt', 18.4, -33.9, 'Südafrika, nahe dem Kap der Guten Hoffnung'], ['San Francisco', -122.4, 37.8, 'USA, in Kalifornien'], ['Barcelona', 2.2, 41.4, 'Spanien, am Mittelmeer'], ['Hongkong', 114.2, 22.3, 'China, am Südchinesischen Meer'], ['Machu Picchu', -72.5, -13.2, 'Peru, Ruinenstadt der Inka in den Anden'], ['Pyramiden von Gizeh', 31.1, 30, 'Ägypten, bei Kairo'], ['Taj Mahal', 78, 27.2, 'Indien, in Agra'], ['Große Mauer bei Peking', 116.6, 40.4, 'China'], ['Freiheitsstatue', -74, 40.7, 'USA, in New York'], ['Kilimandscharo', 37.4, -3.1, 'Tansania, höchster Berg Afrikas'], ['Mount Everest', 86.9, 28, 'Grenze von Nepal und China, höchster Berg der Erde'], ['Uluru', 131, -25.3, 'Australien, roter Fels im Landesinneren'], ['Grand Canyon', -112.1, 36.1, 'USA, in Arizona'], ['Nordkap', 25.8, 71.2, 'Norwegen, ganz im Norden Europas'], ['Panamakanal', -79.7, 9.1, 'verbindet Atlantik und Pazifik'], ['Suezkanal', 32.3, 30.6, 'Ägypten, verbindet Mittelmeer und Rotes Meer'], ['Niagarafälle', -79.1, 43.1, 'Grenze von Kanada und USA'], ['Osterinsel', -109.4, -27.1, 'gehört zu Chile, weit draußen im Pazifik'], ['Galápagos-Inseln', -91, -0.7, 'gehören zu Ecuador, bekannt durch Darwin'], ['Bali', 115.2, -8.4, 'Insel in Indonesien'], ['Hawaii', -157, 20.8, 'Bundesstaat der USA mitten im Pazifik'], ['Teneriffa', -16.6, 28.3, 'Kanarische Inseln, vor der Küste Afrikas'], ['Las Vegas', -115.1, 36.2, 'USA, in der Wüste von Nevada'], ['Venedig', 12.3, 45.4, 'Italien, Stadt auf Pfählen']];
const G3_NE = { A: [0.8707, -0.131979, -0.013791, 0.003971, -0.001529], B: [1.007226, 0.015085, -0.044475, 0.028874, -0.005916] };
const g3PY = (p) => { const q = p * p, r = q ** 3, [a, b, c, d, e] = G3_NE.B; return p * (a + q * (b + r * (c + d * q + e * q * q))); };
const g3PX = (p) => { const q = p * p, r = q * q, [a, b, c, d, e] = G3_NE.A; return a + q * (b + q * (c + r * (d * q + e * r))); };
function g3Proj(lon, lat) { const M = GEO_MAPS.welt, p = lat * Math.PI / 180, l = (((lon - M.rot + 540) % 360) - 180) * Math.PI / 180; return [M.tx + M.k * l * g3PX(p), M.ty - M.k * g3PY(p)]; }
function g3Inv(x, y) { const M = GEO_MAPS.welt, Y = (M.ty - y) / M.k; let lo = -Math.PI / 2, hi = Math.PI / 2; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (g3PY(m) < Y) lo = m; else hi = m; } const p = (lo + hi) / 2; return [(x - M.tx) / M.k / g3PX(p) * 180 / Math.PI + M.rot, p * 180 / Math.PI]; }
const g3Km = (a, b, c, d) => { const r = Math.PI / 180, h = Math.sin((d - b) * r / 2) ** 2 + Math.cos(b * r) * Math.cos(d * r) * Math.sin((c - a) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
function g3PinCard() {
  const card = f8Card('g3-card'), N = 5; let st;
  const caps = () => Object.values(GEO_LANDS).filter((l) => l[2] && l[6] != null && l[3] > 4e6 && l[0] !== 'Israel').map((l) => [l[2], l[6], l[7], `Hauptstadt, Land: ${l[0]}`]);
  const start = () => { st = { n: 0, pts: 0, list: [...f8Mix(G3_PLACES).slice(0, 3), ...f8Mix(caps()).slice(0, 2)].sort(() => Math.random() - 0.5) }; ask(); };
  const ask = () => {
    const [name, lon, lat, info] = st.list[st.n]; let pin = null, done = false;
    const btn = el('button', { class: 'btn primary', disabled: true, onclick: () => (done ? next() : check()) }, 'Nadel setzen'), fb = el('p', { class: 'geo-fb' }, 'Tippe auf die Karte. Mit zwei Fingern kannst du zoomen.');
    const map = g3Map({ id: 'welt', onPin: (x, y) => { if (done) return; pin = [x, y]; map.pins([{ x, y }]); btn.disabled = false; f8Snd('tap'); } });
    const check = () => {
      done = true; const [lo, la] = g3Inv(...pin), km = Math.round(g3Km(lo, la, lon, lat)), p = Math.round(1000 * Math.exp(-Math.max(0, km - 60) / 1400)), [x, y] = g3Proj(lon, lat); st.pts += p;
      map.pins([{ line: true, x: pin[0], y: pin[1], x2: x, y2: y }, { x: pin[0], y: pin[1] }, { x, y, cls: 'ok' }]);
      fb.textContent = `${f8Num(km)} km daneben${p ? `, +${p} Punkte` : ', leider keine Punkte'}. ${name}: ${info}.`; fb.className = `geo-fb ${p >= 600 ? 'ok' : p < 250 ? 'bad' : ''}`; f8Snd(p >= 850 ? 'perfect' : p >= 400 ? 'point' : 'nope'); if (p >= 850) confetti?.(30);
      btn.textContent = st.n + 1 >= N ? 'Ergebnis' : 'Weiter';
    };
    const next = () => { st.n++; if (st.n >= N) { f8Put(card, f8Head('Nadel setzen'), f8Done({ key: 'nadel', label: 'Nadel setzen', stars: st.pts >= 3800 ? 3 : st.pts >= 2600 ? 2 : st.pts >= 1300 ? 1 : 0, big: f8Num(st.pts), unit: 'von 5.000', score: st.pts, again: start })); } else ask(); };
    f8Put(card, el('div', { class: 'g3-ask' }, el('small', {}, 'Wo liegt'), el('b', {}, name), el('span', { class: 'f8-chip' }, `${st.n + 1}/${N} · ${f8Num(st.pts)} P.`)), map.box, fb, btn);
  };
  start(); return card;
}

/* --- Mehr oder weniger: zwei Länder vergleichen, Serie halten --- */
function g3MoreCard() {
  const card = f8Card('g3-card'); let kind = f8Load('mehrArt', 'pop'), st;
  const pool = Object.keys(GEO_LANDS).filter((k) => GEO_LANDS[k][3] > 1.5e6 && !['PS', 'XK'].includes(k)), val = (k) => (kind === 'pop' ? g3L(k).pop : g3L(k).area);
  const txt = (k) => (kind === 'pop' ? `${g3Pop(val(k))} Einwohner` : `${f8Num(val(k))} km²`);
  const other = (a) => { let b, i = 0; do { b = f8Pick(pool); const r = val(b) / val(a), q = r > 1 ? r : 1 / r; i++; if (b !== a && !st.last.includes(b) && q >= 1.25 && q <= (st.n < 4 ? 30 : 6)) break; } while (i < 500); return b; };
  const start = () => { st = { n: 0, last: [], a: f8Pick(pool) }; st.b = other(st.a); draw(); };
  const side = (k, open, on) => { const l = g3L(k), sh = GEO_MAPS.welt.items.find((x) => x[0] === k); return el(on ? 'button' : 'div', { class: `g3-side ${on ? 'tap' : ''}`, onclick: on }, g3Flag(k), el('b', {}, l.name), el('small', {}, G3_CONT[l.cont]), el('span', { class: 'g3-val' }, open ? txt(k) : '?')); };
  const draw = (res) => {
    const best = f8Load(`mehr.${kind}`, 0);
    f8Put(card, f8Head('Mehr oder weniger?', null, `Serie ${st.n} · Rekord ${best}`),
      el('div', { class: 'segmented' }, [['pop', 'Einwohner'], ['area', 'Fläche']].map(([k, n]) => el('button', { class: kind === k ? 'active' : '', onclick: () => { kind = k; f8Store('mehrArt', k); start(); } }, n))),
      el('p', { class: 'f8-q' }, kind === 'pop' ? 'Welches Land hat mehr Einwohner?' : 'Welches Land ist größer?'),
      el('div', { class: 'g3-vs' }, ...['a', 'b'].map((s) => { const n = side(st[s], !!res || (s === 'a' && st.n > 0), res ? null : () => pick(s)); if (res) n.classList.add(res.win === s ? 'ui-right' : res.pick === s ? 'ui-wrong' : 'off'); return n; })),
      res && !res.ok ? el('div', {}, el('p', { class: 'geo-fb bad' }, `Serie vorbei bei ${st.n}.`), el('button', { class: 'btn primary', onclick: start }, 'Neue Serie')) : null);
  };
  const pick = (s) => {
    const win = val(st.a) > val(st.b) ? 'a' : 'b', ok = s === win; draw({ win, pick: s, ok });
    if (!ok) { f8Snd('nope'); buzz?.([20, 40, 20]); if (st.n >= 5) { earnTrophy?.(st.n >= 15 ? 3 : st.n >= 10 ? 2 : 1, 'Mehr oder weniger'); } return; }
    st.n++; f8Snd(st.n % 5 === 0 ? 'combo' : 'point'); buzz?.(8); if (st.n % 5 === 0) confetti?.(30); if (st.n > f8Load(`mehr.${kind}`, 0)) f8Store(`mehr.${kind}`, st.n);
    const cur = st; setTimeout(() => { if (st !== cur || !card.isConnected) return; st.last.push(st.a); if (st.last.length > 12) st.last.shift(); st.a = st.b; st.b = other(st.a); draw(); }, 1300);
  };
  start(); return card;
}

/* --- Länder-Lexikon --- */
function g3AtlasCard() {
  const card = f8Card('g3-card'), info = el('div', { class: 'g3-info' }); let sel = null;
  const map = g3Map({ id: 'welt', onTap: (k) => pick(k) });
  const pick = (k, fly = false) => {
    const l = g3L(k); if (!l) return; if (sel) { map.set(sel); map.label(sel); } sel = k; map.set(k, 'sel'); map.label(k, l.name); if (fly) map.focus([k], 5, 8); f8Store('atlas', k); f8Snd('tap');
    const de = l.area / 358000, dens = Math.round(l.pop / l.area), sh = GEO_MAPS.welt.items.find((x) => x[0] === k);
    const row = (a, b) => el('div', { class: 'ui-row' }, el('span', { class: 'ui-row-t' }, el('b', {}, a)), el('span', { class: 'ui-val' }, b));
    f8Put(info, el('div', { class: 'row gap g3-title' }, g3Flag(k), el('div', { class: 'grow' }, el('h3', {}, l.name), el('p', { class: 'muted small' }, G3_CONT[l.cont]))),
      el('div', { class: 'ui-group g3-facts' }, l.cap ? row('Hauptstadt', ['IL', 'PS'].includes(k) ? 'Jerusalem (Status umstritten)' : l.cap) : null, row('Einwohner', `rund ${g3Pop(l.pop)}`), row('Fläche', `rund ${f8Num(l.area)} km²`), k !== 'DE' ? row('Vergleich', de >= 1.05 ? `${String(Math.round(de * 10) / 10).replace('.', ',')}-mal Deutschland` : de >= 0.95 ? 'etwa wie Deutschland' : `passt ${de > 0.1 ? String(Math.round(10 / de) / 10).replace('.', ',') : f8Num(1 / de)}-mal in Deutschland`) : null, row('Dichte', `${dens} Menschen je km²`)),
      l.nb.length ? el('div', {}, el('p', { class: 'muted small' }, `Grenzt an ${l.nb.length} ${l.nb.length === 1 ? 'Land' : 'Länder'}`), el('div', { class: 'g3-chips' }, l.nb.map((n) => el('button', { class: 'ui-chip', onclick: () => pick(n, true) }, g3L(n).name)))) : el('p', { class: 'muted small' }, 'Keine Landgrenze zu einem anderen Land.'));
  };
  const names = Object.entries(GEO_LANDS).map(([k, l]) => [k, l[0]]).sort((a, b) => a[1].localeCompare(b[1], 'de')), sug = el('div', { class: 'g3-chips' });
  const inp = el('input', { type: 'search', placeholder: 'Land suchen', 'aria-label': 'Land suchen', oninput: () => { const v = g3Norm(inp.value); f8Put(sug, v ? names.filter(([k, n]) => g3Norm(n).includes(v) || g3Norm(GEO_LANDS[k][2] || '').startsWith(v)).slice(0, 6).map(([k, n]) => el('button', { class: 'ui-chip', onclick: () => { inp.value = ''; f8Put(sug); pick(k, true); } }, n)) : []); } });
  f8Put(card, f8Head('Alle Länder der Welt', 'Tippe ein Land an oder such danach.'), inp, sug, map.box, info, el('p', { class: 'muted small' }, 'Karten: Natural Earth. Einwohnerzahlen und Flächen sind gerundet.'));
  pick(f8Load('atlas', 'DE')); return card;
}

/* --- Einbau in die Geografie-Seite --- */
(() => {
  if (typeof GEO2_TABS === 'undefined') return;
  const add = [['karte', 'Karten', 'map', g3GameCard], ['reise', 'Weltreise', 'footprints', g3TripCard], ['nadel', 'Nadel', 'map-pin', g3PinCard], ['mehr', 'Vergleich', 'scale', g3MoreCard], ['atlas', 'Länder', 'globe', g3AtlasCard]];
  const old = GEO2_TABS.splice(0); const ic = { quiz: 'circle-help', sprint: 'timer' };
  GEO2_TABS.push(['karte', 'Karten', 'map'], ['quiz', 'Quiz', ic.quiz], ...add.slice(1).map(([k, n, i]) => [k, n, i]), ['sprint', 'Sprint', ic.sprint]);
  for (const [k, , , f] of add) GEO2_MAKE[k] = () => g3Lazy(f);
})();

// Mehr Wissen: neue Fragen für Europa und Deutschland, dazu ein eigenes Welt-Quiz
GEO_FACTS.push(
  ['Welche Hauptstadt liegt am weitesten im Norden?', 'Reykjavík', ['Oslo', 'Helsinki', 'Stockholm']],
  ['Warum ist es in Westeuropa im Winter milder als in Kanada auf gleicher Höhe?', 'Der Golfstrom bringt warmes Wasser', ['Die Alpen speichern Wärme', 'Europa liegt näher an der Sonne', 'Die Nordsee ist flacher']],
  ['Was ist ein Fjord?', 'Ein von Gletschern geformtes Tal voller Meerwasser', ['Ein erloschener Vulkan', 'Eine Insel aus Sand', 'Ein künstlicher Kanal']],
  ['Welches Land liegt zum großen Teil unter dem Meeresspiegel oder knapp darüber?', 'Niederlande', ['Norwegen', 'Schweiz', 'Portugal']],
  ['Was schützt die Küste in den Niederlanden vor Überschwemmung?', 'Deiche', ['Gletscher', 'Korallenriffe', 'Staumauern in den Alpen']],
  ['Was passiert im Wattenmeer bei Ebbe?', 'Der Meeresboden liegt frei', ['Das Wasser gefriert', 'Das Wasser steigt', 'Es entstehen Wirbelstürme']],
  ['In welches Meer mündet die Donau?', 'Schwarzes Meer', ['Mittelmeer', 'Adria', 'Ostsee']],
  ['In welches Meer mündet der Rhein?', 'Nordsee', ['Ostsee', 'Mittelmeer', 'Atlantik bei Brest']],
  ['Durch welche vier Hauptstädte fließt die Donau?', 'Wien, Bratislava, Budapest, Belgrad', ['Wien, Prag, Budapest, Sofia', 'Berlin, Wien, Zagreb, Bukarest', 'München, Wien, Budapest, Bukarest']],
  ['Welches Land hat keinen Zugang zum Meer?', 'Tschechien', ['Slowenien', 'Belgien', 'Bulgarien']],
  ['Welches Land ist komplett von Italien umgeben?', 'San Marino', ['Monaco', 'Malta', 'Andorra']],
  ['Welches Land liegt zwischen Frankreich und Spanien in den Bergen?', 'Andorra', ['Liechtenstein', 'Monaco', 'Luxemburg']],
  ['Welcher Tunnel verbindet Frankreich und Großbritannien?', 'Eurotunnel', ['Gotthardtunnel', 'Brennertunnel', 'Elbtunnel']],
  ['Welche Stadt liegt auf zwei Kontinenten?', 'Istanbul', ['Athen', 'Moskau', 'Lissabon']],
  ['Welche Inselgruppe gehört zu Portugal?', 'Azoren', ['Balearen', 'Kykladen', 'Lofoten']],
  ['Zu welchem Land gehört Grönland politisch?', 'Dänemark', ['Norwegen', 'Island', 'Kanada']],
  ['Was sind die drei baltischen Staaten?', 'Estland, Lettland, Litauen', ['Polen, Litauen, Finnland', 'Schweden, Norwegen, Dänemark', 'Estland, Belarus, Ukraine']],
  ['Warum wird es im Sommer in Nordskandinavien nachts nicht dunkel?', 'Die Erdachse ist geneigt', ['Der Mond ist dort heller', 'Der Schnee leuchtet', 'Dort ist die Luft dünner']],
  ['Welche deutsche Großstadt hat den größten Seehafen des Landes?', 'Hamburg', ['Rostock', 'Kiel', 'Bremen']],
  ['Welches Mittelgebirge ist das höchste in Deutschland?', 'Schwarzwald', ['Harz', 'Eifel', 'Thüringer Wald']],
  ['Welche ist die größte deutsche Insel?', 'Rügen', ['Sylt', 'Fehmarn', 'Usedom']],
  ['Welches ist das flächenmäßig größte Bundesland?', 'Bayern', ['Niedersachsen', 'Nordrhein-Westfalen', 'Brandenburg']],
  ['In welchem Bundesland leben die meisten Menschen?', 'Nordrhein-Westfalen', ['Bayern', 'Berlin', 'Baden-Württemberg']],
  ['Welche drei Bundesländer sind Stadtstaaten?', 'Berlin, Hamburg, Bremen', ['Berlin, München, Hamburg', 'Bremen, Köln, Berlin', 'Hamburg, Kiel, Bremen']],
  ['Wie sind die Maare in der Eifel entstanden?', 'Durch Vulkanausbrüche', ['Durch Meteoriten', 'Durch Bergbau', 'Durch Flüsse']]);
const GEO_FACTS_W = [
  ['Welcher Kontinent ist der größte?', 'Asien', ['Afrika', 'Nordamerika', 'Europa']],
  ['Welcher Ozean ist der größte?', 'Pazifik', ['Atlantik', 'Indischer Ozean', 'Arktischer Ozean']],
  ['Wie heißt der höchste Berg der Erde über dem Meer?', 'Mount Everest', ['K2', 'Kilimandscharo', 'Aconcagua']],
  ['Wie heißt der höchste Berg Afrikas?', 'Kilimandscharo', ['Mount Kenya', 'Toubkal', 'Tafelberg']],
  ['Wie heißt der höchste Berg Südamerikas?', 'Aconcagua', ['Chimborazo', 'Cotopaxi', 'Denali']],
  ['Wo liegt die tiefste Stelle im Meer?', 'Im Marianengraben', ['Im Bermudadreieck', 'Im Mittelmeer', 'Im Roten Meer']],
  ['Welcher See liegt am tiefsten Punkt der Landoberfläche?', 'Totes Meer', ['Baikalsee', 'Kaspisches Meer', 'Tschadsee']],
  ['Welcher See ist der tiefste der Erde?', 'Baikalsee', ['Victoriasee', 'Oberer See', 'Titicacasee']],
  ['Warum kann man im Toten Meer so leicht schwimmen?', 'Das Wasser ist sehr salzig', ['Das Wasser ist sehr warm', 'Es gibt starke Strömung', 'Das Wasser ist sehr flach']],
  ['Welcher Fluss führt am meisten Wasser?', 'Amazonas', ['Nil', 'Mississippi', 'Kongo']],
  ['Welche ist die größte heiße Wüste?', 'Sahara', ['Gobi', 'Kalahari', 'Atacama']],
  ['Welche Wüste gehört zu den trockensten Orten der Erde?', 'Atacama', ['Gobi', 'Kalahari', 'Karoo']],
  ['Warum gilt auch die Antarktis als Wüste?', 'Dort fällt kaum Niederschlag', ['Dort gibt es viel Sand', 'Dort ist es im Sommer heiß', 'Dort liegt kein Eis']],
  ['Welcher ist der größte Regenwald der Erde?', 'Amazonas-Regenwald', ['Kongo-Regenwald', 'Daintree-Regenwald', 'Regenwald auf Borneo']],
  ['Welche ist die größte Insel der Erde?', 'Grönland', ['Madagaskar', 'Neuguinea', 'Borneo']],
  ['Welches Land hat die größte Fläche?', 'Russland', ['Kanada', 'China', 'USA']],
  ['Welches Land hat die längste Küste?', 'Kanada', ['Australien', 'Norwegen', 'Indonesien']],
  ['In welchem Land liegt Machu Picchu?', 'Peru', ['Mexiko', 'Chile', 'Bolivien']],
  ['Welcher Kanal verbindet Mittelmeer und Rotes Meer?', 'Suezkanal', ['Panamakanal', 'Kanal von Korinth', 'Nord-Ostsee-Kanal']],
  ['Was spart ein Schiff durch den Panamakanal?', 'Den Weg um Südamerika', ['Den Weg um Afrika', 'Den Weg um Australien', 'Den Weg um Grönland']],
  ['Was ist der Äquator?', 'Die Linie, die Nord- und Südhalbkugel trennt', ['Die Datumsgrenze', 'Die Grenze zwischen zwei Ozeanen', 'Der kürzeste Breitenkreis']],
  ['Wodurch entstehen die Jahreszeiten?', 'Durch die schräge Erdachse', ['Durch den Abstand zur Sonne', 'Durch den Mond', 'Durch die Wolken']],
  ['In Deutschland ist Winter. Welche Jahreszeit ist in Australien?', 'Sommer', ['Winter', 'Frühling', 'Herbst']],
  ['Wodurch entstehen Tag und Nacht?', 'Die Erde dreht sich um sich selbst', ['Die Sonne kreist um die Erde', 'Der Mond verdeckt die Sonne', 'Die Erde kreist um die Sonne']],
  ['Was löst die meisten Tsunamis aus?', 'Erdbeben unter dem Meer', ['Starker Regen', 'Ebbe und Flut', 'Schiffe']],
  ['Wie ist der Himalaya entstanden?', 'Zwei Erdplatten sind zusammengestoßen', ['Ein Vulkan ist ausgebrochen', 'Ein Meteorit ist eingeschlagen', 'Flüsse haben Sand angehäuft']],
  ['Warum gibt es in Japan so viele Erdbeben?', 'Dort treffen mehrere Erdplatten aufeinander', ['Dort ist das Meer besonders tief', 'Dort regnet es viel', 'Dort stehen viele Hochhäuser']],
  ['Wie heißt der Vulkangürtel rund um den Pazifik?', 'Pazifischer Feuerring', ['Äquatorgürtel', 'Lavastraße', 'Mittelozeanischer Bogen']],
  ['Was ist ein Delta?', 'Eine verzweigte Flussmündung', ['Ein Gebirgspass', 'Eine Meerestiefe', 'Eine Windart']],
  ['Was ist eine Oase?', 'Eine Stelle mit Wasser in der Wüste', ['Ein Salzsee ohne Pflanzen', 'Ein Sandsturm', 'Eine Insel im Fluss']],
  ['Was ist der Monsun?', 'Ein Wind, der mit den Jahreszeiten die Richtung wechselt', ['Ein Erdbeben im Meer', 'Ein kalter Meeresstrom', 'Ein Gebirge in Indien']],
  ['Was ist die Savanne?', 'Grasland mit einzelnen Bäumen', ['Ein dichter Nadelwald', 'Eine Eisfläche', 'Ein Küstenstreifen']],
  ['Welches Tier lebt nicht am Südpol, sondern am Nordpol?', 'Eisbär', ['Kaiserpinguin', 'Adeliepinguin', 'Weddellrobbe']],
  ['Was zeigen die Höhenlinien auf einer Karte?', 'Punkte mit gleicher Höhe', ['Straßen', 'Ländergrenzen', 'Flüsse']],
  ['Maßstab 1 : 100 000. Wie viel sind 1 cm auf der Karte?', '1 km', ['100 m', '10 km', '100 km']],
  ['Maßstab 1 : 25 000. Wie viel sind 4 cm auf der Karte?', '1 km', ['250 m', '4 km', '10 km']],
  ['Was geben Längengrade an?', 'Wie weit östlich oder westlich ein Ort liegt', ['Wie hoch ein Ort liegt', 'Wie warm ein Ort ist', 'Wie weit ein Ort vom Äquator entfernt ist']],
  ['Warum wirkt Grönland auf vielen Weltkarten so riesig?', 'Eine flache Karte verzerrt Gebiete nahe den Polen', ['Weil es größer ist als Afrika', 'Weil Eis mitgezeichnet wird', 'Weil es ein Kontinent ist']],
  ['Welche Hauptstadt liegt am höchsten?', 'Quito', ['Kathmandu', 'Bern', 'Nairobi']],
  ['Zu welchem Kontinent gehört Ägypten zum größten Teil?', 'Afrika', ['Asien', 'Europa', 'Ozeanien']]];
