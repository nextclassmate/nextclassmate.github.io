/* NextClassmate – „Heute“ als Flüssigkeit: Die Farbe sinkt, bis die Stunde, die Pause oder die Ferien vorbei sind. Was ansteht, schwimmt als Blasen darin.
   Gezeichnet wird mit WebGL 2 in zwei Schritten: die Schlieren klein und weich, darüber in voller Schärfe Oberfläche, Zahl und Blasen.
   Die Oberfläche ist eine Reihe von Federn, die Blasen sind Kreise, die sich anstoßen. Die Texte sind echte Knöpfe über dem Bild.
   Ohne WebGL übernimmt fluessig.css das Aussehen, dann steht alles still. */
'use strict';

const FL_SAEULEN = 48, FL_KREISE = 18, FL_TROPFEN = 14;
const flKlemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), flMix = (a, b, x) => a + (b - a) * x, flSanft = (x) => x * x * (3 - 2 * x);

/* ---------- Zeichnen ---------- */
const FL_ECKEN = `#version 300 es
in vec2 o; void main(){ gl_Position = vec4(o, 0., 1.); }`;
// Schlieren: Rauschen, das von Rauschen verzogen wird. Läuft auf einem kleinen Bild
const FL_SCHLIEREN = `#version 300 es
precision highp float; out vec4 f; uniform vec2 gr; uniform float peg, t, m; uniform vec3 farbe;
float z(vec2 p){ p = fract(p * vec2(.1031, .11369)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
float n(vec2 p){ vec2 i = floor(p), u = fract(p); u = u*u*u*(u*(u*6.-15.)+10.); return mix(mix(z(i), z(i+vec2(1,0)), u.x), mix(z(i+vec2(0,1)), z(i+vec2(1,1)), u.x), u.y); }
float w(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a*n(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 3.7; a *= .5; } return s; }
void main(){ vec2 p = gl_FragCoord.xy * m, q = p / 210. + 40.; float T = t * .05;
 vec2 a = vec2(w(q*1.3+1.+T), w(q*1.3+7.-T*.7)), b = vec2(w(q*1.2+a*2.6+2.+T*.6), w(q*1.2+a*2.6+9.-T)); float h = w(q+b*2.4), d = max(0., p.y - peg), v = clamp(d / max(420., (gr.y - peg)), 0., 1.);
 vec3 hell = mix(farbe, vec3(1.), .13), tief = farbe * .34, k = mix(hell, farbe * .92, smoothstep(0., .42, v + (h-.5)*.5)); k = mix(k, tief, smoothstep(.40, 1.05, v + (h-.5)*.6));
 k = mix(k, mix(farbe, vec3(1.), .52), smoothstep(.52, .82, h) * (1. - v*.85) * .72); k += mix(farbe, vec3(1.), .35) * pow(b.x, 3.) * .3; k *= .90 + .26 * smoothstep(.3, .7, a.y); f = vec4(k, 1.); }`;
const FL_BILD = `#version 300 es
precision highp float; out vec4 f; uniform vec2 gr; uniform float dpr, peg, t, zahlDa; uniform vec3 farbe, grund; uniform float hoehe[${FL_SAEULEN}]; uniform vec4 kreis[${FL_KREISE}]; uniform vec3 tropf[${FL_TROPFEN}]; uniform vec3 strahl; uniform vec4 zahl; uniform int nKreise, nTropf; uniform sampler2D schlieren, schrift;
float ober(float x){ float s = clamp(x / gr.x, 0., 1.) * ${FL_SAEULEN - 1}.; int i = min(int(s), ${FL_SAEULEN - 2}); float u = s - float(i); float a = hoehe[max(i-1, 0)], b = hoehe[i], c = hoehe[i+1], d = hoehe[min(i+2, ${FL_SAEULEN - 1})]; return .5*(2.*b + (c-a)*u + (2.*a-5.*b+4.*c-d)*u*u + (3.*b-a-3.*c+d)*u*u*u); }
float zus(float a, float b, float k){ float h = clamp(.5 + .5*(b-a)/k, 0., 1.); return mix(b, a, h) - k*h*(1.-h); }
void main(){ vec2 p = vec2(gl_FragCoord.x, gr.y*dpr - gl_FragCoord.y) / dpr, q = p; float glas = 0., rand = 0., glanz = 0.;
 for (int i = 0; i < ${FL_KREISE}; i++) { if (i >= nKreise) break; vec4 k = kreis[i]; vec2 v = p - k.xy; if (dot(v, v) > (k.z + 1.) * (k.z + 1.)) continue; float l = length(v), e = l / k.z, in1 = smoothstep(k.z + .7, k.z - .7, l) * k.w;
  // Eine Blase bricht das Licht wie eine Linse: in der Mitte ruhig, am Rand stark
  q = mix(q, k.xy + v * (1.12 - .62 * pow(e, 5.)), in1); glas = max(glas, in1); rand = max(rand, in1 * (pow(e, 7.) * .5 + smoothstep(k.z - 2.4, k.z - 1.2, l) * .5)); vec2 g = (v - vec2(-.47, -.60) * k.z) / k.z; glanz = max(glanz, in1 * (smoothstep(.11, .02, length(g * vec2(1., 1.25))) * .85 + smoothstep(.62, .0, length(g)) * .13 + smoothstep(.35, .9, dot(v / k.z, vec2(.45, .75))) * .16)); }
 float y1 = ober(q.x), s = (y1 - q.y) * .85;
 if (strahl.z > 0.) { float a = strahl.y - q.y; float b = abs(q.x - strahl.x - sin(q.y*.016 - t*11.)*5. - sin(q.y*.041 - t*17.)*2.5) - strahl.z * (.8 + .2*sin(q.y*.023 - t*13.) + .5*smoothstep(y1 - 130., y1, q.y)); s = zus(s, max(b, -a), 34.); }
 for (int i = 0; i < ${FL_TROPFEN}; i++) { if (i >= nTropf) break; vec3 k = tropf[i]; s = zus(s, length(q - k.xy) - k.z, 16.); }
 float innen = smoothstep(.7, -.7, s), y2 = peg - 14. + 15.*sin(q.x*.0145 + 3.4 + t*.55) + 4.*sin(q.x*.05 - t*.8) + (y1 - peg)*.35;
 vec3 luft = mix(grund, mix(grund, farbe, .10), clamp(p.y / 300., 0., 1.)); luft = mix(luft, mix(grund, farbe, .55), smoothstep(-.7, .7, q.y - y2) * .82 * step(0., gr.y + 60. - peg));
 vec3 k = texture(schlieren, q / gr).rgb; float d = max(0., -s);
 k += mix(farbe, vec3(1.), .6) * exp(-d * .15) * .34; k = mix(k, vec3(.94, .96, 1.), (1. - smoothstep(1., 2.6, abs(d - 1.2))) * .95);
 vec3 c = mix(luft, k, innen); vec2 u = (q + vec2(sin(q.y*.045 + t*1.6) * 2.2, 0.) * innen - zahl.xy) / zahl.zw; float m = all(greaterThan(u, vec2(0.))) && all(lessThan(u, vec2(1.))) ? texture(schrift, u).a : 0.;
 c = mix(c, mix(mix(farbe, vec3(1.), .28), vec3(1.), innen), m * zahlDa);
 c = mix(c, c * .80, glas * (1. - m) * .8); c += vec3(.86, .91, 1.) * (rand * .55 + glanz);
 // Unten geht das Bild in den Grund der Seite über
 c = mix(c, grund, smoothstep(gr.y - 74., gr.y - 1., p.y)); f = vec4(c, 1.); }`;

function flGrafik(flaeche) {
  const gl = flaeche.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return null;
  const bau = (f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, FL_ECKEN], [gl.FRAGMENT_SHADER, f]].forEach(([art, s]) => { const x = gl.createShader(art); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }); gl.bindAttribLocation(p, 0, 'o'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Flüssig: ${gl.getProgramInfoLog(p)}`); const c = {}; return { p, u: (n) => (c[n] ??= gl.getUniformLocation(p, n)) }; };
  const A = bau(FL_SCHLIEREN), B = bau(FL_BILD); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = () => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); return x; };
  const klein = tex(), schrift = tex(), puffer = gl.createFramebuffer(); let kw = 0, kh = 0, runde = 0;
  return {
    schrift(bild) { gl.bindTexture(gl.TEXTURE_2D, schrift); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild); },
    mal(s) {
      const w = Math.round(s.B * s.dpr), h = Math.round(s.H * s.dpr); if (flaeche.width !== w || flaeche.height !== h) { flaeche.width = w; flaeche.height = h; runde = 0; }
      // Die Schlieren bewegen sich langsam, jedes zweite Bild genügt
      if (runde++ % 2 === 0) {
        const f = Math.min(1, 460 / s.B) * (s.B > 700 ? 0.9 : 0.6), nw = Math.round(s.B * f), nh = Math.round(s.H * f); gl.bindFramebuffer(gl.FRAMEBUFFER, puffer); gl.bindTexture(gl.TEXTURE_2D, klein);
        if (nw !== kw || nh !== kh) { kw = nw; kh = nh; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, kw, kh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, klein, 0); }
        gl.viewport(0, 0, kw, kh); gl.useProgram(A.p); gl.uniform1f(A.u('m'), s.B / kw); gl.uniform2f(A.u('gr'), s.B, s.H); gl.uniform1f(A.u('peg'), s.peg); gl.uniform1f(A.u('t'), s.t); gl.uniform3fv(A.u('farbe'), s.farbe); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(B.p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, schrift); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, klein);
      gl.uniform1i(B.u('schlieren'), 0); gl.uniform1i(B.u('schrift'), 1); gl.uniform2f(B.u('gr'), s.B, s.H); gl.uniform1f(B.u('dpr'), s.dpr); gl.uniform1f(B.u('peg'), s.peg); gl.uniform1f(B.u('t'), s.t); gl.uniform1f(B.u('zahlDa'), s.zahlDa); gl.uniform3fv(B.u('farbe'), s.farbe); gl.uniform3fv(B.u('grund'), s.grund);
      gl.uniform1fv(B.u('hoehe[0]'), s.hoehe); gl.uniform4fv(B.u('kreis[0]'), s.kreise); gl.uniform3fv(B.u('tropf[0]'), s.tropfen); gl.uniform3fv(B.u('strahl'), s.strahl); gl.uniform4fv(B.u('zahl'), s.zahl); gl.uniform1i(B.u('nKreise'), s.nKreise); gl.uniform1i(B.u('nTropf'), s.nTropf); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/* ---------- Was dasteht ---------- */
// Große Zahl oder großes Wort, Titel und Zeile darunter, dazu wie voll es noch ist (0 bis 1)
function flStand({ s, tag, mins, rest, offen }) {
  const dann = (x) => x && `Danach ${x.v} um ${x.start} Uhr${x.room ? `, ${x.room}` : ''}`, auf = () => (s.l ? openChange(s.l, todayIso()) : showView('timetable'));
  if (s.art === 'stunde') return { gross: rest[0], titel: `${rest[1]} ${s.v}`, text: dann(s.dann) || 'Danach ist Schluss für heute', voll: 1 - (s.pct || 0), auf };
  if (s.min != null) {
    const vor = Math.max(0, ...tag.filter((x) => x.b <= mins).map((x) => x.b)), dauer = vor ? mins - vor + s.min : 90;
    return { gross: rest[0], titel: vor || s.art === 'pause' ? `${rest[1]} Pause` : `${rest[1]} bis zur Schule`, text: `${s.art === 'pause' ? 'Danach' : vor ? 'Danach' : 'Es beginnt mit'} ${s.v}${s.room ? `, ${s.room}` : ''}`, voll: flKlemm(s.min / dauer), auf };
  }
  if (s.art === 'ferien') return { gross: String(s.big), titel: `${s.big === 1 ? 'Tag' : 'Tage'} ${s.v}`, text: s.d, voll: 1 - s.pct * 0.9, auf: () => showView('homework') };
  if (s.art === 'leer') return { gross: 'Hallo', titel: state.profile?.name || 'Schön, dass du da bist', text: 'Mit deinem Stundenplan siehst du hier, was gerade läuft', voll: 0.6, auf: () => showView('timetable') };
  return { gross: 'Frei', titel: s.v === 'Schulfrei' ? 'Heute ist keine Schule' : s.v, text: s.d, voll: s.art === 'aus' ? 0.35 : 0.6, auf: () => showView('timetable') };
}
// Der Text in einer Blase wird gekürzt, ganz steht er da, sobald man sie antippt
const flKurz = (t, n) => { if (t.length <= n) return t; const k = t.slice(0, n + 1).replace(/[\s,;:]+\S*$/, '').replace(/[\s,;:]+[„"»(]?(der|die|das|dem|den|ein|eine|und|mit|zu|zum|zur|von|vom|im|in|am|für|\d+)?$/i, ''); return k.length > n * 0.45 ? k : `${t.slice(0, n - 1)}…`; };
function flDinge(s, aufgaben, breit) {
  const out = [], heute = todayIso(), offen = aufgaben.filter((x) => !x.fertig && x.haken);
  const test = state.events.filter((x) => x.date >= heute && daysBetween(heute, x.date) <= 21).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (s.art === 'leer') out.push({ k: 'plan', r: 88, icon: 'camera', b: 'Stundenplan eintragen', auf: () => showView('timetable') });
  if (test) {
    const n = daysBetween(heute, test.date), was = [test.subject, EVENT_TYPES[test.type] || 'Termin'].filter(Boolean).join(': ');
    out.push({ k: `test-${test.id}`, r: 86, gross: n > 1 ? String(n) : '', b: n > 1 ? `Tage bis ${test.subject || 'zum Termin'}` : `${n ? 'Morgen' : 'Heute'} ${test.subject || ''}`, t: n > 1 ? '' : EVENT_TYPES[test.type] || 'Termin', ganz: [was, parseIso(test.date).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })], tun: [['Dafür lernen', () => (typeof abAusTest === 'function' && n <= 14 ? abAusTest(test) : viewTest(test)), 'zu'], ['Ansehen', () => viewTest(test), 'zu']] });
  }
  const platz = breit ? 6 : test ? 3 : 4, zeig = offen.length > platz ? offen.slice(0, platz - 1) : offen;
  zeig.forEach((x) => out.push({ k: `auf-${x.fach}-${x.t}`, r: 71, b: flKurz(x.t.replace(/^Lernen: /, ''), 24), t: x.fach || '', spaet: x.spaet, ganz: [x.t, [x.fach, x.s, x.wann].filter(Boolean).join(', ')], tun: [['Erledigt', x.haken, 'platzt'], ['Öffnen', x.auf, 'zu']] }));
  if (offen.length > zeig.length) out.push({ k: 'mehr', r: 52, gross: `+${offen.length - zeig.length}`, b: 'weitere', auf: () => $('#today-tun').scrollIntoView({ behavior: 'smooth', block: 'start' }) });
  if (!offen.length && s.art !== 'leer') out.push({ k: 'neu', r: 70, icon: 'plus', b: 'Hausaufgabe', t: 'aufschreiben', auf: () => openHomework() });
  const karten = decks().reduce((x, d) => x + dueCards(d).length, 0);
  if (karten) out.push({ k: 'karten', r: 60, gross: String(karten), b: karten === 1 ? 'Karte' : 'Karten', auf: () => startLearn(decks(), false) });
  const noten = gradeSubjects().map((f) => subjectAverage(f).avg).filter((x) => x != null);
  if (noten.length) out.push({ k: 'schnitt', r: 54, gross: fmtAvg(mean(noten), gradeScale()), b: 'Schnitt', auf: () => showView('grades') });
  if (!test && typeof schnellAngebot === 'function') { const [b, t, auf] = schnellAngebot(); out.push({ k: 'schnell', r: 66, b: flKurz(b, 24), t: b === 'Morgen Test?' ? 'Lernplan machen' : flKurz(t, 22), auf }); }
  if (s.art === 'leer') out.push({ k: 'suche', r: 62, icon: 'search', b: 'Thema suchen', auf: () => sucheAuf() });
  return out;
}

/* ---------- Bühne ---------- */
let flB = null; // es gibt nur eine, sie bleibt beim Neuzeichnen von „Heute“ stehen
function flBuehne() {
  let ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches; const feld = el('div', { class: 'fl-feld' }), blasen = el('div', { class: 'fl-blasen' }), gross = el('b', { class: 'fl-gross' }), titel = el('strong'), text = el('span'), schrift = el('button', { type: 'button', class: 'fl-schrift', onclick: () => stand.auf() }, gross, titel, text);
  const box = el('div', { class: 'fl' }, feld, schrift, blasen, el('i', { class: 'fl-mass' })); let g = null, versuche = 0;
  const y = new Float32Array(FL_SAEULEN), v = new Float32Array(FL_SAEULEN), hoehe = new Float32Array(FL_SAEULEN), kreise = new Float32Array(FL_KREISE * 4), tropfen = new Float32Array(FL_TROPFEN * 3), zahlBild = document.createElement('canvas');
  let stand = null, B = 0, H = 0, S = 0, ab = 0, links = 0, peg = 0, ziel = 0, t = 0, letztes = 0, lauf = 0, wach = 0, sichtbar = true, offen = null, farbe = [0.15, 0.28, 1], grund = [0.027, 0.031, 0.047], zahl = [0, 0, 1, 1], ein = null, stand1 = '', scharf = 2, zaeh = 0, daAlt = 1;
  let kugeln = []; const perlen = Array.from({ length: 6 }, (_, i) => ({ r: 6 + (i * 37 % 11), x: 0, y: 0, tempo: 16 + i * 5, p: i * 1.7 })), regen = Array.from({ length: FL_TROPFEN }, () => ({ r: 0, x: 0, y: 0, vx: 0, vy: 0 }));
  const auflesen = (name) => { const p = el('i', { style: `color:${name}` }); box.append(p); const c = getComputedStyle(p).color, z = (c.match(/[\d.]+/g) || [39, 71, 255]).slice(0, 3).map(Number); p.remove(); return /^rgb/.test(c) ? z.map((x) => x / 255) : z; };

  function messen() {
    const r = box.getBoundingClientRect(), breite = document.documentElement.clientWidth; if (!r.width) return false;
    const oben = r.top + scrollY, unten = $('.nc-tabs')?.offsetHeight || 0, h = Math.round(Math.max(520, Math.min(980, (box.lastChild.offsetHeight || innerHeight) - oben - unten))); box.style.height = `${h}px`; links = r.left;
    if (B === breite && H === h) return true;
    B = breite; H = h; S = Math.min(B * 0.66, H * 0.35, 330); ab = 16 + S * 0.73 + 26; box.style.setProperty('--fs', `${S}px`); box.style.setProperty('--ab', `${ab}px`); stand1 = ''; return true;
  }
  const pegel = () => flMix(16 + S * 0.80, 10, flKlemm(stand.voll));
  function schreiben() {
    const dpr = Math.min(2, devicePixelRatio || 1), w = Math.min(B, 900), h = S * 0.98, c = zahlBild.getContext('2d'); zahlBild.width = w * dpr; zahlBild.height = h * dpr; c.scale(dpr, dpr); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic';
    // Jeder Buchstabe einzeln, weil Safari auf der Leinwand keinen Buchstabenabstand kennt
    let s = S; const z = [...stand.gross], setz = () => { c.font = `850 ${s}px Inter, system-ui, sans-serif`; let v = ''; const x = z.map((b, i) => { v += b; return c.measureText(v).width - c.measureText(b).width - 0.07 * s * i; }); return [x, x[x.length - 1] + c.measureText(z[z.length - 1]).width]; }; let [x, m] = setz(); const max = B - 44; if (m > max) { s *= max / m; [x, m] = setz(); }
    c.textAlign = 'left'; z.forEach((b, i) => c.fillText(b, (w - m) / 2 + x[i], S * 0.73 - (S - s) * 0.2 + 2)); zahl = [(B - w) / 2, 14, w, h]; g?.schrift(zahlBild); gross.style.fontSize = `${s}px`;
  }

  // Das Gerät darf die Grafik jederzeit wegnehmen, etwa im Hintergrund. Dann gibt es eine neue Leinwand, bis dahin steht das einfache Bild da
  function leinwand() {
    const flaeche = el('canvas', { 'aria-hidden': 'true' }); try { g = flGrafik(flaeche); } catch (e) { console.warn(e.message); g = null; } feld.replaceChildren(...(g ? [flaeche] : [])); box.classList.toggle('ohne', !g); if (g && zahlBild.width) g.schrift(zahlBild);
    flaeche.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!g || !flaeche.isConnected) return; g = null; feld.replaceChildren(); box.classList.add('ohne'); if (!document.hidden) setTimeout(nochmal, 500); });
  }
  function nochmal() { if (g || document.hidden || versuche++ > 8) return; leinwand(); wecken(); }
  leinwand();

  /* ---------- Blasen ---------- */
  function inhalt(k) {
    const d = k.d; k.el.className = `fl-blase ${d.gross ? 'zahl' : ''} ${d.spaet ? 'spaet' : ''}`; k.el.replaceChildren(...[d.icon && uiIcon(d.icon), d.gross && el('b', { class: 'n' }, d.gross), el('b', {}, d.b), d.t && el('span', {}, d.t)].filter(Boolean));
    k.el.style.fontSize = `${flKlemm(k.r0 / 4.5, 13, 19)}px`; k.el.setAttribute('aria-expanded', 'false'); if (!d.tun) k.el.removeAttribute('aria-expanded');
  }
  function setzen(liste) {
    // Alle zusammen sollen höchstens gut die Hälfte der Fläche füllen
    const raum = (B - 16) * (H - ab - 76), summe = liste.reduce((n, d) => n + Math.PI * d.r ** 2, 0), f = Math.min(B > 700 ? 1.25 : 1.06, Math.sqrt(raum * (B > 700 ? 0.4 : 0.60) / summe)), alt = kugeln; kugeln = liste.map((d, i) => {
      const k = alt.find((x) => x.d.k === d.k) || { x: B * (0.5 + (i % 2 ? 1 : -1) * (0.12 + 0.1 * (i % 3)) * (B > 700 ? 1.6 : 1)), y: H + 80 + i * 70, vx: 0, vy: 0, r: 4, a: 0, p: i * 1.3, neu: true }; k.d = d; k.r0 = Math.max(d.r > 60 ? 50 : 44, d.r * f); return k;
    });
    alt.filter((x) => !kugeln.includes(x)).forEach((x) => x.el.remove());
    kugeln.forEach((k) => { if (k.neu) { k.neu = false; k.el = el('button', { type: 'button' }); k.el.addEventListener('click', () => { if (k.zog) return; if (k.d.tun) auf(k); else k.d.auf(); }); greifen(k); } inhalt(k); blasen.append(k.el); });
    if (offen && !kugeln.includes(offen)) zu();
  }
  // Mit dem Finger schubsen: quer ziehen bewegt die Blase, senkrecht scrollt die Seite
  function greifen(k) {
    k.el.addEventListener('pointerdown', (e) => { k.zog = false; k.hand = { x: e.clientX, y: e.clientY, ox: k.x, oy: k.y, t: e.timeStamp }; wecken(); });
    k.el.addEventListener('pointermove', (e) => { const h = k.hand; if (!h || k === offen) return; const dx = e.clientX - h.x, dy = e.clientY - h.y; if (!k.zog && Math.hypot(dx, dy) > 9) { k.zog = true; try { k.el.setPointerCapture(e.pointerId); } catch (x) { /* der Finger ist schon weg */ } } if (k.zog) { const nx = h.ox + dx, ny = h.oy + dy, dt = Math.max(8, e.timeStamp - h.t); k.vx = flKlemm((nx - k.x) / dt * 1000, -900, 900); k.vy = flKlemm((ny - k.y) / dt * 1000, -900, 900); k.x = nx; k.y = ny; h.t = e.timeStamp; wecken(); } });
    ['pointerup', 'pointercancel'].forEach((n) => k.el.addEventListener(n, () => { k.hand = null; }));
  }
  function auf(k) {
    if (offen === k) return; if (offen) zu(); offen = k; k.el.setAttribute('aria-expanded', 'true');
    const gr = Math.min(B * 0.4, 168), kasten = el('div', { class: 'fl-auf', role: 'dialog', 'aria-label': k.d.ganz[0], style: `width:${gr * 2}px;height:${gr * 2}px` }, el('b', { style: k.d.ganz[0].length > 40 ? 'font-size:19px' : '' }, k.d.ganz[0]), el('span', {}, k.d.ganz[1]), el('div', {}, k.d.tun.map(([n, tun, art], i) => el('button', { type: 'button', class: i ? '' : 'erst', onclick: () => { if (art === 'platzt') { const w = k; zu(); platzen(w); setTimeout(tun, ruhig ? 0 : 260); } else { zu(); tun(); } } }, n))));
    k.gr = gr; k.kasten = kasten; box.classList.add('eine'); blasen.append(kasten); kasten.querySelector('button').focus({ preventScroll: true }); wecken();
  }
  function zu() { const k = offen; if (!k) return; offen = null; k.kasten?.remove(); k.kasten = null; k.el.setAttribute('aria-expanded', 'false'); box.classList.remove('eine'); wecken(); }
  function platzen(k) {
    k.weg = true; k.el.style.visibility = 'hidden'; perlen.forEach((q, i) => { const w = i / perlen.length * 6.28; q.x = k.x + Math.cos(w) * k.r * 0.7; q.y = k.y + Math.sin(w) * k.r * 0.7; q.r = 7 + (i * 5 % 9); q.vx = Math.cos(w) * 190; q.vy = Math.sin(w) * 150 - 60; });
    kugeln.forEach((o) => { if (o === k) return; const dx = o.x - k.x, dy = o.y - k.y, l = Math.hypot(dx, dy) || 1; o.vx += dx / l * 240; o.vy += dy / l * 200; }); stoss(k.x, 90, 60); wecken(); buzz?.(12);
  }
  // Die Oberfläche bei x anstoßen
  function stoss(x, kraft, breite) { for (let i = 0; i < FL_SAEULEN; i++) { const d = (i / (FL_SAEULEN - 1) * B - x) / breite; v[i] += kraft * Math.exp(-d * d); } }
  box.addEventListener('pointerdown', (e) => { if (e.target.closest('.fl-auf, .fl-blase')) return; if (offen) zu(); stoss(e.clientX, 260, 46); wecken(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && offen) { const k = offen; zu(); k.el.focus({ preventScroll: true }); } });

  /* ---------- Bewegung ---------- */
  function rechnen(dt) {
    t += dt; const nz = peg < H ? 1 : 0;
    if (ein) {
      // Beim Öffnen stürzt die Farbe von oben herein, der Spiegel steigt und schwappt aus
      ein.t += dt; const e = ein.t, hoch = flSanft(flKlemm((e - 0.3) / 1.25)); peg = flMix(H + 40, ziel, 1 - (1 - hoch) ** 1.5); const an = flKlemm(e / 0.28), wegg = flKlemm((e - 1.05) / 0.4);
      ein.strahl = [ein.x, flMix(-60, H + 80, an * an), wegg < 1 ? ein.b * (1 - wegg) * flKlemm(e / 0.12 + 0.3) : 0]; ein.fuss = wegg > 0 ? flMix(-60, H, wegg * wegg) : -60;
      if (e > 0.28 && e < 1.3) { stoss(ein.x, 2600 * dt * (1 + 0.6 * Math.sin(e * 31)), 34); stoss(ein.x - 90 - 30 * Math.sin(e * 9), -1100 * dt, 60); stoss(ein.x + 80, -900 * dt, 50); if (Math.random() < dt * 34) spritzen(ein.x + (Math.random() - 0.5) * 60); }
      if (e > 1.15 && !ein.schwapp) { ein.schwapp = true; for (let i = 0; i < FL_SAEULEN; i++) v[i] += 150 * Math.cos(i / (FL_SAEULEN - 1) * Math.PI); }
      if (e > 2.4) ein = null;
    } else peg += (ziel - peg) * Math.min(1, dt * 2.2);
    // Federn: jede Säule zieht an ihren Nachbarn
    for (let runde = 0; runde < 3; runde++) { const d = dt / 3; for (let i = 0; i < FL_SAEULEN; i++) { const l = y[Math.max(0, i - 1)], r = y[Math.min(FL_SAEULEN - 1, i + 1)]; v[i] += ((l + r - 2 * y[i]) * 1500 - y[i] * 16) * d; v[i] *= 1 - 1.5 * d; } for (let i = 0; i < FL_SAEULEN; i++) y[i] = flKlemm(y[i] + v[i] * d, -70, 70); }
    for (let i = 0; i < FL_SAEULEN; i++) { const x = i / (FL_SAEULEN - 1) * B; hoehe[i] = peg + y[i] + (9 * Math.sin(x * 0.0165 + 0.7 + t * 0.62) + 3.5 * Math.sin(x * 0.041 + 2 - t * 0.9)) * nz; }
    // Blasen: Heimweh zur eigenen Stelle, sanfte Strömung, Anstoßen
    const da = !ein || ein.t > 0.75, o = ab + 78, u = H - 22; kugeln.forEach((k, i) => {
      if (!da) return; k.a = Math.min(1, k.a + dt * 2.4); const gz = k === offen ? k.gr : k.weg ? k.r : k.r0 * (offen ? 0.55 : 1); k.r += (gz - k.r) * Math.min(1, dt * (k === offen ? 11 : 6)); if (k.weg) k.a = Math.max(0, k.a - dt * 9);
      if (k.zog && k.hand) return;
      if (k === offen) { k.x += (B / 2 - k.x) * Math.min(1, dt * 9); k.y += (Math.max(o + 60, Math.min(H - k.gr - 20, H * 0.62)) - k.y) * Math.min(1, dt * 9); k.vx = k.vy = 0; return; }
      k.vx += (Math.sin(t * 0.5 + k.p * 2) * 9 + (B / 2 - k.x) * 0.10) * dt; k.vy += (Math.cos(t * 0.6 + k.p * 3) * 9 + ((o + u) / 2 - k.y) * 0.22) * dt; const br = 1 - 1.5 * dt; k.vx *= br; k.vy *= br; k.x += k.vx * dt; k.y += k.vy * dt;
    });
    for (let r = 0; r < 3; r++) for (let i = 0; i < kugeln.length; i++) for (let j = i + 1; j < kugeln.length; j++) { const a = kugeln[i], b = kugeln[j]; if (a.weg || b.weg || !da) continue; const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, e = a.r + b.r + 7 - l; if (e <= 0) continue; const fa = a === offen || a.hand && a.zog ? 0 : b === offen || b.hand && b.zog ? 1 : b.r / (a.r + b.r), nx = dx / l, ny = dy / l, z = e * 0.35; a.x -= nx * z * fa; a.y -= ny * z * fa; b.x += nx * z * (1 - fa); b.y += ny * z * (1 - fa); const vr = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (vr < 0) { a.vx += nx * vr * fa * 0.9; a.vy += ny * vr * fa * 0.9; b.vx -= nx * vr * (1 - fa) * 0.9; b.vy -= ny * vr * (1 - fa) * 0.9; } }
    // Der Rand kommt zuletzt, damit nichts über die Schrift oder aus dem Bild rutscht
    if (da) kugeln.forEach((k) => { if (k === offen || k.hand && k.zog) return; const l = k.r + 8, m = B - k.r - 8, ob = o + k.r, un = u - k.r, w = Math.min(1, dt * 14); if (k.x < l) { k.x += (l - k.x) * w; k.vx = Math.max(k.vx, 0); } if (k.x > m) { k.x += (m - k.x) * w; k.vx = Math.min(k.vx, 0); } if (k.y > un) { k.y += (un - k.y) * w * 0.5; } if (k.y < ob) { k.y += (ob - k.y) * w; k.vy = Math.max(k.vy, 0); } });
    perlen.forEach((q, i) => { if (q.y < peg + q.r + 8 || !q.y) { if (q.y && q.y < peg + 60) stoss(q.x, -14, 14); q.y = H - 20 + i * 26; q.x = (0.08 + (i * 0.618 + t * 0.13) % 0.84) * B; q.vx = q.vy = 0; } q.vx = (q.vx || 0) * (1 - 2.5 * dt); q.vy = (q.vy || 0) * (1 - 2.5 * dt); q.y += (q.vy - q.tempo) * dt; q.x += (q.vx + Math.sin(t * 1.3 + q.p) * 7) * dt; kugeln.forEach((k) => { if (k.weg || k.a < 0.1) return; const dx = q.x - k.x, dy = q.y - k.y, l = Math.hypot(dx, dy) || 1, e = k.r + q.r + 3 - l; if (e > 0) { q.x += (Math.sign(dx) || 1) * e * Math.min(1, dt * 12); q.y += dy / l * e * dt * 6; } }); });
    regen.forEach((q) => { if (!q.r) return; q.vy += 1500 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.vy > 0 && q.y > peg + 6) { stoss(q.x, 60, 18); q.r = 0; } });
  }
  function spritzen(x) { const q = regen.find((k) => !k.r); if (!q) return; Object.assign(q, { x, y: peg - 8, r: 4 + Math.random() * 7, vx: (Math.random() - 0.5) * 420, vy: -340 - Math.random() * 420 }); }
  function malen() {
    if (!stand) return; let n = 0; kreise.fill(0);
    kugeln.forEach((k) => { if (k.a > 0.01 && n < FL_KREISE) kreise.set([k.x, k.y, k.r, k.a * (offen && k !== offen ? 0.45 : 1)], n++ * 4); k.el.style.transform = `translate(${(k.x - links - k.r0).toFixed(1)}px, ${(k.y - k.r0).toFixed(1)}px)`; if (k.br !== k.r0) { k.br = k.r0; k.el.style.width = k.el.style.height = `${k.r0 * 2}px`; } k.el.style.opacity = k === offen ? 0 : k.weg ? 0 : flKlemm(k.a * flKlemm((k.r / k.r0 - 0.6) * 4) * (offen ? 0 : 1)); if (k.kasten) { k.kasten.style.transform = `translate(${(k.x - links - k.gr).toFixed(1)}px, ${(k.y - k.gr).toFixed(1)}px) scale(${(k.r / k.gr).toFixed(3)})`; k.kasten.style.opacity = flKlemm((k.r / k.gr - 0.6) * 3); } });
    if (offen) { const i = kugeln.filter((k) => k.a > 0.01).indexOf(offen); if (i >= 0) { const l = n - 1, a = kreise.slice(i * 4, i * 4 + 4); kreise.copyWithin(i * 4, l * 4, l * 4 + 4); kreise.set(a, l * 4); } }
    if (!ein || ein.t > 1) perlen.forEach((q) => { if (q.y > peg + q.r && q.y < H - 10 && n < FL_KREISE) kreise.set([q.x, q.y, q.r, 0.9], n++ * 4); });
    let nT = 0; regen.forEach((q) => { if (q.r) tropfen.set([q.x, q.y, q.r], nT++ * 3); }); const zd = ein ? flKlemm((ein.t - 0.75) / 0.5) : 1; const da = ein ? flKlemm((ein.t - 1.15) / 0.5) : 1; if (da !== daAlt) { daAlt = da; schrift.style.setProperty('--da', da); }
    g?.mal({ B, H, dpr: Math.min(scharf, B > 900 ? 1.5 : 2, devicePixelRatio || 1), t, peg, farbe, grund, hoehe, kreise, tropfen, nKreise: n, nTropf: nT, zahl, zahlDa: zd, strahl: ein ? ein.strahl : [0, 0, 0] });
  }
  function bild(jetzt) {
    lauf = 0; if (!box.isConnected || !stand) return; const dt = flKlemm((jetzt - (letztes || jetzt)) / 1000, 0, ein ? 0.05 : 0.12);
    // Nach einer Minute ohne Berührung kommt alles sanft zur Ruhe, bis man wieder tippt oder scrollt
    const matt = flKlemm((jetzt - wach - 60000) / 4000); if (matt === 1) { letztes = 0; return; }
    // Nach ein paar ruhigen Sekunden reichen halb so viele Bilder, das schont den Akku
    if (!ruhig && !ein && jetzt - wach > 5000 && letztes && jetzt - letztes < 30) { weiter(); return; }
    // Schafft das Handy die Bilder nicht, wird gröber gezeichnet statt geruckelt
    if (letztes && jetzt - wach < 5000) { zaeh = jetzt - letztes > (scharf > 1.25 ? 42 : 75) ? zaeh + 1 : Math.max(0, zaeh - 0.5); if (zaeh > 12) { zaeh = 0; if (scharf > 1.25) scharf = Math.max(1.25, scharf - 0.4); else if (!ein) { ruhig = true; wecken(); return; } } }
    letztes = jetzt; const n = Math.max(1, Math.ceil(dt / 0.034)); for (let i = 0; i < n; i++) rechnen((dt / n || 0.016) * (1 - matt)); malen(); weiter();
  }
  function weiter() { if (!lauf && sichtbar && !document.hidden && !ruhig && !api.probe) lauf = requestAnimationFrame(bild); }
  function wecken() { wach = performance.now(); if (ruhig) stellen(); else weiter(); }
  // Ohne Bewegung: gleich den fertigen Zustand zeichnen
  let stellt = false; function stellen(n = 150) { if (stellt || !stand || api.probe) return; stellt = true; requestAnimationFrame(() => { for (let i = 0; i < n; i++) rechnen(0.016); malen(); malen(); stellt = false; }); }
  addEventListener('scroll', () => { if (performance.now() - wach > 4000) wecken(); }, { passive: true });
  new IntersectionObserver((e) => { sichtbar = e[e.length - 1].isIntersecting; if (sichtbar) { letztes = 0; wecken(); } }).observe(box); document.addEventListener('visibilitychange', () => { letztes = 0; versuche = 0; if (!document.hidden) { nochmal(); wecken(); } }); let breit = innerWidth, hoch = innerHeight; addEventListener('resize', () => { if (innerWidth === breit && Math.abs(innerHeight - hoch) < 160) return; breit = innerWidth; hoch = innerHeight; if (stand && box.isConnected) api.zeig(stand, letzteListe); });
  let letzteListe = [];
  const api = {
    box, probe: false,
    zeig(neu, liste) {
      stand = neu; letzteListe = liste; if (gross.textContent !== neu.gross) gross.textContent = neu.gross; titel.textContent = neu.titel; text.textContent = neu.text; if (!messen()) return;
      const f = getComputedStyle(box); farbe = auflesen(f.getPropertyValue('--hell') ? 'var(--hell)' : '#2747ff'); grund = auflesen('var(--bg)'); const s = `${neu.gross}|${B}|${H}`; if (s !== stand1) { stand1 = s; schreiben(); }
      ziel = pegel(); if (!peg) peg = ziel; const l = JSON.stringify([liste.map((d) => [d.k, d.gross, d.b, d.t]), B, H]); if (l !== api.l) { api.l = l; setzen(liste); } else kugeln.forEach((k) => { k.d = liste.find((d) => d.k === k.d.k) || k.d; });
      if (ruhig) { peg = ziel; kugeln.forEach((k, i) => { if (k.y > H) k.y = ab + 160 + (i % 3) * 90; }); stellen(500); } else { wach = Math.max(wach, performance.now() - 50000); weiter(); }
    },
    // Beim Öffnen: ganz läuft die Farbe herein, kurz steigt sie nur
    herein() { if (ruhig || !B) return; peg = H + 40; ein = { t: 0, x: B * (B > 700 ? 0.6 : 0.66), b: Math.min(46, B * 0.085), strahl: [0, 0, 0] }; y.fill(0); v.fill(0); kugeln.forEach((k, i) => { k.a = 0; k.r = 4; k.y = H + 60 + i * 50; }); wecken(); },
    schritt(dt, n = 1) { while (n--) rechnen(dt); malen(); },
    schrift() { stand1 = ''; if (stand) api.zeig(stand, letzteListe); },
  };
  document.fonts?.load('850 100px Inter').then(() => api.schrift()).catch(() => {});
  return api;
}
function flZeigen(bild, aufgaben) {
  flB ||= flBuehne(); const neu = !flB.box.isConnected;
  return [flB.box, () => { flB.zeig(flStand(bild), flDinge(bild.s, aufgaben, innerWidth > 700)); if (neu && !flB.war) { flB.war = true; flB.herein(); } }];
}
