/* NextClassmate – Anzeige und Rechenweg für den Rechner
   Liest die Eingabe (z. B. „3/4 + √(2)“), zeichnet sie wie im Heft (Bruchstrich, Wurzel, Hochzahl),
   übersetzt genau das Gezeigte für math.js und baut für Grundrechenarten den Rechenweg.
   Wird von calc.js benutzt. */
'use strict';

/* ---------- 1. Eingabe lesen ----------
   Jedes Teil merkt sich mit s/e, wo es im Text steht. So passt die Schreibmarke immer. */
const CX_WORD_OPS = { mod: 'mod', to: 'to', von: '×' };
function cxParse(src) {
  let i = 0;
  const L = src.length;
  const seq = (inside) => {
    const items = [], s = i;
    while (i < L) {
      const c = src[i];
      if (inside && (c === ')' || c === ';')) break;
      const at = i;
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/') { i++; pushFrac(items, at); continue; }
      const it = atom();
      if (it) items.push(it);
    }
    return { t: 'seq', items, s, e: i };
  };
  // Zähler ist, was direkt vor dem Bruchstrich steht
  function pushFrac(items, at) {
    const take = [];
    while (items.length && /^(sup|post)$/.test(items[items.length - 1].t)) take.unshift(items.pop());
    if (items.length && /^(num|name|group|root|frac)$/.test(items[items.length - 1].t)) {
      const g = items.pop();
      take.unshift(g);
      if (g.t === 'group' && items.length && cxIsFn(items[items.length - 1], g)) take.unshift(items.pop());
    } else if (take.length) { items.push(...take); take.length = 0; }
    const num = { t: 'seq', items: take, s: take.length ? take[0].s : at, e: take.length ? take[take.length - 1].e : at };
    const den = operand(true);
    items.push({ t: 'frac', num, den, s: num.s, e: den.e });
  }
  // Ein Wert nach „/“ oder „^“: Vorzeichen, Zahl, Klammer, Wurzel oder Funktion
  function operand(powers) {
    const items = [], s = i;
    if (/[-−]/.test(src[i] || '')) items.push(atom());
    if (i < L && /[\d.,a-zA-Zπ√∛(]/.test(src[i])) {
      const a = atom(); items.push(a);
      if (a.t === 'name' && src[i] === '(' && a.v !== 'π') items.push(atom());
      while (i < L && (powers ? /[\^²³]/ : /\^/).test(src[i])) items.push(atom());
    }
    return { t: 'seq', items, s, e: i };
  }
  function group() { // steht auf „(“
    const s = i++;
    const parts = [seq(true)];
    while (src[i] === ';') { i++; parts.push(seq(true)); }
    const closed = src[i] === ')';
    if (closed) i++;
    return { t: 'group', parts, closed, s, e: i };
  }
  function atom() {
    const s = i, c = src[i];
    let m = /^(\d+(?:[.,]\d*)?|[.,]\d+)(?:e(?=\d)\d+)?/.exec(src.slice(i));
    if (m) { i += m[0].length; return { t: 'num', v: m[0], s, e: i }; }
    m = /^[a-zA-Z_äöüÄÖÜα-ωΑ-Ω]\w*/.exec(src.slice(i));
    if (c === 'π') { i++; return { t: 'name', v: 'π', s, e: i }; }
    if (m) {
      i += m[0].length;
      if (CX_WORD_OPS[m[0]]) return { t: 'op', v: CX_WORD_OPS[m[0]], show: m[0], s, e: i };
      if (/^(nthRoot|sqrt|cbrt)$/.test(m[0]) && src[i] === '(') { const g = group(); return { t: 'root', idx: g.parts[1] || null, kind: m[0], body: g, s, e: i }; }
      return { t: 'name', v: m[0], s, e: i };
    }
    if (c === '√' || c === '∛') {
      i++;
      const body = src[i] === '(' ? group() : operand(false);
      return { t: 'root', kind: c === '√' ? 'sqrt' : 'cbrt', body, s, e: i };
    }
    if (c === '(') return group();
    i++;
    if (c === '²' || c === '³') return { t: 'sup', v: c, s, e: i };
    if (c === '^') { const body = operand(false); return { t: 'sup', body, s, e: body.e }; }
    if (c === '%' || c === '!' || c === '°') return { t: 'post', v: c, s, e: i };
    if (/[-−+×·*÷:]/.test(c)) return { t: 'op', v: { '-': '−', '·': '×', '*': '×', ':': '÷' }[c] || c, s, e: i };
    return { t: 'chr', v: c, s, e: i };
  }
  const all = seq(false);
  all.src = src;
  return all;
}
const CX_CONST = /^(π|pi|e|i|Ans|ans)$/;
function cxIsFn(name, next) {
  if (!name || name.t !== 'name' || CX_CONST.test(name.v) || !next || next.t !== 'group' || name.e !== next.s) return false;
  return !(typeof calcVars !== 'undefined' && name.v in calcVars && typeof calcVars[name.v] !== 'function');
}
// Klammer, die nur zusammenhält (Zähler, Nenner, Hochzahl, Wurzel): nicht zeichnen
const cxLone = (seq) => (seq.items.length === 1 && seq.items[0].t === 'group' && seq.items[0].closed && seq.items[0].parts.length === 1 ? seq.items[0] : null);

/* ---------- 2. Wie im Heft zeichnen ---------- */
function cxSpan(cls, ...kids) { const n = document.createElement('span'); n.className = cls; n.append(...kids.filter(Boolean)); return n; }
function cxRender(src, caret = null) {
  const tree = cxParse(src), units = / to |(^|[^a-zA-Z])(km|cm|mm|kg|min)([^a-zA-Z]|$)/.test(src);   // Einheiten gerade, Buchstaben kursiv
  let open = caret !== null;                        // Schreibmarke noch nicht gesetzt
  const mark = () => { open = false; return cxSpan('cx-caret'); };
  const leaf = (text, p, cls = '') => { const n = cxSpan(`cx-l ${cls}`, text); n.dataset.p = p; return n; };
  const compound = (it) => it && (it.t === 'frac' || it.t === 'root' || (it.t === 'sup' && it.body) || it.t === 'group');
  function seq(sq, slot) {
    const out = [];
    let from = sq.s;
    sq.items.forEach((it, k) => {
      const prev = sq.items[k - 1], next = sq.items[k + 1];
      const nextTakes = it.t === 'frac' && it.num.items.length;   // Marke vor einem Bruch steht im Zähler
      if (open && caret >= from && caret <= it.s && !(caret === it.s && nextTakes)) out.push(mark());
      out.push(...item(it, prev, next));
      from = it.e;
    });
    if (open && caret >= from && caret <= sq.e) out.push(mark());
    if (slot && !sq.items.length) { const b = cxSpan('cx-slot', ...out); b.dataset.p = sq.s; return [b]; }
    return out;
  }
  function inner(sq, slot) {
    const g = cxLone(sq);
    if (!g) return seq(sq, slot);
    if (open && caret === sq.s) caret = g.s + 1;     // Marke rutscht in die unsichtbare Klammer
    return seq(g.parts[0], slot);
  }
  function item(it, prev, next) {
    if (it.t === 'num') {
      const out = [], int = it.v.search(/[.,e]|$/);
      [...it.v].forEach((ch, k) => {
        if (open && k && caret === it.s + k) out.push(mark());
        const sep = int > 4 && k && k < int && (int - k) % 3 === 0;
        out.push(leaf(ch === '.' ? ',' : ch, it.s + k, sep ? 'cx-sep' : ''));
      });
      return [cxSpan('cx-num', ...out)];
    }
    if (it.t === 'name') {
      const fn = cxIsFn(it, next), map = { asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹', pi: 'π' };
      const cut = open && caret > it.s && caret < it.e;
      if (!cut) return [leaf(map[it.v] || it.v, it.s, fn || units || !/^[a-zA-Z]{1,3}$/.test(it.v) || /^(Ans|von|mod|sin|cos|tan|ln|log|ggT|kgV|pi)$/.test(it.v) ? (it.v.length > 1 ? 'cx-fn' : '') : 'cx-var')];
      return [leaf(it.v.slice(0, caret - it.s), it.s, 'cx-fn'), mark(), leaf(it.v.slice(caret - it.s), caret, 'cx-fn')];
    }
    if (it.t === 'op') {
      const sign = !it.show && /[−+]/.test(it.v) && (!prev || prev.t === 'op' || (prev.t === 'chr' && /[=,[≈±<>≤≥≠]/.test(prev.v)));
      return [leaf(it.show || (it.v === '×' ? '·' : it.v), it.s, sign ? 'cx-sign' : 'cx-op')];
    }
    if (it.t === 'post') return [leaf(it.v, it.s, it.v === '%' ? 'cx-pc' : '')];
    if (it.t === 'chr') return [leaf(it.v, it.s, /[=≈±<>≤≥≠]/.test(it.v) ? 'cx-op' : it.v === '€' ? 'cx-pc' : '')];
    if (it.t === 'group') {
      const kids = [leaf('(', it.s, 'cx-par')];
      it.parts.forEach((p, k) => { if (k) kids.push(leaf(';', p.s - 1, 'cx-semi')); kids.push(...seq(p)); });
      kids.push(it.closed ? leaf(')', it.e - 1, 'cx-par') : cxSpan('cx-par cx-ghost', ')'));
      return [cxSpan(`cx-g ${it.parts.some((p) => p.items.some(compound)) ? 'tall' : ''}`, ...kids)];
    }
    if (it.t === 'sup') return [it.v ? leaf(it.v === '²' ? '2' : '3', it.s, 'cx-sup') : cxSpan('cx-sup', ...inner(it.body, true))];
    if (it.t === 'frac') return [cxSpan('cx-frac', cxSpan('cx-n', ...inner(it.num, true)), cxSpan('cx-d', ...inner(it.den, true)))];
    // Wurzel
    const g = it.body.t === 'group' ? it.body : null;
    const body = g ? seq(g.parts[0], true) : seq(it.body, true);
    const idx = it.idx ? seq(it.idx, true) : it.kind === 'cbrt' ? ['3'] : [];
    const sign = document.createElement('template');
    sign.innerHTML = '<svg class="cx-rs" viewBox="0 0 12 24" preserveAspectRatio="none" aria-hidden="true"><path d="M1 14.500 3.500 13 7 23 11.500 1" vector-effect="non-scaling-stroke"/></svg>';
    const n = cxSpan('cx-root', idx.length ? cxSpan('cx-idx', ...idx) : null, sign.content.firstChild, cxSpan('cx-rad', ...body));
    n.dataset.p = it.s;
    return [n];
  }
  const box = cxSpan('cx-math', ...seq(tree));
  if (open) box.append(mark());
  return box;
}
// Kleine Formel im Text, z. B. auf Knöpfen: x^2 - 5x + 6 = 0
const cxPretty = (text) => cxRender(String(text).replace(/(\d) (?=\d+\/)/g, '$1 '));

/* ---------- 3. Schreibmarke bewegen und löschen ---------- */
// Stellen direkt vor einer unsichtbaren Klammer überspringen
function cxHidden(src) {
  const hid = new Set();
  const walk = (sq) => sq.items.forEach((it) => {
    if (it.t === 'frac') [it.num, it.den].forEach((p) => { const g = cxLone(p); if (g) hid.add(g.s); walk(p); });
    else if (it.t === 'sup' && it.body) { const g = cxLone(it.body); if (g) hid.add(g.s); walk(it.body); }
    else if (it.t === 'group') it.parts.forEach(walk);
    else if (it.t === 'root') { if (it.body.t === 'group') { hid.add(it.body.s); it.body.parts.forEach(walk); } else walk(it.body); if (it.kind === 'nthRoot') for (let k = it.s + 1; k <= it.body.s; k++) hid.add(k); }
    else if (it.t === 'name' && it.v.length > 1) for (let k = it.s + 1; k < it.e; k++) hid.add(k);
    else if (it.t === 'op' && it.show) for (let k = it.s + 1; k < it.e; k++) hid.add(k);
  });
  walk(cxParse(src));
  return hid;
}
function cxMove(src, p, dir) {
  // am Ende mit offener Klammer: Pfeil nach rechts schließt sie
  if (dir > 0 && p >= src.length) {
    const opened = (src.match(/\(/g) || []).length - (src.match(/\)/g) || []).length;
    return opened > 0 ? { src: src + ')', p: p + 1 } : { src, p };
  }
  const hid = cxHidden(src);
  let q = p + dir;
  while (q > 0 && q < src.length && (hid.has(q) || src[q] === ' ')) q += dir;
  return { src, p: Math.max(0, Math.min(src.length, q)) };
}
function cxDelete(src, p) {
  if (p <= 0) return { src, p: 0 };
  const left = src.slice(0, p), right = src.slice(p);
  const m = /(?:[a-zA-Z]+\(|[√∛]\(|\^\(|\(| (?:mod|to|von) |Ans)$/.exec(left);
  let cut = m ? m[0].length : 1, r = right;
  if (m && m[0].endsWith('(')) {
    const own = /^;?\d*\)/.exec(right);              // leeres Klammerpaar mitnehmen
    if (own) r = right.slice(own[0].length);
  }
  return { src: left.slice(0, -cut) + r, p: p - cut };
}

/* ---------- 4. Für math.js übersetzen: gerechnet wird genau, was angezeigt wird ---------- */
function cxToMath(src) {
  const FN = { ln: 'log', lg: 'log10', log: 'logb', pi: 'pi', Ans: null };
  const seq = (sq) => {
    let out = '', last = null;
    sq.items.forEach((it, k) => {
      const next = sq.items[k + 1];
      const value = /^(num|name|group|root|frac)$/.test(it.t);
      const lastValue = last && /^(num|name|group|root|frac|sup|post)$/.test(last.t);
      if (value && lastValue && !(it.t === 'group' && cxIsFn(last, it))) {
        // 1 3/4 mit Leerzeichen ist eine gemischte Zahl
        const mixed = last.t === 'num' && it.t === 'frac' && last.e < it.s && /^\d+$/.test(last.v) && cxInt(it.num) !== null && cxInt(it.den) !== null;
        if (mixed) { out = `${out.slice(0, -last.v.length)}(${last.v}+${one(it)})`; last = it; return; }
        out += '*';
      }
      out += one(it, next); last = it;
    });
    return out;
  };
  const one = (it, next) => {
    switch (it.t) {
      case 'num': return it.v.replace(',', '.').replace(/\.$/, '').replace(/^\./, '0.');
      case 'name': return it.v === 'π' ? 'pi' : /^ans$/i.test(it.v) ? `(${calc.ans})` : cxIsFn(it, next) && FN[it.v] ? FN[it.v] : it.v;
      case 'op': return { '×': '*', '÷': '/', '−': '-', mod: ' mod ', to: ' to ' }[it.v] || it.v;
      case 'post': return it.v === '°' ? ' deg' : it.v;
      case 'sup': return it.v ? (it.v === '²' ? '^2' : '^3') : `^(${seq(it.body)})`;
      case 'frac': return `((${seq(it.num)})/(${seq(it.den)}))`;
      case 'group': return `(${it.parts.map(seq).join(',')})`;
      case 'root': {
        const b = it.body.t === 'group' ? seq(it.body.parts[0]) : seq(it.body);
        return it.idx ? `nthRoot(${b},${seq(it.idx)})` : `${it.kind === 'cbrt' ? 'cbrt' : 'sqrt'}(${b})`;
      }
      default: throw new Error('Unexpected operator');
    }
  };
  return seq(cxParse(src));
}
const cxInt = (sq) => (sq.items.length === 1 && sq.items[0].t === 'num' && /^\d+$/.test(sq.items[0].v) ? Number(sq.items[0].v) : null);
// Ist die Eingabe noch nicht fertig (leerer Nenner, Rechenzeichen am Ende)?
function cxOpenEnd(src) {
  if (/[-+*·×÷:−^(,;/√∛]\s*$/.test(src) || / (mod|to|von)\s*$/.test(src)) return true;
  let gap = false;
  const walk = (sq) => { if (!sq.items.length) gap = true; else sq.items.forEach((it) => {
    if (it.t === 'frac') { walk(it.num); walk(it.den); } else if (it.t === 'sup' && it.body) walk(it.body);
    else if (it.t === 'group') it.parts.forEach(walk); else if (it.t === 'root') { if (it.body.t === 'group') it.body.parts.forEach(walk); else walk(it.body); }
  }); };
  walk(cxParse(src));
  return gap;
}

/* ---------- 5. Ergebnis schön schreiben ---------- */
// v = (p/q)·√r? Gibt z. B. „2√(3)“ oder „√(2)/2“ zurück
function cxSurd(v) {
  if (!Number.isFinite(v) || !v || Math.abs(v) > 1e4) return null;
  const sq = asFraction(v * v), whole = Math.round(v * v);
  let a, b;
  if (Math.abs(v * v - whole) < 1e-9 * Math.max(1, whole)) { a = whole; b = 1; }
  else if (sq) [a, b] = sq.text.split('/').map(Number); else return null;
  if (b > 400) return null;
  let r = a * b, out = 1;
  for (let k = Math.floor(Math.sqrt(r)); k > 1; k--) if (r % (k * k) === 0) { out = k; r /= k * k; break; }
  if (r === 1 || r > 999) return null;
  const g = cxGcd(out, b), p = out / g, q = b / g;
  if (Math.abs(p * Math.sqrt(r) / q - Math.abs(v)) > 1e-10 * Math.max(1, Math.abs(v))) return null;
  const top = `${p === 1 ? '' : p}√(${r})`;
  return `${v < 0 ? '−' : ''}${q === 1 ? top : p === 1 ? `${top}/${q}` : `(${top})/${q}`}`;
}
function cxPiPart(v) {
  if (!Number.isFinite(v) || !v) return null;
  const k = v / Math.PI, whole = Math.round(k);
  let p, q = 1;
  if (Math.abs(k - whole) < 1e-11 && whole) p = Math.abs(whole);
  else { const f = asFraction(k); if (!f) return null; [p, q] = f.text.replace('−', '').split('/').map(Number); if (q > 60) return null; }
  const top = p === 1 ? 'π' : `${p}π`;
  return `${v < 0 ? '−' : ''}${q === 1 ? top : p === 1 ? `π/${q}` : `(${top})/${q}`}`;
}
const cxGcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
// Alle Schreibweisen eines Ergebnisses: { main, alt, rel, mixed }
function cxForms(r, raw) {
  if (typeof r !== 'number' || !Number.isFinite(r)) return { main: fmtResult(r), flat: typeof r !== 'number' };
  const dec = fmtNum(r), f = asFraction(r);
  const hasFrac = /\//.test(raw), trig = /(sin|cos|tan)\(/.test(raw);
  let exact = null, first = false, mixed = null;
  if (!Number.isInteger(r)) {
    if (f && (hasFrac || Number(f.text.split('/')[1]) <= 100)) {
      exact = f.text; first = hasFrac;
      if (f.mixed) mixed = f.mixed;
    }
    if (!exact && /π/.test(raw)) { exact = cxPiPart(r); first = !!exact; }
    if (!exact && (/[√^]|sqrt/.test(raw) || trig)) { exact = cxSurd(r); first = !!exact && !trig; }
    if (!exact && calc.angle === 'rad' && /a(sin|cos|tan)\(/.test(raw)) { exact = cxPiPart(r); first = !!exact; }
    if (exact && exact.replace(/[()\s]/g, '') === raw.replace(/[()\s]/g, '').replace(/·|×/g, '')) { exact = null; mixed = null; if (f && hasFrac && f.mixed) { exact = f.mixed; mixed = null; } }
  }
  if (!exact) return { main: dec, rel: cxIsExact(r, dec) ? '=' : '≈' };
  const rel = cxIsExact(r, dec) ? '=' : '≈';
  if (calc.swap) first = !first;
  return first ? { main: exact, alt: rel === '=' ? dec : fmtNum(r, 8), rel: '=', altRel: rel, mixed, swap: true } : { main: dec, alt: exact, rel, altRel: '=', mixed: null, swap: true };
}
function cxIsExact(r, text) {
  if (text.includes('^')) return false;
  const t = text.replace('−', '-').replace(',', '.');
  return Math.abs(Number(t) - r) <= Math.abs(r) * 1e-14 && t.replace(/\D/g, '').length < 10;
}

/* ---------- 6. Rechenweg für + − · ÷, Brüche, Klammern und Hochzahlen ---------- */
function cxSteps(raw) {
  let hasFrac = false, hasDec = false;
  const leafQ = (n, d = 1) => ({ k: 'q', n, d });
  // Teile in einen Rechenbaum verwandeln, Punkt vor Strich
  const build = (sq) => {
    const it = sq.items; let i = 0;
    const need = (ok) => { if (!ok) throw new Error('nicht unterstützt'); };
    const sum = () => { let a = prod(); while (i < it.length) { const o = it[i]; need(o.t === 'op' && /[+−]/.test(o.v)); i++; a = { k: o.v, a, b: prod() }; } return a; };
    const prod = () => {
      let a = unary();
      while (i < it.length) {
        const o = it[i];
        if (o.t === 'op' && /[×÷]/.test(o.v)) { i++; a = { k: o.v, a, b: unary() }; }
        else if (/^(group|num|frac)$/.test(o.t)) a = { k: '×', a, b: power() };
        else break;
      }
      return a;
    };
    const unary = () => { if (it[i] && it[i].t === 'op' && it[i].v === '−') { i++; const v = power(); need(v.k === 'q' && !v.p); v.n = -v.n; if (v.v !== undefined) v.v = -v.v; return v; } return power(); };
    const power = () => {
      let a = base();
      while (it[i] && it[i].t === 'sup') {
        const s = it[i++]; let x = s.v ? (s.v === '²' ? 2 : 3) : cxInt(cxLone(s.body)?.parts[0] || s.body);
        need(x !== null && x >= 0 && x <= 12); a = { k: '^', a, x };
        need(!(it[i] && it[i].t === 'sup'));
      }
      return a;
    };
    const base = () => {
      const o = it[i++]; need(o);
      if (o.t === 'num') { need(!/e/.test(o.v)); if (/[.,]/.test(o.v)) { hasDec = true; return { k: 'q', n: 0, d: 1, v: Number(o.v.replace(',', '.')) }; }
        const nx = it[i], n = Number(o.v);
        if (nx && nx.t === 'frac' && nx.s > o.e) { const a = cxInt(nx.num), b = cxInt(nx.den); need(a !== null && b); hasFrac = true; i++; return { k: 'mix', w: n, a, b }; }
        return leafQ(n); }
      if (o.t === 'group') { need(o.parts.length === 1 && o.closed !== undefined); const v = build(o.parts[0]); v.p = true; return v; }
      if (o.t === 'frac') {
        hasFrac = true;
        const a = cxInt(cxLone(o.num)?.parts[0] || o.num), b = cxInt(cxLone(o.den)?.parts[0] || o.den);
        if (a !== null && b !== null) { need(b); return leafQ(a, b); }
        const top = build(cxLone(o.num)?.parts[0] || o.num), bot = build(cxLone(o.den)?.parts[0] || o.den);
        return { k: 'frac', a: top, b: bot };
      }
      return need(false);
    };
    const r = sum(); need(i >= it.length); return r;
  };
  let tree;
  try { tree = build(cxParse(raw)); } catch (e) { return null; }
  if (hasFrac && hasDec) return null;
  const isQ = (x) => x.k === 'q';
  let decMode = !hasFrac;
  const val = (x) => (x.v !== undefined ? x.v : x.n / x.d);
  const text = (x, first = true) => {
    if (x.k === 'mix') return `${x.w} ${x.a}/${x.b}`;
    if (isQ(x)) {
      const neg = x.v !== undefined ? x.v < 0 : x.n < 0;
      const t = x.v !== undefined ? fmtNum(x.v) : x.d === 1 ? fmtNum(x.n) : `${neg ? '−' : ''}${Math.abs(x.n)}/${x.d}`;
      return (neg && !first) || (x.p && neg) ? `(${t})` : t;
    }
    let t;
    if (x.k === '^') t = `${x.a.k === 'q' && (x.a.d !== 1 || val(x.a) < 0) ? `(${text(x.a).replace(/^\((.*)\)$/, '$1')})` : text(x.a)}^${x.x}`;
    else if (x.k === 'frac') t = `(${text({ ...x.a, p: false })})/(${text({ ...x.b, p: false })})`;
    else t = `${text(x.a, first)} ${x.k} ${text(x.b, false)}`;
    return x.p ? `(${t})` : t;
  };
  // nächste Rechnung suchen: erst tief in Klammern, dann Hochzahl, Punkt, Strich
  const RANK = { mix: 9, '^': 3, '×': 2, '÷': 2, frac: 1.5, '+': 1, '−': 1 };
  const find = (x, depth = 0, set) => {
    if (isQ(x)) return [];
    const dd = depth + (x.p ? 1 : 0) + (x.k === 'frac' ? 1 : 0);
    const kids = [];
    if (x.a && x.k !== 'mix') { kids.push(...find(x.a, dd, (v) => { x.a = v; })); if (x.b) kids.push(...find(x.b, dd, (v) => { x.b = v; })); }
    if (x.k === 'mix' || (isQ(x.a) && (!x.b || isQ(x.b)))) kids.push({ x, depth: dd, rank: RANK[x.k], set });
    return kids;
  };
  const steps = [], limit = 1e9;
  const say = (why) => steps.push({ why, text: text(tree) });
  const hasOp = (x, re) => !isQ(x) && x.k !== 'mix' && (re.test(x.k) || hasOp(x.a, re) || (x.b ? hasOp(x.b, re) : false));
  let deci = decMode;
  try {
    for (let round = 0; round < 24; round++) {
      const cand = find(tree, 0, (v) => { tree = v; });
      if (!cand.length) break;
      cand.sort((p, q) => q.depth - p.depth || q.rank - p.rank);     // sort ist stabil: links zuerst
      const { x, set, depth } = cand[0], inPar = x.p && depth > 0;
      const put = (q, why) => { if (Math.abs(q.n) > limit || q.d > limit) throw new Error('groß'); set(q); say(why); reduce(q); };
      const reduce = (q) => { if (q.v !== undefined) return; const g = cxGcd(q.n, q.d); if (q.d > 1 && g > 1) { q.n /= g; q.d /= g; say(`Kürzen mit ${g}`); } };
      const { a, b } = x;
      if (x.k === 'mix') { put(leafQ(x.w * x.b + x.a, x.b), 'Gemischte Zahl als Bruch schreiben'); continue; }
      if (x.k === '^') {
        if (deci) put({ k: 'q', n: 0, d: 1, v: cxClean(val(a) ** x.x) }, 'Potenz ausrechnen');
        else put(leafQ(a.n ** x.x, a.d ** x.x), 'Potenz ausrechnen');
        continue;
      }
      const first = inPar ? 'Zuerst die Klammer' : /[×÷]/.test(x.k) && hasOp(tree, /[+−]/) ? 'Punkt vor Strich' : null;
      if (deci) {
        const A = val(a), B = val(b);
        if ((x.k === '÷') && !B) return null;
        const v = cxClean({ '+': A + B, '−': A - B, '×': A * B, '÷': A / B }[x.k]);
        if (x.k === '÷' && !cxIsExact(A / B, fmtNum(A / B))) {
          if (hasDec) return null;
          deci = false; put(leafQ(Math.sign(b.n) * a.n, Math.abs(b.n)), 'Geht nicht glatt auf, also als Bruch schreiben'); continue;
        }
        put(Number.isInteger(v) && !hasDec ? leafQ(v) : { k: 'q', n: 0, d: 1, v }, first || { '+': 'Addieren', '−': 'Subtrahieren', '×': 'Multiplizieren', '÷': 'Dividieren' }[x.k]);
        if (!Number.isInteger(v)) hasDec = true;
        continue;
      }
      if (a.v !== undefined || b.v !== undefined) return null;
      if (x.k === '÷' || x.k === 'frac') {
        if (!b.n) return null;
        if (a.d === 1 && b.d === 1) { put(leafQ(Math.sign(b.n) * a.n, Math.abs(b.n)), x.k === 'frac' ? 'Bruch aufschreiben' : 'Als Bruch schreiben'); continue; }
        x.k = '×'; x.b = leafQ(Math.sign(b.n) * b.d, Math.abs(b.n)); a.p = false; say('Mit dem Kehrbruch malnehmen'); continue;
      }
      if (x.k === '×') { put(leafQ(a.n * b.n, a.d * b.d), first || (a.d > 1 && b.d > 1 ? 'Zähler mal Zähler, Nenner mal Nenner' : a.d > 1 || b.d > 1 ? 'Die ganze Zahl mal den Zähler' : 'Multiplizieren')); continue; }
      const m = a.d / cxGcd(a.d, b.d) * b.d;
      if (a.d !== b.d) { x.a = leafQ(a.n * m / a.d, m); x.b = leafQ(b.n * m / b.d, m); say(`Auf den Hauptnenner ${m} bringen`); }
      put(leafQ(x.k === '+' ? x.a.n + x.b.n : x.a.n - x.b.n, m), first || (m > 1 ? `Zähler ${x.k === '+' ? 'addieren' : 'subtrahieren'}, Nenner bleibt` : x.k === '+' ? 'Addieren' : 'Subtrahieren'));
    }
    if (!isQ(tree)) return null;
    const g = cxGcd(tree.n, tree.d);
    if (tree.v === undefined && tree.d > 1 && g > 1) { tree.n /= g; tree.d /= g; say(`Kürzen mit ${g}`); }
    // Sicherheitsnetz: nur zeigen, wenn der Weg zum selben Ergebnis führt
    const want = calcValue(raw);
    if (typeof want !== 'number' || Math.abs(val(tree) - want) > 1e-9 * Math.max(1, Math.abs(want))) return null;
  } catch (e) { return null; }
  // gleiche Zeilen hintereinander weglassen
  const clean = steps.filter((s, i) => s.text !== (i ? steps[i - 1].text : raw));
  return clean.length >= 2 ? clean : null;
}
const cxClean = (v) => Number(v.toPrecision(13));
