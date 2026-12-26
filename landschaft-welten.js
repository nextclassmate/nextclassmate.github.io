/* NextClassmate – die vier Landschaften für „Heute“ (Premium): Berge, Meer, Weltall und Stadt bei Nacht.
   Jede Welt sagt, wie hoch der Boden ist (oder baut ihr eigenes Netz), wie er aussieht und was am Himmel passiert. Kamera, Schilder und Lichter macht landschaft.js. */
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

/* ---------- Meer: Tests sind Inseln mit Leuchtturm, die Sonne geht unter ---------- */
const LS_ABEND = `const vec3 SONNE=vec3(-.0699,.0549,.9960);
vec3 abend(float e){ vec3 c=mix(vec3(1.,.50,.22),vec3(.86,.22,.40),smoothstep(0.,.13,e)); c=mix(c,vec3(.27,.10,.42),smoothstep(.09,.34,e)); return mix(c,vec3(.03,.03,.13),smoothstep(.28,.72,e)); }`;
const LS_MEER_BODEN = `${LS_BODEN}${LS_ABEND}
void main(){ vec3 v=normalize(o-kam), c; float h=o.y;
 if(stoff<.9){ vec3 N=normalize(n); float gegen=.35+.65*max(0.,dot(N,SONNE)*.5+.5); c=stoff<.15?vec3(1.,.90,.55)*1.2:stoff<.25?mix(vec3(.95,.90,.86),vec3(.82,.14,.16),step(.5,fract(o.y*7.5)))*gegen:stoff<.4?mix(vec3(1.,.93,.86),vec3(.30,.13,.12),step(o.y,.05))*(gegen+.15):vec3(.035,.13,.13)*(.7+gegen)+vec3(1.,.45,.25)*pow(1.-max(0.,dot(N,-v)),2.)*.22;
 } else if(h<0.){ vec2 p=o.xz; float a=.16/(1.+weit*.22); vec2 g=vec2(0.);
  for(int i=0;i<5;i++){ float k=float(i), w=2.1*pow(1.62,k); vec2 d=vec2(cos(k*2.1+.6),sin(k*2.1+.6)); g+=d*cos(dot(p,d)*w+zeit*(.8+k*.33))*a*pow(.86,k); }
  vec3 N=normalize(vec3(-g.x,1.,-g.y)), R=reflect(v,N); R.y=abs(R.y); float fr=.1+.9*pow(1.-max(0.,dot(-v,N)),3.);
  c=mix(vec3(.012,.05,.13),abend(R.y)*.85,fr); float s=dot(normalize(R),SONNE); c+=vec3(1.,.72,.36)*(smoothstep(.975,.992,s)*1.1+pow(max(0.,s),24.)*.28);
  float tief=-h, ring=sin(tief*52.-zeit*1.5); c+=vec3(.75,.95,1.)*smoothstep(.72,.95,ring)*exp(-tief*10.)*.75; c+=vec3(.5,.9,1.)*puls()*.22;
 } else { vec3 N=normalize(n); float gegen=pow(max(0.,dot(N,SONNE)*.6+.4),2.), kante=pow(1.-max(0.,dot(N,-v)),2.5), nah=ziel.w*exp(-pow(distance(o.xz,ziel.xy)/ziel.z,2.)*1.2);
  float gruen=smoothstep(.05,.16,h)*(1.-smoothstep(1.1,2.1,h)); c=mix(vec3(.62,.40,.30),vec3(.05,.19,.20),gruen); c=mix(c,vec3(.34,.20,.36),smoothstep(1.,1.9,h)); c*=.4+.75*N.y;
  c+=vec3(1.,.48,.28)*(gegen*.38+kante*.42); vec3 l=mix(vec3(1.,.55,.50),vec3(1.,.82,.25),nah); c+=l*(linie(h*9.,.55)*.25+linie(h*1.8,1.1)*.62); }
 c=mix(c,abend(.015)*.92,smoothstep(8.,23.,weit)); f=vec4(c,1.); }`;
const LS_MEER_HIMMEL = `${LS_BLICK}${LS_ABEND}
float w1(float x){ float i=floor(x), u=fract(x); u=u*u*(3.-2.*u); return mix(z(vec2(i,1.)),z(vec2(i+1.,1.)),u); }
void main(){ vec3 r=blick(); float e=max(0.,r.y); vec3 c=abend(e)+sterne(r,46.,.075)*smoothstep(.26,.55,e);
 float d=distance(r,SONNE), px=max(fwidth(d),1e-5), ball=1.-smoothstep(.112-px,.112+px,d); c+=vec3(1.,.45,.2)*exp(-d*5.5)*.5; c=mix(c,mix(vec3(1.,.42,.30),vec3(1.,.88,.52),smoothstep(-.06,.16,r.y)),ball);
 for(int i=0;i<6;i++){ float k=float(i), y=.055+.047*k, x=atan(r.x,r.z)*(2.2+k*.3)+zeit*(.012+k*.004)+k*7.3, dick=(w1(x*1.7)*.6+w1(x*4.1)*.4-.46)*.05; float u=abs(r.y-y-.008*sin(x*2.)), wo=(1.-smoothstep(dick*.7,dick+.002,u))*step(.001,dick); c=mix(c,mix(vec3(.62,.16,.34),vec3(1.,.62,.42),exp(-d*2.6)),wo*.62); }
 for(int i=0;i<5;i++){ float k=float(i); vec2 m=vec2(mod(k*.09+zeit*.022,1.6)-.8,.20+.028*mod(k*2.,3.)+.006*sin(zeit*.9+k)), p=(r.xy-m)*(46.+k*5.); float fl=.42*abs(p.x)*(1.+.7*sin(zeit*5.+k*1.7)); float s=abs(p.y-fl+.25*p.x*p.x); c=mix(c,vec3(.10,.04,.15),(1.-smoothstep(.09,.17,s))*(1.-smoothstep(.85,1.,abs(p.x)))); }
 f=vec4(c,1.); }`;

/* ---------- Weltall: Tests sind Planeten, Aufgaben kleine Monde ---------- */
const LS_ALL_HIMMEL = `${LS_BLICK}
uniform vec4 pl[10]; uniform vec4 pf[10]; uniform int anzahl; uniform float hoch;
float z3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float rau(vec3 x){ vec3 i=floor(x),u=fract(x); u=u*u*(3.-2.*u); return mix(mix(mix(z3(i),z3(i+vec3(1,0,0)),u.x),mix(z3(i+vec3(0,1,0)),z3(i+vec3(1,1,0)),u.x),u.y),mix(mix(z3(i+vec3(0,0,1)),z3(i+vec3(1,0,1)),u.x),mix(z3(i+vec3(0,1,1)),z3(i+vec3(1,1,1)),u.x),u.y),u.z); }
float wolke(vec3 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=rau(p)*a; p=p*2.03+1.7; a*=.5; } return s; }
void main(){ vec3 r=blick(); float w=wolke(r*2.6+vec3(0.,0.,zeit*.006)), w2=wolke(r*4.2+4.), band=exp(-pow(r.y*1.5-r.x*.55-.14+.2*(w-.5),2.)*9.);
 vec3 c=vec3(.008,.009,.025)+blau*smoothstep(.42,.82,w)*(.16+.75*band)+vec3(.72,.16,.62)*smoothstep(.44,.86,w2)*(.08+.62*band)+vec3(.9,.8,1.)*band*pow(w,3.)*.42; c+=(sterne(r,46.,.085)+sterne(r.zyx+.3,88.,.09)*.6)*(1.-.35*w2)+schnuppe(r);
 vec3 L=normalize(vec3(-.62,.42,-.48)), nn=normalize(vec3(.30,1.,-.34)); float vorn=1e9;
 for(int i=0;i<anzahl;i++){ vec3 m=pl[i].xyz-kam; float R=pl[i].w, b=dot(m,r); if(R<.004||b<.2) continue; float quer=length(m-r*b), px=b/hoch*1.2, a=1.-smoothstep(R-px,R+px,quer); vec3 col=pf[i].rgb;
  float tr=dot(m,nn)/dot(r,nn), ra=0.; vec3 rc=vec3(0.); if(pf[i].w>.5&&tr>0.){ float d=length(r*tr-m)/R; float kp=px/R*1.5; ra=smoothstep(1.32-kp,1.32+kp,d)*(1.-smoothstep(2.1-kp,2.1+kp,d))*(.35+.6*smoothstep(.3,.7,rau(vec3(d*13.,1.,1.))))*(1.-.85*smoothstep(1.70-kp,1.70+kp,d)*(1.-smoothstep(1.76-kp,1.76+kp,d))); rc=mix(col,vec3(1.,.95,.85),.45)*(.55+.45*smoothstep(1.3,2.1,d)); }
  float tk=b-sqrt(max(0.,R*R-quer*quer)); if(b>vorn) continue;
  c+=col*exp(-max(0.,quer-R)/R*6.)*.32*(1.-a);
  if(ra>0.&&tr>tk) c=mix(c,rc,ra);
  if(a>0.){ vec3 N=normalize(r*tk-m); float wi=zeit*.09+float(i); vec3 T=vec3(N.x*cos(wi)+N.z*sin(wi),N.y,-N.x*sin(wi)+N.z*cos(wi)); float art=mod(float(i),3.), mu=art<1.?wolke(T*2.7+float(i)*3.):art<2.?wolke(vec3(T.x*.8,T.y*7.+wolke(T*3.)*1.2,T.z*.8)+float(i)):wolke(T*5.+float(i)*2.);
   vec3 fl=mix(col*.34,mix(col,vec3(1.),.28),smoothstep(.32,.66,mu)); float li=smoothstep(-.12,.95,dot(N,L)); vec3 pc=fl*(li*1.25+.035)+mix(col,vec3(1.),.35)*pow(1.-max(0.,dot(N,-r)),3.)*(.22+.95*li); c=mix(c,pc,a); }
  if(ra>0.&&tr<=tk) c=mix(c,rc,ra); }
 f=vec4(c,1.); }`;

/* ---------- Stadt bei Nacht: Tests sind Hochhäuser, auf der Straße fahren Autos ---------- */
const LS_STADT_BODEN = `${LS_BODEN}
void main(){ vec3 N=normalize(n), c; vec2 zelle=floor(o.xz/.62+.5); float nah=ziel.w*step(distance(o.xz,ziel.xy),.42);
 if(stoff>.05&&stoff<.2){ c=vec3(1.,.80,.48)*1.25; } else if(N.y>.5&&o.y<.01){ float s=abs(o.x-sin(o.z*.23)*.55), px=fwidth(o.x)+1e-4; c=vec3(.018,.020,.045); vec2 k=abs(fract(o.xz/.62)-.5)*.62; float gasse=1.-smoothstep(.03,.07,min(.31-k.x,.31-k.y)+.0); c+=vec3(1.,.55,.25)*.03;
  float str=1.-smoothstep(.33,.33+px*1.5,s); c=mix(c,vec3(.026,.028,.055),str); c+=vec3(.05,.055,.09)*(1.-str)*(1.-smoothstep(.50,.50+px*2.,s))*(.7+.3*step(.06,fract(o.z*5.)));
  float zl=fract(o.z/1.24+.5)-.5, sl=s-.40; c+=vec3(1.,.66,.34)*exp(-zl*zl*22.-sl*sl*26.)*.55; c+=vec3(1.,.72,.42)*exp(-pow(abs(s-.30)*9.,2.))*pow(rau(vec2(o.x*30.,o.z*2.2)),3.)*.55*str; c+=vec3(.95,.92,.8)*str*(1.-smoothstep(.006,.006+px,s))*step(.5,fract(o.z*1.6))*.75; c+=vec3(1.,.66,.32)*(1.-smoothstep(.005,.005+px,abs(s-.32)))*.6; c+=vec3(1.,.7,.4)*exp(-pow(fract(o.z*.8)-.5,2.)*40.)*exp(-pow((s-.3)*7.,2.))*.35;
 } else if(N.y>.5){ c=vec3(.03,.035,.075)+mix(blau,vec3(1.,.82,.25),nah)*.10; }
 else { float u=abs(N.x)>.5?o.z:o.x; vec2 w=vec2(u/.066,o.y/.082), id=floor(w), m=fract(w); float fw=max(fwidth(w.x),fwidth(w.y)), l=z(id+zelle*17.3), an=step(mix(.56,.12,nah),l)*step(.04,o.y); an*=1.-step(.985,z(id+zelle+floor(zeit*.35+l*9.)));
  float fenster=smoothstep(.16,.16+fw,m.x)*(1.-smoothstep(.84-fw,.84,m.x))*smoothstep(.22,.22+fw,m.y)*(1.-smoothstep(.80-fw,.80,m.y)); vec3 ton=mix(mix(vec3(1.,.74,.38),vec3(1.,.90,.68),z(id+3.)),vec3(.55,.76,1.),step(.76,z(zelle+9.))); ton=mix(ton,vec3(1.,.80,.25),nah);
  float seite=abs(N.x)>.5?.75:1.; c=vec3(.016,.019,.048)*(1.+o.y*.9)+blau*.05*seite; float grob=smoothstep(.35,1.,fw); c+=ton*mix(fenster*an*(.45+.75*z(id+1.)),.24*(1.-.6*step(.9,1.-nah)*.2),grob)*seite;
  c+=mix(blau,vec3(.8,.9,1.),.4)*puls()*.35; }
 c=mix(c,vec3(.13,.075,.24)+blau*.06,smoothstep(6.,23.,weit)*.94); f=vec4(c,1.); }`;
const LS_STADT_HIMMEL = `${LS_BLICK}
uniform vec2 mondort;
void main(){ vec3 r=blick(); float e=max(0.,r.y); vec3 c=mix(vec3(.13,.075,.24)+blau*.06,vec3(.012,.014,.045),smoothstep(0.,.5,e))+vec3(.95,.40,.42)*exp(-e*15.)*.20+sterne(r,46.,.07)*smoothstep(.16,.45,e)*.8;
 vec3 M=normalize(vec3(mondort,1.)); float d=distance(r,M), px=max(fwidth(d),1e-5), mond=1.-smoothstep(.062-px,.062+px,d); vec2 k=(r.xy-M.xy)/.062; float fleck=smoothstep(.34,.30,distance(k,vec2(-.3,.25)))+smoothstep(.24,.20,distance(k,vec2(.32,-.1)))+smoothstep(.17,.13,distance(k,vec2(-.05,-.5)))+smoothstep(.13,.10,distance(k,vec2(.35,.5)));
 c+=vec3(.75,.8,1.)*exp(-d*9.)*.22; c=mix(c,vec3(.88,.84,.76)-min(1.,fleck)*vec3(.13,.12,.09),mond);
 for(int i=0;i<3;i++){ float k2=float(i), a=.55*sin(zeit*(.23+k2*.07)+k2*2.4), x0=-.5+k2*.52; float s=abs(r.x-x0-a*r.y); c+=vec3(.55,.68,1.)*smoothstep(.02+r.y*.10,0.,s)*exp(-e*3.1)*.13*smoothstep(0.,.05,r.y); }
 float t=fract(zeit*.021); vec2 fp=vec2(-1.1+2.2*t,.50+.05*t); float bl=step(.62,fract(zeit*.9)); c+=(vec3(1.,.25,.2)*bl+vec3(.9,.95,1.)*.5)*(1.-smoothstep(.0015,.0045,distance(r.xy,fp)));
 f=vec4(c+schnuppe(r)*.5,1.); }`;
// Häuserblöcke in Zellen von 0,62: niedrig an der Straße, nach außen höher
function lsStadtNetz(berge, LANG) {
  const P = [], I = [], S = 0.62, gipfel = [], hoehen = new Map();
  const viereck = (a, b, c, d, n) => { const k = P.length / 6; [a, b, c, d].forEach((p) => P.push(...p, ...n)); I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const haus = (x, z, b, von, bis, t = b) => {
    const l = x - b / 2, r = x + b / 2, v = z - t / 2, h = z + t / 2;
    viereck([l, von, v], [r, von, v], [r, bis, v], [l, bis, v], [0, 0, -1]); viereck([l, von, h], [r, von, h], [r, bis, h], [l, bis, h], [0, 0, 1]);
    viereck([l, von, v], [l, von, h], [l, bis, h], [l, bis, v], [-1, 0, 0]); viereck([r, von, v], [r, von, h], [r, bis, h], [r, bis, v], [1, 0, 0]); viereck([l, bis, v], [r, bis, v], [r, bis, h], [l, bis, h], [0, 1, 0]);
  };
  viereck([-24, 0, -6], [24, 0, -6], [24, 0, LANG], [-24, 0, LANG], [0, 1, 0]);
  const plaetze = berge.map((b) => { let cx = Math.round(b.x / S); const cz = Math.round(b.z / S); while (Math.abs(cx * S - lsWeg(cz * S)) < 0.72) cx += b.x < 0 ? -1 : 1; return [cx, cz]; });
  berge.forEach((b, i) => {
    const [cx, cz] = plaetze[i], x = cx * S, z = cz * S, h = b.klein ? b.hoch * 0.8 : b.hoch * 1.05;
    haus(x, z, 0.5, 0, h); let oben = h;
    if (!b.klein) { haus(x, z, 0.34, h, h + 0.22); haus(x, z, 0.2, h + 0.22, h + 0.36); haus(x, z, 0.02, h + 0.36, h + 0.72); oben = h + 0.72; }
    gipfel.push([x, oben, z]); hoehen.set(`${cx},${cz}`, h);
  });
  for (let cz = -4; cz * S < LANG - 3; cz++) for (let cx = -19; cx <= 19; cx++) {
    const x = cx * S, z = cz * S, weg = Math.abs(x - lsWeg(z)), key = `${cx},${cz}`; if (weg < 0.68 || hoehen.has(key)) continue;
    // Vor den Hochhäusern bleibt es niedrig, damit man sie sieht
    const davor = plaetze.some(([a, c]) => Math.abs(a - cx) <= 1 && cz < c && c - cz < 5), r = lsZufall(cx + 50, cz + 9), aussen = Math.min(1, Math.max(0, (weg - 1.2) / 4.5));
    const h = davor ? 0.16 + r * 0.26 : Math.min(weg < 1.4 ? 0.7 : 9, 0.2 + r * r * 0.75 + aussen * (0.35 + r * 1.75)), b = 0.42 + lsZufall(cx, cz + 77) * 0.1;
    haus(x, z, b, 0, h); if (h > 1.3 && r > 0.72) haus(x, z, b * 0.6, h, h + 0.16); hoehen.set(key, h);
  }
  // Laternen am Straßenrand: Mast, Arm und Lampe
  for (let j = -2; j * 1.24 < LANG - 6; j++) for (const s of [-1, 1]) {
    const z = j * 1.24, x = lsWeg(z) + s * 0.43, ab = P.length; haus(x, z, 0.012, 0, 0.3); haus(x - s * 0.04, z, 0.012, 0.295, 0.305, 0.012); const licht = P.length; haus(x - s * 0.06, z, 0.05, 0.285, 0.3, 0.028);
    for (let k = licht + 4; k < P.length; k += 6) P[k] = 0.1; if (ab < 0) break;
  }
  return { P: new Float32Array(P), I: new Uint32Array(I), gipfel, hoehe: (x, z) => { const cx = Math.round(x / S), cz = Math.round(z / S); return Math.max(Math.abs(x - cx * S), Math.abs(z - cz * S)) < 0.26 ? hoehen.get(`${cx},${cz}`) || 0 : 0; } };
}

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
function lsMeerDinge(hoehe, berge, gipfel, LANG) {
  const N = lsNetz(); lsBaeume(N, hoehe, { zahl: 6000, weg: 0.2, von: 0.09, bis: 0.95, breit: 5, LANG, gross: 0.17 });
  // Auf jeder Testinsel steht ein Leuchtturm, das Schild hängt darüber
  berge.forEach((b, i) => { if (b.klein) return; const [x, y, z] = gipfel[i]; N.rund(0.2, x, y - 0.12, z, 0.085, 0.06, 0.5, 10); N.rund(0.3, x, y + 0.38, z, 0.085, 0.085, 0.025, 10); N.rund(0.1, x, y + 0.4, z, 0.05, 0.05, 0.08, 8); N.rund(0.3, x, y + 0.48, z, 0.08, 0, 0.08, 10); gipfel[i] = [x, y + 0.56, z]; });
  for (let i = 0, z = 3.2; z < LANG - 8; i++, z += 3.1) {
    const x = lsWeg(z) + (i % 2 ? -1 : 1) * (0.62 + lsZufall(i, 31) * 0.5); if (hoehe(x, z) > 0.005) continue;
    N.eck(0.3, [0, -1], [x - 0.13, 0.05, z], [x - 0.09, 0, z], [x + 0.09, 0, z], [x + 0.15, 0.05, z]); N.eck(0.3, [0.3, 1], [x - 0.005, 0.07, z], [x - 0.12, 0.07, z], [x - 0.005, 0.38, z]); N.eck(0.3, [0.5, 1], [x + 0.012, 0.08, z], [x + 0.13, 0.08, z], [x + 0.012, 0.32, z]);
  }
  return N;
}

/* ---------- Die Auswahl ---------- */
const LS_PLANETEN = [[0.36, 0.55, 1], [1, 0.45, 0.32], [0.30, 0.86, 0.78], [0.72, 0.48, 1], [0.62, 0.84, 1]];
const LS_WELTEN = {
  berge: { name: 'Berge', satz: 'Jeder Test ist ein Berg.', boden: LS_BERG_BODEN, himmel: LS_BERG_HIMMEL, hoehe: (x, z, l) => lsHoehe(x, z, l), dinge: lsBergDinge },
  meer: { name: 'Meer', satz: 'Jeder Test ist eine Insel.', boden: LS_MEER_BODEN, himmel: LS_MEER_HIMMEL, meer: 0.35, licht: 'leuchtturm', augen: 1.05,
    hoehe: (x, z, l) => { const rand = Math.min(1, Math.max(0, (Math.abs(x) - 4) / 4)); return -0.35 + l.reduce((h, b) => h + lsBerg(x, z, b) * 0.9, 0) + (rand ? rand * Math.max(0, lsGrat(x * 0.32 + 9, z * 0.32) - 0.5) * 2.4 : 0); }, dinge: lsMeerDinge },
  all: { name: 'Weltall', satz: 'Jeder Test ist ein Planet.', himmel: LS_ALL_HIMMEL, licht: 'keins', augen: 1 },
  stadt: { name: 'Stadt', satz: 'Jeder Test ist ein Hochhaus.', boden: LS_STADT_BODEN, himmel: LS_STADT_HIMMEL, netz: lsStadtNetz, augen: 1.12, senke: 0.36 },
};
