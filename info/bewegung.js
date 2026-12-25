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
  const film = $('.film'), blatt = $$('.stapel .karte-app'), szene = $$('.szene'), N = szene.length, uhr = $('.stapel [data-uhr]');
  // Dieselben Karten bilden am Anfang die Wand
  const wandEl = $('.wand'), wand = blatt.map((b) => { const k = b.cloneNode(true); k.removeAttribute('role'); k.removeAttribute('aria-label'); $('.wand').append(k); return k; });
  const wZeile = $$('.stapel .k-zeile, .stapel .k-note, .stapel .k-plan i').map((e) => [e, +e.style.getPropertyValue('--n'), blatt.indexOf(e.closest('.karte-app'))]);
  const kurve = $('.stapel .kurve'), punkt = $$('.stapel .k-graph circle, .stapel .k-graph text'), gut = $('.stapel .gut'), spaet = $('.stapel .k-spaet'), lauf = $('.stapel .lauf'), strich = $$('.stapel .k-note i'); let uhrAlt = 0; kurve.style.strokeDasharray = 1;
  const reihe = $$('.reihe'), faecher = $('.faecher'), worte = $('.worte'), wIn = $('.worte .in');
  let klein = false, breit = 0, vh = 0, karteB = 0;
  const wechsel = (i) => 0.12 + i * 0.155; // hier kommt Bild i (ab 1)
  const szenen = [
    { el: kopf, fest: true, mal: (p) => { // Die Karten liegen flach wie auf einem Tisch, richten sich auf und fliegen am Ende vorbei
      const t = teil(p, 0.02, 0.26), a = weich(teil(p, 0, 0.5)), f = teil(p, 0.66, 1) ** 2;
      op(titel, 1 - t); tf(titel, `translate3d(0,${-t * 90}px,0)`); op(oben, 1 - t); const weg = t > 0.95 ? 'hidden' : ''; titel.style.visibility = weg; oben.style.visibility = weg; knopf.tabIndex = weg ? -1 : 0;
      op(wandEl, vh < 520 ? teil(p, 0.08, 0.24) : 1); // im Querformat ist unter dem Titel kein Platz
      const sp = klein ? 2 : 3, abst = karteB * 1.07, hoch = karteB * 1.24 + karteB * 0.07, ziel = Math.min((breit * (klein ? 1 : 0.94)) / (sp * abst), (vh * (klein ? 0.94 : 0.92)) / ((6 / sp) * hoch));
      const winkel = mix(66, 0, a), gr = mix(klein ? 0.62 : 0.8, ziel, a), cos = Math.cos((winkel * Math.PI) / 180), sin = Math.sin((winkel * Math.PI) / 180);
      wand.forEach((k, i) => { const s = i % sp, z = Math.floor(i / sp), dx = s - (sp - 1) / 2, dy = z - (6 / sp - 1) / 2, y0 = dy * hoch * gr;
        const x = dx * abst * gr * (1 + f * 1.6), y = mix(vh * 0.44, 0, a) + y0 * cos * (1 + f * 1.6), tz = y0 * sin + f * (260 + (i % 3) * 170);
        tf(k, `translate3d(${x}px,${y}px,${tz}px) rotateX(${winkel}deg) scale(${gr})`); }); } },
    { el: lese, von: 0.88, bis: 0.42, mal: (p) => { const n = Math.round(p * lw.length); lw.forEach((w, i) => w.classList.toggle('da', i < n)); } },
    { el: film, fest: true, vor: 0.7, mal: (p) => { // Ein Schultag: jede Karte legt sich auf den Stapel, darin läuft eine kleine Bewegung
      const w = blatt.map((_, i) => (i ? aus(teil(p, wechsel(i) - 0.01, wechsel(i) + 0.06)) : aus(teil(p, 0, 0.12)))), start = (i) => (i ? wechsel(i) + 0.02 : 0.07);
      blatt.forEach((b, i) => { let d = 0; for (let k = i + 1; k < N; k++) d += w[k]; b.style.visibility = w[i] > 0 && d < 2.99 ? '' : 'hidden'; tf(b, `translate3d(0,${(1 - w[i]) * 105 - d * 4.2}%,0) rotate(${(1 - w[i]) * (i % 2 ? 7 : -7)}deg) scale(${1 - d * 0.055})`); });
      wZeile.forEach(([e, n, k]) => { const q = aus(teil(p, start(k) + n * 0.005, start(k) + 0.03 + n * 0.005)); op(e, q); });
      const ein = (k, v = 0.07) => teil(p, start(k) + 0.012, start(k) + 0.012 + v);
      kurve.style.strokeDashoffset = 1 - weich(ein(2)); punkt.forEach((x) => op(x, teil(ein(2), 0.45, 0.6))); gut.classList.toggle('gut', ein(3) > 0.55); op(spaet, teil(ein(3), 0.7, 1));
      const m = Math.round(mix(1500, 1080, ein(4, 0.13))); if (m !== uhrAlt) { uhrAlt = m; uhr.textContent = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; lauf.style.strokeDashoffset = 1 - m / 1500; }
      strich.forEach((x, i) => tf(x, `scale3d(${aus(teil(ein(5), i * 0.1, 0.5 + i * 0.1))},1,1)`));
      szene.forEach((s, i) => { const da = i ? teil(p, wechsel(i) + 0.022, wechsel(i) + 0.055) : teil(p, 0.03, 0.09), fort = i < N - 1 ? teil(p, wechsel(i + 1) - 0.012, wechsel(i + 1) + 0.018) : 0, o = da * (1 - fort); op(s, o); s.style.visibility = o > 0 ? '' : 'hidden'; tf(s, `translate3d(0,${(1 - da) * 28 - fort * 28}px,0)`); }); } },
    { el: faecher, fest: true, vor: 0.5, mal: (p, s) => { reihe.forEach((r, i) => tf(r, `translate3d(${-s.weit[i] * (i ? 1 - p : p)}px,0,0)`)); } }, // zwei Reihen gegeneinander
    { el: worte, fest: true, vor: 0.5, mal: (p) => { gross.forEach((w, i) => tf(w, `translate3d(0,${mix(120, 0, aus(teil(p, 0.04 + i * 0.17, 0.26 + i * 0.17)))}%,0)`)); tf(wIn, `translate3d(0,${mix(3, -3, p) * vh / 100}px,0)`); } },
    { el: ol, von: 0.72, bis: 0.55, mal: (p, s) => { tf(linie.firstChild, `scale3d(1,${p},1)`); li.forEach((x, i) => x.classList.toggle('da', p * s.hoch > s.orte[i] + 20)); } },
  ];

  /* ---------- Messen, dann bei jedem Bild nur rechnen ---------- */
  const messen = () => {
    breit = document.documentElement.clientWidth; klein = breit <= 860; vh = $('.kopf .halt').offsetHeight; const y = scrollY;
    karteB = wand[0].offsetWidth;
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
  // Fächerbilder laden, bevor die Reihen ins Bild kommen
  const lader = new IntersectionObserver((l) => { if (l.some((e) => e.isIntersecting)) { lader.disconnect(); $$('.reihe img').forEach((b) => { b.loading = 'eager'; }); } }, { rootMargin: '250% 0px' });
  lader.observe(faecher);
})();
