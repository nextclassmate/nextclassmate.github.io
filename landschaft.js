/* NextClassmate – Heute als Landschaft (Premium): Tests und Aufgaben sind Berge, der Weg nach vorn ist die Zeit.
   Oben links auf „Heute“ schaltet man zwischen Tagesbogen und Landschaft um. Ohne Premium öffnet die Landschaft eine Vorschau:
   ein Flug über eine Beispielwoche. Mit Premium (hatPremium in config.js) stehen dort die eigenen Tests und Aufgaben.
   Gezeichnet wird mit WebGL 2, ohne Bibliothek. Das Gelände wird einmal berechnet, danach bewegt sich nur die Kamera. */
'use strict';

const LS_TAG = 2.1, LS_START = 3.4; // so weit liegt ein Tag vom nächsten entfernt, so weit vorn beginnt „heute“
const LS_TAGE = 21;

/* ---------- Woraus die Berge entstehen ---------- */
const lsWann = (n) => (n < 0 ? 'überfällig' : n === 0 ? 'heute' : n === 1 ? 'morgen' : `in ${n} Tagen`);
// Setzt die Berge abwechselnd links und rechts neben den Weg
function lsSetzen(l) {
  let test = false;
  return l.sort((a, b) => a.n - b.n).map((b, i) => {
    const s = i % 2 ? 1 : -1, neu = { ...b, wann: b.wann || lsWann(b.n), x: s * (b.klein ? 1.35 + (i % 3) * 0.3 : 2.1 + (i % 3) * 0.35), z: LS_START + Math.max(0, b.n) * LS_TAG + (i % 2) * 0.5, breit: b.klein ? 0.75 : 1.5 + b.hoch * 0.25 };
    if (!b.klein && !test) { test = true; neu.naechster = true; }
    return neu;
  });
}
function lsBerge() {
  const heute = todayIso(), out = [];
  state.events.map((e) => ({ e, n: daysBetween(heute, e.date) })).filter((x) => x.n >= 0 && x.n <= LS_TAGE).sort((a, b) => a.n - b.n).slice(0, 6)
    .forEach(({ e, n }) => out.push({ n, hoch: e.type === 'klassenarbeit' || e.type === 'klausur' ? 2.7 : e.type === 'test' ? 2.2 : 1.7, name: e.subject || e.title || EVENT_TYPES[e.type] || 'Termin', auf: () => viewTest(e) }));
  // Hausaufgaben für denselben Tag sind ein Hügel
  const tage = new Map();
  state.homework.filter((h) => !h.done && h.due).forEach((h) => { const n = Math.max(-1, daysBetween(heute, h.due)); if (n <= LS_TAGE) tage.set(n, [...(tage.get(n) || []), h]); });
  [...tage].sort((a, b) => a[0] - b[0]).slice(0, 4).forEach(([n, l]) => out.push({ n, hoch: Math.min(1.2, 0.75 + l.length * 0.12), klein: true, name: l.length === 1 ? l[0].subject || 'Aufgabe' : `${l.length} Aufgaben`, auf: () => showView('homework') }));
  return lsSetzen(out);
}
const lsBeispiel = () => lsSetzen([{ n: 1, hoch: 0.95, klein: true, name: '2 Aufgaben' }, { n: 2, hoch: 2.7, name: 'Mathe' }, { n: 4, hoch: 2.1, name: 'Englisch' }, { n: 5, hoch: 1, klein: true, name: 'Bio' }, { n: 7, hoch: 2.8, name: 'Physik' }, { n: 9, hoch: 2.3, name: 'Deutsch' }]);

/* ---------- Gelände ---------- */
const lsZufall = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function lsRauschen(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10);
  const a = lsZufall(i, j), b = lsZufall(i + 1, j), c = lsZufall(i, j + 1), d = lsZufall(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// Grate: das Rauschen wird an der Mitte gefaltet, dadurch entstehen Kanten statt Hügel
function lsGrat(x, y) { let s = 0, a = 0.5, w = 1; for (let i = 0; i < 5; i++) { let n = 1 - Math.abs(lsRauschen(x, y) * 2 - 1); n *= n * w; w = Math.min(1, n * 1.6); s += n * a; a *= 0.5; [x, y] = [x * 1.7 + y * 1.2 + 3.1, y * 1.7 - x * 1.2 + 7.7]; } return s; }
const lsWeg = (z) => Math.sin(z * 0.23) * 0.55;
function lsBerg(x, z, b) {
  // Am Weg bleibt immer ein Tal frei, sonst fliegt die Kamera durch den Hang
  const frei = Math.min(1, Math.max(0, (Math.abs(x - lsWeg(z)) - 0.12) / 0.95)); if (!frei) return 0;
  const dx = (x - b.x) / b.breit, dz = (z - b.z) / b.breit, e = Math.hypot(dx, dz); if (e > 2.3) return 0;
  // Grate laufen vom Gipfel nach unten, dazwischen liegen Rinnen
  const g = lsGrat(x * 0.95 + b.x * 9 + 40, z * 0.95 + b.z * 3), weg = Math.min(1, e / 0.45), form = Math.max(0, 1 - e * (1.28 - 0.62 * g * weg) / 2);
  return frei * frei * (3 - 2 * frei) * b.hoch * form ** 2.1 * (1 - weg * 0.5 * (1 - Math.min(1, g * 1.35)));
}
function lsHoehe(x, z, berge) {
  const vomWeg = Math.abs(x - lsWeg(z)), tal = Math.min(1, Math.max(0, (vomWeg - 0.5) / 2.2)), rand = Math.min(1, Math.max(0, (vomWeg - 3.6) / 4)), g = lsGrat(x * 0.55 + 20, z * 0.55);
  let h = 0.05 * lsRauschen(x * 2, z * 2) + tal * g * 0.42 + rand * rand * (0.5 + g * 2.1);
  for (const b of berge) h += lsBerg(x, z, b);
  return h;
}

/* ---------- Bühne: eine Fläche mit Kamera und Schildern ---------- */
const LS_ECKEN = `#version 300 es
in vec3 ort; in vec3 norm; uniform vec3 kam; uniform vec4 dreh; uniform vec2 linse; uniform float auf; uniform vec4 senke; uniform float meer; uniform float zeit;
out vec3 o; out vec3 n; out float stoff;
void main(){ o=ort; stoff=norm.y; vec2 s=ort.xz-senke.xy; o.y=(ort.y+meer)*auf*(1.-senke.w*exp(-dot(s,s)/(senke.z*senke.z)))-meer; n=normalize(vec3(norm.x*max(auf,.01),norm.y,norm.z*max(auf,.01))); if(meer>0.&&stoff>.25&&stoff<.4) o.y+=.018*sin(zeit*1.3+o.z*4.); vec3 p=vec3(o.x,meer>0.?max(o.y,0.):o.y,o.z)-kam;
 p=vec3(p.x*dreh.y-p.z*dreh.x,p.y,p.x*dreh.x+p.z*dreh.y); p=vec3(p.x,p.y*dreh.w-p.z*dreh.z,p.y*dreh.z+p.z*dreh.w);
 gl_Position=vec4(p.x*linse.x,p.y*linse.y,p.z*1.002-.1,p.z); }`;
const LS_H_ECKEN = `#version 300 es
in vec2 ort; out vec2 q; void main(){ q=ort; gl_Position=vec4(ort,.9999,1.); }`;
// Lichter: Strahlen über den Gipfeln und Funken, die auf dem Weg nach vorn ziehen
const LS_L_ECKEN = `#version 300 es
in vec3 ort; in vec4 art; uniform vec3 kam; uniform vec4 dreh; uniform vec2 linse; uniform float dpr; out vec4 a; out float nah;
void main(){ a=art; vec3 p=ort-kam; p=vec3(p.x*dreh.y-p.z*dreh.x,p.y,p.x*dreh.x+p.z*dreh.y); p=vec3(p.x+(art.x<2.?art.x*art.w:0.),p.y*dreh.w-p.z*dreh.z,p.y*dreh.z+p.z*dreh.w);
 nah=smoothstep(1.,4.,p.z); gl_Position=vec4(p.x*linse.x,p.y*linse.y,p.z*1.002-.1,p.z); gl_PointSize=clamp(art.w*dpr*linse.y*30./max(.4,p.z),1.,26.*dpr); }`;
const LS_LICHT = `#version 300 es
precision highp float; in vec4 a; in float nah; out vec4 f; uniform vec3 blau; uniform bool punkt;
void main(){ vec3 c=mix(mix(blau,vec3(.8,.9,1.),.65),vec3(1.,.82,.25),min(a.z,1.)); if(a.z>1.5) c=vec3(1.,.16,.12); float k;
 if(punkt){ float d=length(gl_PointCoord-.5)*2.; k=(1.-smoothstep(.22,.34,d))+.35*exp(-d*d*5.)*(1.-d); } else { float q=a.w>0.?abs(a.x):abs(a.x)/max(a.y,.001); k=((1.-smoothstep(.1,.2,q))+.35*exp(-q*q*7.)*(1.-q))*(1.-a.y)*(1.-a.y); }
 f=vec4(c*max(0.,k)*(punkt?a.y:.8*nah),0.); }`;

function lsBuehne(box, liste, { art = 'berge', flug = false, tippen, weit } = {}) {
  const welt = LS_WELTEN[art] || LS_WELTEN.berge;
  const flaeche = el('canvas', { 'aria-hidden': 'true' }), schilder = el('div', { class: 'ls-schilder' }), gl = flaeche.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  box.classList.add(`ls-w-${art}`); box.append(flaeche, schilder);
  // Im Hochformat stehen die Berge näher am Weg, sonst liegen sie außerhalb des Bildes
  const eng = Math.min(1, Math.max(0.45, 0.28 + box.clientWidth / box.clientHeight * 0.45)), berge = liste.map((b) => ({ ...b, x: b.x * eng, breit: b.breit * (0.55 + 0.45 * eng) }));
  if (!gl) { box.classList.add('ohne'); return { ende() {}, geh() {}, zuTag() {}, los() {}, puls() {} }; }
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, letzter = Math.max(LS_START, ...berge.map((b) => b.z)), LANG = letzter + 25, NX = 150, NZ = Math.round(LANG / 0.1), BR = 11;
  let P = new Float32Array(0), I = new Uint32Array(0), hoehe = () => 0, gipfel, planeten = null;
  if (welt.hoehe) {
  // Höhen auf einem Gitter, zur Mitte hin enger
  const quer = (i) => { const t = i / NX * 2 - 1; return BR * (0.55 * t + 0.45 * t ** 3); }, laengs = (j) => j / NZ * LANG - 3;
  const H = new Float32Array((NX + 1) * (NZ + 1)); P = new Float32Array(H.length * 6); I = new Uint32Array(NX * NZ * 6);
  for (let j = 0, k = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) H[k++] = welt.hoehe(quer(i), laengs(j), berge);
  const an = (i, j) => H[Math.min(NZ, Math.max(0, j)) * (NX + 1) + Math.min(NX, Math.max(0, i))];
  for (let j = 0, k = 0, m = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const il = Math.max(0, i - 1), ir = Math.min(NX, i + 1);
    P.set([quer(i), an(i, j), laengs(j), -(an(ir, j) - an(il, j)) / (quer(ir) - quer(il)), 1, -(an(i, j + 1) - an(i, j - 1)) / (2 * LANG / NZ)], k); k += 6;
    if (i < NX && j < NZ) { const a = j * (NX + 1) + i; I.set([a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1], m); m += 6; }
  }
  hoehe = (x, z) => (welt.meer ? Math.max(0, welt.hoehe(x, z, berge)) : welt.hoehe(x, z, berge));
  // Der höchste Gitterpunkt am Berg, dort steht das Schild
  gipfel = berge.map((b) => { let best = [b.x, 0, b.z]; for (let j = 0; j <= NZ; j++) if (Math.abs(laengs(j) - b.z) < 0.4) for (let i = 0; i <= NX; i++) if (Math.abs(quer(i) - b.x) < 0.4 && an(i, j) > best[1]) best = [quer(i), an(i, j), laengs(j)]; return best; });
  if (welt.dinge) {
    // Bäume, Hütten, Leuchttürme und Boote kommen ins selbe Netz
    const auf = (x, z) => { const t = x / BR; let u = t; for (let k = 0; k < 6; k++) u -= (0.55 * u + 0.45 * u ** 3 - t) / (0.55 + 1.35 * u * u); const i = Math.min(NX - 0.01, Math.max(0, (u + 1) / 2 * NX)), j = Math.min(NZ - 0.01, Math.max(0, (z + 3) / LANG * NZ)), a = Math.floor(i), c = Math.floor(j), f = i - a, g = j - c; return (an(a, c) * (1 - f) + an(a + 1, c) * f) * (1 - g) + (an(a, c + 1) * (1 - f) + an(a + 1, c + 1) * f) * g; };
    const D = welt.dinge(auf, berge, gipfel, LANG), P2 = new Float32Array(P.length + D.P.length), I2 = new Uint32Array(I.length + D.I.length), ab = P.length / 6; P2.set(P); P2.set(D.P, P.length); I2.set(I); I2.set(D.I.map((k) => k + ab), I.length); P = P2; I = I2;
  }
  } else if (welt.netz) ({ P, I, hoehe, gipfel } = welt.netz(berge, LANG));
  else {
    // Weltall: Planeten in verschiedenen Höhen, der nächste Test ist golden
    planeten = berge.map((b, i) => ({ m: [b.x * 1.35, 1.1 + Math.sin(i * 2.4 + 0.7) * 0.5, b.z], r: b.hoch * (b.klein ? 0.34 : 0.43) * (0.62 + 0.38 * eng), farbe: b.naechster ? [1, 0.76, 0.24] : b.klein ? [0.72, 0.76, 0.86] : LS_PLANETEN[i % LS_PLANETEN.length], ring: !b.klein && i % 2 }));
    gipfel = planeten.map((p) => [p.m[0], p.m[1] + p.r, p.m[2]]);
  }

  // Die Kamera folgt einer geglätteten Linie über dem Weg, nicht jedem Buckel im Gelände
  const kurve = welt.augen ? () => welt.augen - 0.75 : (() => {
    const n = Math.ceil(LANG / 0.1), roh = Array.from({ length: n }, (_, i) => Math.max(...[-0.5, 0, 0.5].map((d) => hoehe(lsWeg(i * 0.1 - 1.5) * 0.8 + d, i * 0.1 - 3)))), hoch = roh.map((_, i) => Math.max(0.5, ...roh.slice(Math.max(0, i - 12), i + 13)));
    const glatt = hoch.map((_, i) => { let s = 0, w = 0; for (let k = -30; k <= 30; k++) { const g = Math.exp(-k * k / 200); s += g * hoch[Math.min(n - 1, Math.max(0, i + k))]; w += g; } return s / w; });
    return (z) => { const p = Math.min(n - 1.001, Math.max(0, (z + 3) / 0.1)), i = Math.floor(p), f = p - i; return glatt[i] + (glatt[i + 1] - glatt[i]) * f; };
  })();
  const bau = (v, f, zwei = 'norm') => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([art, s]) => { const x = gl.createShader(art); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }); gl.bindAttribLocation(p, 0, 'ort'); gl.bindAttribLocation(p, 1, zwei); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Landschaft: ${gl.getProgramInfoLog(p)}`); const cache = {}; return { p, u: (n) => (cache[n] ??= gl.getUniformLocation(p, n)) }; };
  const land = welt.boden && bau(LS_ECKEN, welt.boden), himmel = bau(LS_H_ECKEN, welt.himmel), licht = bau(LS_L_ECKEN, LS_LICHT, 'art');
  const vLand = gl.createVertexArray(); gl.bindVertexArray(vLand); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
  const vHimmel = gl.createVertexArray(); gl.bindVertexArray(vHimmel); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // Strahlen: x quer, y Höhe im Strahl, z gelb, w halbe Breite; Funken: x = 2, y Helligkeit, w Größe
  const strahl = (b, i, ab, t) => {
    if (b.klein || welt.licht === 'keins') return [];
    const [x, y, z] = gipfel[i];
    // Leuchtturm: zwei Lichtkegel drehen sich um die Spitze
    if (welt.licht === 'leuchtturm') return [0, Math.PI].flatMap((halb) => { const w = t * 0.7 + i * 1.9 + halb, e = (q, h) => [x + Math.cos(w) * 5 * h, y - 0.02 + h * q * 0.42, z + Math.sin(w) * 5 * h, q, h, b.naechster ? 1 : 0, 0]; return [e(0, 0), e(-1, 1), e(1, 1)].flat(); });
    const e = (q, h) => [x, y + ab + h * 5, z, q, h, b.naechster ? 1 : 0, 0.09]; return [e(-1, 0), e(1, 0), e(-1, 1), e(1, 0), e(1, 1), e(-1, 1)].flat();
  };
  const auto = art === 'stadt', FUNKEN = 150, funken = new Float32Array(FUNKEN * 7), vLicht = gl.createVertexArray(), pLicht = gl.createBuffer(); gl.bindVertexArray(vLicht); gl.bindBuffer(gl.ARRAY_BUFFER, pLicht); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

  const probe = el('i', { style: 'color: var(--r1, #4d68ff)' }); box.append(probe);
  const rgb = (getComputedStyle(probe).color.match(/[\d.]+/g) || [77, 104, 255]).slice(0, 3).map(Number), teiler = /^rgb/.test(getComputedStyle(probe).color) ? 255 : 1, blau = rgb.map((x) => x / teiler); probe.remove();
  const tafeln = berge.map((b) => { const k = el(tippen ? 'button' : 'div', { ...(tippen && { type: 'button', onclick: () => tippen(b) }), class: `ls-tafel ${b.klein ? 'klein' : ''} ${b.naechster ? 'naechster' : ''}` }, el('b', {}, b.name), el('span', {}, b.wann)); schilder.append(k); return k; });

  // Wo die Kamera steht, wenn ein Tag dran ist: kurz davor, damit sein Berg im Bild ist
  const beiTag = (n) => Math.max(0, n * LS_TAG - 1.7), tagBei = (c) => (c < 0.2 ? 0 : Math.round((c + 1.7) / LS_TAG)), STRECKE = beiTag(Math.max(0, ...berge.map((b) => b.n))), naechster = berge.findIndex((b) => b.naechster);
  const erledigt = flug ? berge.findIndex((b) => b.klein) : -1;
  let schaerfe = art === 'all' ? 1.5 : 2, langsam = 0, letztes = 0, weg = 0, wegZiel = 0, wegAb = 0, bild = 0, start = 0, zuletzt = 0, cam = 0, ziel = 0, welleAb = -1e9, sichtbar = true, aus = false, tag = null;
  function malen(t) {
    const W = box.clientWidth, HH = box.clientHeight; if (!W || !HH) return;
    const dpr = Math.min(schaerfe, devicePixelRatio || 1), w = Math.round(W * dpr), h = Math.round(HH * dpr); if (flaeche.width !== w || flaeche.height !== h) { flaeche.width = w; flaeche.height = h; }
    const auf = ruhig ? 1 : 1 - (1 - Math.min(1, t / 1.8)) ** 3, hochkant = Math.min(1, Math.max(0, 1.25 - W / HH)), wackel = ruhig ? 0 : 1;
    const kz = cam - 0.4 - hochkant * 1.5, kx = lsWeg(kz + 1.5) * 0.8 + wackel * Math.sin(t * 0.21) * 0.16, ky = kurve(kz) + 0.75 + hochkant * 0.4 + wackel * Math.sin(t * 0.33) * 0.05;
    // Der Blick geht zu dem, was an diesem Tag ansteht
    let schau = 0, summe = 0.35; berge.forEach((b, i) => { const g = Math.exp(-(((cam - beiTag(b.n)) / 1.3) ** 2)) * (b.klein ? 0.35 : 1); schau += g * Math.atan2(gipfel[i][0] - kx, gipfel[i][2] - kz); summe += g; });
    const gier = (lsWeg(kz + 5) - kx) / 9 + schau / summe * (0.25 + 0.4 * hochkant) + wackel * Math.sin(t * 0.17) * 0.05, nick = -0.03 - hochkant * 0.06, brenn = hochkant > 0.2 ? 1.5 + hochkant * 0.45 : 1.5;
    const linse = [brenn * HH / W * (W / HH > 2.1 ? W / HH / 2.1 : 1), brenn], dreh = [Math.sin(gier), Math.cos(gier), Math.sin(-nick), Math.cos(nick)];
    const alt = (t - welleAb) * 5.5;
    gl.viewport(0, 0, w, h); gl.clear(gl.DEPTH_BUFFER_BIT);
    if (land) {
    gl.useProgram(land.p); gl.uniform1f(land.u('zeit'), ruhig ? 3 : t); gl.uniform1f(land.u('meer'), welt.meer || 0); gl.uniform3f(land.u('kam'), kx, ky, kz); gl.uniform4fv(land.u('dreh'), [dreh[0], dreh[1], -dreh[2], dreh[3]]); gl.uniform2fv(land.u('linse'), linse); gl.uniform1f(land.u('auf'), auf); gl.uniform3fv(land.u('blau'), blau); gl.uniform1f(land.u('welle'), alt > 0 && alt < 22 ? alt : -99);
    const ge = gipfel[erledigt]; gl.uniform4f(land.u('senke'), ge ? ge[0] : 0, ge ? ge[2] : 0, welt.senke || 0.8, weg * (welt.senke ? 1 : 0.94));
    const g0 = gipfel[naechster]; gl.uniform4f(land.u('ziel'), g0 ? g0[0] : 0, g0 ? g0[2] : 0, 1.6, g0 ? 1 : 0);
    gl.bindVertexArray(vLand); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0);
    }
    gl.useProgram(himmel.p); gl.uniform4fv(himmel.u('dreh'), [dreh[0], dreh[1], -dreh[2], dreh[3]]); gl.uniform2fv(himmel.u('linse'), linse); gl.uniform1f(himmel.u('zeit'), ruhig ? 3 : t); gl.uniform2fv(himmel.u('mondort'), flug ? [W < 700 ? 0.17 : 0.08, 0.385] : W < 700 ? [0.33, 0.33] : [0.42, 0.33]); gl.uniform3fv(himmel.u('blau'), blau); gl.uniform3f(himmel.u('kam'), kx, ky, kz);
    if (planeten) {
      // Von hinten nach vorn, damit nahe Planeten die fernen verdecken
      const l = planeten.map((p, i) => ({ ...p, r: p.r * auf * (i === erledigt ? 1 - weg : 1) })).sort((a, b) => b.m[2] - a.m[2]).slice(-10);
      gl.uniform1i(himmel.u('anzahl'), l.length); gl.uniform1f(himmel.u('hoch'), h * linse[1] / 2); gl.uniform4fv(himmel.u('pl'), l.flatMap((p) => [...p.m, p.r])); gl.uniform4fv(himmel.u('pf'), l.flatMap((p) => [...p.farbe, p.ring ? 1 : 0]));
    }
    gl.bindVertexArray(vHimmel); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // Lichter: über allem, aber hinter den Bergen verdeckt
    for (let i = 0; i < FUNKEN; i++) {
      const r1 = lsZufall(i, 1), r2 = lsZufall(i, 2), aufWeg = i % 3 > 0, L = 16, spur = auto && i % 2 ? -1 : 1, z = kz + 0.8 + (((r1 * L + (ruhig ? 0 : t) * (auto && aufWeg ? spur * (1.5 + r2 * 0.4) : aufWeg ? 1.1 + r2 * 0.9 : 0.12) - kz) % L) + L) % L;
      const x = aufWeg ? lsWeg(z) + (auto ? spur * 0.15 : (r2 - 0.5) * 0.34) : (r2 - 0.5) * 9, y = hoehe(x, z) * auf + (planeten ? 0.35 : 0) + (aufWeg ? 0.05 : 0.25 + lsZufall(i, 3) * 2 + Math.sin(t * 0.5 + i) * 0.1), rand = Math.min(1, (z - kz - 0.8) / 1.5, (kz + 0.8 + L - z) / 5);
      funken.set([x, y, z, 2, rand * auf * (aufWeg ? 0.95 : auto ? 0 : 0.4 + 0.3 * Math.sin(t * 2 + i * 3)), auto ? (spur > 0 ? 2 : 0) : aufWeg && i % 7 === 0 ? 1 : 0, auto ? 0.8 : aufWeg ? 1.35 : 0.7], i * 7);
    }
    gl.useProgram(licht.p); gl.uniform3f(licht.u('kam'), kx, ky, kz); gl.uniform4fv(licht.u('dreh'), [dreh[0], dreh[1], -dreh[2], dreh[3]]); gl.uniform2fv(licht.u('linse'), linse); gl.uniform3fv(licht.u('blau'), blau); gl.uniform1f(licht.u('dpr'), dpr);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.bindVertexArray(vLicht); gl.bindBuffer(gl.ARRAY_BUFFER, pLicht);
    // Der Strahl beginnt über dem Schild, damit er nicht durch die Schrift läuft
    const strahlenDaten = new Float32Array(berge.flatMap((b, i) => strahl(b, i, tafeln[i].classList.contains('da') ? (tafeln[i].offsetHeight + 4) * 2 * Math.max(0.5, gipfel[i][2] - kz) / (linse[1] * HH) : 0, ruhig ? 1 : t)));
    if (auf > 0.97 && strahlenDaten.length) { gl.uniform1i(licht.u('punkt'), 0); gl.bufferData(gl.ARRAY_BUFFER, strahlenDaten, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, strahlenDaten.length / 7); }
    gl.uniform1i(licht.u('punkt'), 1); gl.bufferData(gl.ARRAY_BUFFER, funken, gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, FUNKEN); gl.depthMask(true); gl.disable(gl.BLEND);
    // Schilder über den Gipfeln; verdeckte und überlappende bleiben weg, bis man näher ist
    const text = box.parentElement.querySelector('.ls-oben, .ls-text'), belegt = text ? [{ l: 0, r: text.offsetLeft + text.offsetWidth, o: 0, u: text.offsetTop + text.offsetHeight }] : [];
    gipfel.map((g, i) => ({ g, i, tief: i === naechster ? 0 : g[2] - kz })).sort((a, b) => a.tief - b.tief).forEach(({ g, i }) => {
      const k = tafeln[i], y0 = g[1] * auf * (i === erledigt ? 1 - weg * 0.8 : 1) + 0.03; let x = g[0] - kx, y = y0 - ky, z = g[2] - kz;
      [x, z] = [x * dreh[1] - z * dreh[0], x * dreh[0] + z * dreh[1]]; [y, z] = [y * dreh[3] + z * dreh[2], -y * dreh[2] + z * dreh[3]];
      const X = (x * linse[0] / z * 0.5 + 0.5) * W, bw = k.offsetWidth, bh = k.offsetHeight; let Y = (0.5 - y * linse[1] / z * 0.5) * HH;
      // Das Schild des nächsten Tests und des gewählten Tages rutscht unter die Schrift, statt zu verschwinden
      if ((i === naechster || (!berge[i].klein && berge[i].n === tag)) && text && Y > -HH * 0.3) Y = Math.max(Y, 92, bh + 6 + (X - bw / 2 < text.offsetLeft + text.offsetWidth + 6 || X + bw / 2 > W - 70 ? text.offsetTop + text.offsetHeight : 0));
      let da = z > 1.1 && X > 24 && X < W - 24 && Y > 90 && Y < HH - 30 && !(i === erledigt && weg > 0.97) && (ruhig || t > 1.1);
      for (let s = 0.15; da && s < 0.92; s += 0.045) { const r = 1 - s; if (hoehe(g[0] * r + kx * s, g[2] * r + kz * s) * auf > y0 * r + ky * s + 0.05) da = false; }
      const Xm = Math.min(W - bw / 2 - 8, Math.max(bw / 2 + 8, X)), o = { l: Xm - bw / 2, r: Xm + bw / 2, o: Y - bh, u: Y };
      if (da && belegt.some((q) => o.l < q.r + 4 && o.r > q.l - 4 && o.o < q.u && o.u > q.o)) da = false;
      if (da) belegt.push(o);
      k.classList.toggle('da', da); if (z > 0.5) { k.style.transform = `translate(${(Xm - bw / 2).toFixed(1)}px, ${(Y - bh).toFixed(1)}px)`; k.style.setProperty('--stiel', `${(X - Xm).toFixed(1)}px`); }
    });
    const n = tagBei(cam); if (n !== tag) { tag = n; weit?.(n); }
  }
  function schritt(jetzt) {
    bild = 0; if (aus || !box.isConnected) return;
    start ||= jetzt; const t = (jetzt - start) / 1000, dt = Math.min(0.05, (jetzt - (zuletzt || jetzt)) / 1000); zuletzt = jetzt;
    if (welleAb < -1e8 && t > 0.9 && !ruhig) welleAb = t;
    if (flug && !ruhig) {
      // Immer nur nach vorn; am Ende blendet das Bild kurz ab und der Flug beginnt von vorn
      const dauer = STRECKE * 1.25 + 4, runde = dauer + 3.2, s = Math.max(0, t - 2.2) % runde, q = Math.min(1, s / dauer); cam = STRECKE * (q * q * (3 - 2 * q));
      box.style.opacity = Math.min(1, Math.max(0, (runde - 0.25 - s) / 0.7), t < 2.8 ? 1 : 0.05 + s / 0.7);
      if (t - welleAb > 6.5) welleAb = t;
      // Kurz nach dem Losfliegen sind die Aufgaben geschafft: Der Hügel versinkt und kommt erst bei der Rückkehr wieder
      const fertig = cam > 0.25; if (erledigt >= 0 && fertig !== !!wegZiel) { wegZiel = fertig ? 1 : 0; tafeln[erledigt].classList.toggle('fertig', fertig); $('span', tafeln[erledigt]).textContent = fertig ? 'erledigt' : berge[erledigt].wann; wegAb = t; if (!fertig) weg = 0; }
      weg += (wegZiel - weg) * (t - wegAb > 1.1 || !wegZiel ? Math.min(1, dt * 1.6) : 0);
    } else cam = ruhig ? ziel : cam + (ziel - cam) * Math.min(1, dt * 7);
    // Nach ein paar Sekunden reichen halb so viele Bilder, das schont den Akku
    const faehrt = Math.abs(ziel - cam) > 0.002, sparsam = !flug && t > 9 && t - welleAb > 4 && !faehrt;
    if (!sparsam || jetzt - letztes > 30) { malen(t); letztes = jetzt; }
    // Kommt das Gerät nicht mit, wird das Bild etwas gröber statt zu ruckeln
    if (!sparsam && t > 2) { langsam = langsam * 0.95 + dt * 0.05; if (langsam > 0.024 && schaerfe > 1) { schaerfe = Math.max(1, schaerfe - 0.35); langsam = 0; } }
    if (sichtbar && !document.hidden && (!ruhig || faehrt)) weiter();
  }
  function weiter() { if (!bild && !aus) bild = requestAnimationFrame(schritt); }
  const sicht = new IntersectionObserver((e) => { sichtbar = e.some((x) => x.isIntersecting); if (sichtbar) { zuletzt = 0; weiter(); } }); sicht.observe(box);
  const groesse = new ResizeObserver(weiter); groesse.observe(box); document.addEventListener('visibilitychange', weiter); weiter();
  return {
    geh(d) { ziel = Math.min(STRECKE, Math.max(0, ziel + d)); weiter(); },
    zuTag(n) { ziel = Math.min(STRECKE, beiTag(n)); weiter(); },
    // Loslassen: mit Schwung weiter und beim nächsten Tag anhalten
    los(schwung) { this.zuTag(tagBei(Math.min(STRECKE, Math.max(0, ziel + schwung)))); },
    puls() { if (!ruhig) { welleAb = zuletzt ? (zuletzt - start) / 1000 : 0; weiter(); } },
    ende() { aus = true; cancelAnimationFrame(bild); sicht.disconnect(); groesse.disconnect(); document.removeEventListener('visibilitychange', weiter); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

/* ---------- Welche Landschaft? ---------- */
const lsArt = () => (hatPremium() && LS_WELTEN[state.settings.landschaft] ? state.settings.landschaft : 'berge');
function lsAuswahl(aktiv, tun) {
  return el('div', { class: 'ls-auswahl', role: 'group', 'aria-label': 'Landschaft' }, Object.entries(LS_WELTEN).map(([k, w]) => el('button', { type: 'button', class: `ls-${k}`, 'aria-pressed': String(k === aktiv), onclick: () => tun(k) }, el('span', {}, w.name))));
}

/* ---------- Umschalter oben links auf „Heute“ ---------- */
const lsAn = () => MIT_PREMIUM && hatPremium() && state.settings.heuteBild === 'land';
function lsWahl() {
  const an = lsAn(), bogen = el('i', { class: 'ls-bogen' }), knopf = (aktiv, name, inhalt, tun) => el('button', { type: 'button', 'aria-pressed': String(aktiv), 'aria-label': name, title: name, onclick: tun }, inhalt);
  bogen.innerHTML = `<svg viewBox="0 0 300 262">${bogenBahn(128, [[1, 1], [1, 1], [1, 1], [1, 0], [1, 0]], 12, 'r1')}</svg>`;
  const setz = (v) => { if (v) state.settings.heuteBild = v; else delete state.settings.heuteBild; save(); renderToday(); $('.ls-schalter [aria-pressed="true"]')?.focus({ preventScroll: true }); };
  return el('div', { class: 'ls-schalter', role: 'group', 'aria-label': 'Ansicht' }, knopf(!an, 'Tagesbogen', bogen, () => an && setz('')),
    knopf(an, hatPremium() ? 'Landschaft' : 'Landschaft, kommt mit Premium', [el('i', { class: `ls-bildchen ls-${lsArt()}` }), !hatPremium() && pmZeichen(true)].filter(Boolean), () => (hatPremium() ? !an && setz('land') : lsVorschau())));
}

/* ---------- Mit Premium: der Kopf von „Heute“ als Landschaft ---------- */
let lsJetzt = null, lsStand = '', lsOffen = false;
// Leiste mit den Tagen: antippen fliegt hin, Punkte zeigen, wo etwas ansteht
function lsTage(berge, tun) {
  const heute = todayIso(), letzter = Math.max(0, ...berge.map((b) => b.n)), n = Math.max(7, letzter + 1), box = el('div', { class: 'ls-tage', role: 'group', 'aria-label': 'Tage' });
  const knoepfe = Array.from({ length: n }, (_, i) => {
    const l = berge.filter((b) => Math.max(0, b.n) === i), d = new Date(new Date(`${heute}T12:00`).getTime() + i * 864e5), was = l.map((b) => b.name).join(', ');
    return el('button', { type: 'button', disabled: i > letzter, 'aria-label': `${i === 0 ? 'Heute' : d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}${was ? `: ${was}` : ''}`, onclick: () => tun(i) },
      el('span', {}, i === 0 ? 'Heute' : d.toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '')), el('b', {}, d.getDate()), el('i', {}, l.slice(0, 3).map((b) => el('em', { class: b.naechster ? 'gelb' : b.klein ? 'klein' : '' }))));
  });
  box.append(...knoepfe); let an = -1;
  const zeig = (i) => { if (i === an || !knoepfe[i]) return; an = i; knoepfe.forEach((k, j) => { if (j === i) k.setAttribute('aria-current', 'date'); else k.removeAttribute('aria-current'); }); const k = knoepfe[i]; box.scrollTo({ left: k.offsetLeft - (box.clientWidth - k.offsetWidth) / 2, behavior: 'smooth' }); };
  return { box, zeig };
}
function lsKopf(t, aufgaben) {
  const berge = lsBerge(), art = lsArt(), [gross, zeile1, zeile2] = ringMitte(t), stand = JSON.stringify([art, berge.map((b) => [b.name, b.n, b.hoch])]);
  // Dieselben Berge bleiben stehen, nur die Zahlen darüber sind neu
  if (!lsJetzt || lsStand !== stand) {
    lsJetzt?.buehne?.ende();
    const box = el('div', { class: 'ls-feld' }), leiste = lsTage(berge, (n) => lsJetzt.buehne?.zuTag(n)); lsJetzt = { box, leiste, buehne: null }; lsStand = stand;
    lsJetzt.start = () => { lsJetzt.buehne = lsBuehne(box, berge, { art, tippen: (b) => { if (!gezogen) b.auf(); }, weit: leiste.zeig }); };
    let zug = null, gezogen = false;
    box.addEventListener('pointerdown', (e) => { zug = { x: e.clientX, y: e.clientY, v: 0, t: e.timeStamp, weit: 0 }; gezogen = false; });
    box.addEventListener('pointermove', (e) => { if (!zug) return; const d = Math.abs(e.clientX - zug.x) > Math.abs(e.clientY - zug.y) || e.pointerType === 'mouse' ? (zug.x - e.clientX) + (e.pointerType === 'mouse' ? e.clientY - zug.y : 0) : 0; const dt = Math.max(1, e.timeStamp - zug.t); zug = { x: e.clientX, y: e.clientY, v: zug.v * 0.6 + d / dt * 0.4, t: e.timeStamp, weit: zug.weit + Math.abs(d) }; if (zug.weit > 6) gezogen = true; if (d) lsJetzt.buehne?.geh(d / 45); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => box.addEventListener(n, (e) => { if (zug && gezogen) lsJetzt.buehne?.los(e.timeStamp - zug.t < 80 ? zug.v * 160 / 45 : 0); zug = null; }));
  }
  const kopf = el('div', { class: 'ls-land' }, lsJetzt.box, el('div', { class: 'ls-text' }, gross && el('b', {}, gross), el('span', {}, [zeile1, zeile2].filter(Boolean).join(' '))),
    lsJetzt.leiste.box,
    !berge.length && el('button', { type: 'button', class: 'ls-leer', onclick: () => openEvent() }, uiIcon('plus'), 'Ersten Test eintragen'));
  // Die vier Bilder liegen hinter einem Knopf, damit die Landschaft frei bleibt
  const wahl = lsAuswahl(art, (k) => { lsOffen = false; if (k === art) { zeig(); knopf.focus(); return; } state.settings.landschaft = k; save(); renderToday(); $('.ls-wechsel')?.focus({ preventScroll: true }); });
  const knopf = el('button', { type: 'button', class: 'ls-wechsel', 'aria-label': 'Landschaft wechseln', title: 'Landschaft wechseln', onclick: () => { lsOffen = !lsOffen; zeig(); } });
  const zeig = () => { wahl.hidden = !lsOffen; knopf.setAttribute('aria-expanded', String(lsOffen)); knopf.replaceChildren(uiIcon(lsOffen ? 'x' : 'image')); };
  zeig(); kopf.append(knopf, wahl);
  requestAnimationFrame(() => { if (!lsJetzt.buehne) lsJetzt.start(); });
  return kopf;
}

/* ---------- Ohne Premium: Flug über eine Beispielwoche ---------- */
function lsVorschau() {
  let box = el('div', { class: 'ls-feld' }), b = null;
  const satz = el('p', {}), wahl = el('div', {}), tag = el('b', { class: 'ls-tag' }, 'Heute'), dlg = el('dialog', { class: 'ls', 'aria-labelledby': 'ls-titel' });
  dlg.append(box, el('button', { type: 'button', class: 'nc-icon ls-zu', 'aria-label': 'Schließen', onclick: () => dlg.close() }, uiIcon('x')),
    el('div', { class: 'ls-oben', 'aria-hidden': 'true' }, tag, el('span', {}, 'Beispiel')),
    el('div', { class: 'ls-unten' }, el('div', {}, el('p', { class: 'pm-bald' }, uiIcon('crown'), 'Premium kommt bald'), el('h2', { id: 'ls-titel' }, 'Dein Tag als Landschaft'), satz), pmBescheid(), wahl));
  dlg.addEventListener('close', () => { b?.ende(); dlg.remove(); });
  document.body.append(dlg); dlg.showModal();
  const zeig = (art) => {
    b?.ende(); const neu = el('div', { class: 'ls-feld' }); box.replaceWith(neu); box = neu;
    b = lsBuehne(box, lsBeispiel(), { art, flug: true, weit: (n) => { tag.textContent = n === 0 ? 'Heute' : n === 1 ? 'Morgen' : `In ${n} Tagen`; } });
    box.addEventListener('click', () => b.puls());
    satz.textContent = `${LS_WELTEN[art].satz} Je näher der Termin, desto größer.`; wahl.replaceChildren(lsAuswahl(art, (k) => { if (k !== art) { zeig(k); $(`.ls-${k}`, wahl).focus({ preventScroll: true }); } }));
  };
  zeig('berge');
}
