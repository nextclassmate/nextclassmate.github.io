/* NextClassmate – Rechner, zweiter Teil
   Gleichungen, Ungleichungen, Systeme und Terme mit genauem Rechenweg, Prozent und Dreisatz, Umrechnen,
   Geometrie, Zahlen und Steckbriefaufgaben. Baut auf rechner.js, calc.js und calc2.js auf. */
'use strict';

class R2Error extends Error {}                       // Meldung, die so angezeigt werden darf
const r2Fail = (msg) => { throw new R2Error(msg); };

/* ---------- 1. Genaue Brüche ---------- */
const Q0 = { n: 0, d: 1 }, Q1 = { n: 1, d: 1 };
let r2Dec = false;                                   // Eingabe mit Kommazahlen: Ergebnis auch so schreiben
function q2(n, d = 1) {
  if (!d) throw new Error('durch 0');
  if (Math.abs(n) > 1e13 || Math.abs(d) > 1e13) throw new Error('zu groß');
  const g = cxGcd(n, d) * (d < 0 ? -1 : 1);
  return { n: n / g || 0, d: d / g };
}
const qAdd = (a, b) => q2(a.n * b.d + b.n * a.d, a.d * b.d), qMul = (a, b) => q2(a.n * b.n, a.d * b.d);
const qNeg = (a) => q2(-a.n, a.d), qSub = (a, b) => qAdd(a, qNeg(b)), qDiv = (a, b) => q2(a.n * b.d, a.d * b.n);
const qVal = (a) => a.n / a.d, qIs = (a, n) => a.n === n && a.d === 1, qAbs = (a) => q2(Math.abs(a.n), a.d);
function qFrom(v) {                                  // 0.125 -> 1/8
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(String(v));
  if (!m || (m[3] || '').length > 9) throw new Error('Zahl');
  return q2((m[1] ? -1 : 1) * Number(m[2] + (m[3] || '')), 10 ** (m[3] || '').length);
}
function qText(a) {
  if (a.d === 1) return fmtNum(a.n);
  if (r2Dec) { const t = fmtNum(qVal(a)); if (cxIsExact(qVal(a), t)) return t; }
  return `${a.n < 0 ? '−' : ''}${Math.abs(a.n)}/${a.d}`;
}
// √q = k·√r
function qRoot(a) {
  let r = a.n * a.d, k = 1;
  if (r > 1e12) throw new Error('zu groß');
  for (let f = 2; f * f <= r && f < 1e5; f++) while (r % (f * f) === 0) { r /= f * f; k *= f; }
  return { k: q2(k, a.d), r };
}
function rootText({ k, r }) {
  if (r === 1) return qText(k);
  const top = `${k.n === 1 ? '' : k.n}√(${r})`;
  return k.d === 1 ? top : `${k.n === 1 ? top : `(${top})`}/${k.d}`;
}

/* ---------- 2. Terme als Summe von Bausteinen (Polynome mit mehreren Buchstaben) ----------
   Ein Baustein ist { c: Bruch, m: { x: 2, y: 1 } }, ein Term eine Map davon. */
const mKey = (m) => Object.keys(m).sort().map((v) => `${v}${m[v]}`).join('.');
const pOf = (...ts) => { const p = new Map(); ts.forEach(({ c, m }) => { const k = mKey(m), o = p.get(k), s = o ? qAdd(o.c, c) : c; if (s.n) p.set(k, { c: s, m }); else p.delete(k); }); return p; };
const pNum = (c) => pOf({ c, m: {} });
const pAdd = (a, b) => pOf(...a.values(), ...b.values());
const pScale = (a, c) => pOf(...[...a.values()].map((t) => ({ c: qMul(t.c, c), m: t.m })));
const pSub = (a, b) => pAdd(a, pScale(b, q2(-1)));
const mMul = (a, b, s = 1) => { const m = { ...a }; for (const v in b) { m[v] = (m[v] || 0) + s * b[v]; if (!m[v]) delete m[v]; } return m; };
const pMul = (a, b) => { if (a.size * b.size > 400) throw new Error('zu lang'); const ts = []; a.forEach((s) => b.forEach((t) => ts.push({ c: qMul(s.c, t.c), m: mMul(s.m, t.m) }))); return pOf(...ts); };
const pConst = (p) => (p.size === 0 ? Q0 : p.size === 1 && p.has('') ? p.get('').c : null);
const pVars = (p) => [...new Set([...p.values()].flatMap((t) => Object.keys(t.m)))].sort();
const mDeg = (m) => Object.values(m).reduce((s, e) => s + e, 0);
const vName = (v) => (v === 'pi' ? 'π' : v);
const mText = (m) => Object.keys(m).sort((a, b) => (a === 'pi') !== (b === 'pi') ? (a === 'pi' ? -1 : 1) : a < b ? -1 : 1).map((v, i, l) => `${i && (v.length > 1 && v !== 'pi' || l[i - 1].length > 1 && l[i - 1] !== 'pi') ? '·' : ''}${vName(v)}${m[v] === 1 ? '' : `^${m[v]}`}`).join('');
function pText(p) {
  const ts = [...p.values()].sort((a, b) => mDeg(b.m) - mDeg(a.m) || (mKey(a.m) < mKey(b.m) ? -1 : 1));
  if (!ts.length) return '0';
  ts.sort((a, b) => mDeg(b.m) - mDeg(a.m) || firstVar(a.m, b.m));
  return ts.map((t, i) => {
    const m = mText(t.m), a = qAbs(t.c), num = m && qIs(a, 1) ? '' : qText(a);
    return `${t.c.n < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${num}${m}`;
  }).join('');
}
function firstVar(a, b) { // a² vor ab vor b²
  for (const v of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) if ((a[v] || 0) !== (b[v] || 0)) return (b[v] || 0) - (a[v] || 0);
  return 0;
}
const pPar = (p) => (p.size > 1 ? `(${pText(p)})` : pText(p));
// Text -> Zähler und Nenner. Wirft, wenn etwas anderes als + − · : und Hochzahlen vorkommt.
function ratOf(raw) {
  let s = prep(raw).replace(/\bpi\b/g, ' π ').replace(/[a-z]{2,}/g, (w) => (/^(sin|cos|tan|asin|acos|atan|log|logb|exp|sqrt|cbrt|abs|nthRoot)$/.test(w) ? r2Throw() : [...w].join('*')));
  s = s.replace(/([a-zA-Zπ])\s*(?=[(πa-zA-Z])/g, (m, a, i, all) => (/[A-Z]/.test(a) && /[a-z]/.test(all[i + 1] || '') ? m : `${a}*`)).replace(/π\s*(?=\d)/g, 'π*').replace(/π/g, ' pi ');
  const conv = (o) => {
    if (o.isParenthesisNode) return conv(o.content);
    if (o.isConstantNode) return { n: pNum(qFrom(o.value)), d: pNum(Q1) };
    if (o.isSymbolNode) { if (/^[ei]$/.test(o.name)) throw new Error('Konstante'); return { n: pOf({ c: Q1, m: { [o.name]: 1 } }), d: pNum(Q1) }; }
    if (!o.isOperatorNode) throw new Error('nicht möglich');
    const [a, b] = o.args.map(conv);
    switch (o.fn) {
      case 'unaryMinus': return { n: pScale(a.n, q2(-1)), d: a.d };
      case 'unaryPlus': return a;
      case 'add': case 'subtract': { const B = o.fn === 'add' ? b.n : pScale(b.n, q2(-1)); return norm(pText(a.d) === pText(b.d) ? { n: pAdd(a.n, B), d: a.d } : { n: pAdd(pMul(a.n, b.d), pMul(B, a.d)), d: pMul(a.d, b.d) }); }
      case 'multiply': return norm({ n: pMul(a.n, b.n), d: pMul(a.d, b.d) });
      case 'divide': if (!b.n.size) r2Fail('Durch 0 kann man nicht teilen.'); return norm({ n: pMul(a.n, b.d), d: pMul(a.d, b.n) });
      case 'pow': { const e = pConst(b.n), f = pConst(b.d); if (!e || !f || f.n !== f.d || e.d !== 1 || Math.abs(e.n) > 12) throw new Error('Hochzahl'); let r = { n: pNum(Q1), d: pNum(Q1) }; for (let k = 0; k < Math.abs(e.n); k++) r = { n: pMul(r.n, a.n), d: pMul(r.d, a.d) }; return e.n < 0 ? { n: r.d, d: r.n } : r; }
      default: throw new Error('nicht möglich');
    }
  };
  return conv(M.parse(s));
}
function r2Throw() { throw new Error('Funktion'); }
// gemeinsame Buchstaben und Zahlen aus Zähler und Nenner kürzen
function norm({ n, d }) {
  const c = pConst(d);
  if (c) return { n: pScale(n, qDiv(Q1, c)), d: pNum(Q1) };
  if (!n.size) return { n, d: pNum(Q1) };
  const all = [...n.values(), ...d.values()], g = {};
  for (const v of pVars(d)) { const e = Math.min(...all.map((t) => t.m[v] || 0)); if (e) g[v] = e; }
  const cut = (p, k) => pOf(...[...p.values()].map((t) => ({ c: qMul(t.c, k), m: mMul(t.m, g, -1) })));
  const l = all.reduce((x, t) => x * t.c.d / cxGcd(x, t.c.d), 1), h = all.reduce((x, t) => cxGcd(x, t.c.n * l / t.c.d), 0);
  const lead = [...d.values()].sort((a, b) => mDeg(b.m) - mDeg(a.m))[0].c.n < 0 ? -1 : 1;
  const r = { n: cut(n, q2(lead * l, h)), d: cut(d, q2(lead * l, h)) }, k = pConst(r.d);
  return k ? { n: pScale(r.n, qDiv(Q1, k)), d: pNum(Q1) } : r;
}
function rText({ n, d }) { return pConst(d) ? pText(n) : `(${pText(n)})/(${pText(d)})`; }
// Zahlenliste a0, a1, a2 … für einen Term mit nur einem Buchstaben
function coefs(p, v) { const a = []; p.forEach((t) => { const e = t.m[v] || 0; if (mDeg(t.m) !== e) throw new Error('mehrere'); a[e] = t.c; }); for (let i = 0; i < a.length; i++) a[i] = a[i] || Q0; return a.length ? a : [Q0]; }
const uPoly = (a, v) => pOf(...a.map((c, e) => ({ c, m: e ? { [v]: e } : {} })));
const uText = (a, v) => pText(uPoly(a, v));
const uTrim = (a) => { a = a.slice(); while (a.length > 1 && !a[a.length - 1].n) a.pop(); return a; };
const uAt = (a, x) => a.reduceRight((s, c) => qAdd(qMul(s, x), c), Q0);
function uDivRoot(a, r) { const out = []; let c = Q0; for (let i = a.length - 1; i > 0; i--) { c = qAdd(qMul(c, r), a[i]); out[i - 1] = c; } return out; } // Hornerschema
function uDivmod(a, b) { a = uTrim(a); b = uTrim(b); const q = []; while (a.length >= b.length && (a.length > 1 || a[0].n)) { const k = a.length - b.length, c = qDiv(a[a.length - 1], b[b.length - 1]); q[k] = c; a = a.map((x, i) => (i >= k ? qSub(x, qMul(c, b[i - k])) : x)); a.pop(); if (!a.length) a = [Q0]; a = uTrim(a); if (b.length === 1 && !a[0].n) break; } for (let i = 0; i < q.length; i++) q[i] = q[i] || Q0; return [q.length ? q : [Q0], a]; }
function uGcd(a, b) { a = uTrim(a); b = uTrim(b); while (b.length > 1 || b[0].n) [a, b] = [b, uDivmod(a, b)[1]]; const l = a[a.length - 1]; return a.map((c) => qDiv(c, l)); }
function uInt(a) { const l = a.reduce((x, c) => x * c.d / cxGcd(x, c.d), 1), g = a.reduce((x, c) => cxGcd(x, c.n * l / c.d), 0); return a.map((c) => q2(c.n * l / c.d / g)); }
function divisorsOf(n) { n = Math.abs(n); if (n > 1e7) return [1]; const out = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) { out.push(i); if (i * i !== n) out.push(n / i); } return out.sort((a, b) => a - b); }
function rationalRoot(a) {
  const z = uInt(a), p = divisorsOf(z[0].n), q = divisorsOf(z[z.length - 1].n);
  if (p.length * q.length > 600) return null;
  const c = p.flatMap((x) => q.map((y) => q2(x, y))).sort((x, y) => x.d - y.d || x.n - y.n);
  for (const x of c) for (const s of [x, qNeg(x)]) { try { if (!uAt(z, s).n) return s; } catch (e) { /* zu groß, nächste */ } }
  return null;
}

/* ---------- 3. Rechenweg anzeigen ---------- */
// Schritt: [Formel, Beschriftung, Warum? (sonst sucht erkSchritt passend zur Beschriftung)]
function r2Way(steps) {
  const seen = new Set(), einmal = (t) => (!t || seen.has(t) ? null : (seen.add(t), t));   // gleiche Erklärung nur einmal anbieten
  return el('ol', { class: 'cx-way r2-way' }, steps.filter(Boolean).map(([t, why, warum]) => erkLi(t, why, einmal(warum || erkSchritt(why, t)))));
}
const r2Res = (...lines) => el('div', { class: 'eq-res' }, lines.filter(Boolean).map((l) => (l instanceof Node ? l : el('div', {}, Array.isArray(l) ? [el('b', {}, cxRender(l[0])), l[1] && el('span', { class: 'eq-as' }, l[1])] : l))));
const r2Note = (t) => el('p', { class: 'muted small' }, t);

/* ---------- 4. Gleichungen ---------- */
const eqSign = (t) => t.replace(/^−/, '− ');
// Beide Seiten umformen, bis x allein steht. op ist „=“ oder ein Ungleichheitszeichen.
function linearSteps(L, R, v, op, steps) {
  const line = () => `${uText(L, v)} ${op} ${uText(R, v)}`;
  const sh = (t) => (t.startsWith('−') ? `+ ${t.slice(1)}` : `− ${t}`);
  for (let e = Math.max(L.length, R.length) - 1; e > 0; e--) {
    const c = R[e] || Q0; if (!c.n) continue;
    const part = []; for (let i = 0; i <= e; i++) part[i] = i === e ? c : Q0;
    L = uTrim(Array.from({ length: Math.max(L.length, e + 1) }, (_, i) => qSub(L[i] || Q0, part[i] || Q0))); R = uTrim(R.map((x, i) => (i === e ? Q0 : x)));
    steps.push([line(), `Auf beiden Seiten ${sh(uText(part, v))}`]);
  }
  if (L[0].n && L.length > 1) { const c = L[0]; L = L.map((x, i) => (i ? x : Q0)); R = [qSub(R[0], c)]; steps.push([line(), `Auf beiden Seiten ${sh(qText(c))}`]); }
  const a = L[1] || Q0, x = a.n ? qDiv(R[0], a) : null;
  if (x && !qIs(a, 1)) {
    const flip = a.n < 0 && op !== '=';
    if (flip) op = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }[op];
    const by = a.d === 1 || r2Dec ? `durch ${a.n < 0 ? `(${qText(a)})` : qText(a)} teilen` : `mal ${qText(qDiv(Q1, a)).replace(/^(−.*)$/, '($1)')} nehmen`;
    steps.push([`${v} ${op} ${qText(x)}`, `Beide Seiten ${by}${flip ? ', dabei dreht sich das Zeichen um' : ''}`]);
  }
  return { x, op };
}
const root2 = (h, s, sign) => ({ v: qVal(h) + sign * qVal(s.k) * Math.sqrt(s.r), q: s.r === 1 ? qAdd(h, sign < 0 ? qNeg(s.k) : s.k) : null, t: s.r === 1 ? qText(qAdd(h, sign < 0 ? qNeg(s.k) : s.k)) : `${h.n ? `${qText(h)} ` : ''}${sign < 0 ? (h.n ? '− ' : '−') : h.n ? '+ ' : ''}${rootText(s)}` });
const rootQ = (x) => ({ v: qVal(x), q: x, t: qText(x) });
// Quadratische Gleichung a·x² + b·x + c = 0
function quadSteps(co, v, steps, name = v) {
  const [c, b, a] = co, two = q2(2);
  if (!b.n) {
    const r = qDiv(qNeg(c), a);
    steps.push([`${v}^2 = ${qText(r)}`, `Nach ${v}² umstellen`]);
    if (r.n < 0) { steps.push([null, 'Eine Quadratzahl ist nie negativ.']); return []; }
    if (!r.n) return [rootQ(Q0)];
    const s = qRoot(r); steps.push([`${v} = ±${rootText(s)}`, 'Wurzel ziehen, plus und minus']);
    return [root2(Q0, s, -1), root2(Q0, s, 1)];
  }
  if (!c.n) {
    const r = qDiv(qNeg(b), a);
    steps.push([`${v} · (${uText([b, a], v)}) = 0`, `${v} ausklammern`], [`${v} = 0 oder ${uText([b, a], v)} = 0`.replace(' oder ', ' ; '), 'Ein Produkt ist 0, wenn ein Faktor 0 ist']);
    return [rootQ(Q0), rootQ(r)].sort((x, y) => x.v - y.v);
  }
  const h = qDiv(qNeg(b), qMul(two, a)), D = qSub(qMul(h, h), qDiv(c, a));
  const pm = (t) => (t.startsWith('−') ? `(${t})` : t), pq = (t) => (/[−/]/.test(t) ? `(${t})` : t);
  if (xs('eqWeg', 'pq') === 'abc') {
    const disc = qSub(qMul(b, b), qMul(q2(4), qMul(a, c)));
    steps.push([`${v} = (−b ± √(b^2 − 4·a·c))/(2·a)`, `Mitternachtsformel mit a = ${qText(a)}, b = ${qText(b)}, c = ${qText(c)}`]);
    steps.push([`D = ${pq(qText(b))}^2 − 4·${pm(qText(a))}·${pm(qText(c))} = ${qText(disc)}`, 'Diskriminante ausrechnen']);
    if (disc.n > 0) steps.push([`${v} = (${qText(qNeg(b))} ± √(${qText(disc)}))/(${qText(qMul(two, a))})`, 'Einsetzen']);
  } else {
    const p = qDiv(b, a), q = qDiv(c, a);
    if (!qIs(a, 1)) steps.push([`${uText([q, p, Q1], v)} = 0`, `Durch ${pm(qText(a))} teilen, damit ${v}² allein steht`]);
    steps.push([`${v} = −p/2 ± √((p/2)^2 − q)`, `pq-Formel mit p = ${qText(p)}, q = ${qText(q)}`]);
    steps.push([`D = ${pq(qText(h))}^2 − ${pm(qText(q))} = ${qText(D)}`, 'Das steht unter der Wurzel']);
    if (D.n > 0) steps.push([`${v} = ${qText(h)} ± ${D.d === 1 || r2Dec ? `√(${qText(D)})` : `√(${D.n}/${D.d})`}`, 'Einsetzen']);
  }
  if (D.n < 0) { steps.push([null, `Unter der Wurzel steht eine negative Zahl: keine reelle Lösung${name === v ? '' : ` für ${v}`}.`]); return []; }
  if (!D.n) { steps.push([`${v} = ${qText(h)}`, 'Die Wurzel ist 0: genau eine Lösung']); return [{ ...rootQ(h), m: 2 }]; }
  const s = qRoot(D);
  return [root2(h, s, -1), root2(h, s, 1)];
}
// Alle reellen Lösungen von a0 + a1·x + … = 0
function polyRoots(a, v, steps) {
  a = uTrim(a);
  const found = [];
  let zero = 0;
  while (a.length > 3 && !a[0].n) { a = a.slice(1); zero++; }
  if (zero) { found.push({ ...rootQ(Q0), m: zero }); steps.push([`${v}${zero > 1 ? `^${zero}` : ''} · (${uText(a, v)}) = 0`, `${v}${zero > 1 ? `^${zero}` : ''} ausklammern: eine Lösung ist ${v} = 0`.replace(/\^2/, '²').replace(/\^3/, '³')]); steps.push([`${uText(a, v)} = 0`, 'Den anderen Faktor untersuchen']); }
  while (a.length > 3) {
    if (a.length === 5 && !a[1].n && !a[3].n) {
      steps.push([`${uText([a[0], a[2], a[4]], 'z')} = 0`, `${v}² durch z ersetzen (Substitution)`]);
      const zs = quadSteps([a[0], a[2], a[4]], 'z', steps, v);
      zs.forEach((z) => {
        if (z.v < 0) { steps.push([`${v}^2 = ${z.t}`, 'Negativ, also hier keine Lösung']); return; }
        const s = z.q && qRoot(z.q);
        const t = s ? rootText(s) : `√(${z.t})`; steps.push([`${v}^2 = ${z.t}`, 'Zurück ersetzen und Wurzel ziehen']);
        if (z.v === 0) found.push(rootQ(Q0));
        else found.push({ v: -Math.sqrt(z.v), q: s && s.r === 1 ? qNeg(s.k) : null, t: `−${t}` }, { v: Math.sqrt(z.v), q: s && s.r === 1 ? s.k : null, t });
      });
      return merge(found);
    }
    const r = rationalRoot(a);
    if (r === null) {
      const f = (x) => a.reduceRight((s, c) => s * x + qVal(c), 0);
      const bound = 1 + Math.max(...a.map((c) => Math.abs(qVal(c)))) / Math.abs(qVal(a[a.length - 1]));
      const num = findRoots(f, -Math.min(bound, 1e4), Math.min(bound, 1e4), 40000);
      findExtrema(f, -Math.min(bound, 100), Math.min(bound, 100)).forEach((p) => { if (Math.abs(p.y) < 1e-9 && !num.some((x) => Math.abs(x - p.x) < 1e-4)) num.push(p.x); });
      steps.push([null, 'Hier gibt es keine glatte Lösung zum Ausprobieren. Der Rest ist mit einem Näherungsverfahren berechnet.']);
      num.forEach((x) => found.push({ v: x, q: null, t: fmtNum(x), approx: true }));
      return merge(found);
    }
    a = uDivRoot(a, r); found.push(rootQ(r));
    steps.push([`${v} = ${qText(r)}`, 'Lösung durch Ausprobieren gefunden'], [`${uText(a, v)} = 0`, `Polynomdivision durch (${uText([qNeg(r), Q1], v)})`]);
  }
  if (a.length === 3) found.push(...quadSteps(a, v, steps));
  else if (a.length === 2) { const x = qDiv(qNeg(a[0]), a[1]); found.push(rootQ(x)); }
  return merge(found);
  function merge(l) { const o = []; l.forEach((r) => { const same = o.find((x) => Math.abs(x.v - r.v) < 1e-9); if (same) same.m = (same.m || 1) + (r.m || 1); else o.push({ ...r }); }); return o.sort((x, y) => x.v - y.v); }
}
function rootLines(roots, v) {
  return roots.map((r, i) => { const d = fmtNum(r.v); return [`${v}${roots.length > 1 ? sub(i + 1) : ''} ${r.approx ? '≈' : '='} ${r.t}`, r.approx || d === r.t ? (r.m > 1 ? `${r.m === 2 ? 'doppelte' : `${r.m}-fache`} Lösung` : null) : `${cxIsExact(r.v, d) ? '=' : '≈'} ${d}`]; });
}
const r2IsDec = (raw) => /\d[.,]\d/.test(raw);
function solveEq(raw) {
  const parts = String(raw).split('=');
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return [el('p', { class: 'eq-err' }, 'Schreib genau ein „=“ mit etwas auf beiden Seiten, z. B. 2x + 3 = 11')];
  r2Dec = r2IsDec(raw);
  let L, R;
  try { L = ratOf(parts[0]); R = ratOf(parts[1]); } catch (e) { if (e instanceof R2Error) return [errBox(e.message)]; return solveOne(raw); }
  const vars = [...new Set([...pVars(L.n), ...pVars(L.d), ...pVars(R.n), ...pVars(R.d)])].filter((v) => v !== 'pi');
  try {
    if (vars.length > 1) return solveFormula(raw, L, R, vars);
    if (!vars.length) { const same = !pSub(pMul(L.n, R.d), pMul(R.n, L.d)).size; return [r2Res(same ? 'Die Gleichung stimmt immer.' : 'Falsche Aussage: Die beiden Seiten sind nicht gleich.')]; }
    const v = vars[0], steps = [];
    let l = L.n, r = R.n, den = null;
    if (!pConst(L.d) || !pConst(R.d)) {
      const same = pText(L.d) === pText(R.d);
      den = same ? coefs(L.d, v) : coefs(pMul(L.d, R.d), v);
      if (!same) { l = pMul(L.n, R.d); r = pMul(R.n, L.d); }
      steps.push([`${rText(L)} = ${rText(R)}`, 'Der Nenner darf nicht 0 werden'], [`${pText(l)} = ${pText(r)}`, 'Mit dem Nenner malnehmen']);
    } else if (`${pText(l)}=${pText(r)}`.replace(/\s/g, '') !== raw.replace(/\s/g, '').replace(/-/g, '−').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\*/g, '')) steps.push([`${pText(l)} = ${pText(r)}`, 'Jede Seite zusammenfassen']);
    const A = coefs(l, v), B = coefs(r, v), N = uTrim(coefs(pSub(l, r), v)), deg = N.length - 1;
    if (deg === 0) return [steps.length > 0 && r2Way(steps), r2Res(N[0].n ? 'Keine Lösung: Die Gleichung ist ein Widerspruch.' : `Die Gleichung stimmt für jedes ${v}${den ? ', bei dem der Nenner nicht 0 ist' : ''}.`)].filter(Boolean);
    let roots;
    if (deg === 1) roots = [rootQ(linearSteps(A, B, v, '=', steps).x)];
    else {
      if ((B.length > 1 || B[0].n) && !(deg === 2 && !N[1].n)) steps.push([`${uText(N, v)} = 0`, 'Alles auf eine Seite bringen']);
      roots = polyRoots(N, v, steps);
    }
    const out = roots.filter((x) => !den || Math.abs(den.reduceRight((s, c) => s * x.v + qVal(c), 0)) > 1e-9);
    if (out.length < roots.length) steps.push([null, `${roots.filter((x) => !out.includes(x)).map((x) => `${v} = ${x.t}`).join(' und ')} fällt weg, weil dort der Nenner 0 ist.`]);
    const nodes = [out.length ? r2Res(...rootLines(out, v)) : r2Res('Keine reelle Lösung'), erkGleichung(L, R, v, deg, out, den, out.length < roots.length), r2Way(steps)];
    if (deg > 1 && !den) {
      const f = factorText(N, v); if (f) nodes.push(el('p', { class: 'r2-extra' }, 'Faktorisiert: ', cxRender(`${f} = 0`)));
      nodes.push(el('button', { class: 'btn small-btn', onclick: () => r2ToGraph(uText(N, v).split(v).join('x')) }, uiIcon('chart-line'), ' Als Graph zeigen'));
    }
    return nodes;
  } catch (e) { if (e instanceof R2Error) return [errBox(e.message)]; return vars.length === 1 && vars[0] !== 'x' ? [errBox('Das kann ich nur mit x lösen.')] : solveOne(raw); }
}
function r2ToGraph(term) { calc.fx = [term.replace(/−/g, '-'), '', '']; calc.view = null; calc.mode = 'graph'; saveCalc(); renderCalc(); window.scrollTo(0, 0); }
// Formel mit mehreren Buchstaben nach einem davon umstellen
function solveFormula(raw, L, R, vars) {
  const want = vars.includes(calc.x.eqVar) ? calc.x.eqVar : vars.find((v) => v === 'x') || vars.filter((v) => !raw.split('=').some((t) => t.trim() === v)).pop() || vars[0];
  const pick = el('div', { class: 'r2-pick' }, el('span', {}, 'Umstellen nach'), vars.map((v) => el('button', { class: v === want ? 'on' : '', onclick: () => { setX('eqVar', v); renderCalc(); } }, v)));
  const steps = [];
  if (!pConst(L.d) || !pConst(R.d)) steps.push([`${pText(pMul(L.n, R.d))} = ${pText(pMul(R.n, L.d))}`, 'Mit dem Nenner malnehmen']);
  const N = pSub(pMul(L.n, R.d), pMul(R.n, L.d)), by = {};
  N.forEach((t) => { const e = t.m[want] || 0; (by[e] = by[e] || []).push({ c: t.c, m: mMul(t.m, { [want]: e }, -1) }); });
  const es = Object.keys(by).map(Number).filter((e) => e > 0);
  if (es.length !== 1 || es[0] > 3) return [pick, errBox(`Nach ${want} kann ich das nicht umstellen, weil es in verschiedenen Potenzen vorkommt. Wähl einen anderen Buchstaben.`)];
  const e = es[0], A = pOf(...by[e]), C = pScale(pOf(...(by[0] || [])), q2(-1)), flip = [...A.values()][0].c.n < 0 ? q2(-1) : Q1;
  const a = pScale(A, flip), c = pScale(C, flip), pw = e === 1 ? want : `${want}^${e}`;
  const left = a.size > 1 ? `${pw} · (${pText(a)})` : pText(pMul(a, pOf({ c: Q1, m: { [want]: e } })));
  steps.push([`${left} = ${pText(c)}`, a.size > 1 ? `Alles mit ${want} auf eine Seite, dann ${want} ausklammern` : `Alles mit ${want} auf eine Seite`]);
  const res = norm({ n: c, d: a }), t = rText(res);
  if (left !== pw) steps.push([`${pw} = ${t}`, `Durch ${pText(a)} teilen`]);
  let last = `${want} = ${t}`;
  if (e > 1) { last = `${want} = ${e === 2 ? '√' : '∛'}(${t})`; steps.push([last, e === 2 ? 'Wurzel ziehen (bei Größen wie Längen zählt nur das Plus)' : 'Dritte Wurzel ziehen']); }
  return [pick, r2Res([last]), erkFormel(want), r2Way(steps)];
}
// Als Produkt schreiben, z. B. 2·(x − 1)·(x + 3)
function factorText(a, v) {
  a = uTrim(a);
  if (a.length < 2) return null;
  let rest = uInt(a);
  if (rest[rest.length - 1].n < 0) rest = rest.map(qNeg);
  const k = qDiv(a[a.length - 1], rest[rest.length - 1]), lin = [];
  while (rest.length > 1) {
    const r = !rest[0].n ? Q0 : rationalRoot(rest);
    if (r === null) break;
    lin.push(r.n ? [q2(-r.n), q2(r.d)] : [Q0, Q1]); rest = uDivRoot(rest, r).map((c) => qDiv(c, q2(r.d)));
  }
  if (!lin.length || (lin.length === 1 && rest.length === 1 && qIs(k, 1) && lin[0][0].n)) if (qIs(k, 1)) return null;
  if (rest.length === 1) { /* vollständig zerlegt */ }
  const cnt = new Map(); lin.forEach((l) => { const t = uText(l, v); cnt.set(t, (cnt.get(t) || 0) + 1); });
  const parts = [...cnt].map(([t, n]) => (t === v ? `${v}${n > 1 ? `^${n}` : ''}` : `(${t})${n > 1 ? `^${n}` : ''}`)).sort((x, y) => x.startsWith('(') - y.startsWith('('));
  const c = rest.length === 1 ? qMul(k, rest[0]) : k;
  if (rest.length > 1) parts.push(`(${uText(rest, v)})`);
  if (qIs(c, -1)) return `−${parts.join(' · ')}`;
  return (qIs(c, 1) ? parts : [qText(c), ...parts]).join(' · ');
}

/* ---------- 5. Ungleichungen ---------- */
function solveIneq(raw) {
  const s = String(raw).replace(/<\s*=|=\s*</g, '≤').replace(/>\s*=|=\s*>/g, '≥'), m = /^([^<>≤≥=]+)([<>≤≥])([^<>≤≥=]+)$/.exec(s);
  if (!m) return [errBox('Schreib eine Ungleichung mit <, >, ≤ oder ≥, z. B. 2x − 3 < 7')];
  r2Dec = r2IsDec(raw);
  try {
    const L = ratOf(m[1]), R = ratOf(m[3]), op = m[2];
    if (!pConst(L.d) || !pConst(R.d)) r2Fail('Ungleichungen mit x im Nenner kann ich noch nicht lösen.');
    const N0 = pSub(L.n, R.n), vars = [...new Set([...pVars(L.n), ...pVars(R.n)])];
    if (vars.length > 1) r2Fail('Bitte nur einen Buchstaben verwenden.');
    const v = vars[0] || 'x', N = uTrim(coefs(N0, v)), ok = (y) => (Math.abs(y) < 1e-11 ? /[≤≥]/.test(op) : /[<≤]/.test(op) ? y < 0 : y > 0);
    if (N.length === 1) return [r2Res(ok(qVal(N[0])) ? 'Stimmt für jede Zahl.' : 'Keine Lösung')];
    const steps = [], line = `${pText(L.n)} ${op} ${pText(R.n)}`;
    if (line.replace(/\s/g, '') !== s.replace(/\s/g, '').replace(/-/g, '−')) steps.push([line, 'Jede Seite zusammenfassen']);
    let roots;
    if (N.length === 2) { roots = [rootQ(linearSteps(coefs(L.n, v), coefs(R.n, v), v, op, steps).x)]; }
    else {
      if (R.n.size) steps.push([`${uText(N, v)} ${op} 0`, 'Alles auf eine Seite bringen']);
      steps.push([`${uText(N, v)} = 0`, 'Zuerst die Nullstellen suchen']);
      roots = polyRoots(N, v, steps);
    }
    const f = (x) => N.reduceRight((t, c) => t * x + qVal(c), 0), cuts = roots.map((r) => r.v), eq = /[≤≥]/.test(op);
    const spots = [-Infinity, ...cuts, Infinity], parts = [];
    for (let i = 0; i < spots.length - 1; i++) { const a = spots[i], b = spots[i + 1], mid = a === -Infinity ? (b === Infinity ? 0 : b - 1) : b === Infinity ? a + 1 : (a + b) / 2; parts.push({ i, mid, in: ok(f(mid)) }); }
    if (N.length > 2) steps.push([null, `Probe in jedem Bereich: ${parts.map((p) => `${v} = ${fmtNum(p.mid, 4)} ${p.in ? 'passt' : 'passt nicht'}`).join(', ')}.`]);
    // benachbarte Bereiche verbinden, wenn die Grenze dazugehört
    const runs = [];
    parts.forEach((p) => { const last = runs[runs.length - 1]; if (p.in) { if (last && last.to === p.i && eq) last.to = p.i + 1; else runs.push({ from: p.i, to: p.i + 1 }); } });
    if (eq) cuts.forEach((_, i) => { if (!runs.some((r) => r.from <= i + 1 && r.to >= i + 1)) runs.push({ from: i + 1, to: i + 1 }); });
    runs.sort((a, b) => a.from - b.from);
    const t = (i) => roots[i - 1].t, le = eq ? '≤' : '<', ge = eq ? '≥' : '>';
    const text = runs.map((r) => (r.from === r.to ? `${v} = ${t(r.from)}` : r.from === 0 && r.to === spots.length - 1 ? null : r.from === 0 ? `${v} ${le} ${t(r.to)}` : r.to === spots.length - 1 ? `${v} ${ge} ${t(r.from)}` : `${t(r.from)} ${le} ${v} ${le} ${t(r.to)}`));
    const all = text.includes(null);
    const lines = !runs.length ? ['Keine Lösung'] : all ? ['Stimmt für jede Zahl.'] : text.map((x, i) => (i ? el('div', {}, el('span', { class: 'eq-as eq-or' }, 'oder'), el('b', {}, cxRender(x))) : [x]));
    return [r2Res(...lines), runs.length > 0 && !all && numberLine(roots, runs, eq, spots.length - 1), erkUngleichung(v, op, text, all, !runs.length, N.length - 1), r2Way(steps)].filter(Boolean);
  } catch (e) { return [errBox(e instanceof R2Error ? e.message : 'Das kann ich so nicht lösen. Es gehen Ungleichungen mit x, Zahlen und Hochzahlen.')]; }
}
function r2Svg(cls, w, h, inner, label) { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 ${w} ${h}" class="${cls}" role="img" aria-label="${label}">${inner}</svg>`; return t.content.firstChild; }
function numberLine(roots, runs, eq, end) {
  const W = 320, lo = roots[0].v, hi = roots[roots.length - 1].v, pad = Math.max((hi - lo) * 0.45, 1);
  const X = (v) => 16 + (v - lo + pad) / (hi - lo + 2 * pad) * (W - 32), at = (i) => (i === 0 ? 4 : i === end ? W - 4 : X(roots[i - 1].v));
  return r2Svg('r2-line', W, 52, `<line x1="4" x2="${W - 4}" y1="20" y2="20" class="ax"/>${runs.map((r) => `<line x1="${at(r.from)}" x2="${at(r.to)}" y1="20" y2="20" class="on"/>`).join('')}${roots.map((r) => `<circle cx="${X(r.v)}" cy="20" r="5.500" class="${eq ? 'full' : 'hole'}"/><text x="${X(r.v)}" y="45">${fmtNum(r.v, 4)}</text>`).join('')}`, 'Lösung auf dem Zahlenstrahl');
}

/* ---------- 6. Gleichungssysteme ---------- */
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
function gaussSteps(rows, vars, steps) { // rows: [Koeffizienten …, rechte Seite]
  const n = vars.length, text = (r) => `${pText(pOf(...vars.map((v, i) => ({ c: r[i], m: { [v]: 1 } }))))} = ${qText(r[n])}`;
  rows = rows.map((r, i) => ({ r, id: ROM[i] }));
  const lead = [];
  for (let c = 0, at = 0; c < n && at < rows.length; c++) {
    const cand = rows.slice(at).filter((x) => x.r[c].n);
    if (!cand.length) continue;
    const p = cand.find((x) => qIs(qAbs(x.r[c]), 1)) || cand[0];
    rows.splice(rows.indexOf(p), 1); rows.splice(at, 0, p); lead.push(c);
    for (let i = at + 1; i < rows.length; i++) {
      const o = rows[i]; if (!o.r[c].n) continue;
      const f = qDiv(o.r[c], p.r[c]), a = q2(f.d), b = q2(Math.abs(f.n));
      const was = o.id, neu = o.r.map((x, k) => qSub(qMul(x, a), qMul(p.r[k], q2(f.n))));
      rows[i] = { r: neu, id: `${was.replace(/'/g, '′')}′` };
      steps.push([text(neu), `${qIs(a, 1) ? '' : `${a.n} · `}${was} ${f.n < 0 ? '+' : '−'} ${qIs(b, 1) ? '' : `${b.n} · `}${p.id}: ${vars[c]} fällt weg`]);
    }
    at++;
  }
  if (rows.some((x) => x.r.slice(0, n).every((q) => !q.n) && x.r[n].n)) return { none: true };
  if (lead.length < n) return { many: rows.filter((x) => x.r.some((q) => q.n)).map((x) => text(x.r)) };
  const sol = Array(n);
  for (let k = n - 1; k >= 0; k--) {
    const { r, id } = rows[k]; let s = r[n];
    for (let j = k + 1; j < n; j++) s = qSub(s, qMul(r[j], sol[j]));
    sol[k] = qDiv(s, r[k]); const used = vars.slice(k + 1).filter((_, j) => r[k + 1 + j].n);
    steps.push([`${vars[k]} = ${qText(sol[k])}`, used.length ? `${used.join(' und ')} in ${id} einsetzen` : `Aus ${id} ausrechnen`]);
  }
  return { sol };
}
function solveSys(eqs) {
  if (eqs.length < 2) return [r2Note('Gib mindestens zwei Gleichungen ein.')];
  r2Dec = eqs.some(r2IsDec);
  try {
    const ps = eqs.map((e) => { const [l, r, more] = e.split('='); if (!r || !r.trim() || more !== undefined) r2Fail('Jede Zeile braucht genau ein „=“.'); const L = ratOf(l), R = ratOf(r); if (!pConst(L.d) || !pConst(R.d)) throw new Error('Nenner'); return pSub(L.n, R.n); });
    const vars = [...new Set(ps.flatMap(pVars))].sort();
    if (ps.some((p) => [...p.values()].some((t) => mDeg(t.m) > 1))) r2Fail('Das ist kein lineares System. Es gehen nur Buchstaben ohne Hochzahlen und ohne Malnehmen untereinander.');
    if (!vars.length) r2Fail('Hier fehlen die Buchstaben.');
    const rows = ps.map((p) => [...vars.map((v) => p.get(`${v}1`)?.c || Q0), qNeg(p.get('')?.c || Q0)]);
    const steps = rows.map((r, i) => [`${pText(pOf(...vars.map((v, k) => ({ c: r[k], m: { [v]: 1 } }))))} = ${qText(r[vars.length])}`, `Gleichung ${ROM[i]}`]);
    const g = gaussSteps(rows, vars, steps);
    if (g.none) return [r2Res('Keine Lösung: Eine Zeile ist ein Widerspruch.'), erkSystem(vars, 'none'), r2Way(steps)];
    if (g.many) return [r2Res('Unendlich viele Lösungen. Es bleibt übrig:', ...g.many.map((t) => [t])), erkSystem(vars, 'many'), r2Way(steps)];
    return [r2Res(...vars.map((v, i) => { const t = qText(g.sol[i]), d = fmtNum(qVal(g.sol[i])); return [`${v} = ${t}`, t === d ? null : `${cxIsExact(qVal(g.sol[i]), d) ? '=' : '≈'} ${d}`]; })), erkSystem(vars), r2Way(steps)];
  } catch (e) { return e instanceof R2Error ? [errBox(e.message)] : solveSystem(eqs); }
}

/* ---------- 7. Terme ---------- */
function monoRoot(t) { const m = {}; for (const v in t.m) { if (t.m[v] % 2) return null; m[v] = t.m[v] / 2; } if (t.c.n < 0) return null; const s = qRoot(t.c); return s.r === 1 ? { c: s.k, m } : null; }
function factorPoly(p) {
  const vars = pVars(p);
  if (p.size < 2) return null;
  if (vars.length === 1) { const f = factorText(coefs(p, vars[0]), vars[0]); return f ? { t: f } : null; }
  // Gemeinsames ausklammern, dann binomische Formeln suchen
  const ts = [...p.values()], g = {};
  vars.forEach((v) => { const e = Math.min(...ts.map((t) => t.m[v] || 0)); if (e) g[v] = e; });
  const l = ts.reduce((x, t) => x * t.c.d / cxGcd(x, t.c.d), 1), h = ts.reduce((x, t) => cxGcd(x, t.c.n * l / t.c.d), 0), k = q2(h, l);
  const r = pOf(...ts.map((t) => ({ c: qDiv(t.c, k), m: mMul(t.m, g, -1) }))), out = pOf({ c: k, m: g }), pre = qIs(k, 1) && !Object.keys(g).length ? '' : `${pText(out)} · `;
  const rs = [...r.values()], sq = rs.map(monoRoot);
  if (rs.length === 2) { const a = rs.findIndex((t) => t.c.n > 0), b = 1 - a, B = rs[b] && monoRoot({ c: qNeg(rs[b].c), m: rs[b].m }); if (sq[a] && B) return { t: `${pre}(${pText(pOf(sq[a]))} + ${pText(pOf(B))}) · (${pText(pOf(sq[a]))} − ${pText(pOf(B))})`, why: '3. binomische Formel' }; }
  if (rs.length === 3) {
    const two = rs.map((t, i) => i).filter((i) => sq[i]);
    for (const i of two) for (const j of two) if (i < j) for (const s of [1, -1]) {
      const A = pOf(sq[i]), B = pScale(pOf(sq[j]), q2(s)), sum = pAdd(A, B);
      if (!pSub(pMul(sum, sum), r).size) return { t: `${pre}(${pText(A)} ${s > 0 ? '+' : '−'} ${pText(pOf(sq[j]))})^2`, why: `${s > 0 ? 1 : 2}. binomische Formel` };
    }
  }
  return pre ? { t: `${pre}(${pText(r)})`, why: 'Gemeinsame Faktoren ausgeklammert' } : null;
}
function termOut(raw) {
  if (!raw.trim()) return [r2Note('Gib einen Term ein.')];
  if (/[=<>≤≥]/.test(raw)) return [errBox('Ein Term hat kein „=“. Nimm oben „Gleichung“.')];
  r2Dec = r2IsDec(raw);
  try {
    let T = ratOf(raw); const rows = [], vars = [...new Set([...pVars(T.n), ...pVars(T.d)])];
    const bin = /\(\s*([^()+\-−]+?)\s*([+\-−])\s*([^()+\-−]+?)\s*\)\s*(?:\^\s*2|²)/.exec(raw), third = /\(\s*([^()+\-−]+?)\s*([+\-−])\s*([^()+\-−]+?)\s*\)\s*[·*]?\s*\(\s*\1\s*(?!\2)[+\-−]\s*\3\s*\)/.exec(raw);
    const steps = [];
    if (bin) steps.push([`(a ${bin[2] === '+' ? '+' : '−'} b)^2 = a^2 ${bin[2] === '+' ? '+' : '−'} 2·a·b + b^2`, `${bin[2] === '+' ? 1 : 2}. binomische Formel mit a = ${bin[1]}, b = ${bin[3]}`]);
    if (third) steps.push(['(a + b)·(a − b) = a^2 − b^2', `3. binomische Formel mit a = ${third[1]}, b = ${third[3]}`]);
    if (pConst(T.d)) {
      rows.push([pText(T.n), 'Ausmultipliziert und zusammengefasst']);
      const f = factorPoly(T.n); if (f) rows.push([f.t, `Als Produkt geschrieben${f.why ? ` (${f.why})` : ''}`]);
    } else {
      rows.push([rText(T), 'Als ein Bruch']);
      if (vars.length === 1) {
        const v = vars[0], n = coefs(T.n, v), d = coefs(T.d, v), g = uGcd(n, d), F = (a) => factorText(a, v) || uText(a, v);
        steps.push([`(${F(n)})/(${F(d)})`, 'Zähler und Nenner in Faktoren zerlegen']);
        if (g.length > 1) { const [a] = uDivmod(n, g), [b] = uDivmod(d, g); T = norm({ n: uPoly(a, v), d: uPoly(b, v) }); rows.length = 0; rows.push([rText(T), 'Gekürzt']); steps.push([rText(T), `Durch (${uText(uInt(g), v)}) kürzen`]); }
        const bad = polyRoots(d, v, []); if (bad.length) rows.push([bad.map((r) => `${v} ≠ ${r.t}`).join(' ; '), 'Dort wäre der Nenner 0']);
      }
    }
    return [el('div', { class: 'r2-rows' }, rows.map(([t, w]) => el('div', {}, el('small', {}, w), el('b', {}, cxRender(t))))), erkTerm(raw, !pConst(T.d) || rows[0][1] === 'Gekürzt', rows.some(([, w]) => /^Als Produkt/.test(w))), steps.length > 0 && r2Way(steps)].filter(Boolean);
  } catch (e) { return [errBox(e instanceof R2Error ? e.message : 'Hier gehen Buchstaben, Zahlen, Klammern, + − · : und Hochzahlen.')]; }
}

/* ---------- 8. Bereich „Gleichung“ ---------- */
function eqPane(tab) {
  const conf = {
    one: { title: 'Gleichung lösen', hint: 'Auch Formeln: Bei mehreren Buchstaben kannst du wählen, wonach umgestellt wird.', val: () => calc.eq, set: (v) => { calc.eq = v; saveCalc(); }, run: solveEq, ph: 'z. B. x^2 - 5x + 6 = 0', keys: ['x', '²', '³', '^', '√(', '(', ')', '/', '='],
      ex: ['5x − 3 = 2x + 9', 'x^2 - 5x + 6 = 0', 'x^2 - 4x + 1 = 0', 'x^3 - 6x^2 + 11x - 6 = 0', 'x^4 - 5x^2 + 4 = 0', '(x+2)/(x-1) = 3', 'v = s/t', '2^x = 32', 'sin(x) = 0,5'] },
    ineq: { title: 'Ungleichung lösen', hint: 'Mit <, >, ≤ oder ≥. Die Lösung siehst du auch auf dem Zahlenstrahl.', val: () => xs('ineq', '-2x + 3 < 11'), set: (v) => setX('ineq', v), run: solveIneq, ph: 'z. B. 2x - 3 < 7', keys: ['x', '²', '^', '(', ')', '/', '<', '>', '≤', '≥'], ex: ['-2x + 3 < 11', 'x^2 - x - 6 ≥ 0', '3(x - 1) ≤ 5x + 7', 'x^2 < 9'] },
    term: { title: 'Term vereinfachen', hint: 'Ausmultiplizieren, zusammenfassen, faktorisieren und Brüche kürzen.', val: () => xs('term', '(x + 3)^2 - 4x'), set: (v) => setX('term', v), run: termOut, ph: 'z. B. (a + b)^2', keys: ['x', 'a', 'b', '²', '^', '(', ')', '+', '−', '/'], ex: ['(x + 3)^2 - 4x', '(2a - 3b)^2', '3(x + 2) - 2(x - 5)', '4x^2 - 9', '12ab + 18b', '(x^2 - 4)/(x - 2)'] },
  }[tab];
  const input = el('input', { class: 'calc-field', value: conf.val(), placeholder: conf.ph, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': conf.title });
  const res = el('div', { class: 'eq-out', 'aria-live': 'polite' });
  const go = () => { conf.set(input.value); res.replaceChildren(...conf.run(input.value)); };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { go(); input.blur(); } });
  setTimeout(go, 0);
  return el('div', { class: 'card' }, el('h2', {}, conf.title), r2Note(conf.hint),
    el('div', { class: 'row gap' }, input, el('button', { class: 'btn primary', onclick: go }, tab === 'term' ? 'Los' : 'Lösen')),
    calcInsertBar(conf.keys, () => input),
    el('div', { class: 'eq-examples' }, conf.ex.map((x) => el('button', { class: 'cx-chip', onclick: () => { input.value = x; go(); } }, cxPretty(x)))),
    tab === 'one' && el('div', { class: 'r2-pick' }, el('span', {}, 'Quadratische mit'), [['pq', 'pq-Formel'], ['abc', 'abc-Formel']].map(([id, n]) => el('button', { class: xs('eqWeg', 'pq') === id ? 'on' : '', onclick: () => { setX('eqWeg', id); renderCalc(); } }, n))),
    res);
}

/* ---------- 9. Gemeinsames für die neuen Werkzeuge ---------- */
function r2Live(fn) { // Ergebnis, das sich beim Tippen aktualisiert
  const res = el('div', { class: 'r2-out', 'aria-live': 'polite' });
  const run = () => { r2Dec = true; try { res.replaceChildren(...[fn()].flat().filter(Boolean)); } catch (e) { res.replaceChildren(e instanceof R2Error ? r2Note(e.message) : errBox('Prüf bitte deine Zahlen.')); } };
  setTimeout(run, 0);
  return { res, run };
}
const r2Get = (key, def = '') => { const t = String(xs(key, def)).trim(); return t ? numVal(t) : null; };
const r2N = (v, d = 8) => fmtNum(cxClean(v), d);
const r2P = (v) => { const t = r2N(v); return t.startsWith('−') ? `(${t})` : t; };
const r2Eq = (v) => (cxIsExact(cxClean(v), r2N(v)) ? '=' : '≈');
const r2Field = (key, def, label, run, unit) => labeled(label, el('span', { class: 'r2-in' }, field(key, def, { inputmode: 'decimal' }, run), unit && el('i', {}, unit)));

/* ---------- 10. Prozent, Zinsen, Dreisatz ---------- */
const PROZ = [['w', 'Prozentwert'], ['p', 'Prozentsatz'], ['g', 'Grundwert'], ['ch', 'Mehr oder weniger'], ['z', 'Zinsen'], ['zz', 'Zinseszins'], ['d3', 'Dreisatz']];
function renderProz() {
  const tab = xs('pzTab', 'w'), need = (...v) => { if (v.some((x) => x === null)) r2Fail('Füll alle Felder aus.'); return v; };
  const { res, run } = r2Live(() => {
    if (tab === 'w') { const [G, p] = need(r2Get('pzG', '80'), r2Get('pzP', '15')), W = G * p / 100; return [r2Res([`W ${r2Eq(W)} ${r2N(W)}`]), erkProzent('w', { G, p, W }), r2Way([['W = G · p/100', 'Prozentwert = Grundwert mal Prozentsatz'], [`W = ${r2P(G)} · ${r2P(p)}/100 = ${r2N(W)}`, 'Einsetzen'], [null, `Im Kopf: 1 % von ${r2N(G)} ist ${r2N(G / 100)}, 10 % sind ${r2N(G / 10)}.`]])]; }
    if (tab === 'p') { const [G, W] = need(r2Get('pzG', '80'), r2Get('pzW', '12')); if (!G) r2Fail('Der Grundwert darf nicht 0 sein.'); const p = W / G * 100; return [r2Res([`p ${r2Eq(p)} ${r2N(p, 6)} %`]), erkProzent('p', { G, p, W }), r2Way([['p = W/G · 100', 'Prozentsatz = Prozentwert durch Grundwert, mal 100'], [`p = ${r2N(W)}/${r2N(G)} · 100 ${r2Eq(p)} ${r2N(p, 6)}`, 'Einsetzen']])]; }
    if (tab === 'g') { const [W, p] = need(r2Get('pzW', '12'), r2Get('pzP', '15')); if (!p) r2Fail('Der Prozentsatz darf nicht 0 sein.'); const G = W / p * 100; return [r2Res([`G ${r2Eq(G)} ${r2N(G)}`]), erkProzent('g', { G, p, W }), r2Way([['G = W/p · 100', 'Erst auf 1 % rechnen, dann mal 100'], [`1 % ${r2Eq(W / p)} ${r2N(W / p)}`, `${r2N(W)} durch ${r2N(p)}`], [`G ${r2Eq(G)} ${r2N(G)}`, 'Mal 100']])]; }
    if (tab === 'ch') {
      const [G, p] = need(r2Get('pzG', '80'), r2Get('pzC', '-20')), q = 1 + p / 100, N = G * q;
      return [r2Res([`${r2N(N)}`, `Unterschied: ${r2N(N - G)}`]), erkProzent('ch', { G, p }), r2Way([[`q = 1 ${p < 0 ? '−' : '+'} ${r2N(Math.abs(p))}/100 = ${r2N(q)}`, `${p < 0 ? 'Abnahme' : 'Zunahme'}: Es bleiben ${r2N(100 + p)} % vom Anfang`], [`${r2P(G)} · ${r2N(q)} = ${r2N(N)}`, 'Anfangswert mal Faktor'], q > 0 && p ? [`${r2N(N)} : ${r2N(q)} = ${r2N(G)}`, 'Rückwärts: durch den Faktor teilen, nicht dieselben Prozent abziehen'] : null])];
    }
    if (tab === 'z') { const [K, p, t] = need(r2Get('pzK', '500'), r2Get('pzP2', '3'), r2Get('pzT', '180')), Z = K * p / 100 * t / 360; return [r2Res([`Z ${r2Eq(Z)} ${r2N(Z, 7)} €`]), erkProzent('z', { t }), r2Way([['Z = K · p/100 · t/360', 'Tageszinsen, ein Zinsjahr hat 360 Tage'], [`Z = ${r2N(K)} · ${r2P(p)}/100 · ${r2N(t)}/360 ${r2Eq(Z)} ${r2N(Z, 7)}`, 'Einsetzen'], [null, `Im ganzen Jahr wären es ${r2N(K * p / 100)} €.`]])]; }
    if (tab === 'zz') {
      const [K, p, n] = need(r2Get('pzK', '500'), r2Get('pzP2', '3'), r2Get('pzJ', '10')), q = 1 + p / 100; if (n < 0 || n > 1000) r2Fail('Wähl zwischen 0 und 1000 Jahren.');
      const E = K * q ** n, two = p > 0 ? Math.log(2) / Math.log(q) : null, ys = Array.from({ length: Math.min(Math.floor(n), 60) + 1 }, (_, i) => K * q ** i), hi = Math.max(...ys);
      const plot = ys.length > 1 && hi > 0 && r2Svg('r2-bars', 320, 90, ys.map((y, i) => `<rect x="${(4 + i * 312 / ys.length).toFixed(1)}" width="${(312 / ys.length * 0.72).toFixed(1)}" y="${(84 - y / hi * 78).toFixed(1)}" height="${(y / hi * 78).toFixed(1)}" rx="1.500"/>`).join(''), 'Guthaben in jedem Jahr');
      return [r2Res([`K${sub(Math.round(n))} ≈ ${fmtNum(Math.round(E * 100) / 100, 12)} €`, `davon Zinsen: ${fmtNum(Math.round((E - K) * 100) / 100, 12)} €`]), plot, n > 1 && p > 0 ? erkProzent('zz', { K, p, n }) : null, r2Way([['K = K₀ · q^n', `q = 1 + p/100 = ${r2N(q)}`], [`K = ${r2N(K)} · ${r2N(q)}^${r2N(n)}`, 'Einsetzen'], two && two < 1000 ? [null, `Verdoppelt hat sich das Geld nach etwa ${fmtNum(two, 3)} Jahren.`] : null])];
    }
    const [a, b, c] = need(r2Get('d3a', '4'), r2Get('d3b', '6'), r2Get('d3c', '10')), anti = xs('d3art', 'pro') === 'anti'; if (!a || !c) r2Fail('Die Mengen dürfen nicht 0 sein.');
    const one = anti ? a * b : b / a, x = anti ? one / c : one * c, row = (l, r, w) => el('tr', {}, el('td', {}, l), el('td', {}, r), el('td', {}, w || ''));
    return [r2Res([`x ${r2Eq(x)} ${r2N(x)}`]), erkProzent('d3', { anti }), el('table', { class: 'r2-d3' }, row(r2N(a), r2N(b)), row('1', r2N(one), anti ? `links : ${r2N(a)}, rechts · ${r2N(a)}` : `beide : ${r2N(a)}`), row(r2N(c), r2N(x), anti ? `links · ${r2N(c)}, rechts : ${r2N(c)}` : `beide · ${r2N(c)}`))];
  });
  const F = { G: () => r2Field('pzG', '80', tab === 'ch' ? 'Anfangswert' : 'Grundwert G (das Ganze)', run), P: () => r2Field('pzP', '15', 'Prozentsatz p', run, '%'), W: () => r2Field('pzW', '12', 'Prozentwert W (der Anteil)', run), C: () => r2Field('pzC', '-20', 'Änderung (minus = weniger)', run, '%'), K: () => r2Field('pzK', '500', 'Kapital K', run, '€'), P2: () => r2Field('pzP2', '3', 'Zinssatz p im Jahr', run, '%'), T: () => r2Field('pzT', '180', 'Tage t', run), J: () => r2Field('pzJ', '10', 'Jahre n', run) };
  const fields = { w: ['G', 'P'], p: ['G', 'W'], g: ['W', 'P'], ch: ['G', 'C'], z: ['K', 'P2', 'T'], zz: ['K', 'P2', 'J'] }[tab];
  return el('div', { class: 'card' }, el('h2', {}, 'Prozent und Dreisatz'), subTabs('pzTab', PROZ, 'w'),
    tab === 'd3' ? [el('div', { class: 'r2-pick' }, [['pro', 'Je mehr, desto mehr'], ['anti', 'Je mehr, desto weniger']].map(([id, n]) => el('button', { class: xs('d3art', 'pro') === id ? 'on' : '', onclick: () => { setX('d3art', id); renderCalc(); } }, n))),
      el('div', { class: 'r2-three' }, r2Field('d3a', '4', 'Menge', run), r2Field('d3b', '6', 'gehört zu', run), r2Field('d3c', '10', 'Neue Menge', run))]
      : el('div', { class: 'x-fields grid2' }, fields.map((k) => F[k]())), res);
}

/* ---------- 11. Einheiten umrechnen ---------- */
const UNITS = {
  len: ['Länge', { mm: 1e-3, cm: 0.01, dm: 0.1, m: 1, km: 1000, Zoll: 0.0254, Meile: 1609.344 }, 'km', 'm'],
  area: ['Fläche', { 'mm²': 1e-6, 'cm²': 1e-4, 'dm²': 0.01, 'm²': 1, a: 100, ha: 1e4, 'km²': 1e6 }, 'm²', 'cm²'],
  vol: ['Volumen', { 'mm³': 1e-9, 'cm³': 1e-6, ml: 1e-6, cl: 1e-5, 'dm³': 1e-3, l: 1e-3, hl: 0.1, 'm³': 1 }, 'l', 'cm³'],
  mass: ['Masse', { mg: 1e-6, g: 1e-3, kg: 1, t: 1000 }, 'kg', 'g'],
  time: ['Zeit', { ms: 1e-3, s: 1, min: 60, h: 3600, Tage: 86400, Wochen: 604800, Jahre: 31536000 }, 'h', 'min'],
  speed: ['Geschwindigkeit', { 'm/s': 1, 'km/h': 1 / 3.6, Knoten: 1.852 / 3.6, mph: 0.44704 }, 'km/h', 'm/s'],
  temp: ['Temperatur', { '°C': 1, '°F': 1, K: 1 }, '°C', '°F'],
  data: ['Daten', { Bit: 0.125, Byte: 1, kB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12 }, 'GB', 'MB'],
  en: ['Energie', { J: 1, kJ: 1e3, Wh: 3600, kWh: 3.6e6, cal: 4.184, kcal: 4184 }, 'kWh', 'kJ'],
  pr: ['Druck', { Pa: 1, hPa: 100, kPa: 1000, bar: 1e5 }, 'bar', 'hPa'],
  ang: ['Winkel', { '°': Math.PI / 180, rad: 1 }, '°', 'rad'],
};
const tempTo = { '°C': [(v) => v, (c) => c], '°F': [(v) => (v - 32) * 5 / 9, (c) => c * 9 / 5 + 32], K: [(v) => v - 273.15, (c) => c + 273.15] };
const tempHow = { '°C°F': 'mal 9/5, dann + 32', '°F°C': '− 32, dann mal 5/9', '°CK': '+ 273,15', 'K°C': '− 273,15', '°FK': '− 32, mal 5/9, + 273,15', 'K°F': '− 273,15, mal 9/5, + 32' };
function renderUmr() {
  const cat = UNITS[xs('uCat', 'len')] ? xs('uCat', 'len') : 'len', [, us, d1, d2] = UNITS[cat], kv = `uv_${cat}`;
  const from = us[xs(`ua_${cat}`, d1)] ? xs(`ua_${cat}`, d1) : d1, to = us[xs(`ub_${cat}`, d2)] ? xs(`ub_${cat}`, d2) : d2;
  const conv = (v, a, b) => (cat === 'temp' ? cxClean(tempTo[b][1](tempTo[a][0](v))) : cxClean(v * us[a] / us[b]));
  const { res, run } = r2Live(() => {
    const v = r2Get(kv, cat === 'temp' ? '20' : '3,5'); if (v === null) r2Fail('Gib eine Zahl ein.');
    const y = conv(v, from, to), k = cxClean(us[from] / us[to]), big = k >= 1, f = big ? k : cxClean(1 / k);
    const how = from === to ? null : cat === 'temp' ? tempHow[from + to] : cat === 'ang' ? (from === '°' ? 'mal π, geteilt durch 180' : 'mal 180, geteilt durch π') : `1 ${big ? from : to} ${r2Eq(f)} ${r2N(f)} ${big ? to : from}, also ${big ? 'mal' : 'geteilt durch'} ${r2N(f)}`;
    return [el('div', { class: 'eq-res r2-big' }, el('b', {}, `${r2N(y)} ${to}`), how && el('span', { class: 'eq-as' }, how)),
      el('div', { class: 'r2-units' }, Object.keys(us).filter((u) => u !== from && u !== to).map((u) => el('button', { onclick: () => { setX(`ub_${cat}`, u); renderCalc(); } }, el('b', {}, r2N(conv(v, from, u), 7)), el('span', {}, u)))),
      cat === 'time' && v * us[from] >= 60 && v * us[from] < 1e9 ? r2Note(`Als Zeitangabe: ${clock(v * us[from])}`) : null, erkEinheit(cat, big, from === to)];
  });
  const clock = (s) => { const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), r = cxClean(s % 60); return [d && `${d} ${d === 1 ? 'Tag' : 'Tage'}`, h && `${h} h`, m && `${m} min`, r && `${fmtNum(r, 4)} s`].filter(Boolean).join(' '); };
  const sel = (key, cur, name) => el('select', { class: 'calc-field', 'aria-label': name, onchange: (e) => { setX(key, e.target.value); renderCalc(); } }, Object.keys(us).map((u) => el('option', { value: u, selected: u === cur }, u)));
  return el('div', { class: 'card' }, el('h2', {}, 'Einheiten umrechnen'), subTabs('uCat', Object.entries(UNITS).map(([k, u]) => [k, u[0]]), 'len'),
    el('div', { class: 'r2-conv' }, field(kv, cat === 'temp' ? '20' : '3,5', { inputmode: 'decimal', 'aria-label': 'Wert' }, run), sel(`ua_${cat}`, from, 'Von'),
      el('button', { class: 'cx-tool', 'aria-label': 'Einheiten tauschen', onclick: () => { setX(`ua_${cat}`, to); setX(`ub_${cat}`, from); renderCalc(); } }, uiIcon('repeat')), sel(`ub_${cat}`, to, 'Nach')), res);
}

/* ---------- 12. Geometrie ---------- */
// Werte p: Eingaben, out: [Kürzel, Name, Rechnung, Formel]
const rt = Math.sqrt, PI = Math.PI;
const SHAPES = {
  kreis: ['Kreis', { r: 'Radius r' }, [['d', 'Durchmesser d', (p) => 2 * p.r, '2 · r'], ['U', 'Umfang U', (p) => 2 * PI * p.r, '2 · π · r'], ['A', 'Fläche A', (p) => PI * p.r ** 2, 'π · r^2']], '<circle cx="50" cy="40" r="32"/><path class="h" d="M50 40h32"/><text x="64" y="36">r</text>'],
  rechteck: ['Rechteck', { a: 'Seite a', b: 'Seite b' }, [['A', 'Fläche A', (p) => p.a * p.b, 'a · b'], ['U', 'Umfang U', (p) => 2 * (p.a + p.b), '2 · (a + b)'], ['d', 'Diagonale d', (p) => rt(p.a ** 2 + p.b ** 2), '√(a^2 + b^2)']], '<path d="M12 16h76v46H12z"/><path class="h" d="M12 62 88 16"/><text x="48" y="75">a</text><text x="91" y="42">b</text>'],
  dreieck: ['Dreieck', { g: 'Grundseite g', h: 'Höhe h' }, [['A', 'Fläche A', (p) => p.g * p.h / 2, '(g · h)/2']], '<path d="M10 64h80L38 12z"/><path class="h" d="M38 12v52"/><text x="48" y="77">g</text><text x="42" y="44">h</text>'],
  parallel: ['Parallelogramm', { g: 'Grundseite g', h: 'Höhe h' }, [['A', 'Fläche A', (p) => p.g * p.h, 'g · h']], '<path d="M8 62h62l22-44H30z"/><path class="h" d="M30 18v44"/><text x="38" y="75">g</text><text x="34" y="44">h</text>'],
  trapez: ['Trapez', { a: 'Seite a', c: 'Seite c', h: 'Höhe h' }, [['A', 'Fläche A', (p) => (p.a + p.c) / 2 * p.h, '(a + c)/2 · h']], '<path d="M8 62h84L70 18H30z"/><path class="h" d="M30 18v44"/><text x="48" y="75">a</text><text x="48" y="13">c</text><text x="34" y="44">h</text>'],
  sektor: ['Kreisausschnitt', { r: 'Radius r', w: 'Winkel α in Grad' }, [['b', 'Bogen b', (p) => p.w / 360 * 2 * PI * p.r, 'α/360 · 2 · π · r'], ['A', 'Fläche A', (p) => p.w / 360 * PI * p.r ** 2, 'α/360 · π · r^2']], '<path d="M20 64h62A62 62 0 0 0 51 10.300z"/><text x="48" y="77">r</text><text x="38" y="58">α</text>'],
  wuerfel: ['Würfel', { a: 'Kante a' }, [['V', 'Volumen V', (p) => p.a ** 3, 'a^3'], ['O', 'Oberfläche O', (p) => 6 * p.a ** 2, '6 · a^2'], ['e', 'Raumdiagonale e', (p) => p.a * rt(3), 'a · √(3)']], '<path d="M18 28h42v42H18zM18 28l18-18h42L60 28M78 10v42L60 70"/><text x="36" y="80">a</text>'],
  quader: ['Quader', { a: 'Länge a', b: 'Breite b', c: 'Höhe c' }, [['V', 'Volumen V', (p) => p.a * p.b * p.c, 'a · b · c'], ['O', 'Oberfläche O', (p) => 2 * (p.a * p.b + p.a * p.c + p.b * p.c), '2 · (a·b + a·c + b·c)'], ['e', 'Raumdiagonale e', (p) => rt(p.a ** 2 + p.b ** 2 + p.c ** 2), '√(a^2 + b^2 + c^2)']], '<path d="M8 32h58v34H8zM8 32l22-18h58L66 32M88 14v34L66 66"/><text x="35" y="78">a</text><text x="80" y="64">b</text><text x="0" y="53">c</text>'],
  zylinder: ['Zylinder', { r: 'Radius r', h: 'Höhe h' }, [['V', 'Volumen V', (p) => PI * p.r ** 2 * p.h, 'π · r^2 · h'], ['M', 'Mantel M', (p) => 2 * PI * p.r * p.h, '2 · π · r · h'], ['O', 'Oberfläche O', (p) => 2 * PI * p.r * (p.r + p.h), '2 · π · r · (r + h)']], '<ellipse cx="50" cy="16" rx="27" ry="8"/><path d="M23 16v46c0 11 54 11 54 0V16"/><path class="h" d="M50 16h27"/><text x="60" y="13">r</text><text x="81" y="44">h</text>'],
  kegel: ['Kegel', { r: 'Radius r', h: 'Höhe h' }, [['s', 'Mantellinie s', (p) => rt(p.r ** 2 + p.h ** 2), '√(r^2 + h^2)'], ['V', 'Volumen V', (p) => PI * p.r ** 2 * p.h / 3, '1/3 · π · r^2 · h'], ['M', 'Mantel M', (p) => PI * p.r * rt(p.r ** 2 + p.h ** 2), 'π · r · s'], ['O', 'Oberfläche O', (p) => PI * p.r * (p.r + rt(p.r ** 2 + p.h ** 2)), 'π · r · (r + s)']], '<path d="M20 62 50 8l30 54"/><ellipse cx="50" cy="62" rx="30" ry="9"/><path class="h" d="M50 8v54h30"/><text x="42" y="44">h</text><text x="62" y="59">r</text>'],
  pyramide: ['Pyramide', { a: 'Grundkante a (Quadrat)', h: 'Höhe h' }, [['V', 'Volumen V', (p) => p.a ** 2 * p.h / 3, '1/3 · a^2 · h'], ['s', 'Seitenhöhe s', (p) => rt(p.h ** 2 + p.a ** 2 / 4), '√(h^2 + (a/2)^2)'], ['O', 'Oberfläche O', (p) => p.a ** 2 + 2 * p.a * rt(p.h ** 2 + p.a ** 2 / 4), 'a^2 + 2 · a · s']], '<path d="M10 56 50 8l40 40M50 8l12 60M10 56l52 12 28-20"/><path class="h" d="M50 8v48M10 56l28-10 52 2"/><text x="30" y="73">a</text><text x="42" y="42">h</text>'],
  kugel: ['Kugel', { r: 'Radius r' }, [['V', 'Volumen V', (p) => 4 / 3 * PI * p.r ** 3, '4/3 · π · r^3'], ['O', 'Oberfläche O', (p) => 4 * PI * p.r ** 2, '4 · π · r^2']], '<circle cx="50" cy="40" r="32"/><path class="h" d="M18 40c0 11 64 11 64 0M50 40h32"/><text x="62" y="36">r</text>'],
};
const SHAPE_GROUPS = [['Fläche', ['kreis', 'rechteck', 'dreieck', 'parallel', 'trapez', 'sektor']], ['Körper', ['wuerfel', 'quader', 'zylinder', 'kegel', 'pyramide', 'kugel']]];
// Fehlt eine Eingabe, dafür ist ein Ergebnis bekannt: rückwärts suchen (alle Formeln wachsen mit den Werten)
function shapeSolve(sh, given) {
  const ps = Object.keys(sh[1]), miss = ps.filter((k) => given[k] === undefined), known = sh[2].filter(([k]) => given[k] !== undefined);
  if (Object.values(given).some((v) => !(v > 0))) r2Fail('Längen, Flächen und Winkel müssen größer als 0 sein.');
  const p = Object.fromEntries(ps.filter((k) => given[k] !== undefined).map((k) => [k, given[k]]));
  if (!miss.length && known.length) r2Fail(`Lass ein Feld leer. ${ps.length === 1 ? 'Eine Angabe reicht' : `${ps.length} Angaben reichen`}.`);
  if (miss.length > 1 || (miss.length === 1 && !known.length)) r2Fail(ps.length === 1 ? 'Gib einen Wert ein. Der Rest wird ausgerechnet.' : `Gib ${ps.length} Werte ein, egal welche. Der Rest wird ausgerechnet.`);
  if (known.length > 1) r2Fail('Das sind zu viele Angaben. Lass ein Feld leer.');
  if (miss.length) {
    const f = (x) => known[0][2]({ ...p, [miss[0]]: x }), want = given[known[0][0]];
    let lo = 1e-12, hi = 1e12;
    if (f(lo) > want * (1 + 1e-9)) r2Fail('Diese Werte passen nicht zusammen.');
    for (let i = 0; i < 200; i++) { const mid = rt(lo * hi); if (f(mid) < want) lo = mid; else hi = mid; }
    if (Math.abs(f(hi) - want) > want * 1e-6) r2Fail('Diese Werte passen nicht zusammen.');
    p[miss[0]] = Number(rt(lo * hi).toPrecision(12));
  }
  return { p, miss: miss[0], from: known[0] };
}
function renderForm() {
  const kind = xs('gfK', 'tri');
  const chips = el('div', { class: 'r2-shapes' }, [['Dreieck berechnen', ['tri']], ...SHAPE_GROUPS].map(([g, ids]) => el('div', {}, g !== 'Dreieck berechnen' && el('small', {}, g), el('div', {}, ids.map((id) => el('button', { class: kind === id ? 'on' : '', onclick: () => { setX('gfK', id); renderCalc(); } }, r2Svg('r2-ico', 100, 80, id === 'tri' ? '<path d="M8 66h84L36 10z"/><path class="h" d="M22 66a14 14 0 0 0-6-10"/>' : SHAPES[id][3].replace(/<text.*?<\/text>/g, ''), ''), id === 'tri' ? 'Dreieck lösen' : SHAPES[id][0]))))));
  setTimeout(() => { const on = $('.on', chips); if (on && chips.scrollWidth > chips.clientWidth) chips.scrollLeft = on.offsetLeft - chips.offsetLeft - (chips.clientWidth - on.offsetWidth) / 2; }, 0);
  return [el('div', { class: 'card' }, el('h2', {}, 'Geometrie'), chips), kind === 'tri' || !SHAPES[kind] ? triCard() : shapeCard(kind)];
}
function shapeCard(id) {
  const sh = SHAPES[id], key = (k) => `gf_${id}_${k}`, demo = id === 'sektor' ? { r: '5', w: '90' } : { r: '5', a: '6', b: '4', c: '3', g: '8', h: '5' };
  const names = { ...sh[1], ...Object.fromEntries(sh[2].map((o) => [o[0], o[1]])) }, inputs = {};
  const { res, run } = r2Live(() => {
    const given = {};
    for (const k in names) { inputs[k].placeholder = ''; const v = r2Get(key(k), sh[1][k] ? demo[k] : ''); if (v !== null) given[k] = v; }
    const { p, miss, from } = shapeSolve(sh, given), all = { ...p }; sh[2].forEach(([k, , f]) => { all[k] = f(p); });
    for (const k in names) if (given[k] === undefined) inputs[k].placeholder = r2N(all[k], 6);
    const put = (t) => t.replace(/√|[a-zα](?![a-z])/g, (c) => (c === '√' ? c : c === 'α' ? r2N(all.w, 6) : all[c] !== undefined ? r2N(all[c], 6) : c));
    const steps = [];
    if (miss) steps.push([`${from[0]} = ${from[3]}`, `Formel für ${from[1].replace(/ \w$/, '')}, nach ${miss === 'w' ? 'α' : miss} umgestellt`], [`${miss === 'w' ? 'α' : miss} ${r2Eq(all[miss])} ${r2N(all[miss], 7)}`, 'Eingesetzt und ausgerechnet']);
    sh[2].filter((o) => given[o[0]] === undefined).forEach(([k, n, , t]) => steps.push([`${k} = ${t} = ${put(t)} ${r2Eq(all[k])} ${r2N(all[k], 7)}`, n.replace(/ \w$/, ''), ERK_FORM[id]?.[k]]));
    return [erkFigur(id), r2Way(steps)];
  });
  for (const k in names) inputs[k] = field(key(k), sh[1][k] ? demo[k] : '', { inputmode: 'decimal' }, run);
  return el('div', { class: 'card' }, el('div', { class: 'r2-shape' }, el('div', {}, el('h2', {}, sh[0]), r2Note('Trag ein, was du kennst, und lass den Rest leer. Das Leere wird ausgerechnet, auch rückwärts.')), r2Svg('r2-fig', 100, 82, sh[3], sh[0])),
    el('div', { class: 'x-fields grid2' }, Object.keys(names).map((k) => labeled(names[k], inputs[k]))),
    el('button', { class: 'btn small-btn', onclick: () => { for (const k in names) setX(key(k), ''); renderCalc(); } }, 'Felder leeren'), res);
}
// Dreieck aus drei Angaben
function triSolve(g) {
  const S = ['a', 'b', 'c'], W = ['α', 'β', 'γ'], sides = S.filter((k) => g[k]), ang = W.filter((k) => g[k]);
  if (sides.length + ang.length !== 3) r2Fail(sides.length + ang.length < 3 ? 'Gib drei Werte ein, davon mindestens eine Seite.' : 'Genau drei Werte, bitte. Lass den Rest leer.');
  if (!sides.length) r2Fail('Aus drei Winkeln allein kennt man nur die Form. Gib mindestens eine Seite an.');
  if ([...sides, ...ang].some((k) => !(g[k] > 0))) r2Fail('Seiten und Winkel müssen größer als 0 sein.');
  const sin = (w) => Math.sin(w * DEG), cos = (w) => Math.cos(w * DEG), N = (v) => r2N(v, 6), op = (k) => W[S.indexOf(k)], si = (k) => S[W.indexOf(k)];
  const third = (t, st) => { const k = W.find((w) => !t[w]), o = W.filter((w) => w !== k); t[k] = 180 - t[o[0]] - t[o[1]]; if (t[k] <= 1e-9) r2Fail('Die Winkel sind zusammen größer als 180°. So ein Dreieck gibt es nicht.'); st.push([`${k} = 180° − ${N(t[o[0]])}° − ${N(t[o[1]])}° = ${N(t[k])}°`, 'Winkelsumme im Dreieck']); };
  const sinSide = (t, k, from, st) => { t[k] = t[from] * sin(t[op(k)]) / sin(t[op(from)]); st.push([`${k} = ${N(t[from])} · sin(${N(t[op(k)])}°)/sin(${N(t[op(from)])}°) ≈ ${N(t[k])}`, 'Sinussatz']); };
  const cosAng = (t, k, st) => { const [x, y] = S.filter((s) => s !== k), c = (t[x] ** 2 + t[y] ** 2 - t[k] ** 2) / (2 * t[x] * t[y]); if (Math.abs(c) >= 1) r2Fail('So ein Dreieck gibt es nicht: Zwei Seiten müssen zusammen länger sein als die dritte.'); t[op(k)] = Math.acos(c) / DEG; st.push([`cos(${op(k)}) = (${N(t[x])}^2 + ${N(t[y])}^2 − ${N(t[k])}^2)/(2 · ${N(t[x])} · ${N(t[y])})`, `Kosinussatz: ${op(k)} ≈ ${N(t[op(k)])}°`]); };
  const t = { ...g }, st = [];
  if (sides.length === 3) { const big = S.slice().sort((x, y) => t[y] - t[x]); cosAng(t, big[0], st); cosAng(t, big[1], st); third(t, st); return [{ t, st }]; }
  if (ang.length === 2) { third(t, st); S.filter((k) => !g[k]).forEach((k) => sinSide(t, k, sides[0], st)); return [{ t, st }]; }
  const w = ang[0], miss = S.find((k) => !g[k]);
  if (si(w) === miss) { // Winkel liegt zwischen den beiden Seiten
    const [x, y] = sides, right = Math.abs(t[w] - 90) < 1e-9; t[miss] = rt(t[x] ** 2 + t[y] ** 2 - 2 * t[x] * t[y] * cos(t[w]));
    st.push([right ? `${miss} = √(${N(t[x])}^2 + ${N(t[y])}^2) ${r2Eq(t[miss])} ${N(t[miss])}` : `${miss} = √(${N(t[x])}^2 + ${N(t[y])}^2 − 2 · ${N(t[x])} · ${N(t[y])} · cos(${N(t[w])}°)) ≈ ${N(t[miss])}`, right ? 'Satz des Pythagoras' : 'Kosinussatz']);
    cosAng(t, x, st); third(t, st); return [{ t, st }];
  }
  const A = si(w), B = sides.find((k) => k !== A), s = t[B] * sin(t[w]) / t[A];
  if (s > 1 + 1e-12) r2Fail(`So ein Dreieck gibt es nicht: Seite ${A} ist zu kurz.`);
  const first = Math.asin(Math.min(1, s)) / DEG;
  return (Math.abs(first - 90) < 1e-6 ? [90] : [first, 180 - first]).filter((x) => x + t[w] < 180 - 1e-9).map((x) => {
    const u = { ...g }, v = []; u[op(B)] = x;
    if (Math.abs(g[w] - 90) < 1e-9) { u[miss] = rt(g[A] ** 2 - g[B] ** 2); v.push([`${miss} = √(${N(g[A])}^2 − ${N(g[B])}^2) ${r2Eq(u[miss])} ${N(u[miss])}`, 'Satz des Pythagoras']); }
    v.push([`sin(${op(B)}) = ${N(g[B])} · sin(${N(g[w])}°)/${N(g[A])}`, `Sinussatz: ${op(B)} ≈ ${N(x)}°`]);
    third(u, v); if (!u[miss]) sinSide(u, miss, A, v);
    return { t: u, st: v };
  });
}
function triCard() {
  const F = [['a', '5'], ['b', '6'], ['c', '7'], ['α', ''], ['β', ''], ['γ', '']], inputs = {};
  const { res, run } = r2Live(() => {
    const g = {}; F.forEach(([k, d]) => { inputs[k].placeholder = ''; const v = r2Get(`tri_${k}`, d); if (v !== null) g[k] = v; });
    const sols = triSolve(g);
    F.forEach(([k]) => { if (g[k] === undefined) inputs[k].placeholder = r2N(sols[0].t[k], 5); });
    return sols.flatMap(({ t, st }, i) => {
      const A = t.a * t.b * Math.sin(t.γ * DEG) / 2, big = Math.max(t.α, t.β, t.γ);
      const kind = [Math.abs(big - 90) < 1e-6 ? 'rechtwinklig' : big > 90 ? 'stumpfwinklig' : 'spitzwinklig', new Set([t.a, t.b, t.c].map((x) => x.toFixed(6))).size === 1 ? 'gleichseitig' : new Set([t.a, t.b, t.c].map((x) => x.toFixed(6))).size === 2 ? 'gleichschenklig' : null].filter(Boolean).join(' und ');
      return [sols.length > 1 && el('h3', {}, `Möglichkeit ${i + 1} von 2`), triSvg(t),
        el('div', { class: 'r2-units flat' }, [...['a', 'b', 'c'].map((k) => [k, r2N(t[k], 6)]), ...['α', 'β', 'γ'].map((k) => [k, `${r2N(t[k], 5)}°`]), ['Fläche', r2N(A, 6)], ['Umfang', r2N(t.a + t.b + t.c, 6)], ['Höhe auf c', r2N(2 * A / t.c, 6)]].map(([k, v]) => el('div', {}, el('b', {}, v), el('span', {}, k)))),
        erkDreieck(t, kind), r2Way([...st, [`A = 1/2 · a · b · sin(γ) ≈ ${r2N(A, 6)}`, 'Fläche', 'Grundseite mal Höhe durch 2. Die Höhe auf a ist b · sin(γ).']])];
    });
  });
  F.forEach(([k, d]) => { inputs[k] = field(`tri_${k}`, d, { inputmode: 'decimal' }, run); });
  const ex = [['Drei Seiten', { a: '5', b: '6', c: '7' }], ['Rechtwinklig', { a: '3', b: '4', γ: '90' }], ['Zwei Seiten, ein Winkel', { b: '8', c: '6', α: '40' }], ['Eine Seite, zwei Winkel', { c: '10', α: '35', β: '65' }]];
  return el('div', { class: 'card' }, el('h2', {}, 'Dreieck berechnen'), r2Note('Drei Angaben reichen. α liegt gegenüber von a, β gegenüber von b, γ gegenüber von c.'),
    el('div', { class: 'eq-examples' }, ex.map(([n, v]) => el('button', { class: 'cx-chip', onclick: () => { F.forEach(([k]) => setX(`tri_${k}`, v[k] || '')); renderCalc(); } }, n))),
    el('div', { class: 'r2-three' }, F.map(([k]) => labeled(/[abc]/.test(k) ? `Seite ${k}` : `Winkel ${k} (°)`, inputs[k]))),
    el('button', { class: 'btn small-btn', onclick: () => { F.forEach(([k]) => setX(`tri_${k}`, '')); renderCalc(); } }, 'Felder leeren'), res);
}
function triSvg(t) {
  const pts = [[0, 0], [t.c, 0], [t.b * Math.cos(t.α * DEG), t.b * Math.sin(t.α * DEG)]], x0 = Math.min(0, pts[2][0]), x1 = Math.max(t.c, pts[2][0]), h = pts[2][1];
  const k = Math.min(250 / (x1 - x0), 150 / h), W = 320, ox = (W - (x1 - x0) * k) / 2, H = h * k + 60, P = pts.map(([x, y]) => [ox + (x - x0) * k, H - 30 - y * k]);
  const mid = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3], away = (x, y, d) => { const l = Math.hypot(x - mid[0], y - mid[1]) || 1; return [x + (x - mid[0]) / l * d, y + (y - mid[1]) / l * d + 4]; };
  const lab = (p, d, s, c = '') => { const [x, y] = away(p[0], p[1], d); return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${c}">${s}</text>`; }, m = (i, j) => [(P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2];
  return r2Svg('r2-tri', W, H.toFixed(0), `<path d="M${P.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}z"/>${lab(P[0], 13, 'A')}${lab(P[1], 13, 'B')}${lab(P[2], 13, 'C')}${lab(m(1, 2), 12, 'a', 's')}${lab(m(0, 2), 12, 'b', 's')}${lab(m(0, 1), 12, 'c', 's')}`, 'Zeichnung des Dreiecks');
}

/* ---------- 13. Zahlen: Primfaktoren, Teiler, ggT, kgV, Zahlensysteme ---------- */
function primes(n) { const f = []; for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) while (n % p === 0) { f.push(p); n /= p; } if (n > 1) f.push(n); return f; }
const primeText = (n) => { if (n < 2) return String(n); const c = new Map(); primes(n).forEach((p) => c.set(p, (c.get(p) || 0) + 1)); return [...c].map(([p, e]) => (e > 1 ? `${p}^${e}` : p)).join(' · '); };
function roman(n) { if (n < 1 || n > 3999) return null; let s = ''; [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(([v, t]) => { while (n >= v) { s += t; n -= v; } }); return s; }
function renderZahl() {
  const { res, run } = r2Live(() => {
    const raw = xs('zNum', '36 48').trim(), l = raw.split(/[\s;,+]+/).filter(Boolean);
    if (!l.length) r2Fail('Gib eine oder mehrere ganze Zahlen ein.');
    const ns = l.map((t) => { let v = NaN; if (/^0b[01]+$/i.test(t)) v = parseInt(t.slice(2), 2); else if (/^0x[\da-f]+$/i.test(t)) v = parseInt(t.slice(2), 16); else if (/^\d+$/.test(t)) v = Number(t); if (!(v >= 1 && v <= 1e12)) r2Fail('Bitte nur ganze Zahlen von 1 bis 1 Billion, getrennt durch Leerzeichen.'); return v; }).slice(0, 5);
    const out = [];
    if (ns.length > 1) {
      const g = ns.reduce(cxGcd), k = ns.reduce((a, b) => a / cxGcd(a, b) * b), steps = ns.map((n) => [`${n} = ${primeText(n)}`, 'In Primfaktoren zerlegen']);
      steps.push([`ggT = ${primeText(g)}${primeText(g) === String(g) ? '' : ` = ${g}`}`, 'Alles, was in jeder Zahl steckt']);
      if (k <= 1e12) steps.push([`kgV = ${primeText(k)}${primeText(k) === String(k) ? '' : ` = ${k}`}`, 'Jeder Faktor so oft, wie er höchstens vorkommt']);
      if (ns.length === 2) { let [a, b] = [Math.max(...ns), Math.min(...ns)]; const e = []; while (b && e.length < 9) { e.push(`${a} : ${b} = ${Math.floor(a / b)} Rest ${a % b}`); [a, b] = [b, a % b]; } steps.push([null, `Euklidischer Algorithmus: ${e.join(', ')}.`]); }
      out.push(r2Res([`ggT = ${g}`], k <= Number.MAX_SAFE_INTEGER ? [`kgV = ${fmtNum(k, 15)}`] : 'Das kgV ist zu groß.', g === 1 && 'Teilerfremd: Die Zahlen haben keinen gemeinsamen Teiler.'), k <= 1e12 ? erkZahlen(ns, g, k) : null, r2Way(steps));
    }
    ns.forEach((n) => {
      const prime = n > 1 && primes(n).length === 1, div = n <= 1e7 ? divisorsOf(n) : null, sum = [...String(n)].reduce((a, c) => a + Number(c), 0), by = [2, 3, 4, 5, 6, 8, 9, 10].filter((t) => n % t === 0), r = roman(n);
      out.push(el('div', { class: 'r2-num' }, el('h3', {}, fmtNum(n, 13)), el('div', { class: 'x-out' }, [['Primfaktoren', prime ? 'ist eine Primzahl' : cxRender(primeText(n))], div && [`Teiler (${div.length})`, div.length > 40 ? `${div.slice(0, 40).join(', ')} …` : div.join(', ')],
        ['Teilbar durch', by.length ? by.join(', ') : 'keine der Zahlen 2 bis 10'.replace('2 bis 10', '2, 3, 4, 5, 6, 8, 9, 10')], ['Quersumme', String(sum)], ['Binär', n.toString(2)], ['Hexadezimal', n.toString(16).toUpperCase()], r && ['Römisch', r]].filter(Boolean).map(([a, b]) => erkXRow(a, b)))));
    });
    return out;
  });
  return el('div', { class: 'card' }, el('h2', {}, 'Teiler, Primzahlen, ggT und kgV'), r2Note('Eine Zahl zerlegen oder mehrere vergleichen, mit Leerzeichen dazwischen. Binär geht mit 0b davor, hexadezimal mit 0x.'),
    field('zNum', '36 48', { inputmode: 'text', 'aria-label': 'Zahlen' }, run),
    el('div', { class: 'eq-examples' }, ['36 48', '360', '97', '12 18 30', '0b101101'].map((x) => el('button', { class: 'cx-chip', onclick: () => { setX('zNum', x); renderCalc(); } }, x))), res);
}

/* ---------- 14. Steckbriefaufgaben: Funktion aus Bedingungen ---------- */
function parseCond(line) { // -> [[Ableitung, x, Wert, Art]]
  const t = line.replace(/−/g, '-').replace(/[’´`]/g, "'").replace(/″|''/g, "''").replace(/′/g, "'").trim(), num = '([^|()=]+)';
  const Q = (s) => { const r = ratOf(s), c = pConst(r.n), d = pConst(r.d); if (!c || !d) throw new Error('Zahl'); return qDiv(c, d); };
  let m = new RegExp(`^f\\s*('{0,3})\\s*\\(${num}\\)\\s*=\\s*${num}$`).exec(t);
  if (m) return [[m[1].length, Q(m[2]), Q(m[3])]];
  m = new RegExp(`^([a-zäöü]*)\\s*[A-Z]?\\s*\\(${num}\\|${num}\\)$`, 'i').exec(t);
  if (m) {
    const w = m[1].toLowerCase(), x = Q(m[2]), y = Q(m[3]), base = [0, x, y];
    if (/^(hoch|hochpunkt|h)$/.test(w)) return [base, [1, x, Q0, 'max']];
    if (/^(tief|tiefpunkt|t)$/.test(w)) return [base, [1, x, Q0, 'min']];
    if (/^(extrem\w*|scheitel\w*|s)$/.test(w)) return [base, [1, x, Q0]];
    if (/^(wende\w*|w)$/.test(w)) return [base, [2, x, Q0]];
    if (/^sattel\w*$/.test(w)) return [base, [1, x, Q0], [2, x, Q0]];
    if (w === '' || /^(punkt|p|[a-z])$/.test(w)) return [base];
  }
  m = /^nullstelle\s*(?:x\s*=|bei)?\s*([^|()=]+)$/i.exec(t); if (m) return [[0, Q(m[1]), Q0]];
  m = /^steigung\s+(\S+)\s+(?:bei|in|an)\s+(?:x\s*=\s*)?(\S+)$/i.exec(t); if (m) return [[1, Q(m[2]), Q(m[1])]];
  return r2Fail(`Diese Zeile verstehe ich nicht: „${line.trim()}“`);
}
function renderSteck() {
  const { res, run } = r2Live(() => {
    const src = xs('stk', ''), sym = xs('stkSym', 'no'); r2Dec = r2IsDec(src);
    const lines = src.split('\n').filter((l) => l.trim()), conds = lines.flatMap(parseCond);
    if (!conds.length) r2Fail('Schreib jede Bedingung in eine eigene Zeile.');
    let n = conds.length, exps = sym === 'no' ? Array.from({ length: n }, (_, i) => n - 1 - i) : Array.from({ length: n }, (_, i) => (n - 1 - i) * 2 + (sym === 'odd' ? 1 : 0));
    if (exps[0] > 9) r2Fail('So viele Bedingungen brauche ich nicht. Höchstens Grad 9.');
    const names = [...'abcdefghij'].slice(0, n), pow = (x, e) => { let r = Q1; for (let i = 0; i < e; i++) r = qMul(r, x); return r; };
    const steps = [[`f(x) = ${exps.map((e, i) => `${names[i]}${e ? `·x${e > 1 ? `^${e}` : ''}` : ''}`).join(' + ')}`, `${n} ${n === 1 ? 'Bedingung' : 'Bedingungen'}, also Ansatz mit Grad ${exps[0]}`]];
    const rows = conds.map(([d, x, y]) => [...exps.map((e) => { let k = Q1; for (let i = 0; i < d; i++) k = qMul(k, q2(e - i)); return e < d ? Q0 : qMul(k, pow(x, e - d)); }), y]);
    conds.forEach(([d, x, y], i) => steps.push([`${pText(pOf(...names.map((v, k) => ({ c: rows[i][k], m: { [v]: 1 } }))))} = ${qText(y)}`, `${ROM[i] || i + 1}: f${'′'.repeat(d)}(${qText(x)}) = ${qText(y)}`]));
    const g = gaussSteps(rows.map((r) => r.slice()), names, steps);
    if (g.none) return [r2Way(steps), r2Res('Keine Lösung: Die Bedingungen widersprechen sich.')];
    if (g.many) return [r2Way(steps), r2Res('Nicht eindeutig: Es fehlt noch eine unabhängige Bedingung.')];
    const co = []; exps.forEach((e, i) => { co[e] = g.sol[i]; }); for (let i = 0; i < co.length; i++) co[i] = co[i] || Q0;
    const f = uTrim(co), t = uText(f, 'x'), second = (x) => f.reduce((s, c, e) => s + (e > 1 ? qVal(c) * e * (e - 1) * x ** (e - 2) : 0), 0);
    const wrong = conds.find(([, x, , k]) => (k === 'max' && second(qVal(x)) > 1e-12) || (k === 'min' && second(qVal(x)) < -1e-12));
    return [r2Res([`f(x) = ${t}`]), wrong && r2Note(`Achtung: Bei x = ${qText(wrong[1])} liegt mit diesen Bedingungen ein ${wrong[3] === 'max' ? 'Tiefpunkt' : 'Hochpunkt'} statt ein ${wrong[3] === 'max' ? 'Hochpunkt' : 'Tiefpunkt'}. So eine Funktion gibt es also nicht.`.replace('statt ein ', 'statt einem ')),
      el('button', { class: 'btn small-btn', onclick: () => r2ToGraph(t) }, uiIcon('chart-line'), ' Als Graph zeigen'), erkSteck(), r2Way(steps)];
  });
  if (calc.x.stk === undefined) setX('stk', 'Hochpunkt (0|4)\nTiefpunkt (2|0)');
  const ta = el('textarea', { class: 'calc-field mono', rows: 4, spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'Bedingungen', oninput: (e) => { setX('stk', e.target.value); clearTimeout(run._t); run._t = setTimeout(run, 300); } }); ta.value = calc.x.stk;
  const ex = [['Gerade durch zwei Punkte', '(1|2)\n(4|8)'], ['Parabel durch drei Punkte', '(-1|6)\n(1|2)\n(2|3)'], ['Hoch- und Tiefpunkt', 'Hochpunkt (0|4)\nTiefpunkt (2|0)'], ['Wendepunkt und Steigung', "Wendepunkt (0|0)\nf'(0) = -3\nNullstelle 3"]];
  return el('div', { class: 'card' }, el('h2', {}, 'Funktion aus Bedingungen'), r2Note('Für Steckbriefaufgaben: Schreib jede Bedingung in eine eigene Zeile, der Grad ergibt sich daraus.'), ta,
    r2Note("Das geht: (1|2), f(1) = 2, f'(1) = 0, Hochpunkt (0|4), Tiefpunkt, Wendepunkt, Sattelpunkt, Nullstelle 3, Steigung 2 bei 1"),
    el('div', { class: 'eq-examples' }, ex.map(([n, t]) => el('button', { class: 'cx-chip', onclick: () => { setX('stk', t); setX('stkSym', 'no'); renderCalc(); } }, n))),
    el('div', { class: 'r2-pick' }, el('span', {}, 'Symmetrie'), [['no', 'egal'], ['even', 'zur y-Achse'], ['odd', 'zum Ursprung']].map(([id, n]) => el('button', { class: xs('stkSym', 'no') === id ? 'on' : '', onclick: () => { setX('stkSym', id); renderCalc(); } }, n))), res);
}

/* ---------- 15. Übersicht aller Werkzeuge ---------- */
const CALC_ALL = [
  ['Für jeden Tag', [['calc', 'Brüche, Wurzeln, Klammern, mit Rechenweg'], ['proz', 'Prozent, Zinsen, Dreisatz'], ['umr', 'Längen, Flächen, Zeit, Temperatur und mehr'], ['sprint', '60 Sekunden gegen die Uhr']]],
  ['Mittelstufe', [['eq', 'Gleichungen, Systeme, Ungleichungen, Terme, Formeln umstellen'], ['graph', 'Funktionen zeichnen, mit Schiebereglern'], ['form', 'Dreiecke, Flächen und Körper, auch rückwärts'], ['zahl', 'Primfaktoren, Teiler, ggT, kgV, binär'], ['stats', 'Mittelwert, Median, Boxplot']]],
  ['Oberstufe', [['ana', 'Kurvendiskussion, Ableitung, Integral'], ['stk', 'Funktion aus Bedingungen finden'], ['geo', 'Geraden, Ebenen, Abstände'], ['mat', 'Determinante, Inverse, Potenzen'], ['stoch', 'Binomial, Normal, Kombinatorik']]],
];
function renderAlle() {
  return el('div', { class: 'r2-all' }, CALC_ALL.map(([g, l]) => el('section', {}, el('h2', {}, g), l.map(([id, d]) => { const m = CALC_MODES.find((x) => x[0] === id); return el('button', { onclick: () => { calc.mode = id; saveCalc(); renderCalc(); window.scrollTo(0, 0); } }, uiIcon(m[1]), el('span', {}, el('b', {}, m[2]), el('small', {}, d)), uiIcon('chevron-right')); }))));
}
