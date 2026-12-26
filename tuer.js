/* NextClassmate – Türen: Beim ersten Öffnen am Tag fliegt man durch den Wochentag und die Stunde bis zur großen Kachel auf „Heute“.
   Danach öffnet sich nur noch eine Tür. Antippen überspringt, wer im Gerät weniger Bewegung eingestellt hat, sieht nichts davon.
   Alles sind einfache Flächen in CSS-3D. tuSchritt(t) stellt den Zustand nach t Sekunden her, Aussehen in tuer.css. */
'use strict';

const TU_TAG = 'schulplaner.tuer'; // der Tag, an dem zuletzt der ganze Flug lief, bleibt auf dem Gerät
const tuTeil = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), tuSanft = (x) => x * x * x * (x * (6 * x - 15) + 10), tuAus = (x) => 1 - (1 - x) ** 4, tuMix = (a, b, x) => a + (b - a) * x;
let tuSchritt = null, tuLaeuft = false;

// Ein Flügel zeigt seine Hälfte der Schrift, die über beide läuft
function tuBlatt(seite, [gross, klein]) {
  return el('div', { class: `tu-blatt ${seite}` }, el('div', { class: 'tu-schrift' }, el('b', { style: `--z:${Math.max(6, gross.length)}` }, gross), klein && el('span', {}, klein)), el('i'));
}
// Wohin der Flug führt: das große Bild auf „Heute“, mit Premium auch die Landschaft
function tuZiel() {
  const land = $('#today-hero .ls-land'), bild = land || $('#today-hero .hk-breit .to-bild'); if (!bild) return null;
  const r = bild.getBoundingClientRect(), wand = el('div', { class: `tu-wand ${land ? `ls-${lsArt()} land` : bild.className.replace(/to-bild|bi /g, '')}` });
  if (r.bottom < 40 || r.top > innerHeight) return null;
  // Dieselbe Zeichnung an derselben Stelle, nur ohne Rahmen und Grund
  if (!land) { const kopie = bild.cloneNode(true); kopie.classList.add('tu-bild'); Object.assign(kopie.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` }); wand.append(kopie); }
  return { r, wand, land: !!land, radius: parseFloat(getComputedStyle(bild).borderRadius) || 0 };
}
function tuStart(ganz) {
  const ziel = !tuLaeuft && tuZiel(); if (!ziel) return;
  tuLaeuft = true;
  const jetzt = new Date(), B = innerWidth, H = innerHeight, tief = Math.round(H * 1.19), P = H * 1.635, text = $$('#today-hero .hk-breit > :is(b, small)').map((x) => x.textContent);
  const schilder = [[jetzt.toLocaleDateString('de-DE', { weekday: 'long' }), jetzt.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })]];
  if (ganz) schilder.push(text.length ? text : [hallo(jetzt.getHours() * 60 + jetzt.getMinutes()), '']);
  const n = schilder.length, box = el('div', { class: 'tuer', 'aria-hidden': 'true', style: `--h:${H}px;--b:${B}px;--t:${tief}px` }, ziel.wand);
  // Was hinten liegt, steht zuerst im Dokument. Der Browser muss dann nichts in der Tiefe sortieren
  const teile = schilder.map((s) => ({ gang: ['l', 'r', 'o', 'u'].map((x) => el('i', { class: `tu-gang ${x}` })), fluegel: [tuBlatt('l', s), tuBlatt('r', s)], licht: el('i', { class: 'tu-licht' }) }));
  [...teile].reverse().forEach(({ gang, fluegel, licht }) => box.append(...gang, ...fluegel, licht));
  const lage = (kipp, x, y, z, rest = '') => `translate(${B / 2}px, ${H / 2}px) perspective(${P}px) rotate(${kipp}rad) translate3d(${x - B / 2}px, ${y - H / 2}px, ${z}px) ${rest}`;
  const zeichnung = $('.tu-bild', ziel.wand), r = ziel.r, gross = Math.min(1.7, B * 0.92 / r.width, H * 0.7 / r.height), mx = B / 2 - r.left - r.width / 2, my = H / 2 - r.top - r.height / 2;
  const flug = n * 0.95 + 0.35, da = flug + 0.55; // so lang fliegt man, dann schrumpft die letzte Wand auf die Kachel
  tuSchritt = (t) => {
    const kipp = Math.sin(tuTeil(t, 0.55, flug) * Math.PI * 2) * 0.03, vor = teile.reduce((x, _, i) => x + tuSanft(tuTeil(t, 0.42 + i * 0.95, 1.4 + i * 0.95)), 0);
    teile.forEach(({ gang, fluegel, licht }, i) => {
      const ab = 0.3 + i * 0.95, auf = tuSanft(tuTeil(t, ab, ab + 0.85)), z = (vor - i) * tief, vorbei = t >= flug || z > P * 0.96;
      gang.forEach((g, k) => { g.hidden = !auf || t >= flug; g.style.transform = lage(kipp, k === 1 ? B : 0, k === 3 ? H : 0, z, `${k < 2 ? 'rotateY(90deg)' : 'rotateX(-90deg)'} scale(6.03)`); });
      fluegel.forEach((f, k) => { f.hidden = vorbei || (i > 0 && t < ab - 0.95); f.style.transform = lage(kipp, k * B / 2 + (k ? 1 : -1) * auf * B * 0.74, 0, z); f.style.setProperty('--kante', auf ? 1 : 0); });
      licht.hidden = vorbei || t < ab - 0.2; licht.style.opacity = tuTeil(t, ab - 0.2, ab + 0.1) * (1 - auf) ** 1.6; licht.style.transform = lage(kipp, B / 2 - 60 * (0.5 + auf * 9), 0, z, `scaleX(${0.5 + auf * 9})`);
    });
    const e = tuSanft(tuTeil(t, flug, da)), k = P / (P + (n - vor) * tief);
    ziel.wand.style.transform = t < flug ? `rotate(${kipp}rad) scale(${k})` : '';
    // Die Wand wird zur Kachel
    ziel.wand.style.clipPath = e ? `inset(${r.top * e}px ${(B - r.right) * e}px ${(H - r.bottom) * e}px ${r.left * e}px round ${ziel.radius * e}px)` : '';
    if (zeichnung) zeichnung.style.transform = `translate(${mx * (1 - e)}px, ${my * (1 - e)}px) scale(${tuMix(gross, 1, e)})`;
    if (ziel.land) ziel.wand.style.opacity = 1 - tuTeil(t, da - 0.2, da + 0.25);
    box.classList.toggle('da', t >= flug);
    return t < da + (ziel.land ? 0.25 : 0);
  };
  const root = document.documentElement; root.classList.add('tu-an'); document.body.append(box); tuSchritt(0);
  const ende = () => { box.remove(); tuLaeuft = false; tuSchritt = null; setTimeout(() => root.classList.remove('tu-an', 'tu-da'), 1200); };
  let start = 0, sprung = 0, letztes = 0, fertig = false;
  // Die Uhr läuft in Bildern weiter, damit ein Ruckler beim Laden nichts verschluckt
  const bild = (z) => {
    if (fertig) return; start += Math.min(0.05, letztes ? (z - letztes) / 1000 : 0); letztes = z;
    if (sprung && start < flug) start = flug;
    if (start >= flug - 0.1) root.classList.add('tu-da');
    if (tuSchritt(start)) requestAnimationFrame(bild); else { fertig = true; ende(); }
  };
  box.addEventListener('pointerdown', () => { sprung = 1; });
  // Liegt die App im Hintergrund, stehen die Bilder still. Beim Zurückkommen soll dann nichts mehr davor sein
  const weg = () => { if (document.hidden && !fertig) { fertig = true; ende(); } document.removeEventListener('visibilitychange', weg); }; document.addEventListener('visibilitychange', weg);
  if (!tuStart.probe) requestAnimationFrame(bild);
}
function tuVielleicht(neu) {
  const heute = todayIso(), ganz = localStorage.getItem(TU_TAG) !== heute;
  if (state.settings.keineTuer || currentView !== 'today' || document.hidden || !getAuth() || document.body.classList.contains('logged-out') || !$('#tutorial').hidden || document.querySelector('dialog[open]') || scrollY > 40 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Kurz nur, wenn die App wirklich neu geöffnet wurde, nicht nach jedem Neuladen
  if (!ganz && (!neu || sessionStorage.getItem(TU_TAG))) return;
  try { localStorage.setItem(TU_TAG, heute); sessionStorage.setItem(TU_TAG, '1'); } catch (e) { return; }
  tuStart(ganz);
}
if (startHash.length < 2 || startHash === '#today') tuVielleicht(true); else try { sessionStorage.setItem(TU_TAG, '1'); } catch (e) { /* ohne Speicher gibt es den Flug nicht */ }
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => tuVielleicht(false), 60); });

$('#tuer-toggle').addEventListener('change', (e) => { if (e.target.checked) delete state.settings.keineTuer; else state.settings.keineTuer = true; save(); });
{ const o = showView; showView = function (name, ...a) { const r = o.call(this, name, ...a); if (name === 'settings') $('#tuer-toggle').checked = !state.settings.keineTuer; return r; }; }
