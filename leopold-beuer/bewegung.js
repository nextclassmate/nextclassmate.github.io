/* Seite über Leopold Beuer: Bewegung beim Scrollen.
   Alle Maße werden einmal gemessen, beim Scrollen ändern sich nur transform und opacity. Deshalb läuft es auch auf dem Handy flüssig. */
'use strict';
(() => {
  const an = document.documentElement.classList.contains('an');
  if (!an) return;
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
  const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const teil = (p, a, b) => klemm((p - a) / (b - a)); // Abschnitt a bis b des Weges als 0 bis 1
  const weich = (x) => x * x * (3 - 2 * x), aus = (x) => 1 - (1 - x) ** 3;
  const mix = (a, b, x) => a + (b - a) * x;

  /* ---------- Texte zerlegen; Vorleseprogramme bekommen den ganzen Satz ---------- */
  const span = (cls, text) => { const s = document.createElement('span'); s.className = cls; if (text) s.textContent = text; return s; };
  const maske = (text) => { const m = span('maske'), i = document.createElement('i'); i.textContent = text; m.append(i); return m; };
  const h1 = $('.kopf h1'), namen = [];
  { let n = 0; const worte = h1.textContent.trim().split(' '); h1.setAttribute('aria-label', worte.join(' ')); h1.textContent = '';
    worte.forEach((w, k) => { const s = span('wz'); s.setAttribute('aria-hidden', 'true'); [...w].forEach((z) => { const m = maske(z); m.firstChild.style.setProperty('--n', n++); s.append(m); }); if (k) h1.append(' '); h1.append(s); namen.push(s); }); }
  const slogan = $('.slogan .gross'), worte = [];
  slogan.setAttribute('aria-label', 'From vibe to venture.');
  slogan.replaceChildren(...[['From', 'vibe'], ['to', 'venture.']].flatMap((z, k) => { const l = z.flatMap((w, i) => { const m = maske(w); m.setAttribute('aria-hidden', 'true'); worte.push(m.firstChild); return i ? [' ', m] : [m]; }); return k ? [document.createElement('br'), ...l] : l; }));
  const lese = $('.lese'), lw = [];
  { const lauf = (k) => [...k.childNodes].forEach((x) => { if (x.nodeType !== 3) { lauf(x); return; } x.replaceWith(...x.textContent.split(/(\s+)/).filter(Boolean).map((t) => { if (!t.trim()) return t; const s = span('w', t); lw.push(s); return s; })); }); lauf(lese); }
  const ol = $('.weg ol'), linie = span('linie'), li = $$('li', ol);
  linie.append(document.createElement('i')); ol.append(linie);

  /* ---------- Einmal einblenden ---------- */
  const zaehl = (b) => { const bis = +b.dataset.bis, ende = b.textContent, t0 = performance.now(); const lauf = (t) => { const x = klemm((t - t0) / 1300); b.textContent = x < 1 ? Math.round(bis * aus(x)) : ende; if (x < 1) requestAnimationFrame(lauf); }; requestAnimationFrame(lauf); };
  const io = new IntersectionObserver((l) => l.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); if (e.target.dataset.bis) zaehl(e.target); else e.target.classList.add('da'); }), { rootMargin: '0px 0px -12% 0px' });
  $$('.rein, [data-bis]').forEach((x) => io.observe(x));

  /* ---------- Szenen: Jede kennt Anfang und Ende auf der Seite ---------- */
  const kopf = $('.kopf'), rolle = $('.rolle'), oben = $('.oben'), zeichen = $('.zeichen'), schein = $('.zeichen i'), linieI = linie.firstChild;
  const strich = $('.strich'), unter = $('.slogan .strich+p'), sIn = $('.slogan .in'), film = $('.film'), handy = $('.handy'), glanz = $('.glanz'), bild = $$('.glas img'), szene = $$('.szene');
  const tf = (e, v) => { e.style.transform = v; }, op = (e, v) => { e.style.opacity = v; };
  let klein = false, breit = 0;
  const szenen = [
    { el: kopf, fest: true, mal: (p) => { // Name zieht auseinander, das Zeichen tritt hervor
      const x = weich(teil(p, 0.04, 0.55)), weg = klein ? 0.9 : 0.6;
      tf(namen[0], `translate3d(${-x * breit * weg}px,0,0)`); tf(namen[1], `translate3d(${x * breit * weg}px,0,0)`);
      op(h1, 1 - teil(p, 0.3, 0.55)); op(rolle, 1 - teil(p, 0.02, 0.22)); op(oben, 1 - teil(p, 0.1, 0.35)); oben.style.visibility = p > 0.36 ? 'hidden' : '';
      const z = teil(p, 0.34, 0.7); op(zeichen, z); tf(zeichen, `scale(${mix(1.5, 1, aus(z))})`); tf(schein, `translate3d(${mix(-100, 100, weich(teil(p, 0.5, 0.98)))}%,0,0)`); } },
    { el: lese, von: 0.88, bis: 0.42, mal: (p) => { const n = Math.round(p * lw.length); lw.forEach((w, i) => w.classList.toggle('da', i < n)); } },
    { el: ol, von: 0.72, bis: 0.55, mal: (p, s) => { tf(linieI, `scale3d(1,${p},1)`); li.forEach((x, i) => x.classList.toggle('da', p * s.hoch > s.orte[i] + 20)); } },
    { el: $('.slogan'), fest: true, vor: 0.55, mal: (p) => { // Wort für Wort
      worte.forEach((w, i) => tf(w, `translate3d(0,${mix(120, 0, aus(teil(p, 0.03 + i * 0.15, 0.23 + i * 0.15)))}%,0)`));
      tf(strich, `scale3d(${weich(teil(p, 0.62, 0.8))},1,1)`); const u = teil(p, 0.74, 0.86); op(unter, u); tf(unter, `translate3d(0,${(1 - u) * 20}px,0)`); tf(sIn, `translate3d(0,${mix(3, -3, p)}vh,0)`); } },
    { el: film, fest: true, vor: 0.7, mal: (p) => { // Handy dreht sich herein, die Bildschirme wechseln
      const a = aus(teil(p, 0, 0.26)), w1 = weich(teil(p, 0.4, 0.52)), w2 = weich(teil(p, 0.68, 0.8));
      const ry = mix(-46, -20, a) + w1 * 38 - w2 * 32 + teil(p, 0.26, 1) * 5, rx = mix(42, 4, a) - w2 * 4, k = Math.sin(w1 * Math.PI) + Math.sin(w2 * Math.PI);
      tf(handy, `translate3d(0,${mix(46, 0, a)}vh,${-k * 70}px) rotateX(${rx}deg) rotateY(${klein ? ry * 0.75 : ry}deg) rotateZ(${mix(6, 0, a)}deg)`);
      tf(glanz, `translate3d(${ry * 1.3}%,0,0)`);
      tf(bild[0], `translate3d(0,${-w1 * 24}%,0)`); tf(bild[1], `translate3d(0,${(1 - w1) * 101 - w2 * 24}%,0)`); tf(bild[2], `translate3d(0,${(1 - w2) * 101}%,0)`);
      const o = [teil(p, 0.08, 0.17) * (1 - teil(p, 0.38, 0.44)), teil(p, 0.46, 0.53) * (1 - teil(p, 0.66, 0.72)), teil(p, 0.74, 0.81)];
      szene.forEach((s, i) => { op(s, o[i]); tf(s, `translate3d(0,${(1 - o[i]) * 18}px,0)`); }); } },
  ];

  /* ---------- Messen, dann bei jedem Bild nur rechnen ---------- */
  let vh = innerHeight, laeuft = false, zuletzt = 0;
  const messen = () => {
    breit = document.documentElement.clientWidth; klein = breit <= 860; vh = $('.kopf .halt').offsetHeight;
    const y = scrollY;
    szenen.forEach((s) => { const r = s.el.getBoundingClientRect(), t = r.top + y; s.hoch = r.height;
      if (s.fest) { s.a = t - (s.vor || 0) * vh; s.b = t + r.height - vh; } else { s.a = t - s.von * vh; s.b = t + r.height - s.bis * vh; } });
    szenen[2].orte = li.map((x) => x.offsetTop);
  };
  const schritt = (t) => {
    const dt = Math.min(0.05, (t - zuletzt) / 1000 || 0.016); zuletzt = t; let offen = false; const y = scrollY, k = 1 - Math.exp(-dt * 11);
    for (const s of szenen) {
      const ziel = klemm((y - s.a) / (s.b - s.a)); if (s.p === ziel) continue;
      const neu = s.p === undefined || Math.abs(ziel - s.p) < 0.0004 ? ziel : s.p + (ziel - s.p) * k;
      s.p = neu; s.mal(neu, s); if (neu !== ziel) offen = true;
    }
    if (offen) requestAnimationFrame(schritt); else laeuft = false;
  };
  const los = () => { if (laeuft) return; laeuft = true; zuletzt = performance.now(); requestAnimationFrame(schritt); };
  const neu = () => { messen(); szenen.forEach((s) => { s.p = undefined; }); los(); };
  addEventListener('scroll', los, { passive: true });
  // Auf dem Handy ändert die Browserleiste nur die Höhe, das soll nichts neu auslösen
  let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth === w0 && matchMedia('(pointer:coarse)').matches) return; w0 = innerWidth; neu(); });
  neu(); addEventListener('load', neu); document.fonts?.ready.then(neu);
  bild.forEach((b) => b.decode?.().catch(() => {})); // Bilder vorab bereitlegen, damit beim Scrollen nichts stockt
})();
