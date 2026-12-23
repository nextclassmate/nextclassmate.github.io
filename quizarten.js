/* NextClassmate – Fragetypen für alle Quizze.
   make() liefert { text, info, … }. Ohne type ist es die normale Auswahl: { ans, opts }.
   tippen    { ans, accept: [], num, tol, unit }            Antwort eintippen (num: Zahl, auch Bruch 3/4)
   mehrfach  { opts, ans: [] }                              mehrere sind richtig
   wahr      { ans: true|false }                            stimmt oder stimmt nicht
   ordnen    { items: [richtige Reihenfolge], satz }        Reihenfolge oder (satz) Wörter zu einem Satz
   paare     { pairs: [[links, rechts], …] }                3 bis 5 Paare, je Seite eindeutig
   sortieren { groups: [], items: [[Ding, Gruppe], …] }     in 2 bis 4 Körbe
   schaetzen { min, max, step, ans, tol, unit }             Schieberegler
   antippen  { pic, ans, names: {} }                        Stelle im Bild, Elemente mit data-a
   Überall erlaubt: pre (Zeile darüber), mark (*Wort* hervorheben), pic (eigener, fester SVG-Text). */
'use strict';

// Lösung als Text (für Rückmeldung und Fehlerliste)
function fqSolution(q) {
  switch (q.type) {
    case 'mehrfach': return q.ans.join(', ');
    case 'wahr': return q.ans ? 'Stimmt' : 'Stimmt nicht';
    case 'ordnen': return q.items.join(q.satz ? ' ' : ' → ').replace(/ ([.,!?])/g, '$1');
    case 'paare': return q.pairs.map(([a, b]) => `${a} = ${b}`).join(' · ');
    case 'sortieren': return q.groups.map((g) => `${g}: ${q.items.filter((x) => x[1] === g).map((x) => x[0]).join(', ')}`).join(' · ');
    case 'schaetzen': return `${q.ans}${q.unit ? ` ${q.unit}` : ''}`;
    case 'tippen': return `${q.ans}${q.unit ? ` ${q.unit}` : ''}`;
    case 'antippen': return q.names?.[q.ans] || q.ans;
    default: return q.ans;
  }
}
const fqKey = (q) => `${q.text}|${fqSolution(q)}`;

const FQ_HOWTO = {
  tippen: 'Antwort eintippen', mehrfach: 'Mehrere Antworten sind richtig', wahr: 'Stimmt das?', paare: 'Finde die Paare',
  sortieren: 'In den richtigen Korb sortieren', schaetzen: 'Regler schieben', antippen: 'Ins Bild tippen',
};
const fqHowto = (q) => (q.type === 'ordnen' ? (q.satz ? 'Bau den Satz' : 'In die richtige Reihenfolge bringen') : FQ_HOWTO[q.type] || '');

// Aus einer normalen Auswahlfrage ab und zu „Stimmt das?“ machen, damit die Runde abwechslungsreicher wird
function fqVary(q) {
  if (q.type || q.pic || q.long || !Array.isArray(q.opts) || q.opts.length < 3 || Math.random() > 0.16) return q;
  const right = Math.random() < 0.5, shown = right ? q.ans : fq.pick(q.opts.filter((o) => o !== q.ans));
  return { ...q, type: 'wahr', ans: right, claim: shown, opts: null, info: right ? q.info : `Richtig ist „${q.ans}“. ${q.info || ''}` };
}

function fqNumber(t) {
  const s = String(t).trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(',', '.');
  const m = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (m) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : NaN;
  return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
}
const fqPlain = (t) => String(t).toLowerCase().replace(/[’`´]/g, "'").replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim();
const fqNoAccent = (t) => fqPlain(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Ergebnis: { ok, note }
function fqCheckTyped(q, given) {
  const all = [q.ans, ...(q.accept || [])];
  if (q.num) {
    let g = String(given); if (q.unit) g = g.replace(new RegExp(`\\s*${q.unit.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\s*$`, 'i'), '');
    const n = fqNumber(g);
    return { ok: Number.isFinite(n) && all.some((a) => Math.abs(fqNumber(a) - n) <= (q.tol || 1e-9)) };
  }
  if (all.some((a) => fqPlain(a) === fqPlain(given))) return { ok: true };
  // Nur ein Akzent fehlt (café/cafe): zählt, mit Hinweis. Umlaute im Deutschen sind echte Buchstaben und zählen nicht dazu.
  const hit = !/[äöü]/i.test(q.ans + given) && all.find((a) => fqNoAccent(a) === fqNoAccent(given));
  return hit ? { ok: true, note: `Achte auf die Akzente: ${hit}.` } : { ok: false };
}

// Antwortbereich einer Frage. done(ok, element, hinweis) wird genau einmal aufgerufen.
function fqBody(q, done) {
  let over = false, box = null;
  const end = (ok, node, note) => { if (over) return; over = true; box?.classList.add('over'); done(ok, node, note); };
  const tick = (kind) => { if (typeof sfx === 'function') sfx(kind); };
  const checkBtn = (fn, off = true) => el('button', { type: 'button', class: 'btn primary qa-check', disabled: off, onclick: (e) => { e.currentTarget.disabled = true; fn(e.currentTarget); } }, 'Prüfen');
  const wrap = (...kids) => (box = el('div', { class: `qa qa-${q.type || 'wahl'}` }, ...kids));
  let pic = null;
  if (q.pic) { pic = el('div', { class: 'qa-pic' }); pic.innerHTML = q.pic; }

  if (q.type === 'tippen') {
    const input = el('input', { class: 'qa-input', type: 'text', inputmode: q.num ? (/^[\d.,]+$/.test(String(q.ans)) ? 'decimal' : 'text') : 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Deine Antwort', placeholder: 'Deine Antwort' });
    const go = () => {
      if (over || !input.value.trim()) return;
      const res = q.check ? q.check(input.value) : fqCheckTyped(q, input.value);
      input.disabled = true; btn.disabled = true; input.classList.add(res.ok ? 'ok' : 'bad'); end(res.ok, input, res.note);
    };
    const btn = checkBtn(go);
    input.addEventListener('input', () => { btn.disabled = over || !input.value.trim(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); go(); } });
    if (matchMedia('(hover: hover)').matches) setTimeout(() => { if (!over) input.focus({ preventScroll: true }); }, 60);
    return wrap(pic, el('div', { class: 'qa-typed' }, input, q.unit ? el('span', { class: 'qa-unit' }, q.unit) : null), btn);
  }

  if (q.type === 'mehrfach') {
    const pick = new Set();
    const list = el('div', { class: 'qa-multi' }, q.opts.map((o) => el('button', { type: 'button', class: 'geo-opt', 'aria-pressed': 'false', onclick: (e) => {
      if (over) return;
      pick.has(o) ? pick.delete(o) : pick.add(o); tick('tap');
      e.currentTarget.classList.toggle('sel', pick.has(o)); e.currentTarget.setAttribute('aria-pressed', String(pick.has(o))); btn.disabled = !pick.size;
    } }, o)));
    const btn = checkBtn((b) => {
      [...list.children].forEach((c, i) => { const o = q.opts[i], should = q.ans.includes(o); c.classList.remove('sel'); if (should) c.classList.add(pick.has(o) ? 'ok' : 'miss'); else if (pick.has(o)) c.classList.add('bad'); });
      end(q.ans.length === pick.size && q.ans.every((a) => pick.has(a)), b);
    });
    return wrap(pic, list, btn);
  }

  if (q.type === 'wahr') {
    const b = (val, label, cls) => el('button', { type: 'button', class: `geo-opt qa-tf ${cls}`, onclick: (e) => {
      if (over) return; const ok = val === q.ans; e.currentTarget.classList.add(ok ? 'ok' : 'bad'); end(ok, e.currentTarget);
    } }, label);
    return wrap(pic, q.claim != null ? el('p', { class: 'qa-claim' }, `„${q.claim}“`) : null, el('div', { class: 'qa-two' }, b(true, 'Stimmt', 'yes'), b(false, 'Stimmt nicht', 'no')));
  }

  if (q.type === 'ordnen') {
    let order = fq.mix(q.items.map((t, i) => ({ t, i })));
    if (q.items.length > 1) for (let k = 0; k < 8 && order.every((x, i) => x.t === q.items[i]); k++) order = fq.mix(order);
    const chosen = [], line = el('div', { class: `qa-line ${q.satz ? 'satz' : ''}` }), pool = el('div', { class: `qa-pool ${q.satz ? 'satz' : ''}` });
    const draw = () => {
      line.replaceChildren(...(chosen.length ? chosen.map((x, n) => el('button', { type: 'button', class: 'qa-chip in', 'aria-label': `${x.t} zurücklegen`, onclick: () => { if (over) return; chosen.splice(chosen.indexOf(x), 1); draw(); } }, q.satz ? null : el('i', {}, n + 1), x.t)) : [el('span', { class: 'qa-ghost' }, q.satz ? 'Tippe die Wörter der Reihe nach an' : 'Tippe an, was zuerst kommt')]));
      pool.replaceChildren(...order.filter((x) => !chosen.includes(x)).map((x) => el('button', { type: 'button', class: 'qa-chip', onclick: () => { if (over) return; chosen.push(x); tick('tap'); draw(); } }, x.t)));
      btn.disabled = over || chosen.length < order.length;
    };
    const btn = checkBtn((b) => {
      const got = chosen.map((x) => x.t), str = got.join(' ');
      const ok = str === q.items.join(' ') || (q.accept || []).includes(str);
      [...line.children].forEach((c, i) => c.classList.add(ok || got[i] === q.items[i] ? 'ok' : 'bad'));
      end(ok, b);
    });
    draw();
    return wrap(pic, line, pool, btn);
  }

  if (q.type === 'paare') {
    let sel = null, left = q.pairs.length, miss = 0;
    const mk = (side) => el('div', { class: 'qa-col' }, fq.mix(q.pairs).map((p) => el('button', { type: 'button', class: 'qa-pair', onclick: (e) => tap(side, p, e.currentTarget) }, p[side])));
    const tap = (side, p, b) => {
      if (over || b.classList.contains('ok')) return;
      if (!sel || sel.side === side) { sel?.b.classList.remove('sel'); if (sel?.b === b) { sel = null; return; } sel = { side, p, b }; b.classList.add('sel'); tick('tap'); return; }
      const a = sel; sel = null; a.b.classList.remove('sel');
      if (a.p === p) { [a.b, b].forEach((x) => x.classList.add('ok')); tick('pop'); if (!--left) end(miss <= 1, b, miss ? `${miss} ${miss === 1 ? 'Fehlversuch' : 'Fehlversuche'}.` : ''); }
      else { miss++; buzz?.([15, 30, 15]); [a.b, b].forEach((x) => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 420); }); }
    };
    return wrap(pic, el('div', { class: 'qa-pairs' }, mk(0), mk(1)));
  }

  if (q.type === 'sortieren') {
    const items = fq.mix(q.items); let i = 0, miss = 0;
    const now = el('div', { class: 'qa-now', 'aria-live': 'polite' });
    const show = () => now.replaceChildren(i < items.length ? el('b', { class: 'qa-item' }, items[i][0]) : el('b', { class: 'qa-item done' }, miss ? `${items.length - miss} von ${items.length}` : 'Alles richtig!'), el('span', { class: 'muted small' }, i < items.length ? `${i + 1} von ${items.length}` : ''));
    const bins = q.groups.map((g) => { const inside = el('span', { class: 'qa-in' }); const b = el('button', { type: 'button', class: 'qa-bin', onclick: () => {
      if (over || i >= items.length) return;
      const [t, real] = items[i], ok = real === g, home = bins[q.groups.indexOf(real)];
      home.inside.append(el('em', { class: ok ? 'ok' : 'bad' }, t));
      b.classList.remove('good', 'wrong'); void b.offsetWidth; b.classList.add(ok ? 'good' : 'wrong');
      if (ok) tick('pop'); else { miss++; buzz?.([15, 30, 15]); }
      i++; show(); if (i >= items.length) end(miss <= (items.length >= 6 ? 1 : 0), b, miss ? 'Rot markierte lagen im falschen Korb.' : '');
    } }, el('b', {}, g), inside); return { b, inside }; });
    show();
    return wrap(pic, now, el('div', { class: `qa-bins n${q.groups.length}` }, bins.map((x) => x.b)));
  }

  if (q.type === 'schaetzen') {
    const tol = q.tol || 0, step = q.step || 1, mid = Math.round(((q.min + q.max) / 2 - q.min) / step) * step + q.min;
    const start = Math.abs(mid - q.ans) <= tol ? q.min : mid;
    const unit = q.unit ? ` ${q.unit}` : '', num = (v) => (q.unit ? Number(v).toLocaleString('de-DE') : String(v).replace('.', ','));
    const out = el('output', { class: 'qa-val' }, num(start) + unit);
    const range = el('input', { type: 'range', class: 'qa-range', min: q.min, max: q.max, step, value: start, 'aria-label': 'Dein Tipp', oninput: () => { out.textContent = num(range.value) + unit; btn.disabled = over; } });
    const nudge = (d) => el('button', { type: 'button', class: 'btn qa-nudge', 'aria-label': d < 0 ? 'Weniger' : 'Mehr', onclick: () => { if (over) return; range.value = Number(range.value) + d * step; range.dispatchEvent(new Event('input')); } }, d < 0 ? '−' : '+');
    const btn = checkBtn((b) => {
      range.disabled = true; const v = Number(range.value), off = Math.abs(v - q.ans), ok = off <= tol + 1e-9; out.classList.add(ok ? 'ok' : 'bad');
      end(ok, b, off < 1e-9 ? 'Volltreffer!' : ok ? `Genau: ${num(q.ans)}${unit}.` : '');
    }, false);
    return wrap(pic, out, el('div', { class: 'qa-slide' }, nudge(-1), range, nudge(1)), el('div', { class: 'qa-ends muted small' }, el('span', {}, num(q.min) + unit), el('span', {}, num(q.max) + unit)), btn);
  }

  if (q.type === 'antippen') {
    const spots = [...pic.querySelectorAll('[data-a]')];
    const hit = (s) => {
      if (over) return; const ok = s.dataset.a === q.ans;
      spots.forEach((x) => { if (x.dataset.a === q.ans) x.classList.add('qa-right'); }); if (!ok) s.classList.add('qa-wrong');
      end(ok, pic, ok || !q.names?.[s.dataset.a] ? '' : `Das war: ${q.names[s.dataset.a]}.`);
    };
    spots.forEach((s, i) => { s.classList.add('qa-spot'); s.setAttribute('tabindex', '0'); s.setAttribute('role', 'button'); s.setAttribute('aria-label', `Stelle ${i + 1}`);
      s.addEventListener('click', () => hit(s)); s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); hit(s); } }); });
    return wrap(pic);
  }

  // Normale Auswahl
  const opts = el('div', { class: `geo-opts ${q.long || q.opts.length === 2 ? 'one-col' : ''}` }, q.opts.map((o) => el('button', { type: 'button', class: 'geo-opt', onclick: (e) => {
    if (over) return; const ok = o === q.ans; e.currentTarget.classList.add(ok ? 'ok' : 'bad');
    if (!ok) $$('.geo-opt', opts).find((b) => b.textContent === String(q.ans))?.classList.add('ok');
    end(ok, e.currentTarget);
  } }, o)));
  return wrap(pic, opts);
}

// Tastatur am Computer: 1 bis 6 wählt, Enter geht weiter
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const dlg = $('dialog[open]'), root = dlg ? (dlg.id === 'dlg-learn' ? dlg : null) : document.getElementById(`view-${currentView}`);
  if (!root) return;
  if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { const n = $('.qa-next', root); if (n) { e.preventDefault(); n.click(); } return; }
  if (/^[1-6]$/.test(e.key)) $$('.qa .geo-opt', root)[Number(e.key) - 1]?.click();
});

// Wie willst du spielen?
const FQ_STYLES = [
  ['klassisch', '10 Fragen', 'mit Weltrangliste'],
  ['blitz', 'Blitz', '60 Sekunden'],
  ['leben', '3 Leben', 'bis zum dritten Fehler'],
];
