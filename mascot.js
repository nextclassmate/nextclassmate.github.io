/* NextClassmate – Nico, der Dachs, der auf Wunsch unten in der Ecke sitzt.
   Sitzt unten rechts, reagiert auf das, was man macht, und gibt Tipps. Lässt sich ausblenden. */
'use strict';

const FLIX_KEY = 'schulplaner.flix';
const flix = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem(FLIX_KEY)) || {}; } catch (e) { s = {}; } return { on: s.on === true && s.v === 4, side: s.side === 'left' ? 'left' : 'right', lastTalk: 0, pending: null, lastAct: Date.now(), quoteDay: s.quoteDay || '' }; })();
function saveFlix() { localStorage.setItem(FLIX_KEY, JSON.stringify({ v: 4, on: flix.on, side: flix.side, quoteDay: flix.quoteDay })); }
const flixPick = (a) => a[Math.floor(Math.random() * a.length)];

const FLIX_TIPS = {
  today: ['Pack am Abend schon den Ranzen, dann ist der Morgen entspannt. 🎒', 'Hak eine Hausaufgabe ab, das gibt 10 Münzen! Münzen', 'Tipp: Mit ⇄ trägst du Ausfall oder Vertretung ein.', 'Heute schon gelernt? 15 Minuten Fokus reichen schon. ⏱'],
  timetable: ['Tippe auf eine Stunde, um Fach, Lehrer und Farbe festzulegen. 🎨', 'Für Doppelstunden wählst du bei „Länge“ einfach „Block“.', 'Fällt eine Stunde jede zweite Woche aus? Stell „Regulärer Entfall“ ein.'],
  homework: ['Große Aufgabe? Zerleg sie in kleine Schritte. 🧩', 'Mit dem Fokus-Timer lernst du ungestört und sammelst Münzen.', 'Erst das Schwierigste, dann wird der Rest leicht! 💪'],
  cards: ['Kurz und oft lernen ist besser als einmal lang. 🧠', 'Fotografier deine Vokabelliste, ich mache Karten daraus! 📸', 'Was du schon kannst, kommt seltener dran.'],
  grades: ['Eine schlechte Note ist nur ein Datenpunkt, kein Urteil über dich. 🦡', 'Der Notenrechner zeigt dir, was du für dein Ziel brauchst.'],
  klasse: ['Zusammen lernt es sich leichter! 👥', 'Schreib ein Protokoll für Kranke, das gibt 15 Münzen.'],
  calc: ['Bei Gleichungen zeige ich dir auch den Rechenweg. ✏️', 'Im Graph tippst du auf eine Kurve für genaue Werte.', 'Unter „∫ Analysis“ mache ich die ganze Kurvendiskussion für dich.'],
  font: ['Schreib jeden Buchstaben zweimal, dann wirkt deine Schrift natürlicher. ✍️'],
  music: ['Spiel C, E und G nacheinander, dann erkenne ich den Akkord! 🎶', 'In Deutschland heißt der Ton nach A nicht B, sondern H.'],
  any: ['Du machst das super! ⭐', 'Trink mal einen Schluck Wasser. 💧', 'Kleine Pause? Dein Gehirn sagt danke. 🌿', 'Ich bin Nico! Tipp mich an, wenn du einen Tipp willst.'],
};

function flixEl() {
  let w = $('#flix');
  if (w) return w;
  const fox = el('button', { class: 'flix-fox', 'aria-label': 'Nico, dein Lern-Dachs. Tippen für einen Tipp' });
  fox.append(el('span', { class: 'fx-all' }));
  w = el('div', { id: 'flix', class: 'flix', 'aria-live': 'polite' },
    el('div', { class: 'flix-bubble', hidden: true },
      el('span', { class: 'flix-text' }),
      el('button', { class: 'flix-x', 'aria-label': 'Nico ausblenden', title: 'Nico ausblenden', onclick: (e) => { e.stopPropagation(); setFlix(false); toast('Nico ist ausgeblendet. In den Einstellungen holst du ihn zurück.'); } }, '✕')),
    fox);
  if (flix.side === 'left') w.classList.add('left');
  flixDrag(fox, w);
  document.body.append(w);
  flixPose(); new MutationObserver(flixPose).observe(w, { attributes: true, attributeFilter: ['data-mood', 'class'] });
  return w;
}
// Zur Stimmung gehört eine Haltung
const NICO_MOOD = { jump: 'jubelt', cheer: 'jubelt', giggle: 'jubelt', love: 'jubelt', spin: 'jubelt', tip: 'daumen', comfort: 'daumen', think: 'denkt', wow: 'denkt', stretch: 'schlaeft' };
function flixPose() {
  const w = $('#flix'), f = w && $('.flix-fox', w); if (!f) return;
  const pose = w.classList.contains('sleepy') ? 'schlaeft' : NICO_MOOD[w.dataset.mood] || 'hallo';
  if (f.dataset.pose === pose) return;
  f.dataset.pose = pose; $('.fx-all', f).replaceChildren(nicoBild(pose));
}
// Nico lässt sich auf die andere Seite ziehen, falls er mal im Weg ist
function flixDrag(fox, w) {
  let sx = null, moved = false;
  fox.addEventListener('pointerdown', (e) => { sx = e.clientX; moved = false; });
  fox.addEventListener('pointermove', (e) => {
    if (sx == null) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 8) { moved = true; w.style.setProperty('--drag', `${dx}px`); w.classList.add('dragging'); }
  });
  const end = (e) => {
    if (sx == null) return;
    const dx = e.clientX - sx; sx = null;
    w.classList.remove('dragging'); w.style.removeProperty('--drag');
    if (moved && Math.abs(dx) > 60) {
      flix.side = (dx < 0) ? 'left' : 'right'; saveFlix();
      w.classList.toggle('left', flix.side === 'left');
      flixSay(flix.side === 'left' ? 'Hier links ist es auch gemütlich! 🦡' : 'Zurück nach rechts! 🦡', 'wave', { force: true });
    }
  };
  fox.addEventListener('pointerup', end); fox.addEventListener('pointercancel', end);
  fox.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; return; } flixTap(); });
}
function setFlix(on) {
  flix.on = on; saveFlix();
  const t = $('#flix-toggle'); if (t) t.checked = on;
  flixVisible();
}
function flixVisible() {
  const w = flixEl();
  const blocked = !flix.on || document.body.classList.contains('logged-out') || !$('#tutorial')?.hidden || $('#dlg-focus')?.open || !$('#age-gate')?.hidden;
  w.hidden = !!blocked;
  document.body.classList.toggle('has-flix', !blocked);
}
let flixTimer = null;
function flixSay(text, mood = 'happy', { force = false, ms = 4200 } = {}) {
  if (!flix.on) return;
  const now = Date.now();
  // nicht nerven: höchstens alle 8 Sekunden etwas sagen (Reaktionen auf Aktionen dürfen immer)
  if (!force && now - flix.lastTalk < 8000) return;
  flix.lastTalk = now; flix.lastAct = now;
  flixVisible();
  const w = flixEl();
  if (w.hidden) return;
  const b = $('.flix-bubble', w);
  flixType($('.flix-text', w), text);
  b.hidden = false;
  w.dataset.mood = mood; w.classList.remove('sleepy');
  w.classList.remove('react'); void w.offsetWidth; w.classList.add('react');
  clearTimeout(flixTimer);
  flixTimer = setTimeout(() => { b.hidden = true; w.dataset.mood = ''; }, ms + text.length * 22);
}
// Text erscheint Buchstabe für Buchstabe, wie beim Tippen
let flixTypeT = null;
function flixType(node, text) {
  clearInterval(flixTypeT);
  node.setAttribute('aria-label', text);
  const chars = [...text];
  let n = 0;
  const cur = el('span', { class: 'cur' });
  const step = () => {
    n = Math.min(chars.length, n + 2);
    node.replaceChildren(chars.slice(0, n).join(''), ...(n < chars.length ? [cur] : []));
    if (n >= chars.length) clearInterval(flixTypeT);
  };
  step();
  flixTypeT = setInterval(step, 28);
}
// Nachts (22 bis 6 Uhr) schläft Nico und schickt dich ins Bett
function flixNight(d = new Date()) { const h = d.getHours(); return h >= 22 || h < 6; }
const FLIX_BED = ['Psst … es ist schon spät. Zeit fürs Bett! 😴🌙', 'Gähn … Ich schlaf schon fast. Du solltest auch ins Bett! 🛏️', 'Genug für heute! Ausgeschlafen lernt es sich viel besser. 🌙', 'Handy weg und ab ins Bett. Morgen bist du fit! 💤'];
function flixTap() {
  if (flixNight()) { if (typeof buzz === 'function') buzz(6); flix.wasSleepy = false; return flixSay(flixPick(FLIX_BED), 'stretch', { force: true }); }
  const list = [...(FLIX_TIPS[currentView] || []), ...FLIX_TIPS.any];
  if (typeof buzz === 'function') buzz(6);
  const w = $('#flix'), b = $('#flix .flix-bubble');
  if (b && !b.hidden && Date.now() - flix.lastTalk < 600) return;
  flix.taps = (flix.taps || 0) + 1;
  if (flix.wasSleepy) { flix.wasSleepy = false; return flixSay(flixPick(['Huch! Ich war kurz eingenickt. 😳', 'Bin wach, bin wach! 🦡💨']), 'wow', { force: true }); }
  if (flix.taps % 5 === 0) return flixSay(flixPick(['Hihi, das kitzelt! 😆', 'Hey, nicht so doll! 😄', 'Boop! 👃']), 'giggle', { force: true });
  flixSay(flixPick(list), 'tip', { force: true });
}

/* --- Reaktionen auf Aktionen: bestehende Funktionen sanft erweitern --- */
(function hookFlix() {
  const wrap = (name, after) => {
    const orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function (...args) { const r = orig.apply(this, args); try { after(args, r); } catch (e) { /* Nico darf nie stören */ } return r; };
  };
  wrap('toggleHomework', ([id]) => {
    const h = state.homework.find((x) => x.id === id);
    if (h && h.done) {
      const left = state.homework.filter((x) => !x.done).length;
      if (left) flixSay(flixPick(['Abgehakt! Weiter so! 🎉', 'Yes! Eine weniger! ✅', 'Stark gemacht! 💪']), 'jump', { force: true });
      else flixSay('Alles erledigt! Ich bin so stolz auf dich! 🥰', 'love', { force: true });
    }
  });
  wrap('startFocus', ([min]) => { flix.pending = { text: flixPick([`${min} Minuten, du schaffst das! 💪`, 'Handy weg, Kopf an. Los geht’s! 🚀', 'Ich drück dir die Pfoten! 🐾']), mood: 'cheer' }; });
  wrap('addGrade', ([v]) => {
    const scale = gradeScale(), g = goodness(Number(v), scale);
    flix.pending = g >= 0.75 ? { text: flixPick(['Wow, super Note! 🌟', 'Das hast du dir verdient! 🏆']), mood: 'jump' }
      : g >= 0.45 ? { text: 'Solide! Mit etwas Übung wird es noch besser. 👍', mood: 'happy' }
      : { text: flixPick(['Kopf hoch! Eine Note sagt nicht, wer du bist. 🦡💛', 'Nicht schlimm. Schau mit dem Notenrechner, was du brauchst. Wir schaffen das zusammen!']), mood: 'comfort' };
  });
  wrap('buyFreeze', () => flixSay('Serien-Schutz gekauft! Jetzt bist du abgesichert. 🛡️', 'happy', { force: true }));
  wrap('redeemVoucher', (a, r) => { if (r) flixSay('Wow, so viele Münzen! 🤩🪙', 'wow', { force: true }); });
  wrap('commitCalc', () => { if (Math.random() < 0.12) flixSay(flixPick(['Gerechnet! 🧮', 'Mathe-Profi! ➗', 'Hmm, lass mich mitdenken … 🤔']), 'think'); });
  // Nachricht zeigen, sobald ein Fenster (Dialog, Fokus) wieder zu ist
  document.addEventListener('close', () => {
    setTimeout(() => {
      flixVisible();
      if (flix.pending) { const p = flix.pending; flix.pending = null; flixSay(p.text, p.mood, { force: true }); }
    }, 250);
  }, true);
  // Fokus fertig
  const fd = $('#focus-done');
  if (fd) new MutationObserver(() => { if (!fd.hidden) flix.pending = { text: 'Fokus geschafft! Ich bin stolz auf dich! 🎉', mood: 'jump' }; }).observe(fd, { attributes: true, attributeFilter: ['hidden'] });
})();

// Beim Scrollen kurz zur Seite, damit nichts verdeckt wird
let flixScroll = null;
window.addEventListener('scroll', () => {
  const w = $('#flix'); if (!w) return;
  w.classList.add('away');
  clearTimeout(flixScroll); flixScroll = setTimeout(() => w.classList.remove('away'), 900);
}, { passive: true });

// Begrüßung und gelegentlich ein Tipp beim Wechseln der Seite
(function flixStart() {
  flixEl(); flixVisible();
  const origShow = window.showView;
  if (typeof origShow === 'function') {
    window.showView = function (name) {
      const r = origShow.apply(this, arguments);
      flixVisible();
      if (Math.random() < 0.18 && FLIX_TIPS[name]) setTimeout(() => flixSay(flixPick(FLIX_TIPS[name]), 'happy'), 900);
      return r;
    };
  }
  setTimeout(() => {
    const h = new Date().getHours(), n = state.profile?.name;
    const hi = `${h < 11 ? 'Guten Morgen' : h < 17 ? 'Hey' : 'Guten Abend'}${n ? `, ${n}` : ''}! 🦡`;
    const today = new Date().toDateString();
    if (flixNight()) { flixSay(`${n ? `${n}, ` : ''}es ist schon spät. Zeit fürs Bett! Ich schlafe jetzt auch. 😴🌙`, 'stretch', { ms: 5000 }); return; }
    // einmal am Tag sagt Nico den Spruch des Tages
    if (flix.quoteDay !== today && typeof dailyQuote === 'function') {
      flix.quoteDay = today; saveFlix();
      flixSay(`${hi} Mein Spruch für heute: „${dailyQuote()}“`, 'wave', { ms: 6000 });
    } else flixSay(hi, 'wave');
  }, 2500);
  window.addEventListener('pointerdown', (e) => {
    flix.lastAct = Date.now();
    const w = $('#flix'); if (!w || w.hidden) return;
    // Tippen irgendwo anders: Sprechblase sofort weg, damit sie nie im Weg ist
    if (!w.contains(e.target)) { const bb = $('.flix-bubble', w); if (!bb.hidden && Date.now() - flix.lastTalk > 400) { bb.hidden = true; clearTimeout(flixTimer); if (!w.dataset.idle) w.dataset.mood = ''; } }
    if (w.classList.contains('sleepy')) flix.wasSleepy = true;
    w.classList.remove('sleepy');
  }, { passive: true, capture: true });
  // Nach einer Weile ohne Tippen wird Nico müde und schläft ein
  setInterval(() => {
    const w = $('#flix'); if (!w) return;
    w.classList.toggle('sleepy', $('.flix-bubble', w).hidden && (flixNight() || Date.now() - flix.lastAct > 60000));
    w.classList.toggle('night', flixNight());
  }, 5000);
  // Einstellungen: Schalter
  const t = $('#flix-toggle');
  if (t) { t.checked = flix.on; t.addEventListener('change', () => { setFlix(t.checked); if (t.checked) flixSay('Da bin ich wieder! 🦡', 'wave', { force: true }); }); }
  // Login, Tutorial usw. beobachten
  new MutationObserver(flixVisible).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  ['#tutorial', '#age-gate', '#login'].forEach((s) => { const n = $(s); if (n) new MutationObserver(flixVisible).observe(n, { attributes: true, attributeFilter: ['hidden'] }); });
})();

/* --- Passiv-aktiv: Nico macht ab und zu von sich aus etwas, ohne zu stören --- */
const FLIX_IDLE = ['hop', 'hop', 'peek', 'walk', 'scratch'];
let flixScrollAt = 0;
window.addEventListener('scroll', () => { flixScrollAt = Date.now(); }, { passive: true });
function flixBusy(w) {
  return !w || w.hidden || !$('.flix-bubble', w).hidden || w.classList.contains('sleepy') || w.dataset.idle || document.querySelector('dialog[open]') || Date.now() - flixScrollAt < 3000 || document.hidden;
}
function flixIdle(kind) {
  const w = $('#flix');
  if (flixBusy(w)) return;
  kind = kind || flixPick(FLIX_IDLE);
  const fox = $('.flix-fox', w);
  const done = (ms) => setTimeout(() => { delete w.dataset.idle; if ($('.flix-bubble', w).hidden) w.dataset.mood = ''; w.classList.remove('react'); }, ms);
  w.dataset.idle = kind;
  if (kind === 'walk') {
    // läuft unten zur anderen Seite (hinter der Tab-Leiste vorbei, also über keinem Inhalt)
    const toLeft = !w.classList.contains('left');
    const dist = window.innerWidth - fox.offsetWidth - 16;
    w.classList.add('walking', toLeft ? 'walk-l' : 'walk-r');
    fox.style.transition = 'transform 2.6s cubic-bezier(.45,.05,.55,.95)';
    fox.style.transform = `translateX(${toLeft ? -dist : dist}px)`;
    setTimeout(() => {
      fox.style.transition = 'none'; fox.style.transform = '';
      w.classList.toggle('left', toLeft); flix.side = toLeft ? 'left' : 'right'; saveFlix();
      w.classList.remove('walking', 'walk-l', 'walk-r');
      void fox.offsetWidth; fox.style.transition = '';
      w.dataset.mood = 'wave'; done(1600);
    }, 2650);
    return;
  }
  if (kind === 'peek') {
    // duckt sich hinter die Tab-Leiste und schaut dann wieder hervor
    w.classList.add('peek');
    setTimeout(() => { w.classList.remove('peek'); w.dataset.mood = 'wow'; w.classList.add('react'); }, 2200);
    done(3300);
    return;
  }
  const map = { hop: 'happy', scratch: 'think' };
  w.dataset.mood = map[kind];
  w.classList.remove('react'); void w.offsetWidth; w.classList.add('react');
  done(1900);
}
(function flixIdleLoop() {
  const next = () => setTimeout(() => { try { flixIdle(); } catch (e) { /* nie stören */ } next(); }, 18000 + Math.random() * 22000);
  next();
})();

/* ---------- Nicos Pullover: Farben mit Münzen kaufen und wechseln ---------- */
// Mützen und Brillen gab es nur für den alten Fuchs. Wer welche gekauft hat, bekommt die Münzen einmal zurück.
const NICO_TAUSCH = 'NICO-TAUSCH', FLIX_PREISE = { muetze: 60, cap: 60, party: 70, kopfhoerer: 120, zauber: 150, krone: 250, sonne: 80, nerd: 50, herz: 90, fliege: 40, schal: 50, medaille: 100, pirat: 140, wikinger: 160, doktor: 200, blumen: 90, einhorn: 180, schein: 300, ski: 110, monokel: 120, klappe: 70, sterne: 130, dreid: 90, krawatte: 60, kette: 150, bandana: 50, umhang: 180, fluegel: 250, jetpack: 220, ranzen: 80, stift: 40, buch: 60, stab: 170, ball: 70, eis: 50, pokal: 300 };
function flixGear() {
  const r = (typeof state !== 'undefined' && state.rewards) || {};
  if (!Array.isArray(r.flixOwned)) r.flixOwned = [];
  if (!r.flixWear || typeof r.flixWear !== 'object') r.flixWear = {};
  return r;
}
function nicoTausch() {
  const r = flixGear();
  if (!Array.isArray(r.redeemed) || r.redeemed.includes(NICO_TAUSCH)) return;
  const n = [...new Set(r.flixOwned)].reduce((x, id) => x + (FLIX_PREISE[id] || 0), 0);
  if (!n) return;
  r.redeemed.push(NICO_TAUSCH); r.coins += n; save(); renderCoins?.();
  toast?.(`Flix ist in Rente. Für seine Mützen und Brillen bekommst du ${n} Münzen zurück.`);
}
function flixRedress() { const f = document.querySelector('#flix .flix-fox'); if (f) { delete f.dataset.pose; flixPose(); } }
let nicoProbe = null; // Farbe, die gerade nur anprobiert wird
function flixShopCard() {
  const r = flixGear(), an = nicoPulli(), zeigt = nicoProbe || an, meins = (p) => !p.price || r.flixOwned.includes(p.id), fehlt = zeigt.price - r.coins;
  const nimm = (p) => { r.flixWear.pulli = p.id; nicoProbe = null; save(); flixRedress(); renderFlixShop(); };
  return el('div', { class: 'card nico-shop' }, nicoBild('hallo', { pulli: zeigt, alt: `Nico im Pullover, Farbe ${zeigt.name}` }),
    el('div', {}, el('h2', {}, 'Nicos Pullover'), el('p', { class: 'muted' }, 'Nico ist der Dachs, der dich durch die App begleitet. Such ihm eine Farbe aus.'),
      el('div', { class: 'nico-farben', role: 'group', 'aria-label': 'Farbe' }, NICO_PULLI.map((p) => el('button', { type: 'button', class: p === zeigt ? 'on' : '', 'aria-pressed': String(p === zeigt), onclick: () => { if (meins(p)) return nimm(p); nicoProbe = p; renderFlixShop(); } },
        el('i', { style: `background:${p.c}` }), el('span', {}, p.name), el('small', {}, p === an ? 'trägt er' : meins(p) ? 'gehört dir' : `${p.price} Münzen`)))),
      nicoProbe && el('div', { class: 'nc-btns' }, el('button', { class: 'btn primary', type: 'button', disabled: fehlt > 0, onclick: () => { const p = nicoProbe; if (!spend(p.price, `Pullover in ${p.name}`)) return; r.flixOwned.push(p.id); nimm(p); renderCoins?.(); } }, fehlt > 0 ? `Dir fehlen ${fehlt} Münzen` : `Für ${zeigt.price} Münzen kaufen`),
        el('button', { class: 'btn', type: 'button', onclick: () => { nicoProbe = null; renderFlixShop(); } }, 'Zurück'))));
}
function renderFlixShop() { const b = document.getElementById('flix-shop'); if (b) b.replaceChildren(flixShopCard()); }
(function hookFlixShop() {
  if (typeof renderRewards !== 'function') return;
  const orig = renderRewards;
  window.renderRewards = renderRewards = function (...a) { nicoTausch(); const r = orig.apply(this, a); try { renderFlixShop(); } catch (e) { console.error(e); } return r; };
  const sv = showView;
  window.showView = showView = function (name, ...a) { if (name !== 'rewards') nicoProbe = null; return sv.call(this, name, ...a); };
})();
