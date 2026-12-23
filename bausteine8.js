/* Bausteine für die ausgebauten Fächer (Geografie, Geschichte, Religion, Politik, Kunst, Musik):
   Ergebnis-Anzeige, „Wer bin ich?“, Bilder zum Erkunden, Entscheidungs-Spiele und Fragenlisten */
'use strict';

const f8Put = (node, ...kids) => node.replaceChildren(...kids.flat().filter((k) => k != null && k !== false));
const f8Load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(`schulplaner.f8.${k}`)); return v ?? d; } catch (e) { return d; } };
const f8Store = (k, v) => { try { localStorage.setItem(`schulplaner.f8.${k}`, JSON.stringify(v)); } catch (e) { /* voll: egal */ } };
const f8R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const f8Pick = (a) => a[Math.floor(Math.random() * a.length)];
const f8Mix = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const f8Snd = (k) => { if (typeof sfx === 'function') sfx(k); };
const f8Svg = (html, cls = '') => { const d = el('div', { class: cls }); d.innerHTML = html; return d; };
const f8Num = (n) => Math.round(n).toLocaleString('de-DE');

// Karte mit Überschrift. right: kleine Anzeige rechts (Punkte, Runde)
const f8Card = (cls = '') => el('div', { class: `card f8-card f3-card geo2-card ${cls}` });
const f8Head = (title, sub, right) => el('div', { class: 'f8-head' }, el('div', { class: 'grow' }, el('h2', {}, title), sub ? el('p', { class: 'muted small' }, sub) : null), right != null ? el('div', { class: 'f8-chip' }, right) : null);
const f8Bar = (part) => el('div', { class: 'f8-bar' }, el('i', { style: `width:${Math.round(100 * Math.max(0, Math.min(1, part)))}%` }));

// Fertig: Sterne (0 bis 3), Belohnung und Rekord. better(neu, alt) entscheidet, was ein Rekord ist
function f8Done({ key, label, stars, big, unit = '', lines = [], score, low = false, again, extra = [] }) {
  const old = f8Load(`best.${key}`, null), rec = score != null && (old == null || (low ? score < old : score > old));
  if (rec) f8Store(`best.${key}`, score);
  if (stars && typeof earnTrophy === 'function') earnTrophy(stars, label);
  if (typeof earn === 'function') earn([1, 2, 4, 6][stars], label, null);
  if (stars === 3) confetti?.(70); f8Snd(stars >= 2 ? 'win' : 'point');
  return el('div', { class: 'f8-done' },
    el('div', { class: 'f8-stars', role: 'img', 'aria-label': `${stars} von 3 Sternen` }, [1, 2, 3].map((i) => el('span', { class: i <= stars ? 'on' : '', style: `animation-delay:${i * 0.14}s` }, '★'))),
    el('div', { class: 'geo-res-score' }, String(big), unit ? el('span', {}, ` ${unit}`) : null),
    rec && old != null ? el('p', { class: 'f8-rec' }, 'Neuer Rekord!') : old != null ? el('p', { class: 'muted small' }, `Dein Rekord: ${typeof old === 'number' ? f8Num(old) : old}${unit ? ` ${unit}` : ''}`) : null,
    lines.filter(Boolean).map((l) => el('p', { class: 'small' }, l)),
    stars ? el('p', { class: 'fq-troph' }, `+${stars} 🏆 für die Spiele-Ecke`) : null,
    el('div', { class: 'row gap wrap f8-center' }, el('button', { class: 'btn primary', onclick: again }, 'Nochmal'), extra));
}

/* --- Wer bin ich? Hinweise nacheinander, je weniger du brauchst, desto mehr Punkte ---
   people: [[Name, [Hinweis 1 (schwer) … Hinweis 4 (leicht)], Info, Gruppe], …] */
function f8Who(key, title, people, what = 'Wer bin ich?') {
  const card = f8Card('f8-who'), N = Math.min(6, people.length);
  let st;
  const start = () => { st = { n: 0, pts: 0, list: f8Mix(people).slice(0, N) }; next(); };
  const next = () => {
    const p = st.list[st.n], same = people.filter((x) => x !== p && x[3] === p[3]), other = people.filter((x) => x !== p && x[3] !== p[3]);
    st.shown = 1; st.gone = []; st.fb = null; st.opts = f8Mix([p, ...[...f8Mix(same), ...f8Mix(other)].slice(0, 5)]).map((x) => x[0]); draw();
  };
  const draw = () => {
    if (st.n >= N) { const s = st.pts >= N * 4 * 0.75 ? 3 : st.pts >= N * 4 * 0.5 ? 2 : st.pts >= N ? 1 : 0; return f8Put(card, f8Head(title), f8Done({ key, label: title, stars: s, big: st.pts, unit: 'Punkte', score: st.pts, again: start, lines: [`Möglich waren ${N * 4} Punkte.`] })); }
    const p = st.list[st.n], left = 5 - st.shown - st.gone.length;
    f8Put(card, f8Head(title, 'Rate so früh wie möglich. Jeder neue Hinweis und jeder falsche Tipp kostet einen Punkt.', `${st.n + 1}/${N} · ${st.pts} P.`), f8Bar(st.n / N),
      el('ol', { class: 'f8-clues' }, p[1].map((c, i) => (i < st.shown || st.fb ? el('li', { class: i === st.shown - 1 && !st.fb ? 'new' : '' }, c) : el('li', { class: 'hid' }, 'Noch verdeckt')))),
      el('p', { class: 'f8-q' }, st.fb ? p[0] : what),
      st.fb ? el('div', {}, el('p', { class: `geo-fb ${st.fb > 0 ? 'ok' : 'bad'}` }, st.fb > 0 ? `Richtig, +${st.fb} ${st.fb === 1 ? 'Punkt' : 'Punkte'}. ` : 'Leider nicht. ', p[2]), el('button', { class: 'btn primary', onclick: () => { st.n++; st.n >= N ? draw() : next(); } }, st.n + 1 >= N ? 'Ergebnis' : 'Weiter'))
        : [el('div', { class: 'geo-opts' }, st.opts.map((o) => el('button', { class: `geo-opt ${st.gone.includes(o) ? 'bad' : ''}`, disabled: st.gone.includes(o), onclick: () => {
          if (o === p[0]) { st.fb = Math.max(1, left); st.pts += st.fb; f8Snd(st.fb >= 3 ? 'perfect' : 'point'); buzz?.(8); if (st.fb >= 4) confetti?.(24); } else { st.gone.push(o); f8Snd('nope'); buzz?.([20, 40, 20]); if (left <= 1) st.fb = -1; }
          draw();
        } }, o))),
        st.shown < p[1].length ? el('button', { class: 'btn f8-more', onclick: () => { st.shown++; f8Snd('tap'); if (5 - st.shown - st.gone.length < 1) st.fb = -1; draw(); } }, `Nächster Hinweis (noch ${left} ${left === 1 ? 'Punkt' : 'Punkte'})`) : null]);
  };
  start(); return card;
}

/* --- Bild erkunden: Stellen antippen, danach selbst wiederfinden ---
   scenes: [{ name, svg, parts: { id: [Name, Erklärung] } }], im SVG tragen die Teile data-a="id" */
function f8Scene(key, title, scenes) {
  const card = f8Card('f8-scene');
  const st = { i: 0, mode: 'look', sel: null };
  const draw = () => {
    const S = scenes[st.i], ids = Object.keys(S.parts), pic = f8Svg(S.svg, `f8-pic ${st.mode}`);
    pic.querySelectorAll('[data-a]').forEach((n) => { n.classList.add('f8-hot'); if (st.mode === 'look' && n.dataset.a === st.sel) n.classList.add('sel'); if (st.mode === 'find' && st.ok.includes(n.dataset.a)) n.classList.add('found'); });
    pic.addEventListener('click', (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a) tap(a, pic); });
    const seen = f8Load(`scene.${key}.${st.i}`, []);
    const seg = scenes.length > 1 ? el('div', { class: 'f8-tabs' }, scenes.map((s, i) => el('button', { class: i === st.i ? 'active' : '', onclick: () => { st.i = i; st.mode = 'look'; st.sel = null; draw(); } }, s.name))) : null;
    if (st.mode === 'look') {
      f8Put(card, f8Head(title, 'Tippe Stellen im Bild an und finde heraus, was sie bedeuten.', `${seen.length}/${ids.length} entdeckt`), seg, pic,
        st.sel ? el('div', { class: 'f8-info' }, el('h3', {}, S.parts[st.sel][0]), el('p', {}, S.parts[st.sel][1])) : el('div', { class: 'f8-info muted' }, 'Noch nichts ausgewählt.'),
        el('div', { class: 'row gap wrap' }, el('button', { class: 'btn primary', onclick: () => { Object.assign(st, { mode: 'find', list: f8Mix(ids), n: 0, ok: [], miss: 0, first: 0, tries: 0 }); draw(); } }, 'Jetzt selbst finden'),
          el('div', { class: 'f8-dots' }, ids.map((a) => el('i', { class: seen.includes(a) ? 'on' : '' })))));
    } else if (st.n >= ids.length) {
      const q = st.first / ids.length;
      f8Put(card, f8Head(title), seg, f8Done({ key: `scene-${key}-${st.i}`, label: S.name, stars: q >= 0.9 ? 3 : q >= 0.65 ? 2 : q >= 0.4 ? 1 : 0, big: `${st.first}/${ids.length}`, score: st.first, lines: ['gleich beim ersten Mal gefunden'], again: () => { Object.assign(st, { list: f8Mix(ids), n: 0, ok: [], miss: 0, first: 0, tries: 0 }); draw(); }, extra: [el('button', { class: 'btn', onclick: () => { st.mode = 'look'; draw(); } }, 'Bild ansehen')] }));
    } else f8Put(card, f8Head(title, null, `${st.n + 1}/${ids.length}`), f8Bar(st.n / ids.length), el('p', { class: 'f8-q' }, `Wo ist: ${S.parts[st.list[st.n]][0]}?`), pic, el('p', { class: `geo-fb ${st.fbc || ''}` }, st.fb || ''));
  };
  const tap = (a, pic) => {
    const S = scenes[st.i];
    if (st.mode === 'look') { st.sel = a; const k = `scene.${key}.${st.i}`, seen = f8Load(k, []); if (!seen.includes(a)) { seen.push(a); f8Store(k, seen); f8Snd('point'); if (seen.length === Object.keys(S.parts).length) { confetti?.(40); if (typeof earnTrophy === 'function') earnTrophy(1, `${S.name} erkundet`); } } else f8Snd('tap'); draw(); return; }
    const goal = st.list[st.n];
    if (a === goal) { if (!st.tries) st.first++; st.ok.push(a); st.n++; st.tries = 0; st.fb = `Genau. ${S.parts[a][1]}`; st.fbc = 'ok'; f8Snd('point'); buzz?.(8); draw(); } else {
      st.tries++; f8Snd('nope'); buzz?.([20, 40, 20]); st.fb = `Das ist: ${S.parts[a][0]}.`; st.fbc = 'bad'; const fb = card.querySelector('.geo-fb'); if (fb) { fb.textContent = st.fb; fb.className = 'geo-fb bad'; }
      if (st.tries >= 2) pic.querySelectorAll(`[data-a="${goal}"]`).forEach((n) => n.classList.add('hint'));
    }
  };
  draw(); return card;
}

/* --- Entscheidungs-Spiel: Karten mit zwei Möglichkeiten, vier Werte bleiben im Gleichgewicht ---
   cfg: { meters: [[id, Name, Farbe]], cards: [[Titel, Text, [Antwort, {id: +/-}, Folge], [Antwort, {…}, Folge]]], intro, rounds, endings: {id: [zu niedrig, zu hoch]} } */
function f8Decide(key, title, cfg) {
  const card = f8Card('f8-decide');
  let st = null;
  const start = () => { st = { v: Object.fromEntries(cfg.meters.map((m) => [m[0], 50])), n: 0, list: f8Mix(cfg.cards).slice(0, cfg.rounds), msg: null, end: null }; draw(); };
  const meters = (prev) => el('div', { class: 'f8-meters' }, cfg.meters.map(([id, n, c]) => { const v = st.v[id], d = prev ? v - prev[id] : 0; return el('div', { class: `f8-meter ${v < 20 || v > 90 ? 'warn' : ''}` }, el('span', {}, n, d ? el('b', { class: d > 0 ? 'up' : 'down' }, d > 0 ? ` +${d}` : ` −${-d}`) : null), el('div', {}, el('i', { style: `width:${v}%;background:${c}` }))); }));
  const draw = () => {
    if (!st) return f8Put(card, f8Head(title, cfg.intro), el('div', { class: 'f8-art' }, f8Svg(cfg.art || '')), el('button', { class: 'btn primary', onclick: start }, 'Los geht’s'));
    if (st.end || st.n >= cfg.rounds) {
      const min = Math.min(...Object.values(st.v)), avg = Object.values(st.v).reduce((a, b) => a + b, 0) / cfg.meters.length, sc = st.end ? st.n * 5 : Math.round(avg + min / 2);
      return f8Put(card, f8Head(title), meters(), st.end ? el('p', { class: 'f8-story' }, st.end) : el('p', { class: 'f8-story' }, cfg.win), f8Done({ key, label: title, stars: st.end ? 0 : min >= 40 ? 3 : min >= 25 ? 2 : 1, big: sc, unit: 'Punkte', score: sc, again: start }));
    }
    const [t, text, a, b] = st.list[st.n];
    f8Put(card, f8Head(title, null, `${cfg.unit || 'Runde'} ${st.n + 1}/${cfg.rounds}`), meters(st.prev),
      st.msg ? el('div', { class: 'f8-letter' }, el('p', {}, st.msg), el('button', { class: 'btn primary', onclick: () => { st.msg = null; st.prev = null; st.n++; draw(); } }, 'Weiter'))
        : el('div', { class: 'f8-letter' }, el('h3', {}, t), el('p', {}, text), el('div', { class: 'f8-two' }, [a, b].map(([ans, eff, res]) => el('button', { class: 'btn', onclick: () => {
          st.prev = { ...st.v }; for (const [k, d] of Object.entries(eff)) st.v[k] = Math.max(0, Math.min(100, st.v[k] + d));
          st.msg = res; f8Snd('tap'); buzz?.(6); const low = cfg.meters.find((m) => st.v[m[0]] <= 0); if (low) st.end = cfg.lost[low[0]]; draw();
        } }, ans)))));
  };
  draw(); return card;
}

/* --- Fragenlisten: gemischt aus [Frage, richtig, [falsch], Info] und besonderen Fragen { type, text, … } --- */
const F8_RICH = () => typeof QUIZARTEN !== 'undefined' || typeof qaRender === 'function' || !!window.NC_QUIZARTEN;
function f8Bank(list) {
  const plain = list.filter(Array.isArray), rich = list.filter((q) => !Array.isArray(q));
  return Object.assign(() => {
    const all = F8_RICH() ? list : plain, q = f8Pick(all.length ? all : list);
    if (!Array.isArray(q)) return { ...q };
    const [text, ans, wrong, info] = q, opts = f8Mix([ans, ...wrong]);
    return { text, ans, opts, info: info || `Richtig ist: ${ans}`, long: opts.some((o) => String(o).length > 34) };
  }, { get pool() { return plain.length + (F8_RICH() ? rich.length : 0); } });
}
// Neue Themen anhängen: list = [[Klasse, id, Zeichen, Name, Untertitel, Fragen], …]
function f8AddModes(subj, list) {
  const S = typeof FQ_SUBJECTS !== 'undefined' && FQ_SUBJECTS[subj]; if (!S) return;
  for (const [g, id, icon, name, sub, qs] of list) {
    if (S.modes.some((m) => m.id === id)) continue;
    S.modes.push({ g, id, icon, name, sub, make: typeof qs === 'function' ? qs : f8Bank(qs) });
    if (S.grades && !S.grades.includes(g)) { S.grades.push(g); S.grades.sort((a, b) => (a === 'basics' ? -1 : b === 'basics' ? 1 : a - b)); }
  }
}
// Vorhandene Themen mit weiteren Fragen füllen
function f8More(subj, id, base, extra) {
  const m = typeof FQ_SUBJECTS !== 'undefined' && FQ_SUBJECTS[subj]?.modes.find((x) => x.id === id);
  if (m && base) m.make = f8Bank([...base, ...extra]);
}
// Weitere Bereiche (Tabs) für ein Fach
function f8Tabs(subj, tabs, first = false) {
  const R = typeof F3_REG !== 'undefined' && F3_REG[subj]; if (!R) return;
  const add = tabs.filter(([k]) => !R.TABS.some((t) => t[0] === k));
  for (const [k, n, f] of add) R.make[k] = f;
  if (first) R.TABS.splice(1, 0, ...add.map(([k, n]) => [k, n])); else R.TABS.push(...add.map(([k, n]) => [k, n]));
}
