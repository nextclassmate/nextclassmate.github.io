/* Ruhige Hintergründe für den Fokus-Timer. Alles wird auf dem Gerät gezeichnet, ohne Bilder und ohne Netz. Lädt vor fokus.js. */
'use strict';

const FO_ARTEN = [['schlicht', 'Schlicht'], ['nacht', 'Nacht'], ['meer', 'Meer'], ['wald', 'Wald'], ['regen', 'Regen']];
// Immer dieselben Zufallszahlen, damit das Bild beim Neuzeichnen gleich bleibt
const foZufall = (n) => { let s = n; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const foVerlauf = (c, h, farben) => { const g = c.createLinearGradient(0, 0, 0, h); farben.forEach(([p, f]) => g.addColorStop(p, f)); return g; };
function foHuegel(c, w, h, y, a, phase, farbe) { c.fillStyle = farbe; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, y + Math.sin(x / w * 5 + phase) * a + Math.sin(x / w * 11 + phase * 2) * a * 0.35); c.lineTo(w, h); c.fill(); }
const FO_MALEN = {
  nacht(c, w, h, t) {
    c.fillStyle = foVerlauf(c, h, [[0, '#0b1130'], [0.6, '#1f2a55'], [1, '#3a4270']]); c.fillRect(0, 0, w, h);
    const r = foZufall(7); for (let i = 0; i < 110; i++) { const x = r() * w, y = r() * h * 0.78, g = 0.5 + r() * 1.1, p = r() * 6; c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 0.5 + p) + r() * 0.2; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, g, 0, 7); c.fill(); }
    c.globalAlpha = 1; const mx = w * 0.8, my = h * 0.13, mr = Math.min(w, h) * 0.055, g = c.createRadialGradient(mx, my, mr, mx, my, mr * 6); g.addColorStop(0, 'rgba(255,240,205,.28)'); g.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#f6ecd2'; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill();
    foHuegel(c, w, h, h * 0.86, h * 0.025, 0.6, '#1a2245'); foHuegel(c, w, h, h * 0.92, h * 0.02, 3, '#10162f');
  },
  meer(c, w, h, t) {
    const y0 = h * 0.74; c.fillStyle = foVerlauf(c, y0, [[0, '#1a2348'], [0.55, '#4b4470'], [0.85, '#9c5f70'], [1, '#d38a6c']]); c.fillRect(0, 0, w, y0 + 2);
    const sx = w * 0.5, sr = Math.min(w, h) * 0.09, g = c.createRadialGradient(sx, y0, sr * 0.5, sx, y0, sr * 5); g.addColorStop(0, 'rgba(255,205,150,.55)'); g.addColorStop(1, 'rgba(255,205,150,0)'); c.fillStyle = g; c.fillRect(0, 0, w, y0); c.fillStyle = '#ffd6a0'; c.beginPath(); c.arc(sx, y0, sr, Math.PI, 0); c.fill();
    c.fillStyle = foVerlauf(c, h, [[0.74, '#6d5470'], [0.8, '#34406c'], [1, '#141d3d']]); c.fillRect(0, y0, w, h - y0);
    const r = foZufall(3); for (let i = 0; i < 26; i++) { const p = i / 26, y = y0 + 4 + p * p * (h - y0), b = (sr * 0.9 + p * w * 0.16) * (0.5 + 0.5 * Math.abs(Math.sin(t * 0.35 + r() * 6))); c.globalAlpha = 0.5 * (1 - p); c.fillStyle = '#ffd6a0'; c.fillRect(sx - b + Math.sin(t * 0.4 + i) * 7, y, b * 2, 1.2 + p * 2.4); }
    c.globalAlpha = 1; for (let i = 0; i < 3; i++) { c.globalAlpha = 0.4; foHuegel(c, w, h, h * (0.84 + i * 0.055), h * 0.008, t * (0.22 + i * 0.07) + i * 2, ['#2c3866', '#212c55', '#172044'][i]); } c.globalAlpha = 1;
  },
  wald(c, w, h, t) {
    c.fillStyle = foVerlauf(c, h, [[0, '#2a4246'], [0.55, '#4c6b68'], [1, '#6d8a80']]); c.fillRect(0, 0, w, h);
    const e = Math.min(w, h * 0.9) / 7; [['#45625f', 0.6, 0.75, 5], ['#304c48', 0.74, 1.05, 11], ['#1b322f', 0.9, 1.5, 23]].forEach(([f, y, s, z], i) => {
      const r = foZufall(z); c.fillStyle = f; for (let x = -e; x < w + e; x += e * s * (0.38 + r() * 0.3)) { const hh = e * s * (1.5 + r() * 1.3), b = hh * 0.26, u = h * y + r() * e * 0.4; c.beginPath(); c.moveTo(x, u - hh); for (let k = 1; k <= 5; k++) { c.lineTo(x + b * k / 5, u - hh + hh * k / 5); c.lineTo(x + b * k / 5 * 0.55, u - hh + hh * k / 5); } for (let k = 5; k >= 1; k--) { c.lineTo(x - b * k / 5 * 0.55, u - hh + hh * k / 5); c.lineTo(x - b * k / 5, u - hh + hh * k / 5); } c.fill(); }
      c.fillRect(0, h * y, w, h); // Boden
      const ny = h * (y - 0.03), v = Math.sin(t * 0.06 + i * 2) * w * 0.18; for (let k = 0; k < 3; k++) { const x = w * (0.15 + k * 0.38) + v, R = w * 0.42, g = c.createRadialGradient(x, ny, 0, x, ny, R); g.addColorStop(0, 'rgba(205,224,216,.2)'); g.addColorStop(1, 'rgba(205,224,216,0)'); c.save(); c.translate(0, ny); c.scale(1, 0.3); c.translate(0, -ny); c.fillStyle = g; c.fillRect(0, ny - R, w, R * 2); c.restore(); }
    });
  },
  regen(c, w, h, t) {
    c.fillStyle = foVerlauf(c, h, [[0, '#151b2c'], [0.6, '#232c44'], [1, '#2f3246']]); c.fillRect(0, 0, w, h);
    const r = foZufall(19), m = Math.min(w, h); for (let i = 0; i < 16; i++) { const x = r() * w, y = h * (0.5 + r() * 0.5), R = m * (0.03 + r() * 0.07), f = ['255,190,110', '240,140,100', '150,180,240', '255,225,170'][i % 4], g = c.createRadialGradient(x, y, R * 0.2, x, y, R); g.addColorStop(0, `rgba(${f},${0.2 + 0.05 * Math.sin(t * 0.4 + i)})`); g.addColorStop(0.85, `rgba(${f},.12)`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
    c.strokeStyle = 'rgba(200,215,245,.2)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 60; i++) { const v = 0.32 + r() * 0.3, x = r() * w, y = ((r() + t * v) % 1.1) * h - 20, l = 9 + r() * 14; c.moveTo(x, y); c.lineTo(x - 1, y + l); } c.stroke();
    for (let i = 0; i < 46; i++) { const x = r() * w, lauf = i % 6 === 0, y = lauf ? ((r() + t * 0.018) % 1) * h : r() * h, R = 1 + r() * 2.2; c.fillStyle = 'rgba(215,226,250,.3)'; c.beginPath(); c.ellipse(x, y, R, R * 1.25, 0, 0, 7); c.fill(); if (lauf) { c.fillStyle = 'rgba(215,226,250,.07)'; c.fillRect(x - R * 0.6, y - 70, R * 1.2, 70); } }
  },
};
function foBild(cv, art, t = 12) { const q = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (cv.width !== Math.round(w * q)) cv.width = Math.round(w * q); if (cv.height !== Math.round(h * q)) cv.height = Math.round(h * q); const c = cv.getContext('2d'); c.setTransform(q, 0, 0, q, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, w, h); FO_MALEN[art]?.(c, w, h, t); }
// Läuft langsam und nur mit 20 Bildern pro Sekunde, das schont den Akku
let foUhr = 0, foZeit = 12;
function foStart(cv, art, an) {
  cancelAnimationFrame(foUhr); cv.hidden = !FO_MALEN[art]; if (cv.hidden) return; foBild(cv, art, foZeit);
  if (!an || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let alt = performance.now(); const lauf = (n) => { foUhr = requestAnimationFrame(lauf); if (n - alt < 50) return; foZeit += Math.min(0.2, (n - alt) / 1000); alt = n; foBild(cv, art, foZeit); }; foUhr = requestAnimationFrame(lauf);
}
const foStopp = () => cancelAnimationFrame(foUhr);
