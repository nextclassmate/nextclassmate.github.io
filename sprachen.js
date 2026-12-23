/* Sprachen: gemeinsame Bausteine für Latein, Englisch, Deutsch, Französisch und Spanisch
   Grammatik-Lektionen, Trainer (auswählen oder tippen), Tabellen-Puzzle, Fehlersuche, Diktat, Lesetexte, Paare und Klassentest.
   Die Inhalte stehen in latein2.js, englisch3.js, deutsch4.js, franzoesisch2.js und spanisch2.js. */
'use strict';

const SX_CARD = 'card en-card f3-card d3-card sx-card';
const sxIc = (n) => (typeof uiIcon === 'function' ? uiIcon(n) : null);
// Symbol der Lektion als Zeichen für die Quiz-Liste
const SX_EMO = { users: '👥', layers: '📚', table: '📋', clock: '⏰', history: '⏪', repeat: '🔁', link: '🔗', 'message-circle': '💬', puzzle: '🧩', scale: '⚖️', star: '⭐', 'map-pin': '📍', target: '🎯', crown: '👑', shield: '🛡️', landmark: '🏛️', house: '🏠', swords: '⚔️', droplets: '💧', scroll: '📜', ship: '⛵', flame: '🔥', quote: '❝', utensils: '🍽️', globe: '🌍', 'circle-help': '❓', ban: '🚫', heart: '❤️', type: '🔤', shuffle: '🔀', 'trending-up': '📈', palette: '🎨', pen: '✏️', book: '📖', 'arrow-right': '➡️', user: '🙋', sparkles: '✨', map: '🗺️', hand: '👉', footprints: '👣', shirt: '👕', 'graduation-cap': '🎓', eye: '👁️', search: '🔍', hourglass: '⏳', 'cloud-sun': '🌤️', key: '🔑' };
const sxPick = (a) => a[Math.floor(Math.random() * a.length)];
const sxUniq = (a) => [...new Set(a)];
const sxSfx = (k) => { if (typeof sfx === 'function') sfx(k); };
const sxGood = (ok) => { sxSfx(ok ? 'point' : 'nope'); if (typeof buzz === 'function') buzz(ok ? 8 : [20, 40, 20]); };
// *Wort* hervorheben
const sxMark = (t) => String(t).split(/(\*[^*]+\*)/).filter(Boolean).map((p) => (p.startsWith('*') ? el('mark', { class: 'sx-m' }, p.slice(1, -1)) : p));
// Vier Antworten ohne Doppelte
const sxOpts = (ans, wrong, n = 4) => f3Mix([ans, ...f3Mix(sxUniq(wrong).filter((w) => w && w !== ans)).slice(0, n - 1)]);

/* ---------- Eingetippte Antworten vergleichen ---------- */
const sxNorm = (s) => String(s).toLowerCase().normalize('NFC').replace(/[’‘`´]/g, "'").replace(/[.,!?¿¡;:„“”"«»…]/g, ' ').replace(/\s+/g, ' ').trim();
const sxPlain = (s) => sxNorm(s).replace(/œ/g, 'oe').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Kurzformen im Englischen zählen wie die langen Formen
const sxLong = (s) => sxNorm(s).replace(/\bwon't\b/g, 'will not').replace(/\bcan't\b/g, 'can not').replace(/\bcannot\b/g, 'can not').replace(/n't\b/g, ' not').replace(/\bi'm\b/g, 'i am').replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will');
function sxCheck(input, ans, accept = [], lang) {
  const all = [ans, ...(accept || [])], f = lang === 'en' ? sxLong : sxNorm, x = f(input);
  if (!x) return 'leer';
  if (all.some((a) => f(a) === x)) return 'ok';
  return all.some((a) => sxPlain(a) === sxPlain(input)) ? 'fast' : 'nein';
}
const SX_KEYS = { fr: 'é è ê ë à â ç î ï ô û ù œ ’', es: 'á é í ó ú ñ ü ¿ ¡', de: 'ä ö ü ß' };
// Eingabefeld mit Sonderzeichen-Tasten
function sxInput(lang, onEnter, ph = 'Antwort eintippen …') {
  const inp = el('input', { class: 'sx-in', type: 'text', placeholder: ph, 'aria-label': ph, autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' });
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter(); } });
  const keys = SX_KEYS[lang] ? el('div', { class: 'sx-keys' }, SX_KEYS[lang].split(' ').map((c) => el('button', { type: 'button', 'aria-label': `Zeichen ${c}`, onpointerdown: (e) => e.preventDefault(), onclick: () => {
    const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? a; inp.value = inp.value.slice(0, a) + c + inp.value.slice(b); inp.focus(); inp.setSelectionRange(a + c.length, a + c.length);
  } }, c))) : null;
  return { inp, box: el('div', { class: 'sx-inbox' }, inp, keys) };
}

/* ---------- Vorlesen ---------- */
// Nur Stimmen, die auf dem Gerät liegen: Dann verlässt kein Text das Gerät.
const SX_LANG = { fr: ['fr-FR', 'französische'], es: ['es-ES', 'spanische'], de: ['de-DE', 'deutsche'], en: ['en-GB', 'englische'] };
function sxVoice(lang) {
  if (!('speechSynthesis' in window) || !SX_LANG[lang]) return null;
  const vs = speechSynthesis.getVoices().filter((v) => v.localService && v.lang.toLowerCase().replace('_', '-').startsWith(lang));
  return vs.find((v) => v.lang.replace('_', '-') === SX_LANG[lang][0]) || vs[0] || null;
}
function sxSay(text, lang, rate = 0.9) {
  const v = sxVoice(lang); if (!v) return false;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(text).replace(/\*/g, '')); u.voice = v; u.lang = v.lang; u.rate = rate; speechSynthesis.speak(u); return true; } catch (e) { return false; }
}
const sxSayBtn = (text, lang) => (sxVoice(lang) ? el('button', { type: 'button', class: 'sx-say', 'aria-label': 'Vorlesen', onclick: () => sxSay(text, lang) }, sxIc('volume-2')) : null);

/* ---------- Ergebnis und Belohnung ---------- */
function sxReward(right, key, label) {
  const old = f3Best(key), rec = right > old;
  if (rec) localStorage.setItem(`schulplaner.f3.${key}`, String(right));
  const t = right >= 9 ? 3 : right >= 7 ? 2 : right >= 5 ? 1 : 0;
  if (t && typeof earnTrophy === 'function') earnTrophy(t, label);
  if (typeof earn === 'function') earn(right >= 9 ? 6 : right >= 7 ? 4 : 2, `${label}: ${right}/10`, null);
  if (right >= 9 && typeof confetti === 'function') confetti(70);
  return el('div', { class: 'sx-rew' }, rec && old ? el('b', { class: 'geo-rec' }, 'Neuer Rekord! ') : null, el('span', { class: 'muted small' }, `Rekord: ${f3Best(key)}/10`),
    t ? el('span', { class: 'ui-chip', style: '--c:var(--orange)' }, sxIc('trophy'), `+${t}`) : el('span', { class: 'muted small' }, ' · Ab 5 Punkten gibt es Trophäen'));
}
const sxProg = (n, total) => el('div', { class: 'fq-prog sx-prog' }, el('i', { style: `width:${Math.round(100 * n / (total || 1))}%` }));

/* ---------- Trainer: Fragen auswählen oder tippen ---------- */
// gens: [[Name, () => ({ pre, text, ans, opts, accept, info })], …]. Ohne opts wird immer getippt.
function sxTrainer(key, label, gens, o = {}) {
  const LS = `schulplaner.sx.${o.lang || 'x'}.tippen`;
  const st = { set: 0, n: 0, right: 0, q: null, fb: null, streak: 0, seen: [], missed: [], type: localStorage.getItem(LS) === '1' };
  const card = el('div', { class: o.bare ? 'sx-card sx-bare' : SX_CARD });
  const total = () => Math.min(10, gens[st.set][1].pool || 10);
  const start = (queue) => { Object.assign(st, { n: 0, right: 0, q: null, fb: null, streak: 0, seen: [], missed: [], queue: Array.isArray(queue) ? queue : null, reward: null }); st.total = st.queue ? st.queue.length : total(); draw(); };
  const newQ = () => {
    if (st.queue) return st.queue[st.n];
    let q, k = 0; do { q = gens[st.set][1](); k++; } while (k < 60 && st.seen.includes(`${q.pre}|${q.text}`));
    st.seen.push(`${q.pre}|${q.text}`); return q;
  };
  const answer = (val, verdict) => {
    if (st.fb) return;
    const q = st.q, ok = verdict === 'ok';
    st.fb = { val, ok, near: verdict === 'fast' }; if (ok) { st.right++; st.streak++; } else { st.streak = 0; st.missed.push(q); }
    sxGood(ok); if (ok && st.streak % 5 === 0) { sxSfx('combo'); if (typeof confetti === 'function') confetti(24); }
    draw();
    if (ok) { const mine = st.q; setTimeout(() => { if (card.isConnected && st.q === mine && st.fb) go(); }, 1200); }
  };
  const go = () => { st.fb = null; st.q = null; st.n++; draw(); };
  const draw = () => {
    const head = el('div', {}, label ? el('h2', {}, label) : null, gens.length > 1 ? f3Seg(gens.map((g, i) => [i, g[0]]), st.set, (k) => { st.set = k; start(); }) : null,
      o.sub && !st.n ? el('p', { class: 'muted small' }, o.sub) : null);
    const K = gens.length > 1 ? `${key}-${st.set}` : key;
    if (st.n >= st.total) {
      const ten = Math.round(10 * st.right / st.total);
      if (!st.reward) st.reward = st.queue ? el('p', { class: 'muted small' }, 'Fehler nochmal geübt. Stark!') : sxReward(ten, K, o.name || label);
      f3Put(card, head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${st.right}/${st.total}`),
        el('p', {}, ten >= 9 ? 'Das sitzt!' : ten >= 6 ? 'Gut gemacht!' : 'Übung macht den Meister.'), st.reward,
        el('div', { class: 'row gap wrap sx-mid' }, st.missed.length ? el('button', { class: 'btn primary', onclick: () => start(f3Mix(st.missed)) }, `${st.missed.length} Fehler üben`) : null,
          el('button', { class: `btn ${st.missed.length ? '' : 'primary'}`, onclick: () => start() }, 'Neue Runde'), o.back ? el('button', { class: 'btn', onclick: o.back }, 'Zur Übersicht') : null)),
      st.missed.length ? el('div', { class: 'sx-review' }, el('b', {}, 'Das merkst du dir'), st.missed.map((q) => el('p', { class: 'small' }, q.pre ? `${q.pre} ` : '', ...sxMark(q.text), ' → ', el('b', {}, q.ans), q.info ? el('span', { class: 'muted' }, ` · ${q.info.replace(/\*/g, '')}`) : null))) : null);
      return;
    }
    if (!st.q) st.q = newQ();
    const q = st.q, typing = !q.opts || (st.type && !q.noType);
    let main, inp;
    if (typing) {
      const send = () => { const v = sxCheck(inp.inp.value, q.ans, q.accept, o.lang); if (v !== 'leer') answer(inp.inp.value, v); };
      inp = sxInput(o.lang, () => (st.fb ? go() : send()));
      if (st.fb) { inp.inp.value = st.fb.val; inp.inp.readOnly = true; inp.inp.classList.add(st.fb.ok ? 'ok' : 'bad'); }
      main = el('div', {}, inp.box, st.fb ? null : el('button', { class: 'btn primary full', onclick: send }, 'Prüfen'));
    } else {
      main = el('div', { class: `geo-opts sx-opts ${q.opts.some((x) => x.length > 26) ? 'one-col' : ''}` }, q.opts.map((x) => el('button', { class: `geo-opt ${st.fb ? (x === q.ans ? 'ok' : st.fb.val === x ? 'bad' : '') : ''}`, disabled: !!st.fb, onclick: () => answer(x, x === q.ans ? 'ok' : 'nein') }, x)));
    }
    f3Put(card, head, sxProg(st.n, st.total),
      el('div', { class: 'sx-top' }, el('span', { class: 'muted small' }, `Frage ${st.n + 1} von ${st.total}`), st.streak > 2 ? el('span', { class: 'ui-chip', style: '--c:var(--orange)' }, sxIc('flame'), `${st.streak} in Folge`) : null,
        q.opts && !q.noType ? el('button', { class: 'sx-toggle', 'aria-pressed': st.type ? 'true' : 'false', onclick: () => { st.type = !st.type; localStorage.setItem(LS, st.type ? '1' : '0'); draw(); } }, sxIc(st.type ? 'list' : 'keyboard'), st.type ? 'Auswählen' : 'Lieber tippen') : null),
      el('div', { class: 'sx-q' }, q.pre ? el('p', { class: 'sx-pre' }, q.pre) : null, el('p', { class: 'sx-qt' }, ...sxMark(q.text))), main,
      st.fb ? el('div', { class: `sx-fb ${st.fb.ok ? 'ok' : 'bad'}`, role: 'status' },
        el('p', {}, el('b', {}, st.fb.ok ? 'Richtig! ' : st.fb.near ? 'Fast! Achte auf Akzente und Umlaute: ' : 'Nicht ganz. '), st.fb.ok ? null : el('span', {}, 'Richtig ist ', el('b', {}, q.ans), '. '), ...sxMark(q.info || '')),
        st.fb.ok ? null : el('button', { class: 'btn primary', onclick: go }, 'Weiter')) : null);
    if (typing && !st.fb && st.n) inp.inp.focus({ preventScroll: true });
  };
  start(); return card;
}

/* ---------- Grammatik-Lektionen ---------- */
// Lektion: { id, g, icon, name, sub, p:[Absätze], t:[[Kopf…],[Zeile…]…] (oder tt: [[Titel, Tabelle], …]), ex:[[Satz, Deutsch]], tip, q:[[Frage, Antwort, falsche | null, Info, auch richtig]], gen }
const sxBank = (bank) => Object.assign(() => { const [text, ans, wrong, info, accept] = sxPick(bank); return { text, ans, opts: wrong ? sxOpts(ans, wrong) : null, info, accept, noType: !!wrong }; }, { pool: bank.length });
const sxRow = (icon, name, sub, best, onclick) => el('button', { class: `ui-row ${best >= 7 ? 'done' : ''}`, onclick }, typeof uiTile === 'function' ? uiTile(best >= 7 ? 'check' : icon, best >= 7 ? 'var(--green)' : 'var(--accent)') : null, el('span', { class: 'ui-row-t' }, el('b', {}, name), el('small', {}, sub)), best ? el('span', { class: 'ui-val' }, `${best}/10`) : null, el('span', { class: 'ui-chev' }, sxIc('chevron-right')));
const sxLessonGen = (L) => {
  if (!L.gen) return sxBank(L.q);
  if (!L.q) return L.gen;
  const b = sxBank(L.q); return () => (Math.random() < 0.5 ? b() : L.gen());
};
function sxTable(rows, title) {
  let hide = false; const wrap = el('div', { class: 'sx-tw' });
  const draw = () => f3Put(wrap, el('div', { class: 'sx-th' }, title ? el('b', {}, title) : el('span', {}), el('button', { class: 'sx-toggle', 'aria-pressed': hide ? 'true' : 'false', onclick: () => { hide = !hide; draw(); } }, sxIc(hide ? 'eye' : 'eye-off'), hide ? 'Alles zeigen' : 'Abdecken')),
    el('div', { class: 'sx-scroll' }, el('table', { class: `sx-table ${hide ? 'hide' : ''}` }, el('thead', {}, el('tr', {}, rows[0].map((c) => el('th', { scope: 'col' }, c)))),
      el('tbody', {}, rows.slice(1).map((r) => el('tr', {}, r.map((c, i) => (i ? el('td', {}, hide && c ? el('button', { class: 'sx-cover', 'aria-label': 'Aufdecken', onclick: (e) => e.currentTarget.replaceWith(el('span', {}, ...sxMark(c))) }, '?') : el('span', {}, ...sxMark(c))) : el('th', { scope: 'row' }, c)))))))));
  draw(); return wrap;
}
function sxGram(lang, title, lessons, o = {}) {
  const wrap = el('div', { class: SX_CARD }), LS = `schulplaner.sx.${o.key || lang}.lektion`, bk = (L) => `gr-${o.key || lang}-${L.id}`;
  const open = (id) => { if (id) localStorage.setItem(LS, id); else localStorage.removeItem(LS); draw(); wrap.scrollIntoView({ block: 'start', behavior: 'instant' }); };
  const draw = () => {
    const L = lessons.find((x) => x.id === localStorage.getItem(LS));
    if (!L) {
      const done = lessons.filter((x) => f3Best(bk(x)) >= 7).length, next = lessons.find((x) => f3Best(bk(x)) < 7);
      f3Put(wrap, el('h2', {}, title), el('p', { class: 'muted small' }, o.sub || 'Erst kurz verstehen, dann gleich üben. Ab 7 von 10 ist ein Thema geschafft.'),
        el('div', { class: 'sx-over' }, el('b', {}, `${done} von ${lessons.length} geschafft`), sxProg(done, lessons.length)),
        next ? el('button', { class: 'btn primary full', onclick: () => open(next.id) }, `Weiter mit: ${next.name}`) : el('p', { class: 'sx-done' }, 'Alles geschafft! Du kannst jedes Thema wiederholen.'),
        ...sxUniq(lessons.map((x) => x.g)).sort((a, b) => a - b).flatMap((g) => [el('h3', { class: 'ui-label' }, o.noGrade ? '' : `Klasse ${g}`), el('div', { class: 'ui-group sx-list' }, lessons.filter((x) => x.g === g).map((x) => {
          const b = f3Best(bk(x));
          return sxRow(x.icon, x.name, x.sub, b, () => open(x.id));
        }))]));
      return;
    }
    const i = lessons.indexOf(L), nx = lessons[i + 1], body = el('div', {});
    const learn = () => f3Put(body, el('div', { class: 'sx-text' }, (L.p || []).map((t) => el('p', {}, ...sxMark(t)))),
      ...(L.tt || (L.t ? [[null, L.t]] : [])).map(([t, rows]) => sxTable(rows, t)),
      L.ex ? el('div', { class: 'sx-exs' }, L.ex.map(([a, b]) => el('div', { class: 'sx-ex' }, sxSayBtn(a, lang), el('div', {}, el('b', {}, ...sxMark(a)), b ? el('span', { class: 'muted small' }, b) : null)))) : null,
      L.tip ? el('div', { class: 'sx-tip' }, el('b', {}, 'Merke: '), ...sxMark(L.tip)) : null,
      el('button', { class: 'btn primary full', onclick: train }, 'Jetzt üben'));
    const train = () => { f3Put(body, sxTrainer(bk(L), null, [[L.name, sxLessonGen(L)]], { lang, bare: true, name: L.name, back: () => open(null) }), el('div', { class: 'row gap wrap sx-mid' }, el('button', { class: 'btn small-btn', onclick: learn }, 'Erklärung ansehen'), nx ? el('button', { class: 'btn small-btn', onclick: () => open(nx.id) }, `Weiter: ${nx.name}`) : null)); };
    f3Put(wrap, el('button', { class: 'btn small-btn', onclick: () => open(null) }, sxIc('chevron-left'), 'Alle Themen'), el('h2', { class: 'sx-lt' }, L.name), body);
    learn();
  };
  draw(); return wrap;
}
// Übungsfragen der Lektionen auch als Quiz in der Quiz-Liste anbieten
function sxModes(subj, lessons) {
  const S = typeof FQ_SUBJECTS !== 'undefined' && FQ_SUBJECTS[subj]; if (!S) return;
  for (const L of lessons) {
    const bank = (L.q || []).filter((q) => q[2]); if (bank.length < 6) continue;
    sxMode(subj, L.g, `g-${L.id}`, SX_EMO[L.icon] || '📘', L.name, L.sub, bank);
  }
}
function sxMode(subj, g, id, icon, name, sub, bank, o = {}) {
  const S = FQ_SUBJECTS[subj]; if (!S || S.modes.some((m) => m.id === id)) return;
  const make = typeof bank === 'function' ? bank : Object.assign(() => { const [text, ans, wrong, info] = sxPick(bank); const opts = sxOpts(ans, wrong); return { text, mark: text.includes('*'), ans, opts, info: String(info || `Richtig ist: ${ans}`).replace(/\*/g, ''), long: opts.some((x) => x.length > 34), en: o.en }; }, { pool: bank.length });
  S.modes.push({ g, id, icon, name, sub, make, tip: o.tip });
  if (S.grades && !S.grades.includes(g)) { S.grades.push(g); S.grades.sort((a, b) => (a === 'basics' ? -1 : b === 'basics' ? 1 : a - b)); }
}

/* ---------- Tabellen-Puzzle: Endungen in die Tabelle setzen ---------- */
// gen() → { title, sub, cols:[…], rows:[[Zeilenname, Zelle, …]] }, Zelle: Text (vorgegeben) oder [Stamm, Endung]
function sxPuzzle(key, label, gens, sub) {
  const card = el('div', { class: SX_CARD }), st = { set: 0 };
  const start = () => {
    const P = gens[st.set][1](), cells = []; P.rows.forEach((r) => r.slice(1).forEach((c) => { if (Array.isArray(c)) cells.push({ stem: c[0], end: c[1], tile: null }); }));
    Object.assign(st, { P, cells, act: 0, done: null, tiles: f3Mix(cells.map((c) => c.end)).map((t, i) => ({ t, i, used: false })) }); draw();
  };
  const nextFree = () => { const k = st.cells.findIndex((c, i) => i > st.act && !c.tile); st.act = k >= 0 ? k : st.cells.findIndex((c) => !c.tile); };
  const draw = () => {
    let k = -1; const { P, cells, done } = st, left = cells.filter((c) => !c.tile).length;
    f3Put(card, el('h2', {}, label), gens.length > 1 ? f3Seg(gens.map((g, i) => [i, g[0]]), st.set, (n) => { st.set = n; start(); }) : null,
      el('p', { class: 'muted small' }, sub || 'Tippe unten auf eine Kachel, sie springt ins markierte Feld. Tippe auf ein Feld, um es zu wählen oder zu leeren.'),
      el('div', { class: 'sx-pt' }, el('b', {}, P.title), P.sub ? el('span', { class: 'muted small' }, P.sub) : null),
      el('div', { class: 'sx-scroll' }, el('table', { class: 'sx-table sx-puz' }, el('thead', {}, el('tr', {}, el('th', {}), P.cols.map((c) => el('th', { scope: 'col' }, c)))),
        el('tbody', {}, P.rows.map((r) => el('tr', {}, el('th', { scope: 'row' }, r[0]), r.slice(1).map((c) => {
          if (!Array.isArray(c)) return el('td', {}, el('span', { class: 'sx-given' }, c));
          const n = ++k, x = cells[n], ok = done && x.tile.t === x.end;
          return el('td', {}, el('button', { class: `sx-cell ${done ? (ok ? 'ok' : 'bad') : n === st.act ? 'act' : ''}`, disabled: !!done, 'aria-label': `${r[0]}: ${x.stem}${x.tile ? x.tile.t : ' Lücke'}`, onclick: () => { if (x.tile) { x.tile.used = false; x.tile = null; } st.act = n; draw(); } },
            x.stem, x.tile ? el('b', {}, x.tile.t || '–') : el('i', {}, '…')), done && !ok ? el('small', { class: 'sx-fix' }, `${x.stem}${x.end}`) : null);
        })))))),
      done ? el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${done.n}/${cells.length}`), done.rew, el('button', { class: 'btn primary', onclick: start }, 'Nächste Tabelle'))
        : el('div', {}, el('div', { class: 'sx-tiles' }, st.tiles.filter((t) => !t.used).map((t) => el('button', { class: 'sx-tile', onclick: () => {
          const c = cells[st.act]; if (!c) return; if (c.tile) c.tile.used = false; c.tile = t; t.used = true; sxSfx('tap'); nextFree(); draw();
        } }, t.t || '–'))),
        left ? el('p', { class: 'muted small center' }, `Noch ${left} ${left === 1 ? 'Feld' : 'Felder'}`) : el('button', { class: 'btn primary full', onclick: () => { const n = cells.filter((c) => c.tile.t === c.end).length, ten = Math.floor(10 * n / cells.length); sxGood(ten >= 7); st.done = { n, rew: sxReward(ten, `${key}-${st.set}`, label) }; draw(); } }, 'Prüfen')));
  };
  start(); return card;
}

/* ---------- Antippen und dann entscheiden (Fehlersuche, Signalwörter) ---------- */
// items: [Satz mit *Ziel*, Antwort, [falsche], Info]
function sxTap(key, label, items, T) {
  const card = el('div', { class: SX_CARD }), st = {};
  const total = Math.min(10, items.length);
  const start = () => { Object.assign(st, { list: f3Mix(items).slice(0, total), n: 0, right: 0, rew: null }); next(); };
  const next = () => { st.hit = null; st.pick = null; st.miss = false; const it = st.list[st.n]; if (it) st.opts = sxOpts(it[1], it[2]); draw(); };
  const draw = () => {
    const head = el('div', {}, el('h2', {}, label), el('p', { class: 'muted small' }, T.sub));
    if (st.n >= total) { const ten = Math.round(10 * st.right / total); if (!st.rew) st.rew = sxReward(ten, key, label); f3Put(card, head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${st.right}/${total}`), el('p', {}, ten >= 9 ? 'Adleraugen!' : ten >= 6 ? 'Gut aufgepasst!' : 'Schau dir die Regeln nochmal an.'), st.rew, el('button', { class: 'btn primary', onclick: start }, 'Neue Runde'))); return; }
    const it = st.list[st.n], toks = it[0].match(/\*[^*]+\*[^\s]*|\S+/g), over = st.pick != null;
    const nodes = toks.map((w, i) => { const tgt = w.startsWith('*'), txt = w.replace(/\*/g, '');
      return el('button', { class: `sx-word ${st.hit != null && tgt ? 'hit' : ''} ${st.wrongAt === i && st.hit == null ? 'bad' : ''}`, disabled: st.hit != null, onclick: () => { if (tgt) { st.hit = i; st.wrongAt = null; sxSfx('pop'); } else { st.miss = true; st.wrongAt = i; sxGood(false); } draw(); } }, txt); });
    f3Put(card, head, sxProg(st.n, total), el('p', { class: 'muted small' }, `Satz ${st.n + 1} von ${total} · ✓ ${st.right}`), el('div', { class: 'sx-sent' }, nodes),
      st.hit == null ? el('p', { class: 'sx-ask' }, st.miss ? T.again : T.ask1, st.miss ? el('button', { class: 'sx-toggle', onclick: () => { st.hit = toks.findIndex((w) => w.startsWith('*')); draw(); } }, 'Zeig es mir') : null)
        : el('div', {}, el('p', { class: 'sx-ask' }, T.ask2), el('div', { class: 'geo-opts sx-opts' }, st.opts.map((o) => el('button', { class: `geo-opt ${over ? (o === it[1] ? 'ok' : st.pick === o ? 'bad' : '') : ''}`, disabled: over, onclick: () => { st.pick = o; const ok = o === it[1]; if (ok && !st.miss) st.right++; sxGood(ok); draw(); } }, o)))),
      over ? el('div', { class: `sx-fb ${st.pick === it[1] ? 'ok' : 'bad'}`, role: 'status' }, el('p', {}, el('b', {}, st.pick === it[1] ? (st.miss ? 'Stimmt, aber erst im zweiten Anlauf. ' : 'Richtig! ') : 'Nicht ganz. '), ...sxMark(it[3] || '')), el('button', { class: 'btn primary', onclick: () => { st.n++; next(); } }, 'Weiter')) : null);
  };
  start(); return card;
}
const sxErrors = (key, items) => sxTap(key, 'Fehler finden', items, { sub: 'In jedem Satz steckt genau ein Fehler. Finde ihn und verbessere ihn.', ask1: 'Tippe auf das falsche Wort.', again: 'Das Wort stimmt. Such weiter. ', ask2: 'Wie muss es richtig heißen?' });

/* ---------- Diktat: hören oder kurz ansehen, dann schreiben ---------- */
function sxDiff(want, got) { // längste gemeinsame Wortfolge: welche Wörter stimmen?
  const a = want.split(/\s+/), b = got.trim().split(/\s+/).filter(Boolean), eq = (x, y) => x.normalize('NFC').replace(/[’‘`´]/g, "'").replace(/[.,!?¿¡;:„“”"«»]/g, '') === y.normalize('NFC').replace(/[’‘`´]/g, "'").replace(/[.,!?¿¡;:„“”"«»]/g, '');
  const m = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) m[i][j] = eq(a[i], b[j]) ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < a.length) { if (j < b.length && eq(a[i], b[j])) { out.push([a[i], true]); i++; j++; } else if (j < b.length && m[i][j + 1] > m[i + 1][j]) j++; else { out.push([a[i], false]); i++; } }
  return { words: out, extra: Math.max(0, b.length - m[0][0] - out.filter((x) => !x[1]).length) };
}
function sxDictation(key, lang, levels) {
  const label = 'Diktat', card = el('div', { class: SX_CARD }), LS = `schulplaner.sx.${lang}.diktat`;
  const st = { lvl: 0, mode: localStorage.getItem(LS) || 'ton' }, N = 5; let timer = null;
  const start = () => { Object.assign(st, { list: f3Mix(levels[st.lvl][1]).slice(0, N), n: 0, pts: 0, fb: null, rew: null, shown: false, val: '' }); draw(); };
  const flash = () => { clearTimeout(timer); st.shown = true; draw(); timer = setTimeout(() => { st.shown = false; if (card.isConnected) { draw(); card.querySelector('.sx-in')?.focus({ preventScroll: true }); } }, 1500 + st.list[st.n].length * 55); };
  const draw = () => {
    const voice = !!sxVoice(lang), ton = st.mode === 'ton' && voice;
    const head = el('div', {}, el('h2', {}, label), f3Seg(levels.map((l, i) => [i, l[0]]), st.lvl, (k) => { clearTimeout(timer); st.lvl = k; start(); }),
      f3Seg([['ton', 'Vorlesen'], ['blitz', 'Blitz-Satz']], ton ? 'ton' : 'blitz', (k) => { clearTimeout(timer); if (k === 'ton' && !voice) { if (typeof toast === 'function') toast(`Auf diesem Gerät ist keine ${SX_LANG[lang][1]} Stimme installiert. Nimm den Blitz-Satz.`); return; } st.mode = k; st.shown = false; localStorage.setItem(LS, k); draw(); }),
      el('p', { class: 'muted small' }, ton ? 'Hör gut zu und schreib den Satz auf. Groß- und Kleinschreibung zählt, Satzzeichen nicht.' : 'Der Satz erscheint nur kurz. Merk ihn dir und schreib ihn auf. Groß- und Kleinschreibung zählt, Satzzeichen nicht.'));
    if (st.n >= N) { if (!st.rew) st.rew = sxReward(st.pts, `${key}-${st.lvl}`, 'Diktat'); f3Put(card, head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${st.pts}/10`), el('p', {}, st.pts >= 9 ? 'Fehlerfrei-Profi!' : 'Jedes Diktat macht dich sicherer.'), st.rew, el('button', { class: 'btn primary', onclick: start }, 'Neues Diktat'))); return; }
    const s = st.list[st.n];
    const send = () => { if (st.fb) { st.fb = null; st.val = ''; st.n++; draw(); return; } const v = inp.inp.value; if (!v.trim()) return; const d = sxDiff(s, v), bad = d.words.filter((w) => !w[1]).length + d.extra; const p = !bad ? 2 : bad <= Math.ceil(d.words.length / 4) ? 1 : 0; st.pts += p; st.fb = { d, bad, p }; st.val = v; st.shown = false; clearTimeout(timer); sxGood(!bad); draw(); };
    const inp = sxInput(lang, send, 'Schreib den Satz …'); inp.inp.value = st.val; inp.inp.addEventListener('input', () => { st.val = inp.inp.value; }); if (st.fb) inp.inp.readOnly = true;
    f3Put(card, head, sxProg(st.n, N), el('p', { class: 'muted small' }, `Satz ${st.n + 1} von ${N} · ${st.pts} Punkte`),
      ton ? el('div', { class: 'row gap wrap sx-mid' }, el('button', { class: 'btn primary', onclick: () => sxSay(s, lang) }, sxIc('volume-2'), ' Anhören'), el('button', { class: 'btn', onclick: () => sxSay(s, lang, 0.6) }, sxIc('turtle'), ' Langsam'))
        : el('div', { class: 'sx-flash' }, st.shown ? el('b', {}, s) : st.fb ? null : el('button', { class: 'btn primary', onclick: flash }, 'Satz kurz zeigen')),
      inp.box, el('button', { class: 'btn primary full', onclick: send }, st.fb ? 'Weiter' : 'Prüfen'),
      st.fb ? el('div', { class: `sx-fb ${st.fb.bad ? 'bad' : 'ok'}`, role: 'status' }, el('p', {}, el('b', {}, st.fb.bad ? `${st.fb.bad} Fehler, +${st.fb.p}` : 'Perfekt! +2')), el('p', { class: 'sx-dw' }, st.fb.d.words.flatMap(([w, ok]) => [el('span', { class: ok ? 'ok' : 'bad' }, w), ' ']))) : null);
  };
  if ('speechSynthesis' in window && !sxVoice(lang)) speechSynthesis.addEventListener?.('voiceschanged', () => { if (card.isConnected && !st.n && !st.val && !st.shown) draw(); }, { once: true });
  start(); return card;
}

/* ---------- Lesetexte: Wörter antippen, Fragen beantworten ---------- */
// texts: { g, icon, title, t: 'Text mit {Wort|Hilfe}', q:[[Frage, Antwort, falsche, Info]] }
function sxRead(key, lang, texts, sub) {
  const card = el('div', { class: SX_CARD }); let cur = null;
  const list = () => f3Put(card, el('h2', {}, 'Lesen und verstehen'), el('p', { class: 'muted small' }, sub), el('div', { class: 'ui-group sx-list' }, texts.map((T, i) => { const b = f3Best(`${key}-${i}`);
    return sxRow(T.icon, T.title, `Klasse ${T.g} · ${T.q.length} Fragen`, b, () => { cur = i; show(); }); })));
  const show = () => {
    const T = texts[cur], st = T.q.map((q) => ({ q, opts: sxOpts(q[1], q[2]), pick: null })), help = el('p', { class: 'sx-gloss', role: 'status' }, lang === 'de' ? 'Unterstrichene Wörter kannst du antippen.' : 'Unterstrichene Wörter antippen: Dann siehst du die Übersetzung.'), qs = el('div', {}); let rew = null;
    const paras = T.t.split('\n').map((p) => el('p', {}, p.split(/(\{[^}]+\})/).map((x) => { if (!x.startsWith('{')) return x; const [w, h] = x.slice(1, -1).split('|'); return el('button', { class: 'sx-gw', onclick: () => help.replaceChildren(el('b', {}, w), ` = ${h}`) }, w); })));
    const plain = T.t.replace(/\{([^|]+)\|[^}]+\}/g, '$1');
    const drawQ = () => {
      const open = st.filter((x) => x.pick == null).length;
      if (!open && !rew) rew = sxReward(Math.round(10 * st.filter((x) => x.pick === x.q[1]).length / st.length), `${key}-${cur}`, `Lesen: ${T.title}`);
      f3Put(qs, ...st.map((x, i) => el('div', { class: 'sx-rq' }, el('b', {}, `${i + 1}. ${x.q[0]}`), el('div', { class: 'geo-opts one-col sx-opts' }, x.opts.map((o) => el('button', { class: `geo-opt ${x.pick != null ? (o === x.q[1] ? 'ok' : o === x.pick ? 'bad' : '') : ''}`, disabled: x.pick != null, onclick: () => { x.pick = o; sxGood(o === x.q[1]); drawQ(); } }, o))), x.pick != null && x.q[3] ? el('p', { class: 'muted small' }, x.q[3]) : null)),
        open ? null : el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${st.filter((x) => x.pick === x.q[1]).length}/${st.length}`), rew, el('button', { class: 'btn primary', onclick: list }, 'Anderen Text lesen')));
    };
    f3Put(card, el('button', { class: 'btn small-btn', onclick: list }, sxIc('chevron-left'), 'Alle Texte'), el('h2', { class: 'sx-lt' }, `${T.title} `, sxSayBtn(plain, lang)), el('div', { class: 'sx-paper' }, paras), help, qs); drawQ();
  };
  list(); return card;
}

/* ---------- Paare verbinden ---------- */
function sxPairs(key, label, sets, sub) {
  const card = el('div', { class: SX_CARD }), st = { set: 0 };
  const start = () => { const P = f3Mix(sets[st.set][1]).slice(0, 10); Object.assign(st, { P, part: 0, right: 0, rew: null }); deal(); };
  const deal = () => { st.cur = st.P.slice(st.part * 5, st.part * 5 + 5); st.r = f3Mix(st.cur.map((p) => p[1])); st.sel = null; st.got = []; st.bad = null; st.missed = new Set(); draw(); };
  const draw = () => {
    const head = el('div', {}, el('h2', {}, label), sets.length > 1 ? f3Seg(sets.map((s, i) => [i, s[0]]), st.set, (k) => { st.set = k; start(); }) : null, el('p', { class: 'muted small' }, sub || 'Tippe links und dann rechts auf das passende Gegenstück.'));
    const all = st.got.length === st.cur.length, last = (st.part + 1) * 5 >= st.P.length;
    f3Put(card, head, el('p', { class: 'muted small' }, `Runde ${st.part + 1} von ${Math.ceil(st.P.length / 5)} · ✓ ${st.right}`), el('div', { class: 'sx-pairs' },
      el('div', {}, st.cur.map((p) => el('button', { class: `sx-pb ${st.got.includes(p[0]) ? 'ok' : st.sel === p[0] ? 'sel' : ''}`, disabled: st.got.includes(p[0]), onclick: () => { st.sel = p[0]; st.bad = null; draw(); } }, p[0]))),
      el('div', {}, st.r.map((r) => { const own = st.cur.find((p) => p[1] === r), ok = st.got.includes(own[0]); return el('button', { class: `sx-pb ${ok ? 'ok' : st.bad === r ? 'bad' : ''}`, disabled: ok || !st.sel, onclick: () => {
        if (own[0] === st.sel) { st.got.push(st.sel); if (!st.missed.has(st.sel)) st.right++; st.last = own; st.sel = null; st.bad = null; sxGood(true); } else { st.missed.add(st.sel); st.bad = r; sxGood(false); }
        if (st.got.length === st.cur.length && last && !st.rew) st.rew = sxReward(Math.round(10 * st.right / st.P.length), `${key}-${st.set}`, label); draw(); } }, r); }))),
      st.last && st.last[2] && st.got.length ? el('p', { class: 'sx-gloss' }, el('b', {}, st.last[0]), `: ${st.last[2]}`) : null,
      all ? el('div', { class: 'ear-res' }, last ? el('div', { class: 'geo-res-score' }, `${st.right}/${st.P.length}`) : null, st.rew, el('button', { class: 'btn primary', onclick: () => { st.last = null; if (last) start(); else { st.part++; deal(); } } }, last ? 'Neue Runde' : 'Weiter')) : null);
  };
  start(); return card;
}

/* ---------- Klassentest: ein Blatt wie in der Schule, mit Note ---------- */
const SX_NOTE = [[92, 1, 'sehr gut'], [81, 2, 'gut'], [67, 3, 'befriedigend'], [50, 4, 'ausreichend'], [23, 5, 'mangelhaft'], [0, 6, 'ungenügend']];
function sxTest(subj, name, lang) {
  const S = FQ_SUBJECTS[subj], card = el('div', { class: SX_CARD }), LS = `schulplaner.sx.${subj}.klasse`;
  const grades = (S.grades || []).filter((g) => g !== 'basics');
  const mine = Number(localStorage.getItem(LS)) || Number(typeof state !== 'undefined' && state?.profile?.grade) || grades[0];
  const st = { g: grades.includes(mine) ? mine : grades.reduce((a, b) => (Math.abs(b - mine) < Math.abs(a - mine) ? b : a), grades[0]) }, N = 12;
  const build = () => {
    let ms = S.modes.filter((m) => m.g === st.g); if (ms.length < 4) ms = ms.concat(S.modes.filter((m) => m.g === grades[grades.indexOf(st.g) - 1]));
    const out = [], seen = new Set(); let order = [], k = 0;
    while (out.length < N && k++ < 400) {
      if (!order.length) order = f3Mix(ms); const m = order.pop(); let q; try { q = m.make(); } catch (e) { continue; }
      const ty = q.type || (q.opts ? 'wahl' : ''); if (!['wahl', 'tippen', 'wahr'].includes(ty) || q.pic) continue;
      const id = `${q.text}|${ty === 'wahl' ? q.ans : ''}`; if (seen.has(id)) continue; seen.add(id);
      if (ty === 'wahr') { q = { ...q, ans: q.ans ? 'Richtig' : 'Falsch', opts: ['Richtig', 'Falsch'] }; }
      out.push({ q, m, typed: ty === 'tippen', val: null });
    }
    return out;
  };
  const start = () => { st.list = build(); st.res = null; st.t0 = Date.now(); draw(); };
  const good = (x) => (x.typed ? sxCheck(x.val || '', x.q.ans, x.q.accept, lang) === 'ok' : x.val === x.q.ans);
  const hand = () => {
    const open = st.list.filter((x) => !x.val).length;
    if (open && !st.warn) { st.warn = true; foot(); return; }
    const n = st.list.filter(good).length, pct = Math.round(100 * n / st.list.length), note = SX_NOTE.find((x) => pct >= x[0]), weak = new Map();
    st.list.forEach((x) => { if (!good(x)) weak.set(x.m.id, x.m); });
    st.res = { n, pct, note, min: Math.max(1, Math.round((Date.now() - st.t0) / 60000)), weak: [...weak.values()], rew: sxReward(Math.round(pct / 10), `test-${subj}-${st.g}`, `Klassentest ${name}`) };
    draw(); card.scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  const footBox = el('div', { class: 'sx-foot' });
  const foot = () => { const open = st.list.filter((x) => !x.val).length; f3Put(footBox, el('span', { class: 'small' }, st.warn && open ? `Noch ${open} offen. Trotzdem abgeben?` : `${st.list.length - open} von ${st.list.length} beantwortet`), el('button', { class: 'btn primary', onclick: hand }, st.warn && open ? 'Ja, abgeben' : 'Abgeben')); };
  const row = (x, i) => {
    const q = x.q, R = st.res, ok = R && good(x), box = el('div', { class: `sx-tq ${R ? (ok ? 'ok' : 'bad') : ''}` });
    const text = el('p', { class: 'sx-tt' }, el('b', {}, `${i + 1}. `), q.pre ? `${q.pre} ` : '', ...sxMark(q.text));
    let ans;
    if (x.typed) { const f = sxInput(lang, () => {}); f.inp.value = x.val || ''; f.inp.readOnly = !!R; f.inp.addEventListener('input', () => { x.val = f.inp.value.trim() ? f.inp.value : null; st.warn = false; foot(); }); ans = f.box; }
    else { ans = el('div', { class: 'sx-to', role: 'radiogroup', 'aria-label': `Aufgabe ${i + 1}` }); const paint = () => f3Put(ans, ...q.opts.map((o) => el('button', { role: 'radio', 'aria-checked': x.val === o ? 'true' : 'false', class: `${x.val === o ? 'on' : ''} ${R && o === q.ans ? 'sol' : ''}`, disabled: !!R, onclick: () => { x.val = o; st.warn = false; paint(); foot(); } }, o))); paint(); }
    f3Put(box, text, ans, R ? el('p', { class: 'sx-pen' }, ok ? '✓' : `f  ${q.ans}`, !ok && q.info ? el('small', {}, ` ${String(q.info).replace(/\*/g, '')}`) : null) : null);
    return box;
  };
  const draw = () => {
    const R = st.res; st.warn = false;
    f3Put(card, el('h2', {}, `Klassenquiz ${name}`), el('p', { class: 'muted small' }, `Wie eine echte Klassenarbeit: ${st.list.length} Aufgaben quer durch deine Klassenstufe, die Lösung kommt erst nach dem Abgeben. Am Ende bekommst du eine Note.`),
      el('div', { class: 'fq-grades', role: 'group', 'aria-label': 'Klassenstufe' }, grades.map((g) => el('button', { class: g === st.g ? 'active' : '', onclick: () => { st.g = g; localStorage.setItem(LS, String(g)); start(); } }, `Klasse ${g}`))),
      el('div', { class: 'sx-sheet' }, el('div', { class: 'sx-shead' }, el('b', {}, `${name}-Arbeit`), el('span', {}, `Klasse ${st.g}`), el('span', {}, new Date().toLocaleDateString('de-DE'))),
        R ? el('div', { class: 'sx-note' }, el('span', { class: 'sx-circle' }, String(R.note[1])), el('div', {}, el('b', {}, `${R.note[2]}`), el('p', { class: 'small' }, `${R.n} von ${st.list.length} richtig (${R.pct} %) in ${R.min} Min.`), R.rew)) : null,
        ...st.list.map(row)),
      R ? el('div', {}, R.weak.length ? el('div', { class: 'sx-review' }, el('b', {}, 'Das solltest du noch üben'), el('div', { class: 'row gap wrap' }, R.weak.map((m) => el('button', { class: 'btn small-btn', onclick: () => { fqs.mode[subj] = m.id; fqs.run = null; fqSave(); renderFach(subj); } }, `${m.icon} ${m.name}`)))) : null, el('button', { class: 'btn primary full', onclick: start }, 'Neue Arbeit schreiben')) : footBox);
    if (!R) foot();
  };
  start(); return card;
}

/* ---------- Unterbereiche innerhalb eines Bereichs ---------- */
function sxSub(id, subs) {
  const LS = `schulplaner.sx.sub.${id}`, wrap = el('div', { class: 'sx-sub f3-card en-card d3-card' });
  const draw = () => { let cur = localStorage.getItem(LS); if (!subs.some((s) => s[0] === cur)) cur = subs[0][0]; f3Put(wrap, el('div', { class: 'd3-sub' }, f3Seg(subs.map((s) => [s[0], s[1]]), cur, (k) => { localStorage.setItem(LS, k); window.speechSynthesis?.cancel?.(); draw(); })), subs.find((s) => s[0] === cur)[2]()); };
  draw(); return wrap;
}
// Bereiche für Fächer mit f3Tabs neu zusammenstellen: [[id, Name, Funktion], …], vorhandene werden übernommen
function sxTabs(subj, tabs) {
  const R = typeof F3_REG !== 'undefined' && F3_REG[subj]; if (!R) return;
  const old = R.TABS.slice(); R.TABS.length = 0;
  for (const [k, n, f] of tabs) { R.TABS.push([k, n]); if (f) R.make[k] = f; }
  for (const t of old) if (!tabs.some((x) => x[0] === t[0])) R.TABS.push(t);
}

/* ---------- Deutsche Verbformen (für Latein-Übersetzungen und den Deutsch-Trainer) ---------- */
// Infinitiv: [du, er, ihr (Präsens), Präteritum, Partizip II, sein?]
const DE_VF = {
  loben: ['lobst', 'lobt', 'lobt', 'lobte', 'gelobt'], rufen: ['rufst', 'ruft', 'ruft', 'rief', 'gerufen'], lieben: ['liebst', 'liebt', 'liebt', 'liebte', 'geliebt'], tragen: ['trägst', 'trägt', 'tragt', 'trug', 'getragen'],
  warnen: ['warnst', 'warnt', 'warnt', 'warnte', 'gewarnt'], sehen: ['siehst', 'sieht', 'seht', 'sah', 'gesehen'], hören: ['hörst', 'hört', 'hört', 'hörte', 'gehört'], schicken: ['schickst', 'schickt', 'schickt', 'schickte', 'geschickt'],
  führen: ['führst', 'führt', 'führt', 'führte', 'geführt'], fragen: ['fragst', 'fragt', 'fragt', 'fragte', 'gefragt'], lehren: ['lehrst', 'lehrt', 'lehrt', 'lehrte', 'gelehrt'], finden: ['findest', 'findet', 'findet', 'fand', 'gefunden'],
  gehen: ['gehst', 'geht', 'geht', 'ging', 'gegangen', 1], kommen: ['kommst', 'kommt', 'kommt', 'kam', 'gekommen', 1], fahren: ['fährst', 'fährt', 'fahrt', 'fuhr', 'gefahren', 1], laufen: ['läufst', 'läuft', 'lauft', 'lief', 'gelaufen', 1],
  schwimmen: ['schwimmst', 'schwimmt', 'schwimmt', 'schwamm', 'geschwommen', 1], fliegen: ['fliegst', 'fliegt', 'fliegt', 'flog', 'geflogen', 1], bleiben: ['bleibst', 'bleibt', 'bleibt', 'blieb', 'geblieben', 1], fallen: ['fällst', 'fällt', 'fallt', 'fiel', 'gefallen', 1],
  nehmen: ['nimmst', 'nimmt', 'nehmt', 'nahm', 'genommen'], geben: ['gibst', 'gibt', 'gebt', 'gab', 'gegeben'], helfen: ['hilfst', 'hilft', 'helft', 'half', 'geholfen'], sprechen: ['sprichst', 'spricht', 'sprecht', 'sprach', 'gesprochen'],
  schreiben: ['schreibst', 'schreibt', 'schreibt', 'schrieb', 'geschrieben'], trinken: ['trinkst', 'trinkt', 'trinkt', 'trank', 'getrunken'], singen: ['singst', 'singt', 'singt', 'sang', 'gesungen'], werfen: ['wirfst', 'wirft', 'werft', 'warf', 'geworfen'],
  denken: ['denkst', 'denkt', 'denkt', 'dachte', 'gedacht'], bringen: ['bringst', 'bringt', 'bringt', 'brachte', 'gebracht'], spielen: ['spielst', 'spielt', 'spielt', 'spielte', 'gespielt'], schlafen: ['schläfst', 'schläft', 'schlaft', 'schlief', 'geschlafen'],
  lügen: ['lügst', 'lügt', 'lügt', 'log', 'gelogen'], ziehen: ['ziehst', 'zieht', 'zieht', 'zog', 'gezogen'], verlieren: ['verlierst', 'verliert', 'verliert', 'verlor', 'verloren'], beginnen: ['beginnst', 'beginnt', 'beginnt', 'begann', 'begonnen'],
};
const DE_PRON = ['ich', 'du', 'er', 'wir', 'ihr', 'sie'];
const DE_AUX = { haben: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], sein: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'], hatte: ['hatte', 'hattest', 'hatte', 'hatten', 'hattet', 'hatten'], war: ['war', 'warst', 'war', 'waren', 'wart', 'waren'], werden: ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'] };
function deForm(inf, tense, p) {
  const [du, er, ihr, pret, pp, sein] = DE_VF[inf];
  if (tense === 'Präsens') return [inf.slice(0, -1), du, er, inf, ihr, inf][p];
  if (tense === 'Präteritum') { if (p === 0 || p === 2) return pret; if (pret.endsWith('te')) return pret + ['', 'st', '', 'n', 't', 'n'][p]; const e = /[dt]$/.test(pret) ? 'e' : ''; return pret + ['', `${e}st`, '', 'en', `${e}t`, 'en'][p]; }
  if (tense === 'Perfekt') return `${DE_AUX[sein ? 'sein' : 'haben'][p]} ${pp}`;
  if (tense === 'Plusquamperfekt') return `${DE_AUX[sein ? 'war' : 'hatte'][p]} ${pp}`;
  if (tense === 'Futur I') return `${DE_AUX.werden[p]} ${inf}`;
  return `${DE_AUX.werden[p]} ${pp}`; // Passiv Präsens
}
// Vorhandene Fragenliste erweitern: gilt dann im Quiz und in der Lektion
function sxMore(subj, modeId, bank, extra) {
  bank.push(...extra);
  const m = FQ_SUBJECTS[subj]?.modes.find((x) => x.id === modeId); if (m) m.make.pool = bank.length;
  return bank;
}
// Gemischte Runde mit verschiedenen Fragetypen (paare, ordnen, sortieren …, siehe quizarten.js)
function sxMix(subj, g, id, icon, name, sub, list) {
  const S = FQ_SUBJECTS[subj]; if (!S || typeof fqBody !== 'function' || S.modes.some((m) => m.id === id)) return;
  S.modes.push({ g, id, icon, name, sub, make: Object.assign(() => ({ ...sxPick(list) }), { pool: list.length }) });
}
