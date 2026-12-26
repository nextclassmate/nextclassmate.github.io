/* NextClassmate – Noten-Bericht als PDF (Premium). Die Seiten entstehen als Liste einfacher Zeichenbefehle: Daraus wird
   im Fenster die Vorschau (SVG) und beim Speichern ein echtes PDF mit auswählbarem Text. Nichts davon verlässt das Gerät.
   Schrift: Inter als TTF (vendor/fonts/bericht-*.ttf), weil ein PDF keine woff2 einbetten kann. */
'use strict';

/* ---------- Schrift lesen: Buchstabe zu Zeichennummer und Breite ---------- */
let nbSchrift = null;
function nbTtf(buf) {
  const d = new DataView(buf), t = {};
  for (let i = 0; i < d.getUint16(4); i++) { const o = 12 + i * 16; t[String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3))] = d.getUint32(o + 8); }
  const em = d.getUint16(t.head + 18), k = 1000 / em, nH = d.getUint16(t.hhea + 34), anzahl = d.getUint16(t.maxp + 4);
  const breite = Array.from({ length: anzahl }, (_, g) => Math.round(d.getUint16(t.hmtx + Math.min(g, nH - 1) * 4) * k));
  const cmap = new Map();
  for (let i = 0; i < d.getUint16(t.cmap + 2); i++) {
    const s = t.cmap + d.getUint32(t.cmap + 8 + i * 8); if (d.getUint16(s) !== 4) continue;
    const n = d.getUint16(s + 6) / 2, ende = s + 14, start = ende + n * 2 + 2, delta = start + n * 2, bereich = delta + n * 2;
    for (let j = 0; j < n; j++) for (let c = d.getUint16(start + j * 2); c <= d.getUint16(ende + j * 2) && c < 0xffff; c++) {
      const r = d.getUint16(bereich + j * 2), roh = r ? d.getUint16(bereich + j * 2 + r + (c - d.getUint16(start + j * 2)) * 2) : c, g = r && !roh ? 0 : (roh + d.getUint16(delta + j * 2)) & 0xffff;
      if (g) cmap.set(c, g);
    }
  }
  return { bytes: new Uint8Array(buf), cmap, breite, box: [0, 1, 2, 3].map((i) => Math.round(d.getInt16(t.head + 36 + i * 2) * k)), hoch: Math.round(d.getInt16(t.hhea + 4) * k), tief: Math.round(d.getInt16(t.hhea + 6) * k) };
}
async function nbLaden() {
  if (nbSchrift) return nbSchrift;
  const [normal, fett] = await Promise.all(['400', '700'].map(async (w) => {
    const r = await fetch(`vendor/fonts/bericht-${w}.ttf`); if (!r.ok) throw new Error(`Schrift ${w}: ${r.status}`);
    const buf = await r.arrayBuffer(), f = new FontFace('NC Bericht', buf, { weight: w }); document.fonts.add(await f.load());
    return nbTtf(buf);
  }));
  return (nbSchrift = { normal, fett, logo: await nbLogoLaden() });
}
// Das M.O.L-DOC-Logo als Graustufen auf Weiß, so kommt es ohne Transparenz ins PDF
const NB_LOGO = 'img/marke/moldoc-bericht.webp';
async function nbLogoLaden() {
  const bild = new Image(); bild.src = NB_LOGO; await bild.decode();
  const c = document.createElement('canvas'), w = (c.width = bild.naturalWidth), h = (c.height = bild.naturalHeight), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(bild, 0, 0);
  const p = x.getImageData(0, 0, w, h).data, grau = new Uint8Array(w * h); for (let i = 0; i < grau.length; i++) grau[i] = p[i * 4 + 1];
  return { w, h, grau };
}
// Zeichen, die es in der Schrift nicht gibt, ohne Akzent versuchen und sonst weglassen
const nbText = (s, f) => [...String(s).normalize('NFC').replace(/\s/g, ' ')].map((c) => (f.cmap.has(c.codePointAt(0)) ? c : [...c.normalize('NFD')].filter((x) => f.cmap.has(x.codePointAt(0)) && !/\p{M}/u.test(x)).join(''))).join('').replace(/ {2,}/g, ' ').trim();
const nbBreite = (s, gr, f) => [...s].reduce((n, c) => n + f.breite[f.cmap.get(c.codePointAt(0))], 0) * gr / 1000;

/* ---------- Seiten aufbauen (A4 in Punkt, y zählt von oben) ---------- */
const NB_W = 595, NB_H = 842, NB_R = 48;
const NB_ZEITEN = [['jahr', 'Schuljahr'], ['halb', 'Halbjahr'], ['alles', 'Alles']];
// Das Schuljahr beginnt am 1. August, das zweite Halbjahr am 1. Februar
function nbZeit(art, heute = new Date()) {
  const m = heute.getMonth(), j = heute.getFullYear() - (m < 7 ? 1 : 0), jahr = `${j}/${String(j + 1).slice(2)}`;
  if (art === 'alles') return { ab: '', bis: '9999', text: 'Alle Noten' };
  if (art === 'jahr') return { ab: `${j}-08-01`, bis: `${j + 1}-07-31`, text: `Schuljahr ${jahr}` };
  const zwei = m >= 1 && m < 7;
  return zwei ? { ab: `${j + 1}-02-01`, bis: `${j + 1}-07-31`, text: `2. Halbjahr ${jahr}` } : { ab: `${j}-08-01`, bis: `${j + 1}-01-31`, text: `1. Halbjahr ${jahr}` };
}
function nbDaten(art) {
  const scale = gradeScale(), z = nbZeit(art), noten = state.grades.filter((g) => (g.scale || 'noten') === scale && (art === 'alles' || (g.date && g.date >= z.ab && g.date <= z.bis)));
  const faecher = gradeSubjects().map((name) => ({ ...subjectAverage(name, noten), name })).filter((a) => a.avg != null);
  const tage = [...new Set(noten.map((g) => g.date).filter(Boolean))].sort();
  const verlauf = tage.map((d) => { const bis = noten.filter((g) => !g.date || g.date <= d); return { d, n: mean(faecher.map((f) => subjectAverage(f.name, bis).avg).filter((x) => x != null)) }; });
  return { scale, zeit: z, noten, faecher, alle: mean(faecher.map((f) => f.avg)), verlauf };
}
function nbSeiten({ zeit, name, einzeln, mitVerlauf }, F) {
  const D = nbDaten(zeit), punkte = D.scale === 'punkte', seiten = [];
  const TINTE = '#17191c', GRAU = '#5d636b', LINIE = '#d9dce1', BLAU = '#1b3fdb', X2 = NB_W - NB_R;
  let s, y;
  const text = (x, yy, t, { gr = 10, fett = false, farbe = TINTE, rechts = false, max = 0 } = {}) => {
    const f = fett ? F.fett : F.normal; let v = nbText(t, f);
    if (max && nbBreite(v, gr, f) > max) { while (v && nbBreite(`${v}…`, gr, f) > max) v = v.slice(0, -1); v = `${v.trim()}…`; }
    if (v) s.push({ t: 'text', x: rechts ? x - nbBreite(v, gr, f) : x, y: yy, s: v, gr, fett, farbe });
    return nbBreite(v, gr, f);
  };
  const absatz = (t, breite, stil) => { // bricht um und rückt y weiter
    let z = ''; const f = F.normal;
    for (const w of [...nbText(t, f).split(' '), null]) {
      if (w === null || (z && nbBreite(`${z} ${w}`, stil.gr, f) > breite)) { text(NB_R, y, z, stil); y += stil.gr * 1.45; z = w || ''; } else z = z ? `${z} ${w}` : w;
    }
  };
  const linie = (yy, farbe = LINIE, d = 0.6) => s.push({ t: 'linie', p: [[NB_R, yy], [X2, yy]], farbe, d });
  const neueSeite = () => { s = []; seiten.push(s); y = NB_R + 10; };
  const platz = (h, kopf) => { if (y + h > NB_H - 74) { neueSeite(); if (kopf) kopf(); return true; } return false; };
  const datum = (d) => (d ? d.split('-').reverse().join('.') : '');

  neueSeite();
  text(NB_R, y, 'NextClassmate', { gr: 11, fett: true, farbe: BLAU }); s.push({ t: 'logo', x: X2 - 88, y: NB_R - 4, b: 88, h: 88 * F.logo.h / F.logo.w });
  y += 44; text(NB_R, y, 'Noten-Bericht', { gr: 28, fett: true });
  const st = state.profile || {}, klasse = st.grade ? (gradeLevels(st.school).label === 'Klasse' ? `Klasse ${st.grade}` : gradeLevels(st.school).unit(st.grade)) : '';
  y += 20; text(NB_R, y, [name, klasse, D.zeit.text].filter(Boolean).join('  ·  '), { gr: 11.5, farbe: GRAU, max: X2 - NB_R - 120 }); text(X2, y, `Erstellt am ${datum(todayIso())}`, { gr: 9.5, farbe: GRAU, rechts: true });
  y += 24; linie(y, TINTE, 1);

  /* Schnitt und Verlauf */
  const oben = y; y += 62;
  text(NB_R, y, fmtAvg(D.alle, D.scale), { gr: 48, fett: true });
  text(NB_R, y + 20, `${punkte ? 'Punkteschnitt' : 'Schnitt'} aus ${D.faecher.length} ${D.faecher.length === 1 ? 'Fach' : 'Fächern'}`, { gr: 10.5, farbe: GRAU });
  text(NB_R, y + 35, `${D.noten.length} ${D.noten.length === 1 ? 'Note' : 'Noten'}`, { gr: 10.5, farbe: GRAU });
  if (mitVerlauf && D.verlauf.length > 1) {
    const L = 262, R = X2 - 6, T = oben + 34, B = oben + 104, n = D.verlauf.map((v) => v.n);
    let lo = Math.floor(Math.min(...n)), hi = Math.ceil(Math.max(...n)); if (hi === lo) hi++;
    const schritt = Math.max(1, Math.ceil((hi - lo) / 3)); hi = lo + Math.ceil((hi - lo) / schritt) * schritt;
    const t0 = parseIso(D.verlauf[0].d), ganz = Math.max(1, parseIso(D.verlauf.at(-1).d) - t0), Y = (v) => T + (punkte ? hi - v : v - lo) / (hi - lo) * (B - T);
    text(L - 14, oben + 18, 'So hat sich der Schnitt entwickelt', { gr: 9.5, farbe: GRAU });
    for (let v = lo; v <= hi; v += schritt) { s.push({ t: 'linie', p: [[L, Y(v)], [X2, Y(v)]], farbe: LINIE, d: 0.6 }); text(L - 6, Y(v) + 3, String(v), { gr: 8.5, farbe: GRAU, rechts: true }); }
    const p = D.verlauf.map((v) => [L + (parseIso(v.d) - t0) / ganz * (R - L), Y(v.n)]);
    s.push({ t: 'linie', p, farbe: BLAU, d: 2 }, { t: 'kreis', x: p.at(-1)[0], y: p.at(-1)[1], r: 3.6, farbe: BLAU });
    text(L, B + 15, datum(D.verlauf[0].d), { gr: 8.5, farbe: GRAU }); text(X2, B + 15, datum(D.verlauf.at(-1).d), { gr: 8.5, farbe: GRAU, rechts: true });
  }
  y = oben + 150;

  /* Fächer */
  const kopfF = () => { text(NB_R, y, 'Fach', { gr: 9, farbe: GRAU }); for (const [x, t] of [[290, 'Schriftlich'], [360, 'Mündlich'], [416, 'Anzahl']]) text(x, y, t, { gr: 9, farbe: GRAU, rechts: true }); text(436, y, 'Zuletzt', { gr: 9, farbe: GRAU }); text(X2, y, 'Schnitt', { gr: 9, farbe: GRAU, rechts: true }); y += 7; linie(y); };
  text(NB_R, y, 'Fächer', { gr: 15, fett: true }); y += 22; kopfF();
  for (const a of D.faecher) {
    platz(25, kopfF); y += 17; const farbe = /^#[0-9a-f]{6}$/i.test(subjectColor(a.name)) ? subjectColor(a.name) : GRAU;
    s.push({ t: 'kreis', x: NB_R + 4, y: y - 3.8, r: 3.6, farbe }); text(NB_R + 16, y, a.name, { gr: 11, fett: true, max: 160 });
    text(290, y, fmtAvg(a.s, D.scale), { gr: 11, rechts: true }); text(360, y, fmtAvg(a.m, D.scale), { gr: 11, rechts: true }); text(416, y, String(a.count), { gr: 11, rechts: true });
    text(436, y, a.count < 2 ? '' : { 1: 'besser', 0: 'gleich', '-1': 'schwächer' }[gradeTrend(a.grades, D.scale)], { gr: 10, farbe: GRAU });
    text(X2, y, fmtAvg(a.avg, D.scale), { gr: 12, fett: true, rechts: true }); y += 8; linie(y);
  }
  const eigen = D.faecher.filter((a) => weightFor(a.name) !== state.gradeSettings.weight).map((a) => `${a.name} ${weightFor(a.name)} % und ${100 - weightFor(a.name)} %`);
  platz(40); y += 17; absatz(`Schriftlich zählt ${state.gradeSettings.weight} %, mündlich ${100 - state.gradeSettings.weight} %.${eigen.length ? ` Anders bei: ${eigen.join(', ')}.` : ''} „Zuletzt“ vergleicht die neueste Note mit den Noten davor.`, X2 - NB_R, { gr: 9, farbe: GRAU });

  /* Jede Note einzeln */
  if (einzeln) {
    const kopfN = () => { for (const [x, t] of [[NB_R, 'Fach'], [170, 'Datum'], [240, 'Art'], [312, 'Wofür']]) text(x, y, t, { gr: 9, farbe: GRAU }); text(X2, y, punkte ? 'Punkte' : 'Note', { gr: 9, farbe: GRAU, rechts: true }); y += 7; linie(y); };
    if (!platz(100)) y += 22;
    text(NB_R, y, 'Alle Noten', { gr: 15, fett: true }); y += 22; kopfN();
    for (const a of D.faecher) a.grades.slice().sort((p, q) => (p.date || '').localeCompare(q.date || '')).forEach((g, i, l) => {
      const neu = platz(22, kopfN); y += 14.5;
      if (!i || neu) text(NB_R, y, a.name, { gr: 10, fett: true, max: 112 });
      text(170, y, datum(g.date), { gr: 10, farbe: GRAU }); text(240, y, g.kind === 'schriftlich' ? 'schriftlich' : 'mündlich', { gr: 10, farbe: GRAU }); if (g.label) text(312, y, g.label, { gr: 10, max: 190 });
      text(X2, y, String(g.value), { gr: 10.5, fett: true, rechts: true }); y += 6.5;
      if (i === l.length - 1) linie(y);
    });
  }
  seiten.forEach((x, i) => {
    s = x; linie(NB_H - 56); text(NB_R, NB_H - 40, 'Selbst in NextClassmate eingetragen. Das ist kein Zeugnis.', { gr: 9, farbe: GRAU });
    if (seiten.length > 1) text(X2, NB_H - 40, `Seite ${i + 1} von ${seiten.length}`, { gr: 9, farbe: GRAU, rechts: true });
  });
  return seiten;
}

/* ---------- Ausgabe ---------- */
function nbSvg(seite) {
  const z = (n) => +n.toFixed(2);
  return `<svg viewBox="0 0 ${NB_W} ${NB_H}" role="img" aria-label="Vorschau vom Bericht">${seite.map((o) => (o.t === 'text' ? `<text x="${z(o.x)}" y="${z(o.y)}" font-size="${o.gr}" font-weight="${o.fett ? 700 : 400}" fill="${o.farbe}">${escapeHtml(o.s)}</text>`
    : o.t === 'logo' ? `<image href="${NB_LOGO}" x="${z(o.x)}" y="${z(o.y)}" width="${z(o.b)}" height="${z(o.h)}"/>`
    : o.t === 'kreis' ? `<circle cx="${z(o.x)}" cy="${z(o.y)}" r="${o.r}" fill="${o.farbe}"/>`
      : `<polyline points="${o.p.map((p) => p.map(z).join(' ')).join(' ')}" fill="none" stroke="${o.farbe}" stroke-width="${o.d}" stroke-linejoin="round" stroke-linecap="round"/>`)).join('')}</svg>`;
}
async function nbPdf(seiten, F, titel) {
  const enc = new TextEncoder(), teile = [], ab = []; let pos = 0, nr = 0;
  const raus = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; teile.push(b); pos += b.length; };
  const platz = () => ++nr, obj = (id, inhalt) => { ab[id] = pos; raus(`${id} 0 obj\n${inhalt}\nendobj\n`); };
  const klein = async (b) => { if (!('CompressionStream' in window)) return null; return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()); };
  const strom = async (id, daten, extra = '') => {
    const b = typeof daten === 'string' ? enc.encode(daten) : daten, k = await klein(b), d = k || b;
    ab[id] = pos; raus(`${id} 0 obj\n<<${extra}${k ? '/Filter/FlateDecode' : ''}/Length ${d.length}>>\nstream\n`); raus(d); raus('\nendstream\nendobj\n');
  };
  const hex4 = (n) => n.toString(16).padStart(4, '0'), z = (n) => String(+n.toFixed(2)), rgb = (h) => [1, 3, 5].map((i) => z(parseInt(h.slice(i, i + 2), 16) / 255)).join(' ');
  const u16 = (t) => `<feff${Array.from({ length: t.length }, (_, i) => hex4(t.charCodeAt(i))).join('')}>`;
  raus('%PDF-1.5\n'); raus(new Uint8Array([37, 226, 227, 207, 211, 10]));
  const kat = platz(), baum = platz(), info = platz(), schrift = {};
  for (const [k, name] of [['normal', 'NCInter-Regular'], ['fett', 'NCInter-Bold']]) {
    const f = F[k], [t0, cid, desc, datei, uni] = [platz(), platz(), platz(), platz(), platz()], paare = [...new Map([...f.cmap].map(([c, g]) => [g, c]))]; schrift[k] = t0;
    obj(t0, `<</Type/Font/Subtype/Type0/BaseFont/${name}/Encoding/Identity-H/DescendantFonts[${cid} 0 R]/ToUnicode ${uni} 0 R>>`);
    obj(cid, `<</Type/Font/Subtype/CIDFontType2/BaseFont/${name}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${desc} 0 R/CIDToGIDMap/Identity/W[0[${f.breite.join(' ')}]]>>`);
    obj(desc, `<</Type/FontDescriptor/FontName/${name}/Flags 32/FontBBox[${f.box.join(' ')}]/ItalicAngle 0/Ascent ${f.hoch}/Descent ${f.tief}/CapHeight 727/StemV ${k === 'fett' ? 140 : 80}/FontFile2 ${datei} 0 R>>`);
    await strom(datei, f.bytes, `/Length1 ${f.bytes.length}`);
    const bloecke = []; for (let i = 0; i < paare.length; i += 100) { const b = paare.slice(i, i + 100); bloecke.push(`${b.length} beginbfchar\n${b.map(([g, c]) => `<${hex4(g)}><${hex4(c)}>`).join('\n')}\nendbfchar`); }
    await strom(uni, `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo<</Registry(Adobe)/Ordering(UCS)/Supplement 0>>def\n/CMapName/Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000><ffff>\nendcodespacerange\n${bloecke.join('\n')}\nendcmap\nCMapName currentdict/CMap defineresource pop\nend\nend`);
  }
  const logo = platz(); await strom(logo, F.logo.grau, `/Type/XObject/Subtype/Image/Width ${F.logo.w}/Height ${F.logo.h}/ColorSpace/DeviceGray/BitsPerComponent 8`);
  const blaetter = [];
  for (const seite of seiten) {
    const blatt = platz(), inhalt = platz(); blaetter.push(blatt);
    await strom(inhalt, `1 J 1 j\n${seite.map((o) => {
      const Y = (y) => z(NB_H - y);
      if (o.t === 'text') { const f = o.fett ? F.fett : F.normal; return `BT ${rgb(o.farbe)} rg /${o.fett ? 'B' : 'N'} ${o.gr} Tf ${z(o.x)} ${Y(o.y)} Td <${[...o.s].map((c) => hex4(f.cmap.get(c.codePointAt(0)))).join('')}> Tj ET`; }
      if (o.t === 'logo') return `q ${z(o.b)} 0 0 ${z(o.h)} ${z(o.x)} ${Y(o.y + o.h)} cm /Logo Do Q`;
      if (o.t === 'kreis') { const k = o.r * 0.5523, { x, r } = o, y = NB_H - o.y; return `${rgb(o.farbe)} rg ${z(x + r)} ${z(y)} m ${[[x + r, y + k, x + k, y + r, x, y + r], [x - k, y + r, x - r, y + k, x - r, y], [x - r, y - k, x - k, y - r, x, y - r], [x + k, y - r, x + r, y - k, x + r, y]].map((c) => `${c.map(z).join(' ')} c`).join(' ')} f`; }
      return `${rgb(o.farbe)} RG ${o.d} w ${o.p.map(([x, y], i) => `${z(x)} ${Y(y)} ${i ? 'l' : 'm'}`).join(' ')} S`;
    }).join('\n')}`);
    obj(blatt, `<</Type/Page/Parent ${baum} 0 R/MediaBox[0 0 ${NB_W} ${NB_H}]/Resources<</Font<</N ${schrift.normal} 0 R/B ${schrift.fett} 0 R>>/XObject<</Logo ${logo} 0 R>>>>/Contents ${inhalt} 0 R>>`);
  }
  obj(baum, `<</Type/Pages/Count ${blaetter.length}/Kids[${blaetter.map((b) => `${b} 0 R`).join(' ')}]>>`);
  obj(info, `<</Title${u16(titel)}/Creator(NextClassmate)>>`);
  obj(kat, `<</Type/Catalog/Pages ${baum} 0 R/Lang(de-DE)/ViewerPreferences<</DisplayDocTitle true>>>>`);
  const x = pos;
  raus(`xref\n0 ${nr + 1}\n0000000000 65535 f \n${ab.slice(1).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${nr + 1}/Root ${kat} 0 R/Info ${info} 0 R>>\nstartxref\n${x}\n%%EOF\n`);
  return new Blob(teile, { type: 'application/pdf' });
}

/* ---------- Fenster ---------- */
async function npBerichtAuf() {
  let F; try { F = await nbLaden(); } catch (e) { toast('Der Bericht konnte nicht geladen werden. Bist du online?'); return; }
  const o = { zeit: nbDaten('jahr').noten.length ? 'jahr' : 'alles', name: state.profile?.name || '', einzeln: true, mitVerlauf: true };
  const blatt = el('div', { class: 'nb-seiten' }), knoepfe = el('div', { class: 'nb-knoepfe' }), leer = el('p', { class: 'np-klein', role: 'status' });
  const datei = async () => new File([await nbPdf(nbSeiten(o, F), F, `Noten-Bericht${o.name ? ` ${o.name}` : ''}`)], `Noten-Bericht-${todayIso()}.pdf`, { type: 'application/pdf' });
  const sichern = (f) => { const a = el('a', { href: URL.createObjectURL(f), download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Bericht gespeichert'); };
  // Auf dem iPhone und iPad sichert man Dateien über das Teilen-Menü, ein Download würde dort die App verlassen
  const teilbar = !!navigator.canShare && navigator.canShare({ files: [new File([''], 'x.pdf', { type: 'application/pdf' })] }), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  // Das PDF liegt schon bereit, bevor jemand tippt: Safari erlaubt das Teilen nur direkt nach dem Tippen
  let fertig = null, lauf = 0;
  const teilen = async () => { const f = fertig; if (!f) return; try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') sichern(f); } };
  const zeig = async () => {
    const ich = ++lauf, da = nbDaten(o.zeit).noten.length > 0; fertig = null;
    leer.textContent = da ? '' : 'In dieser Zeit hast du noch keine Note eingetragen.'; leer.hidden = da; blatt.hidden = !da;
    $$('button', knoepfe).forEach((b) => { b.disabled = true; }); if (!da) return;
    const seiten = nbSeiten(o, F); blatt.innerHTML = seiten.map(nbSvg).join(''); blatt.classList.toggle('viele', seiten.length > 1);
    const f = await datei(); if (ich !== lauf) return;
    fertig = f; $$('button', knoepfe).forEach((b) => { b.disabled = false; });
  };
  const haken = (k, t) => el('label', { class: 'check-label' }, el('input', { type: 'checkbox', checked: o[k], onchange: (e) => { o[k] = e.target.checked; zeig(); } }), t);
  if (!(ios && teilbar)) knoepfe.append(el('button', { type: 'button', class: 'btn primary', onclick: () => fertig && sichern(fertig) }, uiIcon('download'), 'PDF speichern'));
  if (teilbar) knoepfe.append(el('button', { type: 'button', class: ios ? 'btn primary' : 'btn', onclick: teilen }, uiIcon('share-2'), ios ? 'Teilen oder sichern' : 'Teilen'));
  npDialog('Noten-Bericht', 'np-bericht', el('div', { class: 'np-in' },
    el('div', { class: 'nb-wahl' }, npWahl('Zeitraum', NB_ZEITEN, () => o.zeit, (k) => { o.zeit = k; zeig(); }),
      el('label', { class: 'np-feld' }, el('span', {}, 'Name auf dem Bericht'), el('input', { type: 'text', value: o.name, maxlength: 60, autocomplete: 'off', placeholder: 'Ohne Namen', oninput: (e) => { o.name = e.target.value.trim(); zeig(); } })),
      haken('einzeln', 'Jede Note einzeln'), haken('mitVerlauf', 'Verlauf zeigen'), knoepfe, el('p', { class: 'np-klein' }, 'Das PDF entsteht auf deinem Gerät. Wer es bekommt, entscheidest du.')),
    el('div', {}, leer, blatt)));
  zeig();
}
