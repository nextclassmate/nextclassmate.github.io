/* Bilder für den Fokus-Timer. Die Sonnenfinsternis zeichnet die Grafikkarte passend zur Restzeit, Berge, Meer und Regen liegen fertig in img/fokus. Lädt vor fokus.js. */
'use strict';

const FO_ARTEN = [['finster', 'Finsternis'], ['berge', 'Berge'], ['meer', 'Meer'], ['regen', 'Regen']];
// Auch für Auswahlen aus alten Versionen (schlicht, nacht, wald)
const foArt = (k) => (FO_ARTEN.some(([a]) => a === k) ? k : k === 'wald' ? 'berge' : 'finster');

/* R: Größe der Fläche, C und K: Mitte und Radius der dunklen Scheibe in halben Bildhöhen, P: Anteil der Zeit, der vorbei ist */
const FO_SHADER = `#version 300 es
precision highp float;
uniform vec2 R, C; uniform float K, P; out vec4 o;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
const mat2 M=mat2(.8,-.6,.6,.8);
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(p);p=M*p*2.03;a*=.5;}return s;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 stars(vec2 u,float dens){vec3 c=vec3(0);for(int k=0;k<3;k++){float s=60.+float(k)*50.;vec2 g=u*s,i=floor(g),f=fract(g);vec2 r=h2(i+float(k)*71.);if(h1(i+9.+float(k))<dens){float b=pow(h1(i+3.),6.);c+=(.12+2.*b)*smoothstep(.09+.07*b,0.,length(f-.2-.6*r))*mix(vec3(.65,.78,1),vec3(1),r.x);}}return c;}
float fr(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p*=2.1;a*=.5;}return s;}
vec3 scene(vec2 fc){vec2 u=(2.*fc-R)/R.y;vec2 q=u-C;float r=length(q),Rr=K;float a=atan(q.x,q.y);if(a<0.)a+=6.28318;float ph=P*6.28318;
float d=r-Rr;vec2 dir=q/max(r,1e-4);
float past=ph-a;float lit=smoothstep(-.10,.03,past);float hd=min(abs(past),6.28318-abs(past));lit=max(lit,exp(-hd*hd*18.));lit*=mix(smoothstep(0.,.55,a),1.,smoothstep(.93,.99,P));lit=max(lit,exp(-hd*hd*18.));
float ray=fr(dir*4.+3.)*.6+fr(dir*22.)*.4;ray=pow(ray*1.6,2.2);
vec3 c=stars(u+3.,.16)*.55*smoothstep(Rr,Rr+.25,r);c+=vec3(.0015,.004,.018)*(1.3-.5*r);
float out1=max(d,0.);
c+=vec3(.03,.10,.75)*(.05+.95*lit)*(.30*exp(-out1*7.)*(.35+.9*ray)+.35*exp(-out1*24.));c+=vec3(.6,.76,1.)*lit*(1.0*exp(-out1*85.)+2.6*exp(-out1*420.));
vec2 sp=C+Rr*vec2(sin(ph),cos(ph));float sd=length(u-sp);
float in1=smoothstep(.0012,-.0012,d);float z=sqrt(max(1.-r*r/(Rr*Rr),0.));vec3 n=vec3(q/Rr,z);vec2 m=n.xy/(1.+z);float tx=fbm(m*5.+2.)*.6+fbm(m*17.)*.4;
vec3 pl=vec3(.003,.005,.014);vec3 l3=normalize(vec3(sin(ph),cos(ph),-.22));float g=max(dot(n,l3),0.);pl+=vec3(.10,.24,1.)*pow(g,3.)*1.0*tx*tx*2.2;pl+=vec3(.04,.12,.8)*lit*pow(1.-z,5.)*.9;c=mix(c,pl,in1);
c+=vec3(.75,.86,1.)*(.0009/(sd*sd+.0004))*.75+vec3(.10,.25,1.)*.22*exp(-sd*5.5);vec2 k=u-sp;c+=vec3(.35,.55,1.)*.45*exp(-abs(k.y)*420.)*exp(-abs(k.x)*6.);return c;}
void main(){vec2 fc=gl_FragCoord.xy;vec3 c=pow(aces(scene(fc)),vec3(1./2.2));o=vec4(c+(h1(fc)-.5)*.022,1);}`;

let foGl = null; // null: noch nicht versucht, false: geht auf diesem Gerät nicht
function foBereit(cv) {
  if (foGl !== null) return foGl;
  foGl = false;
  const g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) return foGl;
  const p = g.createProgram();
  for (const [art, text] of [[g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'], [g.FRAGMENT_SHADER, FO_SHADER]]) { const s = g.createShader(art); g.shaderSource(s, text); g.compileShader(s); g.attachShader(p, s); }
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return foGl;
  g.useProgram(p); g.bindVertexArray(g.createVertexArray());
  foGl = { g, ort: Object.fromEntries(['R', 'C', 'K', 'P'].map((n) => [n, g.getUniformLocation(p, n)])) };
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); foGl = false; }); cv.addEventListener('webglcontextrestored', () => { foGl = null; });
  return foGl;
}
// Zeichnet die Sonnenfinsternis so, dass die Scheibe genau hinter der Uhr liegt. Gibt false zurück, wenn das Gerät es nicht kann, dann zeigt fokus.js den Ring.
function foFinster(cv, ring, anteil) {
  const b = foBereit(cv); if (!b) return false;
  const q = Math.min(2, window.devicePixelRatio || 1), f = cv.getBoundingClientRect(), r = ring.getBoundingClientRect(); if (!f.width || !r.width) return true;
  const w = Math.round(f.width * q), h = Math.round(f.height * q); if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h;
  const { g, ort } = b; g.viewport(0, 0, w, h); g.uniform2f(ort.R, w, h);
  g.uniform2f(ort.C, (2 * (r.left + r.width / 2 - f.left) - f.width) / f.height, (f.height - 2 * (r.top + r.height / 2 - f.top)) / f.height);
  g.uniform1f(ort.K, 0.92 * r.width / f.height); g.uniform1f(ort.P, Math.min(1, Math.max(0, anteil))); g.drawArrays(g.TRIANGLES, 0, 3);
  return true;
}
