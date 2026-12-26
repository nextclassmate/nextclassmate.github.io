/* Vorseite von NextClassmate: Bewegung beim Scrollen, gebaut wie auf der Seite über Leopold Beuer.
   Alle Maße werden einmal gemessen, beim Scrollen ändern sich nur transform und opacity. */
'use strict';
(() => {
  if (!document.documentElement.classList.contains('an')) return;
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
  const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), teil = (p, a, b) => klemm((p - a) / (b - a));
  const weich = (x) => x * x * (3 - 2 * x), aus = (x) => 1 - (1 - x) ** 3, mix = (a, b, x) => a + (b - a) * x;
  const tf = (e, v) => { e.style.transform = v; }, op = (e, v) => { e.style.opacity = v; };

  /* ---------- Texte zerlegen; Vorleseprogramme bekommen den ganzen Satz ---------- */
  const span = (cls, text) => { const s = document.createElement('span'); s.className = cls; if (text) s.textContent = text; return s; };
  // Zeilen (mit <br> getrennt) in Wörter teilen, jedes steckt in einer Maske
  const zerlegen = (el) => {
    const zeilen = el.innerHTML.split(/<br\s*\/?>/).map((z) => z.trim().split(/\s+/)), out = [];
    el.setAttribute('aria-label', zeilen.flat().join(' ')); if (el.tagName === 'P') el.setAttribute('role', 'text');
    el.replaceChildren(...zeilen.flatMap((z, k) => [...(k ? [document.createElement('br')] : []), ...z.flatMap((w, i) => { const m = span('maske'), x = document.createElement('i'); x.textContent = w; x.style.setProperty('--n', out.length); m.setAttribute('aria-hidden', 'true'); m.append(x); out.push(x); return i ? [' ', m] : [m]; })]));
    return out;
  };
  zerlegen($('.kopf h1'));
  const gross = zerlegen($('.worte .gross')), lese = $('.lese'), lw = [];
  lese.replaceChildren(...lese.textContent.split(/(\s+)/).filter(Boolean).map((t) => { if (!t.trim()) return t; const s = span('w', t); lw.push(s); return s; }));
  const ol = $('.weg ol'), linie = span('linie'), li = $$('li', ol); linie.append(document.createElement('i')); ol.append(linie);

  /* ---------- Einmal einblenden ---------- */
  const zaehl = (b) => { const bis = +b.dataset.bis, ende = b.textContent, t0 = performance.now(); const lauf = (t) => { const x = klemm((t - t0) / 1300); b.textContent = x < 1 ? Math.round(bis * aus(x)) : ende; if (x < 1) requestAnimationFrame(lauf); }; requestAnimationFrame(lauf); };
  const io = new IntersectionObserver((l) => l.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); if (e.target.dataset.bis) zaehl(e.target); else e.target.classList.add('da'); }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rein, [data-bis]').forEach((x) => io.observe(x));

  /* ---------- Szenen ---------- */
  const kopf = $('.kopf'), titel = $('.titel'), oben = $('.oben'), knopf = $('.titel .btn');
  const film = $('.film'), blatt = $$('.stapel .geraet'), szene = $$('.szene'), N = szene.length;
  // Dieselben Handys stehen am Anfang unter dem Titel, dazu kommt die Seite „Tools“
  const wandEl = $('.wand'), wand = [...blatt, blatt[0]].map((b, i) => { const k = b.cloneNode(true); k.removeAttribute('role'); k.removeAttribute('aria-label'); if (i === N) $('img', k).src = 'bild/tools.webp'; wandEl.append(k); return k; });
  // Platz in der Reihe (0 ist die Mitte) und auf dem Handy [Spalte, Zeile]; das Quiz passt dort nicht mehr hin
  const PLATZ = [0, -1, 2, -2, 3, -3, 1], RASTER = [[0, 0], [-1, 0], [-1, 1], null, [0, 1], [1, 1], [1, 0]];
  const reihe = $$('.reihe'), faecher = $('.faecher'), worte = $('.worte'), wIn = $('.worte .in');
  let klein = false, breit = 0, vh = 0, karteB = 0, titelB = 0;
  const wechsel = (i) => 0.12 + i * 0.155; // hier kommt Bild i (ab 1)
  const szenen = [
    { el: kopf, fest: true, mal: (p) => { // Die Handys schauen unter dem Titel hervor, steigen auf und stehen dann nebeneinander
      const t = teil(p, 0.04, 0.34), a = weich(teil(p, 0.04, 0.7)), H = karteB * 2.174;
      op(titel, 1 - t); tf(titel, `translate3d(0,${-t * 90}px,0)`); op(oben, 1 - t); const weg = t > 0.95 ? 'hidden' : ''; titel.style.visibility = weg; oben.style.visibility = weg; knopf.tabIndex = weg ? -1 : 0;
      const hoch = breit < vh * 1.2, sp = hoch ? 3 : 7, zl = hoch ? 2 : 1, ziel = Math.min((breit * 0.94) / (sp * karteB * 1.09), (vh * 0.9) / (zl * H * 1.05)), g0 = klein ? 0.74 : 0.86, gr = mix(g0, ziel, a);
      wand.forEach((k, i) => { const [s, z] = hoch ? RASTER[i] || [0, 9] : [PLATZ[i], 0]; k.style.visibility = z > 1 ? 'hidden' : ''; if (z > 1) return;
        const x0 = s * karteB * 1.1 * g0, y0 = titelB + (H * g0 - vh) / 2 + s * s * karteB * 0.07 + z * H * g0 * 1.1, x1 = s * karteB * 1.09 * ziel, y1 = (z - (zl - 1) / 2) * H * 1.05 * ziel;
        tf(k, `translate3d(${mix(x0, x1, a)}px,${mix(y0, y1, a)}px,0) rotate(${s * 3.5 * (1 - a)}deg) scale(${gr})`); }); } },
    { el: lese, von: 0.88, bis: 0.42, mal: (p) => { const n = Math.round(p * lw.length); lw.forEach((w, i) => w.classList.toggle('da', i < n)); } },
    { el: film, fest: true, vor: 0.7, mal: (p) => { // Ein Schultag: im Handy schiebt sich eine Seite nach der anderen herein
      const w = blatt.map((_, i) => (i ? weich(teil(p, wechsel(i) - 0.01, wechsel(i) + 0.05)) : 1));
      blatt.forEach((b, i) => { const n = i < N - 1 ? w[i + 1] : 0; b.style.visibility = w[i] > 0 && n < 1 ? '' : 'hidden'; tf(b, `translate3d(${(1 - w[i]) * 100 - n * 28}%,0,0)`); });
      szene.forEach((s, i) => { const da = i ? teil(p, wechsel(i) + 0.022, wechsel(i) + 0.055) : teil(p, 0.03, 0.09), fort = i < N - 1 ? teil(p, wechsel(i + 1) - 0.012, wechsel(i + 1) + 0.018) : 0, o = da * (1 - fort); op(s, o); s.style.visibility = o > 0 ? '' : 'hidden'; tf(s, `translate3d(0,${(1 - da) * 28 - fort * 28}px,0)`); }); } },
    { el: faecher, fest: true, vor: 0.5, mal: (p, s) => { reihe.forEach((r, i) => tf(r, `translate3d(${-s.weit[i] * (i ? 1 - p : p)}px,0,0)`)); } }, // zwei Reihen gegeneinander
    { el: worte, fest: true, vor: 0.5, mal: (p) => { gross.forEach((w, i) => tf(w, `translate3d(0,${mix(120, 0, aus(teil(p, 0.04 + i * 0.17, 0.26 + i * 0.17)))}%,0)`)); tf(wIn, `translate3d(0,${mix(3, -3, p) * vh / 100}px,0)`); } },
    { el: ol, von: 0.72, bis: 0.55, mal: (p, s) => { tf(linie.firstChild, `scale3d(1,${p},1)`); li.forEach((x, i) => x.classList.toggle('da', p * s.hoch > s.orte[i] + 20)); } },
  ];

  /* ---------- Messen, dann bei jedem Bild nur rechnen ---------- */
  const messen = () => {
    breit = document.documentElement.clientWidth; klein = breit <= 860; vh = $('.kopf .halt').offsetHeight; const y = scrollY;
    karteB = wand[0].offsetWidth; titelB = Math.min(titel.offsetTop + titel.offsetHeight + (klein ? 44 : 56), vh * 0.8);
    szenen.forEach((s) => { const r = s.el.getBoundingClientRect(), t = r.top + y; s.hoch = r.height;
      if (s.fest) { s.a = t - (s.vor || 0) * vh; s.b = t + r.height - vh; } else { s.a = t - s.von * vh; s.b = t + r.height - s.bis * vh; } });
    szenen[5].orte = li.map((x) => x.offsetTop); szenen[3].weit = reihe.map((r) => Math.max(0, r.offsetWidth - breit));
  };
  let laeuft = false, zuletzt = 0;
  const schritt = (t) => {
    const dt = Math.min(0.05, (t - zuletzt) / 1000 || 0.016), y = scrollY, k = 1 - Math.exp(-dt * 11); zuletzt = t; let offen = false;
    for (const s of szenen) {
      const ziel = klemm((y - s.a) / (s.b - s.a)); if (s.p === ziel) continue;
      s.p = s.p === undefined || Math.abs(ziel - s.p) < 0.0004 ? ziel : s.p + (ziel - s.p) * k; s.mal(s.p, s); if (s.p !== ziel) offen = true;
    }
    if (offen) requestAnimationFrame(schritt); else laeuft = false;
  };
  const los = () => { if (laeuft) return; laeuft = true; zuletzt = performance.now(); requestAnimationFrame(schritt); };
  const neu = () => { messen(); szenen.forEach((s) => { s.p = undefined; }); los(); };
  addEventListener('scroll', los, { passive: true });
  // Auf dem Handy ändert die Browserleiste nur die Höhe, das soll nichts neu auslösen
  let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth === w0 && matchMedia('(pointer:coarse)').matches) return; w0 = innerWidth; neu(); });
  neu(); addEventListener('load', neu); document.fonts?.ready.then(neu);
  // Quiz und Fragen ändern die Höhe der Seite
  let h0 = 0; new ResizeObserver(() => { const h = document.body.offsetHeight; if (Math.abs(h - h0) > 2) { h0 = h; messen(); los(); } }).observe(document.body);
  // Mit der Tastatur: Fächer außerhalb des Bildes hereinholen
  reihe.forEach((r, i) => r.addEventListener('focusin', (e) => { if (!e.target.matches(':focus-visible')) return; const s = szenen[3], q = klemm((e.target.parentElement.offsetLeft - breit / 3) / (s.weit[i] || 1)); scrollTo({ top: mix(s.a, s.b, i ? 1 - q : q), behavior: 'instant' }); }));
})();
