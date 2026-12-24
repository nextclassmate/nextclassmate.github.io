/* ---------- Meine Schrift: getippter Text in eigener Handschrift ----------
   Jedes Zeichen wird als Striche gespeichert (Punkte von 0 bis 1 im Feld).
   Im Feld: Grundlinie bei 0.72, Höhe kleiner Buchstaben bei 0.45, Oberlänge bei 0.18.
   Ablauf: Aufnahme (roh) -> verschönern (fontGlyph) -> setzen (layoutText) -> Stift (inkStroke). */
const GLYPH_GROUPS = [
  ['abc', 'Kleine Buchstaben', [...'abcdefghijklmnopqrstuvwxyzäöüß']],
  ['ABC', 'Große Buchstaben', [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ']],
  ['123', 'Zahlen', [...'0123456789']],
  ['.,!', 'Satzzeichen', [...'.,!?-:;()"\'+=/%']],
];
const GLYPH_CHARS = GLYPH_GROUPS.flatMap((g) => g[2]);
const BASE = 0.72, XH = 0.45, ASC = 0.18, DESC = 0.92;

/* Vorlage und Ersatz für Zeichen, die noch fehlen: x,y in Hundertsteln, * = Ecke, ; = neuer Strich */
const GLYPH_TEMPLATE = {
  'a': '62,50 54,45 43,48 38,59 42,70 51,71 59,63 63,49* 62,62 64,70 70,70',
  'b': '42,18 40,40 40,70* 41,58 48,48 58,48 63,58 59,69 49,73 40,68',
  'c': '62,51 55,45 44,49 39,60 44,71 54,73 63,68',
  'd': '61,51 52,46 42,50 38,61 43,72 53,71 60,61* 64,18* 61,50 62,66 68,72',
  'e': '40,60 52,59 61,53 56,45 46,47 39,58 43,70 53,73 64,67',
  'f': '62,23 54,18 48,27 46,45 45,73;36,46 48,45 59,44',
  'g': '61,50 52,45 42,49 38,59 43,69 52,68 60,58* 62,48* 62,72 59,87 49,92 39,86',
  'h': '41,18 40,45 39,72* 42,56 50,47 58,49 60,60 60,72',
  'i': '50,46 49,60 50,70 55,71;51,32.4 52.5,34 51,35.4 49.6,34 51,32.5',
  'j': '54,46 54,72 50,88 41,91 36,85;55,32.4 56.5,34 55,35.4 53.6,34 55,32.5',
  'k': '42,18 41,45 40,73;61,46 52,54 42,60* 52,65 62,73',
  'l': '48,18 47,45 48,66 53,72 58,70',
  'm': '32,47 33,60 32,72* 35,54 42,47 48,51 48,72* 51,54 58,47 65,51 65,65 68,72',
  'n': '39,47 40,60 39,72* 42,55 50,47 58,50 59,62 61,72',
  'o': '52,45 42,49 38,60 43,71 54,72 62,62 60,50 51,45',
  'p': '41,47 41,70 39,92* 40,56 48,46 59,48 63,58 57,69 47,71 41,66',
  'q': '61,50 52,45 42,49 38,60 44,70 53,68 60,57* 62,47* 61,70 61,86 66,91 70,84',
  'r': '42,47 43,60 42,72* 44,56 50,47 59,47',
  's': '60,49 52,45 44,49 46,56 56,61 58,68 50,73 40,69',
  't': '50,28 49,50 50,67 55,72 62,69;39,45 50,44 60,43',
  'u': '40,47 39,62 44,71 52,70 60,60* 61,47* 61,63 66,72',
  'v': '39,47 45,60 50,72* 56,60 62,46',
  'w': '33,47 37,60 41,72* 46,62 50,52* 54,62 59,72* 64,60 68,46',
  'x': '40,47 50,60 62,72;61,46 50,60 39,73',
  'y': '40,47 41,58 48,64 58,57* 62,46* 60,68 54,87 44,91 38,86',
  'z': '40,47 50,47 61,46* 50,59 39,72* 50,71 62,71',
  'ß': '40,73 41,45 43,25 51,18 59,24 57,35 50,43* 59,50 62,62 56,72 48,71',
  'A': '36,73 44,45 51,19* 58,45 66,73;41,55 51,54 62,53',
  'B': '40,20 40,45 39,72;39,21 53,19 60,29 53,41 41,44* 57,46 64,59 56,71 39,72',
  'C': '66,27 56,18 43,25 37,45 41,65 53,73 66,66',
  'D': '40,20 40,45 39,72;38,21 55,22 66,38 64,59 53,71 38,72',
  'E': '60,20 41,20* 40,45 39,72* 50,72 62,70;40,45 48,44 57,43',
  'F': '63,19 42,20* 41,45 40,73;41,45 49,44 58,43',
  'G': '65,27 55,18 43,25 37,45 42,66 54,73 65,64* 66,50* 54,51',
  'H': '38,19 38,45 37,73;64,18 64,45 65,73;38,46 51,45 64,44',
  'I': '51,19 51,45 50,73',
  'J': '59,19 59,45 57,66 47,74 37,67',
  'K': '40,19 40,45 39,73;63,19 52,34 41,47* 52,59 65,73',
  'L': '42,19 41,45 40,72* 51,72 63,70',
  'M': '32,73 34,45 36,20* 44,37 51,52* 59,36 67,19* 69,45 70,73',
  'N': '37,73 38,45 38,20* 51,47 64,72* 65,45 65,19',
  'O': '52,18 41,25 35,45 41,66 53,73 65,64 69,44 63,24 51,18',
  'P': '40,20 40,45 39,73;39,21 54,18 63,29 56,43 40,47',
  'Q': '52,18 41,25 35,45 41,66 53,72 65,64 69,44 63,24 51,18;56,60 63,68 70,76',
  'R': '40,20 40,45 39,73;39,21 54,18 62,29 54,42 41,46* 53,58 65,73',
  'S': '63,25 54,18 43,23 42,35 53,44 63,54 60,68 48,73 37,66',
  'T': '35,20 51,20 68,19;52,20 51,45 51,73',
  'U': '38,19 37,45 41,66 52,73 62,65 65,45 65,19',
  'V': '36,19 43,45 51,73* 59,45 66,18',
  'W': '30,19 35,45 40,72* 46,50 51,32* 56,50 62,72* 67,45 72,18',
  'X': '38,19 51,46 65,73;65,18 51,46 36,73',
  'Y': '37,19 44,33 52,44;67,18 57,36 50,52 45,73',
  'Z': '38,20 51,20 65,19* 51,46 37,72* 51,72 67,70',
  '0': '52,19 43,26 39,46 43,66 52,73 61,64 64,44 60,25 51,19',
  '1': '42,33 49,26 54,19* 54,45 53,73',
  '2': '41,31 46,20 57,20 60,33 52,51 39,72* 50,71 63,71',
  '3': '42,24 52,18 61,26 57,39 48,44* 60,48 63,61 54,73 41,68',
  '4': '55,19 46,38 38,56* 52,56 66,55;58,42 57,58 56,74',
  '5': '61,20 45,20* 43,42* 54,39 63,49 61,65 50,73 40,68',
  '6': '59,20 47,31 40,50 43,68 53,73 62,63 57,51 47,51 41,60',
  '7': '40,21 51,21 64,19* 55,44 48,73;45,46 53,45 61,44',
  '8': '60,27 51,18 43,27 49,41 59,51 61,65 51,73 41,64 45,51 56,40 60,28',
  '9': '61,31 53,19 43,25 42,38 51,45 60,37* 62,24* 60,50 55,73',
  '.': '50,69.4 51.5,71 50,72.4 48.6,71 50,69.5',
  ',': '51,69 51,75 47,81',
  '!': '58,19 54,40 52,58;50,69.4 51.5,71 50,72.4 48.6,71 50,69.5',
  '?': '42,29 49,18 60,23 59,36 51,46 50,58;50,69.4 51.5,71 50,72.4 48.6,71 50,69.5',
  '-': '42,56 50,55 59,55',
  ':': '50,49.4 51.5,51 50,52.4 48.6,51 50,49.5;50,69.4 51.5,71 50,72.4 48.6,71 50,69.5',
  ';': '50,49.4 51.5,51 50,52.4 48.6,51 50,49.5;51,69 51,75 47,81',
  '(': '56,17 48,32 46,50 49,68 56,80',
  ')': '46,17 54,32 56,50 53,68 46,80',
  '"': '46,19 45,30;55,19 54,30',
  '\'': '51,19 50,30',
  '+': '50,42 50,55 50,68;38,55 50,55 63,54',
  '=': '39,49 50,49 62,48;39,60 50,60 62,59',
  '/': '61,17 50,46 39,77',
  '%': '64,20 50,46 36,73;42,22 37,28 42,35 47,28 42,22;59,57 54,64 59,72 64,64 59,57',
  'ä': '62,50 54,45 43,48 38,59 42,70 51,71 59,63 63,49* 62,62 64,70 70,70;44,32.4 45.5,34 44,35.4 42.6,34 44,32.5;58,31.4 59.5,33 58,34.4 56.6,33 58,31.5',
  'ö': '52,45 42,49 38,60 43,71 54,72 62,62 60,50 51,45;44,32.4 45.5,34 44,35.4 42.6,34 44,32.5;58,31.4 59.5,33 58,34.4 56.6,33 58,31.5',
  'ü': '40,47 39,62 44,71 52,70 60,60* 61,47* 61,63 66,72;44,32.4 45.5,34 44,35.4 42.6,34 44,32.5;58,31.4 59.5,33 58,34.4 56.6,33 58,31.5',
  'Ä': '36,73 44,45 51,19* 58,45 66,73;41,55 51,54 62,53;44,7.4 45.5,9 44,10.4 42.6,9 44,7.5;58,6.4 59.5,8 58,9.4 56.6,8 58,6.5',
  'Ö': '52,18 41,25 35,45 41,66 53,73 65,64 69,44 63,24 51,18;44,7.4 45.5,9 44,10.4 42.6,9 44,7.5;58,6.4 59.5,8 58,9.4 56.6,8 58,6.5',
  'Ü': '38,19 37,45 41,66 52,73 62,65 65,45 65,19;44,7.4 45.5,9 44,10.4 42.6,9 44,7.5;58,6.4 59.5,8 58,9.4 56.6,8 58,6.5',
  '&': '66,73 52,55 43,37 45,22 55,20 58,31 48,45 38,58 42,71 54,71 65,55',
  '€': '65,27 55,19 45,27 41,46 45,65 55,73 65,66;34,41 45,41 58,40;34,52 45,52 56,51',
  '@': '58,46 50,42 43,50 45,60 53,60 58,46* 58,58 65,58 69,46 62,30 48,28 35,40 35,60 47,73 62,70',
  '#': '46,28 40,70;60,28 54,70;35,42 50,42 66,41;33,57 50,57 64,56',
  '*': '50,24 50,44;41,29 59,39;59,29 41,39',
  '<': '62,42 40,55* 62,68',
  '>': '40,42 62,55* 40,68',
  '[': '57,16 46,16* 46,79* 57,79',
  ']': '45,16 56,16* 56,79* 45,79',
  '{': '57,16 50,20 50,42 44,48* 50,54 50,76 57,80',
  '}': '44,16 51,20 51,42 57,48* 51,54 51,76 44,80',
  '_': '34,76 50,76 66,76',
  '|': '50,14 50,48 50,82',
  '~': '38,57 44,52 51,56 57,59 63,54',
  '•': '50,54 53,57 50,60 47,57 50,54 52,57 50,59 48,57',
  '·': '50,54.4 51.5,56 50,57.4 48.6,56 50,54.5',
  '°': '50,18 45,23 50,29 55,23 50,18',
  '×': '41,46 60,65;60,46 41,65',
  '÷': '38,55 50,55 63,54;50,42.4 51.5,44 50,45.4 48.6,44 50,42.5;50,64.4 51.5,66 50,67.4 48.6,66 50,64.5',
  '→': '32,56 50,55 70,55*;60,46 70,55* 61,65',
  '←': '70,56 50,55 32,55*;42,46 32,55* 41,65',
  '⇒': '32,51 62,50;32,61 62,60;57,43 70,55* 57,68',
  '↔': '32,55 70,55;42,46 32,55* 41,65;60,46 70,55* 61,65',
  '√': '34,54 39,52* 46,72* 54,20* 72,20',
  '≈': '38,51 44,47 51,50 57,52 63,48;38,63 44,59 51,62 57,64 63,60',
  '≠': '39,49 50,49 62,48;39,60 50,60 62,59;58,40 43,70',
  '≤': '62,38 40,50* 62,61;40,70 62,70',
  '≥': '40,38 62,50* 40,61;40,70 62,70',
  '«': '50,46 40,57* 50,68;61,46 51,57* 61,68',
  '»': '40,46 50,57* 40,68;51,46 61,57* 51,68',
  'π': '36,49 50,47 66,46;44,48 43,72;58,47 58,68 64,72',
  '§': '60,24 51,18 43,26 50,37 61,48 57,58 48,58 42,48 48,39;51,37 60,58 59,72 50,79 41,72',
  '✓': '38,56 46,68* 64,36',
};
// Zeichen, die von einem anderen abgeleitet werden (Anführungszeichen, Gedankenstrich ...)
const GLYPH_ALIAS = { '“': '"', '”': '"', '‟': '"', '’': "'", '‘': "'", '`': "'", '´': "'", '–': '-', '—': '-', '−': '-', '‐': '-', '‑': '-', '∙': '·', '⋅': '·', '●': '•', '▪': '•', '➔': '→', '✔': '✓', 'ẞ': 'ß' };
const SUPER = Object.fromEntries([...'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿ'].map((c, i) => [c, '0123456789+-=()n'[i]]));
const SUBS = Object.fromEntries([...'₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₙ'].map((c, i) => [c, '0123456789+-=()n'[i]]));

let capIndex = 0;
let capStrokes = [];
let fontMode = 'write';

function glyphs() { return state.font.glyphs; }

/* ---------- Kleine Geometrie-Helfer ---------- */
// kleiner Zufall, damit gleiche Buchstaben nicht identisch aussehen (immer gleich pro Text)
function seeded(n) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}
const mix = (a, b, t) => a + (b - a) * t;
const median = (a, fallback) => { if (!a.length) return fallback; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
function strokeLen(s) { let l = 0; for (let i = 1; i < s.length; i++) l += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return l; }
// Punkte in gleichmäßigem Abstand (Druckstärke wandert mit)
function resample(s, d) {
  if (s.length < 2) return s.map((p) => [...p]);
  const out = [[...s[0]]];
  let rest = d;
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1], b = s[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let at = rest;
    while (at <= l) { out.push(a.map((v, j) => mix(v, b[j] ?? v, at / l))); at += d; }
    rest = at - l;
  }
  const end = s[s.length - 1], last = out[out.length - 1];
  if (Math.hypot(end[0] - last[0], end[1] - last[1]) < d * 0.4 && out.length > 1) out.pop();
  out.push([...end]);
  return out;
}
// Zittern glätten, Ecken (z. B. beim „M“) bleiben spitz
function smoothStroke(s, sigma, d = 0.012) {
  const p = resample(s, d);
  if (p.length < 5 || sigma <= 0) return p;
  const R = 4, turn = p.map((_, i) => {
    if (i < 2 || i > p.length - 3) return 0;
    const a = p[Math.max(0, i - R)], b = p[i], c = p[Math.min(p.length - 1, i + R)];
    const w = Math.abs(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]));
    return w > Math.PI ? 2 * Math.PI - w : w;
  });
  const cuts = [0];
  for (let i = 2; i < p.length - 2; i++) {
    if (turn[i] < 1.25 || i - cuts[cuts.length - 1] < R) continue;
    if (turn.slice(Math.max(0, i - R), i + R + 1).every((v) => v <= turn[i])) cuts.push(i);
  }
  cuts.push(p.length - 1);
  const n = Math.ceil(sigma * 3), kern = Array.from({ length: n + 1 }, (_, i) => Math.exp(-(i * i) / (2 * sigma * sigma)));
  const out = p.map((q) => [...q]);
  for (let c = 1; c < cuts.length; c++) {
    const lo = cuts[c - 1], hi = cuts[c];
    for (let i = lo + 1; i < hi; i++) {
      const m = Math.min(n, i - lo, hi - i); // am Rand symmetrisch kürzer, so bleiben Anfang und Ende stehen
      let sum = 0; const acc = p[i].map(() => 0);
      for (let k = -m; k <= m; k++) { const w = kern[Math.abs(k)]; sum += w; p[i + k].forEach((v, j) => { acc[j] += v * w; }); }
      out[i] = acc.map((v) => v / sum);
    }
  }
  return out;
}
function boxOf(strokes) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const s of strokes) for (const [x, y] of s) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < x0 ? { min: 0.4, max: 0.6, top: 0.5, bottom: 0.6, w: 0.2, h: 0.1 } : { min: x0, max: x1, top: y0, bottom: y1, w: x1 - x0, h: y1 - y0 };
}
// Punkte auf i, ä, ö … zählen nicht zum Körper des Buchstabens
function bodyOf(strokes) {
  if (strokes.length < 2) return strokes;
  const b = strokes.filter((s) => { const x = boxOf([s]); return x.h > 0.11 || x.w > 0.2; });
  return b.length ? b : strokes;
}
// Wie weit lehnt der Buchstabe nach rechts (dx pro dy)?
function slantOf(strokes) {
  let a = 0, w = 0;
  for (const s of strokes) for (let i = 1; i < s.length; i++) {
    const dx = s[i][0] - s[i - 1][0], dy = s[i][1] - s[i - 1][1];
    if (Math.abs(dy) > 1.2 * Math.abs(dx)) { a -= dx * Math.sign(dy); w += Math.abs(dy); }
  }
  return w > 0.12 ? a / w : null;
}

/* ---------- Vorlage (saubere Schulschrift) ---------- */
const tplCache = {};
function templateStrokes(ch) {
  if (tplCache[ch] !== undefined) return tplCache[ch];
  const src = GLYPH_TEMPLATE[ch];
  if (!src) return (tplCache[ch] = null);
  return (tplCache[ch] = src.split(';').map((part) => {
    const pts = part.split(' ').map((q) => ({ c: q.endsWith('*'), p: q.replace('*', '').split(',').map((v) => Number(v) / 100) }));
    const out = [pts[0].p]; let from = 0;
    for (let b = 1; b < pts.length; b++) {
      if (!pts[b].c && b < pts.length - 1) continue;
      const t = pts.slice(from, b + 1).map((q) => q.p), P = [t[0], ...t, t[t.length - 1]];
      for (let i = 1; i < P.length - 2; i++) {
        const [p0, p1, p2, p3] = P.slice(i - 1, i + 3), n = Math.max(2, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 0.016));
        for (let k = 1; k <= n; k++) {
          const u = k / n;
          out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u * u + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * u ** 3)));
        }
      }
      from = b;
    }
    return out;
  }));
}
// Drei leicht verschiedene Fassungen der Vorlage, damit auch der Ersatz geschrieben aussieht
function templateVariants(ch) {
  const t = templateStrokes(ch);
  if (!t) return [];
  const c0 = ch.codePointAt(0);
  return [0, 1, 2].map((v) => {
    const r = (i) => seeded(c0 * 17 + v * 101 + i) - 0.5, f = r(1) * 6, g = r(2) * 6;
    const sx = 1 + r(3) * 0.12, sh = 0.05 + r(4) * 0.05, sy = 1 + r(5) * 0.06;
    return t.map((s) => s.map(([x, y]) => [0.5 + (x - 0.5) * sx + (BASE - y) * sh + 0.007 * Math.sin(y * 11 + f), BASE + (y - BASE) * sy + 0.007 * Math.sin(x * 12 + g)]));
  });
}

/* ---------- Verschönern ----------
   Glättet zittrige Linien und gleicht Höhe, Grundlinie, Neigung und Breite an den Rest
   der eigenen Schrift an. Die Aufnahme selbst bleibt unverändert gespeichert. */
const BEAUTY = [
  { name: 'Original', text: 'Wie geschrieben', lvl: 0 },
  { name: 'Ordentlich', text: 'Glatt und gerade', lvl: 0.6 },
  { name: 'Schönschrift', text: 'Dein bester Tag', lvl: 1 },
];
let fontCache = { stats: null, norm: new WeakMap() };
function fontCacheReset() { fontCache = { stats: null, norm: new WeakMap() }; }
const isLetter = (ch) => /[\p{L}\d]/u.test(ch) && GLYPH_CHARS.includes(ch);
const DIAGONAL = new Set([...'kvwxyzAKMNVWXYZ1247']);

function fontStats() {
  if (fontCache.stats) return fontCache.stats;
  const x = [], asc = [], desc = [], slant = [], width = [];
  for (const ch of GLYPH_CHARS) {
    if (!isLetter(ch)) continue;
    const vs = variantsOf(glyphs()[ch]);
    if (!vs.length) continue;
    const t = boxOf(bodyOf(templateStrokes(ch)));
    for (const v of vs) {
      const b = boxOf(bodyOf(v));
      (t.top < 0.3 ? asc : x).push(b.top);
      if (t.bottom > 0.8) desc.push(b.bottom);
      if (!DIAGONAL.has(ch)) { const s = slantOf(v); if (s != null) slant.push(s); }
      if (t.w > 0.15) width.push((b.w / Math.max(b.h, 0.1)) / (t.w / t.h));
    }
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  fontCache.stats = {
    x: clamp(mix(median(x, XH), XH, 0.5), 0.38, 0.52), asc: clamp(mix(median(asc, ASC), ASC, 0.5), 0.12, 0.28), desc: clamp(mix(median(desc, DESC), DESC, 0.5), 0.86, 0.98),
    slant: clamp(median(slant, 0.06), -0.3, 0.45), width: clamp(median(width, 1), 0.7, 1.5),
  };
  return fontCache.stats;
}
function beautify(strokes, ch, lvl) {
  let out = strokes.map((s) => (strokeLen(s) < 0.07 ? s.map((p) => [...p]) : smoothStroke(s, 0.8 + lvl * 2.4)));
  const tpl = templateStrokes(ch);
  if (!lvl || !tpl) return out;
  const st = fontStats(), T = boxOf(bodyOf(tpl)), b = boxOf(bodyOf(out));
  if (!isLetter(ch)) { // Satzzeichen: nur auf die richtige Höhe schieben
    const dy = ((T.top + T.bottom) / 2 - (b.top + b.bottom) / 2) * lvl * 0.8;
    return out.map((s) => s.map(([x, y, ...p]) => [x, y + dy, ...p]));
  }
  let top = mix(st.asc, st.x, (T.top - ASC) / (XH - ASC));
  let bottom = T.bottom > 0.8 ? mix(BASE, st.desc, (T.bottom - BASE) / (DESC - BASE)) : BASE;
  if (T.bottom < 0.78 && b.bottom > 0.83 && b.h > 1.25 * T.h) bottom = b.bottom; // eigene Schleife nach unten, z. B. beim „f“
  top = mix(b.top, top, lvl); bottom = mix(b.bottom, bottom, lvl);
  const sy = Math.max(0.55, Math.min(1.8, (bottom - top) / Math.max(b.h, 0.05)));
  let sx = sy ** 0.7;
  if (T.w > 0.15) { const want = (T.w / T.h) * st.width * (bottom - top); sx *= (want / Math.max(b.w * sx, 0.05)) ** (0.45 * lvl); }
  const cx = (b.min + b.max) / 2;
  const own = DIAGONAL.has(ch) ? null : slantOf(out);
  const sh = own == null ? 0 : Math.max(-0.35, Math.min(0.35, st.slant - own)) * 0.75 * lvl;
  return out.map((s) => s.map(([x, y, ...p]) => {
    const Y = bottom + (y - b.bottom) * sy;
    return [cx + (x - cx) * sx + (BASE - Y) * sh, Y, ...p];
  }));
}

/* ---------- Zeichen nachschlagen ---------- */
// Umriss links/rechts in waagerechten Streifen: damit rücken Buchstaben so eng zusammen wie von Hand
const BANDS = 30, BAND_H = 1.2 / BANDS;
function profileOf(strokes, b) {
  const L = new Array(BANDS).fill(Infinity), R = new Array(BANDS).fill(-Infinity);
  for (const s of strokes) for (const [x, y] of s) {
    const i = Math.floor((y + 0.05) / BAND_H);
    for (let j = Math.max(0, i - 1); j <= Math.min(BANDS - 1, i + 1); j++) { if (x - b.min < L[j]) L[j] = x - b.min; if (x - b.max > R[j]) R[j] = x - b.max; }
  }
  return { L, R };
}
function prepared(strokes, ch, lvl) {
  let byLvl = fontCache.norm.get(strokes);
  if (!byLvl) fontCache.norm.set(strokes, byLvl = {});
  const key = ch + lvl;
  if (!byLvl[key]) { const s = beautify(strokes, ch, lvl), b = boxOf(s); byLvl[key] = { strokes: s, b, prof: profileOf(s, b) }; }
  return byLvl[key];
}
const derivedCache = new Map();
// Alle Fassungen eines Zeichens: eigene, abgeleitete oder die Vorlage. null = gibt es nicht als Striche
function fontGlyph(ch, lvl) {
  const own = variantsOf(glyphs()[ch]);
  if (own.length) return own.map((v) => prepared(v, ch, lvl));
  const key = `${ch}|${lvl}`;
  const hit = derivedCache.get(key);
  if (hit && hit.cache === fontCache) return hit.v;
  const make = (list) => list.map((s) => { const b = boxOf(s); return { strokes: s, b, prof: profileOf(s, b) }; });
  const move = (from, fn) => { const g = fontGlyph(from, lvl); return g && make(g.map((v) => fn(v))); };
  const shift = (k, dx, dy) => (v) => v.strokes.map((s) => s.map(([x, y, ...p]) => [x * k + dx, y * k + dy, ...p]));
  let v = null;
  if (GLYPH_TEMPLATE[ch]) v = make(templateVariants(ch).map((s) => beautify(s, ch, 1)));
  else if (GLYPH_ALIAS[ch]) v = ch === '–' || ch === '—' ? move('-', (g) => g.strokes.map((s) => s.map(([x, y, ...p]) => [0.5 + (x - 0.5) * 1.5, y, ...p]))) : fontGlyph(GLYPH_ALIAS[ch], lvl);
  else if (ch === '„') v = move('"', shift(1, 0, 0.48));
  else if (ch === '‚') v = move("'", shift(1, 0, 0.48));
  else if (SUPER[ch]) v = move(SUPER[ch], shift(0.55, 0.2, 0.08));
  else if (SUBS[ch]) v = move(SUBS[ch], shift(0.55, 0.2, 0.44));
  else {
    const [base, mark] = [...ch.normalize('NFD')];
    const M = { '\u0301': [[0, 0], [0.07, -0.09]], '\u0300': [[0, -0.09], [0.07, 0]], '\u0302': [[-0.03, 0], [0.035, -0.08], [0.1, 0]], '\u0303': [[-0.04, -0.02], [0.01, -0.06], [0.06, -0.02], [0.11, -0.06]], '\u0308': 1, '\u030c': [[-0.03, -0.08], [0.035, 0], [0.1, -0.08]], '\u0327': 2 }[mark];
    if (M && base !== ch) v = move(base, (g) => {
      const body = 'ij'.includes(base) ? bodyOf(g.strokes) : g.strokes, b = boxOf(body), mid = (b.min + b.max) / 2 - 0.01, y = b.top - 0.07;
      if (M === 2) return [...body, [[mid, b.bottom], [mid + 0.03, b.bottom + 0.06], [mid - 0.02, b.bottom + 0.11]]];
      if (M === 1) return [...body, [[mid - 0.05, y]], [[mid + 0.08, y - 0.01]]];
      return [...body, resample(M.map(([dx, dy]) => [mid + dx, y + dy]), 0.015)];
    });
  }
  derivedCache.set(key, { cache: fontCache, v });
  return v;
}

/* ---------- Text setzen ---------- */
// Eingefügte Texte aufräumen: Zeilenenden, unsichtbare Zeichen, Tabs, Ligaturen
function cleanText(t) {
  return t.replace(/\r\n?|\u2028|\u2029/g, '\n').replace(/[\u200b-\u200d\u2060\ufeff\u00ad\ufe0f]/g, '').replace(/[\u00a0\u2000-\u200a\u202f]/g, ' ').replace(/\t/g, '    ')
    .replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/ﬀ/g, 'ff').replace(/…/g, '...').normalize('NFC');
}
// Eine Zeile des Textes lesen: „# Überschrift“, „- Punkt“, „1. Punkt“, **unterstrichen**, ==markiert==
function parsePara(raw) {
  let text = raw.replace(/\s+$/, ''), kind = 'p', bullet = '';
  if (/^\s*([-*_])(\s*\1){2,}$/.test(text)) return { kind: 'hr', chars: [], bullet };
  let m = text.match(/^#{1,6}\s+(.*)$/);
  if (m) { kind = 'h'; text = m[1].replace(/\*\*/g, ''); }
  let pad = text.match(/^ */)[0].length;
  text = text.slice(pad);
  m = text.match(/^([-*•–]|\d{1,2}[.)])\s+(.*)$/);
  if (m && kind === 'p') { bullet = m[1] === '*' ? '•' : m[1]; text = m[2]; }
  const chars = [];
  let ul = false, mk = false;
  const cps = [...text];
  for (let i = 0; i < cps.length; i++) {
    const two = cps[i] + (cps[i + 1] || ''), rest = () => cps.slice(i + 2).join('');
    if (two === '**' && (ul ? cps[i - 1] !== ' ' : cps[i + 2] !== ' ' && rest().includes('**'))) { ul = !ul; i++; continue; }
    if (two === '==' && (mk ? cps[i - 1] !== ' ' : cps[i + 2] && cps[i + 2] !== ' ' && rest().includes('=='))) { mk = !mk; i++; continue; }
    chars.push({ ch: cps[i], ul, mk });
  }
  return { kind, chars, bullet, pad: Math.min(pad, 12) };
}
// Satzzeichen stehen enger am Buchstaben davor, so wie man es von Hand schreibt
const TIGHT_BEFORE = new Set([...'.,;:!?)%"\'“']);
const TIGHT_AFTER = new Set([...'("\'„']);
const FALLBACK_FONT = '"Segoe Print", "Bradley Hand", "Noteworthy", "Comic Sans MS", cursive';

function layoutText(text, size, maxWidth, ctxFallback, o = fontOpts()) {
  // size = Höhe eines Feldes in Pixeln
  const lvl = (BEAUTY[o.beauty] || BEAUTY[0]).lvl;
  const spacing = o.gap / 100;
  const v = o.vary * (1 - 0.45 * lvl);
  const lines = [], lastVariant = {}, useCount = {};
  let k = 0; // Zähler für den Zufall
  const pick = (ch, size) => {
    k++;
    const vs = fontGlyph(ch, lvl);
    if (!vs) {
      ctxFallback.font = `${size * 0.5}px ${FALLBACK_FONT}`;
      const w = ctxFallback.measureText(ch).width;
      return { ch, size, bw: w, w: w + size * spacing };
    }
    // Fassung wählen: nie zweimal hintereinander dieselbe, und alle kommen etwa gleich oft dran
    const cnt = (useCount[ch] = useCount[ch] || vs.map(() => 0));
    let vi = 0;
    if (vs.length > 1) {
      const cand = vs.map((_, i) => i).filter((i) => i !== lastVariant[ch]);
      const minC = Math.min(...cand.map((i) => cnt[i])), pool = cand.filter((i) => cnt[i] <= minC + 1);
      vi = pool[Math.floor(seeded(k * 3 + 1) * pool.length) % pool.length];
    }
    lastVariant[ch] = vi; cnt[vi]++;
    const g = vs[vi], ws = 1 + (seeded(k * 7 + 5) - 0.5) * 0.08 * v;
    return { ch, g, b: g.b, ws, size, bw: g.b.w * size * ws, w: g.b.w * size * ws + size * spacing * (1 + (seeded(k * 11 + 3) - 0.5) * 0.5 * v) };
  };
  // Abstand nach der Form: „To“ rückt enger zusammen als „il“
  const kern = (list) => {
    for (let i = 0; i < list.length; i++) {
      const a = list[i], n = list[i + 1], gap = a.size * spacing;
      if (n && a.g && n.g) {
        let d = Infinity;
        for (let j = 0; j < BANDS; j++) { const t = n.g.prof.L[j] - a.g.prof.R[j]; if (t < d) d = t; }
        a.w -= Math.min(d, TIGHT_BEFORE.has(n.ch) ? 0.05 : 0.13) * 0.75 * a.size;
        a.w = Math.max(a.w, a.bw * 0.35);
      }
      if (n && TIGHT_BEFORE.has(n.ch)) a.w -= gap * 0.15;
      if (TIGHT_AFTER.has(a.ch)) a.w -= gap * 0.3;
      a.w = Math.max(a.w, a.size * 0.04);
    }
    return list;
  };
  const width = (list) => list.reduce((s, c) => s + c.w, 0);
  for (const raw of cleanText(text).split('\n')) {
    const p = parsePara(raw), sz = p.kind === 'h' ? size * 1.14 : size;
    const space = sz * (0.2 + spacing * 0.6) * o.word;
    let line = Object.assign([], { kind: p.kind }), indent = (p.pad || 0) * space * 0.6, lineW = indent;
    const push = () => { lines.push(line); line = Object.assign([], { kind: p.kind }); lineW = indent; };
    if (p.bullet) {
      const b = kern([...p.bullet].map((c) => pick(c, sz)));
      line.push({ chars: b, x: indent });
      indent += Math.max(width(b) + space * 0.9, sz * 0.42); lineW = indent;
    }
    // in Wörter teilen
    const words = []; let cur = [];
    for (const c of p.chars) { if (c.ch === ' ') { if (cur.length) words.push(cur); cur = []; } else cur.push(c); }
    if (cur.length) words.push(cur);
    let fresh = true, prev = null;
    for (const w of words) {
      let chars = kern(w.map((c) => Object.assign(pick(c.ch, sz), { ul: c.ul || p.kind === 'h', mk: c.mk })));
      const sp = space * (1 + (seeded(k * 13 + 7) - 0.5) * 0.3 * v); // Wortabstand schwankt leicht
      if (!fresh && lineW + sp + width(chars) > maxWidth) { push(); fresh = true; prev = null; }
      if (!fresh) lineW += sp;
      // Wörter, die allein zu lang sind (Links), werden umgebrochen
      while (lineW + width(chars) > maxWidth && chars.length > 1) {
        let n = 0, sum = lineW;
        while (n < chars.length - 1 && sum + chars[n].w <= maxWidth) sum += chars[n++].w;
        n = Math.max(1, n);
        line.push({ chars: chars.slice(0, n), x: lineW });
        chars = chars.slice(n); push(); prev = null;
      }
      const word = { chars, x: lineW, joinUl: !!(prev && prev.chars.at(-1).ul && chars[0].ul), joinMk: !!(prev && prev.chars.at(-1).mk && chars[0].mk) };
      line.push(word); prev = word;
      lineW += width(chars); fresh = false;
    }
    lines.push(line);
  }
  return lines;
}

/* ---------- Einstellungen, Papier, Stifte ---------- */
const MM = 96 / 25.4; // Pixel pro Millimeter (bei 96 dpi)
const PAPER_SIZES = { a4: { w: 210, h: 297, pt: [595.28, 841.89] }, card: { w: 148, h: 105, pt: [419.53, 297.64] } };
const PAPERS = [['lined', 'Liniert'], ['grid', 'Kariert'], ['dots', 'Punkte'], ['blank', 'Blanko'], ['card', 'Karteikarte']];
const PEN_COLORS = [
  ['#2747c9', 'Königsblau'], ['#1b1b1f', 'Schwarz'], ['#5d6169', 'Graphit'], ['#0f7b86', 'Türkis'],
  ['#1e7a4e', 'Grün'], ['#6b3fc9', 'Lila'], ['#c2185b', 'Pink'], ['#c62828', 'Rot'],
];
// mm = Strichbreite auf dem Papier
const PENS = {
  fueller: { name: 'Füller', mm: 0.52 },
  kuli: { name: 'Kuli', mm: 0.38 },
  fein: { name: 'Fineliner', mm: 0.42 },
  blei: { name: 'Bleistift', mm: 0.5 },
  filz: { name: 'Filzstift', mm: 0.95 },
};
const PEN_WEIGHTS = [[0.7, 'Fein'], [1, 'Mittel'], [1.35, 'Breit'], [1.8, 'Extra breit']];
const FONT_DEFAULTS = { paper: 'lined', color: '#2747c9', size: 9, slant: 0, gap: 6, weight: 1, vary: 1, scale: 0.9, word: 1, pen: 'fueller', beauty: 1 };
function fontOpts() {
  state.settings.font = { ...FONT_DEFAULTS, ...(state.settings.font || {}) };
  return state.settings.font;
}
function setFontOpt(k, v) { fontOpts()[k] = v; save(); }
const onGrid = (paper) => paper === 'grid' || paper === 'dots';
const gridRows = (size) => Math.max(1, Math.round(size / 5));

// Seiten-Maße in Pixeln (logisch); Karteikarte = A6 quer
function pageGeom(paper, o = fontOpts()) {
  const sz = paper === 'card' ? PAPER_SIZES.card : PAPER_SIZES.a4;
  // Auf Karopapier sitzt die Schrift genau auf den Kästchen
  const lineMm = onGrid(paper) ? gridRows(o.size) * 5 : o.size, lineH = lineMm * MM;
  const g = {
    w: sz.w * MM, h: sz.h * MM, pt: sz.pt, lineH, size: (Math.min(lineMm, o.size) * MM / 0.75) * o.scale,
    left: (paper === 'lined' ? 26 : paper === 'card' ? 9 : 17.5) * MM,
    right: (paper === 'card' ? 9 : 14) * MM,
    top: (paper === 'card' ? 16 : 15) * MM,
    bottom: (paper === 'card' ? 5 : 14) * MM,
  };
  if (onGrid(paper)) g.top = (12.5 + 5 * Math.ceil(lineMm * BASE / 5)) * MM - lineH * BASE;
  return g;
}
function drawPaper(ctx, g, paper) {
  const { w, h, lineH, top, left } = g;
  ctx.fillStyle = paper === 'card' ? '#fffdf6' : '#ffffff';
  ctx.fillRect(0, 0, w, h);
  const line = (x0, y0, x1, y1) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  if (paper === 'lined' || paper === 'card') {
    ctx.strokeStyle = '#c3d0ee'; ctx.lineWidth = 0.9;
    for (let y = top + lineH * BASE; y < h - (paper === 'card' ? 4 : 9 * MM); y += lineH) line(0, y, w, y);
    ctx.strokeStyle = '#eea3a3'; ctx.lineWidth = 1.2;
    if (paper === 'card') line(0, top * 0.62, w, top * 0.62); else line(left - 4 * MM, 0, left - 4 * MM, h);
  } else if (onGrid(paper)) {
    const step = 5 * MM; // echte 5-mm-Kästchen
    ctx.strokeStyle = '#d3ddec'; ctx.lineWidth = 0.8; ctx.fillStyle = '#b4bfd1';
    if (paper === 'grid') {
      for (let x = step / 2; x < w; x += step) line(x, 0, x, h);
      for (let y = step / 2; y < h; y += step) line(0, y, w, y);
    } else {
      ctx.beginPath();
      for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) { ctx.moveTo(x + 1, y); ctx.arc(x, y, 1, 0, 7); }
      ctx.fill();
    }
  }
}

/* --- Tinte --- */
// Körnung für den Bleistift: kleine Kachel, in der etwas Papier durchscheint
const grainTiles = {};
function pencilTile(color) {
  if (grainTiles[color]) return grainTiles[color];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, 128, 128);
  const d = x.getImageData(0, 0, 128, 128);
  for (let i = 0; i < 128 * 128; i++) d.data[i * 4 + 3] = 95 + Math.pow(seeded(i + 1), 0.6) * 150;
  x.putImageData(d, 0, 0);
  return (grainTiles[color] = c);
}
function inkStyle(ctx, o) {
  if (o.pen === 'blei' && ctx.createPattern) return ctx.createPattern(pencilTile(o.color), 'repeat');
  return o.color;
}
// Ein Strich: pts in Pixeln, pr = Druckstärke je Punkt (oder null), width = Strichbreite
function inkStroke(ctx, pts, pr, width, pen, style) {
  ctx.fillStyle = ctx.strokeStyle = style;
  const n = pts.length;
  if (!n) return;
  if (n < 14) { // Punkt (auch als winziger Kringel geschrieben): runder Klecks
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (Math.max(x1 - x0, y1 - y0) < width * 1.5) {
      if (ctx.record) { ctx.record([[(x0 + x1) / 2, (y0 + y1) / 2]], width * 1.5, style, false); return; }
      ctx.beginPath(); ctx.arc((x0 + x1) / 2, (y0 + y1) / 2, width * 0.75, 0, 7); ctx.fill(); return; }
  }
  if (ctx.record) { ctx.record(pts, width, style, pen === 'marker'); return; } // Striche statt Pixel, für GoodNotes
  if (!pr && (pen === 'fein' || pen === 'filz')) { // immer gleich breit: ein einziger Pfad
    ctx.lineWidth = width; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    ctx.lineTo(pts[n - 1][0], pts[n - 1][1]); ctx.stroke();
    return;
  }
  // wechselnde Breite: Feder (Winkel), Ansatz und Auslauf, Druck
  const dir = [], r = [], along = [0];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    dir.push(Math.atan2(b[1] - a[1], b[0] - a[0]));
    if (i) along.push(along[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const total = along[n - 1];
  for (let i = 0; i < n; i++) {
    let f = 1;
    if (pen === 'fueller') f = 0.66 + 0.5 * Math.abs(Math.sin(dir[i] + 0.7));
    else if (pen === 'kuli') f = 0.94 + 0.1 * Math.sin(along[i] / width * 0.35);
    if (pr) f *= 0.55 + 0.9 * Math.min(1, pr[i] || 0.5);
    if (pen !== 'filz' && pen !== 'fein') {
      const e = pen === 'fueller' ? 0.5 : 0.7;
      f *= Math.min(1, e + (1 - e) * along[i] / (width * 2), e + (1 - e) * (total - along[i]) / (width * 3));
    }
    r.push(Math.max(0.2, width * f / 2));
  }
  for (let t = 0; t < 2; t++) for (let i = 1; i < n - 1; i++) r[i] = (r[i - 1] + 2 * r[i] + r[i + 1]) / 4;
  ctx.beginPath();
  const dot = (i) => { ctx.moveTo(pts[i][0] + r[i], pts[i][1]); ctx.arc(pts[i][0], pts[i][1], r[i], 0, 2 * Math.PI); };
  dot(0);
  for (let i = 1; i < n; i++) {
    let turn = Math.abs(dir[i] - dir[i - 1]); if (turn > Math.PI) turn = 2 * Math.PI - turn;
    if (turn > 0.3 || i === n - 1) dot(i);
    const nx0 = -Math.sin(dir[i - 1]), ny0 = Math.cos(dir[i - 1]), nx1 = -Math.sin(dir[i]), ny1 = Math.cos(dir[i]);
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], ra = r[i - 1], rb = r[i];
    const q = [[ax + nx0 * ra, ay + ny0 * ra], [ax - nx0 * ra, ay - ny0 * ra], [bx - nx1 * rb, by - ny1 * rb], [bx + nx1 * rb, by + ny1 * rb]];
    // gleiche Drehrichtung wie die Kreise, sonst entstehen Löcher
    let area = 0; for (let j = 0; j < 4; j++) { const s = q[j], u = q[(j + 1) % 4]; area += s[0] * u[1] - u[0] * s[1]; }
    if (area < 0) q.reverse();
    ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.lineTo(q[3][0], q[3][1]); ctx.closePath();
  }
  ctx.fill();
}
function drawStrokes(ctx, strokes, map, width, color, pen = 'fein') {
  for (const s of strokes) if (s.length) inkStroke(ctx, s.map(map), s[0].length > 2 && pen !== 'fein' ? s.map((p) => p[2] ?? 0.5) : null, width, pen, color);
}

// Zeilen zeichnen; top = Oberkante der ersten Zeile
function paintLines(ctx, lines, o, { size, lineH, left, top, lineW, seed }) {
  const lvl = (BEAUTY[o.beauty] || BEAUTY[0]).lvl, v = o.vary * (1 - 0.45 * lvl); // wie stark die Schrift natürlich schwankt
  const slant = Math.tan((o.slant * Math.PI) / 180), pen = PENS[o.pen] ? o.pen : 'fein';
  const width = PENS[pen].mm * MM * o.weight, style = inkStyle(ctx, o);
  let n = seed * 10007;
  const wavy = (x0, x1, y, seedN, lw, st, p) => {
    const pts = [], steps = Math.max(3, Math.round((x1 - x0) / 9)), tilt = (seeded(seedN) - 0.5) * 0.012 * (x1 - x0) * v;
    for (let i = 0; i <= steps; i++) pts.push([mix(x0, x1, i / steps), y + tilt * (i / steps) + Math.sin(i * 0.5 + seedN) * size * 0.007 * v]);
    inkStroke(ctx, pts, null, lw, p, st);
  };
  lines.forEach((line, li) => {
    const baseY = top + li * lineH + lineH * BASE; // Grundlinie auf die Linie
    const s0 = li * 13 + seed * 31 + 3;
    if (line.kind === 'hr') { wavy(left, left + lineW * 0.96, baseY - lineH * 0.28, s0, width, style, pen); return; }
    const drift = (seeded(s0) - 0.5) * size * 0.035 * v; // Zeile läuft leicht schräg
    // Textmarker unter die Schrift, Unterstreichungen als durchgehender Strich
    for (const [flag, join] of [['mk', 'joinMk'], ['ul', 'joinUl']]) {
      const runs = [];
      for (const word of line) {
        let x = left + word.x;
        word.chars.forEach((c, i) => {
          if (c[flag]) {
            const last = runs[runs.length - 1];
            if (last && (i ? word.chars[i - 1][flag] : word[join])) last[1] = x + c.bw; else runs.push([x, x + c.bw]);
          }
          x += c.w;
        });
      }
      runs.forEach(([x0, x1], i) => {
        if (flag === 'ul') wavy(x0 - size * 0.02, x1 + size * 0.03, baseY + size * 0.1, s0 + i * 7, width * 0.95, style, pen);
        else { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.75; ctx.lineCap = 'butt'; wavy(x0 - size * 0.05, x1 + size * 0.06, baseY - size * 0.17, s0 + i * 7, size * 0.42, '#ffe75c', 'marker'); ctx.restore(); }
      });
    }
    for (const word of line) {
      let x = left + word.x;
      ctx.globalAlpha = pen === 'filz' ? 0.92 : 1 - seeded(n + 91) * 0.1 * v; // Tinte mal etwas heller
      for (const c of word.chars) {
        n++;
        const cs = c.size, boxTop = baseY - cs * BASE;
        const jy = (seeded(n) - 0.5) * cs * 0.03 * v + drift * ((x - left) / lineW);
        const jx = (seeded(n + 3) - 0.5) * cs * 0.02 * v;
        const rot = (seeded(n + 7) - 0.5) * 0.06 * v;
        const sc = 1 + (seeded(n + 11) - 0.5) * 0.08 * v; // mal etwas größer, mal kleiner
        const ph = seeded(n + 17) * 6.28, amp = cs * 0.004 * v;
        // sanfte Verformung: jeder Buchstabe ist minimal anders, auch wenn es nur 2 Fassungen gibt
        const ph2 = seeded(n + 29) * 6.28, ph3 = seeded(n + 31) * 6.28, amp2 = cs * 0.012 * v;
        const shear = (seeded(n + 37) - 0.5) * 0.05 * v;
        if (c.g) {
          const ws = c.ws, ox = x - c.b.min * cs * ws + jx, cx = x + c.bw / 2, cos = Math.cos(rot), sin = Math.sin(rot);
          drawStrokes(ctx, c.g.strokes, ([px, py]) => {
            const wx = Math.sin(py * 9 + ph) * amp + Math.sin(py * 3.1 + ph2) * amp2, wy = Math.cos(px * 7 + ph) * amp + Math.sin(px * 2.7 + ph3) * amp2 * 0.7;
            const dx = (ox + px * cs * ws + (BASE - py) * cs * (slant + shear) + wx - cx) * sc, dy = (boxTop + py * cs + wy - baseY) * sc;
            return [cx + dx * cos - dy * sin, baseY + jy + dx * sin + dy * cos];
          }, width * (1 + (seeded(n + 23) - 0.5) * 0.12 * v), style, pen);
        } else {
          ctx.save();
          ctx.translate(x, baseY + jy);
          ctx.transform(1, 0, -slant, 1, 0, 0); // Neigung auch für die Ersatzschrift
          ctx.fillStyle = o.color;
          ctx.font = `${cs * 0.5}px ${FALLBACK_FONT}`;
          ctx.fillText(c.ch, 0, 0);
          ctx.restore();
        }
        x += c.w;
      }
    }
    ctx.globalAlpha = 1;
  });
}
const measureCtx = document.createElement('canvas').getContext('2d');
// Text in Seiten aufteilen
function fontPagesLayout() {
  const o = fontOpts(), g = pageGeom(o.paper, o);
  const text = $('#font-text').value.trim() ? $('#font-text').value : 'Hallo!\nSo sieht dein Text aus, wenn du ihn oben eintippst oder einfügst.';
  const lines = layoutText(text.replace(/\s+$/, ''), g.size, g.w - g.left - g.right, measureCtx, o);
  const per = Math.max(1, Math.floor((g.h - g.top - g.bottom) / g.lineH));
  const pages = [];
  for (let i = 0; i < lines.length; i += per) pages.push(lines.slice(i, i + per));
  if (!pages.length) pages.push([]);
  return { g, pages, o };
}
// Eine Seite zeichnen; k = Auflösung (Pixel pro logischem Pixel)
function paintFontPage(canvas, g, lines, o, k, pageNo) {
  canvas.width = Math.round(g.w * k); canvas.height = Math.round(g.h * k);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(k, 0, 0, k, 0, 0);
  drawPaper(ctx, g, o.paper);
  paintLines(ctx, lines, o, { size: g.size, lineH: g.lineH, left: g.left, top: g.top, lineW: g.w - g.left - g.right, seed: pageNo });
  return canvas;
}
// Kleine Probe ohne Papier, passt sich der Breite an
function paintSample(canvas, text, o, cssW, cssH, size = cssH * 1.05) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr);
  const ctx = canvas.getContext('2d');
  const line = layoutText(text, size, 1e6, measureCtx, o)[0], last = line[line.length - 1];
  const w = last ? last.x + last.chars.reduce((s, c) => s + c.w, 0) : 0;
  const k = Math.min(1, (cssW - 8) / Math.max(w, 1));
  ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
  const lineH = cssH / k;
  // Grundlinie so, dass Ober- und Unterlängen Platz haben
  paintLines(ctx, [line], o, { size, lineH: 0, left: (cssW / k - w) / 2, top: lineH / 2 + size * 0.19, lineW: Math.max(w, 1), seed: 1 });
}

/* ---------- Vorschau ---------- */
let pageWatch = null;
function renderHandwriting() {
  const wrap = $('#font-pages-wrap');
  if (!wrap || !wrap.clientWidth) return;
  const { g, pages, o } = fontPagesLayout();
  const dispW = Math.min(wrap.clientWidth, g.w), dispH = dispW * g.h / g.w;
  const k = (dispW / g.w) * Math.min(window.devicePixelRatio || 1, pages.length > 12 ? 1.5 : 2.5);
  pageWatch?.disconnect();
  // Vorhandene Blätter behalten, sonst springt die Seite beim Tippen
  while (wrap.children.length > pages.length) wrap.lastChild.remove();
  while (wrap.children.length < pages.length) wrap.append(el('canvas', { class: 'paper', width: 1, height: 1, role: 'img', onclick: (e) => zoomPage([...wrap.children].indexOf(e.currentTarget)) }));
  const sheets = [...wrap.children];
  const show = (c, on) => {
    const i = sheets.indexOf(c);
    if (on && !c._fresh) { paintFontPage(c, g, pages[i], o, k, i); c._fresh = true; }
    else if (!on && c.width > 1) { c.width = c.height = 1; c._fresh = false; } // Speicher frei, wichtig auf dem iPhone
  };
  sheets.forEach((c, i) => {
    c.style.width = `${dispW}px`; c.style.height = `${dispH}px`; c._fresh = false;
    c.setAttribute('aria-label', `Seite ${i + 1} von ${pages.length} in Handschrift`);
    const r = c.getBoundingClientRect();
    show(c, r.top < innerHeight + 300 && r.bottom > -300);
  });
  pageWatch = new IntersectionObserver((es) => es.forEach((e) => show(e.target, e.isIntersecting)), { rootMargin: '600px 0px' });
  sheets.forEach((c) => pageWatch.observe(c));
  const card = o.paper === 'card';
  $('#font-pages').textContent = `${pages.length} ${card ? (pages.length === 1 ? 'Karte' : 'Karten') : (pages.length === 1 ? 'Seite' : 'Seiten')} · ${card ? 'A6' : 'A4'}`;
  syncValues(o);
  window.fontRendered?.(); // Bild zum Rüberziehen erneuern
}
// Antippen zeigt das Blatt groß
function zoomPage(i) {
  const { g, pages, o } = fontPagesLayout(), dlg = $('#font-zoom'), w = Math.max(Math.min(innerWidth - 32, 1000), Math.min(g.w, 794));
  const c = paintFontPage($('canvas', dlg), g, pages[i], o, (w / g.w) * Math.min(window.devicePixelRatio || 1, 2), i);
  c.style.width = `${w}px`;
  dlg.showModal(); $('.ms-zoom-in', dlg).scrollTo(0, 0);
}
$('#font-zoom').addEventListener('click', () => $('#font-zoom').close());
const komma = (n) => String(n).replace('.', ',');
function syncValues(o) {
  const rows = gridRows(o.size);
  $('#font-size-out').textContent = onGrid(o.paper) ? `${rows} Kästchen` : `${komma(o.size)} mm`;
  $('#font-size-note').textContent = onGrid(o.paper) ? `${rows * 5} mm` : o.size < 8 ? 'eng' : o.size <= 10 ? 'wie im Schulheft' : 'weit';
  $('#font-scale-out').textContent = `${Math.round(o.scale * 100)} %`;
  $('#font-slant-out').textContent = o.slant === 0 ? 'gerade' : `${Math.abs(o.slant)}° ${o.slant > 0 ? 'rechts' : 'links'}`;
  $('#font-gap-out').textContent = o.gap <= 3 ? 'eng' : o.gap <= 9 ? 'normal' : 'weit';
  $('#font-word-out').textContent = o.word < 0.8 ? 'eng' : o.word > 1.3 ? 'weit' : 'normal';
  $('#font-vary-out').textContent = o.vary < 0.3 ? 'wie gedruckt' : o.vary <= 1.2 ? 'natürlich' : 'locker';
  $$('#font-write input[type=range]').forEach((r) => r.style.setProperty('--p', `${((r.value - r.min) / (r.max - r.min)) * 100}%`));
}

/* --- Werkzeugleiste --- */
let fontTool = matchMedia('(min-width: 900px)').matches ? 'beauty' : ''; // auf dem Handy erst mal das Blatt zeigen
const PEN_ART = { // Stifte stehen aufrecht, Spitze oben; var(--ink) ist die Farbe
  fueller: '<path class="ink" d="M20 3 L25 20 H15Z"/><path d="M20 3 L26 21 H14Z" fill="none" stroke="#b9912f" stroke-width="1.6"/><path d="M20 6V17" stroke="#fff" stroke-opacity=".7"/><rect x="13" y="21" width="14" height="9" rx="2" fill="#2b2f3a"/><rect x="11" y="30" width="18" height="60" rx="3" class="ink"/><rect x="11" y="30" width="18" height="3" fill="#d7b558"/><rect x="14" y="36" width="3" height="54" fill="#fff" opacity=".28"/>',
  kuli: '<path d="M20 5 L22 13 H18Z" fill="#8d94a1"/><circle cx="20" cy="5" r="1.4" class="ink"/><path d="M18 13h4l5 17H13Z" fill="#c9ced8"/><rect x="12" y="30" width="16" height="60" rx="2" fill="#eef0f4"/><rect x="12" y="44" width="16" height="46" class="ink"/><rect x="15" y="31" width="3" height="59" fill="#fff" opacity=".45"/>',
  fein: '<rect x="19" y="4" width="2" height="9" class="ink"/><path d="M17 13h6l2 9H15Z" fill="#aeb4c0"/><path d="M15 22h10l3 11H12Z" fill="#23262f"/><rect x="12" y="33" width="16" height="57" fill="#2f3340"/><rect x="12" y="52" width="16" height="7" class="ink"/><rect x="15" y="34" width="2.5" height="56" fill="#fff" opacity=".18"/>',
  blei: '<path d="M20 4 L23 13 H17Z" class="ink"/><path d="M17 13h6l6 18-3-3-3 3-3-3-3 3-3-3-3 3Z" fill="#e8c593"/><path d="M11 31l3-3 3 3 3-3 3 3 3-3 3 3v59H11Z" fill="#f0b429"/><path d="M17 31l3-3 3 3v59h-6Z" fill="#f7cb5e"/><path d="M23 31l3-3 3 3v59h-6Z" fill="#d6981a"/>',
  filz: '<path d="M15 8q5-6 10 0l1 12H14Z" class="ink"/><path d="M12 20h16l2 9H10Z" fill="#d9dce3"/><rect x="9" y="29" width="22" height="61" rx="2" fill="#f4f5f8"/><rect x="9" y="42" width="22" height="48" class="ink"/><rect x="13" y="30" width="4" height="60" fill="#fff" opacity=".35"/>',
};
function paperArt(p) {
  const L = [];
  if (p === 'lined') { for (let y = 14; y < 60; y += 8) L.push(`<path d="M0 ${y}H44" stroke="#b9c8ea"/>`); L.push('<path d="M9 0V60" stroke="#eb9c9c"/>'); }
  if (p === 'grid') for (let i = 5; i < 60; i += 7) L.push(`<path d="M0 ${i}H44${i < 44 ? `M${i} 0V60` : ''}" stroke="#c4d1e6"/>`);
  if (p === 'dots') for (let y = 6; y < 60; y += 8) for (let x = 6; x < 44; x += 8) L.push(`<circle cx="${x}" cy="${y}" r="1" fill="#9facc2"/>`);
  if (p === 'card') return `<svg viewBox="0 0 44 60" aria-hidden="true"><rect x=".5" y="14.5" width="43" height="31" rx="2" fill="#fffdf6" stroke="#d5d3c9"/><path d="M1 21H43" stroke="#eb9c9c"/><path d="M1 27H43M1 33H43M1 39H43" stroke="#b9c8ea"/></svg>`;
  return `<svg viewBox="0 0 44 60" aria-hidden="true"><rect width="44" height="60" rx="2" fill="#fff"/>${L.join('')}<rect x=".5" y=".5" width="43" height="59" rx="2" fill="none" stroke="#d3d6de"/></svg>`;
}
const svgBox = (html) => { const s = el('span', { class: 'ms-art' }); s.innerHTML = html; return s; };
const choice = (on, attrs, ...kids) => el('button', { type: 'button', 'aria-pressed': String(on), ...attrs, class: `${attrs.class || ''} ${on ? 'active' : ''}` }, ...kids);
function pickOpt(k, v) { setFontOpt(k, v); buzz?.(6); syncFontControls(); renderHandwriting(); }

function syncFontControls() {
  const o = fontOpts();
  $$('#font-tools button').forEach((b) => { const on = b.dataset.tool === fontTool; b.classList.toggle('active', on); b.setAttribute('aria-expanded', String(on)); });
  $$('#font-dock .ms-panel').forEach((p) => { p.hidden = p.dataset.tool !== fontTool; });
  for (const k of ['slant', 'gap', 'vary', 'scale', 'word']) $(`#font-${k}`).value = o[k];
  if (fontTool === 'beauty') {
    $('#font-beauty').replaceChildren(...BEAUTY.map((b, i) => {
      const c = el('canvas', { 'aria-hidden': 'true' });
      paintSample(c, 'Hallo du', { ...o, beauty: i, slant: 0, weight: 1.1, gap: 6 }, 92, 46, 42);
      return choice(o.beauty === i, { class: 'ms-tile', onclick: () => pickOpt('beauty', i) }, c, el('b', {}, b.name), el('small', {}, b.text));
    }));
  }
  if (fontTool === 'pen') {
    $('#font-pens').replaceChildren(...Object.entries(PENS).map(([k, p]) => choice(o.pen === k, { class: 'ms-pen', style: `--ink:${o.color}`, onclick: () => {
      // Bleistift schreibt grau, zurück beim Füller wieder blau. Selbst gewählte Farben bleiben
      if (k === 'blei' && ['#2747c9', '#1b1b1f'].includes(o.color)) o.color = '#5d6169';
      else if (o.pen === 'blei' && k !== 'blei' && o.color === '#5d6169') o.color = '#2747c9';
      pickOpt('pen', k);
    } }, svgBox(`<svg viewBox="0 0 40 70" aria-hidden="true">${PEN_ART[k]}</svg>`), el('span', {}, p.name))));
    const own = !PEN_COLORS.some(([c]) => c === o.color);
    $('#font-colors').replaceChildren(...PEN_COLORS.map(([c, name]) => choice(c === o.color, { style: `--ink:${c}`, 'aria-label': name, title: name, onclick: () => pickOpt('color', c) })),
      el('label', { class: `ms-own ${own ? 'active' : ''}`, title: 'Eigene Farbe', style: own ? `--ink:${o.color}` : null }, el('input', { type: 'color', value: o.color, 'aria-label': 'Eigene Farbe', oninput: (e) => { fontOpts().color = e.target.value; renderHandwriting(); }, onchange: (e) => pickOpt('color', e.target.value) })));
    const near = PEN_WEIGHTS.reduce((a, b) => (Math.abs(b[0] - o.weight) < Math.abs(a[0] - o.weight) ? b : a));
    $('#font-weights').replaceChildren(...PEN_WEIGHTS.map((w) => choice(w === near, { 'aria-label': w[1], title: w[1], onclick: () => pickOpt('weight', w[0]) }, el('i', { style: `height:${(PENS[o.pen] || PENS.fein).mm * w[0] * 4.2}px;background:${o.color}` }))));
  }
  if (fontTool === 'paper') $('#font-paper').replaceChildren(...PAPERS.map(([k, name]) => choice(o.paper === k, { class: 'ms-paper', 'data-paper': k, onclick: () => pickOpt('paper', k) }, svgBox(paperArt(k)), el('span', {}, name))));
  syncValues(o);
}

function renderFont() {
  fontCacheReset();
  $$('#font-mode button').forEach((b) => b.classList.toggle('active', b.dataset.mode === fontMode));
  $('#font-write').hidden = fontMode !== 'write';
  $('#font-letters').hidden = fontMode !== 'letters';
  if (fontMode === 'letters') { selectGlyph(capIndex, capVariant); return; }
  const done = GLYPH_CHARS.filter((c) => variantsOf(glyphs()[c]).length).length, all = GLYPH_CHARS.length;
  const go = el('button', { type: 'button', class: 'ms-link', onclick: () => { fontMode = 'letters'; const i = GLYPH_CHARS.findIndex((c) => !variantsOf(glyphs()[c]).length); if (done < all && i >= 0) { capIndex = i; capVariant = 0; } renderFont(); scrollTo(0, 0); } }, done === 0 ? 'Eigene Schrift aufnehmen' : done < all ? 'Weiter aufnehmen' : 'Bearbeiten');
  $('#font-status').replaceChildren(
    el('span', { class: 'ms-ring', style: `--p:${(done / all) * 100}%` }),
    el('span', { class: 'ms-status-t' }, el('b', {}, done === 0 ? 'Du siehst eine Beispielschrift' : done < all ? `${done} von ${all} Zeichen` : 'Alles in deiner Schrift'),
      done === 0 ? 'Nimm deine Buchstaben auf, dann sieht der Text nach dir aus.' : done < all ? 'Den Rest ergänzt die App.' : null), go);
  syncFontControls();
  renderHandwriting();
}
$$('#font-mode button').forEach((b) => b.addEventListener('click', () => { fontMode = b.dataset.mode; renderFont(); }));
$$('#font-tools button').forEach((b) => b.addEventListener('click', () => { fontTool = fontTool === b.dataset.tool ? '' : b.dataset.tool; buzz?.(6); syncFontControls(); }));
let fontFrame = 0;
const queueRender = () => { cancelAnimationFrame(fontFrame); fontFrame = requestAnimationFrame(renderHandwriting); };
['slant', 'gap', 'vary', 'scale', 'word'].forEach((key) => {
  $(`#font-${key}`).addEventListener('input', (e) => { fontOpts()[key] = Number(e.target.value); syncValues(fontOpts()); queueRender(); });
  $(`#font-${key}`).addEventListener('change', () => save());
});
[['#font-size-minus', -1], ['#font-size-plus', 1]].forEach(([id, d]) => $(id).addEventListener('click', () => {
  const o = fontOpts();
  pickOpt('size', onGrid(o.paper) ? Math.max(5, Math.min(20, (gridRows(o.size) + d) * 5)) : Math.max(5, Math.min(20, o.size + d * 0.5)));
}));
$('#font-reset').addEventListener('click', () => {
  const { paper, color, pen, weight, beauty } = fontOpts();
  state.settings.font = { ...FONT_DEFAULTS, paper, color, pen, weight, beauty }; save();
  syncFontControls(); renderHandwriting(); toast('Größe und Abstand zurückgesetzt');
});

/* --- Texteingabe --- */
const FONT_TEXT_KEY = 'schulplaner.schrifttext'; // nur für diese Sitzung, damit beim Neuladen nichts weg ist
const fontText = $('#font-text');
let fontTextTimer = null;
function fontTextChanged(now) {
  try { sessionStorage.setItem(FONT_TEXT_KEY, fontText.value); } catch (e) { /* voll oder gesperrt */ }
  $('#font-clear').hidden = !fontText.value;
  clearTimeout(fontTextTimer);
  if (now) renderHandwriting(); else fontTextTimer = setTimeout(renderHandwriting, fontText.value.length > 6000 ? 400 : 120);
}
try { fontText.value = sessionStorage.getItem(FONT_TEXT_KEY) || ''; } catch (e) { /* gesperrt */ }
$('#font-clear').hidden = !fontText.value;
fontText.addEventListener('input', () => fontTextChanged(false));
$('#font-paste').addEventListener('click', async () => {
  try {
    const t = await navigator.clipboard.readText();
    if (!t) { toast('Die Zwischenablage ist leer'); return; }
    fontText.setRangeText(t, fontText.selectionStart, fontText.selectionEnd, 'end');
    fontTextChanged(true); buzz?.(10);
  } catch (e) { fontText.focus(); toast('Tippe lange ins Textfeld und wähle „Einsetzen“'); }
});
$('#font-clear').addEventListener('click', () => {
  const old = fontText.value; fontText.focus(); fontText.select();
  // über execCommand bleibt „Rückgängig“ möglich
  if (!document.execCommand('delete') && fontText.value === old) fontText.value = '';
  fontTextChanged(true);
});
// Überschrift, Liste, Unterstreichen, Marker: wirkt auf Auswahl oder aktuelle Zeile
$$('#font-format button[data-fmt]').forEach((b) => b.addEventListener('click', () => {
  const f = b.dataset.fmt, t = fontText.value;
  let a = fontText.selectionStart, z = fontText.selectionEnd;
  if (f === 'h' || f === 'li') {
    const mark = f === 'h' ? '# ' : '• ';
    a = t.lastIndexOf('\n', a - 1) + 1; z = t.indexOf('\n', z); if (z < 0) z = t.length;
    const rows = t.slice(a, z).split('\n'), on = rows.every((r) => r.startsWith(mark));
    fontText.setRangeText(rows.map((r) => (on ? r.slice(2) : mark + r.replace(/^(# |• )/, ''))).join('\n'), a, z, 'end');
  } else {
    const m = f === 'ul' ? '**' : '==';
    if (a === z) { // Wort unter dem Cursor
      while (a > 0 && !/\s/.test(t[a - 1])) a--;
      while (z < t.length && !/\s/.test(t[z])) z++;
    }
    const sel = t.slice(a, z), core = sel.trim();
    if (!core) { toast('Markiere erst ein paar Wörter im Text'); return; }
    const has = core.startsWith(m) && core.endsWith(m) && core.length > 4;
    const next = sel.split('\n').map((r) => { const c = r.trim(); return c ? r.replace(c, () => (has ? c.slice(2, -2) : m + c + m)) : r; }).join('\n');
    fontText.setRangeText(next, a, z, 'select');
  }
  fontText.focus(); fontTextChanged(true);
}));
let fontWidth = 0;
window.addEventListener('resize', () => { // auf dem Handy ändert schon die Browserleiste die Höhe, dann nichts tun
  if (currentView !== 'font' || innerWidth === fontWidth) return;
  fontWidth = innerWidth;
  if (fontMode === 'write') renderHandwriting(); else redrawCapture();
});

/* ---------- Speichern, Teilen, Drucken ---------- */
const canvasBlob = (c, type, q) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Bild leer'))), type, q));
// Seiten nacheinander auf derselben Fläche zeichnen, sonst geht dem Handy bei langen Texten der Speicher aus
async function eachFontPage(k, type, q, onPage) {
  const { g, pages, o } = fontPagesLayout(), c = document.createElement('canvas');
  for (let i = 0; i < pages.length; i++) {
    paintFontPage(c, g, pages[i], o, k, i);
    await onPage(await canvasBlob(c, type, q), i, pages.length, c);
  }
  c.width = c.height = 1;
  return { g, n: pages.length };
}
// Kleines PDF ohne Bibliothek: jede Seite ist ein JPEG-Bild
async function buildPdf(k = 2.8) {
  const enc = new TextEncoder();
  const chunks = []; let len = 0; const offs = [];
  const push = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); len += b.length ?? b.size; };
  const obj = (id, fn) => { offs[id] = len; push(`${id} 0 obj\n`); fn(); push('\nendobj\n'); };
  push('%PDF-1.4\n%âãÏÓ\n');
  const [pw, ph] = fontPagesLayout().g.pt;
  const { n } = await eachFontPage(k, 'image/jpeg', 0.9, (jpg, i, total, c) => {
    if (total > 3) $('#font-share-wait').textContent = `Seite ${i + 1} von ${total}`;
    const id = 3 + 3 * i;
    obj(id, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im${i} ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`));
    const cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im${i} Do Q`;
    obj(id + 1, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
    obj(id + 2, () => { push(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.size} >>\nstream\n`); push(jpg); push('\nendstream'); });
  });
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push(`<< /Type /Pages /Count ${n} /Kids [${Array.from({ length: n }, (_, i) => `${3 + 3 * i} 0 R`).join(' ')}] >>`));
  const xref = len, total = 3 + 3 * n;
  let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let id = 1; id < total; id++) x += `${String(offs[id]).padStart(10, '0')} 00000 n \n`;
  push(x + `trailer\n<< /Size ${total} /Root 1 0 R /Info << /Title (Meine Schrift - NextClassmate) /Producer (NextClassmate) >> >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, { type: 'application/pdf' });
}
async function shareOrDownload(blobs, name, title) {
  const list = [].concat(blobs), dot = name.lastIndexOf('.');
  const files = list.map((b, i) => new File([b], list.length > 1 ? `${name.slice(0, dot)}-${i + 1}${name.slice(dot)}` : name, { type: b.type }));
  if (navigator.canShare && navigator.canShare({ files })) {
    try { await navigator.share({ files, title }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  for (const f of files) {
    const url = URL.createObjectURL(f), a = el('a', { href: url, download: f.name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    if (files.length > 1) await new Promise((r) => setTimeout(r, 250));
  }
}
const busy = (id, fail, fn) => $(id).addEventListener('click', async () => {
  const dlg = $('#font-share');
  $$('button', dlg).forEach((b) => { b.disabled = true; });
  try { await fn(); buzz?.(10); } catch (err) { toast(fail); }
  dlg.close();
  $$('button', dlg).forEach((b) => { b.disabled = false; }); $('#font-share-wait').textContent = '';
});
busy('#font-pdf', 'PDF konnte nicht erstellt werden', async () => shareOrDownload(await buildPdf(), 'meine-schrift.pdf', 'Meine Schrift'));
busy('#font-save', 'Bild konnte nicht erstellt werden', async () => {
  const list = [];
  await eachFontPage(2.5, 'image/png', undefined, (b) => { list.push(b); });
  await shareOrDownload(list, 'meine-schrift.png', 'Meine Schrift');
});
busy('#font-print', 'Drucken hat nicht geklappt', async () => {
  const imgs = [];
  $$('.print-page').forEach((x) => x.remove());
  await eachFontPage(2.5, 'image/jpeg', 0.92, async (b) => { const img = el('img', { class: 'print-page', alt: '' }); img.src = URL.createObjectURL(b); imgs.push(img); document.body.append(img); await img.decode().catch(() => {}); });
  document.body.classList.add('printing');
  await new Promise((r) => setTimeout(r, 100));
  window.print();
  document.body.classList.remove('printing');
  setTimeout(() => imgs.forEach((x) => { URL.revokeObjectURL(x.src); x.remove(); }), 1500);
});

/* ---------- Buchstaben aufnehmen ---------- */
// Jedes Zeichen kann mehrmals geschrieben werden: "strokes" (1.), "alt" (2.) und "more" (3. bis 5.).
// 2 Fassungen sind empfohlen, je mehr, desto echter wirkt die Schrift.
const GLYPH_MAX_VARIANTS = 5, GLYPH_RECOMMENDED = 2;
let capVariant = 0, capFresh = false, capPointer = null, penTime = -1e9, capTimer = null;
const capCanvas = $('#cap-canvas');
const capSet = () => ({ guide: true, auto: true, ...(state.settings.fontCap || {}) });
const SAMPLE_WORDS = ('Hallo Jacke Quark Vogel Zebra Pizza Yoga Xylofon Schule Freunde Mathe Bio Deutsch Englisch Klasse Pause Lehrer Tafel Wissen Übung Äpfel Öl Straße groß Füße über Käse schön jung quer extra Typ zwölf Bücher Computer Nacht Regen Uhr Igel Obst Wasser '
  + 'Text Taxi Chemie Geschichte Musik Kunst Ferien Hausaufgaben 2026 1984 350 7+8=15 6/7 90% Echt? Super! ja, Ende. halb-voll Mathe: Bio; (Seite) "Zitat" geht\'s').split(' ');

function variantsOf(g) {
  if (!g) return [];
  return [g.strokes, g.alt, ...(Array.isArray(g.more) ? g.more : [])].filter((v) => Array.isArray(v) && v.length);
}
function setVariants(ch, vs) {
  vs = vs.filter((v) => Array.isArray(v) && v.length).slice(0, GLYPH_MAX_VARIANTS);
  if (!vs.length) { delete state.font.glyphs[ch]; return; }
  const g = { strokes: vs[0] };
  if (vs[1]) g.alt = vs[1];
  if (vs.length > 2) g.more = vs.slice(2);
  state.font.glyphs[ch] = g;
}

function redrawCapture() {
  const r = capCanvas.getBoundingClientRect(), px = Math.round((r.width || 300) * Math.min(window.devicePixelRatio || 1, 3));
  if (capCanvas.width !== px) capCanvas.width = capCanvas.height = px;
  const ctx = capCanvas.getContext('2d'), w = px, h = px, u = px / 300, dark = document.documentElement.dataset.theme === 'dark';
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
  // Lineatur wie im Schreibheft: das Mittelband ist der Platz für kleine Buchstaben
  ctx.fillStyle = '#eff4ff'; ctx.fillRect(0, XH * h, w, (BASE - XH) * h);
  const line = (y, color, lw) => { ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = lw * u; ctx.moveTo(0, y * h); ctx.lineTo(w, y * h); ctx.stroke(); };
  line(ASC, '#dde3ee', 1); line(XH, '#c5d3f0', 1); line(DESC, '#dde3ee', 1); line(BASE, '#5b84e8', 1.6);
  const ch = GLYPH_CHARS[capIndex], map = ([x, y]) => [x * w, y * h];
  if (capSet().guide) { ctx.globalAlpha = capStrokes.length ? 0.45 : 1; drawStrokes(ctx, templateStrokes(ch), map, 9 * u, '#dfe3ea'); ctx.globalAlpha = 1; }
  drawStrokes(ctx, capStrokes, map, 5.6 * u, '#1b1f2e', 'kuli');
}
let capFrame = 0;
const queueCapture = () => { cancelAnimationFrame(capFrame); capFrame = requestAnimationFrame(redrawCapture); };

function capPoint(e, r) {
  const c = (v) => Math.max(0, Math.min(1, v));
  const pt = [c((e.clientX - r.left) / r.width), c((e.clientY - r.top) / r.height)];
  // Apple Pencil: Druckstärke mitspeichern (dicker, wenn man fester drückt)
  if (e.pointerType === 'pen') pt.push(e.pressure > 0 ? e.pressure : 0.5);
  return pt;
}
const tidyStroke = (s) => (strokeLen(s) < 0.012 ? [s[0]] : smoothStroke(s, 1.1, 0.01)).map((p) => p.map((v, i) => Math.round(v * (i > 1 ? 100 : 1000)) / (i > 1 ? 100 : 1000)));
function stopAuto() { clearTimeout(capTimer); capTimer = null; $('#cap-next').classList.remove('count'); }

capCanvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (e.pointerType === 'mouse' && e.button) return;
  if (e.pointerType === 'pen') {
    if (capPointer != null && capPointer !== e.pointerId) { capStrokes.pop(); capPointer = null; } // Handballen lag schon auf
    penTime = e.timeStamp;
  } else if (e.pointerType === 'touch' && e.timeStamp - penTime < 15000) return; // Handballen neben dem Stift
  if (capPointer != null) return; // zweiter Finger zählt nicht
  stopAuto();
  capPointer = e.pointerId;
  try { capCanvas.setPointerCapture(e.pointerId); } catch (err) { /* schon losgelassen */ }
  capStrokes.push([capPoint(e, capCanvas.getBoundingClientRect())]);
  queueCapture();
});
capCanvas.addEventListener('pointermove', (e) => {
  if (e.pointerId !== capPointer) return;
  if (e.pointerType === 'pen') penTime = e.timeStamp;
  const s = capStrokes[capStrokes.length - 1], r = capCanvas.getBoundingClientRect();
  // alle Zwischenpunkte mitnehmen, die der Stift zwischen zwei Bildern geliefert hat
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  for (const q of evs.length ? evs : [e]) {
    const p = capPoint(q, r), last = s[s.length - 1];
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.003) s.push(p);
  }
  queueCapture();
});
const capEnd = (e) => {
  if (e.pointerId !== capPointer) return;
  capPointer = null;
  capStrokes.push(tidyStroke(capStrokes.pop()));
  storeCapture(); redrawCapture();
  const need = GLYPH_TEMPLATE[GLYPH_CHARS[capIndex]].split(';').length;
  if (capSet().auto && capFresh && capStrokes.length >= need) {
    $('#cap-next').classList.add('count');
    capTimer = setTimeout(() => { stopAuto(); capNext(); }, 1100);
  }
};
capCanvas.addEventListener('pointerup', capEnd);
capCanvas.addEventListener('pointercancel', capEnd);
// iOS: sonst öffnet langes Drücken die Lupe oder die Seite scrollt mit
capCanvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

function storeCapture() {
  const ch = GLYPH_CHARS[capIndex];
  const vs = variantsOf(glyphs()[ch]);
  if (capStrokes.length) vs[capVariant] = capStrokes.map((s) => s.slice()); else vs.splice(capVariant, 1);
  // Lücken schließen (leere Fassungen rücken nach)
  const clean = vs.filter((v) => Array.isArray(v) && v.length);
  if (capVariant > clean.length) capVariant = clean.length;
  setVariants(ch, clean);
  save();
  fontCacheReset();
  paintCell(capIndex);
  renderCapInfo();
}
// Rückmeldung zur Größe und Lage
function capHint() {
  const ch = GLYPH_CHARS[capIndex];
  if (!capStrokes.length) return ['', capVariant ? 'Schreib es noch mal, ruhig etwas anders.' : 'Schreib auf der blauen Linie.'];
  if (!isLetter(ch)) return ['ok', 'Sitzt.'];
  const b = boxOf(bodyOf(capStrokes)), t = boxOf(bodyOf(templateStrokes(ch)));
  if (b.h < t.h * 0.62) return ['warn', 'Etwas größer wäre besser.'];
  if (b.h > t.h * 1.5) return ['warn', 'Etwas kleiner wäre besser.'];
  if (t.bottom < 0.78 && b.bottom < BASE - 0.09) return ['warn', 'Schwebt über der blauen Linie.'];
  if (t.bottom < 0.78 && b.bottom > BASE + 0.1 && b.h < t.h * 1.25) return ['warn', 'Rutscht unter die blaue Linie.'];
  return ['ok', 'Passt gut.'];
}
function capName(ch) {
  const n = { '.': 'Punkt', ',': 'Komma', '!': 'Ausrufezeichen', '?': 'Fragezeichen', '-': 'Bindestrich', ':': 'Doppelpunkt', ';': 'Strichpunkt', '(': 'Klammer auf', ')': 'Klammer zu', '"': 'Anführungszeichen', "'": 'Apostroph', '+': 'Plus', '=': 'Gleich', '/': 'Schrägstrich', '%': 'Prozent' }[ch];
  if (n) return n;
  if (/\d/.test(ch)) return `Zahl ${ch}`;
  return ch === 'ß' ? 'Eszett' : `${ch === ch.toLowerCase() ? 'Kleines' : 'Großes'} ${ch}`;
}
function renderCapInfo() {
  const ch = GLYPH_CHARS[capIndex], n = variantsOf(glyphs()[ch]).length;
  $('#cap-char').textContent = capName(ch);
  const ready = (c) => variantsOf(glyphs()[c]).length > 0;
  $('#cap-groups').replaceChildren(...GLYPH_GROUPS.map(([label, name, list]) => {
    const d = list.filter(ready).length;
    return choice(list.includes(ch), { 'aria-label': `${name}: ${d} von ${list.length}`, onclick: () => { const i = list.findIndex((c) => !ready(c)); selectGlyph(GLYPH_CHARS.indexOf(list[Math.max(0, i)])); } }, el('b', {}, label), el('small', {}, d === list.length ? 'fertig' : `${d}/${list.length}`));
  }));
  // Knöpfe 1, 2, 3 … und „+“ für eine weitere Fassung
  const slots = Math.max(GLYPH_RECOMMENDED, Math.min(GLYPH_MAX_VARIANTS, Math.max(n, capVariant + 1)));
  const btns = Array.from({ length: slots }, (_, i) => choice(i === capVariant, { class: `cap-v ${i < n ? 'done' : ''}`, 'aria-label': `${i + 1}. Fassung${i < n ? ', geschrieben' : ''}`, onclick: () => selectGlyph(capIndex, i) }, String(i + 1)));
  if (slots < GLYPH_MAX_VARIANTS && n >= slots) btns.push(el('button', { type: 'button', class: 'cap-v add', 'aria-label': 'Weitere Fassung schreiben', title: 'Weitere Fassung', onclick: () => selectGlyph(capIndex, n) }, '+'));
  $('#cap-variants').replaceChildren(...btns);
  const [cls, text] = capHint(), hint = $('#cap-hint');
  hint.className = `cap-hint ${cls}`; hint.textContent = text;
  $('#cap-undo').disabled = $('#cap-clear').disabled = !capStrokes.length;
  $('#cap-guide').checked = capSet().guide; $('#cap-auto').checked = capSet().auto;
  // Probe: ein Wort mit diesem Zeichen, so wie es später im Text steht
  const box = $('#cap-sample'), word = SAMPLE_WORDS.find((w) => w.includes(ch)) || ch;
  if (box.clientWidth) paintSample(box, word === 'Hallo' ? 'Hallo, das bin ich!' : word, { ...fontOpts(), slant: 0 }, box.clientWidth, 64, 62);
}
function selectGlyph(i, v = 0) {
  stopAuto();
  const before = capIndex;
  capIndex = (i + GLYPH_CHARS.length) % GLYPH_CHARS.length;
  const vs = variantsOf(glyphs()[GLYPH_CHARS[capIndex]]);
  capVariant = Math.max(0, Math.min(v, vs.length, GLYPH_MAX_VARIANTS - 1));
  capStrokes = vs[capVariant] ? vs[capVariant].map((s) => s.slice()) : [];
  capFresh = !capStrokes.length;
  if ($('#glyph-grid').children.length) { paintCell(before); paintCell(capIndex); } else renderGlyphGrid();
  redrawCapture();
  renderCapInfo();
}
// Weiter: erst bis zur 2. Fassung (bzw. zur nächsten schon geschriebenen), dann nächstes Zeichen
function capNext() {
  const n = variantsOf(glyphs()[GLYPH_CHARS[capIndex]]).length;
  const last = Math.max(GLYPH_RECOMMENDED, n) - 1;
  if (n && capVariant < last) selectGlyph(capIndex, capVariant + 1);
  else if (capIndex === GLYPH_CHARS.length - 1) {
    const i = GLYPH_CHARS.findIndex((c) => !variantsOf(glyphs()[c]).length);
    toast(i < 0 ? 'Geschafft, deine Schrift ist komplett!' : 'Ein paar Zeichen fehlen noch'); selectGlyph(Math.max(0, i));
  } else selectGlyph(capIndex + 1, 0);
}
$('#cap-next').addEventListener('click', capNext);
$('#cap-prev').addEventListener('click', () => {
  if (capVariant > 0) { selectGlyph(capIndex, capVariant - 1); return; }
  const pi = (capIndex - 1 + GLYPH_CHARS.length) % GLYPH_CHARS.length;
  selectGlyph(pi, Math.max(GLYPH_RECOMMENDED, variantsOf(glyphs()[GLYPH_CHARS[pi]]).length) - 1);
});
$('#cap-undo').addEventListener('click', () => { stopAuto(); capStrokes.pop(); storeCapture(); capFresh = true; redrawCapture(); });
$('#cap-clear').addEventListener('click', () => { stopAuto(); capStrokes = []; storeCapture(); capFresh = true; redrawCapture(); });
for (const k of ['guide', 'auto']) $(`#cap-${k}`).addEventListener('change', (e) => { state.settings.fontCap = { ...capSet(), [k]: e.target.checked }; save(); stopAuto(); redrawCapture(); });

function paintCell(i) {
  const b = $('#glyph-grid').querySelector(`[data-i="${i}"]`);
  if (!b) return;
  const ch = GLYPH_CHARS[i], vs = variantsOf(glyphs()[ch]);
  b.className = `glyph-cell ${vs.length ? 'has' : ''} ${i === capIndex ? 'active' : ''}`;
  b.setAttribute('aria-label', `${capName(ch)}${vs.length ? `, ${vs.length} mal geschrieben` : ', fehlt noch'}`);
  if (!vs.length) { b.replaceChildren(el('span', {}, ch)); return; }
  const c = el('canvas', { width: 96, height: 96, 'aria-hidden': 'true' });
  const lvl = (BEAUTY[fontOpts().beauty] || BEAUTY[0]).lvl;
  drawStrokes(c.getContext('2d'), prepared(vs[0], ch, lvl).strokes, ([x, y]) => [x * 96, y * 90], 3.4, '#1b1f2e', 'kuli');
  b.replaceChildren(c, el('span', { class: 'v-dots', 'aria-hidden': 'true' }, vs.map(() => el('i'))));
}
function renderGlyphGrid() {
  $('#glyph-grid').replaceChildren(...GLYPH_GROUPS.flatMap(([, name, list]) => [el('h3', {}, name),
    el('div', { class: 'glyph-row' }, list.map((ch) => { const i = GLYPH_CHARS.indexOf(ch); return el('button', { type: 'button', 'data-i': i, onclick: () => { selectGlyph(i, variantsOf(glyphs()[ch]).length === 1 ? 1 : 0); $('.capture').scrollIntoView({ behavior: 'smooth', block: 'start' }); } }); }))]));
  GLYPH_CHARS.forEach((_, i) => paintCell(i));
}

// app.js läuft vor dieser Datei: war „Meine Schrift“ beim Start offen, jetzt zeichnen
if (currentView === 'font') renderFont();
