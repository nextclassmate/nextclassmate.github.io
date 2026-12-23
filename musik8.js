/* Musik 8: Lieder, Echo und Begleiten für alle Instrumente, Schlagfläche für Gitarre und Ukulele,
   Schlagzeug mit genauem Takt und Rhythmusspiel, Zeichnungen, mehr Lieder und Fragen */
'use strict';

/* --- Zeichnungen der Instrumente --- */
const M8_ART = {
  gitarre: '<path d="M96 60l36-36 8 8-36 36z" fill="#5b3418"/><path d="M130 20l14-6 8 8-6 14z" fill="#3b2210"/><path d="M104 56c10 10 6 22-2 26-6 4-4 10-6 18-4 16-24 24-42 8S36 70 52 66c8-2 14 0 18-6 4-8 18-20 34-4z" fill="#d9883a"/><path d="M104 56c10 10 6 22-2 26-6 4-4 10-6 18-4 16-24 24-42 8" fill="none" stroke="#8f4f18" stroke-width="3"/><circle cx="81" cy="80" r="9" fill="#3b2210"/><path d="M58 98l8 8" stroke="#3b2210" stroke-width="5" stroke-linecap="round"/><path d="M62 100L140 24M65 104L144 28" stroke="#f6e7c8" stroke-width="1"/>',
  ukulele: '<path d="M100 58l28-28 7 7-28 28z" fill="#6b3f1c"/><path d="M126 26l12-6 8 8-6 12z" fill="#4a2a12"/><path d="M108 56c8 8 4 17-2 21-5 3-3 8-5 14-4 13-20 18-34 5S55 66 67 63c7-1 11 0 14-5 4-7 16-14 27-2z" fill="#2fa3b5"/><path d="M108 56c8 8 4 17-2 21-5 3-3 8-5 14-4 13-20 18-34 5" fill="none" stroke="#176877" stroke-width="3"/><circle cx="90" cy="75" r="7" fill="#123c44"/><path d="M71 89l7 7" stroke="#123c44" stroke-width="4" stroke-linecap="round"/><path d="M74 90L132 32M77 93L135 35" stroke="#fff" stroke-width="1"/>',
  geige: '<path d="M92 60l34-34 7 7-34 34z" fill="#1d1512"/><path d="M124 24q4-10 13-7 7 5 0 10-6 2-6-2" fill="none" stroke="#5a2d10" stroke-width="5"/><path d="M96 56c12 4 12 14 4 18 2 6 10 8 4 20-6 14-20 16-28 24-10 10-26 6-32-4s-6-22 4-32c8-8 10-20 24-26 12-6 14 2 20 4 4-8 0-6 4-4z" fill="#b5541f"/><path d="M60 92q8-2 8 8M78 74q-2 8 8 8" stroke="#3a1908" stroke-width="3" fill="none"/><path d="M58 104L130 28" stroke="#f0dcc0" stroke-width="1.4"/><path d="M28 60L122 112" stroke="#6b3a18" stroke-width="3"/><path d="M29 64L120 114" stroke="#f3ead8" stroke-width="1.6"/>',
  cello: '<path d="M86 10h8v48h-8z" fill="#1d1512"/><path d="M90 6q-8-4-8 3t8 5" fill="none" stroke="#5a2d10" stroke-width="4"/><path d="M90 44c18 0 24 8 20 20-2 8-6 8-4 14 2 4 10 8 10 18 0 14-12 18-26 18s-26-4-26-18c0-10 8-14 10-18 2-6-2-6-4-14-4-12 2-20 20-20z" fill="#8c3b17"/><path d="M78 74q-5 6 0 14M102 74q5 6 0 14" stroke="#2c1006" stroke-width="3" fill="none"/><path d="M80 98h20" stroke="#2c1006" stroke-width="3"/><path d="M88 14V100M92 14V100" stroke="#f0dcc0" stroke-width="1"/><path d="M90 114v12" stroke="#777" stroke-width="3"/><path d="M50 70L136 84" stroke="#6b3a18" stroke-width="3"/>',
  floete: '<g transform="rotate(-38 90 64)"><rect x="20" y="54" width="140" height="19" rx="9" fill="#d29a57"/><rect x="20" y="54" width="34" height="19" rx="9" fill="#9d6428"/><rect x="138" y="52" width="24" height="23" rx="7" fill="#9d6428"/><path d="M44 58h9v6h-9z" fill="#3a200c"/><path d="M26 58H158" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><g fill="#3a200c"><circle cx="70" cy="63" r="3.6"/><circle cx="82" cy="63" r="3.6"/><circle cx="94" cy="63" r="3.6"/><circle cx="106" cy="63" r="3.6"/><circle cx="118" cy="63" r="3.6"/><circle cx="130" cy="63" r="3.2"/></g></g>',
  trompete: '<path d="M22 58h92" stroke="#e0a92a" stroke-width="7" stroke-linecap="round"/><path d="M110 58q22-2 38-26v56q-16-26-38-28z" fill="#f0bf45"/><ellipse cx="148" cy="60" rx="6" ry="28" fill="#a87412"/><path d="M50 58v22q0 14 14 14h30q14 0 14-14V58" fill="none" stroke="#d1961c" stroke-width="7"/><g fill="#f5d27a" stroke="#a87412" stroke-width="2"><rect x="62" y="44" width="10" height="44" rx="4"/><rect x="76" y="44" width="10" height="44" rx="4"/><rect x="90" y="44" width="10" height="44" rx="4"/></g><path d="M64 38h6M78 38h6M92 38h6" stroke="#a87412" stroke-width="7" stroke-linecap="round"/><path d="M14 52v12l10-4v-4z" fill="#d1961c"/>',
  xylo: ['#e0483e', '#ee8a2b', '#e9bd2c', '#4bab59', '#2fa3b5', '#3f72d8', '#8a57c9'].map((c, i) => `<rect x="${22 + i * 20}" y="${26 + i * 4}" width="16" height="${76 - i * 8}" rx="4" fill="${c}"/><circle cx="${30 + i * 20}" cy="${36 + i * 4}" r="2" fill="#0006"/><circle cx="${30 + i * 20}" cy="${92 - i * 4}" r="2" fill="#0006"/>`).join('') + '<path d="M60 118L104 66M134 116L112 70" stroke="#7a5230" stroke-width="4" stroke-linecap="round"/><circle cx="105" cy="65" r="8" fill="#d8443a"/><circle cx="111" cy="68" r="8" fill="#3f72d8" opacity=".9"/>',
  harfe: '<path d="M52 112V22q14-14 34 0t48-8" fill="none" stroke="#b9791f" stroke-width="9" stroke-linecap="round"/><path d="M52 112Q104 104 134 16" fill="none" stroke="#9c6112" stroke-width="12" stroke-linecap="round"/><g stroke-width="1.8"><path d="M64 22V106M80 20V100M88 24V95M96 26V88M112 22V72" stroke="#d9c9a4"/><path d="M72 18V103M120 18V58" stroke="#d8443a"/><path d="M104 25V80" stroke="#3f72d8"/></g><path d="M40 116h40" stroke="#9c6112" stroke-width="9" stroke-linecap="round"/>',
  pan: Array.from({ length: 9 }, (_, i) => `<rect x="${28 + i * 14}" y="26" width="12.5" height="${88 - i * 7}" rx="6" fill="${i % 2 ? '#c8bd62' : '#b5a94b'}"/><ellipse cx="${34.2 + i * 14}" cy="28" rx="6" ry="3" fill="#4a4414"/>`).join('') + '<path d="M26 48H156" stroke="#8a3f1d" stroke-width="8"/><path d="M26 48H156" stroke="#e8c98a" stroke-width="1.5" stroke-dasharray="5 5"/>',
  klavier: '<path d="M22 36h136v14H22z" fill="#2a2d3a"/><path d="M22 50h136v52H22z" fill="#fff"/><path d="M41.400 50V102M60.800 50V102M80.200 50V102M99.700 50V102M119 50V102M138.500 50V102" stroke="#c5c8d2" stroke-width="2"/><path d="M35 50h12v31H35zM54.500 50h12v31h-12zM93.500 50h12v31h-12zM113 50h12v31h-12zM132.500 50h12v31h-12z" fill="#1d1f29"/><path d="M22 36h136v66H22z" fill="none" stroke="#2a2d3a" stroke-width="4"/>',
  drums: '<ellipse cx="90" cy="88" rx="30" ry="30" fill="#c23b45"/><ellipse cx="90" cy="88" rx="24" ry="24" fill="#f5efe2"/><path d="M44 58h34v18H44zM102 58h34v18h-34z" fill="#c23b45"/><ellipse cx="61" cy="58" rx="17" ry="6" fill="#f5efe2"/><ellipse cx="119" cy="58" rx="17" ry="6" fill="#f5efe2"/><path d="M34 34V114M146 34V114" stroke="#8d94a0" stroke-width="3"/><ellipse cx="34" cy="34" rx="22" ry="5" fill="#e4b640"/><ellipse cx="146" cy="34" rx="22" ry="5" fill="#e4b640"/><path d="M58 22L84 54M124 20L100 54" stroke="#b98a55" stroke-width="4" stroke-linecap="round"/>',
};
function m8Art(k) { return M8_ART[k] ? f8Svg(`<svg viewBox="0 0 180 130" aria-hidden="true">${M8_ART[k]}</svg>`, 'm8-art') : null; }

/* --- Mehr Lieder, alle gemeinfrei --- */
if (typeof SONGS !== 'undefined') SONGS.push(
  { id: 'summ', name: 'Summ, summ, summ', lvl: 1, tempo: 100, notes: "g' f' e'/2 | d'/8 e'/8 f'/8 d'/8 c'/2 | e'/8 f'/8 g'/8 e'/8 d'/8 e'/8 f'/8 d'/8 | e'/8 f'/8 g'/8 e'/8 d'/8 e'/8 f'/8 d'/8 | g' f' e'/2 | d'/8 e'/8 f'/8 d'/8 c'/2" },
  { id: 'saints', name: 'When the Saints Go Marching In', lvl: 2, tempo: 130, notes: "r c' e' f' | g'/1 | r c' e' f' | g'/1 | r c' e' f' | g'/2 e'/2 | c'/2 e'/2 | d'/1 | r e' e' d' | c'/2. c' | e'/2 g' g' | f'/1 | r e' e' f' | g'/2 e'/2 | c'/2 d'/2 | c'/1" },
  { id: 'macdonald', name: 'Old MacDonald', lvl: 1, tempo: 125, notes: "c'' c'' c'' g' | a' a' g'/2 | e'' e'' d'' d'' | c''/2. g' | c'' c'' c'' g' | a' a' g'/2 | e'' e'' d'' d'' | c''/1" },
  { id: 'amazing', name: 'Amazing Grace', lvl: 2, tempo: 84, notes: "g | c'/2 e'/8 c'/8 | e'/2 d' | c'/2 a | g/2 g | c'/2 e'/8 c'/8 | e'/2 d' | g'/2. | e'/2 g' | g'/2 e'/8 c'/8 | e'/2 d' | c'/2 a | g/2 g | c'/2 e'/8 c'/8 | e'/2 d' | c'/2." },
  { id: 'auld', name: 'Auld Lang Syne (Silvester)', lvl: 3, tempo: 92, notes: "g | c'. c'/8 c' e' | d'. c'/8 d' e' | c'. c'/8 e' g' | a'/2. a' | g'. e'/8 e' c' | d'. c'/8 d' e' | c'. a/8 a g | c'/1" },
  { id: 'tannenbaum', name: 'O Tannenbaum', lvl: 3, tempo: 90, notes: "g/8 | c'/8. c'/16 c' d'/8 | e'/8. e'/16 e' e'/8 | d'/8 e'/8 f' h | d' c' g'/8 | g'/8 e'/8 a' g'/8 | g'/8 f'/8 f' f'/8 | f'/8 d'/8 g' f'/8 | f'/8 e'/8 e' g/8 | c'/8. c'/16 c' d'/8 | e'/8. e'/16 e' e'/8 | d'/8 e'/8 f' h | d' c'" });

/* ===================== Aufgaben an jedem Instrument ===================== */
const m8T = { mode: 'frei', hit: null, timers: [] };
function m8OnHit(m, slide) { m8T.hit?.(m, slide); }
const m8Clear = () => { m8T.timers.forEach(clearTimeout); m8T.timers = []; m8T.hit = null; m8T.stop?.(); m8T.stop = null; };
const m8Later = (card, f, ms) => { m8T.timers.push(setTimeout(() => { if (card.isConnected) f(); }, ms)); };
// Lied so verschieben, dass alle Töne auf dem Instrument liegen
function m8Fit(def, s) {
  const pool = def.pool(), ok = new Set(pool), mid = (Math.min(...pool) + Math.max(...pool)) / 2;
  let items; try { items = parseWritten(s.notes); } catch (e) { return null; }
  const n = items.filter((x) => x.m), avg = n.reduce((a, x) => a + x.m, 0) / n.length;
  const by = [0, 12, -12, 24, -24, 5, -7, 7, -5, 17, -19, 19, -17].filter((d) => n.every((x) => ok.has(x.m + d))).sort((a, b) => (a % 12 !== 0) - (b % 12 !== 0) || Math.abs(avg + a - mid) - Math.abs(avg + b - mid))[0];
  if (by == null) return null;
  let t = 0; const out = [];
  for (const x of items) { if (x.bar) continue; const len = 4 / x.dur * (x.dot ? 1.5 : 1); if (x.m) out.push({ m: x.m + by, t, len }); t += len; }
  return out;
}
function m8Tasks(def, play) {
  m8Clear();
  const id = mi3.cur, box = el('div', { class: 'm8-task' }), bar = el('div', { class: 'segmented m8-modes', role: 'tablist' });
  const MODES = [['frei', 'Frei spielen'], ['lied', 'Lieder'], ['echo', 'Echo'], ['find', 'Töne finden']]; if (def.chords) MODES.splice(2, 0, ['band', 'Begleiten']);
  if (!MODES.some(([k]) => k === m8T.mode)) m8T.mode = 'frei';
  const show = () => {
    m8Clear(); mi3Ex.on = false; mi3Ex.done = false; def.ui?.clearHint?.(); play.hidden = m8T.mode === 'band'; requestAnimationFrame(() => bar.parentElement?.classList.toggle('m8-busy', m8T.mode !== 'frei'));
    bar.replaceChildren(...MODES.map(([k, n]) => el('button', { role: 'tab', class: k === m8T.mode ? 'active' : '', 'aria-selected': k === m8T.mode ? 'true' : 'false', onclick: () => { m8T.mode = k; show(); } }, n)));
    const on = bar.querySelector('.active'); requestAnimationFrame(() => { bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2; });
    f8Put(box, { lied: () => m8Song(def, id), echo: () => m8Echo(def, id), band: () => m8Band(def, id), find: () => mi3ExCard(def) }[m8T.mode]?.());
  };
  show(); return [bar, box, play];
}

/* --- Lieder: Noten laufen als Band, der nächste Ton leuchtet auf dem Instrument --- */
function m8Song(def, id) {
  const card = f8Card('m8-song'), list = SONGS.map((s) => [s, m8Fit(def, s)]).filter(([, n]) => n); let s = null;
  if (!list.length) return f8Put(card, el('p', {}, 'Für dieses Instrument gibt es noch keine Lieder.')), card;
  const menu = () => { m8Clear(); def.ui?.clearHint?.(); s = null; f8Put(card, f8Head('Lieder', 'Der nächste Ton leuchtet auf dem Instrument. Du bestimmst das Tempo.'), el('div', { class: 'm8-list' }, list.map(([x, n]) => { const b = f8Load(`best.mus-${id}-${x.id}`, 0); return el('button', { onclick: () => start(x, n) }, el('span', {}, el('b', {}, x.name), el('small', {}, `${['', 'Leicht', 'Mittel', 'Schwer'][x.lvl]} · ${n.length} Töne`)), el('i', { 'aria-label': `${b} von 3 Sternen` }, '★'.repeat(b), el('u', {}, '★'.repeat(3 - b)))); }))); };
  const band = () => { const lo = Math.min(...s.n.map((x) => x.m)), hi = Math.max(...s.n.map((x) => x.m)), W = 46; return el('div', { class: 'm8-band' }, el('div', { class: 'm8-run', style: `width:${(s.n.at(-1).t + s.n.at(-1).len) * W + 400}px` }, s.n.map((x) => el('i', { style: `left:${x.t * W}px;width:${Math.max(20, x.len * W - 4)}px;top:${8 + (1 - (x.m - lo) / Math.max(1, hi - lo)) * 78}px` }, x.len >= 1 ? mi3Short(x.m) : '')))); };
  const mark = (i) => { const r = card.querySelector('.m8-run'), k = r?.children; if (!k) return; [...k].forEach((c, j) => { c.className = j < i ? 'ok' : j === i ? 'now' : ''; }); const x = s.n[Math.min(i, s.n.length - 1)]; r.style.transform = `translateX(${80 - x.t * 46}px)`; const c = card.querySelector('.f8-chip'); if (c) c.textContent = `${Math.min(i + 1, s.n.length)}/${s.n.length}`; };
  const hint = () => { if (s && s.tip && s.i < s.n.length) def.ui?.hint?.(s.n[s.i].m); };
  const start = (x, n) => {
    m8Clear(); s = { x, n, i: 0, miss: 0, tip: true };
    const fb = el('p', { class: 'geo-fb' }, 'Spiel den ersten Ton.');
    f8Put(card, f8Head(x.name, null, `1/${n.length}`), band(), fb, el('div', { class: 'row gap wrap' }, el('button', { class: 'btn', onclick: () => listen() }, 'Anhören'), el('button', { class: 'btn', onclick: (e) => { s.tip = !s.tip; e.currentTarget.textContent = s.tip ? 'Tipps aus' : 'Tipps an'; def.ui?.clearHint?.(); hint(); } }, 'Tipps aus'), el('button', { class: 'btn', onclick: menu }, 'Anderes Lied')));
    mark(0); hint();
    m8T.hit = (m, slide) => {
      if (!s || s.busy || s.i >= s.n.length) return;
      if (m === s.n[s.i].m) { s.i++; fb.textContent = ''; def.ui?.clearHint?.(); mark(s.i); if (s.i >= s.n.length) { m8T.hit = null; m8Later(card, end, 700); } else m8Later(card, hint, 90); } else if (!slide) { s.miss++; fb.className = 'geo-fb bad'; fb.textContent = `Das war ${mi3Name(m)}, gesucht ist ${mi3Name(s.n[s.i].m)}.`; }
    };
  };
  const listen = () => { m8T.timers.forEach(clearTimeout); m8T.timers = []; s.busy = true; const q = 60000 / s.x.tempo; s.n.forEach((x, i) => m8Later(card, () => { def.sound(x.m); mark(i); }, x.t * q)); m8Later(card, () => { s.busy = false; mark(s.i); hint(); }, (s.n.at(-1).t + s.n.at(-1).len) * q + 200); };
  const end = () => { const st = s.miss === 0 && s.tip === false ? 3 : s.miss <= 1 ? 3 : s.miss <= 5 ? 2 : 1, { x, n, miss } = s; f8Put(card, f8Head(x.name), f8Done({ key: `mus-${id}-${x.id}`, label: `${x.name} (${def.name})`, stars: st, big: miss ? `${miss}` : 'Perfekt', unit: miss ? (miss === 1 ? 'falscher Ton' : 'falsche Töne') : '', score: null, again: () => start(x, n), extra: [el('button', { class: 'btn', onclick: menu }, 'Alle Lieder')] })); if (st > f8Load(`best.mus-${id}-${x.id}`, 0)) f8Store(`best.mus-${id}-${x.id}`, st); };
  menu(); return card;
}

/* --- Echo: Tonfolge hören und nachspielen, jede Runde ein Ton mehr --- */
function m8Echo(def, id) {
  const card = f8Card('m8-echo'), all = def.pool(), a = Math.max(0, Math.floor(all.length / 2) - 2), pool = all.slice(a, a + 5); let s = null;
  const dots = () => el('div', { class: 'm8-dots' }, s.q.map((_, i) => el('i', { class: i < s.i ? 'on' : '' })));
  const start = () => { s = { q: [], i: 0 }; more(); };
  const more = () => { let m; do m = f8Pick(pool); while (s.q.length > 1 && m === s.q.at(-1) && m === s.q.at(-2)); s.q.push(m); listen(); };
  const listen = () => {
    m8T.hit = null; s.i = 0; const gap = Math.max(380, 760 - s.q.length * 32); f8Put(card, f8Head('Echo', 'Hör zu und merk dir die Töne.', `Runde ${s.q.length}`), dots());
    s.q.forEach((m, i) => { m8Later(card, () => { def.sound(m); def.ui?.clearHint?.(); def.ui?.hint?.(m); card.querySelectorAll('.m8-dots i')[i]?.classList.add('now'); }, 500 + i * gap); m8Later(card, () => { def.ui?.clearHint?.(); card.querySelectorAll('.m8-dots i')[i]?.classList.remove('now'); }, 500 + i * gap + gap * 0.7); });
    m8Later(card, turn, 550 + s.q.length * gap);
  };
  const turn = () => {
    f8Put(card, f8Head('Echo', 'Jetzt du: Spiel die Folge nach.', `Runde ${s.q.length}`), dots(), el('button', { class: 'btn', onclick: () => { s.used = true; listen(); } }, 'Noch einmal hören'));
    m8T.hit = (m, slide) => { if (m === s.q[s.i]) { s.i++; card.querySelector('.m8-dots').replaceWith(dots()); if (s.i >= s.q.length) { m8T.hit = null; f8Snd('point'); m8Later(card, more, 800); } } else if (!slide) { m8T.hit = null; def.ui?.hint?.(s.q[s.i]); const n = s.q.length - 1; m8Later(card, () => { def.ui?.clearHint?.(); f8Put(card, f8Head('Echo'), f8Done({ key: `mus-echo-${id}`, label: `Echo (${def.name})`, stars: n >= 8 ? 3 : n >= 5 ? 2 : n >= 3 ? 1 : 0, big: n, unit: n === 1 ? 'Ton gemerkt' : 'Töne gemerkt', score: n, again: start })); }, 900); } };
  };
  f8Put(card, f8Head('Echo', `Das Instrument spielt dir Töne vor, du spielst sie nach. Es kommen nur fünf Töne vor: ${pool.map(mi3Short).join(', ')}.`), el('button', { class: 'btn primary', onclick: start }, 'Los geht’s')); return card;
}

/* --- Schlagfläche: Akkord wählen und quer über die Saiten streichen --- */
function m8Diagram(def, shape) {
  const n = def.strings.length, X = (i) => 14 + i * (72 / (n - 1)), top = 20;
  return `<svg viewBox="0 0 100 108" aria-hidden="true"><path d="M14 ${top}H86" stroke="currentColor" stroke-width="5"/>${[1, 2, 3, 4].map((f) => `<path d="M14 ${top + f * 20}H86" stroke="currentColor" stroke-opacity=".35" stroke-width="1.6"/>`).join('')}${shape.map((f, i) => `<path d="M${X(i)} ${top}V100" stroke="currentColor" stroke-opacity=".6" stroke-width="1.6"/>${f < 0 ? `<path d="M${X(i) - 4} 6l8 8M${X(i) + 4} 6l-8 8" stroke="currentColor" stroke-width="2"/>` : f === 0 ? `<circle cx="${X(i)}" cy="10" r="4" fill="none" stroke="currentColor" stroke-width="2"/>` : `<circle cx="${X(i)}" cy="${top + f * 20 - 10}" r="7.5" fill="var(--accent)"/>`}`).join('')}</svg>`;
}
function m8Strum(def, neck, { only, onStrum } = {}) {
  const id = mi3.cur, names = (only || Object.keys(def.chords)).filter((k) => def.chords[k]), box = el('div', { class: 'm8-strum', style: `--c:${def.col}` }), dia = el('div', { class: 'm8-dia' }), tip = el('p', { class: 'muted small' });
  let cur = names[0];
  const n = def.strings.length, lines = def.strings.map((_, i) => el('i', { style: `top:${(i + 0.5) / n * 100}%;--w:${n - i > 3 ? 4 : n - i > 1 ? 3 : 2}px` })), pad = el('div', { class: 'm8-pad', role: 'button', tabindex: '0', 'aria-label': 'Schlagfläche: über die Saiten streichen', onkeydown: (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); full(); } } }, lines);
  const pluck = (i, vol, delay = 0) => { const f = def.chords[cur][0][i]; if (f < 0) return; mi3Pluck(def.strings[i] + f, id, delay, `${id}${i}`, vol); setTimeout(() => mi3Flash(lines[i], 'vib', 450), delay * 1000); };
  const full = (up) => { const l = def.strings.map((_, i) => i); if (up) l.reverse(); l.forEach((i, k) => pluck(i, 0.85, k * 0.018)); onStrum?.(cur); buzz?.(6); };
  const bar = el('div', { class: 'mi3-chords' });
  const set = (k, play) => { cur = k; bar.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.k === k)); dia.innerHTML = m8Diagram(def, def.chords[k][0]); if (!only) { tip.textContent = `${k}: ${def.chords[k][1]}`; neck?.showChord(def.chords[k][0]); } if (play) full(); };
  bar.append(...names.map((k) => el('button', { class: 'mi3-chord', 'data-k': k, onpointerdown: (e) => { e.preventDefault(); set(k, true); }, onclick: (e) => { if (!e.detail) set(k, true); } }, k)));
  const P = new Map(), at = (e) => { const r = pad.getBoundingClientRect(); return (e.clientY - r.top) / r.height * n - 0.5; };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } const y = at(e); P.set(e.pointerId, { y, t: e.timeStamp, dir: 0 }); const near = Math.round(y); if (near >= 0 && near < n && Math.abs(near - y) < 0.3) { pluck(near, 0.8); P.get(e.pointerId).skip = near; } });
  pad.addEventListener('pointermove', (e) => { const p = P.get(e.pointerId); if (!p) return; for (const v of e.getCoalescedEvents?.() || [e]) { const y = at(v), d = Math.sign(y - p.y); if (!d) continue; const sp = Math.abs(y - p.y) / Math.max(1, v.timeStamp - p.t), vol = Math.max(0.35, Math.min(1, 0.4 + sp * 14)); const hits = []; for (let i = 0; i < n; i++) if ((p.y - i) * (y - i) <= 0 && p.y !== i) hits.push(i); if (d < 0) hits.reverse(); if (hits.length && d !== p.dir) { p.dir = d; onStrum?.(cur); buzz?.(5); } hits.forEach((i) => { if (p.skip === i) { p.skip = null; return; } pluck(i, vol); }); p.y = y; p.t = v.timeStamp; } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => pad.addEventListener(ev, (e) => P.delete(e.pointerId)));
  f8Put(box, only ? null : el('h3', {}, 'Akkorde schlagen'), bar, el('div', { class: 'm8-row' }, dia, pad), tip);
  mi3Warm(names.flatMap((k) => def.chords[k][0].map((f, i) => (f < 0 ? null : def.strings[i] + f)).filter((x) => x != null)), id);
  set(cur); if (!only) { neck?.clearHint(); tip.textContent = 'Wähle einen Akkord und streich quer über die Saiten, nach unten oder nach oben. Kreuz heißt: Diese Saite klingt nicht mit.'; }
  return Object.assign(box, { set });
}

/* --- Begleiten: im Takt den richtigen Akkord schlagen --- */
const M8_PROG = { gitarre: [['Vier Akkorde für hundert Lieder', ['G', 'D', 'Em', 'C']], ['Pop-Klassiker', ['C', 'G', 'Am', 'Em']], ['Traurig schön', ['Am', 'Dm', 'E', 'Am']], ['Blues-Gefühl', ['A', 'D', 'E', 'A']]], ukulele: [['Am Strand', ['C', 'Am', 'F', 'G']], ['Pop-Klassiker', ['C', 'G', 'Am', 'F']], ['Lagerfeuer', ['F', 'C', 'G', 'C']], ['Nachdenklich', ['Am', 'F', 'C', 'G']]] };
const m8Lat = () => Math.min(0.25, (actx?.outputLatency || actx?.baseLatency || 0));
function m8Band(def, id) {
  const card = f8Card('m8-bandplay'), s = { p: 0, bpm: 80, lvl: 2 };
  const setup = () => { m8Clear(); f8Put(card, f8Head('Begleiten', 'Das Schlagzeug gibt den Takt. Schlag immer den Akkord an, der dran ist, genau auf den Schlag.'), el('div', { class: 'm8-list' }, M8_PROG[id].map(([n, c], i) => el('button', { class: i === s.p ? 'on' : '', onclick: () => { s.p = i; setup(); } }, el('span', {}, el('b', {}, n), el('small', {}, c.join('  ')))))), el('div', { class: 'row gap wrap' }, el('div', { class: 'segmented' }, [[66, 'Langsam'], [80, 'Mittel'], [104, 'Schnell']].map(([b, n]) => el('button', { class: s.bpm === b ? 'active' : '', onclick: () => { s.bpm = b; setup(); } }, n))), el('div', { class: 'segmented' }, [[2, '2 Schläge'], [4, '4 Schläge']].map(([b, n]) => el('button', { class: s.lvl === b ? 'active' : '', onclick: () => { s.lvl = b; setup(); } }, n)))), el('button', { class: 'btn primary', onclick: run }, 'Los geht’s')); };
  const run = () => {
    m8Clear(); mi3Ctx(); const seq = [...M8_PROG[id][s.p][1], ...M8_PROG[id][s.p][1]], q = 60 / s.bpm, t0 = actx.currentTime + 0.4 + 4 * q, N = seq.length * 4, tg = []; for (let b = 0; b < N; b += 4 / s.lvl) tg.push({ t: t0 + b * q, c: seq[b >> 2], d: null });
    const big = el('b', { class: 'm8-now' }, '4'), nx = el('span', { class: 'muted' }), fb = el('p', { class: 'geo-fb m8-fb' }, ''), dots = el('div', { class: 'm8-dots' }, [0, 1, 2, 3].map(() => el('i'))), bars = el('div', { class: 'm8-bars' }, seq.map((c) => el('span', {}, c)));
    const pad = m8Strum(def, null, { only: [...new Set(seq)], onStrum: (c) => { const now = actx.currentTime - m8Lat(), x = tg.filter((k) => k.d == null).sort((a, b) => Math.abs(a.t - now) - Math.abs(b.t - now))[0]; if (!x || Math.abs(x.t - now) > 0.2) return; const d = now - x.t; if (c !== x.c) { fb.className = 'geo-fb m8-fb bad'; fb.textContent = `Hier kommt ${x.c}.`; return; } x.d = d; const a = Math.abs(d); fb.className = 'geo-fb m8-fb ok'; fb.textContent = a < 0.06 ? 'Perfekt!' : d < 0 ? 'Gut, etwas zu früh.' : 'Gut, etwas zu spät.'; } });
    f8Put(card, f8Head(M8_PROG[id][s.p][0]), bars, el('div', { class: 'm8-head' }, big, el('div', {}, dots, nx)), fb, pad, el('button', { class: 'btn', onclick: setup }, 'Abbrechen'));
    let next = -4, last = null; const tick = () => { if (!card.isConnected) return stop(); while (next < N && t0 + next * q < actx.currentTime + 0.15) { const t = t0 + next * q; if (next < 0) metClick(t, next === -4); else { playDrum(next % 2 ? 'snare' : 'kick', t); playDrum('hihat', t); playDrum('hihat', t + q / 2); } next++; } const b = Math.floor((actx.currentTime - m8Lat() - t0) / q); if (b !== last && b >= -4) { last = b; const k = ((b % 4) + 4) % 4; [...dots.children].forEach((x, i) => x.classList.toggle('on', i === k)); const br = b >> 2; big.textContent = b < 0 ? String(-b) : seq[br] || ''; nx.textContent = b < 0 ? `Gleich: ${seq[0]}` : seq[br + 1] ? `Danach: ${seq[br + 1]}` : 'Letzter Takt'; [...bars.children].forEach((x, i) => { x.className = i === br ? 'now' : i < br ? 'ok' : ''; }); if (b >= N) { stop(); end(); } } };
    const iv = setInterval(tick, 25), stop = () => clearInterval(iv); m8T.stop = stop;
    const end = () => { const h = tg.filter((x) => x.d != null), pf = h.filter((x) => Math.abs(x.d) < 0.06).length, pc = Math.round((h.length * 0.7 + pf * 0.3) / tg.length * 100); f8Put(card, f8Head('Begleiten'), f8Done({ key: `mus-band-${id}`, label: `Begleiten (${def.name})`, stars: pc >= 85 ? 3 : pc >= 65 ? 2 : pc >= 40 ? 1 : 0, big: pc, unit: '%', score: pc, again: run, lines: [`${h.length} von ${tg.length} Schlägen getroffen, ${pf} davon perfekt.`], extra: [el('button', { class: 'btn', onclick: setup }, 'Andere Akkorde')] })); };
  };
  setup(); return card;
}

/* ===================== Schlagzeug ===================== */
const M8_BEATS = { Rock: ['x...x...x...x...', '....x.......x...', 'x.x.x.x.x.x.x.x.', ''], Pop: ['x.....x.x.......', '....x.......x...', 'x.x.x.x.x.x.x.x.', '............x...'], Disco: ['x...x...x...x...', '....x.......x...', '..x...x...x...x.', ''], 'Hip-Hop': ['x.....xx..x.....', '....x.......x..x', 'x.x.x.x.x.x.x.xx', ''], Reggae: ['........x.......', '........x.......', 'x.x.x.x.x.x.x.x.', ''], Funk: ['x..x..x...x.....', '....x..x.x..x...', 'xxxxxxxxxxxxxxxx', ''] };
const M8_TR = ['kick', 'snare', 'hihat', 'clap'];
const m8Grid = (n) => Object.fromEntries(M8_TR.map((k, i) => [k, Array.from({ length: 16 }, (_, j) => (M8_BEATS[n][i][j] === 'x' ? 1 : 0))]));
const M8_PADC = { kick: '#c23b45', snare: '#e07f2d', hihat: '#d1a21c', open: '#8d9a2f', clap: '#2f9a68', tom: '#2f8fb0', crash: '#4a6fd0', cow: '#8a57c0' };
const m8Pad = (k, n, f) => el('button', { class: 'mus-pad m8-drum', style: `--c:${M8_PADC[k]}`, onpointerdown: (e) => { e.preventDefault(); playDrum(k); f?.(k); mi3Flash(e.currentTarget, 'hit', 180); buzz?.(5); }, onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); playDrum(k); f?.(k); } } }, n);
function m8Drums() {
  const card = el('div', { class: 'card mus-drums f8-card' }), B = MUS_BEAT; let mode = 'frei', raf = 0, iv = 0;
  const halt = () => { clearInterval(iv); clearInterval(B.timer); cancelAnimationFrame(raf); B.on = false; };
  const seg = () => el('div', { class: 'segmented' }, [['frei', 'Pads und Beat'], ['spiel', 'Rhythmus-Spiel']].map(([k, n]) => el('button', { class: mode === k ? 'active' : '', onclick: () => { halt(); mode = k; draw(); } }, n)));
  const play = () => { mi3Ctx(); B.on = true; B.step = 0; let t = actx.currentTime + 0.08; B.timer = setInterval(() => { if (!card.isConnected || currentView !== 'music') return halt(); while (t < actx.currentTime + 0.12) { const st = B.step; for (const k of Object.keys(B.grid)) if (B.grid[k][st]) playDrum(k, t); setTimeout(() => { if (B.on) card.querySelectorAll('.mus-cell').forEach((c, i) => c.classList.toggle('now', i % 16 === st)); }, Math.max(0, (t + m8Lat() - actx.currentTime) * 1000)); B.step = (st + 1) % 16; t += 15 / B.bpm; } }, 25); };
  const draw = () => {
    if (mode === 'spiel') return game();
    const same = (n) => { const g = m8Grid(n); return M8_TR.every((k) => g[k].join() === B.grid[k].map((x) => (x ? 1 : 0)).join()); };
    const btn = el('button', { class: 'btn primary', onclick: () => { if (B.on) halt(); else play(); btn.textContent = B.on ? 'Stopp' : 'Beat abspielen'; if (!B.on) card.querySelectorAll('.now').forEach((c) => c.classList.remove('now')); } }, B.on ? 'Stopp' : 'Beat abspielen'), bpm = el('b', {}, `${B.bpm}`);
    f8Put(card, f8Head('Schlagzeug'), seg(), el('div', { class: 'mus-pads' }, MUS_DRUMS.map(([k, , n]) => m8Pad(k, n))), el('div', { class: 'k8-chips' }, Object.keys(M8_BEATS).map((n) => el('button', { class: same(n) ? 'active' : '', onclick: () => { Object.assign(B.grid, m8Grid(n)); draw(); } }, n))),
      el('div', { class: 'mus-seq' }, Object.keys(B.grid).map((k) => el('div', { class: 'mus-row', style: `--c:${M8_PADC[k]}` }, el('span', { class: 'mus-rl' }, MUS_DRUMS.find((d) => d[0] === k)[2]), B.grid[k].map((v, i) => el('button', { class: `mus-cell ${v ? 'on' : ''} ${i % 4 === 0 ? 'beat' : ''}`, 'aria-label': `${k} Schritt ${i + 1}`, 'aria-pressed': v ? 'true' : 'false', onclick: (e) => { B.grid[k][i] = B.grid[k][i] ? 0 : 1; e.currentTarget.classList.toggle('on', !!B.grid[k][i]); e.currentTarget.setAttribute('aria-pressed', B.grid[k][i] ? 'true' : 'false'); if (B.grid[k][i] && !B.on) playDrum(k); } }))))),
      el('label', { class: 'p8-slide' }, el('span', {}, 'Tempo', bpm), el('input', { type: 'range', min: 60, max: 180, step: 2, value: B.bpm, 'aria-label': 'Tempo', oninput: (e) => { B.bpm = +e.target.value; bpm.textContent = B.bpm; } })), el('div', { class: 'row gap wrap' }, btn, el('button', { class: 'btn', onclick: () => { for (const k of Object.keys(B.grid)) B.grid[k].fill(0); draw(); } }, 'Leeren')));
  };
  // Rhythmus-Spiel: Schläge fallen auf die Linie zu
  const G = { beat: 'Rock', lvl: 1 };
  const game = () => f8Put(card, f8Head('Schlagzeug', 'Triff die Pads genau dann, wenn der Schlag die Linie erreicht.'), seg(), el('div', { class: 'k8-chips' }, Object.keys(M8_BEATS).map((n) => { const b = f8Load(`best.mus-dr-${n}`, null); return el('button', { class: n === G.beat ? 'active' : '', onclick: () => { G.beat = n; game(); } }, b != null ? `${n} · ${b} %` : n); })), el('div', { class: 'segmented' }, [[1, 'Bass und Snare'], [2, 'Mit Hi-Hat']].map(([l, n]) => el('button', { class: G.lvl === l ? 'active' : '', onclick: () => { G.lvl = l; game(); } }, n))), el('button', { class: 'btn primary', onclick: run }, 'Los geht’s'));
  const run = () => {
    halt(); mi3Ctx(); const g = m8Grid(G.beat), bpm = G.lvl === 1 ? 84 : 92, s16 = 15 / bpm, t0 = actx.currentTime + 0.5 + 16 * s16, L = G.lvl === 1 ? ['kick', 'snare'] : ['kick', 'snare', 'hihat'], notes = []; for (let b = 0; b < 8; b++) for (let i = 0; i < 16; i++) for (const k of L) if (g[k][i]) notes.push({ k, t: t0 + (b * 16 + i) * s16, r: null });
    const cv = el('canvas', { class: 'm8-lanes' }), fb = el('p', { class: 'geo-fb m8-fb' }, 'Es geht gleich los.'), S = { combo: 0, pts: 0 }, end = t0 + 128 * s16 + 0.4;
    const hit = (k) => { const now = actx.currentTime - m8Lat(), x = notes.filter((n) => n.k === k && n.r == null).sort((a, b) => Math.abs(a.t - now) - Math.abs(b.t - now))[0]; if (!x || Math.abs(x.t - now) > 0.15) { S.combo = 0; return; } const d = Math.abs(x.t - now); x.r = d < 0.05 ? 1 : d < 0.1 ? 0.8 : 0.5; S.combo++; S.pts += x.r; fb.className = 'geo-fb m8-fb ok'; fb.textContent = `${x.r === 1 ? 'Perfekt' : x.r > 0.6 ? 'Gut' : 'Knapp'}${S.combo > 4 ? `, ${S.combo} in Folge` : ''}`; };
    f8Put(card, f8Head(G.beat, null, `${bpm} BPM`), cv, fb, el('div', { class: 'mus-pads m8-game', style: `--k:${L.length}` }, L.map((k) => m8Pad(k, MUS_DRUMS.find((d) => d[0] === k)[2], hit))), el('button', { class: 'btn', onclick: () => { halt(); game(); } }, 'Abbrechen'));
    const c = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
    let st = -16; iv = setInterval(() => { if (!card.isConnected || currentView !== 'music') return halt(); while (st < 128 && t0 + st * s16 < actx.currentTime + 0.15) { const t = t0 + st * s16; if (st < 0) { if (st % 4 === 0) metClick(t, st === -16); } else if (G.lvl === 1 && g.hihat[st % 16]) playDrum('hihat', t); else if (G.lvl === 2 && st % 4 === 0) metClick(t, false); st++; } }, 25);
    const frame = () => {
      if (!card.isConnected || !cv.isConnected) return; const now = actx.currentTime - m8Lat(), W = cv.width, H = cv.height, Y = H - 26 * dpr, V = (H - 26 * dpr) / 1.5, w = W / L.length; c.clearRect(0, 0, W, H);
      for (let b = Math.floor((now - t0) / s16 / 4); b < (now - t0) / s16 / 4 + 5; b++) { const y = Y - (t0 + b * 4 * s16 - now) * V; c.fillStyle = b % 4 ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.24)'; c.fillRect(0, y, W, dpr); }
      L.forEach((k, i) => { if (i) { c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(i * w, 0, dpr, H); } c.strokeStyle = M8_PADC[k]; c.lineWidth = 3 * dpr; c.beginPath(); c.roundRect(i * w + 10 * dpr, Y - 9 * dpr, w - 20 * dpr, 18 * dpr, 9 * dpr); c.stroke(); });
      for (const n of notes) { const d = n.t - now; if (n.r == null && d < -0.15) { n.r = 0; S.combo = 0; } if (d > 1.7 || d < -0.3 || n.r > 0) continue; const i = L.indexOf(n.k), y = Y - d * V; c.globalAlpha = n.r === 0 ? 0.3 : 1; c.fillStyle = M8_PADC[n.k]; c.beginPath(); c.roundRect(i * w + 13 * dpr, y - 7 * dpr, w - 26 * dpr, 14 * dpr, 7 * dpr); c.fill(); c.globalAlpha = 1; }
      if (now < t0) { c.fillStyle = '#fff'; c.font = `800 ${54 * dpr}px system-ui`; c.textAlign = 'center'; c.fillText(String(Math.min(4, Math.ceil((t0 - now) / s16 / 4))), W / 2, H / 2); }
      if (now > end) { halt(); const p = Math.round(S.pts / notes.length * 100); return f8Put(card, f8Head('Rhythmus-Spiel'), seg(), f8Done({ key: `mus-dr-${G.beat}`, label: `Rhythmus ${G.beat}`, stars: p >= 85 ? 3 : p >= 65 ? 2 : p >= 40 ? 1 : 0, big: p, unit: '%', score: p, again: run, lines: [`${notes.filter((n) => n.r).length} von ${notes.length} Schlägen getroffen.`], extra: [el('button', { class: 'btn', onclick: game }, 'Anderer Rhythmus')] })); }
      raf = requestAnimationFrame(frame);
    }; frame();
  };
  draw(); return card;
}
if (typeof musDrumCard === 'function') musDrumCard = m8Drums;

/* ===================== Klavier: wischen und mit der Computertastatur spielen ===================== */
(() => {
  const P = new Map(), key = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#music-main .pk');
  document.addEventListener('pointerdown', (e) => { if (!e.isTrusted) return; const k = e.target.closest?.('#music-main .pk'); if (k) { P.set(e.pointerId, k); try { k.releasePointerCapture(e.pointerId); } catch (x) { /* egal */ } } }, true);
  document.addEventListener('pointermove', (e) => { if (!P.has(e.pointerId)) return; const k = key(e); if (!k || k === P.get(e.pointerId)) return; P.set(e.pointerId, k); k.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 999 })); });
  for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, (e) => P.delete(e.pointerId));
  const MAP = 'awsedftgzhujkolpö';
  document.addEventListener('keydown', (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || typeof currentView === 'undefined' || currentView !== 'music' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]')) return; const i = MAP.indexOf(e.key.toLowerCase()); if (i < 0) return; const b = document.querySelector(`#music-main .pk[data-m="${mus.start + i}"]`); if (b && b.offsetParent) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); });
})();

/* ===================== Mehr Musik-Fragen ===================== */
const M8Q = { mehr: [
  ['Warum klingt eine Geige anders als eine Flöte, obwohl beide denselben Ton spielen?', 'Sie haben verschiedene Obertöne', ['Die Geige ist lauter', 'Die Flöte spielt eine andere Note', 'Holz klingt immer tiefer'], 'Die Mischung der Obertöne nennt man Klangfarbe.'],
  ['Mit wie vielen Schwingungen pro Sekunde klingt der Kammerton a′?', '440 Hertz', ['100 Hertz', '1000 Hertz', '50 Hertz'], 'Danach stimmt sich das Orchester, meist gibt die Oboe den Ton vor.'],
  ['Was passiert mit der Frequenz, wenn ein Ton eine Oktave höher ist?', 'Sie verdoppelt sich', ['Sie halbiert sich', 'Sie bleibt gleich', 'Sie steigt um 12 Hertz'], 'Aus 440 Hertz werden 880 Hertz.'],
  ['Warum spannt man bei einer Gitarre den Kapodaster auf einen Bund?', 'Alle Saiten klingen höher, die Griffe bleiben gleich', ['Damit sie leiser wird', 'Damit die Saiten nicht reißen', 'Als Schmuck'], 'So kann man ein Lied leicht in eine andere Tonart bringen.'],
  ['Welche Töne hat die Standard-Stimmung der Ukulele?', 'G C E A', ['E A D G', 'G D A E', 'C G D A'], 'Eselsbrücke: Gute Clowns Essen Ananas.'],
  ['Wofür steht der Buchstabe „m“ in „Am“?', 'Moll', ['Mittel', 'Melodie', 'Metronom'], 'A ohne „m“ bedeutet A-Dur.'],
  ['Aus welchem Land kommt der Tango?', 'Argentinien', ['Spanien', 'Italien', 'Kuba'], 'Er entstand um 1880 in Buenos Aires und auch in Montevideo.'],
  ['In welcher Stadt entstand der Hip-Hop?', 'New York', ['London', 'Los Angeles', 'Berlin'], 'In der Bronx, auf Partys Anfang der 1970er-Jahre.'],
  ['Aus welcher Musik entwickelte sich der Jazz vor allem?', 'Aus Blues, Ragtime und Spirituals', ['Aus Marschmusik von Bach', 'Aus Techno', 'Aus Schlager'], 'Geburtsort ist New Orleans, um 1900.'],
  ['Woran erkennst du Reggae am besten?', 'Die Gitarre betont die Zwischenschläge', ['An einem Orchester', 'An sehr schnellem Gesang', 'An einem Dreivierteltakt'], 'Reggae kommt aus Jamaika. Berühmt wurde er durch Bob Marley.'],
  ['Was macht ein DJ beim „Beatmatching“?', 'Er gleicht das Tempo zweier Lieder an', ['Er wechselt das Licht', 'Er schreibt neue Texte', 'Er singt mit'], 'So geht ein Lied ohne Bruch ins nächste über.'],
  ['Was ist ein Sample?', 'Ein kurzer Ausschnitt einer Aufnahme, der neu verwendet wird', ['Ein Musiklehrer', 'Eine Tonart', 'Ein Konzertsaal'], 'Dafür braucht man meist die Erlaubnis der Rechteinhaber.'],
  ['Was bedeutet „a cappella“?', 'Gesang ohne Instrumente', ['Sehr laut', 'Nur mit Klavier', 'Im Freien'], 'Wörtlich: „wie in der Kapelle“.'],
  ['Was macht das Pedal rechts am Klavier?', 'Die Töne klingen weiter', ['Es macht alles lauter', 'Es stimmt das Klavier', 'Es wechselt die Tonart'], 'Es hebt die Dämpfer von allen Saiten.'],
  ['Welche Komponistin und Pianistin war mit Robert Schumann verheiratet?', 'Clara Schumann', ['Fanny Hensel', 'Nadia Boulanger', 'Hildegard von Bingen'], 'Sie gab schon mit neun Jahren Konzerte.'],
  ['Welche Komponistin war die Schwester von Felix Mendelssohn Bartholdy?', 'Fanny Hensel', ['Clara Schumann', 'Alma Mahler', 'Maria Anna Mozart'], 'Einige ihrer Lieder erschienen zuerst unter dem Namen ihres Bruders.'],
  ['Was hört man in „Peter und der Wolf“ von Prokofjew, wenn die Ente auftritt?', 'Eine Oboe', ['Eine Pauke', 'Drei Hörner', 'Eine Querflöte'], 'Jede Figur hat ein eigenes Instrument. Der Wolf sind drei Hörner.'],
  ['Was ist ein Leitmotiv?', 'Eine kurze Melodie, die zu einer Person oder Idee gehört', ['Das Logo einer Band', 'Der erste Takt jeder Sinfonie', 'Ein Dirigentenstab'], 'Richard Wagner nutzte sie oft. Heute kennst du sie aus Filmmusik.'],
  ['Wie viele Takte hat das klassische Blues-Schema?', '12', ['8', '16', '32'], 'Es kommt mit drei Akkorden aus.'],
  ['Welche drei Stufen sind die wichtigsten Akkorde einer Tonart?', 'Tonika, Subdominante, Dominante', ['Prime, Sekunde, Terz', 'Alt, Tenor, Bass', 'Forte, Piano, Mezzo'], 'In C-Dur sind das C, F und G.'],
  ['Du hörst zwei Töne gleichzeitig, die sich stark reiben. Wie nennt man das?', 'Dissonanz', ['Konsonanz', 'Resonanz', 'Pause'], 'Oft löst sie sich in einen angenehmen Klang auf, die Konsonanz.'],
  ['Wie lange sollte man Musik über Kopfhörer sehr laut hören?', 'Möglichst gar nicht, das Gehör kann dauerhaft Schaden nehmen', ['So lange man will', 'Mindestens zwei Stunden', 'Nur nachts'], 'Zerstörte Haarzellen im Ohr wachsen nicht nach.'],
  ['Woraus besteht die pentatonische Tonleiter?', 'Aus fünf Tönen', ['Aus sieben Tönen', 'Aus zwölf Tönen', 'Aus drei Tönen'], 'Mit den schwarzen Tasten am Klavier kannst du sie sofort spielen.'],
  ['Wann erschien Beethovens 9. Sinfonie zum ersten Mal auf der Bühne?', '1824', ['1724', '1874', '1924'], 'Beethoven war fast taub und musste sich umdrehen, um den Applaus zu sehen.'],
] };
if (typeof MUS_QS !== 'undefined') MUS_QS.push(...M8Q.mehr);

/* Aktiven Bereich in der Musik-Leiste sichtbar halten */
if (typeof renderMusic === 'function') { const _rm = renderMusic; renderMusic = function () { m8Clear(); _rm(); const t = document.querySelector('#music-main .mus-tabs'), a = t?.querySelector('.active'); if (a) t.scrollLeft = a.offsetLeft - (t.clientWidth - a.offsetWidth) / 2; }; }
