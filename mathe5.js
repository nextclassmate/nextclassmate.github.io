/* Mathe 5: zu jedem Quizthema ein Werkzeug zum Ausprobieren (Baukasten: werkzeug.js) */
'use strict';

/* =====================  RECHNEN  ===================== */
wz({ id: 'kuchen', icon: 'cake-slice', col: 'var(--pink)', name: 'Bruch-Kuchen', sub: 'Schneide den Kuchen und nimm dir Stücke.',
  s: { n: 8, on: [0, 1, 2] },
  ctl: (s, api) => [wzR(api, 'Stücke insgesamt (Nenner)', 'n', 2, 16, 1), wzB('Alles zurücklegen', () => { s.on = []; api.upd(); })],
  view: (s) => {
    s.on = s.on.filter((k) => k < s.n);
    const cx = 210, cy = 158, R = 118, sq = 0.8, h = 34, P = (a, r, dy = 0) => [cx + r * Math.cos(a), cy + r * sq * Math.sin(a) + dy];
    let g = wzV.e(cx, cy + h + 14, 176, 128, 'fill:#0001') + wzV.e(cx, cy + h + 6, 170, 126, 'fill:#fff;stroke:#d7d3de;stroke-width:2') + wzV.e(cx, cy + h + 5, 142, 104, 'fill:none;stroke:#e9e6ef;stroke-width:2');
    const order = Array.from({ length: s.n }, (_, i) => i).sort((a, b) => Math.sin(((a + 0.5) / s.n) * 2 * Math.PI - Math.PI / 2) - Math.sin(((b + 0.5) / s.n) * 2 * Math.PI - Math.PI / 2));
    for (const i of order) {
      const a0 = (i / s.n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / s.n) * 2 * Math.PI - Math.PI / 2, m = (a0 + a1) / 2, on = s.on.includes(i), d = on ? 26 : 0;
      const dx = d * Math.cos(m), dy = d * sq * Math.sin(m) - (on ? 8 : 0), big = a1 - a0 > Math.PI ? 1 : 0;
      const [x0, y0] = P(a0, R), [x1, y1] = P(a1, R), q = (z) => `M${cx},${cy + z} L${x0},${y0 + z} A${R},${R * sq} 0 ${big} 1 ${x1},${y1 + z} Z`;
      // Seitenflächen: Boden, Creme, Boden
      const wall = (z0, z1, col) => {
        let w = '';
        const face = (A, B) => { w += wzV.poly([[A[0], A[1] + z0], [B[0], B[1] + z0], [B[0], B[1] + z1], [A[0], A[1] + z1]], `fill:${col}`); };
        if (Math.cos(a0) < 0.02) face([cx, cy], [x0, y0]); if (Math.cos(a1) > -0.02) face([cx, cy], [x1, y1]);
        w += wzV.p(`M${x0},${y0 + z0} A${R},${R * sq} 0 ${big} 1 ${x1},${y1 + z0} L${x1},${y1 + z1} A${R},${R * sq} 0 ${big} 0 ${x0},${y0 + z1} Z`, `fill:${col}`);
        return w;
      };
      const st = P(m, R * 0.66), cr = 1.5 * Math.min(1, 7 / s.n);
      g += `<g data-k="${i}" transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})" style="transition:transform .25s"><title>Stück ${i + 1}</title>${wzV.p(q(h), 'fill:#d9a066')}${wall(0, h, '#e0a96d')}${wall(h * 0.42, h * 0.58, '#fff4e4')}${wall(0, 7, on ? '#f472a0' : '#fbe3ec')}`
        + wzV.p(q(0), `fill:${on ? '#f9a8c4' : '#fff1f5'};stroke:${on ? '#db2777' : '#eac3d1'};stroke-width:1.5;stroke-linejoin:round`)
        + `<g transform="translate(${st[0]} ${st[1] - 5}) scale(${0.55 + cr * 0.4})">${wzV.e(0, 8, 13, 5, 'fill:#0002')}${wzV.p('M0,12 C-14,2 -13,-11 0,-9 C13,-11 14,2 0,12Z', 'fill:#e11d48')}${wzV.p('M-8,-8 L-2,-6 L0,-13 L3,-6 L9,-8 L4,-3 L-4,-3Z', 'fill:#3f9b46')}${[[-5, -1], [4, -2], [0, 4], [-3, 6], [5, 3]].map((p) => wzV.e(p[0], p[1], 0.9, 1.4, 'fill:#ffe08a')).join('')}</g></g>`;
    }
    return wzV.svg(420, 320, g, `${s.on.length} von ${s.n} Stücken`);
  },
  tap: (s, k, api) => { k = +k; s.on = s.on.includes(k) ? s.on.filter((x) => x !== k) : [...s.on, k]; api.upd(); },
  out: (s) => { const z = s.on.length, g = m4Gcd(z, s.n) || 1; return [wzBig(m4Fr(z, s.n), z && g > 1 ? [' = ', m4Fr(z / g, s.n / g, 'res')] : null), wzFacts([['Als Kommazahl', wzN(z / s.n, 3)], ['In Prozent', `${wzN((100 * z) / s.n, 1)} %`], ['Übrig', `${s.n - z} von ${s.n}`]])]; },
  missions: [['Nimm genau die Hälfte.', (s) => s.on.length * 2 === s.n], ['Schneide 12 Stücke und nimm ¾.', (s) => s.n === 12 && s.on.length === 9], ['Nimm genau 40 % vom Kuchen.', (s) => s.on.length * 5 === s.n * 2]],
  tip: 'Der Nenner sagt, in wie viele gleich große Stücke geschnitten wird. Der Zähler sagt, wie viele du nimmst. ½, 2/4 und 4/8 sind gleich viel Kuchen, nur anders geschnitten. Das nennt man Erweitern und Kürzen.' });

// Term zufällig bauen: alle Zwischenergebnisse sind natürliche Zahlen
const RB = {
  make(lv) {
    const R = m4Ri, T = [
      () => { const a = R(2, 9), b = R(2, 9), c = R(2, 20); return [c, '+', a, '·', b]; },
      () => { const a = R(2, 9), b = R(2, 9), c = R(1, a * b - 1); return [a, '·', b, '−', c]; },
      () => { const b = R(2, 9), q = R(2, 9), c = R(q + 1, 40); return [c, '−', b * q, ':', b]; },
      () => { const a = R(2, 12), b = R(2, 12), c = R(2, 6); return ['(', a, '+', b, ')', '·', c]; },
      () => { const c = R(2, 6), q = R(2, 9), b = R(1, c * q - 1); return ['(', c * q - b, '+', b, ')', ':', c, '+', R(2, 20)]; },
      () => { const a = R(2, 9), b = R(2, 9), c = R(2, 9), d = R(2, 9); return [a, '·', b, '+', c, '·', d]; },
      () => { const a = R(8, 15), b = R(2, 7), c = R(2, 5), d = R(1, 9); return [R(2, 9), '+', '(', a, '−', b, ')', '·', c, '−', d]; },
      () => { const c = R(2, 5), q = R(2, 6), a = R(2, 5); return [a, '·', '(', R(3, 9), '+', c * q, ':', c, ')', '−', R(1, 5)]; },
    ];
    return fq.pick(lv === 'leicht' ? T.slice(0, 4) : T.slice(4))();
  },
  ok(t, i) {
    if (typeof t[i - 1] !== 'number' || typeof t[i + 1] !== 'number') return 'Erst die Klammer ausrechnen.';
    const dot = (o) => o === '·' || o === ':', op = (o) => dot(o) || o === '+' || o === '−';
    if (!dot(t[i]) && (dot(t[i - 2]) || dot(t[i + 2]))) return 'Punkt vor Strich: Mal und Geteilt kommen zuerst.';
    if (op(t[i - 2]) && dot(t[i - 2]) === dot(t[i])) return 'Bei gleichen Rechenzeichen von links nach rechts.';
    return '';
  },
  step(t, i) {
    const [a, o, b] = [t[i - 1], t[i], t[i + 1]], v = o === '+' ? a + b : o === '−' ? a - b : o === '·' ? a * b : a / b;
    const r = [...t.slice(0, i - 1), v, ...t.slice(i + 2)], k = i - 1;
    if (r[k - 1] === '(' && r[k + 1] === ')') r.splice(k - 1, 3, v);
    return r;
  },
};
wz({ id: 'rechenweg', icon: 'list-ordered', col: 'var(--orange)', name: 'Was zuerst?', sub: 'Tippe das Rechenzeichen an, das als Nächstes dran ist.', plain: true,
  init: () => { const t = RB.make('leicht'); return { lv: 'leicht', t, lines: [], msg: '', solved: 0, run: 0, miss: false, hard: 0 }; },
  ctl: (s, api) => [wzSeg([['leicht', 'Leicht'], ['schwer', 'Schwer']], s.lv, (k) => { s.lv = k; Object.assign(s, { t: RB.make(k), lines: [], msg: '', miss: false }); api.redo(); })],
  view: (s, api) => {
    const box = el('div', { class: 'wz-expr' }, s.t.map((x, i) => (typeof x === 'number' || x === '(' || x === ')' ? el('span', {}, String(x)) : el('button', { type: 'button', 'aria-label': { '+': 'plus', '−': 'minus', '·': 'mal', ':': 'geteilt' }[x], onclick: () => {
      const why = RB.ok(s.t, i);
      if (why) { s.msg = why; s.miss = true; s.run = 0; buzz?.([15, 30, 15]); api.upd(); api.stage.querySelector('.wz-expr')?.classList.add('shake'); return; }
      s.lines.push(s.t.join(' ')); s.t = RB.step(s.t, i); s.msg = ''; if (typeof sfx === 'function') sfx('tap');
      if (s.t.length === 1) { s.solved++; if (!s.miss) s.run++; if (s.lv === 'schwer') s.hard++; if (typeof sfx === 'function') sfx('point'); }
      api.upd();
    } }, x))));
    const fin = s.t.length === 1;
    return [box, s.lines.length ? el('div', { class: 'wz-lines' }, s.lines.map((l) => el('div', {}, l))) : null,
      el('p', { class: 'center wz-say' }, s.msg ? el('span', { class: 'wz-no' }, s.msg) : fin ? el('span', { class: 'wz-ok' }, s.miss ? 'Geschafft!' : `Fehlerfrei! ${s.run} am Stück.`) : 'Welches Zeichen ist zuerst dran?'),
      fin ? el('div', { class: 'row gap wrap en-ctrl' }, wzB('Nächste Aufgabe', () => { Object.assign(s, { t: RB.make(s.lv), lines: [], msg: '', miss: false }); api.upd(); }, 'primary')) : null];
  },
  missions: [['Löse eine Aufgabe.', (s) => s.solved >= 1], ['Löse drei Aufgaben hintereinander ohne Fehler.', (s) => s.run >= 3], ['Löse drei schwere Aufgaben.', (s) => s.hard >= 3]],
  tip: 'Reihenfolge: 1. Klammern, 2. Punktrechnung (mal und geteilt), 3. Strichrechnung (plus und minus). Stehen gleichrangige Zeichen nebeneinander, rechnest du von links nach rechts.' });

const mPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
wz({ id: 'sieb', icon: 'grid-3x3', col: 'var(--indigo)', name: 'Zahlen-Sieb', sub: 'Finde Primzahlen, gemeinsame Teiler und Vielfache.', plain: true,
  s: { mode: 'sieb', out: [], a: 4, b: 6 },
  ctl: (s, api) => [wzSeg([['sieb', 'Primzahlen'], ['viel', 'Vielfache'], ['teil', 'Teiler']], s.mode, (k) => { s.mode = k; api.redo(); }),
    s.mode === 'sieb' ? wzB('Neu', () => { s.out = []; api.upd(); }) : [wzR(api, 'Zahl A', 'a', 2, s.mode === 'teil' ? 100 : 25, 1, undefined, WZC.b), wzR(api, 'Zahl B', 'b', 2, s.mode === 'teil' ? 100 : 25, 1, undefined, WZC.o)]],
  view: (s, api) => el('div', { class: 'wz-sieve' }, Array.from({ length: 100 }, (_, i) => {
    const n = i + 1; let c = '';
    if (s.mode === 'sieb') { const cut = n === 1 || s.out.some((p) => n > p && n % p === 0); c = cut ? 'x' : s.out.includes(n) || (s.out.length && Math.max(...s.out) >= 7 && [2, 3, 5, 7].every((p) => s.out.includes(p))) ? 'p' : ''; }
    else { const A = s.mode === 'viel' ? n % s.a === 0 : s.a % n === 0, B = s.mode === 'viel' ? n % s.b === 0 : s.b % n === 0; c = A && B ? 'ab' : A ? 'a' : B ? 'b' : ''; if ((s.mode === 'viel' && n === m4Lcm(s.a, s.b)) || (s.mode === 'teil' && n === m4Gcd(s.a, s.b))) c += ' n'; }
    return el('button', { type: 'button', class: c, onclick: () => { if (s.mode !== 'sieb') return; if (!mPrime(n) || s.out.some((p) => n % p === 0 && n !== p)) { s.bad = n; buzz?.([15, 30, 15]); } else if (!s.out.includes(n)) { s.out.push(n); s.bad = 0; if (typeof sfx === 'function') sfx('pop'); } api.upd(); } }, String(n));
  })),
  out: (s) => {
    if (s.mode === 'sieb') { const all = [2, 3, 5, 7].every((p) => s.out.includes(p)); return wzSay(s.bad ? `${s.bad} ist keine Primzahl. Nimm die kleinste Zahl, die noch da ist. ` : '', all ? 'Fertig: Alle gelben Zahlen sind Primzahlen. Bis 100 gibt es 25 davon.' : s.out.length ? `Alle Vielfachen von ${s.out.join(', ')} sind weg. Tippe die nächste kleinste Zahl an.` : 'Tippe auf die 2. Dann fallen alle Vielfachen der 2 heraus.'); }
    const g = m4Gcd(s.a, s.b), l = m4Lcm(s.a, s.b);
    return s.mode === 'viel' ? wzFacts([['Vielfache von A', `${s.a}, ${2 * s.a}, ${3 * s.a} …`, WZC.b], ['Vielfache von B', `${s.b}, ${2 * s.b}, ${3 * s.b} …`, WZC.o], ['kgV (kleinstes gemeinsames)', String(l)]])
      : wzFacts([[`Teiler von ${s.a}`, Array.from({ length: s.a }, (_, i) => i + 1).filter((n) => s.a % n === 0).join(', '), WZC.b], [`Teiler von ${s.b}`, Array.from({ length: s.b }, (_, i) => i + 1).filter((n) => s.b % n === 0).join(', '), WZC.o], ['ggT (größter gemeinsamer)', String(g)]]);
  },
  missions: [['Siebe alle Primzahlen bis 100 heraus.', (s) => [2, 3, 5, 7].every((p) => s.out.includes(p))], ['Finde zwei verschiedene Zahlen mit dem kgV 36.', (s) => s.mode === 'viel' && s.a !== s.b && m4Lcm(s.a, s.b) === 36], ['Finde zwei verschiedene Zahlen mit dem ggT 12.', (s) => s.mode === 'teil' && s.a !== s.b && m4Gcd(s.a, s.b) === 12]],
  tip: 'Eine Primzahl hat genau zwei Teiler: 1 und sich selbst. Nach der 7 kannst du aufhören: Die nächste Primzahl ist 11, und 11 · 11 ist schon größer als 100.' });

wz({ id: 'dezifeld', icon: 'layout-grid', col: 'var(--teal)', name: 'Komma-Feld', sub: 'Kommazahlen malnehmen heißt: Fläche ausmalen.',
  s: { a: 0.6, b: 0.4 },
  ctl: (s, api) => [wzR(api, 'Breite', 'a', 0.1, 1, 0.1, undefined, WZC.b), wzR(api, 'Höhe', 'b', 0.1, 1, 0.1, undefined, WZC.o)],
  view: (s) => { const u = 26, x0 = 90, y0 = 24, a = Math.round(s.a * 10), b = Math.round(s.b * 10); let g = '';
    for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) g += wzV.r(x0 + x * u + 1, y0 + (9 - y) * u + 1, u - 2, u - 2, 4, `fill:${x < a && y < b ? WZC.v : x < a ? '#3b82f633' : y < b ? '#f9731633' : 'var(--fill)'};transition:fill .2s`);
    g += wzV.l(x0, y0 + 272, x0 + a * u, y0 + 272, `stroke:${WZC.b};stroke-width:5;stroke-linecap:round`) + wzV.t(x0 + (a * u) / 2, y0 + 292, wzN(s.a), { b: 1, s: 16, f: WZC.b }) + wzV.l(x0 - 12, y0 + 260, x0 - 12, y0 + (10 - b) * u, `stroke:${WZC.o};stroke-width:5;stroke-linecap:round`) + wzV.t(x0 - 22, y0 + 260 - (b * u) / 2 + 5, wzN(s.b), { b: 1, s: 16, a: 'end', f: WZC.o });
    return wzV.svg(420, 330, g, 'Hunderterfeld'); },
  out: (s) => { const a = Math.round(s.a * 10), b = Math.round(s.b * 10); return [wzBig(`${wzN(s.a)} · ${wzN(s.b)} = ${wzN((a * b) / 100)}`), wzSay(`${a} · ${b} = ${a * b} lila Kästchen von 100. Also ${a * b} Hundertstel = ${wzN((a * b) / 100)}.`)]; },
  drag: (s, p) => { s.a = wzClamp(Math.ceil((p[0] - 90) / 26), 1, 10) / 10; s.b = wzClamp(Math.ceil((284 - p[1]) / 26), 1, 10) / 10; }, free: true,
  missions: [['Male 0,24 aus.', (s) => Math.round(s.a * s.b * 100) === 24], ['Male ein Viertel als Quadrat aus.', (s) => s.a === 0.5 && s.b === 0.5], ['Mach das Ergebnis genau so groß wie die Höhe.', (s) => s.a === 1 && s.b < 1]],
  tip: 'Zehntel mal Zehntel ergibt Hundertstel. Darum hat 0,6 · 0,4 zwei Nachkommastellen. Das Ergebnis ist kleiner als beide Zahlen, weil du nur einen Teil von einem Teil nimmst.' });

wz({ id: 'quader', icon: 'box', col: 'var(--blue)', name: 'Würfel stapeln', sub: 'Baue einen Quader aus Zentimeter-Würfeln.',
  s: { a: 4, b: 3, c: 2, lay: false },
  ctl: (s, api) => [wzR(api, 'Länge a', 'a', 1, 8, 1, (v) => `${v} cm`), wzR(api, 'Breite b', 'b', 1, 6, 1, (v) => `${v} cm`), wzR(api, 'Höhe c', 'c', 1, 6, 1, (v) => `${v} cm`)],
  view: (s) => {
    const { a, b, c } = s, u = 30, cs = 0.866 * u, sn = 0.5 * u; const w = (a + b) * cs, H = (a + b) * sn + c * u, k = Math.min(1.25, 380 / w, 270 / H), ox = 210 - ((a - b) * cs * k) / 2, oy = 150 - (H * k) / 2 + c * u * k;
    const P = (x, y, z) => [ox + (x - y) * cs * k, oy + (x + y) * sn * k - z * u * k]; let g = '';
    const [q0, q1, q2, q3] = [P(0, 0, 0), P(a, 0, 0), P(a, b, 0), P(0, b, 0)]; g += wzV.poly([q0, q1, q2, q3].map((p) => [p[0] + 5, p[1] + 9]), 'fill:#0002');
    const f = (pts, col) => { g += wzV.poly(pts, `fill:${col};stroke:#fff;stroke-width:1.3;stroke-linejoin:round`); };
    for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) f([P(x, y, c), P(x + 1, y, c), P(x + 1, y + 1, c), P(x, y + 1, c)], '#93c5fd');
    for (let x = 0; x < a; x++) for (let z = 0; z < c; z++) f([P(x, b, z), P(x + 1, b, z), P(x + 1, b, z + 1), P(x, b, z + 1)], z % 2 ? '#3b82f6' : '#4b8ff7');
    for (let y = 0; y < b; y++) for (let z = 0; z < c; z++) f([P(a, y, z), P(a, y + 1, z), P(a, y + 1, z + 1), P(a, y, z + 1)], z % 2 ? '#1d4ed8' : '#2558dd');
    return wzV.svg(420, 310, g, `Quader ${a} mal ${b} mal ${c}`);
  },
  out: (s) => { const { a, b, c } = s; return [wzFacts([['Volumen', `${a * b * c} cm³`], ['Oberfläche', `${2 * (a * b + a * c + b * c)} cm²`], ['Eine Schicht', `${a * b} Würfel`]]), wzSay(`${a} · ${b} = ${a * b} Würfel liegen in einer Schicht, ${c} ${c === 1 ? 'Schicht' : 'Schichten'} übereinander: V = ${a} · ${b} · ${c} = ${a * b * c} cm³.`)]; },
  missions: [['Baue ein Volumen von 24 cm³.', (s) => s.a * s.b * s.c === 24], ['Baue einen Würfel mit 125 cm³.', (s) => s.a === 5 && s.b === 5 && s.c === 5], ['Baue 36 cm³ mit möglichst kleiner Oberfläche.', (s) => s.a * s.b * s.c === 36 && s.a * s.b + s.a * s.c + s.b * s.c === 33]],
  tip: 'Volumen zählt, wie viele Einheitswürfel hineinpassen. Oberfläche zählt, wie viele Quadrate außen kleben. Je würfelähnlicher ein Körper ist, desto weniger Oberfläche braucht er für das gleiche Volumen. Darum sind Pakete selten lange, dünne Stangen.' });

wz({ id: 'prozentfeld', icon: 'percent', col: 'var(--green)', name: 'Prozent-Feld', sub: 'Male Kästchen aus und sieh, was der Rabatt ausmacht.',
  s: { p: 30, G: 80, m: 'von' },
  ctl: (s, api) => [wzSeg([['von', 'Anteil'], ['weg', 'Rabatt'], ['auf', 'Aufschlag']], s.m, (k) => { s.m = k; api.redo(); }), wzR(api, 'Grundwert', 'G', 10, 500, 10, (v) => `${v} €`), wzR(api, 'Prozentsatz', 'p', 0, 100, 1, (v) => `${v} %`, WZC.g)],
  view: (s) => { const u = 25, x0 = 24, y0 = 20; let g = ''; for (let i = 0; i < 100; i++) { const x = i % 10, y = Math.floor(i / 10); g += wzV.r(x0 + x * u + 1, y0 + y * u + 1, u - 2, u - 2, 5, `fill:${i < s.p ? (s.m === 'weg' ? WZC.r : WZC.g) : 'var(--fill)'};transition:fill .15s`); }
    const W = (s.G * s.p) / 100, E = s.m === 'weg' ? s.G - W : s.m === 'auf' ? s.G + W : W;
    // Preisschild
    g += `<g transform="translate(352 145) rotate(-5)">${wzV.p('M-58,-40 L-24,-74 Q0,-92 24,-74 L58,-40 L58,72 Q58,82 48,82 L-48,82 Q-58,82 -58,72 Z', 'fill:var(--card);stroke:var(--line);stroke-width:2')}${wzV.c(0, -62, 7, 'fill:var(--bg);stroke:var(--muted);stroke-width:2')}${wzV.p('M0,-69 C6,-100 30,-104 34,-124', 'fill:none;stroke:var(--muted);stroke-width:2')}${s.m === 'von' ? wzV.t(0, -14, `${s.p} % von`, { s: 14, f: 'var(--muted)' }) + wzV.t(0, 6, `${s.G} €`, { s: 14, f: 'var(--muted)' }) : wzV.t(0, -8, `${s.G} €`, { s: 17, f: 'var(--muted)' }) + wzV.l(-28, -13, 28, -13, `stroke:${WZC.r};stroke-width:2.5`) + wzV.t(0, 14, `${s.m === 'weg' ? '−' : '+'}${s.p} %`, { b: 1, s: 15, f: s.m === 'weg' ? WZC.r : WZC.g })}${wzV.t(0, 54, `${wzN(E)} €`, { b: 1, s: wzN(E).length > 5 ? 22 : 27 })}</g>`;
    return wzV.svg(430, 290, g, `${s.p} Prozent`); },
  drag: (s, p) => { const x = wzClamp(Math.ceil((p[0] - 24) / 25), 0, 10), y = wzClamp(Math.floor((p[1] - 20) / 25), 0, 9); if (p[0] < 285) s.p = wzClamp(y * 10 + x, 0, 100); }, drop: (s, h, api) => api.redo(),
  out: (s) => { const W = (s.G * s.p) / 100; return wzSay(`1 % von ${s.G} € sind ${wzN(s.G / 100)} €. ${s.p} % sind ${s.p} · ${wzN(s.G / 100)} € = ${wzN(W)} €. `, s.m === 'weg' ? `Neuer Preis: ${wzN(s.G - W)} € (${100 - s.p} % vom alten).` : s.m === 'auf' ? `Neuer Preis: ${wzN(s.G + W)} € (${100 + s.p} % vom alten).` : ''); },
  missions: [['Finde 25 % von 200 €.', (s) => s.m === 'von' && s.p === 25 && s.G === 200], ['Aus 80 € werden im Schlussverkauf 60 €.', (s) => s.m === 'weg' && s.G === 80 && s.p === 25], ['15 % sind 45 €. Wie groß ist der Grundwert?', (s) => s.p === 15 && s.G === 300]],
  tip: 'Prozent heißt „von hundert“. Teile den Grundwert durch 100, dann kennst du 1 %, und nimm mal, so viel du brauchst. Achtung: Erst 20 % rauf und dann 20 % runter ergibt nicht den alten Preis, weil sich der Grundwert geändert hat.' });

wz({ id: 'zahlstrahl', icon: 'move', col: 'var(--red)', name: 'Zahlenstrahl', sub: 'Plus und Minus als Sprünge, auch mit negativen Zahlen.',
  s: { a: 3, b: -5, op: '+', moved: false },
  ctl: (s, api) => [wzR(api, 'Start', 'a', -10, 10), wzSeg([['+', 'plus'], ['−', 'minus']], s.op, (k) => { s.op = k; api.redo(); }), wzR(api, 'Zahl', 'b', -10, 10, 1, undefined, WZC.o)],
  view: (s) => {
    const X = (v) => 310 + v * 14.4, r = s.op === '+' ? s.a + s.b : s.a - s.b, d = r - s.a, y = 150; let g = wzV.r(0, 0, 310, 230, 0, 'fill:#3b82f60d') + wzV.r(310, 0, 310, 230, 0, 'fill:#ef44440d') + wzV.t(80, 26, 'negativ', { f: WZC.b, b: 1 }) + wzV.t(540, 26, 'positiv', { f: WZC.r, b: 1 });
    g += wzV.l(12, y, 608, y, 'stroke:var(--text);stroke-width:2.5');
    for (let v = -20; v <= 20; v++) g += wzV.l(X(v), y - (v % 5 ? 5 : 9), X(v), y + (v % 5 ? 5 : 9), `stroke:var(--text);stroke-width:${v ? 1.5 : 3}`) + (v % 5 ? '' : wzV.t(X(v), y + 28, String(v).replace('-', '−'), { s: 14, b: !v }));
    const n = Math.abs(d), hs = 26, col = d < 0 ? WZC.b : WZC.r;
    for (let i = 0; i < n; i++) { const x0 = X(s.a + Math.sign(d) * i), x1 = X(s.a + Math.sign(d) * (i + 1)); g += wzV.p(`M${x0},${y - 6} Q${(x0 + x1) / 2},${y - hs} ${x1},${y - 6}`, `fill:none;stroke:${col};stroke-width:2.2`); }
    if (n) g += wzV.arrow(X(s.a), y - 40, X(r), y - 40, col, 4) + wzV.t((X(s.a) + X(r)) / 2, y - 52, `${n} nach ${d < 0 ? 'links' : 'rechts'}`, { b: 1, f: col, h: 1 });
    g += wzV.c(X(s.a), y, 9, 'fill:var(--card);stroke:var(--text);stroke-width:3') + wzV.c(X(r), y, 11, 'fill:var(--accent);stroke:var(--card);stroke-width:3') + wzV.t(X(r), y + 56, String(r).replace('-', '−'), { b: 1, s: 24, f: 'var(--accent)' });
    return wzV.svg(620, 230, g, 'Zahlenstrahl');
  },
  out: (s) => { const f = (v) => (v < 0 ? `(−${-v})` : String(v)), r = s.op === '+' ? s.a + s.b : s.a - s.b, d = s.op === '+' ? s.b : -s.b; return [wzBig(`${f(s.a).replace(/^\((.*)\)$/, '$1')} ${s.op} ${f(s.b)} = ${String(r).replace('-', '−')}`), wzSay(s.b < 0 ? (s.op === '−' ? `Minus eine negative Zahl: Du nimmst Schulden weg. Das ist wie + ${-s.b}, also nach rechts.` : `Plus eine negative Zahl ist wie − ${-s.b}, also nach links.`) : d > 0 ? 'Plus heißt nach rechts.' : d < 0 ? 'Minus heißt nach links.' : 'Null ändert nichts.')]; },
  missions: [['Starte bei 4 und lande bei −3.', (s) => s.a === 4 && (s.op === '+' ? s.a + s.b : s.a - s.b) === -3], ['Lande mit „minus eine negative Zahl“ bei 9.', (s) => s.op === '−' && s.b < 0 && s.a - s.b === 9], ['Zwei negative Zahlen ergeben zusammen −12.', (s) => s.op === '+' && s.a < 0 && s.b < 0 && s.a + s.b === -12]],
  tip: 'Denk an Schulden: 3 € haben und 5 € ausgeben macht −2 €. Und wenn dir jemand 5 € Schulden erlässt (− (−5)), hast du 5 € mehr.' });

wz({ id: 'termfeld', icon: 'blocks', col: 'var(--purple)', name: 'Klammer-Rechteck', sub: 'Warum a · (x + b) dasselbe ist wie ax + ab.',
  s: { a: 3, x: 5, b: 2 },
  ctl: (s, api) => [wzR(api, 'Faktor a', 'a', 1, 7), wzR(api, 'Zahl b', 'b', -4, 6), wzR(api, 'Wert von x', 'x', 5, 10, 0.5, undefined, WZC.b)],
  view: (s) => {
    const u = 27, x0 = 60, y0 = 34 + (7 - s.a) * 13.5, w = s.x * u, h = s.a * u, bw = Math.abs(s.b) * u; let g = '';
    if (s.b >= 0) { g += wzV.r(x0, y0, w, h, 5, 'fill:#93c5fd') + wzV.r(x0 + w + 3, y0, bw, h, 5, 'fill:#fdba74'); for (let i = 0; i < s.a; i++) for (let j = 0; j < s.b; j++) g += wzV.r(x0 + w + 3 + j * u + 2, y0 + i * u + 2, u - 4, u - 4, 4, 'fill:#f97316aa'); }
    else { g += wzV.r(x0, y0, w - bw, h, 5, 'fill:#93c5fd') + wzV.r(x0 + w - bw + 2, y0, bw - 2, h, 5, 'fill:#ef444422;stroke:#ef4444;stroke-width:2;stroke-dasharray:6 5') + wzV.t(x0 + w - bw / 2, y0 + h / 2 + 5, `−${s.a * -s.b}`, { b: 1, s: 16, f: WZC.r }); }
    for (let i = 1; i < s.a; i++) g += wzV.l(x0, y0 + i * u, x0 + (s.b < 0 ? w - bw : w), y0 + i * u, 'stroke:#fff;stroke-width:1.5');
    g += wzV.t(x0 + (s.b < 0 ? (w - bw) / 2 : w / 2), y0 + h / 2 + 6, s.b < 0 ? '' : `${s.a}x`, { b: 1, s: 20, f: '#1e3a8a' }) + (s.b > 0 ? wzV.t(x0 + w + 3 + bw / 2, y0 + h / 2 + 6, String(s.a * s.b), { b: 1, s: 19, f: '#fff' }) : '');
    g += wzV.l(x0, y0 - 11, x0 + w, y0 - 11, `stroke:${WZC.b};stroke-width:4;stroke-linecap:round`) + wzV.t(x0 + w / 2, y0 - 19, 'x', { b: 1, s: 17, f: WZC.b }) + (s.b > 0 ? wzV.l(x0 + w + 5, y0 - 11, x0 + w + bw, y0 - 11, `stroke:${WZC.o};stroke-width:4;stroke-linecap:round`) + wzV.t(x0 + w + bw / 2 + 2, y0 - 19, String(s.b), { b: 1, s: 17, f: WZC.o }) : '') + wzV.t(x0 - 16, y0 + h / 2 + 6, String(s.a), { b: 1, s: 18, a: 'end' }) + wzV.l(x0 - 9, y0, x0 - 9, y0 + h, 'stroke:var(--text);stroke-width:4;stroke-linecap:round');
    return wzV.svg(510, 250, g, 'Rechteck');
  },
  out: (s) => { const sg = s.b < 0 ? '−' : '+', B = Math.abs(s.b); return [wzBig(`${s.a} · (x ${sg} ${B}) = ${s.a}x ${sg} ${s.a * B}`), wzSay(`Probe mit x = ${wzN(s.x)}: ${s.a} · ${wzN(s.x + s.b)} = ${wzN(s.a * (s.x + s.b))} und ${wzN(s.a * s.x)} ${sg} ${s.a * B} = ${wzN(s.a * s.x + s.a * s.b)}. Beides ist gleich.`)]; },
  missions: [['Baue den Term 3x + 12.', (s) => s.a === 3 && s.b === 4], ['Baue den Term 5x − 10.', (s) => s.a === 5 && s.b === -2], ['Das ganze Rechteck soll 30 groß sein und a = 4.', (s) => s.a === 4 && s.a * (s.x + s.b) === 30]],
  tip: 'Das ganze Rechteck ist a hoch und x + b breit. Du kannst es am Stück ausrechnen oder in zwei Teile schneiden. Darum muss beim Ausmultiplizieren die Zahl vor der Klammer zu jedem Summanden.' });

wz({ id: 'binomfeld', icon: 'square', col: 'var(--orange)', name: 'Binom-Quadrat', sub: 'Die drei binomischen Formeln als Bild. Zieh an der Trennlinie.', free: true,
  s: { f: 1, a: 6, b: 4, cut: 0 },
  ctl: (s, api) => [wzSeg([[1, '(a + b)²'], [2, '(a − b)²'], [3, 'a² − b²']], s.f, (k) => { s.f = k; s.cut = 0; api.redo(); }), s.f === 3 ? wzB(s.cut ? 'Zurücklegen' : 'Stück umlegen', () => { s.cut = s.cut ? 0 : 1; api.redo(); }) : null],
  view: (s) => {
    const x0 = 60, y0 = 36, S = 260, u = S / 10, a = s.a, b = s.b; let g = ''; const box = (x, y, w, h, c, t, tc = '#fff') => { g += wzV.r(x0 + x * u, y0 + y * u, w * u, h * u, 3, `fill:${c};stroke:#fff;stroke-width:2;transition:all .4s`) + (w * u > 26 && h * u > 18 ? wzV.t(x0 + (x + w / 2) * u, y0 + (y + h / 2) * u + 6, t, { b: 1, s: 17, f: tc }) : ''); };
    if (s.f === 1) { box(0, 0, a, a, WZC.b, 'a²'); box(a, 0, b, a, WZC.v, 'ab'); box(0, a, a, b, WZC.v, 'ab'); box(a, a, b, b, WZC.o, 'b²'); g += wzV.t(x0 + (a * u) / 2, y0 - 10, `a = ${wzN(a, 1)}`, { b: 1, f: WZC.b }) + wzV.t(x0 + (a + b / 2) * u, y0 - 10, `b = ${wzN(b, 1)}`, { b: 1, f: WZC.o }); }
    else if (s.f === 2) { const c = 10 - b; box(0, 0, c, c, WZC.b, '(a − b)²'); box(c, 0, b, c, '#ef444455', '', ''); box(0, c, c, b, '#ef444455', '', ''); box(c, c, b, b, WZC.o, 'b²'); g += wzV.t(x0 + S / 2, y0 - 10, 'a = 10', { b: 1 }) + wzV.t(x0 + (c + b / 2) * u, y0 + S + 18, `b = ${wzN(b, 1)}`, { b: 1, f: WZC.o }); }
    else { const c = 10 - b; box(0, 0, 10, c, WZC.b, s.cut ? '' : 'a · (a − b)'); if (!s.cut) { box(0, c, c, b, '#60a5fa', 'b · (a − b)'); g += wzV.r(x0 + c * u, y0 + c * u, b * u, b * u, 3, 'fill:none;stroke:var(--muted);stroke-width:2;stroke-dasharray:6 5') + wzV.t(x0 + (c + b / 2) * u, y0 + (c + b / 2) * u + 6, 'b² fehlt', { s: 13, f: 'var(--muted)' }); } else { box(10, 0, b, c, '#60a5fa', ''); g += wzV.t(x0 + ((10 + b) / 2) * u, y0 + c * u + 24, `a + b = ${wzN(10 + b, 1)}`, { b: 1, s: 16 }) + wzV.t(x0 - 8, y0 + (c / 2) * u + 5, 'a − b', { b: 1, a: 'end', s: 15 }); } }
    const lx = s.f === 1 ? a : 10 - b; if (!s.cut) g += `<g class="wz-h">${wzV.c(x0 + lx * u, y0 + lx * u, 11, 'fill:var(--card);stroke:var(--text);stroke-width:3')}</g>`;
    return wzV.svg(490, 330, g, 'Quadrat aus Teilflächen');
  },
  drag: (s, p) => { if (s.cut) return; const v = wzClamp(Math.round((((p[0] - 60 + p[1] - 36) / 2) / 26) * 2) / 2, 1, 9); if (s.f === 1) { s.a = v; s.b = 10 - v; } else s.b = 10 - v; },
  out: (s) => { const { a, b } = s, n = (v) => wzN(v, 2); return s.f === 1 ? [wzBig('(a + b)² = a² + 2ab + b²'), wzFacts([['a²', n(a * a), WZC.b], ['2ab', n(2 * a * b), WZC.v], ['b²', n(b * b), WZC.o], ['zusammen', n((a + b) ** 2)]])] : s.f === 2 ? [wzBig('(a − b)² = a² − 2ab + b²'), wzSay(`Vom großen Quadrat (${100}) gehen zwei Streifen a · b weg (je ${n(10 * b)}). Dabei wurde die orange Ecke doppelt abgezogen, darum kommt b² = ${n(b * b)} wieder dazu: ${n(100 - 20 * b + b * b)}.`)] : [wzBig('a² − b² = (a + b) · (a − b)'), wzSay(s.cut ? `Das umgelegte Stück ergibt ein Rechteck: ${n(10 + b)} · ${n(10 - b)} = ${n(100 - b * b)}.` : 'Schneide das hellblaue Stück ab und lege es rechts an.')]; },
  missions: [['Mach a² genau 49 groß.', (s) => s.f === 1 && s.a === 7], ['Mach die lila Flächen zusammen so groß wie a² + b².', (s) => s.f === 1 && s.a === 5], ['Leg bei a² − b² das Stück um.', (s) => s.f === 3 && s.cut === 1]],
  tip: 'Der häufigste Fehler ist (a + b)² = a² + b². Im Bild siehst du, was dann fehlt: die beiden lila Rechtecke, also 2ab.' });

wz({ id: 'wurzelfeld', icon: 'radical', col: 'var(--mint)', name: 'Wurzel-Quadrat', sub: 'Die Wurzel ist die Seitenlänge eines Quadrats.',
  s: { A: 12 },
  ctl: (s, api) => [wzR(api, 'Fläche', 'A', 1, 100, 1, (v) => `${v}`)],
  view: (s) => {
    const u = 25, x0 = 90, y1 = 280, r = Math.sqrt(s.A); let k = 1; for (let i = 2; i * i <= s.A; i++) if (s.A % (i * i) === 0) k = i; let g = '';
    for (let i = 0; i <= 10; i++) g += wzV.l(x0 + i * u, y1, x0 + i * u, y1 - 10 * u, 'stroke:var(--line)') + wzV.l(x0, y1 - i * u, x0 + 10 * u, y1 - i * u, 'stroke:var(--line)') + wzV.t(x0 + i * u, y1 + 17, String(i), { s: 12, f: 'var(--muted)' });
    g += wzV.r(x0, y1 - r * u, r * u, r * u, 2, 'fill:#14b8a644;stroke:#0d9488;stroke-width:3');
    if (k > 1) for (let i = 1; i < k; i++) { const d = (i * r * u) / k; g += wzV.l(x0 + d, y1, x0 + d, y1 - r * u, 'stroke:#0d9488;stroke-width:1.8;stroke-dasharray:5 4') + wzV.l(x0, y1 - d, x0 + r * u, y1 - d, 'stroke:#0d9488;stroke-width:1.8;stroke-dasharray:5 4'); }
    g += wzV.t(x0 + (r * u) / 2, y1 - (r * u) / 2 + 6, String(s.A), { b: 1, s: 20 }) + wzV.c(x0 + r * u, y1, 6, 'fill:#0d9488;stroke:var(--card);stroke-width:2');
    return wzV.svg(420, 310, g, `Quadrat mit Fläche ${s.A}`);
  },
  out: (s) => { let k = 1; for (let i = 2; i * i <= s.A; i++) if (s.A % (i * i) === 0) k = i; const r = s.A / (k * k), lo = Math.floor(Math.sqrt(s.A)), ex = lo * lo === s.A; return [wzBig(`√${s.A} ${ex ? '=' : '≈'} ${wzN(Math.sqrt(s.A), 3)}`), wzSay(ex ? `${s.A} ist eine Quadratzahl: ${lo} · ${lo}.` : `Liegt zwischen ${lo} (${lo * lo}) und ${lo + 1} (${(lo + 1) ** 2}). `, !ex && k > 1 ? `Das Quadrat zerfällt in ${k} · ${k} kleine Quadrate mit Fläche ${r}. Darum √${s.A} = ${k}√${r}.` : !ex ? 'Hier steckt keine Quadratzahl drin, man kann nichts herausziehen.' : '')]; },
  missions: [['Stell eine Seitenlänge von genau 7 ein.', (s) => s.A === 49], ['Finde das Quadrat zu 3√2.', (s) => s.A === 18], ['Finde das Quadrat zu 4√5.', (s) => s.A === 80]],
  tip: 'Teilweise Wurzelziehen heißt: Such die größte Quadratzahl, die in der Zahl steckt. 18 = 9 · 2, also √18 = √9 · √2 = 3√2.' });

const GROSS = [[-15, 'Atomkern', 'atom'], [-10, 'Atom', 'atom'], [-8.7, 'DNA-Faden (Dicke)', 'dna'], [-7, 'Virus', 'bug'], [-5.8, 'Bakterium', 'microscope'], [-4.1, 'Haar (Dicke)', 'feather'], [-2.3, 'Ameise', 'bug'], [-0.7, 'Hand', 'hand'], [0.24, 'Mensch', 'user'], [1.4, 'Blauwal', 'fish'], [2.02, 'Fußballfeld', 'goal'], [3.47, 'Zugspitze (Höhe)', 'mountain'], [4.6, 'Marathon', 'footprints'], [5.94, 'Deutschland (Nord bis Süd)', 'map'], [7.1, 'Erde', 'earth'], [8.58, 'Weg zum Mond', 'moon'], [9.14, 'Sonne', 'sun'], [11.17, 'Weg zur Sonne', 'orbit'], [12.95, 'Bahn des Neptuns', 'orbit'], [16.6, 'Weg zum nächsten Stern', 'star'], [21, 'Milchstraße', 'sparkles'], [26.9, 'Sichtbares Universum', 'telescope']];
wz({ id: 'zehner', icon: 'telescope', col: 'var(--indigo)', name: 'Größen-Reise', sub: 'Vom Atomkern bis zum Universum in Zehnerpotenzen.',
  s: { e: 0.24, min: 0, max: 0 },
  ctl: (s, api) => [wzR(api, 'Größe', 'e', -15, 26.9, 0.02, (v) => `10${sup(Math.round(v))} m`)],
  view: (s) => {
    let g = wzV.r(0, 0, 420, 270, 0, 'fill:#101026'); for (let i = 0; i < 40; i++) g += wzV.c((i * 97) % 420, (i * 53) % 270, i % 5 ? 0.8 : 1.5, 'fill:#fff8');
    for (let k = -1; k <= 3; k++) { const f = 1 - (s.e - Math.floor(s.e)), R = 90 * 10 ** (k + f - 1); if (R > 4 && R < 400) g += wzV.c(210, 128, R, 'fill:none;stroke:#ffffff26;stroke-width:1.2'); }
    [...GROSS].reverse().forEach(([L, n, ic]) => { const z = 150 * 10 ** (L - s.e); if (z < 5 || z > 1500) return; const o = z > 260 ? Math.max(0, 1 - (z - 260) / 700) : 1; g += `<g transform="translate(${210 - z / 2} ${128 - z / 2}) scale(${z / 24})" style="opacity:${o.toFixed(2)};color:#c7d2fe"><g fill="#6366f155" stroke="#c7d2fe" stroke-width="${Math.min(1.6, 40 / z)}" stroke-linecap="round" stroke-linejoin="round">${UI_ICONS[ic] || UI_ICONS.circle}</g></g>`; });
    const near = GROSS.reduce((a, b) => (Math.abs(b[0] - s.e) < Math.abs(a[0] - s.e) ? b : a)); s.near = near[1];
    g += wzV.t(210, 256, near[1], { b: 1, s: 18, f: '#fff' });
    return wzV.svg(420, 270, g, near[1]);
  },
  out: (s, api) => { const v = 10 ** s.e, u = s.e < -8 ? ['nm', 1e-9] : s.e < -5 ? ['µm', 1e-6] : s.e < -2 ? ['mm', 1e-3] : s.e < 3 ? ['m', 1] : s.e < 15 ? ['km', 1e3] : ['Lichtjahre', 9.46e15]; const x = v / u[1]; s.min = Math.min(s.min, s.e); s.max = Math.max(s.max, s.e);
    return [wzFacts([['Wissenschaftlich', `${wzN(v / 10 ** Math.floor(s.e), 1)} · 10${sup(Math.floor(s.e))} m`], ['Im Alltag', `${x >= 1e6 ? `${wzN(x / 1e6, 1)} Mio.` : x < 0.01 ? x.toExponential(0).replace(/(\d)e-(\d+)/, (_, a, b) => `${a} · 10${sup(-b)}`) : wzN(x, x < 10 ? 2 : 0)} ${u[0]}`]]), el('div', { class: 'row gap wrap en-ctrl' }, [['Virus', -7], ['Mensch', 0.24], ['Erde', 7.1], ['Milchstraße', 21]].map(([n, e]) => wzB(n, () => { s.e = e; api.redo(); }, 'small-btn')))]; },
  missions: [['Finde etwas, das etwa 10⁷ m groß ist.', (s) => s.near === 'Erde'], ['Reise ganz nach innen bis zum Atomkern.', (s) => s.e <= -14.6], ['Reise bis zum Rand des sichtbaren Universums.', (s) => s.e >= 26.5]],
  tip: 'Eine Zehnerpotenz mehr heißt: zehnmal so groß. 10³ ist tausend, 10⁻³ ein Tausendstel. Von der Erde (10⁷ m) zur Sonne (10⁹ m) sind es nur zwei Schritte, also etwa hundertmal so breit.' });

/* =====================  GEOMETRIE  ===================== */
wz({ id: 'kreisflaeche', icon: 'circle-dot', col: 'var(--orange)', name: 'Kreis aufschneiden', sub: 'So wird aus einem Kreis fast ein Rechteck.',
  s: { n: 12, r: 5, t: 0 },
  ctl: (s, api) => [wzR(api, 'Stücke', 'n', 4, 64, 2), wzR(api, 'Radius', 'r', 1, 10, 1, (v) => `${v} cm`), wzR(api, 'Auslegen', 't', 0, 1, 0.01, (v) => `${Math.round(v * 100)} %`, WZC.o)],
  view: (s) => {
    const R = 88, n = s.n, al = Math.PI / n, W = 2 * R * Math.sin(al), hh = R * Math.cos(al), e = s.t * s.t * (3 - 2 * s.t); let g = '';
    for (let i = 0; i < n; i++) {
      const top = i < n / 2, a = (i + 0.5) * 2 * al, cx0 = 210, cy0 = 122, j = top ? i : n - 1 - i;
      // Ziel: abwechselnd Spitze oben und unten
      const tx = 210 - (n * W) / 4 + (j + (top ? 0.25 : 0.75)) * W, ty = top ? 122 + hh / 2 : 122 - hh / 2, ta = top ? -Math.PI / 2 : Math.PI / 2;
      let da = ta - a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      const A = a + da * e, x = cx0 + (tx - cx0) * e, y = cy0 + (ty - cy0) * e;
      g += wzV.p(`M${x},${y} L${x + R * Math.cos(A - al)},${y + R * Math.sin(A - al)} A${R},${R} 0 0 1 ${x + R * Math.cos(A + al)},${y + R * Math.sin(A + al)} Z`, `fill:${top ? '#fb923c' : '#60a5fa'};stroke:#fff;stroke-width:${n > 32 ? 0.6 : 1.3};stroke-linejoin:round`);
    }
    if (s.t > 0.98) { const w = (n * W) / 2; g += wzV.l(210 - w / 2, 222, 210 + w / 2, 222, 'stroke:var(--text);stroke-width:2') + wzV.t(210, 240, `etwa π · r = ${wzN(Math.PI * s.r, 1)} cm`, { b: 1, s: 15 }) + wzV.l(216 + w / 2, 122 - hh / 2, 216 + w / 2, 122 + hh / 2, 'stroke:var(--text);stroke-width:2') + wzV.t(222 + w / 2, 127, 'r', { b: 1, a: 'start', s: 15 }); }
    return wzV.svg(420, 250, g, 'Kreis aus Stücken');
  },
  out: (s) => [wzFacts([['Fläche A = π · r²', `${wzN(Math.PI * s.r * s.r, 1)} cm²`], ['Umfang U = 2 · π · r', `${wzN(2 * Math.PI * s.r, 1)} cm`], ['Zylinder, 10 cm hoch', `${wzN(Math.PI * s.r * s.r * 10, 0)} cm³`]]), wzSay('Das Rechteck ist r hoch und halb so lang wie der Umfang: π · r. Also A = π · r · r.')],
  missions: [['Lege alle Stücke aus.', (s) => s.t >= 0.99], ['Mach mit 50 oder mehr Stücken ein fast perfektes Rechteck.', (s) => s.n >= 50 && s.t >= 0.99], ['Finde den kleinsten ganzen Radius mit mehr als 100 cm² Fläche.', (s) => s.r === 6]],
  tip: 'Je mehr Stücke, desto gerader werden die Kanten. Diese Idee, etwas in unendlich viele kleine Teile zu zerlegen, steckt auch in der Integralrechnung.' });

wz({ id: 'vektorfeld', icon: 'arrow-up', col: 'var(--blue)', name: 'Vektor-Feld', sub: 'Zieh an den Pfeilspitzen.', free: true,
  s: { a: [4, 1], b: [1, 3] },
  view: (s) => { const A = wzV.axes(460, 360, [-7, 7], [-5.5, 5.5], { lab: 2 }), [a, b] = [s.a, s.b], O = [A.X(0), A.Y(0)], P = (v) => [A.X(v[0]), A.Y(v[1])], S = [a[0] + b[0], a[1] + b[1]]; let g = A.bg;
    g += wzV.l(...P(a), ...P(S), `stroke:${WZC.o};stroke-width:1.5;stroke-dasharray:5 5`) + wzV.l(...P(b), ...P(S), `stroke:${WZC.b};stroke-width:1.5;stroke-dasharray:5 5`) + wzV.arrow(...O, ...P(S), WZC.v, 3) + wzV.arrow(...O, ...P(a), WZC.b, 4) + wzV.arrow(...O, ...P(b), WZC.o, 4);
    if (a[0] * b[0] + a[1] * b[1] === 0 && (a[0] || a[1]) && (b[0] || b[1])) { const la = Math.hypot(...a), lb = Math.hypot(...b), k = 0.55, p = [(a[0] / la) * k, (a[1] / la) * k], q = [(b[0] / lb) * k, (b[1] / lb) * k]; g += wzV.line([P(p), P([p[0] + q[0], p[1] + q[1]]), P(q)], 'stroke:var(--text);stroke-width:2'); }
    for (const [v, c, n] of [[a, WZC.b, 'a'], [b, WZC.o, 'b']]) g += `<g class="wz-h">${wzV.c(...P(v), 15, `fill:${c}22`)}</g>` + wzV.t(P(v)[0] + 14, P(v)[1] - 12, n, { b: 1, s: 18, f: c, h: 1 });
    g += wzV.t(P(S)[0] + 4, P(S)[1] - 12, 'a + b', { b: 1, f: WZC.v, h: 1 });
    return wzV.svg(460, 360, g, 'Vektoren a und b'); },
  grab: (s, p) => { const A = wzV.axes(460, 360, [-7, 7], [-5.5, 5.5]), d = (v) => Math.hypot(A.X(v[0]) - p[0], A.Y(v[1]) - p[1]); const [x, y] = [d(s.a), d(s.b)]; return Math.min(x, y) < 60 ? (x < y ? 'a' : 'b') : null; },
  drag: (s, p, h) => { const v = wzV.axes(460, 360, [-7, 7], [-5.5, 5.5]).inv(...p); s[h] = [wzClamp(Math.round(v[0]), -6, 6), wzClamp(Math.round(v[1]), -5, 5)]; },
  out: (s) => { const [a, b] = [s.a, s.b], d = a[0] * b[0] + a[1] * b[1], la = Math.hypot(...a), lb = Math.hypot(...b), f = (v) => `(${v.map((x) => String(x).replace('-', '−')).join(' | ')})`; return [wzFacts([['a', f(a), WZC.b], ['b', f(b), WZC.o], ['Länge |a|', wzN(la)], ['Skalarprodukt a · b', wzN(d)], ['Winkel', la && lb ? `${wzN(m3Deg(Math.acos(wzClamp(d / la / lb, -1, 1))), 1)}°` : '–']])]; },
  missions: [['Stelle a und b senkrecht zueinander.', (s) => s.a[0] * s.b[0] + s.a[1] * s.b[1] === 0 && !!(s.a[0] || s.a[1]) && !!(s.b[0] || s.b[1])], ['Mach a genau 5 lang, aber nicht waagerecht oder senkrecht.', (s) => Math.hypot(...s.a) === 5 && !!s.a[0] && !!s.a[1]], ['a + b soll der Nullvektor sein.', (s) => !!(s.a[0] || s.a[1]) && s.a[0] === -s.b[0] && s.a[1] === -s.b[1]]],
  tip: 'Skalarprodukt: Koordinaten einzeln malnehmen und addieren. Ist es 0, stehen die Vektoren senkrecht. Ist es negativ, ist der Winkel größer als 90°.' });

/* =====================  FUNKTIONEN  ===================== */
const linT = (m, b) => `${m === 0 ? '' : `${m === 1 ? '' : m === -1 ? '−' : wzN(m)}x`}${b || !m ? `${m === 0 ? (b < 0 ? '−' : '') : b < 0 ? ' − ' : ' + '}${wzN(Math.abs(b))}` : ''}`;
wz({ id: 'zweigeraden', icon: 'x', col: 'var(--red)', name: 'Zwei Geraden', sub: 'Der Schnittpunkt ist die Lösung des Gleichungssystems.',
  s: { m1: 1, b1: 2, m2: -0.5, b2: -1 },
  ctl: (s, api) => [wzR(api, 'Steigung 1', 'm1', -3, 3, 0.5, undefined, WZC.b), wzR(api, 'Achse 1', 'b1', -5, 5, 1, undefined, WZC.b), wzR(api, 'Steigung 2', 'm2', -3, 3, 0.5, undefined, WZC.o), wzR(api, 'Achse 2', 'b2', -5, 5, 1, undefined, WZC.o)],
  view: (s) => { const A = wzV.axes(460, 350, [-8, 8], [-6, 6]); let g = A.bg + A.plot((x) => s.m1 * x + s.b1, `stroke:${WZC.b}`) + A.plot((x) => s.m2 * x + s.b2, `stroke:${WZC.o};${s.m1 === s.m2 && s.b1 === s.b2 ? 'stroke-dasharray:10 10' : ''}`); if (s.m1 !== s.m2) { const x = (s.b2 - s.b1) / (s.m1 - s.m2), y = s.m1 * x + s.b1; if (Math.abs(x) < 8 && Math.abs(y) < 6) g += wzV.l(A.X(x), A.Y(y), A.X(x), A.Y(0), 'stroke:var(--muted);stroke-dasharray:4 4') + wzV.l(A.X(x), A.Y(y), A.X(0), A.Y(y), 'stroke:var(--muted);stroke-dasharray:4 4') + wzV.c(A.X(x), A.Y(y), 7, 'fill:var(--accent);stroke:var(--card);stroke-width:3') + wzV.t(A.X(x) + 11, A.Y(y) - 11, `(${wzN(x)} | ${wzN(y)})`, { b: 1, a: x > 4 ? 'end' : 'start', h: 1 }); } return wzV.svg(460, 350, g, 'Zwei Geraden'); },
  out: (s) => { const d = s.m1 - s.m2; const x = (s.b2 - s.b1) / d; return [wzFacts([['Gerade 1', `y = ${linT(s.m1, s.b1)}`, WZC.b], ['Gerade 2', `y = ${linT(s.m2, s.b2)}`, WZC.o], ['Lösung', d ? `x = ${wzN(x)}, y = ${wzN(s.m1 * x + s.b1)}` : s.b1 === s.b2 ? 'unendlich viele' : 'keine']]), wzSay(d ? `Gleichsetzen: ${linT(s.m1, s.b1)} = ${linT(s.m2, s.b2)}, dann nach x auflösen.` : s.b1 === s.b2 ? 'Beide Gleichungen beschreiben dieselbe Gerade.' : 'Gleiche Steigung, verschiedene Achsenabschnitte: Die Geraden sind parallel und treffen sich nie.')]; },
  missions: [['Der Schnittpunkt soll bei (2 | 3) liegen.', (s) => s.m1 !== s.m2 && 2 * s.m1 + s.b1 === 3 && 2 * s.m2 + s.b2 === 3], ['Mach das System unlösbar.', (s) => s.m1 === s.m2 && s.b1 !== s.b2], ['Die Geraden sollen sich senkrecht schneiden.', (s) => s.m1 * s.m2 === -1]],
  tip: 'Eine Gleichung mit x und y beschreibt eine ganze Gerade voller Lösungen. Zwei Gleichungen zusammen sind nur dort beide wahr, wo sich die Geraden treffen.' });

wz({ id: 'nullstellen', icon: 'goal', col: 'var(--purple)', name: 'Nullstellen ziehen', sub: 'Zieh die beiden Punkte, die Gleichung passt sich an.', free: true,
  s: { a: -3, b: 2 },
  view: (s) => { const A = wzV.axes(460, 350, [-7, 7], [-10, 14], { step: 1, stepy: 2, lab: 2, laby: 4 }), f = (x) => (x - s.a) * (x - s.b), m = (s.a + s.b) / 2; return wzV.svg(460, 350, A.bg + wzV.l(A.X(m), 10, A.X(m), 340, 'stroke:var(--muted);stroke-dasharray:5 5') + A.plot(f, 'stroke:var(--accent)') + wzV.c(A.X(m), A.Y(f(m)), 5, 'fill:var(--card);stroke:var(--accent);stroke-width:3') + wzV.t(A.X(m) + 9, A.Y(f(m)) + 18, `S(${wzN(m)} | ${wzN(f(m))})`, { a: 'start', h: 1 }) + [s.a, s.b].map((x) => `<g class="wz-h">${wzV.c(A.X(x), A.Y(0), 20, 'fill:#8b5cf622')}${wzV.c(A.X(x), A.Y(0), 9, `fill:${WZC.v};stroke:var(--card);stroke-width:3`)}</g>`).join(''), 'Parabel'); },
  grab: (s, p) => { const A = wzV.axes(460, 350, [-7, 7], [-10, 14]); return Math.abs(A.X(s.a) - p[0]) <= Math.abs(A.X(s.b) - p[0]) ? 'a' : 'b'; },
  drag: (s, p, h) => { s[h] = wzClamp(Math.round(wzV.axes(460, 350, [-7, 7], [-10, 14]).inv(...p)[0]), -6, 6); },
  out: (s) => { const p = -(s.a + s.b), q = s.a * s.b, D = (p * p) / 4 - q, sg = (v) => `${v < 0 ? '−' : '+'} ${wzN(Math.abs(v))}`, k = (v) => (v ? `(x ${sg(-v)})` : 'x'); return [wzBig(`x² ${p ? `${p < 0 ? '−' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}x ` : ''}${q ? `${sg(q)} ` : ''}= 0`), wzFacts([['Als Produkt', s.a === s.b && s.a ? `${k(s.a)}²` : `${k(s.a)} · ${k(s.b)}`], ['p und q', `p = ${wzN(p)}, q = ${wzN(q)}`], ['Unter der Wurzel (p/2)² − q', wzN(D)]]), wzSay(`p-q-Formel: x = ${wzN(-p / 2)} ± √${wzN(D)} = ${wzN(-p / 2)} ± ${wzN(Math.sqrt(D))}`)]; },
  missions: [['Baue x² − 5x + 6 = 0.', (s) => s.a + s.b === 5 && s.a * s.b === 6], ['Mach eine doppelte Nullstelle.', (s) => s.a === s.b], ['Finde eine Gleichung ohne x-Glied (p = 0), aber mit zwei Nullstellen.', (s) => s.a === -s.b && s.a !== 0]],
  tip: 'Satz von Vieta: Die beiden Nullstellen ergeben zusammen −p und malgenommen q. Damit kannst du viele Gleichungen im Kopf lösen.' });

wz({ id: 'wachstum', icon: 'trending-up', col: 'var(--green)', name: 'Wachstum', sub: 'Gleicher Faktor in jedem Schritt. Harmlos am Anfang, dann explodiert es.',
  s: { a: 10, p: 50, t: 6 },
  ctl: (s, api) => [wzR(api, 'Startwert', 'a', 1, 100), wzR(api, 'Änderung pro Schritt', 'p', -90, 200, 5, (v) => `${v > 0 ? '+' : ''}${wzN(v)} %`, WZC.g), wzR(api, 'Schritte', 't', 0, 10)],
  view: (s) => { const q = 1 + s.p / 100, v = Array.from({ length: 11 }, (_, i) => s.a * q ** i), mx = Math.max(...v.slice(0, s.t + 1), s.a * 1.2), W = 460, bw = 36; let g = ''; for (let i = 0; i <= 10; i++) { const h = Math.min(210, (v[i] / mx) * 190), x = 32 + i * 37; if (i <= s.t) g += wzV.r(x, 236 - h, bw - 6, h, 5, `fill:${i === s.t ? WZC.g : '#22c55e66'};transition:all .25s`) + wzV.t(x + 15, 228 - h, v[i] >= 1e4 ? `${wzN(v[i] / 1000, 0)}k` : wzN(v[i], v[i] < 10 ? 1 : 0), { s: 11.5, b: i === s.t }); g += wzV.t(x + 15, 254, String(i), { s: 12, f: 'var(--muted)' }); } const lin = (i) => 236 - Math.min(210, ((s.a + (i * s.a * s.p) / 100) / mx) * 190); if (s.t > 1 && s.a + (s.t * s.a * s.p) / 100 > 0) g += wzV.l(47, lin(0), 47 + s.t * 37, lin(s.t), `stroke:${WZC.o};stroke-width:2;stroke-dasharray:6 5`); return wzV.svg(W, 262, g + wzV.l(28, 236, 440, 236, 'stroke:var(--muted)'), 'Wachstum'); },
  out: (s) => { const q = 1 + s.p / 100, T = q === 1 ? null : Math.abs(Math.log(2) / Math.log(q)); return [wzBig(`${s.a} · ${wzN(q)}${sup(s.t)} = ${wzN(s.a * q ** s.t, 1)}`), wzFacts([['Wachstumsfaktor', wzN(q)], [s.p < 0 ? 'Halbiert sich nach' : 'Verdoppelt sich nach', T ? `${wzN(T)} Schritten` : '–']]), wzSay('Die orange Linie zeigt lineares Wachstum: jedes Mal gleich viel dazu statt gleich viel Prozent.')]; },
  missions: [['Verdopple den Wert in jedem Schritt.', (s) => s.p === 100], ['Mach aus 10 in 10 Schritten mehr als 1000.', (s) => s.a === 10 && s.t === 10 && 10 * (1 + s.p / 100) ** 10 > 1000], ['Lass den Wert in jedem Schritt halbieren und warte, bis weniger als 1 % übrig ist.', (s) => s.p === -50 && s.t >= 7]],
  tip: '+50 % heißt mal 1,5 und −20 % heißt mal 0,8. Nach n Schritten steht der Faktor hoch n. So wachsen Bakterien und Zinseszinsen, und so zerfallen radioaktive Stoffe.' });

const ABL = { x2: ['x²', (x) => x * x, (x) => 2 * x, '2x'], x3: ['x³/6 − x', (x) => x ** 3 / 6 - x, (x) => (x * x) / 2 - 1, 'x²/2 − 1'], sin: ['2 · sin(x)', (x) => 2 * Math.sin(x), (x) => 2 * Math.cos(x), '2 · cos(x)'], e: ['eˣ/2', (x) => Math.exp(x) / 2, (x) => Math.exp(x) / 2, 'eˣ/2'] };
wz({ id: 'tangente', icon: 'activity', col: 'var(--red)', name: 'Tangente ziehen', sub: 'Zieh den Punkt über die Kurve. Unten entsteht die Ableitung.', free: true,
  s: { f: 'x2', x: -1.5, seen: {} },
  ctl: (s, api) => [wzSeg(Object.entries(ABL).map(([k, v]) => [k, v[0]]), s.f, (k) => { s.f = k; s.seen = {}; api.redo(); })],
  view: (s) => { const F = ABL[s.f], A = wzV.axes(460, 236, [-4, 4], [-3.6, 5], { laby: 2 }), B = wzV.axes(460, 170, [-4, 4], [-4, 4], { laby: 2 }), m = F[2](s.x), y = F[1](s.x); s.seen[Math.round(s.x * 10)] = 1; const pts = Object.keys(s.seen).map(Number).sort((a, b) => a - b);
    let g = A.bg + A.plot(F[1], 'stroke:var(--accent)') + A.plot((x) => m * (x - s.x) + y, `stroke:${WZC.r};stroke-width:2.2`) + `<g class="wz-h">${wzV.c(A.X(s.x), A.Y(y), 18, 'fill:#ef444422')}${wzV.c(A.X(s.x), A.Y(y), 8, `fill:${WZC.r};stroke:var(--card);stroke-width:3`)}</g>` + wzV.t(12, 20, `f(x) = ${F[0]}`, { b: 1, a: 'start', h: 1, f: 'var(--accent)' });
    g += `<g transform="translate(0 246)">${B.bg}${pts.filter((k) => Math.abs(F[2](k / 10)) < 4).map((k) => wzV.c(B.X(k / 10), B.Y(F[2](k / 10)), 3, `fill:${WZC.o}`)).join('')}${wzV.l(B.X(s.x), 0, B.X(s.x), 170, 'stroke:var(--muted);stroke-dasharray:4 4')}${Math.abs(m) < 4 ? wzV.c(B.X(s.x), B.Y(m), 7, `fill:${WZC.o};stroke:var(--card);stroke-width:2`) : ''}${wzV.t(12, 20, pts.length > 60 ? `f′(x) = ${F[3]}` : 'f′(x) = ?', { b: 1, a: 'start', h: 1, f: WZC.o })}</g>`;
    return wzV.svg(460, 420, g, 'Funktion mit Tangente'); },
  drag: (s, p) => { const x = wzClamp(wzV.axes(460, 236, [-4, 4], [-3.6, 5]).inv(p[0], 0)[0], -4, 4), n = Math.round(x * 10) / 10; const st = Math.sign(n - s.x) || 1; for (let v = Math.round(s.x * 10); v !== Math.round(n * 10); v += st) s.seen[v] = 1; s.x = n; },
  out: (s) => { const m = ABL[s.f][2](s.x); return wzSay(`Bei x = ${wzN(s.x, 1)} ist die Steigung ${wzN(m)}. `, Math.abs(m) < 0.06 ? 'Die Tangente liegt waagerecht: Hier kann ein Hoch- oder Tiefpunkt sein.' : m > 0 ? 'Die Kurve steigt.' : 'Die Kurve fällt.'); },
  missions: [['Finde eine Stelle mit waagerechter Tangente.', (s) => Math.abs(ABL[s.f][2](s.x)) < 0.06], ['Finde bei x² die Stelle mit Steigung 3.', (s) => s.f === 'x2' && s.x === 1.5], ['Fahre die ganze Kurve ab und zeichne so f′.', (s) => Object.keys(s.seen).length > 75]],
  tip: 'Die Ableitung ist keine Zauberformel. Sie sagt für jede Stelle, wie steil die Kurve dort ist. Bei eˣ passiert etwas Besonderes: Die Steigung ist überall genauso groß wie der Wert selbst.' });

wz({ id: 'schachtel', icon: 'package', col: 'var(--brown)', name: 'Größte Schachtel', sub: 'Schneide Ecken aus einem 20 × 20 cm Karton und falte ihn. Wann passt am meisten hinein?',
  s: { x: 1.5 },
  ctl: (s, api) => [wzR(api, 'Ausgeschnittene Ecke', 'x', 0.5, 9.5, 0.1, (v) => `${wzN(v, 1)} cm`, WZC.o)],
  view: (s) => { const u = 7, x = s.x, S = 140; let g = wzV.r(20, 30, S, S, 2, 'fill:#d9b382;stroke:#a47442;stroke-width:1.5'); for (const [a, b] of [[0, 0], [20 - x, 0], [0, 20 - x], [20 - x, 20 - x]]) g += wzV.r(20 + a * u, 30 + b * u, x * u, x * u, 0, 'fill:var(--card);stroke:#ef4444;stroke-dasharray:4 3;stroke-width:1.5'); g += wzV.r(20 + x * u, 30 + x * u, S - 2 * x * u, S - 2 * x * u, 0, 'fill:none;stroke:#7c5528;stroke-dasharray:5 4;stroke-width:1.5');
    const w = 20 - 2 * x, k = 7.2, cs = 0.866 * k, sn = 0.5 * k, oy = 118, P = (a, b, z) => [320 + (a - b) * cs, oy + (a + b - w) * sn - (z - x / 2) * k]; const q = (pts, c) => { g += wzV.poly(pts, `fill:${c};stroke:#8a5f30;stroke-width:1.2;stroke-linejoin:round`); };
    q([P(0, 0, 0), P(w, 0, 0), P(w, w, 0), P(0, w, 0)], '#b98a55'); q([P(0, 0, 0), P(w, 0, 0), P(w, 0, x), P(0, 0, x)], '#c79a66'); q([P(0, 0, 0), P(0, w, 0), P(0, w, x), P(0, 0, x)], '#bf9059'); q([P(0, w, 0), P(w, w, 0), P(w, w, x), P(0, w, x)], '#e3bd8c'); q([P(w, 0, 0), P(w, w, 0), P(w, w, x), P(w, 0, x)], '#d3a873');
    const f = (t) => t * (20 - 2 * t) ** 2, A = wzV.axes(460, 150, [0, 10], [0, 620], { step: 1, lab: 1, stepy: 200, laby: 200, m: [8, 12, 20, 34] });
    g += `<g transform="translate(0 215)">${A.bg}${A.plot(f, 'stroke:var(--accent)')}${wzV.c(A.X(x), A.Y(f(x)), 7, `fill:${WZC.o};stroke:var(--card);stroke-width:3`)}</g>`; return wzV.svg(460, 368, g, 'Karton, Schachtel und Volumenkurve'); },
  out: (s) => { const v = s.x * (20 - 2 * s.x) ** 2; return [wzFacts([['Boden', `${wzN(20 - 2 * s.x, 1)} × ${wzN(20 - 2 * s.x, 1)} cm`], ['Höhe', `${wzN(s.x, 1)} cm`], ['Volumen', `${wzN(v, 0)} cm³`, WZC.o]])]; },
  missions: [['Baue eine Schachtel mit genau 576 cm³.', (s) => s.x === 4], ['Finde die größte Schachtel.', (s) => Math.abs(s.x - 3.3) < 0.01], ['Baue eine flache Schachtel mit weniger als 200 cm³.', (s) => s.x < 5 && s.x * (20 - 2 * s.x) ** 2 < 200]],
  tip: 'V(x) = x · (20 − 2x)². Am höchsten Punkt der Kurve ist die Steigung null: V′(x) = 0 liefert x = 10/3, also etwa 3,33 cm. So löst man Extremwertaufgaben.' });

const FALT = [[0.0001, 'ein Blatt Papier'], [0.012, 'ein Daumen'], [1.7, 'ein Mensch'], [20, 'ein Haus'], [330, 'der Eiffelturm'], [8849, 'der Mount Everest'], [408000, 'die Raumstation ISS'], [3.844e8, 'der Weg zum Mond'], [1.496e11, 'der Weg zur Sonne']];
wz({ id: 'falten', icon: 'scroll', col: 'var(--teal)', name: 'Papier falten', sub: 'Ein Blatt ist 0,1 mm dick. Wie oft musst du falten bis zum Mond?',
  s: { n: 3 },
  ctl: (s, api) => [wzR(api, 'Faltungen', 'n', 0, 51)],
  view: (s) => { const h = 0.0001 * 2 ** s.n, lo = -4, hi = 11.6, Y = (m) => 296 - ((Math.log10(m) - lo) / (hi - lo)) * 270; let g = ''; FALT.forEach(([m, n], i) => { const on = h >= m * 0.999; g += wzV.l(108, Y(m), 128, Y(m), 'stroke:var(--muted);stroke-width:1.5') + wzV.t(136, Y(m) + 5, n, { a: 'start', s: 14, b: on, f: on ? 'var(--text)' : 'var(--muted)' }); });
    const top = Y(h), H = 300 - top, k = Math.min(60, Math.max(2, Math.round(H / 5))); g += wzV.r(38, top, 60, H, 3, 'fill:#f8f5ec;stroke:#c9bfa3;stroke-width:1.5'); for (let i = 1; i < k; i++) g += wzV.l(40, top + (i * H) / k, 96, top + (i * H) / k, 'stroke:#ddd4bb;stroke-width:1'); return wzV.svg(420, 312, g, 'Papierstapel im Vergleich'); },
  out: (s) => { const h = 0.0001 * 2 ** s.n, t = h < 0.01 ? `${wzN(h * 1000, 1)} mm` : h < 1 ? `${wzN(h * 100, 1)} cm` : h < 2000 ? `${wzN(h, 1)} m` : h < 1e9 ? `${wzN(h / 1000, 0)} km` : `${wzN(h / 1e9, 1)} Mio. km`; return [wzBig(`0,1 mm · 2${sup(s.n)} = ${t}`), wzSay(`${wzN(2 ** s.n, 0)} Lagen Papier. Umgekehrt fragt der Logarithmus: Wie oft muss man verdoppeln, bis ${wzN(2 ** s.n, 0)} herauskommt? log₂(${wzN(2 ** s.n, 0)}) = ${s.n}.`)]; },
  missions: [['Falte, bis der Stapel gerade so höher ist als ein Mensch.', (s) => s.n === 15], ['Falte, bis der Stapel gerade so höher ist als der Mount Everest.', (s) => s.n === 27], ['Falte gerade so bis zum Mond.', (s) => s.n === 42]],
  tip: 'In echt schaffst du etwa 7 Faltungen, weil das Papier zu dick und zu klein wird. Auf der Skala ist jeder Schritt mal 10. So eine logarithmische Skala benutzt man auch bei Erdbeben, Lautstärke und pH-Wert.' });

const INTF = { x2: ['x²/4', (x) => (x * x) / 4, (x) => x ** 3 / 12], lin: ['x/2 + 1', (x) => x / 2 + 1, (x) => (x * x) / 4 + x], sin: ['sin(x) + 2', (x) => Math.sin(x) + 2, (x) => -Math.cos(x) + 2 * x], w: ['2 · √x', (x) => 2 * Math.sqrt(x), (x) => (4 / 3) * x ** 1.5] };
wz({ id: 'riemann', icon: 'chart-column', col: 'var(--blue)', name: 'Fläche füllen', sub: 'Mit immer schmaleren Rechtecken zur genauen Fläche.',
  s: { f: 'x2', n: 6, b: 4, m: 'unter' },
  ctl: (s, api) => [wzSeg(Object.entries(INTF).map(([k, v]) => [k, v[0]]), s.f, (k) => { s.f = k; api.redo(); }), wzSeg([['unter', 'Linker Rand'], ['ober', 'Rechter Rand'], ['mitte', 'Mitte']], s.m, (k) => { s.m = k; api.redo(); }), wzR(api, 'Rechtecke', 'n', 1, 80), wzR(api, 'Obere Grenze', 'b', 1, 5, 0.5)],
  view: (s) => { const F = INTF[s.f][1], A = wzV.axes(460, 300, [0, 5.4], [0, 6.6], { lab: 1, laby: 2, m: [8, 10, 22, 26] }), w = s.b / s.n; let g = A.bg; for (let i = 0; i < s.n; i++) { const x = i * w, y = F(s.m === 'unter' ? x : s.m === 'ober' ? x + w : x + w / 2); g += wzV.r(A.X(x), A.Y(y), A.X(w) - A.X(0), A.Y(0) - A.Y(y), 0, `fill:#3b82f655;stroke:#3b82f6;stroke-width:${s.n > 40 ? 0.4 : 1}`); } return wzV.svg(460, 300, g + A.plot(F, 'stroke:var(--accent)') + wzV.l(A.X(s.b), A.Y(0), A.X(s.b), A.Y(F(s.b)), 'stroke:var(--accent);stroke-width:2'), 'Fläche unter der Kurve'); },
  out: (s) => { const [n, F, G] = INTF[s.f], w = s.b / s.n; let S = 0; for (let i = 0; i < s.n; i++) S += w * F(s.m === 'unter' ? i * w : s.m === 'ober' ? (i + 1) * w : (i + 0.5) * w); const E = G(s.b) - G(0); s.err = Math.abs(S - E) / E; return wzFacts([['Summe der Rechtecke', wzN(S, 3), WZC.b], [`Integral von 0 bis ${wzN(s.b)}`, wzN(E, 3)], ['Abweichung', `${wzN(s.err * 100, 2)} %`]]); },
  missions: [['Komm mit linkem Rand unter 2 % Abweichung.', (s) => s.m === 'unter' && s.err < 0.02], ['Schaffe weniger als 0,5 % mit höchstens 10 Rechtecken.', (s) => s.n <= 10 && s.err < 0.005], ['Finde eine Funktion, bei der ein einziges Rechteck genau stimmt.', (s) => s.n === 1 && s.err < 1e-9]],
  tip: 'Mit unendlich vielen, unendlich schmalen Rechtecken wird die Summe zum Integral. Die Stammfunktion ist die Abkürzung: obere Grenze einsetzen minus untere Grenze einsetzen.' });

/* =====================  ZUFALL  ===================== */
const mBinom = (n, k, p) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return c * p ** k * (1 - p) ** (n - k); };
wz({ id: 'galton', icon: 'triangle', col: 'var(--indigo)', name: 'Galton-Brett', sub: 'Jede Kugel fällt zufällig. Zusammen ergeben sie immer dieselbe Form.',
  s: { p: 0.5, bins: Array(11).fill(0), balls: [], q: 0, n: 0, acc: 0 },
  ctl: (s, api) => [wzB('1 Kugel', () => { s.q++; }), wzB('50 Kugeln', () => { s.q += 50; }, 'primary'), wzB('Leeren', () => { Object.assign(s, { bins: Array(11).fill(0), balls: [], q: 0, n: 0 }); api.upd(); }), wzR(api, 'Chance für rechts', 'p', 0.1, 0.9, 0.1, (v) => `${Math.round(v * 100)} %`)],
  tick: (s, dt, api) => { if (!s.q && !s.balls.length) return false; s.acc += dt; const gap = s.q > 60 ? 0.012 : 0.05; while (s.q && s.acc > gap) { s.acc -= gap; s.q--; s.balls.push({ r: 0, k: 0, t: 0, d: Math.random() < s.p ? 1 : 0 }); } if (!s.q) s.acc = 0; for (const b of s.balls) { b.t += dt * 7; if (b.t >= 1) { b.t = 0; b.k += b.d; b.r++; b.d = Math.random() < s.p ? 1 : 0; if (b.r >= 10) { b.dead = 1; s.bins[b.k]++; s.n++; } } } const l = s.balls.length; s.balls = s.balls.filter((b) => !b.dead); if (l !== s.balls.length) api.check(); },
  view: (s) => { const u = 32, X = (r, k) => 210 + (k - r / 2) * u, Y = (r) => 22 + r * 14.5; let g = ''; for (let r = 0; r < 10; r++) for (let k = 0; k <= r; k++) g += wzV.c(X(r, k), Y(r) + 6, 2.6, 'fill:var(--muted)'); const mx = Math.max(8, ...s.bins, ...Array.from({ length: 11 }, (_, k) => mBinom(10, k, s.p) * s.n)); for (let k = 0; k <= 10; k++) { const h = (s.bins[k] / mx) * 120; g += wzV.r(X(10, k) - 13, 308 - h, 26, h, 3, 'fill:#6366f1') + wzV.l(X(10, k) - 16, 190, X(10, k) - 16, 308, 'stroke:var(--line);stroke-width:2') + wzV.t(X(10, k), 323, String(k), { s: 11.5, f: 'var(--muted)' }); if (s.bins[k]) g += wzV.t(X(10, k), 303 - h, String(s.bins[k]), { s: 10.5, h: 1 }); } if (s.n > 20) g += wzV.line(Array.from({ length: 11 }, (_, k) => [X(10, k), 308 - ((mBinom(10, k, s.p) * s.n) / mx) * 120]), `stroke:${WZC.o};stroke-width:2.5`); for (const b of s.balls) { const x0 = X(b.r, b.k), x1 = X(b.r + 1, b.k + b.d); g += wzV.c(x0 + (x1 - x0) * b.t, Y(b.r) - 2 + 14.5 * b.t * b.t - 6 * Math.sin(Math.PI * b.t), 4.5, 'fill:#f97316'); } return wzV.svg(420, 330, g, 'Galton-Brett'); },
  out: (s) => { const m = s.n ? s.bins.reduce((a, v, k) => a + v * k, 0) / s.n : 0; return [wzFacts([['Kugeln', String(s.n)], ['Durchschnittliches Fach', s.n ? wzN(m) : '–'], ['Erwartet: n · p', wzN(10 * s.p, 1), WZC.o]])]; },
  missions: [['Lass 100 Kugeln fallen.', (s) => s.n >= 100], ['Verschiebe den Berg nach rechts: Durchschnitt über 7 mit 50 Kugeln.', (s) => s.n >= 50 && s.bins.reduce((a, v, k) => a + v * k, 0) / s.n > 7], ['Triff ein ganz äußeres Fach (0 oder 10).', (s) => s.bins[0] + s.bins[10] > 0]],
  tip: 'Eine Kugel macht zehn Zufallsentscheidungen. Ins Fach 10 führt nur ein einziger Weg, ins Fach 5 führen 252 Wege. Darum ist die Mitte voll. Die orange Kurve ist die Binomialverteilung.' });

wz({ id: 'urne', icon: 'gem', col: 'var(--pink)', name: 'Urne und Baum', sub: 'Zieh zwei Kugeln. Der Baum zeigt alle Wahrscheinlichkeiten.',
  s: { r: 3, b: 2, back: false, last: null, n: 0, same: 0 },
  ctl: (s, api) => [wzR(api, 'Rote Kugeln', 'r', 1, 6, 1, undefined, WZC.r), wzR(api, 'Blaue Kugeln', 'b', 1, 6, 1, undefined, WZC.b), wzSeg([[false, 'Ohne Zurücklegen'], [true, 'Mit Zurücklegen']], s.back, (k) => { s.back = k; api.redo(); }), wzB('Zweimal ziehen', () => { const d = (r, b) => (Math.random() * (r + b) < r ? 'r' : 'b'), x = d(s.r, s.b), k = s.back ? 0 : 1, y = d(s.r - (x === 'r' ? k : 0), s.b - (x === 'b' ? k : 0)); s.last = x + y; s.n++; if (x === y) s.same++; if (typeof sfx === 'function') sfx('pop'); api.upd(); }, 'primary')],
  view: (s) => { const { r, b } = s, k = s.back ? 0 : 1, N = r + b, M = N - k; let g = wzV.p('M22,120 Q14,236 82,240 Q150,236 142,120 Z', 'fill:var(--card);stroke:var(--muted);stroke-width:3') + wzV.e(82, 120, 60, 11, 'fill:var(--fill);stroke:var(--muted);stroke-width:3'); [...Array(r).fill(WZC.r), ...Array(b).fill(WZC.b)].forEach((c, i) => { const j = i % 2 ? N - 1 - (i >> 1) : i >> 1, row = j < 4 ? 0 : j < 8 ? 1 : 2; const x = 46 + (j % 4) * 24 + (row % 2) * 6, y = 222 - row * 23; g += wzV.c(x, y, 11, `fill:${c}`) + wzV.c(x - 3.5, y - 4, 2.8, 'fill:#fff9'); });
    const f = (a, n) => `${a}/${n}`, nd = (x, y, c, on) => (on ? wzV.c(x, y, 19, 'fill:none;stroke:var(--accent);stroke-width:4') : '') + wzV.c(x, y, 13, `fill:${c}`), br = (x0, y0, x1, y1, t, on) => wzV.l(x0, y0, x1, y1, `stroke:${on ? 'var(--accent)' : 'var(--muted)'};stroke-width:${on ? 4 : 2}`) + wzV.t((x0 + x1) / 2, (y0 + y1) / 2 - 8, t, { b: 1, s: 14, h: 1 }); const L = s.last || ''; g += br(190, 150, 270, 85, f(r, N), L[0] === 'r') + br(190, 150, 270, 215, f(b, N), L[0] === 'b');
    const leaf = [['rr', 85, 45, r - k, WZC.r, r], ['rb', 85, 118, b, WZC.b, r], ['br', 215, 182, r, WZC.r, b], ['bb', 215, 255, b - k, WZC.b, b]]; for (const [id, y0, y1, a, c, a1] of leaf) { g += br(270, y0, 360, y1, f(a, M), L === id) + nd(360, y1, c, L === id); const z = a1 * a, n = N * M, d = m4Gcd(z, n) || 1; g += wzV.t(384, y1 + 5, `${z / d}/${n / d} = ${wzN((100 * z) / n, 1)} %`, { a: 'start', b: L === id, s: 13.5 }); } g += nd(270, 85, WZC.r) + nd(270, 215, WZC.b) + wzV.c(190, 150, 6, 'fill:var(--text)'); return wzV.svg(490, 290, g, 'Urne und Baumdiagramm'); },
  out: (s) => { const k = s.back ? 0 : 1, N = s.r + s.b, p = (s.r * (s.r - k) + s.b * (s.b - k)) / (N * (N - k)); s.ps = p; return [wzFacts([['Zwei gleiche Farben', `${wzN(100 * p, 1)} %`], ['Bei dir bisher', s.n ? `${s.same} von ${s.n}` : 'noch nicht gezogen']]), wzSay('Entlang eines Weges malnehmen, verschiedene Wege zusammenzählen.')]; },
  missions: [['Zieh zwei gleiche Kugeln.', (s) => s.n > 0 && s.last[0] === s.last[1]], ['Stell die Urne so ein, dass gleiche Farben genau 50 % haben.', (s) => Math.abs(s.ps - 0.5) < 1e-9], ['Mach zwei blaue Kugeln unmöglich.', (s) => s.b === 1 && !s.back]],
  tip: 'Ohne Zurücklegen ist beim zweiten Zug eine Kugel weniger drin, darum ändern sich die Brüche. Mit Zurücklegen bleiben sie gleich.' });

wz({ id: 'tore', icon: 'gift', col: 'var(--yellow)', name: 'Drei Tore', sub: 'Hinter einem Tor ist ein Fahrrad, hinter zwei Toren eine Ziege. Bleiben oder wechseln?', plain: true,
  s: { win: 1, pick: -1, open: -1, end: false, st: { bleib: [0, 0], wechsel: [0, 0] } },
  view: (s, api) => { const fresh = () => { Object.assign(s, { win: m4R(3), pick: -1, open: -1, end: false }); api.upd(); };
    const goat = '<svg viewBox="0 0 80 80" width="70%"><g fill="#f3eee4" stroke="#7a6a55" stroke-width="2"><ellipse cx="42" cy="50" rx="21" ry="13"/><path d="M28,60v14M36,62v12M48,62v12M56,60v14"/><path d="M23,48 Q10,42 14,30 Q24,22 31,36Z"/><path d="M19,28 Q14,16 6,17M24,27 Q24,14 16,12" fill="none"/></g><circle cx="18" cy="34" r="1.8" fill="#333"/><path d="M14,42l-1,8 4,-6z" fill="#cfc4b0"/></svg>', bike = '<svg viewBox="0 0 80 80" width="80%"><g fill="none" stroke-width="3.5" stroke="#333"><circle cx="20" cy="54" r="14"/><circle cx="60" cy="54" r="14"/></g><path d="M20,54L32,32H54L60,54M32,32L42,54H20M42,54L54,32M28,28h9M54,32l-2,-9h9" fill="none" stroke="#dc2626" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return [el('div', { class: 'wz-doors' }, [0, 1, 2].map((i) => { const op = s.open === i || (s.end && (i === s.pick || i === s.win)), b = el('button', { type: 'button', class: `wz-door ${op ? 'open' : ''} ${s.pick === i ? 'pick' : ''}`, 'aria-label': `Tor ${i + 1}${op ? (i === s.win ? ', Fahrrad' : ', Ziege') : ''}`, onclick: () => {
        if (s.end || s.open === i) return; if (s.pick < 0) { s.pick = i; const c = [0, 1, 2].filter((k) => k !== i && k !== s.win); s.open = c[m4R(c.length)]; buzz?.(5); api.upd(); return; }
        const k = i === s.pick ? 'bleib' : 'wechsel'; s.pick = i; s.end = true; const w = i === s.win; s.st[k][0] += w; s.st[k][1]++; if (typeof sfx === 'function') sfx(w ? 'win' : 'nope'); if (w) confetti?.(30); api.upd(); } }, op ? '' : String(i + 1)); if (op) b.innerHTML = i === s.win ? bike : goat; return b; })),
      el('p', { class: 'center wz-say' }, s.end ? (s.pick === s.win ? el('b', { class: 'wz-ok' }, 'Gewonnen!') : el('b', { class: 'wz-no' }, 'Leider eine Ziege.')) : s.pick < 0 ? 'Wähle ein Tor.' : `Hinter Tor ${s.open + 1} ist eine Ziege. Bleibst du bei Tor ${s.pick + 1} oder wechselst du?`),
      el('div', { class: 'row gap wrap en-ctrl' }, s.end ? wzB('Nochmal', fresh, 'primary') : null, wzB('200 Runden simulieren', () => { for (let i = 0; i < 200; i++) { const w = m4R(3), p = m4R(3); s.st.bleib[0] += w === p; s.st.bleib[1]++; s.st.wechsel[0] += w !== p; s.st.wechsel[1]++; } s.sim = true; api.upd(); }))]; },
  out: (s) => { const f = ([w, n]) => (n ? `${w} von ${n} (${Math.round((100 * w) / n)} %)` : 'noch nie'); return wzFacts([['Gewonnen durch Bleiben', f(s.st.bleib), WZC.b], ['Gewonnen durch Wechseln', f(s.st.wechsel), WZC.o]]); },
  missions: [['Gewinne das Fahrrad.', (s) => s.end && s.pick === s.win], ['Gewinne durch Wechseln.', (s) => s.end && s.st.wechsel[0] > 0], ['Simuliere 200 Runden und vergleiche.', (s) => s.sim]],
  tip: 'Am Anfang triffst du mit 1/3 das Fahrrad. Mit 2/3 stehst du vor einer Ziege, und dann verrät dir das geöffnete Tor genau, wo das Fahrrad ist. Darum gewinnt Wechseln in zwei von drei Fällen.' });

/* =====================  Regale in der Mathe-Seite  ===================== */
for (const [id, icon, col, name, sub, raw] of [
  ['bruch', 'chart-pie', 'var(--orange)', 'Bruch-Pizza', 'Brüche vergleichen und verrechnen', () => bruCard()], ['waage', 'scale', 'var(--teal)', 'Gleichungs-Waage', 'Auf beiden Seiten dasselbe tun', () => waaCard()],
  ['pyth', 'triangle-right', 'var(--green)', 'Pythagoras', 'Quadrate über den Seiten', () => pytCard()], ['trig', 'compass', 'var(--purple)', 'Sinus und Co.', 'Einheitskreis und Dreieck', () => trgCard()], ['koerper3d', 'gem', 'var(--blue)', 'Körper in 3D', 'Drehen, Volumen, Oberfläche', () => koeCard()],
  ['plotter', 'chart-line', 'var(--blue)', 'Graphen', 'Regler verändern die Kurve', () => fnCard()], ['zufall', 'dice-5', 'var(--green)', 'Münze und Würfel', 'Tausendmal werfen', () => zufCard()],
]) wz({ id, icon, col, name, sub, raw });

const M5_SHELF = { alg: ['kuchen', 'rechenweg', 'bruch', 'sieb', 'dezifeld', 'prozentfeld', 'zahlstrahl', 'termfeld', 'waage', 'binomfeld', 'wurzelfeld', 'zehner'], geo: ['quader', 'pyth', 'kreisflaeche', 'trig', 'koerper3d', 'vektorfeld'], fn: ['plotter', 'zweigeraden', 'nullstellen', 'wachstum', 'falten', 'tangente', 'schachtel', 'riemann'], zufall: ['zufall', 'galton', 'urne', 'tore'] };
const M3_EXTRA = Object.fromEntries(Object.entries(M5_SHELF).map(([k, ids]) => [k, () => wzShelf(`mathe-${k}`, ids)]));
delete M3_SUB.alg; delete M3_SUB.geo;
WZ_QUIZ.mathe = { bruchteil: 'kuchen', kopf: 'rechenweg', teil: 'sieb', brueche: 'bruch', dezimal: 'dezifeld', koerper: 'quader', prozent: 'prozentfeld', negativ: 'zahlstrahl', terme: 'termfeld', gleich: 'waage', binom: 'binomfeld', lgs: 'zweigeraden', pyth: 'pyth', wurzel: 'wurzelfeld', potenz: 'zehner', zylinder: 'kreisflaeche', quad: 'nullstellen', expo: 'wachstum', trig: 'trig', ableit: 'tangente', extrem: 'schachtel', log: 'falten', integral: 'riemann', wahrsch: 'galton', vektor: 'vektorfeld' };
