/* Bilder für den Fokus-Timer, alle leicht bewegt. Die Sonnenfinsternis zeichnet die Grafikkarte ganz selbst, Berge, Meer und Regen liegen als Bild in img/fokus und werden hier belebt. Lädt vor fokus.js. */
'use strict';

const FO_ARTEN = [['finster', 'Finsternis'], ['berge', 'Berge'], ['meer', 'Meer'], ['regen', 'Regen']];
// Auch für Auswahlen aus alten Versionen (schlicht, nacht, wald)
const foArt = (k) => (FO_ARTEN.some(([a]) => a === k) ? k : k === 'wald' ? 'berge' : 'finster');

/* h1 und h2 in FO_KOPF sind „Hash without Sine“ von David Hoskins (https://www.shadertoy.com/view/4djSRW), Namen gekürzt. Dafür gilt:

   Copyright (c) 2014 David Hoskins.

   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

   The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

   Die Farbkurve aces nutzt die fünf Zahlen aus der Näherung von Krzysztof Narkowicz (https://knarkowicz.wordpress.com/2016/01/06/aces-filmic-tone-mapping-curve/, frei unter CC0). */
/* Für alle: R Größe der Fläche, T Zeit in Sekunden. Finsternis: C und K Mitte und Radius der dunklen Scheibe in halben Bildhöhen, P Anteil der Zeit, der vorbei ist.
   Naturbilder: B das Bild, Z die Entfernungen dazu (nur Berge), S der sichtbare Anteil des Bildes, A sein Seitenverhältnis */
const FO_KOPF = `#version 300 es
precision highp float;
uniform vec2 R, C, S; uniform float K, P, T, A; uniform sampler2D B, Z; out vec4 o;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
// Steigung von ns in x und y, aus der Ableitung der Überblendkurve: (6t^5-15t^4+10t^3)' = 30t^2(1-t)^2
vec2 steig(vec2 p){vec2 i=floor(p),t=p-i,g=t*t*t*(t*(t*6.-15.)+10.),k=30.*t*t*(1.-t)*(1.-t);float lu=h1(i),ru=h1(i+vec2(1,0)),lo=h1(i+vec2(0,1)),ro=h1(i+1.);return k*vec2(mix(ru-lu,ro-lo,g.y),mix(lo-lu,ro-ru,g.x));}
const mat2 M=mat2(.8,-.6,.6,.8);
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(p);p=M*p*2.03;a*=.5;}return s;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 stars(vec2 u,float dens){vec3 c=vec3(0);for(int k=0;k<3;k++){float s=60.+float(k)*50.;vec2 g=u*s,i=floor(g),f=fract(g);vec2 r=h2(i+float(k)*71.);if(h1(i+9.+float(k))<dens){float b=pow(h1(i+3.),6.);c+=(.12+2.*b)*smoothstep(.09+.07*b,0.,length(f-.2-.6*r))*mix(vec3(.65,.78,1),vec3(1),r.x);}}return c;}
vec2 ort(){return (gl_FragCoord.xy/R-.5)*S+.5;}
// Sterne funkeln: alles, was heller ist als seine Umgebung
vec3 funkeln(vec2 q,vec3 c){vec3 w=textureLod(B,q,3.5).rgb;return w+(c-w)*(.35+1.3*ns(q*vec2(A,1.)*70.+T*.6));}`;
const FO_SHADER = {
  finster: `float fr(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p*=2.1;a*=.5;}return s;}
vec3 scene(vec2 fc){vec2 u=(2.*fc-R)/R.y;vec2 q=u-C;float r=length(q),Rr=K;float a=atan(q.x,q.y);if(a<0.)a+=6.28318;float ph=P*6.28318;
float d=r-Rr;vec2 dir=q/max(r,1e-4);
float past=ph-a;float lit=smoothstep(-.10,.03,past);float hd=min(abs(past),6.28318-abs(past));lit=max(lit,exp(-hd*hd*18.));lit*=mix(smoothstep(0.,.55,a),1.,smoothstep(.93,.99,P));lit=max(lit,exp(-hd*hd*18.));
float ray=fr(dir*4.+3.+vec2(T*.05,-T*.035))*.6+fr(dir*22.+vec2(-T*.11,T*.08))*.4;ray=pow(ray*1.6,2.2);
vec3 c=stars(u+3.,.16)*(.3+.6*ns(gl_FragCoord.xy*.11+T*.55))*smoothstep(Rr,Rr+.25,r);c+=vec3(.0015,.004,.018)*(1.3-.5*r);
float out1=max(d,0.);
c+=vec3(.03,.10,.75)*(.05+.95*lit)*(.30*exp(-out1*7.)*(.35+.9*ray)+.35*exp(-out1*24.));c+=vec3(.6,.76,1.)*lit*(1.0*exp(-out1*85.)+2.6*exp(-out1*420.));
vec2 sp=C+Rr*vec2(sin(ph),cos(ph));float sd=length(u-sp);
float in1=smoothstep(.0012,-.0012,d);float z=sqrt(max(1.-r*r/(Rr*Rr),0.));vec3 n=vec3(q/Rr,z);vec2 m=n.xy/(1.+z);float tx=fbm(m*5.+2.+vec2(T*.012,0.))*.6+fbm(m*17.+vec2(T*.03,0.))*.4;
vec3 pl=vec3(.003,.005,.014);vec3 l3=normalize(vec3(sin(ph),cos(ph),-.22));float g=max(dot(n,l3),0.);pl+=vec3(.10,.24,1.)*pow(g,3.)*1.0*tx*tx*2.2;pl+=vec3(.04,.12,.8)*lit*pow(1.-z,5.)*.9;c=mix(c,pl,in1);
float at=1.+.10*sin(T*.7)+.06*sin(T*1.63);c+=at*vec3(.75,.86,1.)*(.0009/(sd*sd+.0004))*.75+at*vec3(.10,.25,1.)*.22*exp(-sd*5.5);vec2 k=u-sp;c+=vec3(.35,.55,1.)*.45*exp(-abs(k.y)*420.)*exp(-abs(k.x)*6.);return c;}
void main(){vec2 fc=gl_FragCoord.xy;vec3 c=pow(aces(scene(fc)),vec3(1./2.2));o=vec4(c+(h1(fc)-.5)*.022,1);}`,
  // Nebel zieht durch die Täler, dafür wird aus der Entfernung der Ort jedes Bildpunkts berechnet
  berge: `void main(){vec2 q=ort();float z0=texture(Z,q).r;q+=vec2(sin(T*.13),.6*cos(T*.1))*.0035*(1.-z0);vec3 c=texture(B,q).rgb;float z=texture(Z,q).r,zz=z+(h1(gl_FragCoord.xy)-.5)/200.,t=zz*zz*42.;
vec2 u=(q*2.-1.)*vec2(A,1.);vec3 r=normalize(vec3(u.x,u.y+.18,1.75));float luft=smoothstep(.93,.99,z);c=mix(c,funkeln(q,c),luft*smoothstep(.62,.8,q.y));
float w=fbm(vec2(u.x*1.1+T*.018,u.y*4.5+3.));c+=vec3(.16,.24,.42)*smoothstep(.45,.85,w)*.55*luft;
vec3 p=vec3(0,2.55,-2.)+r*t;float n=fbm(p.xz*.55+vec2(T*.085,T*.03))*.65+fbm(p.xz*1.5+vec2(T*.17,-T*.05))*.35;float d=smoothstep(2.3,-.1,p.y)*(1.-exp(-t*.3))*smoothstep(.40,.66,n);
c=mix(c,vec3(.30,.44,.80),d*.72*(1.-luft));o=vec4(c+(h1(gl_FragCoord.xy)-.5)*.012,1);}`,
  // Das Wasser läuft auf einen zu: zwei versetzte Durchgänge blenden ineinander, dazu wiegen sich die Wellen
  meer: `vec3 see(vec2 u,float ph){float g=-.30-u.y;float d=1./g;vec2 w=vec2(u.x*d,d);w.y+=ph*.5;float g2=1./w.y;vec2 v=vec2(w.x*g2,-.30-g2);
vec2 f=vec2(w.x*2.2,w.y*5.);vec2 n=steig(f*.55+vec2(T*.10,T*.62))*.6+steig(M*f*1.1+vec2(-T*.2,T*.9))*.4;v+=vec2(n.x*.10,n.y*.13)*min(g,.6)*.16;v.y=min(v.y,-.302);return texture(B,(v/vec2(A,1.)+1.)*.5).rgb;}
void main(){vec2 q=ort();vec2 u=(q*2.-1.)*vec2(A,1.);vec3 c;if(u.y<-.303){float a=fract(T*.16),b=fract(T*.16+.5);c=mix(see(u,a-.5),see(u,b-.5),abs(a*2.-1.));float d=1./(-.30-u.y);float l=dot(c,vec3(.33));float gl=ns(vec2(u.x*d*7.,d*8.)+vec2(T*.5,T*1.7));c*=1.+smoothstep(.16,.5,l)*(gl-.5)*1.3*smoothstep(0.,.1,-.30-u.y);}
else{c=texture(B,q).rgb;c=mix(c,funkeln(q,c),smoothstep(-.1,.2,u.y)*smoothstep(.10,.16,length(u-vec2(-.28,.724))));float w=fbm(vec2(u.x*1.3-T*.022,u.y*5.+T*.004));float m=smoothstep(.42,.8,w)*smoothstep(-.28,-.1,u.y);c=mix(c,c*.55+vec3(.02,.035,.09),m*.75);}
o=vec4(c+(h1(gl_FragCoord.xy)-.5)*.012,1);}`,
  // Einzelne Tropfen rinnen die Scheibe hinunter und nehmen das Bild dahinter kopfüber mit, die Lichter dahinter pulsieren leicht
  regen: `void main(){vec2 q=ort();vec2 u=(q*2.-1.)*vec2(A,1.);vec3 c=texture(B,q).rgb,w=textureLod(B,q,4.5).rgb;c*=1.+.35*(ns(u*5.+vec2(0,T*.35))-.5)*smoothstep(.12,.3,w.b);
float br=S.x*A;for(int i=0;i<14;i++){float k=float(i);vec2 r=h2(vec2(k,31.));float v=.045+.07*r.y,ph=r.x*3.7+T*v,run=floor(ph),y=fract(ph);vec2 s=h2(vec2(k,run+3.));y+=.035*sin(y*23.+k)+.02*sin(y*51.+k*2.);float Y=1.15-2.4*y,g=.6+.7*s.y;float X=((k+.15+.7*s.x)/14.*2.-1.)*br;
#define BAHN(e) (X+.010*sin((e)*11.+k*3.)+.005*sin((e)*29.+k))
vec2 d=(u-vec2(BAHN(Y),Y))/vec2(.0165*g,.021*g);if(d.y>0.)d.y*=.62;float l=length(d);float sp=abs(u.x-BAHN(u.y))/(.0085*g);
if(u.y>Y&&sp<1.&&u.y<Y+.75){float a=(1.-sp*sp)*smoothstep(Y+.75,Y+.05,u.y);c=mix(c,w*1.12+vec3(.004,.012,.035),a*.8);float pe=smoothstep(.55,.0,length(vec2(sp,(fract(u.y*17.+k)-.5)*5.)))*step(.45,h1(vec2(floor(u.y*17.+k),k+run)));c+=vec3(.10,.17,.42)*pe*a;}
if(l<1.){float z=1.-l;vec2 e=vec2(u.x-d.x*.10,-.34-d.y*.16);vec3 h=textureLod(B,(e/vec2(A,1.)+1.)*.5,2.).rgb*1.55+vec3(.01,.02,.06);h*=1.-.7*smoothstep(.55,1.,l)*smoothstep(-.4,.7,d.y);h+=vec3(.7,.82,1.)*.85*smoothstep(.26,.06,length(d-vec2(-.32,.38)))+vec3(.1,.22,.7)*.4*smoothstep(.5,.95,l)*smoothstep(.1,-.8,d.y);c=mix(c,h,smoothstep(0.,.16,z));}}
o=vec4(c+(h1(gl_FragCoord.xy)-.5)*.012,1);}`,
};

let foGl = null; // null: noch nicht versucht, false: geht auf diesem Gerät nicht
function foBereit(cv) {
  if (foGl !== null) return foGl;
  const g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) return (foGl = false);
  g.bindVertexArray(g.createVertexArray()); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
  foGl = { g, prog: {}, bild: {} };
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); foGl = false; }, { once: true }); cv.addEventListener('webglcontextrestored', () => { foGl = null; }, { once: true });
  return foGl;
}
function foProgramm(art) {
  const { g, prog } = foGl; if (art in prog) return prog[art];
  const p = g.createProgram();
  for (const [t, text] of [[g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'], [g.FRAGMENT_SHADER, `${FO_KOPF}\n${FO_SHADER[art]}`]]) { const s = g.createShader(t); g.shaderSource(s, text); g.compileShader(s); g.attachShader(p, s); }
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return (prog[art] = null);
  return (prog[art] = { p, ort: Object.fromEntries([...'RCSKPTABZ'].map((n) => [n, g.getUniformLocation(p, n)])) });
}
// Lädt ein Bild auf die Grafikkarte. Solange es fehlt, ist das stehende Bild aus dem CSS zu sehen.
function foTextur(name) {
  const { g, bild } = foGl; if (bild[name]) return bild[name].tex ? bild[name] : null;
  const e = bild[name] = {}, i = new Image(), hier = foGl; i.src = `img/fokus/${name}.webp`;
  i.decode().then(() => { if (foGl !== hier) return; const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.MIRRORED_REPEAT); e.a = i.naturalWidth / i.naturalHeight; e.tex = t; }).catch(() => { /* dann bleibt das stehende Bild */ });
  return null;
}
// Zeichnet ein Bild. Die Sonnenfinsternis liegt genau hinter der Uhr. false: geht (noch) nicht, dann bleibt das stehende Bild oder der Ring.
function foMalen(cv, ring, art, anteil, zeit) {
  const b = foBereit(cv), pr = b && foProgramm(art); if (!pr) return false;
  const q = Math.min(art === 'finster' ? 2 : 1.5, window.devicePixelRatio || 1), f = ring.closest('dialog').getBoundingClientRect(), r = ring.getBoundingClientRect(), { g } = b, { ort } = pr; if (!f.width || !r.width) return false;
  const natur = art !== 'finster', name = `${art}${f.width / f.height >= 0.8 ? '-breit' : ''}`, bild = natur && foTextur(name), tiefe = art === 'berge' && foTextur(`${name}-tiefe`);
  if (natur && (!bild || (art === 'berge' && !tiefe))) return false;
  const w = Math.round(f.width * q), h = Math.round(f.height * q); if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h;
  g.viewport(0, 0, w, h); g.useProgram(pr.p); g.uniform2f(ort.R, w, h); g.uniform1f(ort.T, zeit);
  if (natur) {
    const a = w / h; g.uniform1f(ort.A, bild.a); g.uniform2f(ort.S, 0.985 * Math.min(1, a / bild.a), 0.985 * Math.min(1, bild.a / a));
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, bild.tex); g.uniform1i(ort.B, 0); g.uniform1i(ort.Z, 1); if (tiefe) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tiefe.tex); g.activeTexture(g.TEXTURE0); }
  } else {
    g.uniform2f(ort.C, (2 * (r.left + r.width / 2 - f.left) - f.width) / f.height, (f.height - 2 * (r.top + r.height / 2 - f.top)) / f.height);
    g.uniform1f(ort.K, 0.92 * r.width / f.height); g.uniform1f(ort.P, Math.min(1, Math.max(0, anteil)));
  }
  g.drawArrays(g.TRIANGLES, 0, 3); return true;
}
// Läuft mit höchstens 24 Bildern pro Sekunde, das schont den Akku. Angehalten oder bei „Bewegung reduzieren“ steht das Bild.
let foUhr = 0, foZeit = 20;
function foStart(dlg, art, laeuft, anteil) {
  foStopp(); const cv = $('#fk-optik'), ring = $('.fk-ring', dlg), ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let alt = 0;
  const bild = (n) => {
    if (n - alt < 40) { foUhr = requestAnimationFrame(bild); return; }
    if (laeuft && !ruhig && alt) foZeit += Math.min(0.1, (n - alt) / 1000); alt = n;
    const da = foMalen(cv, ring, art, anteil(), foZeit); dlg.classList.toggle('ohne-gl', !da);
    if (foGl && foProgramm(art) && (!da || laeuft)) foUhr = ruhig && da ? setTimeout(() => { foUhr = requestAnimationFrame(bild); }, 1000) : requestAnimationFrame(bild);
  };
  foUhr = requestAnimationFrame(bild);
}
const foStopp = () => { cancelAnimationFrame(foUhr); clearTimeout(foUhr); };
