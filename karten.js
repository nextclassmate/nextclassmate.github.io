/* NextClassmate – Bereich „Lernen“: eigene Karteikarten, fertige Vokabelpakete und die Fächer-Quizze.
   Lernkartei nach Leitner: siehe CARD_INTERVALS in app.js. */
'use strict';

const kt = { tab: 'karten', q: '', filter: 'alle', show: 40, lang: null };
try { Object.assign(kt, JSON.parse(localStorage.getItem('schulplaner.lernen')) || {}); } catch (e) { /* Standard */ }
const ktSave = () => localStorage.setItem('schulplaner.lernen', JSON.stringify({ tab: kt.tab, lang: kt.lang }));

/* ---------- Fertige Wortpakete ---------- */
const K_LANGS = {
  en: { name: 'Englisch', code: 'en-GB', re: /engl/i, color: 'var(--red)' },
  fr: { name: 'Französisch', code: 'fr-FR', re: /franz/i, color: 'var(--blue)' },
  es: { name: 'Spanisch', code: 'es-ES', re: /span/i, color: 'var(--orange)' },
  la: { name: 'Latein', code: null, re: /latein/i, color: 'var(--brown)' },
};
// Schreibweise: Vokabel=Übersetzung
const K_EXTRA = {
  en: {
    'Reisen': 'suitcase=Koffer|flight=Flug|passport=Reisepass|luggage=Gepäck|departure=Abfahrt, Abflug|arrival=Ankunft|delay=Verspätung|journey=Reise|ticket=Fahrkarte|abroad=im Ausland|to book=buchen|accommodation=Unterkunft|sight=Sehenswürdigkeit|map=Karte, Stadtplan|to travel=reisen',
    'Umwelt': 'environment=Umwelt|pollution=Verschmutzung|climate change=Klimawandel|waste=Abfall|to recycle=recyceln|renewable energy=erneuerbare Energie|forest=Wald|endangered=vom Aussterben bedroht|drought=Dürre|flood=Überschwemmung|to protect=schützen|to save=sparen, retten|solar panel=Solarmodul|fossil fuel=fossiler Brennstoff|species=Art',
    'Medien und Internet': 'news=Nachrichten|newspaper=Zeitung|to download=herunterladen|password=Passwort|screen=Bildschirm|advertisement=Werbung|to share=teilen|comment=Kommentar|privacy=Privatsphäre|source=Quelle|article=Artikel|headline=Schlagzeile|audience=Publikum|influence=Einfluss|to post=posten',
    'Meinung sagen': 'opinion=Meinung|to agree=zustimmen|to disagree=nicht zustimmen|advantage=Vorteil|disadvantage=Nachteil|reason=Grund|therefore=deshalb|however=jedoch|although=obwohl|because=weil|for example=zum Beispiel|in my opinion=meiner Meinung nach|to convince=überzeugen|to suggest=vorschlagen|conclusion=Schlussfolgerung',
    'Wichtige Verben': 'to improve=verbessern|to decide=entscheiden|to explain=erklären|to describe=beschreiben|to compare=vergleichen|to remember=sich erinnern|to forget=vergessen|to borrow=ausleihen|to lend=verleihen|to avoid=vermeiden|to achieve=erreichen|to support=unterstützen|to allow=erlauben|to worry=sich Sorgen machen|to prefer=bevorzugen',
    'Falsche Freunde': 'to become=werden|to get=bekommen|actually=eigentlich|at the moment=zurzeit|current=aktuell|gift=Geschenk|poison=Gift|chef=Koch, Köchin|boss=Chef, Chefin|sensible=vernünftig|sensitive=sensibel|brave=mutig|well-behaved=brav|eventually=schließlich|possibly=eventuell',
  },
  fr: {
    'Familie': 'la mère=die Mutter|le père=der Vater|le frère=der Bruder|la sœur=die Schwester|la grand-mère=die Großmutter|le grand-père=der Großvater|les parents=die Eltern|le fils=der Sohn|la fille=die Tochter, das Mädchen|l’oncle=der Onkel|la tante=die Tante|le cousin=der Cousin',
    'Zeit': 'aujourd’hui=heute|demain=morgen|hier=gestern|maintenant=jetzt|le matin=der Morgen|le soir=der Abend|la semaine=die Woche|le mois=der Monat|l’année=das Jahr|toujours=immer|jamais=nie|souvent=oft',
    'Wichtige Verben': 'être=sein|avoir=haben|aller=gehen|faire=machen|pouvoir=können|vouloir=wollen|devoir=müssen|savoir=wissen|venir=kommen|prendre=nehmen|voir=sehen|dire=sagen',
  },
  es: {
    'Stadt': 'la ciudad=die Stadt|la calle=die Straße|la estación=der Bahnhof|la iglesia=die Kirche|la tienda=der Laden|la panadería=die Bäckerei|el hospital=das Krankenhaus|el parque=der Park|el puente=die Brücke|el ayuntamiento=das Rathaus|la plaza=der Platz|el mercado=der Markt',
    'Zeit': 'hoy=heute|mañana=morgen|ayer=gestern|ahora=jetzt|la tarde=der Nachmittag|la noche=die Nacht|la semana=die Woche|el mes=der Monat|el año=das Jahr|siempre=immer|nunca=nie|a menudo=oft',
    'Wichtige Verben': 'ser=sein (Eigenschaft)|estar=sein (Zustand, Ort)|tener=haben|ir=gehen|hacer=machen|poder=können|querer=wollen, lieben|deber=müssen|saber=wissen|venir=kommen|tomar=nehmen|decir=sagen',
  },
  la: {
    'Kleine Wörter': 'et=und|sed=aber|non=nicht|quia=weil|si=wenn|cum=mit, als|in=in, auf|ad=zu, bei|sine=ohne|post=nach|ante=vor|semper=immer|nunc=jetzt|tum=dann|saepe=oft',
    'Weitere Verben': 'dare=geben|stare=stehen|cogitare=denken|narrare=erzählen|parare=vorbereiten|habitare=wohnen|timere=fürchten|docere=lehren|respondere=antworten|credere=glauben|mittere=schicken|capere=fangen, nehmen|facere=machen, tun|ire=gehen|posse=können',
  },
};
const K_NAMES = { School: 'Schule', Home: 'Zuhause', Food: 'Essen', Animals: 'Tiere', Clothes: 'Kleidung', 'Free time': 'Freizeit', Town: 'Stadt', Feelings: 'Gefühle', Weather: 'Wetter und Jahreszeiten', Body: 'Körper',
  schule: 'Schule', essen: 'Essen', freizeit: 'Freizeit', stadt: 'Stadt', koerper: 'Körper', adj: 'Adjektive', familie: 'Familie', familia: 'Familie', natura: 'Natur', verba: 'Verben', urbs: 'Stadt Rom', adi: 'Adjektive', bellum: 'Krieg und Frieden' };
const kSplit = (t) => t.split('|').map((p) => p.split('='));
// Fortschritt der fertigen Wörter liegt in den Einstellungen, damit er mit dem Konto mitwandert: Wort -> [Fach, fällig am]
const kVoc = () => (state.settings.vokabeln = state.settings.vokabeln || {});
const kPacks = {};
function packsOf(lang) {
  if (kPacks[lang]) return kPacks[lang];
  const raw = [];
  if (lang === 'en' && typeof EN_VOCAB !== 'undefined') for (const [k, w] of Object.entries(EN_VOCAB)) { const n = k.replace(/^[^\p{L}]+/u, ''); raw.push([n, w]); }
  if (lang !== 'en' && typeof F7_VOC !== 'undefined') for (const [k, t] of Object.entries(F7_VOC[lang] || {})) raw.push([k, kSplit(t).map(([de, w]) => [w, de])]);
  for (const [k, t] of Object.entries(K_EXTRA[lang])) if (!raw.some(([n]) => (K_NAMES[n] || n) === k)) raw.push([k, kSplit(t)]);
  const L = K_LANGS[lang];
  return (kPacks[lang] = raw.map(([k, words]) => ({ id: `pack:${lang}:${k}`, pack: lang, name: K_NAMES[k] || k, subject: L.name, front: L.name, back: 'Deutsch', dir: 'ab', words })));
}
// Aus einem Paket einen Stapel mit Lernstand machen; Karten schreiben ihren Stand über kStore zurück
function packDeck(p) {
  const v = kVoc();
  p.cards = p.words.map(([q, a]) => { const s = v[`${p.pack}:${q}`]; return { id: `${p.pack}:${q}`, q, a, box: s ? s[0] : 0, due: s ? s[1] : undefined, seen: s ? 1 : 0, pack: true }; });
  return p;
}
function kStore(c) { if (c.pack) kVoc()[c.id] = [c.box || 0, c.due || todayIso()]; }
function kDeck(id) {
  if (!id) return null;
  if (!String(id).startsWith('pack:')) return deckById(id);
  const p = K_LANGS[id.split(':')[1]] && packsOf(id.split(':')[1]).find((x) => x.id === id);
  return p ? packDeck(p) : null;
}
const kLangOf = (d) => Object.keys(K_LANGS).find((k) => K_LANGS[k].re.test(d.pack ? K_LANGS[d.pack].name : `${d.front} ${d.subject}`)) || null;
const myLangs = () => { const have = Object.keys(state.subjects); const l = Object.keys(K_LANGS).filter((k) => have.some((s) => K_LANGS[k].re.test(s)) || state.decks.some((d) => kLangOf(d) === k)); return l.length ? l : Object.keys(K_LANGS); };

function openVocab(lang) {
  const all = myLangs();
  kt.tab = 'vokabeln'; if (lang) kt.lang = lang; else if (!kt.lang) kt.lang = all[0];
  ktSave(); openDeckId = null; showView('cards');
}

/* ---------- Aussprache ---------- */
const kCanSay = (lang) => !!(lang && K_LANGS[lang]?.code && 'speechSynthesis' in window);
function kSay(text, lang) {
  if (!kCanSay(lang)) return;
  if (lang === 'en' && typeof enSay === 'function') { enSay(text); return; }
  try {
    const u = new SpeechSynthesisUtterance(text), code = K_LANGS[lang].code; u.lang = code; u.rate = 0.88;
    const vs = speechSynthesis.getVoices(), v = vs.find((x) => x.lang.replace('_', '-') === code) || vs.find((x) => x.lang.slice(0, 2) === lang); if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { /* ohne Ton weiter */ }
}
const sayBtn = (text, lang, cls = '') => (kCanSay(lang) ? el('button', { type: 'button', class: `k-say ${cls}`, 'aria-label': `${text} anhören`, onclick: (e) => { e.stopPropagation(); kSay(text, lang); } }, uiIcon('headphones')) : null);

/* ---------- Übersicht ---------- */
const kLevel = (c) => (!c.seen && !(c.box > 0) ? 0 : (c.box || 0) >= 4 ? 2 : 1); // neu, am Lernen, sitzt
function kCount(d) { const n = [0, 0, 0]; d.cards.forEach((c) => n[kLevel(c)]++); return n; }
function kBar(d) {
  const [, l, s] = kCount(d), t = d.cards.length || 1;
  return el('div', { class: 'k-bar', role: 'img', 'aria-label': `${s} von ${d.cards.length} sitzen` }, el('i', { class: 's', style: `width:${100 * s / t}%` }), el('i', { class: 'l', style: `width:${100 * l / t}%` }));
}
const kPlural = (n, a = 'Karte', b = 'Karten') => `${n} ${n === 1 ? a : b}`;
const kChev = () => el('span', { class: 'ui-chev' }, uiIcon('chevron-right'));

function renderCards() {
  const deck = kDeck(openDeckId), hero = $('#cards-hero'), main = $('#cards-main');
  if (!deck) openDeckId = null;
  hero.hidden = true;
  $('#view-cards').dataset.title = 'Karteikarten'; $('#view-title').textContent = 'Karteikarten';
  if (deck) { main.replaceChildren(...deckDetail(deck)); return; }
  const TABS = { karten: ['Karteikarten', 'Deine eigenen Karten, zum Beispiel für den nächsten Test.', ktOwn], vokabeln: ['Vokabeln', 'Fertige Wörter für deine Sprachen, nach Themen sortiert.', ktVocab], quiz: ['Quiz', 'Fertige Fragen zu deinen Schulfächern.', ktQuiz] };
  const tab = TABS[kt.tab] ? kt.tab : 'karten';
  main.replaceChildren(
    el('div', { class: 'segmented kd-tabs', role: 'tablist' }, Object.entries(TABS).map(([k, [n]]) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(k === tab), class: k === tab ? 'active' : '', onclick: () => { kt.tab = k; ktSave(); renderCards(); } }, n))),
    el('p', { class: 'k-lead' }, TABS[tab][1]),
    ...TABS[tab][2]());
}
// Karten pro Tag in dieser Woche
function kWeek() {
  const now = new Date(), mon = addDays(now, -((now.getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => { const d = iso(addDays(mon, i)), s = state.stats[d] || {}; return { d, n: (s.cards || 0) + (s.quiz || 0) }; });
  const max = Math.max(10, ...days.map((x) => x.n)), sum = days.reduce((a, x) => a + x.n, 0);
  return el('div', { class: 'k-week', role: 'img', 'aria-label': `Diese Woche ${sum} Karten geübt` }, days.map((x, i) => el('span', { class: x.d === todayIso() ? 'now' : '' }, el('i', { style: `height:${x.n ? Math.max(12, Math.round(100 * x.n / max)) : 5}%`, class: x.n ? 'on' : '' }), 'MDMDFSS'[i])));
}
function deckRow(d, tile) {
  const due = d.pack ? 0 : dueCards(d).length, sit = kCount(d)[2];
  return el('button', { type: 'button', class: 'ui-row k-row', onclick: () => { openDeckId = d.id; kt.q = ''; kt.filter = 'alle'; kt.show = 40; renderCards(); window.scrollTo(0, 0); } },
    tile, el('span', { class: 'ui-row-t' }, el('b', {}, d.name), el('small', {}, d.cards.length ? `${kPlural(d.cards.length, d.pack ? 'Wort' : 'Karte', d.pack ? 'Wörter' : 'Karten')}, ${sit} ${sit === 1 ? 'sitzt' : 'sitzen'}` : 'Noch leer'), d.cards.length ? kBar(d) : null),
    due ? el('span', { class: 'ui-chip' }, `${due} fällig`) : null, kChev());
}
const K_ART = '<svg viewBox="0 0 220 130" aria-hidden="true"><g stroke-linejoin="round"><rect x="52" y="26" width="112" height="74" rx="12" fill="var(--card)" stroke="var(--line)" stroke-width="2" transform="rotate(-9 108 63)"/><rect x="56" y="24" width="112" height="74" rx="12" fill="var(--card)" stroke="var(--line)" stroke-width="2" transform="rotate(-2 112 61)"/><g transform="rotate(5 116 64)"><rect x="60" y="26" width="112" height="74" rx="12" fill="var(--card)" stroke="var(--accent)" stroke-width="2.5"/><path d="M60 46h112" stroke="var(--accent)" stroke-opacity=".35" stroke-width="2"/><path d="M76 62h52M76 74h72M76 86h38" stroke="var(--muted)" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/></g></g></svg>';
function ktOwn() {
  const all = decks(), due = all.reduce((n, d) => n + dueCards(d).length, 0), cards = all.reduce((n, d) => n + d.cards.length, 0);
  if (!all.length) {
    const art = el('div', { class: 'k-art' }); art.innerHTML = K_ART;
    return [el('div', { class: 'card k-empty' }, art, el('h2', {}, 'Dein erster Stapel'), el('p', { class: 'muted' }, 'Fotografier eine Vokabelseite, füg eine Liste ein oder tipp die Karten selbst. Was du schon kannst, kommt seltener dran.'),
      el('button', { type: 'button', class: 'btn primary', onclick: () => openDeck() }, 'Stapel anlegen'))];
  }
  return [
    el('div', { class: 'card k-today' },
      el('div', { class: 'k-today-t' }, el('span', { class: 'ui-num' }, due), el('span', {}, due ? (due === 1 ? 'Karte ist heute dran' : 'Karten sind heute dran') : cards ? 'Für heute alles gelernt' : 'Noch keine Karten')),
      kWeek(),
      due ? el('button', { type: 'button', class: 'btn primary', onclick: () => startLearn(all, false) }, 'Jetzt lernen') : null),
    el('p', { class: 'ui-label' }, 'Deine Stapel'),
    el('div', { class: 'ui-group' }, [...all].sort((a, b) => dueCards(b).length - dueCards(a).length).map((d) => deckRow(d, uiTile('layers', subjectColor(d.subject)))),
      el('button', { type: 'button', class: 'ui-row k-add', onclick: () => openDeck() }, uiTile('plus', 'var(--gray)'), el('span', { class: 'ui-row-t' }, el('b', {}, 'Neuer Stapel')))),
    el('details', { class: 'k-how' }, el('summary', {}, 'Wann kommt eine Karte wieder?'),
      el('p', {}, 'Weißt du eine Karte, kommt sie erst nach 1 Tag wieder, dann nach 3, 7, 14 und 30 Tagen. Weißt du sie nicht, übst du sie gleich noch einmal. So lernst du vor allem das, was noch nicht sitzt.')),
  ];
}
function ktVocab() {
  const langs = myLangs(), shown = langs.includes(kt.lang) ? langs : [...langs, ...(K_LANGS[kt.lang] ? [kt.lang] : [])];
  const lang = shown.includes(kt.lang) ? kt.lang : shown[0], L = K_LANGS[lang];
  const packs = packsOf(lang).map(packDeck), own = decks().filter((d) => kLangOf(d) === lang);
  const pool = [...packs, ...own], sit = packs.reduce((n, d) => n + kCount(d)[2], 0), total = packs.reduce((n, d) => n + d.cards.length, 0), started = packs.reduce((n, d) => n + kCount(d)[1], 0);
  const again = pool.reduce((n, d) => n + d.cards.filter((c) => kLevel(c) && isDue(c)).length, 0);
  const rest = Object.keys(K_LANGS).filter((k) => !shown.includes(k));
  return [
    el('div', { class: 'k-langs' }, shown.map((k) => el('button', { type: 'button', class: k === lang ? 'active' : '', onclick: () => { kt.lang = k; ktSave(); renderCards(); } }, K_LANGS[k].name)),
      rest.length ? el('button', { type: 'button', class: 'more', 'aria-label': 'Weitere Sprachen', onclick: () => { kt.lang = rest[0]; ktSave(); renderCards(); } }, uiIcon('plus')) : null),
    el('div', { class: 'card k-today' },
      el('div', { class: 'k-today-t' }, el('span', { class: 'ui-num' }, sit), el('span', {}, `von ${total} Wörtern sitzen${started ? `, ${started} lernst du gerade` : ''}`)),
      kBar({ cards: packs.flatMap((p) => p.cards) }),
      el('button', { type: 'button', class: 'btn primary', onclick: () => kDaily(pool) }, '10 Wörter trainieren'),
      el('p', { class: 'muted small k-center' }, again ? `${kPlural(again, 'Wort', 'Wörter')} zum Wiederholen, dazu neue.` : 'Neue Wörter lernst du erst kennen, dann fragst du sie dir ab.')),
    el('p', { class: 'ui-label' }, 'Themen'),
    el('div', { class: 'ui-group' }, packs.map((d) => deckRow(d, uiTile('book-open', L.color)))),
    el('p', { class: 'ui-label' }, `Deine eigenen ${L.name}-Vokabeln`),
    el('div', { class: 'ui-group' }, own.map((d) => deckRow(d, uiTile('layers', subjectColor(d.subject)))),
      el('button', { type: 'button', class: 'ui-row k-add', onclick: () => kNewLang(lang) }, uiTile('camera', 'var(--gray)'), el('span', { class: 'ui-row-t' }, el('b', {}, 'Vokabelseite abfotografieren'), el('small', {}, 'Oder Liste einfügen und selbst tippen')))),
  ];
}
function kNewLang(lang) {
  const n = K_LANGS[lang].name; ensureSubject(n);
  let d = decks().find((x) => kLangOf(x) === lang && !x.cards.length);
  if (!d) { d = { id: uid(), name: `${n}: neue Vokabeln`, subject: n, front: n, back: 'Deutsch', dir: 'ab', created: todayIso(), cards: [] }; state.decks.push(d); save(); }
  openDeckId = d.id; renderCards(); openImport(d);
}
// Tägliche Runde: erst Fälliges, dann neue Wörter aus dem Thema, das schon angefangen ist
function kDaily(pool) {
  const items = pool.flatMap((deck) => deck.cards.filter((c) => c.q && c.a).map((card) => ({ deck, card })));
  const due = shuffle(items.filter((x) => kLevel(x.card) && isDue(x.card)));
  const open = [...pool].filter((d) => d.cards.some((c) => !kLevel(c))).sort((a, b) => (kCount(b)[1] + kCount(b)[2] > 0) - (kCount(a)[1] + kCount(a)[2] > 0));
  const fresh = open.flatMap((deck) => deck.cards.filter((c) => !kLevel(c) && c.q && c.a).map((card) => ({ deck, card })));
  let pick = due.slice(0, 7); pick = [...pick, ...fresh.slice(0, 10 - pick.length)]; pick = [...pick, ...due.slice(7)].slice(0, 10);
  if (pick.length < 10) pick = [...pick, ...shuffle(items.filter((x) => !pick.includes(x) && !pick.some((p) => p.card === x.card))).slice(0, 10 - pick.length)];
  kStart(pick, 'mix', 'Vokabeltraining', () => kDaily(pool.map((d) => (d.pack ? packDeck(d) : d))));
}
const K_SUBJ_ICON = { mathe: 'calculator', deutsch: 'book-open', englisch: 'languages', franzoesisch: 'languages', spanisch: 'languages', latein: 'landmark', bio: 'leaf', chemie: 'flask-conical', physik: 'atom', informatik: 'cpu', geschichte: 'hourglass', geo: 'globe', politik: 'vote', religion: 'heart-handshake', kunst: 'palette', sport: 'dumbbell', music: 'music' };
function ktQuiz() {
  const mine = typeof tcSubjects === 'function' ? tcSubjects() : [], rows = Object.entries(FQ_SUBJECTS).filter(([id]) => id !== 'tages');
  const row = ([id, S]) => { const done = S.modes.filter((m) => (fqs.scores[`${id}-${m.id}`] || []).length).length;
    return el('button', { type: 'button', class: 'ui-row', onclick: () => showView(id) }, uiTile(UI_ICONS[K_SUBJ_ICON[id]] ? K_SUBJ_ICON[id] : 'graduation-cap', S.color), el('span', { class: 'ui-row-t' }, el('b', {}, S.title), el('small', {}, `${done} von ${S.modes.length} Quizzen gespielt`)), kChev()); };
  const geo = document.getElementById('view-geo') ? [['geo', null]] : [];
  const any = (id, S) => (S ? row([id, S]) : el('button', { type: 'button', class: 'ui-row', onclick: () => showView('geo') }, uiTile('globe', 'var(--cyan)'), el('span', { class: 'ui-row-t' }, el('b', {}, 'Geografie'), el('small', {}, 'Karten, Hauptstädte, Flaggen')), kChev()));
  const all = [...rows, ...geo].sort((a, b) => (a[1]?.title || 'Geografie').localeCompare(b[1]?.title || 'Geografie', 'de'));
  const a = all.filter(([id]) => mine.includes(id)), b = all.filter(([id]) => !mine.includes(id));
  return [
    el('div', { class: 'ui-group' }, el('button', { type: 'button', class: 'ui-row', onclick: () => tcOpen() }, uiTile('target', 'var(--orange)'), el('span', { class: 'ui-row-t' }, el('b', {}, 'Tages-Challenge'), el('small', {}, tcDoneToday() ? 'Heute geschafft' : '10 Fragen aus deinen Fächern')), kChev())),
    a.length ? el('p', { class: 'ui-label' }, 'Deine Fächer') : null, a.length ? el('div', { class: 'ui-group' }, a.map((x) => any(...x))) : null,
    b.length ? el('p', { class: 'ui-label' }, a.length ? 'Weitere Fächer' : 'Alle Fächer') : null, b.length ? el('div', { class: 'ui-group' }, b.map((x) => any(...x))) : null,
  ].filter(Boolean);
}

/* ---------- Ein Stapel ---------- */
const kSides = (d) => (d.dir === 'ba' ? [d.back || 'Rückseite', d.front || 'Vorderseite'] : [d.front || 'Vorderseite', d.back || 'Rückseite']);
function deckDetail(deck) {
  const n = deck.cards.length, due = deck.cards.filter((c) => isDue(c) && (!deck.pack || kLevel(c))).length, [neu, lern, sitzt] = kCount(deck), lang = kLangOf(deck), all = deck.cards.map((card) => ({ deck, card }));
  const ready = all.filter((x) => x.card.q && x.card.a);
  const again = () => { const d = kDeck(deck.id); return d ? d.cards.map((card) => ({ deck: d, card })) : []; };
  const mode = (id, icon, name, sub, min, color) => el('button', { type: 'button', class: 'k-mode', disabled: ready.length < min, onclick: () => kStart(kPick(all, id), id, deck.name, () => kStart(kPick(again(), id), id, deck.name)) }, uiTile(icon, color), el('span', {}, el('b', {}, name), el('small', {}, ready.length < min ? `ab ${min} Karten` : sub)));
  const dirLabel = kSides(deck).join(' → ');
  const list = el('div', { class: 'ui-group k-list' }), chips = el('div', { class: 'k-langs' });
  const F = { alle: ['Alle', () => true], neu: ['Neu', (c) => kLevel(c) === 0], lernen: ['Am Lernen', (c) => kLevel(c) === 1], sitzt: ['Sitzt', (c) => kLevel(c) === 2] };
  const draw = () => {
    const q = kt.q.trim().toLowerCase(), hit = deck.cards.filter((c) => F[kt.filter][1](c) && (!q || `${c.q} ${c.a}`.toLowerCase().includes(q)));
    chips.replaceChildren(...Object.entries(F).map(([k, [t]]) => el('button', { type: 'button', class: kt.filter === k ? 'active' : '', onclick: () => { kt.filter = k; kt.show = 40; draw(); } }, `${t} ${k === 'alle' ? n : [neu, lern, sitzt][['neu', 'lernen', 'sitzt'].indexOf(k)]}`)));
    list.replaceChildren(...hit.slice(0, kt.show).map((c) => el('div', { class: 'ui-row k-card' },
      el('button', { type: 'button', class: 'k-card-t', disabled: !!deck.pack, 'aria-label': deck.pack ? null : `${c.q} bearbeiten`, onclick: () => editCard(deck, c) }, el('b', {}, c.q || '…'), el('span', {}, c.a || '…')),
      sayBtn(c.q, lang), el('i', { class: `k-dot l${kLevel(c)}`, title: ['Neu', 'Am Lernen', 'Sitzt'][kLevel(c)] }))),
    ...(hit.length > kt.show ? [el('button', { type: 'button', class: 'ui-row k-more', onclick: () => { kt.show += 60; draw(); } }, `Weitere ${hit.length - kt.show} anzeigen`)] : []),
    ...(hit.length ? [] : [el('p', { class: 'k-none muted' }, q ? 'Nichts gefunden.' : 'Hier ist noch keine Karte.')]));
  };
  draw();
  return [
    el('button', { type: 'button', class: 'k-back', onclick: () => { openDeckId = null; renderCards(); } }, uiIcon('chevron-left'), deck.pack ? 'Vokabeln' : 'Alle Stapel'),
    el('div', { class: 'card kd-head' },
      el('h2', {}, deck.name),
      el('p', { class: 'muted small' }, [deck.subject !== deck.name && deck.subject, kPlural(n, deck.pack ? 'Wort' : 'Karte', deck.pack ? 'Wörter' : 'Karten')].filter(Boolean).join(', ')),
      n ? el('div', { class: 'k-prog' }, kBar(deck), el('div', { class: 'k-legend' }, el('span', {}, el('i', { class: 'k-dot l2' }), `${sitzt} ${sitzt === 1 ? 'sitzt' : 'sitzen'}`), el('span', {}, el('i', { class: 'k-dot l1' }), `${lern} am Lernen`), el('span', {}, el('i', { class: 'k-dot l0' }), `${neu} neu`))) : null,
      n ? (due || deck.pack ? el('button', { type: 'button', class: 'btn primary', onclick: () => (deck.pack ? kDaily([deck]) : startLearn([deck], false)) }, deck.pack ? '10 Wörter trainieren' : `${kPlural(due)} lernen`)
        : el('p', { class: 'k-ok' }, uiIcon('circle-check'), 'Für heute alles gelernt. Üben geht trotzdem.'))
        : el('button', { type: 'button', class: 'btn primary', onclick: () => openImport(deck) }, 'Karten hinzufügen')),
    ...(n ? [
      el('p', { class: 'ui-label' }, 'So willst du üben'),
      el('div', { class: 'k-modes' },
        mode('karten', 'layers', 'Umdrehen', 'Karte für Karte', 1, 'var(--indigo)'),
        mode('wahl', 'list-checks', 'Auswählen', 'Vier Antworten', 4, 'var(--blue)'),
        mode('schreiben', 'keyboard', 'Schreiben', 'Selbst eintippen', 1, 'var(--green)'),
        mode('paare', 'puzzle', 'Paare', 'Was gehört zusammen?', 4, 'var(--orange)'),
        kCanSay(lang) ? mode('hoeren', 'headphones', 'Hören', 'Hören und schreiben', 1, 'var(--pink)') : null,
        mode('mix', 'shuffle', 'Testlauf', 'Alles gemischt', 4, 'var(--purple)')),
      el('p', { class: 'ui-label' }, 'Einstellungen'),
      el('div', { class: 'ui-group' },
        el('button', { type: 'button', class: 'ui-row', onclick: () => { deck.dir = deck.dir === 'ba' ? 'ab' : 'ba'; if (!deck.pack) save(); renderCards(); } }, uiTile('repeat', 'var(--teal)'), el('span', { class: 'ui-row-t' }, el('b', {}, 'Richtung'), el('small', {}, dirLabel)), el('span', { class: 'ui-val' }, 'Umdrehen')),
        deck.pack ? el('button', { type: 'button', class: 'ui-row', onclick: () => copyPack(deck) }, uiTile('copy', 'var(--gray)'), el('span', { class: 'ui-row-t' }, el('b', {}, 'Als eigenen Stapel speichern'), el('small', {}, 'Dann kannst du Karten ändern und ergänzen')), kChev()) : [
          el('button', { type: 'button', class: 'ui-row', onclick: () => openImport(deck) }, uiTile('camera', 'var(--blue)'), el('span', { class: 'ui-row-t' }, el('b', {}, 'Karten hinzufügen'), el('small', {}, 'Foto, Liste oder selbst tippen')), kChev()),
          el('button', { type: 'button', class: 'ui-row', onclick: () => openDeck(deck) }, uiTile('pencil', 'var(--gray)'), el('span', { class: 'ui-row-t' }, el('b', {}, 'Stapel bearbeiten')), kChev())]),
      el('p', { class: 'ui-label' }, deck.pack ? 'Alle Wörter' : 'Alle Karten'),
      n > 12 ? el('input', { type: 'search', class: 'k-search', placeholder: 'Suchen', 'aria-label': 'Karten durchsuchen', value: kt.q, oninput: (e) => { kt.q = e.target.value; kt.show = 40; draw(); } }) : null,
      chips, list,
    ].filter(Boolean) : []),
  ];
}
function copyPack(p) {
  const d = { id: uid(), name: p.name, subject: p.subject, front: p.front, back: p.back, dir: p.dir, created: todayIso(), cards: p.cards.map((c) => ({ id: uid(), q: c.q, a: c.a, box: c.box, due: c.due || todayIso(), ...(c.seen ? { seen: 1 } : {}) })) };
  ensureSubject(p.subject); state.decks.push(d); save(); openDeckId = d.id; renderCards(); window.scrollTo(0, 0); toast('Als eigener Stapel gespeichert');
}
// Einzelne Karte ändern
function editCard(deck, c) {
  const q = el('input', { value: c.q, autocomplete: 'off' }), a = el('input', { value: c.a, autocomplete: 'off' });
  const dlg = el('dialog', { class: 'k-dlg' }, el('form', { method: 'dialog', class: 'dlg' }, el('h2', {}, 'Karte bearbeiten'), el('label', {}, deck.front || 'Vorderseite', q), el('label', {}, deck.back || 'Rückseite', a),
    el('div', { class: 'dlg-actions' }, el('button', { value: 'delete', class: 'btn danger-text' }, 'Löschen'), el('span', { class: 'spacer' }), el('button', { value: 'cancel', class: 'btn' }, 'Abbrechen'), el('button', { value: 'save', class: 'btn primary' }, 'Speichern'))));
  setupDialog(dlg, (act) => {
    if (act === 'delete') deck.cards = deck.cards.filter((x) => x !== c);
    else if (act === 'save') { if (!q.value.trim() || !a.value.trim()) { toast('Beide Seiten brauchen einen Text'); return false; } c.q = q.value.trim(); c.a = a.value.trim(); }
    else return;
    save(); renderCards();
  });
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}

/* ---------- Lernrunde ---------- */
const dlgLearn = $('#dlg-learn');
const K_ROUND = 20;
let learn = null;
// Welche Karten kommen in die Übung: erst Unsicheres, dann der Rest
function kPick(items, mode) {
  const ok = shuffle(items.filter((x) => x.card.q && x.card.a)).sort((a, b) => (a.card.box || 0) - (b.card.box || 0));
  return shuffle(ok.slice(0, mode === 'karten' ? K_ROUND : 15));
}
function startLearn(deckList, practice) {
  const get = () => deckList.flatMap((deck) => (practice ? deck.cards : dueCards(deck)).filter((c) => c.q && c.a).map((card) => ({ deck, card })));
  const items = get(); if (!items.length) { toast('Keine Karten zum Lernen'); return; }
  const go = () => { const l = shuffle(get()); if (l.length) kStart(l.slice(0, K_ROUND), 'karten', deckList.length === 1 ? deckList[0].name : 'Alle Stapel', go, () => get().length); };
  go();
}
function startQuiz(deck) {
  const items = deck.cards.filter((c) => c.q && c.a).map((card) => ({ deck, card }));
  if (items.length < 2) { toast('Für ein Quiz brauchst du mindestens 2 Karten'); return; }
  kStart(kPick(items, 'mix'), 'mix', deck.name, () => startQuiz(deck));
}
// again: startet die nächste Runde, left: wie viele danach noch fällig sind
function kStart(items, mode, title, again, left) {
  if (!items.length) { toast('Keine Karten zum Lernen'); return; }
  const queue = items.map((x) => ({ ...x, tries: 0 }));
  learn = { queue, mode, title, again, left, total: queue.length, done: 0, right: 0, wrong: new Map(), flipped: false, undo: null, pairs: null };
  if (mode === 'paare') { const p = []; for (let i = 0; i < queue.length; i += 5) p.push(queue.slice(i, i + 5)); if (p.length > 1 && p[p.length - 1].length < 3) p.pop(); learn.pairs = p; learn.total = p.length; }
  $('#learn-deck').textContent = title;
  if (!dlgLearn.open) dlgLearn.showModal();
  renderLearn();
}
function kHead() { $('#learn-bar').style.width = `${(learn.done / learn.total) * 100}%`; $('#learn-count').textContent = `${learn.done} von ${learn.total}`; }
function renderLearn() {
  if (!learn) return;
  kHead();
  if (learn.mode === 'paare') { if (!learn.pairs.length) return finishLearn(); return kPairs(); }
  if (!learn.queue.length) return finishLearn();
  const it = learn.queue[0];
  if (learn.mode === 'karten' || (learn.mode === 'mix' && !kLevel(it.card) && !it.met)) return kFlip(it);
  kAsk(it);
}
const kFace = (it) => { const rev = it.deck.dir === 'ba', lang = kLangOf(it.deck); return { rev, lang, q: rev ? it.card.a : it.card.q, a: rev ? it.card.q : it.card.a, sides: kSides(it.deck) }; };

// Karte umdrehen, danach wischen oder tippen
function kFlip(it) {
  const stage = $('#learn-stage'), f = kFace(it), meet = learn.mode === 'mix';
  learn.flipped = false;
  const flash = el('div', { class: 'flash', style: `--c:${subjectColor(it.deck.subject)}` },
    el('div', { class: 'face front' }, el('span', { class: 'side' }, meet ? 'Neues Wort' : f.sides[0]), el('div', { class: `word ${f.q.length > 40 ? 'long' : ''}` }, f.q), f.rev ? null : sayBtn(f.q, f.lang)),
    el('div', { class: 'face back' }, el('span', { class: 'side' }, f.sides[1]), el('div', { class: `word ${f.a.length > 40 ? 'long' : ''}` }, f.a), el('div', { class: 'k-small' }, f.q), f.rev ? sayBtn(f.a, f.lang) : null));
  const wrap = el('div', { class: 'flash-wrap', role: 'button', tabindex: '0', 'aria-label': 'Karte umdrehen' }, flash);
  const tap = el('p', { class: 'learn-tap muted center small' }, 'Tippe auf die Karte zum Umdrehen');
  const ans = el('div', { class: 'learn-answer', hidden: true }, meet
    ? el('button', { type: 'button', class: 'btn primary k-wide', onclick: () => { it.met = true; learn.queue.shift(); learn.queue.splice(Math.min(learn.queue.length, 2), 0, it); renderLearn(); } }, 'Gemerkt')
    : [el('button', { type: 'button', class: 'k-ans no', onclick: () => answer(false) }, uiIcon('rotate-ccw'), 'Nochmal'), el('button', { type: 'button', class: 'k-ans yes', onclick: () => answer(true) }, uiIcon('check'), 'Gewusst')]);
  const flip = () => { if (learn.flipped) return; learn.flipped = true; flash.classList.add('flipped'); ans.hidden = false; tap.textContent = meet ? '' : 'Oder wische: links nochmal, rechts gewusst'; buzz?.(5); if (f.rev) kSay(f.a, f.lang); };
  let x0 = null, y0 = 0, dx = 0;
  wrap.addEventListener('click', () => { if (Math.abs(dx) < 8) flip(); });
  wrap.addEventListener('pointerdown', (e) => { dx = 0; if (!learn?.flipped || meet || e.target.closest('.k-say')) return; x0 = e.clientX; y0 = e.clientY; });
  wrap.addEventListener('pointermove', (e) => {
    if (x0 == null) return; dx = e.clientX - x0; if (Math.abs(dx) < 8 || Math.abs(e.clientY - y0) > Math.abs(dx) * 1.6) return;
    try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
    wrap.style.transition = 'none'; wrap.style.transform = `translateX(${dx}px) rotate(${dx / 26}deg)`; wrap.dataset.go = dx > 70 ? 'yes' : dx < -70 ? 'no' : '';
  });
  const up = (e) => {
    if (x0 == null) return; x0 = null; wrap.style.transition = 'transform .22s ease-out, opacity .22s';
    if (e.type === 'pointerup' && Math.abs(dx) > 70) { const yes = dx > 0; wrap.style.transform = `translateX(${yes ? 420 : -420}px) rotate(${yes ? 16 : -16}deg)`; wrap.style.opacity = 0; const cur = learn; setTimeout(() => { if (learn === cur && learn.queue[0] === it) answer(yes); }, 170); }
    else { wrap.style.transform = ''; wrap.dataset.go = ''; }
  };
  wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up);
  stage.replaceChildren(wrap, tap, ans, learn.undo ? el('button', { type: 'button', class: 'k-undo', onclick: kUndo }, uiIcon('rotate-ccw'), 'Letzte Karte zurück') : '');
  if (meet && !f.rev) kSay(f.q, f.lang);
}
// Lernstand einer Karte ändern. Nur fällige Karten rücken weiter, sonst würde Üben die Abstände verfälschen.
function kGrade(c, knew) {
  if (knew) { if (isDue(c)) { c.box = Math.min(5, (c.box || 0) + 1); c.due = iso(addDays(new Date(), CARD_INTERVALS[c.box])); } }
  else { c.box = 0; c.due = todayIso(); }
  c.seen = (c.seen || 0) + 1; kStore(c);
}
function answer(knew) {
  const it = learn.queue[0], c = it.card;
  learn.undo = { queue: [...learn.queue], card: c, was: { box: c.box, due: c.due, seen: c.seen }, tries: it.tries, done: learn.done, right: learn.right, wrong: new Map(learn.wrong) };
  learn.queue.shift(); kGrade(c, knew); buzz?.(knew ? 8 : [12, 30, 12]);
  if (typeof sfx === 'function') sfx(knew ? 'pop' : 'tap');
  if (knew) { learn.done++; if (!it.tries) learn.right++; }
  else { it.tries++; learn.wrong.set(c, it); learn.queue.splice(Math.min(learn.queue.length, 3), 0, it); } // kommt nach ein paar anderen gleich wieder
  track(learn.mode === 'karten' ? 'cards' : 'quiz'); save(); renderLearn();
}
function kUndo() {
  const u = learn.undo; if (!u) return;
  Object.assign(u.card, u.was); kStore(u.card); u.queue[0].tries = u.tries;
  Object.assign(learn, { queue: u.queue, done: u.done, right: u.right, wrong: u.wrong, undo: null }); save(); renderLearn();
}
// Mehrere Bedeutungen, Artikel, Klammern und kleine Tippfehler gelten
function kTyped(given, right) {
  const strip = (t) => String(t).replace(/\([^)]*\)/g, ' ').replace(/(^|\s)[ld]['’]/gi, '$1'), res = [checkAnswer(given, right), checkAnswer(strip(given), strip(right))];
  if (res.includes('right')) return { ok: true };
  return res.includes('almost') ? { ok: true, note: `Fast! Richtig geschrieben: ${right}` } : { ok: false };
}
function kAsk(it) {
  const f = kFace(it), stage = $('#learn-stage'), peers = [...new Set(it.deck.cards.filter((c) => c !== it.card).map((c) => (f.rev ? c.q : c.a)).filter((t) => t && t !== f.a))];
  let kind = learn.mode;
  if (kind === 'mix') kind = fq.pick([...(peers.length >= 3 ? ['wahl', 'wahl', 'wahr'] : []), 'schreiben', 'schreiben', ...(kCanSay(f.lang) ? ['hoeren'] : [])]);
  if (kind === 'wahl' && peers.length < 3) kind = 'schreiben';
  const foreign = it.card.q; let q, label = f.sides.join(' → '), head = f.q;
  if (kind === 'wahl') q = { ans: f.a, opts: fq.mix([f.a, ...fq.mix(peers).slice(0, 3)]) };
  else if (kind === 'wahr') { const t = Math.random() < 0.5; q = { type: 'wahr', ans: t, claim: t ? f.a : fq.pick(peers) }; label = 'Passt das zusammen?'; }
  else if (kind === 'hoeren') { q = { type: 'tippen', ans: foreign, check: (g) => kTyped(g, foreign) }; label = 'Schreib, was du hörst'; head = null; }
  else q = { type: 'tippen', ans: f.a, check: (g) => kTyped(g, f.a) };
  const fb = el('p', { class: 'geo-fb k-fb', 'aria-live': 'polite' }), cur = learn;
  const body = fqBody(q, (ok, node, note) => {
    fb.className = `geo-fb k-fb ${ok ? 'ok' : 'bad'}`;
    fb.textContent = ok ? (note || (kind === 'hoeren' ? `Richtig: ${it.card.a}` : 'Richtig!')) : `Richtig: ${it.card.q} = ${it.card.a}`;
    if (ok && !it.tries && !kLevel(it.card)) fqPop(node, 'Neu gelernt');
    if (kind !== 'hoeren' && (f.rev || !ok)) kSay(foreign, f.lang);
    const next = () => { if (learn === cur && learn.queue[0] === it) { answer(ok); learn && (learn.undo = null); } };
    if (ok) setTimeout(next, note || kind === 'hoeren' ? 1500 : 750);
    else { const b = el('button', { type: 'button', class: 'btn primary qa-next', onclick: next }, 'Weiter'); fb.after(b); }
  });
  stage.replaceChildren(el('div', { class: 'k-q' }, el('span', { class: 'side' }, label), head != null ? el('div', { class: `word ${head.length > 40 ? 'long' : ''}` }, head) : el('button', { type: 'button', class: 'k-listen', 'aria-label': 'Nochmal anhören', onclick: () => kSay(foreign, f.lang) }, uiIcon('headphones')), head != null && !f.rev ? sayBtn(head, f.lang) : null), body, fb);
  if (kind === 'hoeren') setTimeout(() => kSay(foreign, f.lang), 250);
}
function kPairs() {
  const set = learn.pairs[0], seen = new Set(), pairs = [], cur = learn;
  set.forEach(({ card }) => { if (seen.has(`q${card.q}`) || seen.has(`a${card.a}`)) return; seen.add(`q${card.q}`); seen.add(`a${card.a}`); pairs.push([card.q, card.a]); });
  const fb = el('p', { class: 'geo-fb k-fb' });
  const body = fqBody({ type: 'paare', pairs }, (ok, node, note) => {
    learn.done++; if (ok) learn.right++; track('quiz', pairs.length); save(); kHead();
    fb.className = `geo-fb k-fb ${ok ? 'ok' : ''}`; fb.textContent = note || 'Ohne Fehler!';
    setTimeout(() => { if (learn === cur) { learn.pairs.shift(); renderLearn(); } }, 1100);
  });
  $('#learn-stage').replaceChildren(el('p', { class: 'k-center muted' }, 'Tippe an, was zusammengehört'), body, fb);
}
function finishLearn() {
  const l = learn, pct = Math.round((l.right / l.total) * 100), wrong = [...l.wrong.values()], left = l.left ? l.left() : 0;
  if (pct >= 90) setTimeout(() => confetti(40), 200);
  const stats = state.cardStats.date === todayIso() ? state.cardStats : (state.cardStats = { date: todayIso(), sessions: 0 });
  let coins = 0; const n = l.mode === 'paare' ? l.total * 4 : l.total;
  if (n >= 5 && stats.sessions < 3) { stats.sessions++; coins = pct >= 80 ? 8 : 5; }
  const R = 46, C = 2 * Math.PI * R, ring = el('div', { class: 'k-ring' });
  ring.innerHTML = `<svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="${R}" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="55" cy="55" r="${R}" fill="none" stroke="var(--green)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C * pct / 100} ${C}" transform="rotate(-90 55 55)"/></svg>`;
  ring.append(el('b', {}, `${pct} %`));
  $('#learn-stage').replaceChildren(el('div', { class: 'learn-done' }, ring,
    el('h2', {}, pct >= 90 ? 'Das sitzt!' : pct >= 60 ? 'Gut geübt!' : 'Dranbleiben lohnt sich'),
    el('p', { class: 'muted' }, l.mode === 'paare' ? `${l.right} von ${l.total} Runden fast ohne Fehler` : `${l.right} von ${l.total} gleich beim ersten Mal gewusst`),
    wrong.length ? el('div', { class: 'k-miss' }, el('p', { class: 'ui-label' }, 'Schau dir diese noch mal an'), el('div', { class: 'ui-group' }, wrong.slice(0, 8).map(({ card }) => el('div', { class: 'ui-row k-card' }, el('span', { class: 'k-card-t' }, el('b', {}, card.q), el('span', {}, card.a)))))) : null,
    el('div', { class: 'k-end' },
      wrong.length ? el('button', { type: 'button', class: 'btn primary', onclick: () => kStart(wrong, l.mode === 'karten' ? 'karten' : 'schreiben', l.title, l.again, l.left) }, `${kPlural(wrong.length, 'Fehler', 'Fehler')} üben`)
        : left ? el('button', { type: 'button', class: 'btn primary', onclick: l.again }, `Weiter, noch ${kPlural(left)}`) : null,
      l.again && !(left && !wrong.length) && (left || !l.left) ? el('button', { type: 'button', class: 'btn', onclick: l.again }, left ? `Weiter, noch ${kPlural(left)}` : 'Neue Runde') : null,
      el('button', { type: 'button', class: `btn ${wrong.length || left ? '' : 'primary'}`, onclick: () => dlgLearn.close() }, 'Fertig'))));
  save();
  if (coins) setTimeout(() => earn(coins, 'Karten gelernt', l.mode === 'karten' ? 'cards' : 'quiz'), 300);
}
setupDialog(dlgLearn, () => {});
dlgLearn.addEventListener('close', () => { if (dlgLearn.open) return; learn = null; try { speechSynthesis?.cancel(); } catch (e) { /* egal */ } if (currentView === 'cards') renderCards(); });
document.addEventListener('keydown', (e) => {
  if (!learn || !dlgLearn.open || !learn.queue.length || !$('.flash', dlgLearn)) return;
  if ((e.key === ' ' || e.key === 'Enter') && !learn.flipped) { e.preventDefault(); $('.flash-wrap', dlgLearn).click(); return; }
  if (!learn.flipped) return;
  if (learn.mode === 'mix') { if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); $('.k-wide', dlgLearn)?.click(); } }
  else if (e.key === 'ArrowRight' || e.key === 'j') answer(true);
  else if (e.key === 'ArrowLeft' || e.key === 'n') answer(false);
});
