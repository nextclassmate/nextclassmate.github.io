/* ---------- Meine Schrift: Weitergeben ----------
   Kopieren als Bild ohne Papier und Export als GoodNotes-Datei mit echten, beweglichen Strichen.
   Alles entsteht auf dem Gerät. GoodNotes hat kein offizielles Dateiformat veröffentlicht. Der Aufbau folgt
   den MIT-Projekten natural-ink und goodnotes-codec (Lizenztexte: vendor/goodnotes-LICENSE.txt). */
(function () {
  /* --- Bausteine: Protobuf, LZ4-Block, ZIP, PDF --- */
  const enc = new TextEncoder();
  const bytes = (x) => (typeof x === 'string' ? enc.encode(x) : x);
  function join(...parts) {
    const list = parts.flat().map(bytes), out = new Uint8Array(list.reduce((n, p) => n + p.length, 0));
    let at = 0; for (const p of list) { out.set(p, at); at += p.length; }
    return out;
  }
  function varint(n) { const o = []; while (n > 127) { o.push((n % 128) | 128); n = Math.floor(n / 128); } o.push(n); return Uint8Array.from(o); }
  function pack(kinds, ...vals) { // u16, u32, f32 hintereinander, Little Endian
    const size = [...kinds].reduce((n, k) => n + (k === 'H' ? 2 : 4), 0), d = new DataView(new ArrayBuffer(size));
    let at = 0;
    [...kinds].forEach((k, i) => { if (k === 'H') { d.setUint16(at, vals[i], true); at += 2; } else { if (k === 'f') d.setFloat32(at, vals[i], true); else d.setUint32(at, vals[i], true); at += 4; } });
    return new Uint8Array(d.buffer);
  }
  const field = (n, v) => (typeof v === 'number' ? join(varint(n << 3), varint(v)) : join(varint((n << 3) | 2), varint(bytes(v).length), v));
  const float = (n, v) => join(varint((n << 3) | 5), pack('f', v));
  const record = (p) => join(varint(p.length), p);
  const clock = (n) => join(field(1, 1), field(2, n));
  const wrapped = (v) => join(field(1, v), field(2, clock(1)));
  const NONE = new Uint8Array(0);

  // Gültiger LZ4-Block ohne Kompression (das ZIP darum herum packt ohnehin), höchstens 32 KB je Stück
  function blob(body) {
    const out = [];
    for (let i = 0; i < body.length; i += 32768) {
      const raw = body.subarray(i, i + 32768), n = raw.length, rest = n - 15;
      const lz = n < 15 ? join(Uint8Array.of(n << 4), raw) : join(Uint8Array.of(0xf0), new Uint8Array(Math.floor(rest / 255)).fill(255), Uint8Array.of(rest % 255), raw);
      out.push('bv41', pack('II', n, lz.length), lz);
    }
    return join(out, 'bv4$');
  }
  let crcTable = null;
  function crc32(data) {
    crcTable = crcTable || Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
    let c = 0xffffffff; for (const b of data) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  async function deflate(data) {
    try { return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); } catch (e) { return null; } // ältere Browser: ungepackt
  }
  async function zip(files) {
    const local = [], central = []; let at = 0;
    const now = new Date(), day = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(), time = (now.getHours() << 11) | (now.getMinutes() << 5);
    for (const [name, raw] of Object.entries(files)) {
      const packed = raw.length > 200 ? await deflate(raw) : null, data = packed || raw, nm = enc.encode(name);
      const head = join(pack('HHHHH', 20, 0, packed ? 8 : 0, time, day), pack('IIIHH', crc32(raw), data.length, raw.length, nm.length, 0));
      const entry = join(pack('I', 0x04034b50), head, nm, data);
      central.push(join(pack('IH', 0x02014b50, 20), head, pack('HHHII', 0, 0, 0, 0, at), nm));
      local.push(entry); at += entry.length;
    }
    const dir = join(central);
    return join(local, dir, pack('IHHHHIIH', 0x06054b50, 0, 0, central.length, central.length, dir.length, at, 0));
  }

  const PT = 72 / 96; // Pixel der App -> Punkte
  // Das Papier als kleines PDF aus Linien: drawPaper zeichnet auf diese Fläche statt auf ein Canvas
  function paperPdf(g, paper) {
    const ops = [], r = (n) => +(n * PT).toFixed(2), rgb = (h) => [1, 3, 5].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');
    drawPaper({
      set fillStyle(c) { ops.push(`${rgb(c)} rg`); this.fill_ = rgb(c); }, set strokeStyle(c) { ops.push(`${rgb(c)} RG`); }, set lineWidth(w) { ops.push(`${r(w)} w`); },
      fillRect: (x, y, w, h) => ops.push(`${r(x)} ${r(y)} ${r(w)} ${r(h)} re f`),
      beginPath() {}, moveTo: (x, y) => ops.push(`${r(x)} ${r(y)} m`), lineTo: (x, y) => ops.push(`${r(x)} ${r(y)} l`), stroke: () => ops.push('S'),
      arc(x, y, d) { ops.pop(); ops.push(`${r(x - d * 0.85)} ${r(y - d * 0.85)} ${r(d * 1.7)} ${r(d * 1.7)} re`); }, // Punktraster
      fill: () => ops.push('f'),
    }, g, paper);
    const w = r(g.w), h = r(g.h), cs = `1 0 0 -1 0 ${h} cm\n${ops.join('\n')}`;
    const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Count 1 /Kids [3 0 R] >>', `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << >> /Contents 4 0 R >>`, `<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`];
    let out = '%PDF-1.4\n'; const offs = [];
    objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const x = out.length;
    out += `xref\n0 5\n0000000000 65535 f \n${offs.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
    return enc.encode(out);
  }

  /* --- Striche statt Pixel einsammeln --- */
  function recorder() {
    const none = () => {};
    return { strokes: [], missing: 0, record(pts, width, style, marker) { this.strokes.push({ pts, width, color: style, marker }); }, fillText() { this.missing++; }, save: none, restore: none, translate: none, transform: none };
  }
  // Ein Strich als GoodNotes-Kugelschreiber: eine Breite je Strich, Bögen statt vieler kurzer Geraden
  function encodeStroke(s, id, n, schema) {
    let p = s.pts.map(([x, y]) => [x * PT, y * PT]);
    p = p.filter((q, i) => { if (!i || i === p.length - 1) return true; const l = p.keep || p[0]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) < 0.8) return false; p.keep = q; return true; });
    // i-Punkte als winziger Kringel, damit sie sicher sichtbar sind und das Lasso sie greift
    if (p.length === 1) { const [x, y] = p[0], r = s.width * PT * 0.18; p = [[x + r, y], [x, y + r], [x - r, y], [x, y - r], [x + r, y]]; }
    const segs = [];
    for (let i = 1; i < p.length; i++) {
      const last = i === p.length - 1, a = p[i], b = p[i + 1];
      if (p.length === 2) segs.push([(p[0][0] + a[0]) / 2, (p[0][1] + a[1]) / 2, a[0], a[1]]);
      else if (i < p.length - 2) segs.push([a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      else if (!last) segs.push([a[0], a[1], b[0], b[1]]);
    }
    const fmt = 'vuA(v)A(S(uu))A(S(uuuu))vA(f)\0';
    const vals = join(pack('HfI', 2, s.width * PT, segs.length + 1), pack('H'.repeat(segs.length + 1), 0, ...segs.map(() => 1)), pack('Iff', 1, ...p[0]),
      pack('I', segs.length), segs.map((q) => pack('ffff', ...q)), pack('HI', 1, 0));
    const tpl = join('tpl\0', pack('I', 8 + fmt.length + vals.length), fmt, vals);
    const rgba = join([1, 3, 5].map((at, i) => float(i + 1, parseInt(s.color.slice(at, at + 2), 16) / 255)), float(4, s.marker ? 0.6 : 1));
    const meta = join(field(1, id), field(2, clock(n)), field(8, 1), field(9, n), field(14, 1), field(16, schema));
    const ink = join(field(1, id), field(2, blob(tpl)), field(4, rgba), s.marker ? field(5, 1) : NONE, field(6, NONE), field(7, field(1, clock(n))), field(9, NONE), field(15, clock(n)), field(20, NONE), field(21, schema));
    return join(record(meta), record(field(7, ink)));
  }
  function uuid() {
    const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    return b;
  }
  const idText = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5').toUpperCase();
  const newId = () => idText(uuid());

  async function buildGoodnotes(title, onPage) {
    const S = 24, { g, pages, o } = fontPagesLayout(), doc = newId();
    const w = g.w * PT, h = g.h * PT, paper = paperPdf(g, o.paper), files = { 'schema.pb': field(1, S), 'document.info.pb': NONE, 'index.search.pb': NONE };
    const notes = [], atts = [], events = [record(join(field(1, doc), field(30, join(field(1, doc), field(2, wrapped(title)), field(6, wrapped(w > h ? 'L' : 'P')), field(9, 'auto'), field(11, newId()), field(13, 1), field(14, 1), field(20, S)))))];
    let missing = 0, total = 0;
    const event = (id, n, body) => events.push(record(join(field(1, id), field(n, body))));
    // Ein Papier für alle Seiten
    const att = newId(), layer = newId();
    files[`attachments/${att}`] = paper;
    atts.push(record(join(field(1, att), field(2, `attachments/${att}`))));
    event(att, 6, join(field(1, att), field(2, att), field(5, paper.length), field(6, doc), field(11, newId()), field(12, clock(1)), field(14, 1), field(15, 1), field(16, S)));
    event(layer, 2, join(field(1, doc), field(2, layer), field(4, att), field(5, 1), field(6, 1), field(8, join(float(1, w), float(2, h))), field(9, 'NextClassmate'), field(11, newId()), field(15, 1), field(16, 1), field(21, S)));
    for (let i = 0; i < pages.length; i++) {
      onPage?.(i, pages.length);
      const rec = recorder();
      paintLines(rec, pages[i], o, { size: g.size, lineH: g.lineH, left: g.left, top: g.top, lineW: g.w - g.left - g.right, seed: i });
      missing += rec.missing; total += rec.strokes.length;
      // die Striche einer Seite liegen unter der Seiten-Kennung + 1
      const pid = uuid(); pid[15] &= 254; const nid = pid.slice(); nid[15] |= 1;
      const page = idText(pid), note = idText(nid);
      event(page, 54, join(field(1, doc), field(2, page), field(3, wrapped(layer)), field(4, wrapped(`A${String(i).padStart(6, '0')}`)), field(11, newId()), field(13, 1), field(14, 1), field(15, S)));
      notes.push(record(join(field(1, note), field(2, `notes/${note}`))));
      files[`notes/${note}`] = join(rec.strokes.map((s, n) => encodeStroke(s, newId(), n + 1, S)));
      await new Promise((r) => setTimeout(r)); // Oberfläche bleibt bedienbar
    }
    files['index.notes.pb'] = join(notes); files['index.attachments.pb'] = join(atts); files['index.events.pb'] = join(events);
    const thumb = paintFontPage(document.createElement('canvas'), g, pages[0], o, 0.5, 0);
    files['thumbnail.jpg'] = new Uint8Array(await (await canvasBlob(thumb, 'image/jpeg', 0.85)).arrayBuffer());
    return { blob: new Blob([await zip(files)], { type: 'application/octet-stream' }), missing, total };
  }

  /* --- Bild ohne Papier --- */
  // Nur die Schrift, knapp zugeschnitten, Hintergrund durchsichtig
  function inkImage(i) {
    const { g, pages, o } = fontPagesLayout(), rec = recorder();
    const geo = { size: g.size, lineH: g.lineH, left: g.left, top: g.top, lineW: g.w - g.left - g.right, seed: i };
    paintLines(rec, pages[i], o, geo);
    let x0 = g.w, y0 = g.h, x1 = 0, y1 = 0;
    for (const s of rec.strokes) for (const [x, y] of s.pts) { const r = s.width; x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
    if (rec.missing || x1 <= x0) { x0 = Math.min(x0, g.left); x1 = g.w - g.right / 2; y0 = Math.min(y0, g.top); y1 = Math.max(y1, Math.min(g.h, g.top + (pages[i].length + 0.4) * g.lineH)); } // Emojis kommen aus der Systemschrift
    x0 -= 4; y0 -= 4; x1 += 4; y1 += 4;
    const k = Math.min(3, Math.sqrt(12e6 / ((x1 - x0) * (y1 - y0)))), c = document.createElement('canvas');
    c.width = Math.ceil((x1 - x0) * k); c.height = Math.ceil((y1 - y0) * k);
    const ctx = c.getContext('2d');
    ctx.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    paintLines(ctx, pages[i], o, geo);
    return c;
  }
  // Blatt, das gerade am meisten zu sehen ist
  function pageInView() {
    let best = 0, most = -1;
    [...$('#font-pages-wrap').children].forEach((c, i) => { const r = c.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if (v > most) { most = v; best = i; } });
    return best;
  }
  const hasText = () => { if ($('#font-text').value.trim()) return true; toast('Schreib oder füge erst einen Text ein'); return false; };
  async function copyInk() {
    if (!hasText()) return;
    const i = pageInView(), n = fontPagesLayout().pages.length;
    try {
      // Safari verlangt den Aufruf direkt beim Tippen, deshalb bekommt es das Bild als Versprechen
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': canvasBlob(inkImage(i), 'image/png') })]);
      buzz?.(10); toast(n > 1 ? `Seite ${i + 1} von ${n} kopiert. In GoodNotes lange tippen, dann „Einsetzen“` : 'Kopiert. In GoodNotes lange tippen, dann „Einsetzen“');
    } catch (e) { toast('Kopieren hat nicht geklappt. Nimm „Teilen“ und dann „Nur die Schrift“'); }
  }

  const dlg = $('#font-share'), wait = $('#font-share-wait');
  const run = (id, fail, fn) => $(id).addEventListener('click', async () => {
    if (!hasText()) return;
    $$('button', dlg).forEach((b) => { b.disabled = true; });
    try { await fn((i, n) => { wait.textContent = n > 3 ? `Seite ${i + 1} von ${n}` : ''; }); buzz?.(10); } catch (e) { toast(fail); }
    dlg.close();
    $$('button', dlg).forEach((b) => { b.disabled = false; }); wait.textContent = '';
  });
  const docTitle = () => (cleanText($('#font-text').value).split('\n').map((l) => l.replace(/^#+\s*|^[-•*]\s+|\*\*|==/g, '').trim()).find(Boolean) || 'Meine Schrift').slice(0, 60);
  $('#font-copy').addEventListener('click', copyInk);
  $('#font-share-open').addEventListener('click', () => { if (hasText()) dlg.showModal(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  async function shareGoodnotes(step) {
    const title = docTitle(), { blob: file, missing } = await buildGoodnotes(title, step);
    await shareOrDownload(file, `${title.replace(/[–—]/g, '-').replace(/[^\p{L}\d ()&+,-]+/gu, ' ').replace(/\s+/g, ' ').trim() || 'Meine Schrift'}.goodnotes`, title);
    if (missing) toast(`${missing === 1 ? 'Ein Zeichen fehlt' : `${missing} Zeichen fehlen`} in der Datei, zum Beispiel Emojis`);
  }
  run('#font-goodnotes', 'GoodNotes-Datei konnte nicht erstellt werden', shareGoodnotes);

  /* ---------- Karte über dem Blatt: rüberziehen oder öffnen ---------- */
  // Der Browser gibt beim Ziehen das Bild so weiter, wie es ist, also mit durchsichtigem Hintergrund.
  // Striche oder Dateien kann eine Web-App nicht ziehen, dafür ist der Knopf da.
  const phone = /iPhone|iPod|Android.*Mobile/.test(navigator.userAgent);
  const dragImg = $('#font-drag-img'), openBtn = $('#font-gn-open');
  let dragPage = 0, dragTimer = 0, dragUrl = '', dragRun = 0;
  async function drawDrag() {
    const my = ++dragRun, n = fontPagesLayout().pages.length;
    dragPage = Math.min(dragPage, n - 1);
    $('#font-drag-nav').hidden = n < 2;
    $('#font-drag-page').textContent = `Seite ${dragPage + 1} von ${n}`;
    $('#font-drag-prev').disabled = dragPage === 0; $('#font-drag-next').disabled = dragPage === n - 1;
    const blob = await canvasBlob(inkImage(dragPage), 'image/png');
    if (my !== dragRun) return;
    const old = dragUrl;
    dragImg.src = dragUrl = URL.createObjectURL(blob);
    if (old) URL.revokeObjectURL(old);
    dragImg.classList.remove('old');
  }
  window.fontRendered = () => {
    const on = !!$('#font-text').value.trim();
    $('#font-gn').hidden = !on; $('#font-drag').hidden = phone;
    clearTimeout(dragTimer); dragRun++;
    if (!on || phone) return;
    dragImg.classList.add('old'); // solange lässt sich kein veraltetes Bild ziehen
    dragTimer = setTimeout(drawDrag, 500);
  };
  const turn = (d) => { dragPage += d; dragImg.classList.add('old'); drawDrag(); };
  $('#font-drag-prev').addEventListener('click', () => turn(-1));
  $('#font-drag-next').addEventListener('click', () => turn(1));
  openBtn.addEventListener('click', async () => {
    const label = openBtn.textContent;
    openBtn.disabled = true;
    try { await shareGoodnotes((i, n) => { if (n > 3) openBtn.textContent = `Seite ${i + 1} von ${n}`; }); buzz?.(10); } catch (e) { toast('GoodNotes-Datei konnte nicht erstellt werden'); }
    openBtn.disabled = false; openBtn.textContent = label;
  });

  run('#font-ink', 'Bild konnte nicht erstellt werden', async (step) => {
    const n = fontPagesLayout().pages.length, list = [];
    for (let i = 0; i < n; i++) { step(i, n); list.push(await canvasBlob(inkImage(i), 'image/png')); }
    await shareOrDownload(list, 'meine-schrift-ohne-papier.png', 'Meine Schrift');
  });

  if (currentView === 'font') window.fontRendered();
  window.buildGoodnotes = buildGoodnotes; window.inkImage = inkImage;
})();
