/* NextClassmate – Mathe-Rechner (Rechner, Gleichungen, Graph, Statistik)
   Rechnet mit math.js (lokal unter vendor/mathjs, funktioniert offline). */
'use strict';

const CALC_KEY = 'schulplaner.calc';
const CALC_HISTORY_MAX = 20;
let M = null;            // math.js, wird erst beim Öffnen geladen
let mathLoading = null;
const calc = (() => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(CALC_KEY)) || {}; } catch (e) { s = {}; }
  return {
    mode: s.mode || 'calc', angle: s.angle || 'deg', sci: !!s.sci, steps: s.steps === true,
    // pos = Schreibmarke, done = fertig gerechnet (nach „=“), swap = andere Schreibweise des Ergebnisses
    expr: '', pos: 0, done: null, swap: false, ans: s.ans ?? 0,
    // ältere Einträge hatten den Näherungswert mit im Text: „11/12   (≈ 0,9167)“
    history: Array.isArray(s.history) ? s.history.slice(0, CALC_HISTORY_MAX).map((h) => ({ expr: String(h.expr), res: String(h.res).split(/\s{2,}\(| = /)[0], flat: h.flat })) : [],
    eq: s.eq || 'x^2 - 5x + 6 = 0', sys: s.sys || ['2x + 3y = 12', 'x - y = 1', ''],
    fx: s.fx || ['x^2 - 4', '', ''], view: null, stats: s.stats || '', x: s.x && typeof s.x === 'object' ? s.x : {},
    shift: false, kbd: false,
  };
})();
function saveCalc() {
  const { mode, angle, sci, steps, ans, history, eq, sys, fx, stats, x } = calc;
  localStorage.setItem(CALC_KEY, JSON.stringify({ mode, angle, sci, steps, ans, history, eq, sys, fx, stats, x }));
}
function loadMath() {
  if (M) return Promise.resolve(M);
  if (!mathLoading) {
    const hole = () => new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = 'vendor/mathjs/math.min.js?v=15.3.0';
      sc.onload = () => { if (!window.math) { rej(new Error('math')); return; } M = window.math; res(M); };
      sc.onerror = () => { sc.remove(); rej(new Error('math')); };
      document.head.append(sc);
    });
    // Ein kurzer Aussetzer soll nicht gleich als Fehler erscheinen: einmal von allein nachladen
    mathLoading = hole().catch(() => new Promise((ok) => { setTimeout(ok, 700); }).then(hole)).catch((e) => { mathLoading = null; throw e; });
  }
  return mathLoading;
}

/* ---------- Eingabe vorbereiten und Ergebnis formatieren ---------- */
const DEG = Math.PI / 180;
function angleScope(extra = {}, mode = calc.angle) {
  if (mode !== 'deg') return { ...extra };
  const num = (x) => (typeof x === 'number' ? x : M.number(x));
  return {
    sin: (x) => fixTiny(Math.sin(num(x) * DEG)), cos: (x) => fixTiny(Math.cos(num(x) * DEG)), tan: (x) => {
      const d = ((num(x) % 180) + 180) % 180; if (Math.abs(d - 90) < 1e-12) return Infinity; return fixTiny(Math.tan(num(x) * DEG));
    },
    asin: (x) => Math.asin(num(x)) / DEG, acos: (x) => Math.acos(num(x)) / DEG, atan: (x) => Math.atan(num(x)) / DEG,
    ...extra,
  };
}
const fixTiny = (v) => (Math.abs(v) < 1e-13 ? 0 : Math.abs(v - Math.round(v)) < 1e-11 * Math.max(1, Math.abs(v)) ? Math.round(v) : v);
// Matrizen und Vektoren: [1 2; 3 4] oder [1,2;3,4] (ohne Leerzeichen: Komma trennt)
function prepBrackets(e) {
  return e.replace(/\[([^\[\]]*)\]/g, (m, inner) => {
    const spaced = /\d\s+[\d−\-(.]/.test(inner) || /,\s/.test(inner);
    const rows = inner.split(';').map((r) => {
      let t = r.trim();
      if (spaced) t = t.replace(/(\d),(\d)/g, '$1.$2').replace(/,\s*/g, ' ').trim().split(/\s+/).join('__C__');
      else t = t.replace(/,/g, '__C__');
      return t;
    });
    return `[${rows.join('__R__')}]`;
  });
}
function prep(raw) {
  let e = prepBrackets(String(raw));
  // 2log(100), 2Ans, π(2 + 1), 2e + 3: hier fehlt nur das Malzeichen
  e = e.replace(/(\d)(?=(?:ln|lg|log)\(|Ans\b|ans\b)/g, '$1*').replace(/(\d)e(?=\s*[-−+])/g, '$1*e').replace(/π(?=\s*[\d(a-zA-Z√∛])/g, 'π*');
  e = e.replace(/×|·/g, '*').replace(/÷|:/g, '/').replace(/−/g, '-').replace(/π/g, 'pi')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/√\(/g, 'sqrt(').replace(/∛\(/g, 'cbrt(').replace(/√(\d+(?:[.,]\d+)?)/g, 'sqrt($1)')
    .replace(/(\d),(\d)/g, '$1.$2')            // 2,5 -> 2.5 (Komma als Dezimalzeichen)
    .replace(/(^|[^a-zA-Z])([xyz])\s*(?=\()/g, '$1$2*')   // x(x − 3) ist x mal Klammer
    .replace(/;/g, ',')                         // log(8; 2) -> Trennzeichen
    .replace(/\bAns\b|\bans\b/g, `(${calc.ans})`)
    .replace(/\bln\(/g, '__LN__(').replace(/\blg\(/g, 'log10(').replace(/\blog\(/g, '__LOG__(')
    .replace(/__LN__\(/g, 'log(').replace(/(\d)e\^/g, '$1*e^').replace(/\be\^/g, 'exp(1)^')
    .replace(/\|([^|]+)\|/g, 'abs($1)');         // |x| -> Betrag
  // log(x) = Zehnerlogarithmus, log(x; b) = Logarithmus zur Basis b
  e = e.replace(/__LOG__\(/g, 'logb(').replace(/__C__/g, ',').replace(/__R__/g, ';');
  // fehlende schließende Klammern ergänzen (wie viele Taschenrechner)
  const open = (e.match(/\(/g) || []).length - (e.match(/\)/g) || []).length;
  if (open > 0 && open < 6) e += ')'.repeat(open);
  return e;
}
function logb(x, b) { return b === undefined ? Math.log10(M.number(x)) : Math.log(M.number(x)) / Math.log(M.number(b)); }
function evalExpr(raw, extra) {
  const scope = angleScope({ logb, ...(typeof CALC_FNS !== 'undefined' ? CALC_FNS : {}), ...extra });
  return M.evaluate(prep(raw), scope);
}
function fmtNum(v, digits = 10) {
  if (typeof v !== 'number') return null;
  if (Number.isNaN(v)) return 'nicht definiert';
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞';
  v = fixTiny(v);
  const a = Math.abs(v);
  if (a !== 0 && (a >= 1e12 || a < 1e-7)) {
    const [m, ex] = v.toExponential(digits - 3).split('e');
    return `${trimZeros(m).replace('.', ',')} · 10^${Number(ex)}`;
  }
  return trimZeros(String(Number(v.toPrecision(digits)))).replace('.', ',').replace('-', '−');
}
const trimZeros = (s) => (s.includes('.') && !s.includes('e') ? s.replace(/\.?0+$/, '') : s);
function fmtResult(r) {
  if (typeof r === 'number') return fmtNum(r);
  if (typeof r === 'boolean') return r ? 'wahr' : 'falsch';
  if (r && r.isComplex) {
    const re = fixTiny(r.re), im = fixTiny(r.im);
    return `${re ? fmtNum(re) + ' ' : ''}${im < 0 ? '− ' : re ? '+ ' : ''}${fmtNum(Math.abs(im)) === '1' ? '' : fmtNum(Math.abs(im))}i`;
  }
  if (r && r.isFraction) return M.format(r, { fraction: 'ratio' });
  if (r && r.isUnit) return M.format(r, { precision: 10 }).replace(/(\d)\.(\d)/g, '$1,$2');
  if (r && (r.isMatrix || Array.isArray(r))) {
    const a = r.isMatrix ? r.toArray() : r;
    const f = (v) => (typeof v === 'number' ? fmtNum(v, 8) : fmtResult(v));
    return Array.isArray(a[0]) ? `[${a.map((row) => row.map(f).join('  ')).join(' ; ')}]` : `(${a.map(f).join(' | ')})`;
  }
  if (r && r.isResultSet) return fmtResult(r.entries[r.entries.length - 1]);
  if (typeof r === 'function') return 'Funktion';
  return M.format(r, { precision: 10 });
}
// Als Bruch darstellbar? (kleiner Nenner)
function asFraction(v) {
  if (typeof v !== 'number' || !Number.isFinite(v) || Number.isInteger(v)) return null;
  try {
    const f = M.fraction(v);
    const n = Number(f.n), d = Number(f.d);
    if (d > 1000 || Math.abs(Number(f.s) * n / d - v) > 1e-10) return null;
    const sign = Number(f.s) < 0 ? '−' : '';
    if (n > d) { const whole = Math.floor(n / d), rest = n % d; return { text: `${sign}${n}/${d}`, mixed: `${sign}${whole} ${rest}/${d}` }; }
    return { text: `${sign}${n}/${d}` };
  } catch (e) { return null; }
}
function friendlyError(e, raw) {
  // mathjs hängt „(char 3)“ an, das ist keine fehlende Klammer
  const m = String(e.message || e).replace(/\s*\(char \d+\)/g, '');
  if (/Parenthesis|\)/.test(m)) return 'Da fehlt eine Klammer';
  if (/Undefined symbol (\w+)/.test(m)) return `Unbekannt: ${m.match(/Undefined symbol (\w+)/)[1]}`;
  if (/Unexpected end/.test(m)) return 'Die Rechnung ist noch nicht fertig';
  if (/Unexpected operator|Value expected/.test(m)) return 'Da stimmt ein Rechenzeichen nicht';
  if (/Units do not match/.test(m)) return 'Die Einheiten passen nicht zusammen';
  return 'Das kann ich so nicht rechnen';
}

/* ---------- Ansicht ---------- */
const CALC_MODES = [['alle', 'layout-grid', 'Alle'], ['calc', 'calculator', 'Rechner'], ['eq', 'variable', 'Gleichung'], ['graph', 'chart-line', 'Graph'], ['proz', 'percent', 'Prozent'], ['umr', 'ruler', 'Umrechnen'], ['form', 'triangle-right', 'Geometrie'], ['zahl', 'hash', 'Zahlen'], ['ana', 'function-square', 'Analysis'], ['stk', 'target', 'Steckbrief'], ['geo', 'move', 'Vektoren'], ['mat', 'grid-3x3', 'Matrix'], ['stoch', 'dice-5', 'Stochastik'], ['stats', 'chart-column', 'Statistik'], ['sprint', 'zap', 'Kopfrechnen']];
function renderCalc() {
  const box = $('#calc-main');
  if (!box) return;
  if (!M) {
    box.replaceChildren(el('div', { class: 'card center muted' }, 'Rechner wird geladen …'));
    const hinweis = (fehler) => box.replaceChildren(netzHinweis({ was: 'Der Rechner', nochmal: renderCalc, fehler }));
    // Laden und Zeichnen getrennt abfangen: Ein Fehler beim Zeichnen hat nichts mit dem Internet zu tun
    loadMath().then(() => { try { renderCalc(); } catch (e) { hinweis(true); throw e; } }, () => hinweis(false));
    return;
  }
  const strip = $('.calc-modes', box)?.scrollLeft || 0;
  const tabs = el('div', { class: 'calc-modes', role: 'tablist', 'aria-label': 'Bereich' }, CALC_MODES.map(([id, icon, name]) => el('button', {
    class: calc.mode === id ? 'on' : '', role: 'tab', 'aria-selected': calc.mode === id ? 'true' : 'false', onclick: () => { calc.mode = id; saveCalc(); renderCalc(); },
  }, uiIcon(icon), name)));
  const extra = { alle: renderAlle, proz: renderProz, umr: renderUmr, form: renderForm, zahl: renderZahl, stk: renderSteck, sprint: typeof renderSprint === 'function' && renderSprint, ana: typeof renderAna === 'function' && renderAna, geo: typeof renderGeo === 'function' && renderGeo, mat: typeof renderMat === 'function' && renderMat, stoch: typeof renderStoch === 'function' && renderStoch };
  const body = calc.mode === 'eq' ? renderEq() : calc.mode === 'graph' ? renderGraph() : calc.mode === 'stats' ? renderStats() : extra[calc.mode] ? extra[calc.mode]() : renderBasic();
  box.dataset.mode = calc.mode;
  box.replaceChildren(tabs, ...[body].flat().filter(Boolean));
  // gewählten Bereich ins Bild holen, ohne die Seite zu verschieben
  tabs.scrollLeft = strip;
  const on = $('.on', tabs);
  if (on && (on.offsetLeft < tabs.scrollLeft + 24 || on.offsetLeft + on.offsetWidth > tabs.scrollLeft + tabs.clientWidth - 24)) tabs.scrollLeft = on.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2;
  if (calc.mode === 'graph') requestAnimationFrame(drawGraph);
}

/* --- 1. Rechner --- */
// [Beschriftung, Eingabe, Art, Name zum Vorlesen]
const KEYS_SCI = [
  [['2nd', 'SHIFT', 'sh', 'Zweite Belegung'], ['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['π', 'π', '', 'Pi']],
  [['x^n', '^', '', 'Hoch'], ['ⁿ√', 'nthRoot(;)', '', 'n-te Wurzel'], ['ln', 'ln('], ['log', 'log('], ['e', 'e']],
];
const KEYS = [
  [['(', '(', 'aux', 'Klammer auf'], [')', ')', 'aux', 'Klammer zu'], ['FRAC', '/', 'aux', 'Bruch'], ['x^2', '²', 'aux', 'Hoch zwei'], ['√', '√(', 'aux', 'Wurzel']],
  [['7'], ['8'], ['9'], ['DEL', 'DEL', 'del', 'Löschen'], ['AC', 'AC', 'del', 'Alles löschen']],
  [['4'], ['5'], ['6'], ['×', '×', 'op', 'Mal'], ['÷', '÷', 'op', 'Geteilt']],
  [['1'], ['2'], ['3'], ['+', '+', 'op', 'Plus'], ['−', '−', 'op', 'Minus']],
  [['0'], [',', ',', 'num', 'Komma'], ['%', '%', 'num', 'Prozent'], ['Ans', 'Ans', 'ans', 'Letztes Ergebnis'], ['=', '=', 'eq', 'Ist gleich']],
];
const SHIFT = { 'sin(': ['sin⁻¹', 'asin('], 'cos(': ['cos⁻¹', 'acos('], 'tan(': ['tan⁻¹', 'atan('], 'π': ['n!', '!'], '^': ['x^(-1)', '^(-1)'], 'nthRoot(;)': ['∛', '∛('], 'ln(': ['e^x', 'e^'], 'log(': ['10^x', '10^'], e: ['|x|', 'abs('] };
const CALC_TRY = [
  ['Brüche', '3/4 + 1/6'], ['Prozent', '15 % von 80'], ['Klammern', '(5 + 3) · 2'], ['Wurzel', '√(50)'], ['Gemischte Zahl', '1 3/4 + 2 1/2'], ['Doppelbruch', '(3/4)/(5/8)'],
  ['Logarithmus', 'log(8; 2)'], ['Fakultät', '5!'], ['Rest', '17 mod 5'], ['ggT', 'gcd(12; 18)'], ['kgV', 'lcm(4; 6)'], ['Einheiten', '90 km/h to m/s'], ['n über k', 'nCr(49; 6)'], ['Binomial', 'binompdf(10; 0,5; 3)'], ['Komplex', '(3 + 4i) · (1 − 2i)'],
];
function calcSet(expr, pos = expr.length) { calc.expr = expr; calc.pos = pos; calc.done = null; calc.swap = false; calcDraw(); }
function renderBasic() {
  calc.pos = Math.min(calc.pos, calc.expr.length);
  const tool = (icon, name, onclick, cls = '') => el('button', { class: `cx-tool ${cls}`, 'aria-label': name, title: name, onclick }, typeof icon === 'string' ? uiIcon(icon) : icon);
  const input = calc.kbd && el('input', { id: 'calc-input', class: 'cx-input', value: calc.expr, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'z. B. 90 km/h to m/s', 'aria-label': 'Rechnung',
    oninput: (e) => { calc.expr = e.target.value; calc.pos = calc.expr.length; calc.done = null; calc.swap = false; calcDraw(true); },
    onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); commitCalc(); } } });
  const screen = el('div', { class: 'cx-screen' },
    el('div', { class: 'cx-bar' },
      el('button', { class: 'cx-deg', title: 'Winkel in Grad (DEG) oder Bogenmaß (RAD)', onclick: () => { calc.angle = calc.angle === 'deg' ? 'rad' : 'deg'; calc.done = null; saveCalc(); renderCalc(); } }, el('span', { class: calc.angle === 'deg' ? 'on' : '' }, 'DEG'), el('span', { class: calc.angle === 'rad' ? 'on' : '' }, 'RAD')),
      el('span', { class: 'spacer' }),
      tool('arrow-left', 'Nach links', () => calcKey('LEFT')), tool('arrow-right', 'Nach rechts', () => calcKey('RIGHT')),
      tool('keyboard', 'Mit der Tastatur schreiben', () => { calc.kbd = !calc.kbd; renderCalc(); if (calc.kbd) $('#calc-input')?.focus(); }, calc.kbd ? 'on' : '')),
    el('div', { class: 'cx-expr', id: 'cx-expr', onclick: calcTap }),
    input,
    el('div', { class: 'cx-res', id: 'cx-res', 'aria-live': 'polite' }));
  const key = ([label, ins = label, kind = '', name]) => {
    const alt = calc.shift && SHIFT[ins];
    const [l, v] = alt || [label, ins];
    const face = l === 'DEL' ? el('i', { class: 'cx-del' }, calcDelIcon()) : l === 'FRAC' ? el('i', { class: 'cx-kfrac' }, el('i', {}), el('i', {})) : /\^/.test(l) ? cxRender(l) : l;
    return el('button', { class: `ck ${kind || (/^\d$/.test(l) ? 'num' : 'fx')} ${alt ? 'alt' : ''} ${ins === 'SHIFT' && calc.shift ? 'on' : ''}`, 'aria-label': alt ? l : name, onclick: () => calcKey(v) }, face);
  };
  const pad = el('div', { class: 'cx-pad' }, [...(calc.sci ? KEYS_SCI : []), ...KEYS].flat().map(key));
  const more = el('button', { class: 'cx-more', 'aria-expanded': calc.sci ? 'true' : 'false', onclick: () => { calc.sci = !calc.sci; calc.shift = false; saveCalc(); renderCalc(); } },
    calc.sci ? 'Weniger Tasten' : 'Mehr Tasten', uiIcon(calc.sci ? 'chevron-up' : 'chevron-down'));
  const body = el('div', { class: 'cx-body' }, screen, el('div', { class: 'cx-row' }, el('button', { class: 'cx-more way', id: 'cx-way', hidden: true, onclick: () => { calc.steps = !calc.steps; saveCalc(); calcDraw(); } }, uiIcon('list-ordered'), 'Rechenweg'), more), el('div', { id: 'cx-steps' }), pad);
  const side = el('div', { class: 'cx-side' },
    el('div', { class: 'card cx-hist', id: 'cx-hist' }),
    el('div', { class: 'card' }, el('div', { class: 'ui-head' }, el('h2', {}, 'Probier mal')),
      el('div', { class: 'cx-try' }, CALC_TRY.map(([n, ex]) => el('button', { onclick: () => { calcSet(ex); commitCalc(); $('.cx-body')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, el('small', {}, n), cxPretty(ex))))));
  setTimeout(() => calcDraw(), 0);
  return el('div', { class: 'cx' }, body, side);
}
function calcDelIcon() {
  const t = document.createElement('template');
  t.innerHTML = '<svg class="ui-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 5H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9.500a2 2 0 0 1-1.500-.7L2.500 12 8 5.700A2 2 0 0 1 9.500 5z"/><path d="m12 9.500 5 5m0-5-5 5"/></svg>';
  return t.content.firstChild;
}
// Tipp in die Rechnung: Schreibmarke an die nächste Stelle setzen
function calcTap(e) {
  let best = null;
  $$('#cx-expr [data-p]').forEach((n) => {
    const r = n.getBoundingClientRect(), p = Number(n.dataset.p), len = n.classList.contains('cx-l') ? 1 : 0;
    const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), d = dx + dy * 2;
    const right = len && e.clientX > r.left + r.width / 2;
    if (!best || d < best.d) best = { d, p: right ? p + (n.classList.contains('cx-fn') || /[a-z]{2}/.test(n.textContent) ? n.textContent.length : 1) : p };
  });
  if (!best) return;
  calc.done = null; calc.pos = Math.min(best.p, calc.expr.length);
  if (cxHidden(calc.expr).has(calc.pos)) calc.pos = cxMove(calc.expr, calc.pos, 1).p;
  calcDraw();
}
// Nur Anzeige und Verlauf neu zeichnen, die Tasten bleiben stehen
function calcDraw(fromInput) {
  const ex = $('#cx-expr'), rs = $('#cx-res');
  if (!ex || !rs) return;
  const raw = calc.expr, done = calc.done, input = $('#calc-input');
  if (input && !fromInput && input.value !== raw) input.value = raw;
  ex.replaceChildren(raw ? cxRender(raw, done || calc.kbd ? null : calc.pos) : cxSpan('cx-math', calc.kbd ? null : cxSpan('cx-caret')));
  ex.dataset.size = raw.length > 34 ? 's' : raw.length > 17 ? 'm' : 'l';
  ex.hidden = calc.kbd && !raw;
  const caret = $('.cx-caret', ex);
  if (caret) { const c = caret.getBoundingClientRect(), b = ex.getBoundingClientRect(); if (c.left < b.left + 24) ex.scrollLeft -= b.left + 40 - c.left; else if (c.right > b.right - 12) ex.scrollLeft += c.right - b.right + 40; }
  let forms = null, note = null;
  if (done) forms = done.err ? null : cxForms(done.value, raw);
  else if (raw.trim() && !cxOpenEnd(raw)) { try { const r = calcValue(raw); if (calcBad(r, raw)) note = calcBad(r, raw); else forms = cxForms(r, raw); } catch (e) { note = calcHint(raw); } }
  rs.className = `cx-res ${done ? 'done' : ''}`;
  rs.replaceChildren(...calcResNodes(forms, done && done.err ? done.err : note, done));
  // Rechenweg erst zeigen, wenn fertig gerechnet ist
  const st = $('#cx-steps'), steps = done && !done.err ? cxSteps(raw) : null, tips = done && !done.err ? erkRechnung(raw, done.value) : [];
  const way = $('#cx-way');
  way.hidden = !steps && !tips.length; way.lastChild.textContent = steps ? 'Rechenweg' : 'Erklärung'; way.classList.toggle('on', calc.steps); way.setAttribute('aria-expanded', calc.steps ? 'true' : 'false');
  st.replaceChildren(...(calc.steps ? [tips.length > 0 && el('div', { class: 'erk-tipps' }, tips.map((t) => el('p', {}, t))), steps && el('ol', { class: 'cx-way' }, steps.map((s) => erkLi(s.text, s.why, undefined, '= ')))].filter(Boolean) : []));
  calcHist();
}
function calcResNodes(f, note, done) {
  if (note) return [note instanceof Node ? note : el('p', { class: `cx-note ${done ? 'err' : ''}` }, note)];
  if (!f) return [el('span', { class: 'cx-main' }, '\u00a0')];
  const show = (t) => (f.flat ? t : cxRender(t));
  const copy = () => { navigator.clipboard?.writeText(f.main).then(() => toast('Ergebnis kopiert')).catch(() => {}); };
  return [
    f.swap && el('button', { class: 'cx-swap', title: 'Als Bruch oder Kommazahl zeigen', onclick: () => { calc.swap = !calc.swap; calcDraw(); } }, uiIcon('repeat'), el('span', {}, f.altRel, ' ', show(f.alt), f.mixed ? [' = ', show(f.mixed)] : null)),
    el('button', { class: `cx-main ${String(f.main).length > 14 ? 'long' : ''}`, title: 'Ergebnis kopieren', onclick: copy }, el('i', {}, f.rel || '='), ' ', show(f.main))].filter(Boolean);
}
// Klare Antworten statt ∞ und Fehlermeldungen
function calcBad(r, raw) {
  if (r && r.isComplex && !/i/.test(raw.replace(/sin|binom\w*|inv\w*|nPr|min/g, ''))) return 'Keine reelle Lösung (Wurzel aus einer negativen Zahl)';
  if (typeof r !== 'number' || Number.isFinite(r)) return null;
  if (/tan\(/.test(raw)) return 'tan ist an dieser Stelle nicht definiert';
  if (/[/÷:]/.test(raw)) return 'Durch 0 kann man nicht teilen';
  return Number.isNaN(r) ? 'Nicht definiert' : 'Das Ergebnis ist zu groß';
}
// Steht ein x in der Rechnung, passt ein anderer Bereich besser
function calcHint(raw) {
  if (!/(^|[^a-zA-Z])x([^a-zA-Z]|$)/.test(raw) || 'x' in calcVars) return null;
  const go = (mode, set) => () => { set(); calc.mode = mode; saveCalc(); renderCalc(); };
  const eq = raw.split('=').length === 2;
  if (eq && raw.trim().endsWith('=')) return null;
  return eq ? el('button', { class: 'btn small-btn', onclick: go('eq', () => { calc.eq = raw; eqTab = 'one'; }) }, uiIcon('variable'), ' Gleichung lösen')
    : el('button', { class: 'btn small-btn', onclick: go('graph', () => { calc.fx[0] = raw; }) }, uiIcon('chart-line'), ' Als Graph zeichnen');
}
function calcHist() {
  const box = $('#cx-hist');
  if (!box) return;
  const h = calc.history;
  box.replaceChildren(el('div', { class: 'ui-head' }, el('h2', {}, 'Verlauf'), h.length > 0 && el('button', { class: 'btn small-btn', onclick: () => { calc.history = []; saveCalc(); calcHist(); } }, 'Leeren')),
    h.length ? el('ul', {}, h.map((x) => el('li', {},
      el('button', { class: 'ch-expr', title: 'Rechnung noch einmal öffnen', onclick: () => calcSet(x.expr) }, cxRender(x.expr)),
      el('button', { class: 'ch-res', title: 'Ergebnis übernehmen', onclick: () => { if (!x.flat) calcKey(x.res); } }, '= ', x.flat ? x.res : cxRender(x.res)))))
      : el('p', { class: 'muted small' }, 'Deine letzten Rechnungen stehen hier. Tipp auf eine, um weiterzurechnen.'));
}
let calcVars = {};
// Letztes Ergebnis zum Weiterrechnen: als Zahl, wenn sie genau ist, sonst Ans
function calcCarry(op) {
  const f = cxForms(calc.done.value, calc.done.expr);
  if (typeof calc.done.value !== 'number' || !Number.isFinite(calc.done.value)) return '';
  const t = /^−?\d+\/\d+$/.test(f.main) ? f.main : cxIsExact(calc.done.value, fmtNum(calc.done.value)) ? fmtNum(calc.done.value) : 'Ans';
  return /^[\^²³!]/.test(op) && /[−/]/.test(t) ? `(${t})` : t;
}
function calcKey(v) {
  if (v === 'SHIFT') { calc.shift = !calc.shift; buzz?.(4); renderCalc(); return; }
  if (v === '=') {
    // „a“ und dann „=“: Variable festlegen
    if (/^\s*[a-zA-Z]\s*$/.test(calc.expr) && !/^[eix]$/.test(calc.expr.trim()) && !calc.done) { calcSet(`${calc.expr.trim()} = `); return; }
    commitCalc(); return;
  }
  const after = calc.done;
  calc.done = null;
  if (v === 'AC') { calc.expr = ''; calc.pos = 0; }
  else if (v === 'DEL') ({ src: calc.expr, p: calc.pos } = cxDelete(calc.expr, after ? calc.expr.length : calc.pos));
  else if (v === 'LEFT' || v === 'RIGHT') ({ src: calc.expr, p: calc.pos } = after ? { src: calc.expr, p: v === 'LEFT' ? calc.expr.length : 0 } : cxMove(calc.expr, calc.pos, v === 'LEFT' ? -1 : 1));
  else {
    if (after) {
      const goOn = !after.err && /^[+−×÷/^²³!%]/.test(v);
      calc.done = after; const carry = goOn ? calcCarry(v) : after.err ? calc.expr : ''; calc.done = null;
      calc.expr = carry; calc.pos = carry.length;
    }
    // hinter einer schon geschlossenen Klammer landen statt doppelt zu schließen
    if (v === ')' && calc.expr[calc.pos] === ')') calc.pos++;
    else { calc.expr = calc.expr.slice(0, calc.pos) + v + calc.expr.slice(calc.pos); calc.pos += v === 'nthRoot(;)' ? 8 : v.length; }
  }
  if (!after || v !== 'DEL') calc.swap = false;
  buzz?.(v === 'AC' ? 6 : 4);
  if (calc.shift) { calc.shift = false; renderCalc(); } else calcDraw();
}
function calcValue(raw) {
  // Matrizen, Vektoren und Beträge mit Strichen liest math.js direkt
  if (/[[\]|]/.test(raw)) return evalExpr(raw, calcVars);
  const scope = angleScope({ logb, ...(typeof CALC_FNS !== 'undefined' ? CALC_FNS : {}), ...calcVars });
  return M.evaluate(cxToMath(raw), scope);
}
function commitCalc() {
  let raw = calc.expr.trim();
  if (!raw || calc.done) return;
  // offene Klammern schließen, so wie sie blass schon zu sehen sind
  const open = (raw.match(/\(/g) || []).length - (raw.match(/\)/g) || []).length;
  if (open > 0 && !cxOpenEnd(raw)) raw += ')'.repeat(open);
  calc.swap = false;
  try {
    // Variablen festlegen: a = 5
    const asg = raw.match(/^([a-zA-Z]\w*)\s*=\s*(.+)$/);
    if (cxOpenEnd(raw)) throw new Error('Unexpected end');
    let r;
    if (asg && !['pi', 'e', 'i', 'x'].includes(asg[1])) { r = calcValue(asg[2]); calcVars[asg[1]] = r; } else r = calcValue(raw);
    const bad = calcBad(r, raw);
    if (bad) { calc.done = { err: bad, expr: raw }; calcDraw(); buzz?.([20, 40, 20]); return; }
    const f = cxForms(r, raw), old = calc.ans;
    if (typeof r === 'number') calc.ans = r;
    calc.expr = raw.replace(/\bAns\b/g, () => { const t = fmtNum(old); return /[−·]/.test(t) ? `(${t})` : t; });
    calc.done = { value: r, expr: calc.expr };
    calc.history = [{ expr: calc.expr, res: f.main, flat: !!f.flat }, ...calc.history.filter((h) => h.expr !== calc.expr)].slice(0, CALC_HISTORY_MAX);
    saveCalc(); buzz?.(10); calcDraw();
  } catch (e) { const hint = calcHint(raw); if (hint) return; calc.done = { err: friendlyError(e, raw), expr: raw }; calcDraw(); buzz?.([20, 40, 20]); }
}

/* Kleine Tastenleiste für Zeichen, die auf der Handy-Tastatur fehlen */
let calcField = null;
document.addEventListener('focusin', (e) => { if (e.target.classList?.contains('calc-field')) calcField = e.target; });
function calcInsertBar(keys, target) {
  const face = { '²': 'x^2', '³': 'x^3', '^': 'x^n', 'e^': 'e^x', 'e^(': 'e^x', '√(': '√', 'sin(': 'sin', 'cos(': 'cos', 'ln(': 'ln', '/': 'a/b' };
  return el('div', { class: 'cx-ins', role: 'group', 'aria-label': 'Zeichen einfügen' }, keys.map((k) => el('button', { type: 'button', onpointerdown: (e) => e.preventDefault(), onclick: () => {
    const f = target(); if (!f) return;
    const a = document.activeElement === f ? f.selectionStart ?? f.value.length : f.value.length, b = document.activeElement === f ? f.selectionEnd ?? a : a;
    f.value = f.value.slice(0, a) + k + f.value.slice(b);
    f.focus(); f.setSelectionRange(a + k.length, a + k.length); f.dispatchEvent(new Event('input', { bubbles: true }));
  } }, /\^/.test(face[k] || '') ? cxRender(face[k]) : face[k] || k)));
}

/* --- 2. Gleichungen --- */
let eqTab = 'one';
function renderEq() {
  const seg = el('div', { class: 'segmented calc-sub' }, [['one', 'Gleichung'], ['sys', 'System'], ['ineq', 'Ungleichung'], ['term', 'Term']].map(([id, name]) =>
    el('button', { class: eqTab === id ? 'active' : '', onclick: () => { eqTab = id; renderCalc(); } }, name)));
  return [seg, eqTab === 'sys' ? renderSys() : eqPane(eqTab)];
}
const n = (v) => fmtNum(v);
function polyCoeffs(expr) {
  try {
    const r = M.rationalize(expr, {}, true);
    if (r.variables.length === 1 && r.variables[0] === 'x' && r.coefficients.length) return r.coefficients.map(Number);
    if (r.variables.length === 0) return null;
  } catch (e) { /* kein Polynom */ }
  return null;
}
function solveOne(raw) {
  const parts = String(raw).split('=');
  if (parts.length !== 2) return [el('p', { class: 'eq-err' }, 'Bitte genau ein „=“ verwenden, z. B. 2x + 3 = 11')];
  const lhs = prep(parts[0]), rhs = prep(parts[1]);
  const diff = `(${lhs}) - (${rhs})`;
  let f;
  try { const c = M.compile(diff); f = (x) => { const v = c.evaluate(angleScope({ logb, x })); return typeof v === 'number' ? v : NaN; }; f(1); }
  catch (e) { return [el('p', { class: 'eq-err' }, friendlyError(e))]; }
  const steps = [];
  const co = calc.angle === 'rad' || !/sin|cos|tan/.test(diff) ? polyCoeffs(diff) : null;
  if (co) {
    while (co.length > 1 && Math.abs(co[co.length - 1]) < 1e-12) co.pop();
    const deg = co.length - 1;
    if (deg === 0) return [el('p', { class: 'eq-res' }, Math.abs(co[0]) < 1e-12 ? 'Die Gleichung stimmt für jedes x (unendlich viele Lösungen).' : 'Keine Lösung: Die Gleichung ist ein Widerspruch.')];
    if (deg === 1) {
      const [b, a] = co; const x = -b / a;
      steps.push(`Umstellen: ${n(a)}x ${b >= 0 ? '+' : '−'} ${n(Math.abs(b))} = 0`, `${n(a)}x = ${n(-b)}`, `x = ${n(-b)} : ${n(a)}`);
      return eqResult([x], steps);
    }
    if (deg === 2) {
      const [c, b, a] = co;
      const p = b / a, q = c / a, D = (p / 2) ** 2 - q;
      steps.push(`Normalform${a !== 1 ? ` (durch ${n(a)} geteilt)` : ''}: x² ${p >= 0 ? '+' : '−'} ${n(Math.abs(p))}x ${q >= 0 ? '+' : '−'} ${n(Math.abs(q))} = 0`);
      steps.push(`p = ${n(p)},  q = ${n(q)}`);
      steps.push(`pq-Formel: x = −p/2 ± √((p/2)² − q)`);
      steps.push(`Diskriminante: (p/2)² − q = ${n((p / 2) ** 2)} − ${q < 0 ? `(${n(q)})` : n(q)} = ${n(D)}`);
      if (D < -1e-12) { steps.push('Die Diskriminante ist negativ.'); return eqResult([], steps, 'Keine reelle Lösung'); }
      if (Math.abs(D) < 1e-12) { steps.push('Die Diskriminante ist 0, also gibt es genau eine Lösung.'); return eqResult([-p / 2], steps); }
      steps.push(`x = ${n(-p / 2)} ± √${n(D)} = ${n(-p / 2)} ± ${n(Math.sqrt(D))}`);
      return eqResult([-p / 2 - Math.sqrt(D), -p / 2 + Math.sqrt(D)], steps);
    }
  }
  // Winkelfunktionen: Lösungen in einer Periode zeigen
  if (/\b(sin|cos|tan)\(/.test(diff)) {
    const P = calc.angle === 'deg' ? 360 : 2 * Math.PI;
    const roots = findRoots(f, -1e-9, P - 1e-9, 36000).filter((x) => x >= -1e-9 && x < P - 1e-9).map((x) => (Math.abs(x) < 1e-9 ? 0 : x));
    steps.push(`Lösungen zwischen 0 und ${calc.angle === 'deg' ? '360°' : '2π'} gesucht${calc.angle === 'deg' ? ' (Winkel in Grad)' : ' (Bogenmaß)'}.`);
    const res = eqResult(roots, steps, roots.length ? null : 'Keine Lösung gefunden', true, calc.angle === 'deg' ? '°' : '');
    if (roots.length) res.push(el('p', { class: 'muted small' }, `Weitere Lösungen: jeweils + k · ${calc.angle === 'deg' ? '360°' : '2π'} (k ganze Zahl).`));
    return res;
  }
  // sonst: numerisch suchen
  const roots = findRoots(f, -1000, 1000);
  steps.push(co ? `Gleichung ${co.length - 1}. Grades: Lösungen numerisch gesucht (zwischen −1000 und 1000).` : 'Lösungen numerisch gesucht (zwischen −1000 und 1000).');
  return eqResult(roots, steps, roots.length ? null : 'Keine Lösung gefunden', true);
}
function eqResult(xs, steps, msg, approx = false, unit = '') {
  return [
    el('div', { class: 'eq-res' }, msg || xs.map((x, i) => {
      x = fixTiny(x);
      const exact = !approx || Number.isInteger(x);
      const f = asFraction(x);
      return el('div', {}, el('b', {}, `x${xs.length > 1 ? sub(i + 1) : ''} ${exact ? '=' : '≈'} ${n(x)}${unit}`), f && !unit ? el('span', { class: 'eq-as' }, '= ', cxPretty(f.text)) : null);
    })),
    approx && erkKurz(msg ? 'In diesem Bereich passt keine Zahl.' : 'Diese Gleichung lässt sich nicht einfach umstellen. Der Rechner sucht deshalb die Stellen, an denen beide Seiten gleich groß sind.', ['Zeichne beide Seiten als Graph: Die Lösungen sind die Stellen, an denen sich die Kurven treffen.']),
    steps.length > 0 && el('ol', { class: 'eq-steps' }, steps.map((s) => el('li', {}, s))),
  ].filter(Boolean);
}
const sub = (i) => String(i).split('').map((d) => '₀₁₂₃₄₅₆₇₈₉'[d]).join('');
function findRoots(f, a, b, steps = 20000) {
  const out = [];
  const h = (b - a) / steps;
  let x0 = a, y0 = f(x0);
  for (let i = 1; i <= steps; i++) {
    const x1 = a + i * h, y1 = f(x1);
    if (Number.isFinite(y0) && Number.isFinite(y1)) {
      if (y0 === 0) out.push(x0);
      else if (y0 * y1 < 0) {
        let lo = x0, hi = x1, flo = y0;
        for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2, fm = f(mid); if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; } }
        const r = (lo + hi) / 2;
        if (Math.abs(f(r)) < 1e-6 * Math.max(1, Math.abs(y0), Math.abs(y1))) out.push(r); // keine Polstellen
      }
    }
    x0 = x1; y0 = y1;
  }
  const clean = [];
  for (const r of out.map((r) => (Math.abs(r - Math.round(r)) < 1e-9 ? Math.round(r) : r))) if (!clean.some((c) => Math.abs(c - r) < 1e-7)) clean.push(r);
  return clean.slice(0, 12);
}
function renderSys() {
  const inputs = calc.sys.map((v, i) => el('input', { class: 'calc-field', value: v, placeholder: ['z. B. 2x + 3y = 12', 'z. B. x − y = 1', '(optional) 3. Gleichung mit z'][i], autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }));
  const out = el('div', { class: 'eq-out' });
  const go = () => { calc.sys = inputs.map((i) => i.value); saveCalc(); out.replaceChildren(...solveSys(calc.sys.filter((s) => s.trim()))); };
  inputs.forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }));
  setTimeout(go, 0);
  return el('div', { class: 'card' },
    el('h2', {}, 'Lineares Gleichungssystem'),
    el('p', { class: 'muted small' }, 'Zwei oder drei Gleichungen, die Buchstaben sind egal. Den Rechenweg mit dem Additionsverfahren siehst du darunter.'),
    el('div', { class: 'sys-inputs' }, inputs),
    calcInsertBar(['x', 'y', 'z', '+', '−', '(', ')', '/', '='], () => inputs.find((i) => i === calcField) || inputs[0]),
    el('button', { class: 'btn primary', onclick: go }, 'Lösen'), out);
}
function solveSystem(eqs) {
  if (eqs.length < 2) return [el('p', { class: 'muted small' }, 'Gib mindestens zwei Gleichungen ein.')];
  const vars = eqs.length === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
  try {
    const A = [], B = [];
    for (const e of eqs) {
      const [l, r] = e.split('=');
      if (r === undefined) throw new Error('=');
      const c = M.compile(`(${prep(l)}) - (${prep(r)})`);
      const at = (vals) => c.evaluate({ x: vals[0] || 0, y: vals[1] || 0, z: vals[2] || 0 });
      const c0 = at([0, 0, 0]);
      const row = vars.map((_, i) => at(vars.map((__, j) => (i === j ? 1 : 0))) - c0);
      // Prüfen, ob die Gleichung wirklich linear ist
      const test = [1.7, -2.3, 0.9];
      if (Math.abs(at(test) - (c0 + row.reduce((s, a, i) => s + a * test[i], 0))) > 1e-8) return [el('p', { class: 'eq-err' }, 'Das ist kein lineares System (nur x, y, z ohne Potenzen).')];
      A.push(row); B.push(-c0);
    }
    const det = M.det(A);
    if (Math.abs(det) < 1e-12) return [el('p', { class: 'eq-res' }, 'Keine eindeutige Lösung: Die Gleichungen widersprechen sich oder sind gleichwertig.')];
    const sol = M.lusolve(A, B).map((r) => fixTiny(Number(r[0])));
    return [el('div', { class: 'eq-res' }, sol.map((v, i) => { const f = asFraction(v); return el('div', {}, el('b', {}, `${vars[i]} = ${n(v)}`), f ? el('span', { class: 'eq-as' }, '= ', cxPretty(f.text)) : null); }))];
  } catch (e) { return [el('p', { class: 'eq-err' }, e.message === '=' ? 'Jede Zeile braucht ein „=“.' : friendlyError(e))]; }
}

/* --- 3. Graph --- */
const GRAPH_COLORS = ['#6d4ee6', '#0ea5e9', '#f97316'];
const GRAPH_NAMES = ['f', 'g', 'h'];
// Der Graph hat eine eigene Winkel-Einstellung (Standard: Bogenmaß, wie im Mathebuch)
function gAngle() { return (calc.x && calc.x.gAngle) || 'rad'; }
function hasTrig() { return calc.fx.some((f) => /\b(a?(sin|cos|tan))\b/.test(f)); }
// Im Gradmaß ist die x-Achse gestaucht (1 Kästchen = 45°), sonst sieht man von sin(x) nur einen Strich
function gxk() { return gAngle() === 'deg' && hasTrig() ? 1 / 45 : 1; }
function graphFns() {
  return calc.fx.map((src, i) => {
    if (!src.trim()) return null;
    try {
      const c = M.compile(prep(src.replace(/^\s*[fgh]\s*\(\s*x\s*\)\s*=/, '').replace(/^\s*y\s*=/, '')));
      const scope = angleScope({ logb, ...(typeof CALC_FNS !== 'undefined' ? CALC_FNS : {}), ...graphPars() }, gAngle());
      const fn = (x) => { scope.x = x; const v = c.evaluate(scope); return typeof v === 'number' ? v : NaN; };
      fn(0.5);
      return { i, fn, color: GRAPH_COLORS[i], name: GRAPH_NAMES[i] };
    } catch (e) { return { i, err: friendlyError(e), color: GRAPH_COLORS[i], name: GRAPH_NAMES[i] }; }
  });
}
// Buchstaben wie a, b, c in einer Funktion werden zu Schiebereglern
function graphParNames() {
  const all = new Set();
  calc.fx.forEach((f) => { let e; try { e = M.parse(prep(f.replace(/^\s*([fgh]\s*\(\s*x\s*\)|y)\s*=/, ''))); } catch (err) { return; }
    e.traverse((q, path) => { if (q.isSymbolNode && path !== 'fn' && /^[a-zA-Z]$/.test(q.name) && !/^[xei]$/.test(q.name)) all.add(q.name); }); });
  return [...all].sort().slice(0, 5);
}
function graphPars() { const p = (calc.x && calc.x.gPar) || {}; return Object.fromEntries(graphParNames().map((k) => [k, p[k] ?? 1])); }
function graphSliders() {
  const box = $('#graph-pars'), names = graphParNames();
  if (!box || box.dataset.names === names.join()) return;
  box.dataset.names = names.join();
  box.replaceChildren(...names.map((k) => {
    const val = el('output', {}, fmtNum(graphPars()[k]));
    return el('label', {}, el('b', {}, k), el('input', { type: 'range', min: -5, max: 5, step: 0.1, value: graphPars()[k], 'aria-label': `Wert für ${k}`,
      oninput: (e) => { calc.x.gPar = { ...calc.x.gPar, [k]: Number(e.target.value) }; val.textContent = fmtNum(Number(e.target.value)); drawGraph(); },
      onchange: () => { saveCalc(); renderGraphInfo(); } }), val);
  }));
}
function renderGraph() {
  if (!calc.view) calc.view = { cx: 0, cy: 0, scale: 40 }; // Pixel pro Einheit
  const rows = calc.fx.map((v, i) => el('label', { class: 'fx-row', style: `--c:${GRAPH_COLORS[i]}` },
    el('span', { class: 'fx-name' }, `${GRAPH_NAMES[i]}(x) =`),
    el('input', { class: 'calc-field', value: v, placeholder: ['z. B. x^2 - 4', 'z. B. a·x + b (mit Reglern)', 'z. B. sin(x)'][i], autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      oninput: (e) => { calc.fx[i] = e.target.value; saveCalc(); graphSliders(); drawGraph(); renderGraphInfo(); } })));
  const canvas = el('canvas', { id: 'graph-canvas', class: 'graph-canvas', 'aria-label': 'Funktionsgraph' });
  const card = el('div', { class: 'card graph-card' },
    el('div', { class: 'fx-rows' }, rows),
    calcInsertBar(['x', '²', '³', '^', '√(', 'sin(', 'cos(', '(', ')', '/', 'π', 'e^'], () => { const all = [...rows].map((l) => $('input', l)); return all.find((i) => i === calcField) || all.find((i) => !i.value) || all[0]; }),
    el('div', { class: 'graph-pars', id: 'graph-pars' }),
    el('div', { class: 'graph-wrap' }, canvas, el('div', { class: 'graph-tip', id: 'graph-tip', hidden: true }), el('button', { class: 'graph-back', id: 'graph-back', hidden: true, onclick: toGraph }, uiIcon('chart-line'), 'Zurück zum Graphen')),
    el('div', { class: 'row gap wrap graph-tools' },
      el('div', { class: 'graph-zoom' },
        el('button', { 'aria-label': 'Vergrößern', onclick: () => glideGraph(1.3) }, uiIcon('plus')),
        el('button', { 'aria-label': 'Verkleinern', onclick: () => glideGraph(1 / 1.3) }, uiIcon('minus'))),
      el('button', { class: 'btn small-btn', onclick: toGraph }, uiIcon('house'), ' Zum Graphen'),
      el('button', { class: `btn small-btn ${calc.x.gDiff ? 'primary' : ''}`, 'aria-pressed': calc.x.gDiff ? 'true' : 'false', onclick: () => { calc.x.gDiff = !calc.x.gDiff; saveCalc(); renderCalc(); } }, 'Ableitung f′'),
      el('button', { class: 'btn small-btn', title: 'Gilt für sin, cos und tan im Graphen', onclick: () => { calc.x = calc.x || {}; calc.x.gAngle = gAngle() === 'deg' ? 'rad' : 'deg'; calc.view.cx = 0; saveCalc(); renderCalc(); } }, gAngle() === 'deg' ? 'Winkel: Grad (°)' : 'Winkel: Bogenmaß (π)')),
    el('p', { class: 'muted small' }, 'Tippe auf eine Kurve für genaue Werte. Mit einem Finger verschieben, mit zwei Fingern zoomen. Schreibst du a, b oder c in eine Funktion, bekommst du dafür Schieberegler.'));
  const info = el('div', { id: 'graph-info' });
  setTimeout(() => { graphSliders(); setupGraphEvents(canvas); renderGraphInfo(); }, 0);
  return [card, info];
}
function graphSize() {
  const c = $('#graph-canvas');
  const w = c.parentElement.clientWidth, h = Math.round(Math.min(Math.max(w * 0.8, 260), 460));
  return { c, w, h };
}
function drawGraph() {
  const cv = $('#graph-canvas');
  if (!cv) return;
  const { c, w, h } = graphSize();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = w * dpr; c.height = h * dpr; c.style.height = `${h}px`;
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const { cx, cy, scale } = calc.view;
  const sx = scale * gxk();
  const X = (x) => w / 2 + (x - cx) * sx, Y = (y) => h / 2 - (y - cy) * scale;
  const ux = (px) => cx + (px - w / 2) / sx;
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--text').trim() || '#222', muted = css.getPropertyValue('--muted').trim() || '#888';
  ctx.fillStyle = css.getPropertyValue('--card').trim() || '#fff'; ctx.fillRect(0, 0, w, h);
  // Gitter mit passendem Abstand
  const niceStep = (raw) => { const pow = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw); };
  const step = niceStep(60 / scale);
  // x-Achse: im Bogenmaß mit Trigonometrie in Vielfachen von π, im Gradmaß in 15°, 30°, 45°, 90° ...
  const piAxis = gAngle() === 'rad' && hasTrig() && 60 / sx > 0.3 && 60 / sx < 20;
  let stepX = niceStep(60 / sx);
  if (piAxis) stepX = Math.PI * ([0.25, 0.5, 1, 2, 4].find((m) => m * Math.PI >= 60 / sx) || 4);
  else if (gxk() !== 1) stepX = [15, 30, 45, 90, 180, 360, 720].find((d) => d >= 60 / sx) || stepX;
  const piLabel = (x) => {
    const q = Math.round((x / Math.PI) * 4); // in Vierteln von π
    const g = (a, b) => (b ? g(b, a % b) : a), d = g(Math.abs(q), 4), n = q / d, den = 4 / d;
    const num = n === 1 ? 'π' : n === -1 ? '−π' : `${String(n).replace('-', '−')}π`;
    return den === 1 ? num : `${num}/${den}`;
  };
  const xLabel = (x) => piAxis ? piLabel(x) : gxk() !== 1 ? `${fmtNum(+x.toPrecision(6))}°` : fmtNum(+x.toPrecision(6));
  ctx.lineWidth = 1; ctx.font = '11px system-ui, sans-serif';
  const x0 = Math.ceil(ux(0) / stepX) * stepX, x1 = ux(w);
  const yTop = cy + h / 2 / scale, yBot = cy - h / 2 / scale;
  ctx.strokeStyle = 'rgba(128,128,160,.15)';
  for (let x = x0; x <= x1; x += stepX) { ctx.beginPath(); ctx.moveTo(X(x), 0); ctx.lineTo(X(x), h); ctx.stroke(); }
  for (let y = Math.ceil(yBot / step) * step; y <= yTop; y += step) { ctx.beginPath(); ctx.moveTo(0, Y(y)); ctx.lineTo(w, Y(y)); ctx.stroke(); }
  // Achsen
  ctx.strokeStyle = 'rgba(128,128,160,.7)'; ctx.lineWidth = 1.4;
  const ax = Math.min(Math.max(Y(0), 0), h), ay = Math.min(Math.max(X(0), 0), w);
  ctx.beginPath(); ctx.moveTo(0, ax); ctx.lineTo(w, ax); ctx.moveTo(ay, 0); ctx.lineTo(ay, h); ctx.stroke();
  ctx.fillStyle = muted;
  for (let x = x0; x <= x1; x += stepX) if (Math.abs(x) > stepX / 2) ctx.fillText(xLabel(x), X(x) + 3, Math.min(ax + 13, h - 4));
  for (let y = Math.ceil(yBot / step) * step; y <= yTop; y += step) if (Math.abs(y) > step / 2) ctx.fillText(fmtNum(+y.toPrecision(6)), Math.min(ay + 4, w - 30), Y(y) - 3);
  ctx.fillStyle = ink; ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('x', w - 12, ax - 6); ctx.fillText('y', ay + 6, 12);
  // Funktionen
  for (const g of graphFns()) {
    if (!g || !g.fn) continue;
    ctx.strokeStyle = g.color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.beginPath();
    let pen = false, py = null;
    for (let px = 0; px <= w; px += 1) {
      const y = g.fn(ux(px));
      const sy = Y(y);
      if (!Number.isFinite(y) || Math.abs(sy) > h * 20 || (py !== null && Math.abs(sy - py) > h * 2)) { pen = false; py = null; continue; }
      if (!pen) { ctx.moveTo(px, sy); pen = true; } else ctx.lineTo(px, sy);
      py = sy;
    }
    ctx.stroke();
  }
  // Ableitung gestrichelt
  if (calc.x.gDiff) for (const g of graphFns()) {
    if (!g || !g.fn) continue;
    ctx.strokeStyle = g.color; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath();
    let pen = false; const dx = 1e-4;
    for (let px = 0; px <= w; px += 1) {
      const x = ux(px), y = (g.fn(x + dx) - g.fn(x - dx)) / (2 * dx), sy = Y(y);
      if (!Number.isFinite(y) || Math.abs(sy) > h * 3) { pen = false; continue; }
      if (pen) ctx.lineTo(px, sy); else { ctx.moveTo(px, sy); pen = true; }
    }
    ctx.stroke(); ctx.setLineDash([]);
  }
  // Beschriftung direkt an jeder Kurve, z. B. „f: sin(x)“
  const fns = graphFns();
  const placed = [];
  ctx.font = 'bold 12px system-ui, sans-serif';
  for (const g of fns) {
    if (!g || !g.fn) continue;
    const text = `${g.name}: ${calc.fx[g.i].trim().replace(/^\s*([fgh]\s*\(\s*x\s*\)|y)\s*=\s*/, '')}`;
    const label = text.length > 22 ? text.slice(0, 21) + '…' : text;
    const tw = ctx.measureText(label).width + 14, th = 20;
    let spot = null;
    for (const frac of [0.82, 0.7, 0.9, 0.6, 0.5, 0.4, 0.3, 0.2, 0.12]) {
      const px = Math.round(w * frac), y = g.fn(ux(px)), sy = Y(y);
      if (!Number.isFinite(y) || sy < 6 || sy > h - 6) continue;
      let lx = Math.min(px - tw / 2, w - tw - 4), ly = sy - th - 8;
      if (ly < 4) ly = sy + 8;
      lx = Math.max(4, lx);
      if (placed.some((r) => lx < r.x + r.w && lx + tw > r.x && ly < r.y + r.h && ly + th > r.y)) continue;
      spot = { x: lx, y: ly, px, sy }; break;
    }
    if (!spot) continue;
    placed.push({ x: spot.x, y: spot.y, w: tw, h: th });
    ctx.fillStyle = g.color;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(spot.x, spot.y, tw, th, 10) : ctx.rect(spot.x, spot.y, tw, th); ctx.fill();
    ctx.beginPath(); ctx.arc(spot.px, spot.sy, 3.5, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(label, spot.x + 7, spot.y + th / 2 + 0.5); ctx.textBaseline = 'alphabetic';
  }
  // besondere Punkte
  for (const p of graphPoints) {
    if (p.x < ux(0) || p.x > ux(w)) continue;
    ctx.fillStyle = p.color; ctx.strokeStyle = css.getPropertyValue('--card').trim() || '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 5, 0, 6.283); ctx.fill(); ctx.stroke();
  }
  if (graphHover) {
    const { px, g } = graphHover;
    const x = ux(px), y = g.fn(x);
    if (Number.isFinite(y)) {
      ctx.strokeStyle = 'rgba(128,128,160,.5)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = g.color; ctx.beginPath(); ctx.arc(px, Y(y), 6, 0, 6.283); ctx.fill();
      const tip = $('#graph-tip'); tip.hidden = false;
      tip.textContent = `${g.name}(${fmtNum(x, 4)}) = ${fmtNum(y, 5)}`;
      tip.style.left = `${Math.min(Math.max(px - 60, 4), w - 150)}px`; tip.style.top = `${Math.max(Y(y) - 42, 4)}px`;
    }
  } else if ($('#graph-tip')) $('#graph-tip').hidden = true;
}
let graphHover = null, graphPoints = [];
function zoomGraph(f, px, py) {
  const v = calc.view, { w, h } = graphSize();
  if (px !== undefined) { // um den Finger herum zoomen
    const k = gxk();
    const ux = v.cx + (px - w / 2) / (v.scale * k), uy = v.cy - (py - h / 2) / v.scale;
    v.scale = Math.min(Math.max(v.scale * f, 0.5), 5000);
    v.cx = ux - (px - w / 2) / (v.scale * k); v.cy = uy + (py - h / 2) / v.scale;
  } else v.scale = Math.min(Math.max(v.scale * f, 0.5), 5000);
  graphHover = null; graphSoon();
}
// Höchstens einmal pro Bild zeichnen, Nullstellen und Tabelle erst nach der Bewegung neu berechnen
let graphFrame = 0, graphInfoT = 0;
function graphSoon() {
  if (!graphFrame) graphFrame = requestAnimationFrame(() => { graphFrame = 0; if ($('#graph-canvas')) drawGraph(); });
  clearTimeout(graphInfoT); graphInfoT = setTimeout(renderGraphInfo, 180);
}
// Zoom über die Knöpfe: weich in die Mitte statt in einem Sprung
let graphGlide = 0;
function glideGraph(f) {
  cancelAnimationFrame(graphGlide);
  const t0 = performance.now(), ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180;
  let done = 0;
  const go = (t) => {
    if (!$('#graph-canvas')) return;
    const p = ms ? Math.min(Math.max((t - t0) / ms, 0), 1) : 1, now = 1 - (1 - p) ** 3;
    zoomGraph(f ** (now - done)); done = now;
    if (p < 1) graphGlide = requestAnimationFrame(go);
  };
  graphGlide = requestAnimationFrame(go);
}
// Faktor aus der Stärke der Bewegung: ein Mausrad-Klick etwa 10 %, das Trackpad ganz fein
function wheelZoom(e) {
  const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 100 : 1), max = e.ctrlKey ? 20 : 100;
  return Math.exp(-Math.min(Math.max(px, -max), max) * (e.ctrlKey ? 0.008 : 0.001));
}
// Ausschnitt, in dem die Kurven gut zu sehen sind: Nullstellen, Hoch- und Tiefpunkte nahe der Mitte
function graphFit() {
  const { w, h } = graphSize(), k = gxk(), home = { cx: 0, cy: 0, scale: 40 }, pts = [];
  const near = (l) => l.sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])).slice(0, 3);
  for (const g of graphFns()) {
    if (!g || !g.fn) continue;
    let own = [];
    for (const far of [6, 20, 100]) { const b = far / k; own = [...near(findRoots(g.fn, -b, b, 2000).map((x) => [x, 0])), ...near(findExtrema(g.fn, -b, b, 2000).map((p) => [p.x, p.y]))]; if (own.length) break; }
    if (!own.length) { const x = [0, 1, -1, 2, -2, 5, -5, 10, -10, 50, -50].map((t) => t / k).find((t) => Number.isFinite(g.fn(t))); if (x !== undefined) own.push([x, g.fn(x)]); }
    pts.push(...own);
  }
  if (!pts.length || pts.every(([x, y]) => Math.abs(x * k) * 40 < w * 0.45 && Math.abs(y) * 40 < h * 0.45)) return home;
  const X = pts.map((p) => p[0]), Y = pts.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, scale: Math.min(Math.max(Math.min(w * 0.7 / ((x1 - x0) * k || 1e-9), h * 0.7 / (y1 - y0 || 1e-9), 40), 0.5), 5000) };
}
// Weich zurück zu den Kurven, egal wo man gerade ist
function toGraph() {
  cancelAnimationFrame(graphGlide);
  const a = { ...calc.view }, b = graphFit(), t0 = performance.now(), ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320;
  const go = (t) => {
    if (!$('#graph-canvas')) return;
    const p = ms ? Math.min(Math.max((t - t0) / ms, 0), 1) : 1, q = 1 - (1 - p) ** 3;
    calc.view = p < 1 ? { cx: a.cx + (b.cx - a.cx) * q, cy: a.cy + (b.cy - a.cy) * q, scale: a.scale * (b.scale / a.scale) ** q } : b;
    graphHover = null; graphSoon();
    if (p < 1) graphGlide = requestAnimationFrame(go);
  };
  graphGlide = requestAnimationFrame(go);
}
// Keine Kurve im Bild oder viel zu nah oder zu weit weg: Knopf auf dem Graphen zeigen
function graphLost() {
  const fns = graphFns().filter((g) => g && g.fn);
  if (!fns.length) return false;
  const v = calc.view, { w, h } = graphSize(), k = gxk(), top = v.cy + h / 2 / v.scale, bot = v.cy - h / 2 / v.scale;
  const seen = fns.some((g) => { let old = NaN; for (let px = 0; px <= w; px += 2) { const y = g.fn(v.cx + (px - w / 2) / (v.scale * k)); if (y >= bot && y <= top) return true; if (Math.min(old, y) < bot && Math.max(old, y) > top) return true; old = y; } return false; });
  const z = v.scale / graphFit().scale;
  return !seen || z > 8 || z < 1 / 8;
}
let pageScrolled = -1e9;
window.addEventListener('scroll', () => { pageScrolled = performance.now(); }, { passive: true });
function setupGraphEvents(c) {
  const pts = new Map();
  let last = null, pinch = null, mid = null, moved = false, gesture = 1;
  c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.offsetX, e.offsetY]); last = [e.offsetX, e.offsetY]; moved = false; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } });
  c.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) { hoverAt(e.offsetX, e.offsetY); return; }
    pts.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (pinch > 0 && d > 0) { calc.view.cx -= (m[0] - mid[0]) / (calc.view.scale * gxk()); calc.view.cy += (m[1] - mid[1]) / calc.view.scale; zoomGraph(d / pinch, m[0], m[1]); }
      pinch = d; mid = m; moved = true; return;
    }
    const dx = e.offsetX - last[0], dy = e.offsetY - last[1];
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    if (moved) { calc.view.cx -= dx / (calc.view.scale * gxk()); calc.view.cy += dy / calc.view.scale; last = [e.offsetX, e.offsetY]; graphHover = null; drawGraph(); }
  });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (pts.size) { last = [...pts.values()][0]; return; } if (!moved) hoverAt(e.offsetX, e.offsetY); else renderGraphInfo(); };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('pointerleave', () => { if (!pts.size) { graphHover = null; drawGraph(); } });
  c.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && performance.now() - pageScrolled < 200) return;   // die Seite rollt gerade, nicht dazwischenfunken
    e.preventDefault(); if (e.deltaY) zoomGraph(wheelZoom(e), e.offsetX, e.offsetY);
  }, { passive: false });
  // Safari am Mac meldet das Auseinanderziehen auf dem Trackpad so
  c.addEventListener('gesturestart', (e) => { e.preventDefault(); gesture = 1; });
  c.addEventListener('gesturechange', (e) => { e.preventDefault(); if (pts.size || !(e.scale > 0)) return; const r = c.getBoundingClientRect(); zoomGraph(e.scale / gesture, e.clientX - r.left, e.clientY - r.top); gesture = e.scale; });
  c.addEventListener('gestureend', (e) => e.preventDefault());
}
function hoverAt(px, py) {
  const { w, h } = graphSize(); const v = calc.view;
  const x = v.cx + (px - w / 2) / (v.scale * gxk());
  let best = null;
  for (const g of graphFns()) {
    if (!g || !g.fn) continue;
    const y = g.fn(x); if (!Number.isFinite(y)) continue;
    const d = Math.abs(h / 2 - (y - v.cy) * v.scale - py);
    if (!best || d < best.d) best = { d, g };
  }
  graphHover = best && best.d < 60 ? { px, g: best.g } : null;
  drawGraph();
}
// Nullstellen, Extrempunkte, y-Achsenabschnitt, Schnittpunkte
function renderGraphInfo() {
  const box = $('#graph-info');
  if (!box) return;
  const back = $('#graph-back'); if (back) back.hidden = !graphLost();
  const fns = graphFns();
  const v = calc.view, { w } = graphSize();
  const a = v.cx - w / 2 / (v.scale * gxk()), b = v.cx + w / 2 / (v.scale * gxk());
  graphPoints = [];
  const cards = [];
  for (const g of fns) {
    if (!g) continue;
    if (g.err) { cards.push(el('div', { class: 'card fx-info', style: `--c:${g.color}` }, el('b', {}, `${g.name}(x): `), el('span', { class: 'eq-err' }, g.err))); continue; }
    const roots = findRoots(g.fn, a, b, 4000);
    const ext = findExtrema(g.fn, a, b);
    // doppelte Nullstellen (Kurve berührt die x-Achse nur, z. B. x² oder (x−1)²) haben keinen Vorzeichenwechsel
    ext.forEach((p) => { if (Math.abs(p.y) < 1e-7 && !roots.some((r) => Math.abs(r - p.x) < 1e-4)) { p.y = 0; roots.push(p.x); } });
    roots.sort((p, q) => p - q);
    const y0 = g.fn(0);
    roots.forEach((x) => graphPoints.push({ x, y: 0, color: g.color }));
    ext.forEach((p) => graphPoints.push({ ...p, color: g.color }));
    const pt = (x, y) => `(${fmtNum(x, 5)} | ${fmtNum(y, 5)})`;
    cards.push(el('div', { class: 'card fx-info', style: `--c:${g.color}` },
      el('h3', {}, cxPretty(`${g.name}(x) = ${calc.fx[g.i].trim().replace(/^\s*([fgh]\s*\(\s*x\s*\)|y)\s*=\s*/, '')}`)),
      el('ul', {},
        el('li', {}, el('b', {}, 'Nullstellen: '), roots.length ? roots.map((x) => `x ≈ ${fmtNum(x, 6)}`).join(';  ') : 'keine im Bild'),
        el('li', {}, el('b', {}, 'y-Achse: '), Number.isFinite(y0) ? pt(0, y0) : 'nicht definiert'),
        ext.filter((p) => p.type === 'max').length > 0 && el('li', {}, el('b', {}, 'Hochpunkte: '), ext.filter((p) => p.type === 'max').map((p) => `H ${pt(p.x, p.y)}`).join(';  ')),
        ext.filter((p) => p.type === 'min').length > 0 && el('li', {}, el('b', {}, 'Tiefpunkte: '), ext.filter((p) => p.type === 'min').map((p) => `T ${pt(p.x, p.y)}`).join(';  ')))));
  }
  // Schnittpunkte zwischen den Funktionen
  const ok = fns.filter((g) => g && g.fn);
  const sx = [];
  for (let i = 0; i < ok.length; i++) for (let j = i + 1; j < ok.length; j++) {
    const d = (x) => ok[i].fn(x) - ok[j].fn(x);
    findRoots(d, a, b, 4000).forEach((x) => { const y = ok[i].fn(x); sx.push(`${ok[i].name} ∩ ${ok[j].name}: (${fmtNum(x, 5)} | ${fmtNum(y, 5)})`); graphPoints.push({ x, y, color: '#111827' }); });
  }
  if (sx.length) cards.push(el('div', { class: 'card fx-info' }, el('h3', {}, 'Schnittpunkte'), el('ul', {}, sx.map((t) => el('li', {}, t)))));
  if (ok.length) cards.push(valueTable(ok), el('div', { class: 'card' }, erkGraph(fns)));
  box.replaceChildren(...cards);
  drawGraph();
}
function findExtrema(f, a, b, steps = 2000) {
  const out = [], h = (b - a) / steps;
  let y0 = f(a), y1 = f(a + h);
  for (let i = 2; i <= steps; i++) {
    const x2 = a + i * h, y2 = f(x2);
    if ([y0, y1, y2].every(Number.isFinite)) {
      const isMax = y1 > y0 && y1 > y2, isMin = y1 < y0 && y1 < y2;
      if (isMax || isMin) {
        // genauer: goldener Schnitt im kleinen Intervall
        let lo = x2 - 2 * h, hi = x2;
        const sgn = isMax ? -1 : 1, g = (x) => sgn * f(x);
        for (let k = 0; k < 60; k++) { const m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (g(m1) < g(m2)) hi = m2; else lo = m1; }
        const x = (lo + hi) / 2, y = f(x);
        if (Math.abs(y) < 1e6) out.push({ x: Math.abs(x - Math.round(x)) < 1e-6 ? Math.round(x) : x, y: fixTiny(y), type: isMax ? 'max' : 'min' });
      }
    }
    y0 = y1; y1 = y2;
  }
  return out.slice(0, 8);
}
let tableStart = -3, tableStep = 1;
function valueTable(fns) {
  const xs = Array.from({ length: 7 }, (_, i) => +(tableStart + i * tableStep).toPrecision(10));
  const inp = (val, set) => el('input', { class: 'calc-mini', type: 'text', inputmode: 'decimal', value: fmtNum(val), onchange: (e) => { const v = Number(e.target.value.replace(',', '.').replace('−', '-')); if (Number.isFinite(v)) { set(v); renderGraphInfo(); } } });
  return el('div', { class: 'card' },
    el('div', { class: 'row gap wrap' }, el('h3', { class: 'grow' }, 'Wertetabelle'),
      el('label', { class: 'small muted' }, 'Start ', inp(tableStart, (v) => { tableStart = v; })),
      el('label', { class: 'small muted' }, 'Schritt ', inp(tableStep, (v) => { if (v) tableStep = v; }))),
    el('div', { class: 'table-scroll' }, el('table', { class: 'value-table' },
      el('tr', {}, el('th', {}, 'x'), xs.map((x) => el('td', {}, fmtNum(x)))),
      fns.map((g) => el('tr', { style: `--c:${g.color}` }, el('th', {}, `${g.name}(x)`), xs.map((x) => el('td', {}, fmtNum(g.fn(x), 6))))))));
}

/* --- 4. Statistik --- */
function renderStats() {
  const ta = el('textarea', { class: 'calc-field', rows: 3, placeholder: 'Zahlen eingeben, z. B. 2  3  3  5  1  2,5  4', value: calc.stats,
    oninput: (e) => { calc.stats = e.target.value; saveCalc(); out.replaceChildren(...statsOut(e.target.value)); } });
  const out = el('div', {}, ...statsOut(calc.stats));
  return el('div', { class: 'card' },
    el('h2', {}, 'Statistik'),
    el('p', { class: 'muted small' }, 'Trenne die Zahlen mit Leerzeichen, Semikolon oder neuen Zeilen. Kommazahlen mit Komma, z. B. 2,5.'),
    ta, out);
}
function parseNumbers(text) {
  return String(text).replace(/(\d),(\d)/g, '$1.$2').split(/[\s;]+|,(?=\s|$)/).map((s) => s.trim().replace('−', '-')).filter(Boolean).map(Number).filter(Number.isFinite);
}
function statsOut(text) {
  const xs = parseNumbers(text);
  if (xs.length < 1) return [el('p', { class: 'muted small' }, 'Noch keine Zahlen.')];
  const s = xs.slice().sort((a, b) => a - b);
  const sum = s.reduce((a, b) => a + b, 0), mean = sum / s.length;
  const q = (p) => { const i = (s.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
  const counts = new Map(); s.forEach((x) => counts.set(x, (counts.get(x) || 0) + 1));
  const maxC = Math.max(...counts.values());
  const modes = maxC > 1 ? [...counts].filter(([, c]) => c === maxC).map(([x]) => x) : [];
  const varP = s.reduce((a, x) => a + (x - mean) ** 2, 0) / s.length;
  const varS = s.length > 1 ? (varP * s.length) / (s.length - 1) : NaN;
  const rows = [
    ['Anzahl n', s.length], ['Summe', sum], ['Mittelwert x̄', mean], ['Median', q(0.5)],
    ['Modalwert', modes.length ? modes.map((x) => fmtNum(x)).join('; ') : 'keiner'],
    ['Minimum', s[0]], ['Maximum', s[s.length - 1]], ['Spannweite', s[s.length - 1] - s[0]],
    ['Unteres Quartil Q₁', q(0.25)], ['Oberes Quartil Q₃', q(0.75)],
    ['Varianz (Stichprobe)', varS], ['Standardabweichung s', Math.sqrt(varS)],
    ['Varianz (Grundgesamtheit)', varP], ['Standardabweichung σ', Math.sqrt(varP)],
  ];
  // Boxplot
  const W = 320, H = 54, L = 10, R = 10;
  const min = s[0], max = s[s.length - 1], span = max - min || 1;
  const X = (v) => L + ((v - min) / span) * (W - L - R);
  const box = `<svg viewBox="0 0 ${W} ${H}" class="boxplot" role="img" aria-label="Boxplot">
    <line x1="${X(min)}" x2="${X(max)}" y1="24" y2="24" class="bp-whisker"/>
    <line x1="${X(min)}" x2="${X(min)}" y1="16" y2="32" class="bp-whisker"/><line x1="${X(max)}" x2="${X(max)}" y1="16" y2="32" class="bp-whisker"/>
    <rect x="${X(q(0.25))}" y="10" width="${Math.max(2, X(q(0.75)) - X(q(0.25)))}" height="28" rx="6" class="bp-box"/>
    <line x1="${X(q(0.5))}" x2="${X(q(0.5))}" y1="10" y2="38" class="bp-median"/>
    <text x="${X(min)}" y="${H - 2}" class="bp-label" text-anchor="start">${fmtNum(min)}</text>
    <text x="${X(q(0.5))}" y="${H - 2}" class="bp-label" text-anchor="middle">${fmtNum(q(0.5))}</text>
    <text x="${X(max)}" y="${H - 2}" class="bp-label" text-anchor="end">${fmtNum(max)}</text></svg>`;
  const bp = el('div', { class: 'boxplot-wrap' }); bp.innerHTML = box;
  return [
    erkStatistik(s.length, mean, q(0.5)),
    el('div', { class: 'x-out r2-num' }, rows.map(([k, v]) => erkXRow(k, typeof v === 'number' ? (Number.isNaN(v) ? '–' : fmtNum(v, 8)) : v))),
    s.length > 1 && el('h3', { class: 'mini' }, 'Boxplot'), s.length > 1 && bp,
    el('p', { class: 'muted small' }, `Sortiert: ${s.map((x) => fmtNum(x)).join('; ')}`),
  ].filter(Boolean);
}

// Tastatur am Computer: direkt lostippen, wenn kein Feld aktiv ist
const calcTyping = (t) => currentView === 'calc' && calc.mode === 'calc' && !(t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) && !document.querySelector('dialog[open]');
document.addEventListener('keydown', (e) => {
  if (!calcTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
  const onButton = e.target && /^(BUTTON|A|SUMMARY)$/.test(e.target.tagName) && !e.target.classList.contains('ck');
  if (onButton && (e.key === 'Enter' || e.key === ' ')) return;   // angewählter Knopf behält Enter
  const k = { Enter: '=', '=': '=', Backspace: 'DEL', Delete: 'AC', Escape: 'AC', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', '*': '×', '/': e.code === 'NumpadDivide' ? '÷' : '/', ':': '÷', '-': '−', '.': ',' }[e.key]
    || (/^[0-9+^(),;%!a-zA-Z²³]$/.test(e.key) ? e.key : null);
  if (!k) return;
  e.preventDefault(); calcKey(k);
});
document.addEventListener('paste', (e) => {
  if (!calcTyping(e.target)) return;
  const t = (e.clipboardData?.getData('text') || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  if (t) { e.preventDefault(); calcKey(t); }
});
window.addEventListener('resize', () => { if (currentView === 'calc' && calc.mode === 'graph') drawGraph(); });
$('#calc-btn')?.addEventListener('click', () => showView('calc'));
if (location.hash === '#calc') showView('calc');
