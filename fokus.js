/* NextClassmate – Fokus-Timer: Zeit einstellen, Aufgabe wählen, Runden mit Pausen.
   Wird vor app.js geladen; die Funktionen laufen erst, wenn app.js fertig ist. */
'use strict';

const FOCUS_KEY = 'schulplaner.focus', FOCUS_WAHL = 'schulplaner.fokusWahl', FOCUS_PAUSE = 5;
// Münzen für eine Runde: die höchste Stufe, die erreicht ist
const fokusCoins = (min) => (min >= 45 ? 60 : min >= 25 ? 30 : min >= 15 ? 15 : 5);
const fokusLaden = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
let fokusTick = null, fokusWach = null, fokusStopp = 0;

/* ---------- Einstellen ---------- */
const fokusW = { min: 25, runden: 1, hw: null, text: '', optik: 'finster' };
function openFocusPicker() { showView('fokus'); }
function fokusMerken() { localStorage.setItem(FOCUS_WAHL, JSON.stringify({ min: fokusW.min, runden: fokusW.runden, optik: fokusW.optik })); }
function renderFokus() {
  const box = $('#fokus-main'); if (box.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  const alt = fokusLaden(FOCUS_WAHL); if (alt) { fokusW.min = Math.min(90, Math.max(5, Number(alt.min) || 25)); fokusW.runden = Math.min(4, Math.max(1, Number(alt.runden) || 1)); fokusW.optik = foArt(alt.optik); }
  const offen = state.homework.filter((h) => !h.done).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 4);
  if (!offen.some((h) => h.id === fokusW.hw)) fokusW.hw = null;
  const set = (o) => { Object.assign(fokusW, o); fokusMerken(); renderFokus(); buzz(5); };
  const zahl = el('b', {}, fokusW.min), info = el('p', { class: 'fk-info' });
  const text = () => {
    const ges = fokusW.min * fokusW.runden + FOCUS_PAUSE * (fokusW.runden - 1), ende = new Date(Date.now() + ges * 60000);
    info.textContent = `Fertig um ${ende.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr${MIT_LOHN ? `, du bekommst ${fokusCoins(fokusW.min) * fokusW.runden} Münzen` : ''}.`;
  };
  const regler = el('input', { type: 'range', min: 5, max: 90, step: 5, value: fokusW.min, 'aria-label': 'Länge in Minuten', style: `--p:${(fokusW.min - 5) / 0.85}%`,
    oninput: (e) => { fokusW.min = Number(e.target.value); zahl.textContent = fokusW.min; e.target.style.setProperty('--p', `${(fokusW.min - 5) / 0.85}%`); $$('.fk-vor button', box).forEach((b) => b.classList.toggle('active', Number(b.dataset.m) === fokusW.min)); text(); }, onchange: fokusMerken });
  const wahl = (t, on, go, sub) => el('button', { type: 'button', class: `fk-was ${on ? 'on' : ''}`, 'aria-pressed': String(on), onclick: go }, el('b', {}, t), sub && el('span', {}, sub));
  const eigen = el('input', { type: 'text', maxlength: 60, value: fokusW.text, placeholder: 'Oder selbst eintippen', 'aria-label': 'Woran arbeitest du?', oninput: (e) => { fokusW.text = e.target.value; if (fokusW.text && fokusW.hw) { fokusW.hw = null; $$('.fk-was', box).forEach((b) => b.classList.remove('on')); } } });
  text();
  box.replaceChildren(el('div', { class: 'fk' },
    el('div', { class: 'fk-a' },
      el('div', { class: 'fk-zeit' }, el('button', { type: 'button', class: 'nc-icon', 'aria-label': '5 Minuten weniger', disabled: fokusW.min <= 5, onclick: () => set({ min: fokusW.min - 5 }) }, uiIcon('minus')), el('div', {}, zahl, el('span', {}, 'Minuten')), el('button', { type: 'button', class: 'nc-icon', 'aria-label': '5 Minuten mehr', disabled: fokusW.min >= 90, onclick: () => set({ min: fokusW.min + 5 }) }, uiIcon('plus'))),
      regler,
      el('div', { class: 'fk-vor', role: 'group', 'aria-label': 'Schnellauswahl' }, [10, 15, 25, 45, 60].map((m) => el('button', { type: 'button', 'data-m': m, class: fokusW.min === m ? 'active' : '', onclick: () => set({ min: m }) }, m))),
      el('h2', {}, 'Wie viele Runden?'),
      el('div', { class: 'fk-vor', role: 'group', 'aria-label': 'Runden' }, [1, 2, 3, 4].map((n) => el('button', { type: 'button', class: fokusW.runden === n ? 'active' : '', onclick: () => set({ runden: n }) }, n))),
      fokusW.runden > 1 && el('p', { class: 'muted small' }, `Dazwischen sind je ${FOCUS_PAUSE} Minuten Pause.`),
      el('h2', {}, 'Bild'),
      el('div', { class: 'fk-optiken', role: 'group', 'aria-label': 'Bild' }, FO_ARTEN.map(([k, n]) => el('button', { type: 'button', class: fokusW.optik === k ? 'active' : '', 'aria-pressed': String(fokusW.optik === k), onclick: () => set({ optik: k }) }, el('img', { src: `img/fokus/${k}-klein.webp`, alt: '', width: 240, height: 300 }), el('span', {}, n))), MIT_PREMIUM && pmSzenenKnopf()),
      el('button', { type: 'button', class: 'btn primary fk-los', onclick: () => startFocus(fokusW.min, true) }, uiIcon('play'), 'Starten'), info),
    el('div', { class: 'fk-b' },
      el('h2', {}, 'Woran arbeitest du?'),
      el('div', { class: 'fk-liste' }, offen.map((h) => wahl(h.text || 'Hausaufgabe', fokusW.hw === h.id, () => { fokusW.hw = fokusW.hw === h.id ? null : h.id; fokusW.text = ''; renderFokus(); }, h.subject)), eigen),
      fokusWoche())));
}
function fokusWoche() {
  const mo = addDays(new Date(), -weekdayIndex(new Date())), tage = Array.from({ length: 7 }, (_, i) => iso(addDays(mo, i))), w = tage.map((d) => state.stats[d]?.focusMin || 0), max = Math.max(30, ...w), sum = w.reduce((a, b) => a + b, 0);
  return el('div', { class: 'fk-woche' }, el('div', { class: 'ui-head' }, el('h2', {}, 'Diese Woche'), el('b', {}, sum ? fmtDuration(sum) : 'Noch nichts')),
    el('div', { class: 'fk-balken', role: 'img', 'aria-label': `Diese Woche ${sum} Minuten konzentriert` }, w.map((n, i) => el('div', { class: tage[i] === todayIso() ? 'heute' : '' }, el('span', {}, n || ''), el('i', { style: `height:${n ? Math.max(6, 72 * n / max) : 3}px` }), el('small', {}, DAY_SHORT[i] || ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][i])))));
}

/* ---------- Läuft ---------- */
function startFocus(min, plan = false) {
  const h = plan && fokusW.hw && state.homework.find((x) => x.id === fokusW.hw);
  const f = { min, end: Date.now() + min * 60000, phase: 'fokus', runde: 1, runden: plan ? fokusW.runden : 1, hw: h ? h.id : null, optik: foArt(fokusLaden(FOCUS_WAHL)?.optik || fokusW.optik), was: h ? `${h.subject ? `${h.subject}: ` : ''}${h.text || 'Hausaufgabe'}` : plan ? fokusW.text.trim() : '' };
  localStorage.setItem(FOCUS_KEY, JSON.stringify(f)); showFocus();
}
const fokusRest = (f) => Math.max(0, f.halt != null ? f.halt : f.end - Date.now());
async function fokusLicht(an) { try { if (an && !fokusWach) { fokusWach = await navigator.wakeLock?.request('screen'); fokusWach?.addEventListener('release', () => { fokusWach = null; }); } else if (!an) { await fokusWach?.release(); fokusWach = null; } } catch (e) { fokusWach = null; } }
function showFocus() {
  const f = fokusLaden(FOCUS_KEY), dlg = $('#dlg-focus'); if (!f || !f.min) return;
  f.phase = f.phase || 'fokus'; f.runde = f.runde || 1; f.runden = f.runden || 1; f.optik = foArt(f.optik);
  if (!dlg.open) { dlg.showModal(); $('#fk-r-pause').focus(); renderSoundPicker(); if (f.halt == null) startSound(localStorage.getItem(SOUND_KEY) || 'none'); }
  const pause = f.phase === 'pause', total = (pause ? FOCUS_PAUSE : f.min) * 60000, halt = f.halt != null;
  dlg.classList.toggle('pause', pause); dlg.classList.toggle('halt', halt); fokusStopp = 0;
  $('#fk-r-phase').textContent = halt ? 'Angehalten' : pause ? 'Pause' : f.runden > 1 ? `Runde ${f.runde} von ${f.runden}` : 'Fokus';
  $('#fk-r-task').textContent = pause ? 'Steh kurz auf und trink etwas.' : f.was || '';
  $('#fk-r-pause').replaceChildren(uiIcon(halt ? 'play' : 'pause'), halt ? 'Weiter' : 'Anhalten');
  $('#fk-r-stop').textContent = pause ? 'Pause überspringen' : 'Beenden';
  $('#fk-r-end').textContent = halt ? '' : `bis ${new Date(f.end).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr`;
  $('#fk-r-dots').replaceChildren(...(f.runden > 1 ? Array.from({ length: f.runden }, (_, i) => el('i', { class: i < f.runde - 1 || (pause && i < f.runde) ? 'voll' : i === f.runde - 1 ? 'jetzt' : '' })) : []));
  if (dlg.dataset.optik !== f.optik) { dlg.dataset.optik = f.optik; dlg.classList.add('ohne-gl'); }
  foStart(dlg, f.optik, !halt, () => 1 - fokusRest(f) / total);
  fokusLicht(!halt); clearInterval(fokusTick);
  const tick = () => {
    const left = fokusRest(f), s = Math.ceil(left / 1000);
    $('#focus-time').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    const vorbei = 1 - left / total; $('#fk-r-bar').style.strokeDashoffset = String(1000 * vorbei); dlg.style.setProperty('--vorbei', `${100 * vorbei}%`);
    if (left <= 0) { clearInterval(fokusTick); fokusWeiter(f); }
  };
  tick(); if (!halt && fokusRest(f) > 0) fokusTick = setInterval(tick, 250);
}
// Eine Phase ist vorbei: gutschreiben, dann Pause, nächste Runde oder Schluss
function fokusWeiter(f) {
  if (f.phase === 'pause') { fokusNeu(f, { phase: 'fokus', runde: f.runde + 1, end: Date.now() + f.min * 60000 }); if (typeof sfx === 'function') sfx('win'); return; }
  state.rewards.focusMinutes += f.min; track('focusMin', f.min); buzz?.([30, 60, 30]); if (typeof sfx === 'function') sfx('win');
  if (f.runde < f.runden) { fokusNeu(f, { phase: 'pause', end: Date.now() + FOCUS_PAUSE * 60000 }); earn(fokusCoins(f.min), `${f.min} Min. Fokus geschafft`, 'focus'); return; }
  localStorage.removeItem(FOCUS_KEY); fokusZu(); earn(fokusCoins(f.min), `${f.min} Min. Fokus geschafft`, 'focus'); render(); fokusFertig(f);
}
function fokusNeu(f, o) { const n = { ...f, ...o }; delete n.halt; localStorage.setItem(FOCUS_KEY, JSON.stringify(n)); showFocus(); }
function fokusZu() { clearInterval(fokusTick); foStopp(); fokusLicht(false); const d = $('#dlg-focus'); if (d.open) d.close(); }
function fokusFertig(f) {
  const h = f.hw && state.homework.find((x) => x.id === f.hw && !x.done), dlg = el('dialog', { class: 'fk-fertig' }), zu = () => dlg.close();
  dlg.append(el('div', { class: 'dlg' }, el('h2', {}, 'Geschafft'), el('p', {}, `Du hast ${fmtDuration(f.min * f.runden)} konzentriert gearbeitet${f.was && !h ? `: ${f.was}` : ''}.`),
    h && el('p', { class: 'muted' }, `Ist „${h.text || 'die Hausaufgabe'}“ fertig?`),
    el('div', { class: 'dlg-actions' }, el('span', { class: 'spacer' }), el('button', { class: `btn ${h ? '' : 'primary'}`, type: 'button', onclick: zu }, h ? 'Noch nicht' : 'Fertig'), h && el('button', { class: 'btn primary', type: 'button', onclick: () => { zu(); toggleHomework(h.id); } }, 'Ja, abhaken'))));
  dlg.addEventListener('close', () => dlg.remove()); document.body.append(dlg); dlg.showModal();
}
document.addEventListener('DOMContentLoaded', () => {
  const dlg = $('#dlg-focus');
  dlg.addEventListener('cancel', (e) => e.preventDefault());
  $('form', dlg).addEventListener('submit', (e) => e.preventDefault());
  $('#fk-r-pause').addEventListener('click', () => {
    const f = fokusLaden(FOCUS_KEY); if (!f) return;
    if (f.halt != null) { f.end = Date.now() + f.halt; delete f.halt; startSound(localStorage.getItem(SOUND_KEY) || 'none'); } else { f.halt = fokusRest(f); stopSound(); }
    localStorage.setItem(FOCUS_KEY, JSON.stringify(f)); showFocus();
  });
  $('#fk-r-stop').addEventListener('click', () => {
    const f = fokusLaden(FOCUS_KEY); if (!f) return fokusZu();
    if (f.phase === 'pause') return fokusWeiter(f);
    if (Date.now() - fokusStopp > 4000) { fokusStopp = Date.now(); $('#fk-r-stop').textContent = 'Wirklich beenden?'; setTimeout(() => { if ($('#fk-r-stop').textContent === 'Wirklich beenden?') $('#fk-r-stop').textContent = 'Beenden'; }, 4000); return; }
    localStorage.removeItem(FOCUS_KEY); fokusZu(); toast('Timer beendet');
  });
  $('#fk-r-optik').addEventListener('click', () => {
    const f = fokusLaden(FOCUS_KEY); if (!f) return; const i = FO_ARTEN.findIndex(([k]) => k === f.optik);
    f.optik = fokusW.optik = FO_ARTEN[(Math.max(0, i) + 1) % FO_ARTEN.length][0]; localStorage.setItem(FOCUS_KEY, JSON.stringify(f)); fokusMerken(); showFocus();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && dlg.open) showFocus(); });
  addEventListener('resize', () => { if (dlg.open) showFocus(); });
  showFocus(); // läuft noch ein Timer, zum Beispiel nach dem Neuladen?
});
