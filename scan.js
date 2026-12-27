/* NextClassmate – Scannen
   Fotos von Vokabellisten und Stundenplänen lesen. Alles läuft auf dem Gerät, kein Foto wird hochgeladen.
   Ablauf: Foto öffnen → Seite zuschneiden und entzerren → Licht ausgleichen, gerade ziehen, Tabellenlinien entfernen → Text lesen.
   Bewusst ohne canvas.filter, weil Safari auf iPhone und iPad das nicht kann. */

/* ---------- Bild vorbereiten ---------- */
const SCAN_MAX = 3200;
async function scanLoad(file) {
  const img = new Image();
  const url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
  } catch (e) {
    throw Object.assign(new Error('Bild nicht lesbar'), { scan: 'format' });
  } finally { URL.revokeObjectURL(url); }
  const long = Math.max(img.naturalWidth, img.naturalHeight);
  const k = Math.min(1, SCAN_MAX / long);
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * k));
  c.height = Math.max(1, Math.round(img.naturalHeight * k));
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); // durchsichtige PNGs
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c;
}
function scanTurn(c, deg) {
  const q = ((deg % 360) + 360) % 360;
  if (!q) return c;
  const r = document.createElement('canvas');
  r.width = q % 180 ? c.height : c.width; r.height = q % 180 ? c.width : c.height;
  const x = r.getContext('2d', { willReadFrequently: true });
  x.translate(r.width / 2, r.height / 2); x.rotate(q * Math.PI / 180); x.drawImage(c, -c.width / 2, -c.height / 2);
  return r;
}
// Graustufenbild: { d: Uint8Array, w, h }
function scanGray(c) {
  const { data } = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
  const d = new Uint8Array(c.width * c.height);
  for (let i = 0, j = 0; j < d.length; i += 4, j++) d[j] = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
  return { d, w: c.width, h: c.height };
}
function scanToCanvas(g) {
  const c = document.createElement('canvas');
  c.width = g.w; c.height = g.h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const im = ctx.createImageData(g.w, g.h);
  for (let i = 0, j = 0; j < g.d.length; i += 4, j++) { im.data[i] = im.data[i + 1] = im.data[i + 2] = g.d[j]; im.data[i + 3] = 255; }
  ctx.putImageData(im, 0, 0);
  return c;
}
// Bild neu abtasten: at(x, y) liefert zu jedem Zielpunkt den Quellpunkt [u, v]
function scanSample(g, w, h, at, out = 255) {
  const d = new Uint8Array(w * h);
  for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j++) {
    const [u, v] = at(x, y);
    const x0 = Math.floor(u), y0 = Math.floor(v);
    if (x0 < 0 || y0 < 0 || x0 >= g.w - 1 || y0 >= g.h - 1) { d[j] = out; continue; }
    const fx = u - x0, fy = v - y0, p = y0 * g.w + x0;
    d[j] = (g.d[p] * (1 - fx) + g.d[p + 1] * fx) * (1 - fy) + (g.d[p + g.w] * (1 - fx) + g.d[p + g.w + 1] * fx) * fy;
  }
  return { d, w, h };
}
// verkleinern durch Mitteln (für schnelle Vorprüfungen)
function scanSmall(g, long) {
  const k = Math.max(1, Math.max(g.w, g.h) / long);
  if (k <= 1) return g;
  const w = Math.max(1, Math.floor(g.w / k)), h = Math.max(1, Math.floor(g.h / k));
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.floor(x * k), x1 = Math.max(x0 + 1, Math.floor((x + 1) * k)), y0 = Math.floor(y * k), y1 = Math.max(y0 + 1, Math.floor((y + 1) * k));
    let s = 0, n = 0;
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { s += g.d[yy * g.w + xx]; n++; }
    d[y * w + x] = s / n;
  }
  return { d, w, h };
}
function scanScale(g, k) {
  const w = Math.round(g.w * k), h = Math.round(g.h * k);
  return scanSample(g, w, h, (x, y) => [Math.min(g.w - 1.001, x / k), Math.min(g.h - 1.001, y / k)]);
}

// Gleichungssystem für die Entzerrung (8 Unbekannte)
function scanSolve(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    if (Math.abs(A[i][i]) < 1e-12) return null;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = A[r][i] / A[i][i];
      for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
      b[r] -= f * b[i];
    }
  }
  return b.map((v, i) => v / A[i][i]);
}
const scanDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Ausschnitt mit vier Ecken (oben links, oben rechts, unten rechts, unten links) gerade ziehen
function scanWarp(g, q) {
  let w = Math.max(scanDist(q[0], q[1]), scanDist(q[3], q[2])), h = Math.max(scanDist(q[0], q[3]), scanDist(q[1], q[2]));
  const long = Math.max(w, h), k = long > 2600 ? 2600 / long : long < 1500 ? Math.min(2.5, 1500 / long) : 1;
  w = Math.max(8, Math.round(w * k)); h = Math.max(8, Math.round(h * k));
  const dst = [[0, 0], [w - 1, 0], [w - 1, h - 1], [0, h - 1]], A = [], b = [];
  dst.forEach(([x, y], i) => {
    A.push([x, y, 1, 0, 0, 0, -q[i].x * x, -q[i].x * y], [0, 0, 0, x, y, 1, -q[i].y * x, -q[i].y * y]);
    b.push(q[i].x, q[i].y);
  });
  const m = scanSolve(A, b);
  if (!m) return g;
  const mx = g.w - 1.001, my = g.h - 1.001;
  return scanSample(g, w, h, (x, y) => {
    const z = m[6] * x + m[7] * y + 1;
    return [Math.min(mx, Math.max(0, (m[0] * x + m[1] * y + m[2]) / z)), Math.min(my, Math.max(0, (m[3] * x + m[4] * y + m[5]) / z))];
  });
}

// Blatt auf dem Tisch finden: größte helle Fläche, daraus die vier Ecken. null = kein klares Blatt
function scanFindPage(g) {
  const s = scanSmall(g, 360), { w, h } = s, N = w * h;
  // Schrift ausblenden (hellster, dann dunkelster Wert der Umgebung), damit nur Papier und Tisch übrig bleiben
  const spread = (src, r, pick) => {
    const pass = (a, dx, dy) => {
      const o = new Uint8Array(N);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let v = a[y * w + x];
        for (let k = -r; k <= r; k++) { const xx = x + k * dx, yy = y + k * dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h) v = pick(v, a[yy * w + xx]); }
        o[y * w + x] = v;
      }
      return o;
    };
    return pass(pass(src, 1, 0), 0, 1);
  };
  const d = spread(spread(s.d, 4, Math.max), 4, Math.min);
  // Von der Mitte aus wachsen, solange sich die Helligkeit nur langsam ändert. Schatten sind weich, die Blattkante ist hart
  const flatAt = (p, x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1 && Math.abs(d[p + 1] - d[p - 1]) + Math.abs(d[p + w] - d[p - w]) < Math.max(10, d[p] * 0.13);
  const seen = new Uint8Array(N), page = [];
  let from = -1;
  for (let r = 0; r < Math.min(w, h) / 6 && from < 0; r++) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
    const x = (w >> 1) + dx, y = (h >> 1) + dy;
    if (flatAt(y * w + x, x, y)) { from = y * w + x; break; }
  }
  if (from < 0) return null;
  const stack = [from]; seen[from] = 1;
  while (stack.length) {
    const p = stack.pop(); page.push(p);
    for (const n of [p - 1, p + 1, p - w, p + w]) if (!seen[n] && flatAt(n, n % w, Math.floor(n / w))) { seen[n] = 1; stack.push(n); }
  }
  if (page.length < N * 0.12) return null;
  const ext = (f) => { let b = null, bv = -Infinity; for (const p of page) { const x = p % w, y = (p - x) / w, v = f(x, y); if (v > bv) { bv = v; b = { x, y }; } } return b; };
  const q = [ext((x, y) => -x - y), ext((x, y) => x - y), ext((x, y) => x + y), ext((x, y) => y - x)];
  const area = Math.abs(q.reduce((a, p, i) => { const n = q[(i + 1) % 4]; return a + p.x * n.y - n.x * p.y; }, 0)) / 2;
  // Passt das Viereck zur Fläche? Sonst war es kein Blatt (z. B. Schatten quer über der Seite)
  if (area < N * 0.18 || page.length < area * 0.8 || page.length > area * 1.15 || area > N * 0.95) return null;
  const k = g.w / w, mx = q.reduce((n, p) => n + p.x, 0) / 4, my = q.reduce((n, p) => n + p.y, 0) / 4;
  q.forEach((p) => { p.x += Math.sign(p.x - mx) * 1.2; p.y += Math.sign(p.y - my) * 1.2; }); // bis an die Kante
  return q.map((p) => ({ x: Math.min(g.w - 1, Math.max(0, (p.x + 0.5) * k)), y: Math.min(g.h - 1, Math.max(0, (p.y + 0.5) * k)) }));
}

// Papier weiß, Schrift schwarz: jedes Pixel mit der Umgebung vergleichen. both = auch helle Schrift auf dunklen Feldern
function scanClean(g, both = false) {
  const T = Math.max(12, Math.round(Math.max(g.w, g.h) / 160)), tw = Math.ceil(g.w / T), th = Math.ceil(g.h / T);
  const hs = new Uint16Array(tw * th * 32);
  for (let y = 0; y < g.h; y += 2) for (let x = 0; x < g.w; x += 2) hs[(Math.floor(y / T) * tw + Math.floor(x / T)) * 32 + (g.d[y * g.w + x] >> 3)]++;
  const bg = new Float32Array(tw * th), R = both ? 1 : 2;
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
    const sum = new Array(32).fill(0); let n = 0;
    for (let yy = Math.max(0, ty - R); yy <= Math.min(th - 1, ty + R); yy++) for (let xx = Math.max(0, tx - R); xx <= Math.min(tw - 1, tx + R); xx++) {
      const o = (yy * tw + xx) * 32;
      for (let b = 0; b < 32; b++) { sum[b] += hs[o + b]; n += hs[o + b]; }
    }
    let acc = 0, b = 0; const goal = n * (both ? 0.5 : 0.65);
    while (b < 31 && acc + sum[b] < goal) acc += sum[b++];
    bg[ty * tw + tx] = b * 8 + 8 * (sum[b] ? (goal - acc) / sum[b] : 0.5);
  }
  const d = new Uint8Array(g.d.length);
  for (let y = 0, j = 0; y < g.h; y++) {
    const fy = Math.min(th - 1, Math.max(0, (y + 0.5) / T - 0.5)), y0 = Math.floor(fy), y1 = Math.min(th - 1, y0 + 1), ky = fy - y0;
    for (let x = 0; x < g.w; x++, j++) {
      const v = g.d[j];
      let r;
      if (both) {
        const B = bg[Math.floor(y / T) * tw + Math.floor(x / T)];
        r = v < B ? (B - v) / Math.max(70, B) : (v - B) / Math.max(90, 255 - B);
      } else {
        const fx = Math.min(tw - 1, Math.max(0, (x + 0.5) / T - 0.5)), x0 = Math.floor(fx), x1 = Math.min(tw - 1, x0 + 1), kx = fx - x0;
        const B = (bg[y0 * tw + x0] * (1 - kx) + bg[y0 * tw + x1] * kx) * (1 - ky) + (bg[y1 * tw + x0] * (1 - kx) + bg[y1 * tw + x1] * kx) * ky;
        r = (B - v) / Math.max(40, B);
      }
      d[j] = 255 - 255 * Math.min(1, Math.max(0, (r - 0.12) / 0.38));
    }
  }
  return { d, w: g.w, h: g.h };
}

// Wie stark ist das Bild in Zeilen gegliedert, wenn man es um diesen Winkel dreht?
function scanRowScore(pts, h, tan) {
  const rows = new Float32Array(h * 2);
  for (const [x, y] of pts) { const r = Math.round(y - x * tan + h / 2); if (r >= 0 && r < rows.length) rows[r]++; }
  let s = 0;
  for (let i = 1; i < rows.length; i++) s += (rows[i] - rows[i - 1]) ** 2;
  return s;
}
function scanSkew(g) {
  const s = scanSmall(g, 900), pts = [], side = [];
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.d[y * s.w + x] < 150) { pts.push([x - s.w / 2, y]); side.push([y - s.h / 2, x]); }
  if (pts.length < 50) return { angle: 0, sideways: false };
  const search = (p, h) => {
    let best = 0, bv = -1;
    for (let a = -7; a <= 7; a += 0.5) { const v = scanRowScore(p, h, Math.tan(a * Math.PI / 180)); if (v > bv) { bv = v; best = a; } }
    for (let a = best - 0.4; a <= best + 0.41; a += 0.1) { const v = scanRowScore(p, h, Math.tan(a * Math.PI / 180)); if (v > bv) { bv = v; best = a; } }
    return [best, bv];
  };
  const [angle, v] = search(pts, s.h), [, v2] = search(side, s.w);
  return { angle, sideways: v2 > v * 1.35 };
}
function scanRotate(g, deg) {
  if (Math.abs(deg) < 0.12) return g;
  const t = Math.tan(deg * Math.PI / 180), cx = g.w / 2;
  // kleine Winkel: Zeilen und Spalten scheren reicht und bleibt scharf
  return scanSample(g, g.w, g.h, (x, y) => [x - (y - g.h / 2) * t, y + (x - cx) * t]);
}
function scanQuarter(g, times) {
  let r = g;
  for (let n = 0; n < ((times % 4) + 4) % 4; n++) {
    const d = new Uint8Array(r.d.length), w = r.h, h = r.w;
    for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) d[x * w + (w - 1 - y)] = r.d[y * r.w + x];
    r = { d, w, h };
  }
  return r;
}
// Tabellenlinien suchen und wegradieren. Gibt die Positionen zurück, damit man die Felder kennt
function scanLines(g) {
  const { w, h } = g, d = g.d, D = 165;
  const minX = Math.max(110, w * 0.09), minY = Math.max(90, Math.min(w, h) * 0.055);
  const kill = [], hs = new Float32Array(h), vs = new Float32Array(w);
  const run = (n, len, at, min, hit) => {
    let start = -1, gap = 0;
    for (let i = 0; i <= len; i++) {
      const dark = i < len && at(n, i);
      if (dark) { if (start < 0) start = i; gap = 0; } else if (start >= 0 && (++gap > 3 || i === len)) { const end = i - gap; if (end - start >= min) hit(n, start, end); start = -1; gap = 0; }
    }
  };
  for (let y = 0; y < h; y++) run(y, w, (r, x) => d[r * w + x] < D, minX, (r, a, b) => { hs[r] += b - a; kill.push([0, r, a, b]); });
  for (let x = 0; x < w; x++) run(x, h, (c, y) => d[y * w + c] < D, minY, (c, a, b) => { vs[c] += b - a; kill.push([1, c, a, b]); });
  for (const [dir, n, a, b] of kill) for (let o = -2; o <= 2; o++) for (let i = Math.max(0, a - 2); i <= b + 2; i++) {
    const x = dir ? n + o : i, y = dir ? i : n + o;
    if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = 255;
  }
  const peaks = (arr, min) => {
    const out = []; let s = 0, m = 0, last = -99;
    arr.forEach((v, i) => { if (v < min) return; if (i - last > 14) { if (m) out.push(s / m); s = 0; m = 0; } s += i * v; m += v; last = i; });
    if (m) out.push(s / m);
    return out;
  };
  return { rows: peaks(hs, w * 0.3), cols: peaks(vs, h * 0.25) };
}

/* ---------- Text lesen (Tesseract, läuft im Browser) ---------- */
const OCR_VERSION = '7.0.0';
let ocrWorker = null, ocrWorkerLangs = '', ocrLog = null;
const OCR_STATUS = {
  'loading tesseract core': 'Texterkennung wird geladen …',
  'initializing tesseract': 'Texterkennung startet …',
  'loading language traineddata': 'Sprache wird geladen …',
  'initializing api': 'Fast bereit …',
  'recognizing text': 'Text wird gelesen …',
};
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = () => { s.remove(); reject(Object.assign(new Error('Script nicht geladen: ' + src), { scan: 'net' })); };
    document.head.append(s);
  });
}
async function getOcrWorker(lang) {
  if (!window.Tesseract) await loadScript(`vendor/tesseract/tesseract.min.js?v=${OCR_VERSION}`);
  const langs = lang === 'deu' ? ['deu'] : [lang, 'deu'];
  if (ocrWorker && ocrWorkerLangs === langs.join('+')) return ocrWorker;
  if (ocrWorker) { const old = ocrWorker; ocrWorker = null; await old.terminate(); }
  const base = new URL('vendor/tesseract/', location.href).href;
  let failed;
  const broken = new Promise((_, reject) => { failed = (e) => reject(Object.assign(new Error(String(e && e.message || e)), { scan: 'net' })); });
  ocrWorker = await Promise.race([broken, window.Tesseract.createWorker(langs, 1, {
    workerPath: base + 'worker.min.js',
    corePath: base + 'core/',
    langPath: base + 'lang',
    cachePath: 'v2', // kleinere und genauere Sprachdateien als früher
    logger: (m) => ocrLog && ocrLog(m),
    errorHandler: failed,
  })]);
  ocrWorkerLangs = langs.join('+');
  return ocrWorker;
}
// Wörter mit Position lesen
async function ocrWords(worker, g, psm) {
  await worker.setParameters({ tessedit_pageseg_mode: String(psm), preserve_interword_spaces: '1', user_defined_dpi: '200' });
  const { data } = await worker.recognize(scanToCanvas(g), {}, { text: true, blocks: true });
  const out = [];
  for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) for (const w of l.words || []) {
    const t = w.text.trim();
    if (t) out.push({ t, c: w.confidence, x0: w.bbox.x0, x1: w.bbox.x1, y0: w.bbox.y0, y1: w.bbox.y1 });
  }
  return out;
}
const scanMedian = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
const scanLetters = (t) => t.replace(/[^\p{L}\d]/gu, '');
// Wie viel sicherer Text ist da? (zum Vergleichen von Versuchen)
const scanQuality = (ws) => ws.reduce((n, w) => n + (w.c > 60 && scanLetters(w.t).length > 1 ? scanLetters(w.t).length * (w.c / 100) : 0), 0);

// Ganze Kette für ein Bild. both: farbige Felder (Stundenplan-App), quad: Ecken des Ausschnitts
async function scanRead(canvas, { lang = 'eng', quad = null, both = false, psm = 6, onStatus = () => {} } = {}) {
  onStatus('Bild wird vorbereitet …', 0.03);
  await new Promise((r) => setTimeout(r, 30)); // Anzeige kurz zeichnen lassen
  const src = scanGray(canvas);
  const flat = scanWarp(src, quad || [{ x: 0, y: 0 }, { x: src.w - 1, y: 0 }, { x: src.w - 1, y: src.h - 1 }, { x: 0, y: src.h - 1 }]);
  let page = scanClean(flat, both);
  ocrLog = (m) => onStatus(OCR_STATUS[m.status] || 'Einen Moment …', m.status === 'recognizing text' ? 0.35 + 0.6 * (m.progress || 0) : 0.05 + 0.3 * (m.progress || 0));
  try {
    const worker = await getOcrWorker(lang);
    const prep = (g) => { const { angle } = scanSkew(g); const r = scanRotate(g, angle); const copy = r === g ? { ...g, d: g.d.slice() } : r; return { g: copy, lines: scanLines(copy) }; };
    const run = async (p) => {
      let words = await ocrWords(worker, p.g, psm);
      const hs = words.filter((w) => w.c > 50 && scanLetters(w.t).length > 2).map((w) => w.y1 - w.y0), mh = scanMedian(hs);
      // sehr kleine Schrift vergrößern und nochmal lesen
      if (hs.length > 4 && mh < 19 && Math.max(p.g.w, p.g.h) < 2800) {
        const k = Math.min(2, 28 / mh), big = scanScale(p.g, k), w2 = await ocrWords(worker, big, psm);
        if (scanQuality(w2) > scanQuality(words)) return { words: w2, w: big.w, h: big.h, lines: { rows: p.lines.rows.map((v) => v * k), cols: p.lines.cols.map((v) => v * k) }, g: big };
      }
      return { words, w: p.g.w, h: p.g.h, lines: p.lines, g: p.g };
    };
    const sideways = !both && scanSkew(page).sideways;
    let best = null;
    // quer fotografiert: beide Richtungen probieren. Sonst normal, und nur wenn kaum Text kommt, auf dem Kopf probieren
    for (const turn of sideways ? [1, 3, 0] : both ? [0, 1, 3] : [0, 2]) {
      const r = await run(prep(scanQuarter(page, turn)));
      r.quality = scanQuality(r.words); r.sure = r.words.length ? r.words.reduce((n, w) => n + w.c, 0) / r.words.length : 0;
      if (!best || r.quality > best.quality) best = r;
      if (best.quality > 40 && best.sure > 68) break;
      onStatus('Ich schaue noch genauer hin …', 0.6);
    }
    return best;
  } finally { ocrLog = null; }
}

/* ---------- Vokabeln: Zeilen und Spalten erkennen ---------- */
// Trennzeichen zwischen Vokabel und Übersetzung
const VOCAB_SEP = /\s*(?:\t|=|;|\||→|->| [-–—]+ |:\s|\s[–—]|[–—]\s| {3,})\s*/;
function cleanSide(t) {
  return t.replace(/\[[^\]]*\]|\[\S*|\S*\]|(^|\s)\/[^/\s][^/]*\/(?=\s|$)/g, ' ').replace(/^[\s|_~•·*»«>\-–—.,]+|[\s|_~•·*»«<\-–—,]+$/g, '').replace(/^\d{1,3}[.)]\s*/, '').replace(/\s{2,}/g, ' ').trim();
}
function splitVocabLine(line) {
  const m = line.match(VOCAB_SEP);
  if (!m || m.index === 0) return null;
  return [line.slice(0, m.index), line.slice(m.index + m[0].length)];
}
// Sieht der Text deutsch aus? Umlaute, typische Wörter und Großschreibung zählen
function germanScore(t) {
  const s = ` ${t.toLowerCase()} `;
  return (/[äöüß]/.test(s) ? 2 : 0) + (/ (der|die|das|ein|eine|sich|und|oder|etwas|jemand|jmd|auf|mit|nicht|sein|haben) /.test(s) ? 2 : 0)
    + (/(en|ung|keit|heit|lich|isch|ig)[ ,/]/.test(s) ? 1 : 0) + (/^\p{Lu}\p{Ll}/u.test(t) ? 0.7 : 0) - (/ (to|the|a|la|le|les|un|une|el|los|las) /.test(s) ? 2 : 0) - (/[éèêàçñ¿¡]/.test(s) ? 2 : 0);
}
function parseVocabText(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const split = lines.map(splitVocabLine);
  // Ohne Trennzeichen (z. B. aus einem Foto kopiert): erst alle Vokabeln, dann alle Übersetzungen, oder immer abwechselnd
  if (lines.length >= 4 && lines.length % 2 === 0 && split.filter(Boolean).length <= lines.length * 0.15) {
    const n = lines.length / 2, g = lines.map(germanScore), sum = (a) => a.reduce((x, y) => x + y, 0);
    const halves = Math.abs(sum(g.slice(0, n)) - sum(g.slice(n))), turns = Math.abs(sum(g.filter((_, i) => i % 2)) - sum(g.filter((_, i) => i % 2 === 0)));
    if (Math.max(halves, turns) >= n * 0.5) {
      return Array.from({ length: n }, (_, i) => (halves > turns ? [lines[i], lines[n + i]] : [lines[2 * i], lines[2 * i + 1]]).map(cleanSide));
    }
  }
  return lines.map((line, i) => (split[i] ? [cleanSide(split[i][0]), cleanSide(split[i][1])] : [cleanSide(line), ''])).filter(([q, a]) => q || a);
}
// Wörter zu Zeilen sortieren, egal in welchen Blöcken die Erkennung sie gefunden hat
function scanRows(words) {
  const mh = scanMedian(words.filter((w) => scanLetters(w.t).length > 1).map((w) => w.y1 - w.y0)) || 20;
  const rows = [];
  words.slice().sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1)).forEach((w) => {
    const cy = (w.y0 + w.y1) / 2;
    const row = rows.slice(-3).find((r) => Math.abs(r.cy - cy) < mh * 0.55);
    if (row) { row.words.push(w); row.cy = scanMedian(row.words.map((x) => (x.y0 + x.y1) / 2)); } else rows.push({ cy, words: [w] });
  });
  rows.forEach((r) => r.words.sort((a, b) => a.x0 - b.x0));
  return { rows, mh };
}
// Senkrechte Lücken, durch die kaum ein Wort geht, trennen die Spalten
function scanGutters(rows, mh, w, lineCols = []) {
  const B = Math.max(2, Math.round(mh / 5)), n = Math.ceil(w / B);
  const cover = new Float32Array(n);
  const wide = rows.filter((r) => r.words.length);
  wide.forEach((r) => { const hit = new Set(); r.words.forEach((x) => { for (let b = Math.floor(x.x0 / B); b <= Math.floor(x.x1 / B) && b < n; b++) hit.add(b); }); hit.forEach((b) => cover[b]++); });
  const min = Math.min(...wide.map((r) => r.words[0].x0)), max = Math.max(...wide.map((r) => r.words[r.words.length - 1].x1));
  const cross = Math.max(1, wide.length * 0.12), cuts = [];
  let s = -1;
  for (let b = Math.floor(min / B); b <= Math.ceil(max / B) && b < n; b++) {
    if (cover[b] <= cross) { if (s < 0) s = b; } else if (s >= 0) {
      if ((b - s) * B >= mh * 0.9 && s * B > min + mh) cuts.push({ x: (s + b) / 2 * B, right: b * B });
      s = -1;
    }
  }
  // Eine echte Spalte beginnt in mehreren Zeilen an derselben Stelle, zufällige Lücken nicht
  const real = cuts.filter((c, i) => {
    const next = cuts[i + 1] ? cuts[i + 1].x : Infinity;
    const starts = wide.map((r) => r.words.find((x) => x.x0 >= c.x && x.x0 < next)).filter(Boolean).map((x) => x.x0);
    if (starts.length < Math.max(2, wide.length * 0.2)) return false;
    const med = scanMedian(starts);
    return starts.filter((x) => Math.abs(x - med) < mh * 1.2).length >= starts.length * 0.5 || lineCols.some((x) => Math.abs(x - c.x) < mh * 1.5);
  });
  return real.map((c) => c.x);
}
// Ergebnis: { cols: Anzahl Spalten, rows: [[Text je Spalte]], left, right } – left/right sind die vorgeschlagenen Spalten
function vocabTable(scan) {
  const words = scan.words.filter((w) => {
    const l = scanLetters(w.t);
    if (!l) return w.c > 60 && /^[-–—=:;|]$/.test(w.t);
    if (w.c < 25) return false;
    return l.length > 2 || w.c >= 60 || /^(a|I|to|of|in|on|at|be|do|go|le|la|un|et|il|y|à|de|du|el|en|es|lo|me|se|tu|ad|ut|zu|er|um|ab)$/i.test(w.t);
  });
  if (!words.length) return { cols: 0, rows: [], left: 0, right: 1 };
  const { rows, mh } = scanRows(words);
  const cuts = scanGutters(rows, mh, scan.w, scan.lines.cols);
  if (!cuts.length) { // eine Spalte: Trennzeichen in der Zeile
    const parts = rows.map((r) => splitVocabLine(r.words.map((w, i) => (i && w.x0 - r.words[i - 1].x1 > mh * 1.4 ? '   ' : i ? ' ' : '') + w.t).join('')) || [r.words.map((w) => w.t).join(' '), '']);
    return { cols: 2, rows: parts, left: 0, right: 1, ys: rows.map((r) => r.cy), mh };
  }
  const cols = cuts.length + 1;
  const table = rows.map((r) => {
    const cells = Array.from({ length: cols }, () => []);
    r.words.forEach((w) => { const cx = w.x0 + Math.min(mh, (w.x1 - w.x0) / 2); let c = 0; while (c < cuts.length && cx > cuts[c]) c++; cells[c].push(w.t); });
    return cells.map((c) => c.join(' '));
  });
  // Welche zwei Spalten sind Vokabel und Übersetzung? Nummern und Lautschrift zählen nicht, Beispielsätze sind lang
  const info = Array.from({ length: cols }, (_, c) => {
    const f = table.map((r) => cleanSide(r[c])).filter((t) => scanLetters(t).length > 1);
    return { c, n: f.length, letters: f.filter((t) => /\p{L}{2,}/u.test(t)).length, len: scanMedian(f.map((t) => t.length)), de: f.length ? f.reduce((n, t) => n + germanScore(t), 0) / f.length : 0, ph: table.filter((r) => /[[\]ʃʒθðŋəɪʊɔæˈ]/.test(r[c])).length };
  });
  const usable = info.filter((x) => x.letters >= Math.max(2, rows.length * 0.2) && (x.ph < 3 || x.n >= x.ph * 0.6));
  let left = 0, right = 1;
  if (usable.length >= 2) [left, right] = [usable[0].c, usable[1].c];
  return { cols, rows: table, left, right, ys: rows.map((r) => r.cy), mh, cuts, de: info.map((x) => x.de) };
}
// Vokabelseite lesen: erst alles, dann jede Spalte nochmal nur in ihrer Sprache (sonst wird aus „ä“ oft „a“ und aus „ö“ ein „ô“)
async function scanVocab(canvas, opts) {
  const { lang, onStatus = () => {} } = opts;
  const scan = await scanRead(canvas, opts), t = vocabTable(scan);
  if (lang === 'deu' || !t.cuts || Math.abs(t.de[t.left] - t.de[t.right]) < 0.25) return t;
  const german = t.de[t.left] > t.de[t.right] ? t.left : t.right, edge = [0, ...t.cuts, scan.w];
  const words = [];
  try {
    onStatus('Umlaute und Akzente werden geprüft …', 0.97);
    for (const c of [german, german === t.left ? t.right : t.left]) {
      const one = c === german ? 'deu' : lang, x0 = Math.max(0, Math.floor(edge[c])), x1 = Math.min(scan.w, Math.ceil(edge[c + 1])), w = x1 - x0;
      const d = new Uint8Array(w * scan.h);
      for (let y = 0; y < scan.h; y++) d.set(scan.g.d.subarray(y * scan.w + x0, y * scan.w + x1), y * w);
      await ocrWorker.reinitialize(one, 1); ocrWorkerLangs = one;
      const found = await ocrWords(ocrWorker, { d, w, h: scan.h }, 6);
      const had = scan.words.filter((v) => v.x0 >= x0 && v.x0 < x1);
      const ok = scanQuality(found) >= scanQuality(had) * 0.85;
      if (!ok) { words.push(...had); continue; }
      const plain = (x) => x.normalize('NFD').replace(/[^\p{L}\d]/gu, '').toLowerCase();
      found.map((v) => ({ ...v, x0: v.x0 + x0, x1: v.x1 + x0 })).forEach((v) => {
        const cy = (v.y0 + v.y1) / 2, old = had.find((o) => o.y0 < cy && o.y1 > cy && Math.abs(o.x0 - v.x0) < 12 && Math.abs(o.x1 - v.x1) < 12);
        // anderes Wort gelesen als beim ersten Mal: das sicherere nehmen. Nur Umlaute anders: dem zweiten Durchgang glauben
        words.push(old && plain(old.t) !== plain(v.t) && old.c > v.c + 6 ? old : v);
      });
    }
  } catch (e) { console.warn('Zweiter Durchgang', e); return t; }
  scan.words.forEach((v) => { const c = t.cuts.filter((x) => v.x0 >= x).length; if (c !== t.left && c !== t.right) words.push(v); });
  const t2 = vocabTable({ ...scan, words });
  return t2.cols === t.cols && vocabPairs(t2).filter(([q, a]) => q && a).length >= vocabPairs(t).filter(([q, a]) => q && a).length ? t2 : t;
}
function vocabPairs(t, left = t.left, right = t.right) {
  const gaps = (t.ys || []).slice(1).map((y, i) => y - t.ys[i]), usual = scanMedian(gaps);
  const out = [];
  let lastY = -1e9;
  t.rows.forEach((r, i) => {
    const q = cleanSide(r[left] || ''), a = cleanSide(r[right] || '');
    if (!/\p{L}{2,}|\d{2,}/u.test(`${q} ${a}`)) return;
    const y = t.ys ? t.ys[i] : 0, prev = out[out.length - 1], near = prev && y - lastY < Math.max(usual * 1.15, (t.mh || 20) * 2);
    // umgebrochene Zeilen gehören zur Karte darüber
    if (!q && prev && near) prev[1] = prev[1] ? `${prev[1]} ${a}` : a;
    else if (!a && prev && prev[1] && near && y - lastY < usual * 0.8) prev[0] = `${prev[0]} ${q}`;
    else out.push([q, a]);
    lastY = y;
  });
  // Überschriften und Seitenzahlen am Rand weglassen: stehen allein und haben kein Gegenstück
  const full = out.filter(([q, a]) => q && a).length;
  if (full >= 3) {
    if (/^(unit|lektion|lesson|unité|unidad|kapitel|chapter|leçon|vokabeln|vocabulary)\b/i.test(out[0][0])) out.shift();
    while (out.length && !(out[0][0] && out[0][1])) out.shift();
    while (out.length && !(out[out.length - 1][0] && out[out.length - 1][1])) out.pop();
  }
  return out;
}

/* ---------- Stundenplan: Fächer, Räume und Zeiten aus einem Foto oder Screenshot ---------- */
const SCAN_SUBJECTS = {
  Mathe: 'mathematik mathe math ma m', Deutsch: 'deutsch deu de d', Englisch: 'englisch engl eng en e', Französisch: 'französisch franz frz fra fr f',
  Latein: 'latein lat la l', Spanisch: 'spanisch span spa sn s', Italienisch: 'italienisch ital', Russisch: 'russisch russ', Bio: 'biologie bio bi b', Chemie: 'chemie che ch c',
  Physik: 'physik phy ph p', Geschichte: 'geschichte gesch ges ge g', Erdkunde: 'erdkunde erdk ek', Geografie: 'geografie geographie geogr geo gg', Politik: 'politik pol po pk pb gk gemeinschaftskunde',
  'Politik/Wirtschaft': 'politikwirtschaft powi pw wipo', Wirtschaft: 'wirtschaft wirt wi wbs awt', Sozialkunde: 'sozialkunde sowi soz sk sozialwissenschaften', Religion: 'religion reli rel re kr er ev kath evrel kathrel krel erel rk',
  Ethik: 'ethik eth et', Philosophie: 'philosophie phil pl', Kunst: 'kunst kun ku k bk', Musik: 'musik mus mu', Sport: 'sport spo sp spm spw', Informatik: 'informatik info inf if itg',
  Technik: 'technik tec te', NWT: 'nwt', Naturwissenschaften: 'naturwissenschaften nawi nw nt', Gesellschaftslehre: 'gesellschaftslehre gl gewi', Klassenrat: 'klassenrat klassenleiterstunde klr kls',
  Werken: 'werken werk wk', Hauswirtschaft: 'hauswirtschaft hawi', Theater: 'theater darstellendesspiel darstellenundgestalten dug ds', Astronomie: 'astronomie astro', Pädagogik: 'pädagogik päd erziehungswissenschaft ew', Arbeitslehre: 'arbeitslehre al wat', Förderunterricht: 'förderunterricht förder foerder fö', Lernzeit: 'lernzeit lz', AG: 'ag', Schwimmen: 'schwimmen schw',
};
function scanSubject(raw) {
  const t = raw.replace(/[^\p{L}/]/gu, '').replace(/\//g, ''), n = t.toLowerCase();
  if (!n || (n.length === 1 && t !== t.toUpperCase())) return null;
  const own = Object.keys(state.subjects);
  const mine = (canon) => own.find((s) => (SCAN_SUBJECTS[canon] || '').split(' ').includes(s.toLowerCase().replace(/[^\p{L}]/gu, ''))) || canon;
  const direct = own.find((s) => s.toLowerCase().replace(/[^\p{L}]/gu, '') === n);
  if (direct) return { name: direct, len: n.length };
  let best = null;
  for (const [canon, list] of Object.entries(SCAN_SUBJECTS)) for (const a of list.split(' ')) {
    if (a === n) return { name: mine(canon), len: n.length };
    if (a.length < 4 || n.length < 4 || Math.abs(a.length - n.length) > 2) continue;
    const e = editDistance(a, n) / a.length;
    if (e <= 0.3 && (!best || e < best.e)) best = { name: mine(canon), len: n.length, e };
  }
  return best;
}
const SCAN_DAYS = ['montag mo mon', 'dienstag di die', 'mittwoch mi mit', 'donnerstag do don', 'freitag fr fre', 'samstag sa sam'].map((x) => x.split(' '));
function scanDay(raw) {
  const n = raw.toLowerCase().replace(/[^\p{L}]/gu, '');
  if (n.length < 2) return -1;
  return SCAN_DAYS.findIndex((a) => a.includes(n) || (n.length > 4 && editDistance(a[0], n) <= 2));
}
const scanTimes = (t) => [...t.replace(/[oO]/g, '0').matchAll(/(?:^|\D)([01]?\d|2[0-3])[:.]([0-5]\d)(?!\d|\.)/g)].map((m) => `${m[1].padStart(2, '0')}:${m[2]}`);
// Ergebnis: { plan: { "tag-stunde": { subject, room, teacher, span } }, times: [{start,end}] | null, days, rows } oder null
function planFromScan(scan) {
  const words = scan.words.filter((w) => w.c > 20 && scanLetters(w.t)).map((w) => ({ ...w, cx: (w.x0 + w.x1) / 2, cy: (w.y0 + w.y1) / 2 }));
  const mh = scanMedian(words.filter((w) => scanLetters(w.t).length > 1).map((w) => w.y1 - w.y0)) || 20;
  // 1. Kopfzeile mit den Wochentagen
  const heads = words.map((w) => ({ ...w, d: scanDay(w.t) })).filter((w) => w.d >= 0);
  let head = [];
  heads.forEach((h) => { const row = []; heads.filter((x) => Math.abs(x.cy - h.cy) < mh * 1.6).forEach((x) => { if (!row.some((y) => y.d === x.d)) row.push(x); }); if (row.length > head.length) head = row; });
  let colAt, pitch, left, top;
  if (head.length >= 2) {
    const n = head.length, md = head.reduce((s, x) => s + x.d, 0) / n, mx = head.reduce((s, x) => s + x.cx, 0) / n;
    pitch = head.reduce((s, x) => s + (x.d - md) * (x.cx - mx), 0) / head.reduce((s, x) => s + (x.d - md) ** 2, 0);
    if (!(pitch > mh * 1.2)) return null;
    const x0 = mx - md * pitch;
    colAt = (x) => Math.round((x - x0) / pitch); left = x0 - pitch / 2; top = Math.max(...head.map((x) => x.y1));
  } else if (scan.lines.cols.length >= 6) { // Kopfzeile unlesbar, aber Linien da: die letzten fünf Spalten sind Mo–Fr
    const c = scan.lines.cols.slice(-6);
    pitch = (c[5] - c[0]) / 5; left = c[0]; top = scan.lines.rows[1] || 0;
    colAt = (x) => { let k = -1; while (k < 5 && x > c[k + 1]) k++; return k; };
  } else return null;
  const maxDay = Math.max(4, ...head.map((x) => x.d)), body = words.filter((w) => w.cy > top + mh * 0.2);
  // 2. Zeilen: Stundennummern oder Uhrzeiten am linken Rand
  const side = body.filter((w) => w.cx < left);
  const nums = [];
  side.filter((w) => /^\d{1,2}[.)]?$/.test(w.t) && parseInt(w.t, 10) <= 13).sort((a, b) => a.cy - b.cy).forEach((w) => { const n = parseInt(w.t, 10), p = nums[nums.length - 1]; if (!p || (n > p.n && w.cy - p.cy > mh)) nums.push({ n, cy: w.cy }); });
  const stamps = side.flatMap((w) => scanTimes(w.t).map((t, i) => ({ t, cy: w.cy, x: w.x0 + i }))).sort((a, b) => a.cy - b.cy || a.x - b.x);
  // gleiche Zeile: von links nach rechts
  for (let i = 1; i < stamps.length; i++) if (Math.abs(stamps[i].cy - stamps[i - 1].cy) < mh * 0.6 && stamps[i].x < stamps[i - 1].x) [stamps[i], stamps[i - 1]] = [stamps[i - 1], stamps[i]];
  const slots = [];
  for (let i = 0; i + 1 < stamps.length; i++) {
    const len = toMinutes(stamps[i + 1].t) - toMinutes(stamps[i].t);
    if (len >= 30 && len <= 100) { slots.push({ start: stamps[i].t, end: stamps[i + 1].t, cy: (stamps[i].cy + stamps[i + 1].cy) / 2 }); i++; }
  }
  // 3. Fächer mit ihrer Spalte, dazu Raum und Lehrkraft aus den Wörtern darunter
  const groups = [];
  for (let d = 0; d <= maxDay; d++) {
    const ws = body.filter((w) => w.cx >= left && colAt(w.cx) === d).sort((a, b) => a.cy - b.cy);
    const lines = [];
    ws.forEach((w) => { const l = lines[lines.length - 1]; if (l && Math.abs(l.cy - w.cy) < mh * 0.6) l.ws.push(w); else lines.push({ cy: w.cy, ws: [w] }); });
    let cur = null;
    lines.forEach((l) => {
      l.ws.sort((a, b) => a.x0 - b.x0);
      const y0 = Math.min(...l.ws.map((w) => w.y0)), y1 = Math.max(...l.ws.map((w) => w.y1));
      const near = cur && y0 - cur.y1 < mh * 1.6;
      const hits = l.ws.map((w) => ({ w, s: scanSubject(w.t) })).filter((x) => x.s && (x.s.len > 3 || (x.w.c > 58 && x.w.y1 - x.w.y0 > mh * 0.6 && x.w.y1 - x.w.y0 < mh * 1.7)) && !(/\d/.test(x.w.t) && x.s.len < 3));
      const top1 = hits.sort((a, b) => b.s.len - a.s.len)[0];
      // Kürzel direkt unter einem Fach ist eher die Lehrkraft als ein neues Fach
      if (top1 && !(near && top1.s.len < 4 && cur.lines < 3 && !cur.closed)) { cur = { d, subject: top1.s.name, y0, y1, lines: 1, extra: l.ws.filter((w) => w !== top1.w).map((w) => w.t) }; groups.push(cur); } else if (near) { cur.y1 = y1; cur.lines++; cur.extra.push(...l.ws.map((w) => w.t)); }
    });
  }
  if (groups.length < 3) return null;
  // 4. Zeilenmitten festlegen
  let rows = nums.length >= 3 ? nums.map((x) => ({ cy: x.cy, n: x.n })) : slots.length >= 3 ? slots.map((x) => ({ cy: x.cy })) : null;
  if (!rows) {
    const bands = scan.lines.rows.filter((y) => y > top - mh * 0.5);
    if (bands.length >= 4) rows = bands.slice(1).map((y, i) => ({ cy: (y + bands[i]) / 2, h: y - bands[i] })).filter((r) => r.h > mh * 1.3);
    else {
      rows = [];
      groups.map((g) => (g.y0 + g.y1) / 2).sort((a, b) => a - b).forEach((y) => { const r = rows[rows.length - 1]; if (r && y - r.last < mh * 1.6) { r.all.push(y); r.last = y; r.cy = scanMedian(r.all); } else rows.push({ cy: y, last: y, all: [y] }); });
    }
  } else if (rows[0].n != null) { // fehlende Nummern ergänzen (z. B. nicht erkannte 4)
    const full = [];
    rows.forEach((r, i) => { const p = rows[i - 1]; if (p) for (let k = p.n + 1; k < r.n; k++) full.push({ n: k, cy: p.cy + (r.cy - p.cy) * (k - p.n) / (r.n - p.n) }); full.push(r); });
    const step = (full[full.length - 1].cy - full[0].cy) / (full.length - 1);
    while (full[0].n > 1 && full[0].cy - step > top) full.unshift({ n: full[0].n - 1, cy: full[0].cy - step });
    const low = Math.max(...groups.map((g) => (g.y0 + g.y1) / 2));
    while (low > full[full.length - 1].cy + step * 0.6 && full.length < 13) full.push({ n: full[full.length - 1].n + 1, cy: full[full.length - 1].cy + step });
    rows = full;
  }
  rows = rows.slice(0, 13);
  const plan = {};
  groups.forEach((g) => {
    const cy = (g.y0 + g.y1) / 2;
    let r = 0; rows.forEach((x, i) => { if (Math.abs(x.cy - cy) < Math.abs(rows[r].cy - cy)) r = i; });
    const o = cy > rows[r].cy ? r + 1 : r - 1, dist = rows[o] ? Math.abs(cy - rows[r].cy) / Math.abs(rows[o].cy - rows[r].cy) : 0;
    g.r = r; g.double = dist > 0.32 && !!rows[o] ? Math.min(r, o) : null;
    if (Math.abs(cy - rows[r].cy) > (rows[o] ? Math.abs(rows[o].cy - rows[r].cy) : mh * 6)) g.skip = true;
  });
  groups.filter((g) => !g.skip).forEach((g) => {
    const first = g.double != null && !groups.some((x) => x !== g && x.d === g.d && (x.r === g.double || x.r === g.double + 1) && x.double == null) ? g.double : null;
    const key = `${g.d}-${first ?? g.r}`;
    if (plan[key]) return;
    const text = g.extra.join(' '), cell = { subject: g.subject, room: '', teacher: '' };
    const who = text.match(/\b(Herr|Frau|Hr|Fr)\b\.?\s*(\p{Lu}[\p{L}-]+)/u);
    if (who) cell.teacher = `${{ Herr: 'Hr.', Hr: 'Hr.', Frau: 'Fr.', Fr: 'Fr.' }[who[1]]} ${who[2]}`;
    const room = g.extra.map((t) => t.replace(/[()[\],;|]/g, '')).find((t) => /^(?=.*\d)[A-ZÄÖÜa-z]{0,4}[-.]?\d{1,4}([.-]\d{1,3})?[a-z]?$/.test(t) || /^(turn|sport)?halle$/i.test(t) || /^aula$/i.test(t));
    // „RO11“ ist „R011“ und „Nw2“ ist „NW2“
    if (room) cell.room = /\d/.test(room) ? room.replace(/([A-Z])[Oo]+(?=\d)|(\d)[Oo](?=\d)/g, (x, a, b) => `${a || b}0`).replace(/^[A-Za-zÄÖÜ]{2,3}(?=\d)/, (x) => x.toUpperCase()) : room;
    const short = !who && g.extra.find((t) => t !== room && /^\p{Lu}[\p{L}]{1,3}$/u.test(t));
    if (short && short !== g.subject) cell.teacher = short;
    if (first != null) cell.span = 2;
    plan[key] = cell;
  });
  const times = rows.map((r) => slots.find((s) => Math.abs(s.cy - r.cy) < mh * 2.2));
  const okTimes = slots.length === rows.length ? slots : times;
  return { plan, rows: rows.length, days: maxDay + 1, times: okTimes.every(Boolean) && okTimes.every((s, i) => !i || toMinutes(s.start) >= toMinutes(okTimes[i - 1].end)) ? okTimes.map((s) => ({ start: s.start, end: s.end })) : null };
}

/* ---------- Scan-Fenster: Foto wählen, zuschneiden, lesen ---------- */
const SCAN_ERRORS = {
  format: 'Dieses Bild kann ich nicht öffnen. Nimm ein Foto als JPG oder PNG oder mach einen Screenshot davon.',
  net: 'Die Texterkennung konnte nicht geladen werden. Beim ersten Mal brauchst du dafür Internet. Versuch es gleich nochmal.',
  empty: 'Ich konnte nichts Passendes erkennen. Zieh den Rahmen genau um den Text oder mach ein schärferes Foto mit mehr Licht.',
};
let scanJob = null;
const dlgScan = el('dialog', { id: 'dlg-scan', tabindex: '-1', 'aria-label': 'Scannen' });
document.body.append(dlgScan);
dlgScan.addEventListener('close', () => {
  // mitten im Lesen abgebrochen: Erkennung wirklich anhalten, sonst läuft sie weiter und kostet Akku
  if (scanJob && scanJob.busy && ocrWorker) { const w = ocrWorker; ocrWorker = null; ocrWorkerLangs = ''; w.terminate().catch(() => {}); }
  scanJob = null; dlgScan.replaceChildren();
});
function openScan(opts) {
  scanJob = { ...opts, canvas: null, quad: null, busy: false };
  scanPick();
  dlgScan.showModal(); dlgScan.focus();
}
function scanFrame(body, foot) {
  dlgScan.replaceChildren(
    el('header', { class: 'sc-top' }, el('button', { type: 'button', class: 'sc-x', 'aria-label': 'Schließen', onclick: () => dlgScan.close() }, uiIcon('x')), el('b', {}, scanJob.title)),
    el('div', { class: 'sc-body' }, body), ...(foot ? [el('footer', { class: 'sc-foot' }, foot)] : []));
}
function scanPick(error) {
  const job = scanJob;
  const input = (camera) => {
    const i = el('input', { type: 'file', accept: 'image/*', capture: camera ? 'environment' : null, hidden: true });
    i.addEventListener('change', async () => {
      if (!i.files[0]) return;
      try { job.canvas = await scanLoad(i.files[0]); if (scanJob === job) { job.quad = null; scanCrop(); } } catch (e) { if (scanJob === job) scanPick(SCAN_ERRORS[e.scan] || SCAN_ERRORS.format); }
    });
    return i;
  };
  const cam = input(true), lib = input(false);
  scanFrame([
    el('div', { class: 'sc-art', 'aria-hidden': 'true' }, scanArt()),
    error && el('p', { class: 'sc-error', role: 'alert' }, error),
    el('ul', { class: 'sc-tips' }, job.tips.map((t) => el('li', {}, uiIcon('check'), t))),
    cam, lib,
  ], [
    el('button', { type: 'button', class: 'btn primary', onclick: () => cam.click() }, uiIcon('camera'), ' Foto machen'),
    el('button', { type: 'button', class: 'btn', onclick: () => lib.click() }, uiIcon('image'), ' Bild auswählen'),
    el('p', { class: 'muted small' }, 'Dein Bild bleibt auf deinem Gerät.'),
  ]);
}
// kleine Zeichnung: Blatt mit zwei Spalten im Sucher
function scanArt() {
  const t = document.createElement('template');
  const lines = [0, 1, 2, 3, 4].map((i) => `<rect x="76" y="${62 + i * 17}" width="${[34, 26, 38, 22, 30][i]}" height="6" rx="3" class="a"/><rect x="128" y="${62 + i * 17}" width="${[30, 38, 24, 34, 28][i]}" height="6" rx="3" class="b"/>`).join('');
  t.innerHTML = `<svg viewBox="0 0 240 190"><g transform="rotate(-5 120 95)"><rect x="60" y="24" width="120" height="142" rx="8" class="p"/><rect x="76" y="40" width="58" height="8" rx="4" class="h"/><path d="M120 60v82" class="l"/>${lines}</g><path d="M34 46V26a10 10 0 0 1 10-10h20M176 16h20a10 10 0 0 1 10 10v20M206 144v20a10 10 0 0 1-10 10h-20M64 174H44a10 10 0 0 1-10-10v-20" class="f"/></svg>`;
  return t.content.firstChild;
}
function scanCrop(error) {
  const job = scanJob, c = job.canvas, NS = 'http://www.w3.org/2000/svg';
  const found = !job.quad && scanFindPage(scanGray(c));
  if (!job.quad) job.quad = found || [[0.02, 0.02], [0.98, 0.02], [0.98, 0.98], [0.02, 0.98]].map(([x, y]) => ({ x: x * c.width, y: y * c.height }));
  const q = job.quad;
  c.className = 'sc-img';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${c.width} ${c.height}`); svg.setAttribute('class', 'sc-svg');
  const shade = document.createElementNS(NS, 'path'), line = document.createElementNS(NS, 'path');
  shade.setAttribute('class', 'sc-shade'); shade.setAttribute('fill-rule', 'evenodd'); line.setAttribute('class', 'sc-line');
  svg.append(shade, line);
  const loupe = el('canvas', { class: 'sc-loupe', width: 220, height: 220, hidden: true });
  const names = ['oben links', 'oben rechts', 'unten rechts', 'unten links'];
  const knobs = q.map((p, i) => el('button', { type: 'button', class: 'sc-knob', 'aria-label': `Ecke ${names[i]}, mit Pfeiltasten verschieben` }));
  const stage = el('div', { class: 'sc-stage', style: `aspect-ratio:${c.width}/${c.height};--ar:${c.width / c.height}` }, c, svg, knobs, loupe);
  const draw = () => {
    const d = `M${q.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}Z`;
    shade.setAttribute('d', `M0 0H${c.width}V${c.height}H0Z${d}`); line.setAttribute('d', d);
    knobs.forEach((k, i) => { k.style.left = `${q[i].x / c.width * 100}%`; k.style.top = `${q[i].y / c.height * 100}%`; });
  };
  const zoom = (p) => {
    const x = loupe.getContext('2d'), r = Math.max(c.width, c.height) / 14;
    x.fillStyle = '#222'; x.fillRect(0, 0, 220, 220);
    x.drawImage(c, p.x - r, p.y - r, 2 * r, 2 * r, 0, 0, 220, 220);
    x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(110, 88); x.lineTo(110, 132); x.moveTo(88, 110); x.lineTo(132, 110); x.stroke();
    loupe.hidden = false; loupe.classList.toggle('right', p.x < c.width / 2);
  };
  const clamp = (p) => { p.x = Math.max(0, Math.min(c.width - 1, p.x)); p.y = Math.max(0, Math.min(c.height - 1, p.y)); };
  knobs.forEach((k, i) => {
    let grab = null;
    k.addEventListener('pointerdown', (e) => { e.preventDefault(); k.setPointerCapture(e.pointerId); grab = { x: e.clientX, y: e.clientY, px: q[i].x, py: q[i].y }; zoom(q[i]); });
    k.addEventListener('pointermove', (e) => {
      if (!grab) return;
      const f = c.width / stage.clientWidth;
      q[i].x = grab.px + (e.clientX - grab.x) * f; q[i].y = grab.py + (e.clientY - grab.y) * f;
      clamp(q[i]); draw(); zoom(q[i]);
    });
    ['pointerup', 'pointercancel'].forEach((n) => k.addEventListener(n, () => { grab = null; loupe.hidden = true; }));
    k.addEventListener('keydown', (e) => {
      const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!m) return;
      e.preventDefault(); q[i].x += m[0] * c.width / 100; q[i].y += m[1] * c.height / 100; clamp(q[i]); draw();
    });
  });
  draw();
  const langs = { eng: 'Englisch', fra: 'Französisch', lat: 'Latein', spa: 'Spanisch', deu: 'Nur Deutsch' };
  scanFrame([
    error ? el('p', { class: 'sc-error', role: 'alert' }, error) : el('p', { class: 'sc-hint' }, found ? 'Blatt gefunden. Passt der Rahmen? Zieh sonst die Ecken.' : 'Zieh die Ecken genau um den Text.'),
    el('div', { class: 'sc-fit' }, stage),
  ], [
    el('div', { class: 'sc-tools' },
      el('button', { type: 'button', class: 'btn', onclick: () => { job.canvas = scanTurn(c, 90); job.quad = null; scanCrop(); } }, uiIcon('rotate-ccw', 'flip'), ' Drehen'),
      el('button', { type: 'button', class: 'btn', onclick: () => { q.forEach((p, i) => { p.x = i === 0 || i === 3 ? 0 : c.width - 1; p.y = i < 2 ? 0 : c.height - 1; }); draw(); } }, 'Ganzes Bild'),
      el('button', { type: 'button', class: 'btn', onclick: () => scanPick() }, 'Neues Foto')),
    job.lang && el('label', { class: 'sc-lang' }, 'Sprache', el('select', { onchange: (e) => { job.lang = e.target.value; job.onLang?.(job.lang); } }, Object.entries(langs).map(([k, n]) => el('option', { value: k, selected: k === job.lang }, n)))),
    el('button', { type: 'button', class: 'btn primary', onclick: () => scanRun() }, uiIcon('scan-text'), ` ${job.action}`),
  ]);
}
async function scanRun() {
  const job = scanJob;
  job.busy = true;
  const text = el('p', { class: 'sc-status', role: 'status' }, 'Bild wird vorbereitet …'), bar = el('i', { style: 'width:3%' });
  const pic = document.createElement('canvas'), k = Math.min(1, 700 / Math.max(job.canvas.width, job.canvas.height));
  pic.width = job.canvas.width * k; pic.height = job.canvas.height * k; pic.getContext('2d').drawImage(job.canvas, 0, 0, pic.width, pic.height);
  scanFrame([el('div', { class: 'sc-reading' }, pic, el('span', { class: 'sc-beam' })), text, el('div', { class: 'ui-bar' }, bar), el('p', { class: 'muted small' }, 'Beim ersten Mal dauert es etwas länger, weil die Texterkennung geladen wird.')]);
  let far = 0;
  try {
    const result = await job.read(job.canvas, job.quad.map((p) => ({ ...p })), (t, p) => { far = Math.max(far, p); text.textContent = t; bar.style.width = `${Math.round(far * 100)}%`; }, job.lang);
    if (scanJob !== job) return;
    job.busy = false; dlgScan.close(); job.done(result);
  } catch (e) {
    if (scanJob !== job) return; // Fenster wurde geschlossen
    job.busy = false; console.error(e);
    scanCrop(SCAN_ERRORS[e.scan] || (navigator.onLine === false ? SCAN_ERRORS.net : 'Da ist etwas schiefgegangen. Versuch es nochmal.'));
  }
}

/* Karten hinzufügen: Foto, Liste oder einzeln, danach prüfen */
const dlgImport = $('#dlg-import');
let importDeck = null, importScan = false;
// Ein Scan im Monat ist gratis. Gezählt wird erst, wenn die gelesenen Karten gespeichert sind
const SCAN_FREI = 'schulplaner.scanfrei';
const scanBenutzt = () => MIT_PREMIUM && !hatPremium() && localStorage.getItem(SCAN_FREI) === todayIso().slice(0, 7);
function importStep(step) {
  $('#imp-start').hidden = step !== 'start';
  $('#imp-paste').hidden = step !== 'paste';
  $('#imp-review').hidden = step !== 'review';
  $('#imp-back').hidden = step === 'start';
  $('#imp-next').hidden = step !== 'paste';
  $('#imp-save').hidden = step !== 'review';
  $('#imp-title').textContent = { start: 'Karten hinzufügen', paste: 'Liste einfügen', review: 'Prüfen und korrigieren' }[step];
}
function langForDeck(deck) {
  const s = `${deck.front} ${deck.subject}`.toLowerCase();
  if (s.includes('franz')) return 'fra';
  if (s.includes('latein')) return 'lat';
  if (s.includes('span')) return 'spa';
  if (s.includes('engl')) return 'eng';
  return localStorage.getItem('schulplaner.ocrLang') || 'eng';
}
function openImport(deck) {
  importDeck = deck;
  $('#imp-lang').value = langForDeck(deck);
  $('#imp-text').value = '';
  $('#imp-front-h').textContent = deck.front || 'Vorderseite';
  $('#imp-back-h').textContent = deck.back || 'Rückseite';
  $('#imp-cols').hidden = true; $('#imp-more-photo').hidden = true;
  importScan = false;
  if (MIT_PREMIUM) $('#imp-photo-btn small').textContent = hatPremium() ? 'Gedruckte Liste oder Buchseite' : scanBenutzt() ? 'Für diesen Monat benutzt' : 'Gedruckte Liste oder Buchseite, 1 Mal im Monat gratis';
  importStep('start');
  dlgImport.showModal();
}
function reviewRow(q = '', a = '') {
  const row = el('div', { class: 'imp-row' },
    el('input', { value: q, class: 'q', autocomplete: 'off', autocapitalize: 'off' }),
    el('input', { value: a, class: 'a', autocomplete: 'off', autocapitalize: 'off' }),
    el('button', { type: 'button', class: 'row-del', 'aria-label': 'Zeile löschen', onclick: () => { row.remove(); updateImportCount(); } }, uiIcon('x')));
  row.addEventListener('input', updateImportCount);
  return row;
}
function updateImportCount() {
  const n = importPairs().length;
  $('#imp-save').textContent = n ? `${n} ${n === 1 ? 'Karte' : 'Karten'} speichern` : 'Speichern';
  $$('#imp-rows .imp-row').forEach((r) => {
    const q = $('.q', r).value.trim(), a = $('.a', r).value.trim();
    r.classList.toggle('incomplete', !!(q || a) && !(q && a));
  });
}
function showReview(pairs, hint) {
  $('#imp-rows').replaceChildren(...(pairs.length ? pairs : [['', ''], ['', ''], ['', '']]).map(([q, a]) => reviewRow(q, a)));
  $('#imp-hint').textContent = hint;
  importStep('review');
  updateImportCount();
}
function importPairs() {
  return $$('#imp-rows .imp-row').map((r) => [$('.q', r).value.trim(), $('.a', r).value.trim()]).filter(([q, a]) => q && a);
}
// Foto lesen. add = Karten der nächsten Seite an die Liste anhängen
function scanVocabPhoto(add = false) {
  const before = add ? importPairs() : [];
  openScan({
    title: 'Vokabeln scannen', action: 'Vokabeln lesen', lang: $('#imp-lang').value,
    tips: ['Nur gedruckte Listen, Handschrift klappt nicht zuverlässig', 'Von oben fotografieren, mit gutem Licht', 'Lieber eine Seite pro Foto'],
    onLang: (l) => { $('#imp-lang').value = l; localStorage.setItem('schulplaner.ocrLang', l); },
    read: async (canvas, quad, onStatus, lang) => {
      const table = await scanVocab(canvas, { lang, quad, onStatus });
      if (!vocabPairs(table).length) throw Object.assign(new Error('Kein Text'), { scan: 'empty' });
      return table;
    },
    done: (table) => {
      if (!dlgImport.open) return;
      importScan = true;
      const show = (l, r) => {
        const pairs = [...before, ...vocabPairs(table, l, r)], open = pairs.filter(([q, a]) => !(q && a)).length;
        showReview(pairs, `${pairs.length} Zeilen gelesen. Schau kurz drüber und verbessere Fehler.${open ? ` Bei ${open === 1 ? 'einer Zeile' : `${open} Zeilen`} fehlt noch eine Seite.` : ''}`);
        renderImportCols(table, l, r, show);
      };
      show(table.left, table.right);
      $('#imp-more-photo').hidden = false;
    },
  });
}
// Buchseiten haben oft drei Spalten (Wort, Übersetzung, Beispielsatz): hier wählt man, welche zählen
function renderImportCols(table, left, right, show) {
  const box = $('#imp-cols');
  box.hidden = table.cols < 3;
  if (box.hidden) return;
  const sample = (c) => table.rows.map((r) => cleanSide(r[c])).filter((t) => scanLetters(t).length > 1).slice(1, 4).join(', ') || 'leer';
  box.replaceChildren(el('p', { class: 'muted small' }, `Auf dem Foto sind ${table.cols} Spalten. Welche soll wohin?`),
    ...Array.from({ length: table.cols }, (_, c) => el('div', { class: 'imp-col' }, el('span', {}, sample(c)),
      el('div', { class: 'segmented' }, [['Vorne', left], ['Hinten', right]].map(([n, cur], side) => el('button', { type: 'button', class: cur === c ? 'active' : '',
        onclick: () => { let l = left, r = right; if (side) { if (c === l) l = r; r = c; } else { if (c === r) r = l; l = c; } show(l, r); } }, n))))));
}
$('#imp-photo-btn').addEventListener('click', () => {
  if (scanBenutzt()) premiumAuf('scan', 'Deinen Gratis-Scan für diesen Monat hast du schon benutzt. Karten eintippen kannst du immer.'); else scanVocabPhoto();
});
$('#imp-more-photo').addEventListener('click', () => scanVocabPhoto(true));
$('#imp-paste-btn').addEventListener('click', () => {
  if (MIT_PREMIUM) { premiumAuf('heft', '„Liste einfügen“ kommt mit KI wieder, dann klappt es auch bei unordentlichen Listen. Karten eintippen kannst du immer.'); return; }
  importStep('paste'); setTimeout(() => $('#imp-text').focus(), 50);
});
$('#imp-one-btn').addEventListener('click', () => { showReview([], 'Tippe die Vorderseite links und die Rückseite rechts ein. Enter springt weiter.'); setTimeout(() => $('#imp-rows .q').focus(), 50); });
$('#imp-lang').addEventListener('change', (e) => localStorage.setItem('schulplaner.ocrLang', e.target.value));
$('#imp-add-row').addEventListener('click', () => { const r = reviewRow(); $('#imp-rows').append(r); $('.q', r).focus(); });
$('#imp-swap').addEventListener('click', () => {
  $$('#imp-rows .imp-row').forEach((r) => { const q = $('.q', r), a = $('.a', r); [q.value, a.value] = [a.value, q.value]; });
});
// Enter in der Prüfliste: ins nächste Feld springen statt speichern
$('#imp-rows').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.isComposing) return;
  e.preventDefault(); e.stopPropagation();
  const inputs = $$('#imp-rows input');
  const i = inputs.indexOf(e.target);
  if (i === inputs.length - 1) $('#imp-add-row').click();
  else inputs[i + 1].focus();
});
setupDialog(dlgImport, (action) => {
  if (action === 'back') { $('#imp-cols').hidden = true; $('#imp-more-photo').hidden = true; importStep('start'); return false; }
  if (action === 'next') {
    const pairs = parseVocabText($('#imp-text').value);
    showReview(pairs, pairs.length ? `${pairs.length} Karten erkannt. Prüf kurz, ob alles stimmt.` : 'Keine Zeilen gefunden. Tippe die Karten hier ein.');
    return false;
  }
  if (action !== 'import') return;
  const pairs = importPairs();
  const deck = importDeck;
  if (!pairs.length) { toast('Keine vollständigen Karten'); return false; }
  pairs.forEach(([q, a]) => deck.cards.push({ id: uid(), q, a, box: 0, due: todayIso() }));
  if (importScan) localStorage.setItem(SCAN_FREI, todayIso().slice(0, 7));
  save(); render();
  toast(`${pairs.length} ${pairs.length === 1 ? 'Karte' : 'Karten'} gespeichert`);
});
