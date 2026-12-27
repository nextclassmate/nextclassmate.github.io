/* NextClassmate – die Berglandschaft für „Heute“ (Premium).
   Hier steht, wie hoch der Boden ist, wie er aussieht, was darauf steht und was am Himmel passiert. Kamera, Schilder und Lichter macht landschaft.js. */
'use strict';

/* ---------- Bausteine für die Zeichenprogramme ---------- */
const LS_ZUFALL = 'float z(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }';
// Blickrichtung für jeden Bildpunkt des Himmels
const LS_BLICK = `#version 300 es
precision highp float; in vec2 q; out vec4 f; uniform vec3 blau; uniform vec4 dreh; uniform vec2 linse; uniform float zeit; uniform vec3 kam;
${LS_ZUFALL}
vec3 blick(){ vec3 r=normalize(vec3(q/linse,1.)); r=vec3(r.x,r.y*dreh.w+r.z*dreh.z,-r.y*dreh.z+r.z*dreh.w); return vec3(r.x*dreh.y+r.z*dreh.x,r.y,-r.x*dreh.x+r.z*dreh.y); }
vec3 sterne(vec3 r,float dicht,float gross){ vec2 w=vec2(atan(r.x,r.z),asin(r.y))*dicht, g=floor(w), m=fract(w)-.5; float s=z(g); vec2 v=(vec2(z(g+7.),z(g+13.))-.5)*.7; float d=length(m-v);
 return mix(vec3(.85,.9,1.),vec3(1.,.86,.7),step(.8,z(g+5.)))*step(.86,s)*(1.-smoothstep(gross*.25,gross,d))*(.35+.65*z(g+3.))*(.75+.25*sin(zeit*1.3+s*90.)); }
vec3 schnuppe(vec3 r){ float nr=floor(zeit/3.7), tt=fract(zeit/3.7)*3.7; vec2 von=vec2(z(vec2(nr,3.))*.9-.35,.42+.2*z(vec2(nr,9.))), ri=normalize(vec2(-.86,-.36)), rel=vec2(r.x,r.y)-von-ri*tt*.75; float l=-dot(rel,ri), qq=abs(dot(rel,vec2(-ri.y,ri.x)));
 return vec3(.9,.96,1.)*step(0.,l)*exp(-l*13.)*(1.-smoothstep(.4,1.3,qq/max(fwidth(qq),1e-5)))*(1.-smoothstep(.55,.95,tt))*step(.02,zeit); }
`;
const LS_BODEN = `#version 300 es
precision highp float; in vec3 o; in vec3 n; in float stoff; out vec4 f; uniform vec3 blau; uniform vec4 ziel; uniform float welle; uniform vec3 kam; uniform float zeit;
#define weit distance(o,kam)
${LS_ZUFALL}
float rau(vec2 p){ vec2 i=floor(p),u=fract(p); u=u*u*(3.-2.*u); return mix(mix(z(i),z(i+vec2(1,0)),u.x),mix(z(i+vec2(0,1)),z(i+vec2(1,1)),u.x),u.y); }
float linie(float w,float dick){ float b=fwidth(w); float d=abs(fract(w-.5)-.5)/max(b,1e-5); return (1.-smoothstep(dick-.5,dick+.5,d))*(1.-smoothstep(.22,.6,b)); }
float puls(){ float r=distance(o.xz,vec2(kam.x,kam.z+.6))-welle; return (exp(-r*r*26.)+.28*exp(-abs(r)*1.6)*step(r,0.))*(1.-smoothstep(9.,20.,welle)); }
`;

/* ---------- Berge ---------- */
const LS_BERG_BODEN = `${LS_BODEN}
void main(){ vec3 N=normalize(n); float licht=max(0.,dot(N,normalize(vec3(-.65,.55,-.35)))), kante=pow(1.-max(0.,dot(N,normalize(kam-o))),3.);
 float h=o.y, gipfel=smoothstep(.9,2.5,h), flocke=rau(o.xz*5.)*.6+rau(o.xz*13.)*.4, schnee=smoothstep(.0,.22,h-1.05-.55*flocke+(N.y-.5)*.7), nah=exp(-pow(distance(o.xz,ziel.xy)/ziel.z,2.)*1.4)*ziel.w*smoothstep(.15,1.6,h);
 vec3 leucht=mix(mix(blau,vec3(.72,.84,1.),gipfel*.85),vec3(1.,.82,.25),nah);
 vec3 c=mix(vec3(.010,.016,.05),blau*.5,licht*licht)+leucht*gipfel*licht*licht*.75+leucht*kante*.16;
 vec3 weiss=mix(vec3(.50,.66,1.),vec3(1.,.84,.42),nah*.75)*(.16+1.05*licht)+leucht*kante*.12; c=mix(c,weiss,schnee*.92);
 float fein=linie(h*9.,.55), dick=linie(h*1.8,1.1); c+=leucht*(fein*.32+dick*.8)*(.5+.9*licht+.3*gipfel)*(1.-.85*schnee);
 float fluss=1.-smoothstep(.10,.17,abs(o.x-sin(o.z*.23)*.55)+.05*sin(o.z*3.1)); vec2 w=vec2((o.x-sin(o.z*.23)*.55)*16.,o.z*1.7+zeit*.9); float glanz=pow(rau(w)*.6+rau(w*2.1+3.)*.4,3.); c=mix(c,mix(vec3(.01,.05,.13),mix(blau,vec3(.35,1.,.9),.55),.16+glanz*1.5),fluss);
 if(stoff<.9){ c=stoff<.15?vec3(1.,.72,.30)*1.15:stoff<.4?vec3(.09,.055,.06)+vec3(.5,.62,1.)*licht*.4:mix(vec3(.008,.035,.055),vec3(.07,.24,.30),licht)+vec3(.7,.85,1.)*pow(licht,4.)*.35; }
 c+=mix(blau,vec3(.75,.9,1.),.6)*puls()*(.16+fein*1.1+dick);
 vec3 dunst=blau*.17+vec3(.01,.012,.035); c=mix(c,mix(blau,vec3(.35,.75,1.),.35)*.36,smoothstep(.75,.05,h+.35*rau(o.xz*.7+zeit*.05))*smoothstep(2.6,9.,weit)*.62*step(.15,stoff)); c=mix(c,dunst,smoothstep(8.,22.,weit)*step(.15,stoff)); f=vec4(c,1.); }`;
const LS_BERG_HIMMEL = `${LS_BLICK}
void main(){ vec3 r=blick(); float e=max(0.,r.y); vec3 c=mix(blau*.17+vec3(.01,.012,.035),vec3(.012,.014,.03),smoothstep(0.,.42,e))+sterne(r,46.,.075)*smoothstep(.03,.2,e);
 float a=0.; for(int i=0;i<3;i++){ float k=float(i), y=.24+.075*k+.035*sin(r.x*(4.+k)+zeit*.12+k*2.)+.02*sin(r.x*11.-zeit*.2+k); float u=r.y-y; float hell=(.6+.4*sin(r.x*(34.+9.*k)+zeit*.35+k*4.))*smoothstep(.1,.9,.5+.5*sin(r.x*3.1+k*1.9+zeit*.1)); a+=smoothstep(-.03,.012,u)*exp(-max(0.,u)*(13.-k*2.))*hell; }
 c+=mix(blau,vec3(.25,1.,.8),.62)*a*.5+schnuppe(r); f=vec4(c,1.); }`;

/* ---------- Was in der Landschaft steht ---------- */
// Jede Ecke trägt statt der Normalenhöhe ihren Stoff: 1 Boden, 0,5 Baum, 0,3 Holz oder Segel, 0,2 Leuchtturm, 0,1 Licht
function lsNetz() {
  const P = [], I = [];
  const eck = (stoff, n, ...p) => { const k = P.length / 6; p.forEach((q) => P.push(...q, n[0], stoff, n[1])); for (let i = 1; i < p.length - 1; i++) I.push(k, k + i, k + i + 1); };
  // Kegelstumpf mit wenigen Seiten
  const rund = (stoff, x, y, z, r0, r1, h, seiten = 6) => { for (let i = 0; i < seiten; i++) { const a = i / seiten * 2 * Math.PI, b = (i + 1) / seiten * 2 * Math.PI, n = [Math.cos((a + b) / 2), Math.sin((a + b) / 2)], p = (w, r, v) => [x + Math.cos(w) * r, y + v, z + Math.sin(w) * r]; if (r1) eck(stoff, n, p(a, r0, 0), p(b, r0, 0), p(b, r1, h), p(a, r1, h)); else eck(stoff, n, p(a, r0, 0), p(b, r0, 0), [x, y + h, z]); } };
  const kasten = (stoff, x, y, z, b, h, t) => { const l = x - b / 2, r = x + b / 2, v = z - t / 2, w = z + t / 2; eck(stoff, [0, -1], [l, y, v], [r, y, v], [r, y + h, v], [l, y + h, v]); eck(stoff, [-1, 0], [l, y, v], [l, y, w], [l, y + h, w], [l, y + h, v]); eck(stoff, [1, 0], [r, y, v], [r, y, w], [r, y + h, w], [r, y + h, v]); };
  return { P, I, eck, rund, kasten };
}
function lsBaeume(N, hoehe, { zahl, weg, von, bis, breit, LANG, gross }) {
  for (let i = 0; i < zahl; i++) {
    const x = (lsZufall(i, 21) * 2 - 1) * breit, z = lsZufall(i, 22) * (LANG - 6) - 2; if (Math.abs(x - lsWeg(z)) < weg || lsRauschen(x * 0.9 + 5, z * 0.9) < 0.42) continue;
    const y = hoehe(x, z); if (y < von || y > bis || Math.abs(hoehe(x + 0.08, z) - y) > 0.13) continue;
    const h = gross * (0.65 + lsZufall(i, 23) * 0.7); N.rund(0.5, x, y - 0.02, z, h * 0.30, 0, h * 0.72, 5); N.rund(0.5, x, y + h * 0.36, z, h * 0.21, 0, h * 0.62, 5);
  }
}
function lsBergDinge(hoehe, berge, gipfel, LANG) {
  const N = lsNetz(); lsBaeume(N, hoehe, { zahl: 2600, weg: 0.34, von: -0.1, bis: 1.05, breit: 6, LANG, gross: 0.23 });
  // Hütten mit Licht am Fluss
  for (let z = 2.6, i = 0; z < LANG - 10; z += 4.4, i++) {
    const s = i % 2 ? 1 : -1, x = lsWeg(z) + s * 0.52, y = Math.min(hoehe(x - 0.1, z), hoehe(x + 0.1, z)) - 0.01, b = 0.2, h = 0.13, t = 0.17;
    N.kasten(0.3, x, y, z, b, h, t); const l = x - b * 0.62, r = x + b * 0.62, v = z - t * 0.62, w = z + t * 0.62, o = y + h * 0.92, f = y + h + 0.11;
    N.eck(0.3, [-0.7, -0.2], [l, o, v], [x, f, v], [x, f, w], [l, o, w]); N.eck(0.3, [0.7, -0.2], [r, o, v], [x, f, v], [x, f, w], [r, o, w]); N.eck(0.3, [0, -1], [x - b / 2, y + h, z - t / 2], [x + b / 2, y + h, z - t / 2], [x, f - 0.01, z - t / 2]);
    for (const q of [-0.055, 0.03]) N.eck(0.1, [0, -1], [x + q, y + 0.045, z - t / 2 - 0.004], [x + q + 0.035, y + 0.045, z - t / 2 - 0.004], [x + q + 0.035, y + 0.09, z - t / 2 - 0.004], [x + q, y + 0.09, z - t / 2 - 0.004]);
  }
  return N;
}
const LS_BERGE = { boden: LS_BERG_BODEN, himmel: LS_BERG_HIMMEL, hoehe: (x, z, l) => lsHoehe(x, z, l), dinge: lsBergDinge };
