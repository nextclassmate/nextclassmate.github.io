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
function lsHoehe(x, z, berge) {
  const vomWeg = Math.abs(x - lsWeg(z)), tal = Math.min(1, Math.max(0, (vomWeg - 0.5) / 2.2)), rand = Math.min(1, Math.max(0, (vomWeg - 3.6) / 4)), g = lsGrat(x * 0.55 + 20, z * 0.55);
  let h = 0.05 * lsRauschen(x * 2, z * 2) + tal * g * 0.42 + rand * rand * (0.5 + g * 2.1);
  for (const b of berge) {
    const dx = (x - b.x) / b.breit, dz = (z - b.z) / b.breit, e = Math.hypot(dx, dz); if (e > 2.3) continue;
    // Grate laufen vom Gipfel nach unten, dazwischen liegen Rinnen
    const g2 = lsGrat(x * 0.95 + b.x * 9 + 40, z * 0.95 + b.z * 3), weg = Math.min(1, e / 0.45), d = e * (1.28 - 0.62 * g2 * weg) , form = Math.max(0, 1 - d / 2);
    h += b.hoch * form ** 2.1 * (1 - weg * 0.5 * (1 - Math.min(1, g2 * 1.35)));
  }
  return h;
}

/* ---------- Bühne: eine Fläche mit Kamera und Schildern ---------- */
const LS_ECKEN = `#version 300 es
in vec3 ort; in vec3 norm; uniform vec3 kam; uniform vec4 dreh; uniform vec2 linse; uniform float auf; uniform vec4 senke;
out vec3 o; out vec3 n; out float weit;
void main(){ o=ort; vec2 s=ort.xz-senke.xy; o.y*=auf*(1.-senke.w*exp(-dot(s,s)/(senke.z*senke.z))); n=normalize(vec3(norm.x*auf,1.,norm.z*auf)); vec3 p=o-kam;
 p=vec3(p.x*dreh.y-p.z*dreh.x,p.y,p.x*dreh.x+p.z*dreh.y); p=vec3(p.x,p.y*dreh.w-p.z*dreh.z,p.y*dreh.z+p.z*dreh.w); weit=length(o-kam);
 gl_Position=vec4(p.x*linse.x,p.y*linse.y,p.z*1.002-.1,p.z); }`;
const LS_FARBE = `#version 300 es
precision highp float; in vec3 o; in vec3 n; in float weit; out vec4 f; uniform vec3 blau; uniform vec4 ziel; uniform float welle; uniform vec3 kam;
float linie(float w,float dick){ float b=fwidth(w); float d=abs(fract(w-.5)-.5)/max(b,1e-5); return (1.-smoothstep(dick-.5,dick+.5,d))*(1.-smoothstep(.22,.6,b)); }
void main(){ vec3 N=normalize(n); float licht=max(0.,dot(N,normalize(vec3(-.65,.55,-.35)))), kante=pow(1.-max(0.,dot(N,normalize(kam-o))),3.);
 float h=o.y, gipfel=smoothstep(.9,2.5,h), nah=exp(-pow(distance(o.xz,ziel.xy)/ziel.z,2.)*1.4)*ziel.w*smoothstep(.15,1.6,h);
 vec3 leucht=mix(mix(blau,vec3(.72,.84,1.),gipfel*.85),vec3(1.,.82,.25),nah);
 vec3 c=mix(vec3(.010,.016,.05),blau*.5,licht*licht)+leucht*gipfel*licht*licht*.75+leucht*kante*.16;
 float fein=linie(h*9.,.55), dick=linie(h*1.8,1.1); c+=leucht*(fein*.5+dick*.95)*(.5+.9*licht+.3*gipfel);
 float r=distance(o.xz,vec2(kam.x,kam.z+.6))-welle; float puls=exp(-r*r*26.)+.28*exp(-abs(r)*1.6)*step(r,0.); puls*=1.-smoothstep(9.,20.,welle); c+=mix(blau,vec3(.75,.9,1.),.6)*puls*(.16+fein*1.1+dick);
 vec3 dunst=blau*.17+vec3(.01,.012,.035); c=mix(c,dunst,smoothstep(7.,21.,weit)); f=vec4(c,1.); }`;
const LS_H_ECKEN = `#version 300 es
in vec2 ort; out vec2 q; void main(){ q=ort; gl_Position=vec4(ort,.9999,1.); }`;
const LS_HIMMEL = `#version 300 es
precision highp float; in vec2 q; out vec4 f; uniform vec3 blau; uniform vec4 dreh; uniform vec2 linse; uniform float zeit;
float z(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ vec3 r=normalize(vec3(q/linse,1.)); r=vec3(r.x,r.y*dreh.w+r.z*dreh.z,-r.y*dreh.z+r.z*dreh.w); r=vec3(r.x*dreh.y+r.z*dreh.x,r.y,-r.x*dreh.x+r.z*dreh.y);
 float e=max(0.,r.y); vec3 c=mix(blau*.17+vec3(.01,.012,.035),vec3(.012,.014,.03),smoothstep(0.,.42,e));
 vec2 w=vec2(atan(r.x,r.z),asin(r.y))*46., g=floor(w), m=fract(w)-.5; float s=z(g); vec2 v=(vec2(z(g+7.),z(g+13.))-.5)*.7; float d=length(m-v);
 c+=vec3(.85,.9,1.)*step(.86,s)*(1.-smoothstep(.02,.075,d))*smoothstep(.03,.2,e)*(.35+.65*z(g+3.))*(.75+.25*sin(zeit*1.3+s*90.));
 float a=0.; for(int i=0;i<3;i++){ float k=float(i), y=.24+.075*k+.035*sin(r.x*(4.+k)+zeit*.12+k*2.)+.02*sin(r.x*11.-zeit*.2+k); float u=r.y-y; float hell=(.6+.4*sin(r.x*(34.+9.*k)+zeit*.35+k*4.))*smoothstep(.1,.9,.5+.5*sin(r.x*3.1+k*1.9+zeit*.1)); a+=smoothstep(-.03,.012,u)*exp(-max(0.,u)*(13.-k*2.))*hell; }
 c+=mix(blau,vec3(.25,1.,.8),.62)*a*.5;
 float nr=floor(zeit/3.7), tt=fract(zeit/3.7)*3.7; vec2 von=vec2(z(vec2(nr,3.))*.9-.35,.42+.2*z(vec2(nr,9.))), ri=normalize(vec2(-.86,-.36)), rel=vec2(r.x,r.y)-von-ri*tt*.75; float l=-dot(rel,ri), qq=abs(dot(rel,vec2(-ri.y,ri.x)));
 c+=vec3(.9,.96,1.)*step(0.,l)*exp(-l*13.)*(1.-smoothstep(.4,1.3,qq/max(fwidth(qq),1e-5)))*(1.-smoothstep(.55,.95,tt))*step(.02,zeit); f=vec4(c,1.); }`;
// Lichter: Strahlen über den Gipfeln und Funken, die auf dem Weg nach vorn ziehen
const LS_L_ECKEN = `#version 300 es
in vec3 ort; in vec4 art; uniform vec3 kam; uniform vec4 dreh; uniform vec2 linse; uniform float dpr; out vec4 a;
void main(){ a=art; vec3 p=ort-kam; p=vec3(p.x*dreh.y-p.z*dreh.x,p.y,p.x*dreh.x+p.z*dreh.y); p=vec3(p.x+(art.x<2.?art.x*art.w:0.),p.y*dreh.w-p.z*dreh.z,p.y*dreh.z+p.z*dreh.w);
 gl_Position=vec4(p.x*linse.x,p.y*linse.y,p.z*1.002-.1,p.z); gl_PointSize=clamp(art.w*dpr*linse.y*30./max(.4,p.z),1.,26.*dpr); }`;
const LS_LICHT = `#version 300 es
precision highp float; in vec4 a; out vec4 f; uniform vec3 blau; uniform bool punkt;
void main(){ vec3 c=mix(mix(blau,vec3(.8,.9,1.),.65),vec3(1.,.82,.25),a.z); float k;
 if(punkt){ float d=length(gl_PointCoord-.5)*2.; k=(1.-smoothstep(.22,.34,d))+.35*exp(-d*d*5.)*(1.-d); } else { float q=abs(a.x); k=((1.-smoothstep(.1,.2,q))+.35*exp(-q*q*7.)*(1.-q))*(1.-a.y)*(1.-a.y); }
 f=vec4(c*max(0.,k)*(punkt?a.y:.8),0.); }`;

function lsBuehne(box, liste, { flug = false, tippen, weit } = {}) {
  const flaeche = el('canvas', { 'aria-hidden': 'true' }), schilder = el('div', { class: 'ls-schilder' }), gl = flaeche.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  box.append(flaeche, schilder);
  // Im Hochformat stehen die Berge näher am Weg, sonst liegen sie außerhalb des Bildes
  const eng = Math.min(1, Math.max(0.45, 0.28 + box.clientWidth / box.clientHeight * 0.45)), berge = liste.map((b) => ({ ...b, x: b.x * eng, breit: b.breit * (0.55 + 0.45 * eng) }));
  if (!gl) { box.classList.add('ohne'); return { ende() {}, geh() {}, puls() {} }; }
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, letzter = Math.max(LS_START, ...berge.map((b) => b.z)), LANG = letzter + 25, NX = 180, NZ = Math.round(LANG / 0.085), BR = 11;
  // Höhen auf einem Gitter, zur Mitte hin enger
  const quer = (i) => { const t = i / NX * 2 - 1; return BR * (0.55 * t + 0.45 * t ** 3); }, laengs = (j) => j / NZ * LANG - 3;
  const H = new Float32Array((NX + 1) * (NZ + 1)), P = new Float32Array(H.length * 6), I = new Uint32Array(NX * NZ * 6);
  for (let j = 0, k = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) H[k++] = lsHoehe(quer(i), laengs(j), berge);
  const an = (i, j) => H[Math.min(NZ, Math.max(0, j)) * (NX + 1) + Math.min(NX, Math.max(0, i))];
  for (let j = 0, k = 0, m = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const il = Math.max(0, i - 1), ir = Math.min(NX, i + 1);
    P.set([quer(i), an(i, j), laengs(j), -(an(ir, j) - an(il, j)) / (quer(ir) - quer(il)), 1, -(an(i, j + 1) - an(i, j - 1)) / (2 * LANG / NZ)], k); k += 6;
    if (i < NX && j < NZ) { const a = j * (NX + 1) + i; I.set([a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1], m); m += 6; }
  }
  const hoehe = (x, z) => lsHoehe(x, z, berge);
  // Der höchste Gitterpunkt am Berg, dort steht das Schild
  const gipfel = berge.map((b) => { let best = [b.x, 0, b.z]; for (let j = 0; j <= NZ; j++) if (Math.abs(laengs(j) - b.z) < 0.4) for (let i = 0; i <= NX; i++) if (Math.abs(quer(i) - b.x) < 0.4 && an(i, j) > best[1]) best = [quer(i), an(i, j), laengs(j)]; return best; });

  // Die Kamera folgt einer geglätteten Linie über dem Weg, nicht jedem Buckel im Gelände
  const kurve = (() => {
    const n = Math.ceil(LANG / 0.1), roh = Array.from({ length: n }, (_, i) => Math.max(...[-0.5, 0, 0.5].map((d) => hoehe(lsWeg(i * 0.1 - 1.5) * 0.8 + d, i * 0.1 - 3)))), hoch = roh.map((_, i) => Math.max(0.5, ...roh.slice(Math.max(0, i - 12), i + 13)));
    const glatt = hoch.map((_, i) => { let s = 0, w = 0; for (let k = -30; k <= 30; k++) { const g = Math.exp(-k * k / 200); s += g * hoch[Math.min(n - 1, Math.max(0, i + k))]; w += g; } return s / w; });
    return (z) => { const p = Math.min(n - 1.001, Math.max(0, (z + 3) / 0.1)), i = Math.floor(p), f = p - i; return glatt[i] + (glatt[i + 1] - glatt[i]) * f; };
  })();
  const bau = (v, f, zwei = 'norm') => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([art, s]) => { const x = gl.createShader(art); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }); gl.bindAttribLocation(p, 0, 'ort'); gl.bindAttribLocation(p, 1, zwei); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Landschaft: ${gl.getProgramInfoLog(p)}`); const cache = {}; return { p, u: (n) => (cache[n] ??= gl.getUniformLocation(p, n)) }; };
  const land = bau(LS_ECKEN, LS_FARBE), himmel = bau(LS_H_ECKEN, LS_HIMMEL), licht = bau(LS_L_ECKEN, LS_LICHT, 'art');
  const vLand = gl.createVertexArray(); gl.bindVertexArray(vLand); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
  const vHimmel = gl.createVertexArray(); gl.bindVertexArray(vHimmel); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // Strahlen: x quer, y Höhe im Strahl, z gelb, w halbe Breite; Funken: x = 2, y Helligkeit, w Größe
  const strahl = (b, i, ab) => { if (b.klein) return []; const [x, y, z] = gipfel[i], e = (q, h) => [x, y + ab + h * 5, z, q, h, b.naechster ? 1 : 0, 0.09]; return [e(-1, 0), e(1, 0), e(-1, 1), e(1, 0), e(1, 1), e(-1, 1)].flat(); };
  const FUNKEN = 150, funken = new Float32Array(FUNKEN * 7), vLicht = gl.createVertexArray(), pLicht = gl.createBuffer(); gl.bindVertexArray(vLicht); gl.bindBuffer(gl.ARRAY_BUFFER, pLicht); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

  const probe = el('i', { style: 'color: var(--r1, #4d68ff)' }); box.append(probe);
  const rgb = (getComputedStyle(probe).color.match(/[\d.]+/g) || [77, 104, 255]).slice(0, 3).map(Number), teiler = /^rgb/.test(getComputedStyle(probe).color) ? 255 : 1, blau = rgb.map((x) => x / teiler); probe.remove();
  const tafeln = berge.map((b) => { const k = el(tippen ? 'button' : 'div', { ...(tippen && { type: 'button', onclick: () => tippen(b) }), class: `ls-tafel ${b.klein ? 'klein' : ''} ${b.naechster ? 'naechster' : ''}` }, el('b', {}, b.name), el('span', {}, b.wann)); schilder.append(k); return k; });

  const STRECKE = Math.max(0, letzter - LS_START - (flug ? 1 : 0)), naechster = berge.findIndex((b) => b.naechster);
  const erledigt = flug ? berge.findIndex((b) => b.klein) : -1;
  let weg = 0, wegZiel = 0, wegAb = 0, bild = 0, start = 0, zuletzt = 0, cam = 0, ziel = 0, welleAb = -1e9, sichtbar = true, aus = false, tag = null;
  function malen(t) {
    const W = box.clientWidth, HH = box.clientHeight; if (!W || !HH) return;
    const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(W * dpr), h = Math.round(HH * dpr); if (flaeche.width !== w || flaeche.height !== h) { flaeche.width = w; flaeche.height = h; }
    const auf = ruhig ? 1 : 1 - (1 - Math.min(1, t / 1.8)) ** 3, hochkant = Math.min(1, Math.max(0, 1.25 - W / HH)), wackel = ruhig ? 0 : 1;
    const kz = cam - 0.4 - hochkant * 1.5, kx = lsWeg(kz + 1.5) * 0.8 + wackel * Math.sin(t * 0.21) * 0.16, ky = kurve(kz) + 0.75 + hochkant * 0.4 + wackel * Math.sin(t * 0.33) * 0.05;
    const gier = (lsWeg(kz + 5) - kx) / 9 + wackel * Math.sin(t * 0.17) * 0.05, nick = -0.03 - hochkant * 0.06, brenn = hochkant > 0.2 ? 1.5 + hochkant * 0.45 : 1.5;
    const linse = [brenn * HH / W * (W / HH > 2.1 ? W / HH / 2.1 : 1), brenn], dreh = [Math.sin(gier), Math.cos(gier), Math.sin(-nick), Math.cos(nick)];
    const alt = (t - welleAb) * 5.5;
    gl.viewport(0, 0, w, h); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(land.p); gl.uniform3f(land.u('kam'), kx, ky, kz); gl.uniform4fv(land.u('dreh'), [dreh[0], dreh[1], -dreh[2], dreh[3]]); gl.uniform2fv(land.u('linse'), linse); gl.uniform1f(land.u('auf'), auf); gl.uniform3fv(land.u('blau'), blau); gl.uniform1f(land.u('welle'), alt > 0 && alt < 22 ? alt : -99);
    const ge = gipfel[erledigt]; gl.uniform4f(land.u('senke'), ge ? ge[0] : 0, ge ? ge[2] : 0, 0.8, weg * 0.94);
    const g0 = gipfel[naechster]; gl.uniform4f(land.u('ziel'), g0 ? g0[0] : 0, g0 ? g0[2] : 0, 1.6, g0 ? 1 : 0);
    gl.bindVertexArray(vLand); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0);
    gl.useProgram(himmel.p); gl.uniform4fv(himmel.u('dreh'), [dreh[0], dreh[1], -dreh[2], dreh[3]]); gl.uniform2fv(himmel.u('linse'), linse); gl.uniform1f(himmel.u('zeit'), ruhig ? 3 : t); gl.uniform3fv(himmel.u('blau'), blau); gl.bindVertexArray(vHimmel); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // Lichter: über allem, aber hinter den Bergen verdeckt
    for (let i = 0; i < FUNKEN; i++) {
      const r1 = lsZufall(i, 1), r2 = lsZufall(i, 2), aufWeg = i % 3 > 0, L = 16, z = kz + 0.8 + (((r1 * L + (ruhig ? 0 : t) * (aufWeg ? 1.1 + r2 * 0.9 : 0.12) - kz) % L) + L) % L;
      const x = aufWeg ? lsWeg(z) + (r2 - 0.5) * 0.34 : (r2 - 0.5) * 9, y = hoehe(x, z) * auf + (aufWeg ? 0.05 : 0.25 + lsZufall(i, 3) * 2 + Math.sin(t * 0.5 + i) * 0.1), rand = Math.min(1, (z - kz - 0.8) / 1.5, (kz + 0.8 + L - z) / 5);
      funken.set([x, y, z, 2, rand * auf * (aufWeg ? 0.95 : 0.4 + 0.3 * Math.sin(t * 2 + i * 3)), aufWeg && i % 7 === 0 ? 1 : 0, aufWeg ? 1.35 : 0.7], i * 7);
    }
    gl.useProgram(licht.p); gl.uniform3f(licht.u('kam'), kx, ky, kz); gl.uniform4fv(licht.u('dreh'), [dreh[0], dreh[1], -dreh[2], dreh[3]]); gl.uniform2fv(licht.u('linse'), linse); gl.uniform3fv(licht.u('blau'), blau); gl.uniform1f(licht.u('dpr'), dpr);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.bindVertexArray(vLicht); gl.bindBuffer(gl.ARRAY_BUFFER, pLicht);
    // Der Strahl beginnt über dem Schild, damit er nicht durch die Schrift läuft
    const strahlenDaten = new Float32Array(berge.flatMap((b, i) => strahl(b, i, tafeln[i].classList.contains('da') ? (tafeln[i].offsetHeight + 4) * 2 * Math.max(0.5, gipfel[i][2] - kz) / (linse[1] * HH) : 0)));
    if (auf > 0.97 && strahlenDaten.length) { gl.uniform1i(licht.u('punkt'), 0); gl.bufferData(gl.ARRAY_BUFFER, strahlenDaten, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, strahlenDaten.length / 7); }
    gl.uniform1i(licht.u('punkt'), 1); gl.bufferData(gl.ARRAY_BUFFER, funken, gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, FUNKEN); gl.depthMask(true); gl.disable(gl.BLEND);
    // Schilder über den Gipfeln; verdeckte und überlappende bleiben weg, bis man näher ist
    const text = box.parentElement.querySelector('.ls-oben, .ls-text'), belegt = text ? [{ l: 0, r: text.offsetLeft + text.offsetWidth, o: 0, u: text.offsetTop + text.offsetHeight }] : [];
    gipfel.map((g, i) => ({ g, i, tief: g[2] - kz })).sort((a, b) => a.tief - b.tief).forEach(({ g, i, tief }) => {
      const k = tafeln[i], y0 = g[1] * auf * (i === erledigt ? 1 - weg * 0.8 : 1) + 0.03; let x = g[0] - kx, y = y0 - ky, z = g[2] - kz;
      [x, z] = [x * dreh[1] - z * dreh[0], x * dreh[0] + z * dreh[1]]; [y, z] = [y * dreh[3] + z * dreh[2], -y * dreh[2] + z * dreh[3]];
      const X = (x * linse[0] / z * 0.5 + 0.5) * W, Y = (0.5 - y * linse[1] / z * 0.5) * HH; let da = z > 1.1 && X > 24 && X < W - 24 && Y > 90 && Y < HH - 30 && !(i === erledigt && weg > 0.97) && (ruhig || t > 1.1);
      for (let s = 0.15; da && s < 0.92; s += 0.045) { const r = 1 - s; if (hoehe(g[0] * r + kx * s, g[2] * r + kz * s) * auf > y0 * r + ky * s + 0.05) da = false; }
      const bw = k.offsetWidth, bh = k.offsetHeight, Xm = Math.min(W - bw / 2 - 8, Math.max(bw / 2 + 8, X)), o = { l: Xm - bw / 2, r: Xm + bw / 2, o: Y - bh, u: Y };
      if (da && belegt.some((q) => o.l < q.r + 4 && o.r > q.l - 4 && o.o < q.u && o.u > q.o)) da = false;
      if (da) belegt.push(o);
      k.classList.toggle('da', da); if (z > 0.5) { k.style.transform = `translate(${(Xm - bw / 2).toFixed(1)}px, ${(Y - bh).toFixed(1)}px)`; k.style.setProperty('--stiel', `${(X - Xm).toFixed(1)}px`); }
    });
    const n = Math.max(0, Math.round((cam - 0.9) / LS_TAG)); if (n !== tag) { tag = n; weit?.(n); }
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
    malen(t);
    // Auf „Heute“ kommt das Bild nach ein paar Sekunden zur Ruhe, das schont den Akku
    if (sichtbar && !document.hidden && !ruhig && (flug || t < 9 || t - welleAb < 4 || Math.abs(ziel - cam) > 0.002)) weiter();
  }
  function weiter() { if (!bild && !aus) bild = requestAnimationFrame(schritt); }
  const sicht = new IntersectionObserver((e) => { sichtbar = e.some((x) => x.isIntersecting); if (sichtbar) { zuletzt = 0; weiter(); } }); sicht.observe(box);
  const groesse = new ResizeObserver(weiter); groesse.observe(box); document.addEventListener('visibilitychange', weiter); weiter();
  return {
    geh(d) { ziel = Math.min(STRECKE, Math.max(0, ziel + d)); weiter(); },
    puls() { if (!ruhig) { welleAb = zuletzt ? (zuletzt - start) / 1000 : 0; weiter(); } },
    ende() { aus = true; cancelAnimationFrame(bild); sicht.disconnect(); groesse.disconnect(); document.removeEventListener('visibilitychange', weiter); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

/* ---------- Umschalter oben links auf „Heute“ ---------- */
const lsAn = () => MIT_PREMIUM && hatPremium() && state.settings.heuteBild === 'land';
function lsWahl() {
  const an = lsAn(), bogen = el('i', { class: 'ls-bogen' }), knopf = (aktiv, name, inhalt, tun) => el('button', { type: 'button', 'aria-pressed': String(aktiv), 'aria-label': name, title: name, onclick: tun }, inhalt);
  bogen.innerHTML = `<svg viewBox="0 0 300 262">${bogenBahn(128, [[1, 1], [1, 1], [1, 1], [1, 0], [1, 0]], 12, 'r1')}</svg>`;
  const setz = (v) => { if (v) state.settings.heuteBild = v; else delete state.settings.heuteBild; save(); renderToday(); $('.ls-schalter [aria-pressed="true"]')?.focus({ preventScroll: true }); };
  return el('div', { class: 'ls-schalter', role: 'group', 'aria-label': 'Ansicht' }, knopf(!an, 'Tagesbogen', bogen, () => an && setz('')),
    knopf(an, hatPremium() ? 'Landschaft' : 'Landschaft, kommt mit Premium', [el('i', { class: 'ls-bildchen' }), !hatPremium() && pmZeichen(true)].filter(Boolean), () => (hatPremium() ? !an && setz('land') : lsVorschau())));
}

/* ---------- Mit Premium: der Kopf von „Heute“ als Landschaft ---------- */
let lsJetzt = null, lsStand = '';
function lsKopf(t, aufgaben) {
  const berge = lsBerge(), [gross, zeile1, zeile2] = ringMitte(t), stand = JSON.stringify(berge.map((b) => [b.name, b.n, b.hoch]));
  // Dieselben Berge bleiben stehen, nur die Zahlen darüber sind neu
  if (!lsJetzt || lsStand !== stand) {
    lsJetzt?.buehne.ende();
    const box = el('div', { class: 'ls-feld' }); lsJetzt = { box, buehne: null }; lsStand = stand;
    lsJetzt.start = () => { lsJetzt.buehne = lsBuehne(box, berge, { tippen: (b) => b.auf() }); };
    let zug = null;
    box.addEventListener('pointerdown', (e) => { zug = { x: e.clientX, y: e.clientY }; });
    box.addEventListener('pointermove', (e) => { if (!zug) return; const d = Math.abs(e.clientX - zug.x) > Math.abs(e.clientY - zug.y) || e.pointerType === 'mouse' ? (zug.x - e.clientX) + (e.pointerType === 'mouse' ? e.clientY - zug.y : 0) : 0; zug = { x: e.clientX, y: e.clientY }; if (d) lsJetzt.buehne.geh(d / 45); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => box.addEventListener(n, () => { zug = null; }));
  }
  const kopf = el('div', { class: 'ls-land' }, lsJetzt.box, el('div', { class: 'ls-text' }, gross && el('b', {}, gross), el('span', {}, [zeile1, zeile2].filter(Boolean).join(' '))));
  requestAnimationFrame(() => { if (!lsJetzt.buehne) lsJetzt.start(); });
  return kopf;
}

/* ---------- Ohne Premium: Flug über eine Beispielwoche ---------- */
function lsVorschau() {
  const box = el('div', { class: 'ls-feld' }), tag = el('b', { class: 'ls-tag' }, 'Heute'), dlg = el('dialog', { class: 'ls', 'aria-labelledby': 'ls-titel' });
  dlg.append(box, el('button', { type: 'button', class: 'nc-icon ls-zu', 'aria-label': 'Schließen', onclick: () => dlg.close() }, uiIcon('x')),
    el('div', { class: 'ls-oben', 'aria-hidden': 'true' }, tag, el('span', {}, 'Beispiel')),
    el('div', { class: 'ls-unten' }, el('div', {}, el('p', { class: 'pm-bald' }, uiIcon('crown'), 'Premium kommt bald'), el('h2', { id: 'ls-titel' }, 'Dein Tag als Landschaft'), el('p', {}, 'Jeder Test ist ein Berg. Je näher er kommt, desto größer steht er vor dir.')), pmBescheid()));
  let b = null;
  dlg.addEventListener('close', () => { b?.ende(); dlg.remove(); });
  document.body.append(dlg); dlg.showModal();
  b = lsBuehne(box, lsBeispiel(), { flug: true, weit: (n) => { tag.textContent = n === 0 ? 'Heute' : n === 1 ? 'Morgen' : `In ${n} Tagen`; } });
  box.addEventListener('click', () => b.puls());
}
