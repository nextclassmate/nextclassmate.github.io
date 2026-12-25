/* NextClassmate – Klassenchat: ein Verlauf für Nachrichten, Hausaufgaben, Tests, Mitschriften und Ausfälle.
   Wird vor app.js geladen; die Funktionen laufen erst, wenn app.js fertig ist.
   Geschrieben wird nur mit festen Sätzen (kein Freitext). Der Server prüft das in supabase/sicherheit.sql,
   deshalb müssen die Texte in CHAT_MSGS und CHAT_REACTS Zeichen für Zeichen so bleiben wie dort. */
'use strict';

const QUICK_MARK = '⚡ ';
const isQuick = (p) => typeof p.text === 'string' && p.text.startsWith(QUICK_MARK);
// s = derselbe Satz mit Fach (das Fach steht im Feld „subject“), a = wonach die App selbst eine Antwort sucht
const CHAT_MSGS = [
  { g: 'Fragen', t: 'Was haben wir auf? 📚', s: (f) => `Was haben wir in ${f} auf?`, a: 'hw' },
  { g: 'Fragen', t: 'Kann jemand die Hausaufgabe schicken? 🙏', s: (f) => `Kann jemand die Hausaufgabe in ${f} schicken?`, a: 'hw' },
  { g: 'Fragen', t: 'Wann ist der nächste Test? 📝', s: (f) => `Wann ist der nächste Test in ${f}?`, a: 'test' },
  { g: 'Fragen', t: 'Was brauchen wir morgen? 🎒', s: (f) => `Was brauchen wir morgen in ${f}?`, a: 'plan' },
  { g: 'Fragen', t: 'Fällt morgen was aus? 🤔', a: 'aus', r: ['✅ Ja', '❌ Nein', '🤷 Weiß nicht'] },
  { g: 'Sagen', t: 'Bin heute krank 🤒', a: 'krank' },
  { g: 'Sagen', t: 'Hab’s verstanden! 💡' },
  { g: 'Sagen', t: 'Danke! 🙏' },
  { g: 'Sagen', t: 'Viel Glück beim Test! 🍀', s: (f) => `Viel Glück beim Test in ${f}!` },
  { g: 'Sagen', t: 'Bis morgen! 👋' },
];
const CHAT_REACTS = [['✅ Ja', 'check'], ['❌ Nein', 'x'], ['🤷 Weiß nicht', 'circle-help'], ['🙋 Ich auch', 'hand'], ['👍 Danke', 'heart']];
const CHAT_FAECHER = ['Mathe', 'Deutsch', 'Englisch', 'Französisch', 'Spanisch', 'Latein', 'Biologie', 'Chemie', 'Physik', 'Informatik', 'Geschichte', 'Erdkunde', 'Politik', 'Wirtschaft', 'Religion', 'Ethik', 'Philosophie', 'Kunst', 'Musik', 'Sport'];
const CHAT_WAIT = 15000, CHAT_PAGE = 60;
const chat = { open: null, panel: '', pick: null, subject: '', sentAt: 0, pending: [], limit: CHAT_PAGE, more: new Set(), glance: false, reveal: new Set(), act: 0, div: 0, inside: false, busy: false, fresh: false };

/* ---------- Nur auf diesem Gerät: gelesen bis, ausgeblendete Mitglieder ---------- */
const CHAT_SEEN = 'schulplaner.chatSeen', CHAT_HIDE = 'schulplaner.chatHide';
function chatRead(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; } }
function chatWrite(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* egal */ } }
const chatHidden = (name) => chatRead(CHAT_HIDE, []).includes(name);
function chatHide(name, on) {
  const list = chatRead(CHAT_HIDE, []).filter((n) => n !== name);
  chatWrite(CHAT_HIDE, on ? [...list, name] : list);
  toast(on ? `Du siehst nichts mehr von ${name}` : `${name} ist wieder sichtbar`);
}
function chatSeen() {
  const id = state.klasse.cls?.id, s = chatRead(CHAT_SEEN, {});
  return id && s.id === id ? s.at : null;
}
function chatMarkSeen() {
  const id = state.klasse.cls?.id, at = Math.max(0, ...chatItems().map((x) => x.at));
  if (id && at !== chatSeen()) chatWrite(CHAT_SEEN, { id, at });
}
function chatUnread() {
  const k = state.klasse;
  if (!MIT_KLASSE || !k.cls || isUnder16()) return 0;
  const seen = chatSeen();
  if (seen == null) { chatMarkSeen(); return 0; }
  return chatItems().filter((x) => x.at > seen && x.by !== k.username).length;
}
function chatBadge() {
  const n = chatUnread();
  const btn = document.querySelector('.nc-nav button[data-view="klasse"]'), menu = document.querySelector('.nc-tabs button[data-view="settings"]');
  if (btn) {
    let b = btn.querySelector('.im-badge');
    if (!b) btn.append(b = el('b', { class: 'im-badge' }));
    b.textContent = n > 9 ? '9+' : n; b.hidden = !n;
    btn.setAttribute('aria-label', n ? `Klasse, ${n} neu` : 'Klasse');
  }
  if (menu) menu.classList.toggle('im-dot', n > 0);
}

/* ---------- Verlauf zusammenstellen ---------- */
const chatTime = (p) => new Date(p.created || 0).getTime() || 0;
function chatItems(withHidden) {
  const k = state.klasse;
  const posts = k.posts.filter((p) => !(isQuick(p) && p.replyTo) && (withHidden || !chatHidden(p.author))).map((p) => ({ at: chatTime(p), by: p.author, p }));
  const changes = Object.entries(k.cls?.changes || {}).filter(([, c]) => c.at && !chatHidden(c.by)).map(([key, ch]) => ({ at: c0(ch.at), by: ch.by, key, ch }));
  return [...posts, ...changes].sort((a, b) => a.at - b.at);
}
const c0 = (n) => Number(n) || 0;
function chatSubjects() {
  const tt = state.klasse.cls?.timetable?.timetable;
  const own = tt ? [...new Set(Object.values(tt).map((c) => c && c.subject).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de')) : [];
  return own.length ? own : CHAT_FAECHER;
}
// Nur Fächer aus dem Klassenplan oder der festen Liste anzeigen, damit über dieses Feld kein Freitext in den Chat kommt
const chatKnownSubject = (s) => !!s && (chatSubjects().includes(s) || CHAT_FAECHER.includes(s));
const chatMsgOf = (p) => CHAT_MSGS.find((m) => QUICK_MARK + m.t === p.text);
function chatText(p) {
  const m = chatMsgOf(p);
  return m && m.s && chatKnownSubject(p.subject) ? m.s(p.subject) : plain(p.text.slice(QUICK_MARK.length));
}
function chatLesson(date, start) {
  const snap = state.klasse.cls.timetable;
  return snap && snap.timetable && snap.periods ? withPlan(snap, () => { const d = parseIso(date); return lessonAt(weekdayIndex(d), start, weekOf(d)); }) : null;
}
function chatChangeText(key, ch) {
  const [date, start] = key.split('|'), l = chatLesson(date, +start), subject = l?.cell?.subject || `${+start + 1}. Stunde`;
  const extra = [ch.type === 'vertretung' && ch.subject && ch.subject !== subject && ch.subject, ch.teacher && `bei ${ch.teacher}`, ch.room && `Raum ${ch.room}`, ch.note].filter(Boolean).join(', ');
  return { date, subject, std: l ? `${lessonLabel(l)} Std.` : `${+start + 1}. Std.`, head: ch.type === 'ausfall' ? `${subject} fällt aus` : `Vertretung in ${subject}`, extra };
}
const chatDay = (d) => (d === todayIso() ? 'heute' : d === iso(addDays(new Date(), 1)) ? 'morgen' : d > todayIso() && d < iso(addDays(new Date(), 7)) ? parseIso(d).toLocaleDateString('de-DE', { weekday: 'long' }) : formatDate(d, false));
const chatDue = (p) => (p.date ? `${p.type === 'hw' ? 'bis ' : ''}${chatDay(p.date)}` : '');
const chatVisible = (type) => state.klasse.posts.filter((p) => p.type === type && !isQuick(p) && !chatHidden(p.author));

/* ---------- Bausteine ---------- */
const CHAT_COLORS = ['blue', 'green', 'purple', 'orange', 'teal', 'pink', 'brown', 'red'];
function chatAvatar(name, cls = '') {
  const n = [...(name || '?')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return el('span', { class: `im-av ${cls}`, style: `--c:var(--${CHAT_COLORS[n % CHAT_COLORS.length]})`, 'aria-hidden': 'true' }, (name || '?').slice(0, 1).toUpperCase());
}
const chatIcon = (type) => ({ hw: 'notebook-pen', test: 'clipboard-check', protokoll: 'file-text', frage: 'circle-help' }[type]);
function chatToggle(id) { chat.open = chat.open === id ? null : id; renderKlasse(); }

async function chatReact(msg, label, mineR) {
  if (chat.busy) return;
  chat.busy = true;
  try {
    const same = mineR && mineR.text === QUICK_MARK + label;
    if (mineR) await ClassStore.remove(mineR);
    if (!same) { await ClassStore.post({ type: 'frage', subject: '', date: todayIso(), text: QUICK_MARK + label, replyTo: msg.id }); buzz(8); }
  } catch (x) { toast(classErrorText(x)); } finally { chat.busy = false; chat.open = null; renderKlasse(); }
}
function chatReactions(p, mine) {
  const k = state.klasse, open = chat.open === p.id;
  const all = k.posts.filter((r) => r.replyTo === p.id && isQuick(r) && !chatHidden(r.author));
  const mineR = all.find((r) => r.author === k.username), m = isQuick(p) && chatMsgOf(p);
  // Ohne Antippen sichtbar: was schon geantwortet wurde, dazu bei frischen Ja/Nein-Fragen gleich die Antworten
  const offer = !mine && !mineR && m && m.r && Date.now() - chatTime(p) < 864e5 ? m.r : [];
  const list = CHAT_REACTS.map(([label, icon]) => ({ label, icon, who: all.filter((r) => r.text === QUICK_MARK + label).map((r) => r.author) }))
    .filter((g) => (open && !mine && (!m || !m.r || m.r.includes(g.label))) || g.who.length || offer.includes(g.label));
  if (!list.length) return null;
  const name = (l) => l.slice(l.indexOf(' ') + 1);
  return el('div', { class: 'im-reacts' }, list.map((g) => {
    const on = g.who.includes(k.username);
    return el('button', { class: `im-react ${on ? 'on' : ''}`, 'aria-pressed': String(on), disabled: mine, title: g.who.join(', '),
      'aria-label': name(g.label) + (g.who.length ? `, ${g.who.length} mal: ${g.who.join(', ')}` : ''), onclick: () => chatReact(p, g.label, mineR) },
    uiIcon(g.icon), el('span', {}, name(g.label)), g.who.length > 0 && el('b', {}, String(g.who.length)));
  }), open && all.length > 0 && el('p', { class: 'im-who' }, list.filter((g) => g.who.length).map((g) => `${name(g.label)}: ${g.who.map((n) => (n === k.username ? 'du' : n)).join(', ')}`).join(' · ')));
}
function chatActions(p, mine) {
  if (chat.open !== p.id) return null;
  const k = state.klasse;
  return el('div', { class: 'im-acts' },
    (mine || k.cls.owner === k.username) && el('button', { onclick: () => {
      if (!confirm('Das für alle in der Klasse löschen?')) return;
      chat.open = null;
      ClassStore.remove(p).then(() => toast('Gelöscht')).catch((x) => toast(classErrorText(x))).finally(renderKlasse);
    } }, uiIcon('trash-2'), 'Löschen'),
    !mine && el('button', { onclick: () => openReport(p) }, uiIcon('flag'), 'Melden'),
    !mine && !chatHidden(p.author) && el('button', { onclick: () => {
      if (!confirm(`${p.author} ausblenden? Nur du siehst diese Person nicht mehr. Bei Mobbing bitte zusätzlich melden. Unter „Klasse“ kannst du das zurücknehmen.`)) return;
      chat.open = null; chatHide(p.author, true); renderKlasse();
    } }, uiIcon('eye-off'), 'Person ausblenden'));
}
function chatTake(p) {
  const taken = p.type === 'hw' ? state.homework.some((h) => h.fromPost === p.id) : state.events.some((e) => e.fromPost === p.id);
  return el('button', { class: `im-btn ${taken ? 'done' : ''}`, disabled: taken, onclick: () => takeOver(p) }, uiIcon(taken ? 'check' : 'plus'), taken ? 'Übernommen' : 'Übernehmen');
}
// Steht die Antwort schon in der Klasse? Dann direkt unter der Frage zeigen, sonst Knopf zum Eintragen
function chatAnswer(p, mine) {
  const m = chatMsgOf(p);
  if (!m || !m.a || Date.now() - chatTime(p) > 3 * 864e5) return null;
  const asked = new Date(chatTime(p)), day = iso(asked), next = iso(nextSchoolDay(asked)), k = state.klasse;
  const subj = chatKnownSubject(p.subject) ? p.subject : '';
  const box = (rows, title = 'Steht schon in der Klasse') => el('div', { class: 'im-answer' }, el('p', { class: 'im-answer-h' }, uiIcon('sparkles'), title), rows);
  const enter = (type, label) => !mine && el('button', { class: 'im-btn', onclick: () => openCompose(type, { ...p, subject: subj, date: '' }) }, uiIcon('plus'), label);
  if (m.a === 'hw' || m.a === 'test') {
    const found = chatVisible(m.a).filter((x) => x.replyTo !== p.id && (!subj || x.subject === subj) && x.date && x.date > day)
      .sort((a, b) => a.date.localeCompare(b.date)).slice(0, m.a === 'hw' ? 3 : 1);
    if (found.length) return box(found.map((x) => el('div', { class: 'im-answer-r' }, el('span', {}, el('b', {}, x.subject || POST_TYPES[x.type].name), ` ${chatDue(x)}`, el('small', { class: 'post-text' }, x.text)), chatTake(x))));
    if (k.posts.some((x) => x.replyTo === p.id && !isQuick(x))) return null;
    return enter(m.a, m.a === 'hw' ? 'Hausaufgabe eintragen' : 'Test eintragen');
  }
  if (m.a === 'aus') {
    const list = Object.entries(k.cls.changes || {}).filter(([key]) => key.startsWith(`${next}|`)).map(([key, ch]) => chatChangeText(key, ch));
    return list.length ? box(list.map((c) => el('div', { class: 'im-answer-r' }, el('span', {}, el('b', {}, c.head), ` ${c.std}`, c.extra && el('small', {}, c.extra))))) : null;
  }
  if (m.a === 'plan' && !subj) {
    const snap = k.cls.timetable;
    if (!snap || !snap.timetable || !snap.periods) return null;
    const nd = parseIso(next);
    const list = [...new Set(withPlan(snap, () => lessonsOfDay(weekdayIndex(nd), weekOf(nd))).filter((l) => k.cls.changes?.[`${next}|${l.start}`]?.type !== 'ausfall').map((l) => l.cell.subject))];
    return list.length ? box(el('div', { class: 'im-answer-r' }, el('span', {}, list.join(', '))), `Fächer am ${nd.toLocaleDateString('de-DE', { weekday: 'long' })}`) : null;
  }
  if (m.a === 'krank') return enter('protokoll', 'Protokoll schicken');
  return null;
}
function chatQuote(p) {
  const o = p.replyTo && state.klasse.posts.find((x) => x.id === p.replyTo);
  if (!o || chatHidden(o.author)) return null;
  return el('button', { class: 'im-quote', onclick: () => {
    const n = document.querySelector(`.im-area [data-id="${CSS.escape(o.id)}"]`);
    if (n) { n.scrollIntoView({ block: 'center', behavior: 'smooth' }); n.classList.add('flash'); setTimeout(() => n.classList.remove('flash'), 1200); }
  } }, el('b', {}, o.author === state.klasse.username ? 'Du' : o.author), el('span', {}, isQuick(o) ? chatText(o) : o.text.slice(0, 80)));
}
function chatCard(p, mine) {
  const k = state.klasse, long = p.text.length > 220 && !chat.more.has(p.id), answered = k.posts.some((x) => x.replyTo === p.id && !isQuick(x));
  return el('div', { class: 'im-card', style: `--c:${subjectColor(p.subject)}` },
    chatQuote(p),
    el('div', { class: 'im-card-h' }, el('span', { class: 'im-tile' }, uiIcon(chatIcon(p.type))),
      el('div', {}, el('b', {}, p.subject || POST_TYPES[p.type].name), el('small', {}, [p.subject && POST_TYPES[p.type].name, chatDue(p)].filter(Boolean).join(' · '))),
      el('button', { class: 'im-dots', 'aria-label': 'Mehr zu diesem Beitrag', 'aria-expanded': String(chat.open === p.id), onclick: () => chatToggle(p.id) }, uiIcon('ellipsis'))),
    el('p', { class: `post-text ${long ? 'cut' : ''}` }, p.text),
    long && el('button', { class: 'im-more', onclick: () => { chat.more.add(p.id); renderKlasse(); } }, 'Mehr lesen'),
    (p.type === 'hw' || p.type === 'test') && chatTake(p),
    p.type === 'frage' && !mine && !answered && el('button', { class: 'im-btn', onclick: () => openCompose('protokoll', p) }, uiIcon('pen-line'), 'Antworten'),
    p.type === 'protokoll' && (!mine || p.helpful.length > 0) && el('button', { class: `im-btn ${p.helpful.includes(k.username) ? 'done' : ''}`, disabled: mine || p.helpful.includes(k.username), onclick: () => { ClassStore.helpful(p); buzz(8); renderKlasse(); } },
      uiIcon('thumbs-up'), `Hilfreich${p.helpful.length ? ` ${p.helpful.length}` : ''}`));
}

/* ---------- Auf einen Blick: was für den nächsten Schultag zählt ---------- */
function chatGlance() {
  const k = state.klasse, today = todayIso(), next = iso(nextSchoolDay(new Date())), soon = iso(addDays(new Date(), 7));
  const hw = chatVisible('hw').filter((p) => p.date === next), tests = chatVisible('test').filter((p) => p.date >= today && p.date <= soon).sort((a, b) => a.date.localeCompare(b.date));
  const out = Object.entries(k.cls.changes || {}).filter(([key, c]) => [today, next].includes(key.split('|')[0]) && !chatHidden(c.by)).sort(([a], [b]) => a.localeCompare(b, 'de', { numeric: true })).map(([key, ch]) => chatChangeText(key, ch));
  if (!hw.length && !tests.length && !out.length) return null;
  const sum = [hw.length && `${hw.length} ${hw.length === 1 ? 'Hausaufgabe' : 'Hausaufgaben'} ${chatDue(hw[0])}`, tests.length && `Test ${chatDay(tests[0].date).replace(/^(Mo|Di|Mi|Do|Fr|Sa|So)[a-z]*tag$|^Mittwoch$/, (w) => `${w.slice(0, 2)}.`)}`, out.length && (out.length > 1 ? `${out.length} Planänderungen` : out[0].head)].filter(Boolean);
  const row = (icon, title, sub, btn) => el('li', {}, uiIcon(icon), el('span', {}, el('b', {}, title), el('small', {}, sub)), btn);
  return el('div', { class: `im-glance ${chat.glance ? 'open' : ''}` },
    el('button', { class: 'im-glance-h', 'aria-expanded': String(chat.glance), onclick: () => { chat.glance = !chat.glance; renderKlasse(); } }, uiIcon('pin'), el('span', {}, sum.join(' · ')), uiIcon('chevron-down')),
    chat.glance && el('ul', {},
      out.map((c) => row('calendar', c.head, [chatDay(c.date), c.std, c.extra].filter(Boolean).join(' · '))),
      tests.map((p) => row('clipboard-check', p.subject ? `Test in ${p.subject}` : 'Test', chatDue(p), chatTake(p))),
      hw.map((p) => row('notebook-pen', p.subject || 'Hausaufgabe', p.text.slice(0, 90), chatTake(p)))));
}

/* ---------- Schreiben ---------- */
function chatSuggest() {
  const now = new Date(), h = now.getHours(), M = (i, subject = '') => ({ m: CHAT_MSGS[i], subject }), out = [];
  const snap = state.klasse.cls.timetable, today = todayIso(), tomorrow = iso(addDays(now, 1)), school = iso(nextSchoolDay(now)) === tomorrow;
  const test = chatVisible('test').find((p) => (p.date === today || p.date === tomorrow) && chatKnownSubject(p.subject));
  if (snap && snap.timetable && snap.periods && !holidayOn(today)) {
    // Zuletzt gehabtes Fach, zu dem noch keine Hausaufgabe eingetragen ist
    const mins = nowMinutes(), done = withPlan(snap, () => (weekdayIndex(now) < snap.days ? lessonsOfDay(weekdayIndex(now), weekOf(now)) : []).filter((l) => toMinutes(snap.periods[l.start].start) <= mins)).map((l) => l.cell.subject).reverse();
    const s = done.find((x) => chatKnownSubject(x) && !chatVisible('hw').some((p) => p.subject === x && p.date > today));
    if (s) out.push(M(0, s));
  }
  if (test) out.push(M(8, test.subject));
  if (h < 9 && h > 4 && weekdayIndex(now) < 5) out.push(M(5));
  if (school && h >= 12) out.push(M(3), M(4));
  if (state.klasse.posts.some((p) => p.author !== state.klasse.username && Date.now() - chatTime(p) < 36e5 && (p.type !== 'frage'))) out.push(M(7));
  if (school && h >= 18) out.push(M(9));
  if (!out.some((x) => x.m === CHAT_MSGS[0])) out.push(M(0));
  out.push(M(2));
  return out.slice(0, 5);
}
const chatSay = (m, subject) => (subject && m.s ? m.s(subject) : plain(m.t));
function chatPick(m, subject = '') { chat.pick = m; chat.subject = subject; chat.panel = m.s ? 'fach' : ''; renderKlasse(); }
function chatSend(retry) {
  const now = Date.now(), wait = CHAT_WAIT - (now - chat.sentAt);
  if (!retry && !chat.pick) { chat.panel = 'msg'; renderKlasse(); return; }
  if (wait > 0) { toast(`Noch ${Math.ceil(wait / 1000)} Sekunden, dann kannst du wieder schreiben`); return; }
  chat.sentAt = now; chat.act = now;
  const msg = retry || { text: QUICK_MARK + chat.pick.t, subject: chat.pick.s ? chat.subject : '' };
  msg.known = new Set(state.klasse.posts.map((p) => p.id)); msg.at = now; msg.fail = false;
  if (!retry) chat.pending.push(msg);
  chat.pick = null; chat.subject = ''; chat.panel = ''; chat.bottom = true;
  buzz(8); renderKlasse();
  ClassStore.post({ type: 'frage', subject: msg.subject, date: todayIso(), text: msg.text, replyTo: null })
    .then(() => { chat.pending = chat.pending.filter((x) => x !== msg); })
    .catch((x) => { chat.sentAt = 0; msg.fail = true; toast(classErrorText(x)); })
    .finally(renderKlasse);
}
function chatComposer() {
  const sel = chat.pick, toggle = (p) => () => { chat.panel = chat.panel === p ? '' : p; renderKlasse(); };
  let panel = null;
  if (chat.panel === 'msg') {
    panel = el('div', { class: 'im-panel' }, ['Fragen', 'Sagen'].map((g) => [el('p', { class: 'im-panel-h' }, g),
      el('div', { class: 'im-list' }, CHAT_MSGS.filter((m) => m.g === g).map((m) => el('button', { onclick: () => chatPick(m) }, el('span', {}, plain(m.t)), m.s && el('small', {}, 'mit Fach'))))]).flat());
  } else if (chat.panel === 'fach' && sel) {
    panel = el('div', { class: 'im-panel' }, el('p', { class: 'im-panel-h' }, 'Welches Fach?'),
      el('div', { class: 'im-faecher' }, ['', ...chatSubjects()].map((s) => el('button', { class: chat.subject === s ? 'on' : '', 'aria-pressed': String(chat.subject === s), onclick: () => { chat.subject = s; renderKlasse(); } }, s || 'Allgemein'))));
  } else if (chat.panel === 'plus') {
    const tile = (icon, title, sub, fn) => el('button', { onclick: () => { chat.panel = ''; fn(); } }, el('span', { class: 'im-tile' }, uiIcon(icon)), el('span', {}, el('b', {}, title), el('small', {}, sub)));
    panel = el('div', { class: 'im-panel im-plus' },
      tile('notebook-pen', 'Hausaufgabe', 'Alle können sie übernehmen', () => openCompose('hw')),
      tile('clipboard-check', 'Test', 'Mit Datum und Themen', () => openCompose('test')),
      tile('file-text', 'Protokoll', 'Für alle, die gefehlt haben', () => openCompose('protokoll')),
      tile('circle-help', 'Was war heute?', 'Frag nach einer Stunde', () => openCompose('frage')),
      tile('calendar', 'Ausfall melden', 'Im Klassen-Stundenplan', () => { klasseTab = 'plan'; renderKlasse(); }));
  }
  return el('div', { class: 'im-compose' },
    !sel && !chat.panel && el('div', { class: 'im-sugs' }, chatSuggest().map((s) => el('button', { onclick: () => { chatPick(s.m, s.subject); if (s.subject) { chat.panel = ''; renderKlasse(); } } }, chatSay(s.m, s.subject)))),
    el('div', { class: 'im-bar' },
      el('button', { class: `im-round ${chat.panel === 'plus' ? 'on' : ''}`, 'aria-label': 'Etwas teilen', 'aria-expanded': String(chat.panel === 'plus'), onclick: toggle('plus') }, uiIcon('plus')),
      el('button', { class: `im-field ${sel ? 'full' : ''}`, 'aria-expanded': String(chat.panel === 'msg'), onclick: toggle('msg') }, sel ? chatSay(sel, chat.subject) : 'Nachricht auswählen'),
      sel && el('button', { class: 'im-clear', 'aria-label': 'Auswahl entfernen', onclick: () => { chat.pick = null; chat.panel = ''; renderKlasse(); } }, uiIcon('x')),
      el('button', { class: 'im-round im-send', 'aria-label': 'Senden', disabled: !sel, onclick: () => chatSend() }, uiIcon('arrow-up'))),
    panel);
}

/* ---------- Ganze Ansicht ---------- */
function chatView() {
  const k = state.klasse, all = chatItems(true), items = all.slice(-chat.limit), rows = [];
  const old = document.querySelector('.im-area'), shown = old && old.offsetParent; // unsichtbar = man war zwischendurch woanders
  if (!chat.inside || !shown) { chat.inside = true; chat.div = chatSeen() ?? Infinity; chat.jump = true; chat.act = Date.now(); }
  let day = '', by = '', at = 0, divider = false;
  if (all.length > items.length) rows.push(el('button', { class: 'im-older', onclick: () => { chat.limit += CHAT_PAGE; chat.older = true; renderKlasse(); } }, 'Ältere anzeigen'));
  else rows.push(el('p', { class: 'im-start' }, uiIcon('lock'), 'Nur deine Klasse liest hier mit. Stört dich etwas, tipp es an und melde es.'));
  for (const x of items) {
    const d = iso(new Date(x.at)), mine = x.by === k.username, p = x.p;
    if (d !== day) { rows.push(el('p', { class: 'im-day' }, d === todayIso() ? 'Heute' : d === iso(addDays(new Date(), -1)) ? 'Gestern' : formatDate(d))); day = d; by = ''; }
    // Ausgeblendete Person: nur eine Zeile. Aufklappen geht immer, damit man auch dann noch melden kann.
    if (p && !mine && chatHidden(p.author) && !chat.reveal.has(p.id)) {
      const last = rows[rows.length - 1];
      if (last.hid === p.author) { last.ids.push(p.id); last.lastChild.textContent = `${last.ids.length} Nachrichten von ${p.author} ausgeblendet, anzeigen`; } else {
        const b = el('button', { class: 'im-hid', onclick: () => { b.ids.forEach((id) => chat.reveal.add(id)); renderKlasse(); } }, uiIcon('eye-off'), el('span', {}, `Nachricht von ${p.author} ausgeblendet, anzeigen`));
        b.hid = p.author; b.ids = [p.id]; rows.push(b);
      }
      by = ''; continue;
    }
    if (!divider && x.at > chat.div && !mine) { rows.push(el('p', { class: 'im-new' }, 'Neu')); divider = true; by = ''; }
    const clock = new Date(x.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    if (x.ch) {
      const c = chatChangeText(x.key, x.ch);
      rows.push(el('button', { class: `im-change ${x.ch.type}`, onclick: () => { classPlanWeek = c.date > iso(addDays(mondayOf(new Date()), 6)) ? 1 : 0; klasseTab = 'plan'; renderKlasse(); } },
        uiIcon('calendar'), el('span', {}, el('b', {}, c.head), el('small', {}, [chatDay(c.date), c.std, c.extra, `von ${mine ? 'dir' : x.by}`].filter(Boolean).join(' · ')))));
      by = ''; continue;
    }
    const first = x.by !== by || x.at - at > 6e5; by = x.by; at = x.at;
    const text = isQuick(p) && chatText(p);
    rows.push(el('div', { class: `im-row ${mine ? 'mine' : ''} ${first ? 'first' : ''}`, 'data-id': p.id },
      !mine && (first ? chatAvatar(p.author) : el('span', { class: 'im-av leer' })),
      el('div', { class: 'im-col' },
        first && el('span', { class: 'im-name' }, mine ? '' : el('b', {}, p.author), clock),
        text ? el('button', { class: 'im-bubble', 'aria-expanded': String(chat.open === p.id), title: clock, onclick: () => chatToggle(p.id) }, text) : chatCard(p, mine),
        text && chatAnswer(p, mine),
        chatReactions(p, mine), chatActions(p, mine))));
  }
  for (const m of chat.pending) {
    if (k.posts.some((p) => p.author === k.username && p.text === m.text && !m.known.has(p.id))) continue; // ist schon angekommen
    rows.push(el('div', { class: `im-row mine first ${m.fail ? 'fail' : 'wait'}` }, el('div', { class: 'im-col' }, el('span', { class: 'im-bubble' }, chatText(m)),
      m.fail ? el('div', { class: 'im-acts' }, el('button', { onclick: () => chatSend(m) }, uiIcon('refresh-cw'), 'Nochmal senden'), el('button', { onclick: () => { chat.pending = chat.pending.filter((x) => x !== m); renderKlasse(); } }, uiIcon('x'), 'Verwerfen'))
        : el('span', { class: 'im-name' }, 'Wird gesendet'))));
  }
  if (!all.length && !chat.pending.length) rows.push(el('div', { class: 'im-empty' }, el('img', { src: 'img/nico/hallo.webp', alt: '', width: 120 }), el('b', {}, 'Hier ist noch nichts los'), el('p', {}, k.members.length > 1 ? 'Schreib als Erstes was oder teil eine Hausaufgabe.' : 'Lade zuerst deine Klasse ein, dann könnt ihr loslegen.'),
    k.members.length < 2 && el('button', { class: 'btn primary', onclick: shareInvite }, 'Einladen')));
  // Stand der alten Ansicht merken, damit beim Auffrischen nichts springt
  chat.keep = shown ? { top: old.scrollTop, h: old.scrollHeight, end: old.scrollHeight - old.scrollTop - old.clientHeight < 60, n: chat.n } : null;
  chat.n = all.length;
  return el('section', { class: 'im', 'aria-label': 'Klassenchat' }, chatGlance(),
    el('div', { class: 'im-wrap' }, el('div', { class: 'im-area', tabindex: 0, role: 'log', 'aria-label': 'Verlauf', onscroll: chatScrolled }, rows),
      el('button', { class: 'im-down', hidden: true, onclick: () => { const a = document.querySelector('.im-area'); a.scrollTo({ top: a.scrollHeight, behavior: 'smooth' }); } }, uiIcon('arrow-down'), el('span', {}))),
    chatComposer());
}
const chatAtEnd = (a) => a.scrollHeight - a.scrollTop - a.clientHeight < 60;
function chatScrolled() {
  const a = document.querySelector('.im-area'), b = document.querySelector('.im-down');
  if (!a || !b) return;
  const end = chatAtEnd(a);
  if (end) { chat.fresh = false; if (document.visibilityState === 'visible') { chatMarkSeen(); chatBadge(); } }
  b.hidden = end; b.lastChild.textContent = chat.fresh ? 'Neue Nachrichten' : ''; b.classList.toggle('neu', chat.fresh);
  b.setAttribute('aria-label', chat.fresh ? 'Zu den neuen Nachrichten' : 'Nach unten');
}
function chatSize() {
  const box = document.querySelector('.im');
  if (!box) return;
  const tabs = document.querySelector('.nc-tabs'), nav = tabs && getComputedStyle(tabs).position === 'fixed' && getComputedStyle(tabs).display !== 'none' ? tabs.getBoundingClientRect().height : 20;
  box.style.height = '400px';
  const zoom = box.getBoundingClientRect().height / 400 || 1; // große Schrift vergrößert die ganze Ansicht
  box.style.height = `${Math.max(270, (window.innerHeight - nav - box.getBoundingClientRect().top - window.scrollY) / zoom)}px`;
}
// Läuft nach jedem Zeichnen der Klasse
function chatMounted() {
  const a = document.querySelector('.im-area'), on = !!a;
  if (!on) { chat.inside = false; chat.open = null; chat.panel = ''; chat.limit = CHAT_PAGE; chat.reveal.clear(); chatBadge(); return; }
  chatSize();
  const k = chat.keep, mark = a.querySelector('.im-new');
  if (chat.jump) { if (mark) a.scrollTop = mark.offsetTop - 60; else a.scrollTop = a.scrollHeight; }
  else if (chat.older && k) a.scrollTop = a.scrollHeight - k.h + k.top;
  else if (chat.bottom || !k || k.end) a.scrollTop = a.scrollHeight;
  else { a.scrollTop = k.top; if (chat.n > k.n) chat.fresh = true; }
  chat.jump = chat.older = chat.bottom = false;
  // Aufgeklapptes am unteren Rand ganz zeigen
  const open = chat.open && a.querySelector(`[data-id="${CSS.escape(chat.open)}"]`);
  if (open && open.offsetTop + open.offsetHeight > a.scrollTop + a.clientHeight) a.scrollTop = open.offsetTop + open.offsetHeight - a.clientHeight + 12;
  chatScrolled();
}
window.addEventListener('resize', () => { const a = document.querySelector('.im-area'); if (!a) return; const end = chatAtEnd(a); chatSize(); if (end) a.scrollTop = a.scrollHeight; });
document.addEventListener('pointerdown', () => { chat.act = Date.now(); }, { passive: true });
// Wer gerade im Chat ist, bekommt Neues nach spätestens 10 Sekunden. Nach zwei Minuten ohne Tippen reicht der normale Takt (30 Sekunden).
setInterval(() => { if (document.visibilityState === 'visible' && currentView === 'klasse' && klasseTab === 'chat' && Date.now() - chat.act < 120000) ClassStore.refresh(); }, 10000);
