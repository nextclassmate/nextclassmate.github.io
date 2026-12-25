/* Geografie 2: Bereiche der Geografie-Seite und der Europa-Sprint. Kartenspiel, Weltreise, Pin und Entdecken stehen in geo3.js */

const geo2C = (id) => GEO_EU.countries.find((c) => c.id === id);
const geo2Put = (node, ...kids) => node.replaceChildren(...kids.filter((k) => k != null && k !== false));
const geo2Best = (k) => Number(localStorage.getItem(`schulplaner.geo2.${k}`) || 0);
const geo2SetBest = (k, v) => { if (v > geo2Best(k)) localStorage.setItem(`schulplaner.geo2.${k}`, String(v)); };
const geo2Flag = (c) => { const a2 = typeof geoEuA2 === 'function' ? geoEuA2(c) : null; return a2 ? geoFlag(a2) : '🏳️'; };

// Karte mit Zoom; marks = { ok: [ids], bad: [ids], hi: [ids], label: [ids] }
function geo2Map(onTap, getMarks) {
  const box = el('div', { class: 'geo-map-wrap geo2-map' });
  const zoomBtns = el('div', { class: 'geo-zoom' },
    el('button', { class: 'icon-btn', 'aria-label': 'Vergrößern', onclick: (e) => { e.stopPropagation(); geo.zoom = Math.min(6, geo.zoom * 1.5); draw(); } }, '＋'),
    el('button', { class: 'icon-btn', 'aria-label': 'Verkleinern', onclick: (e) => { e.stopPropagation(); geo.zoom = Math.max(1, geo.zoom / 1.5); if (geo.zoom === 1) geo.cx = geo.cy = null; draw(); } }, '－'));
  const draw = () => {
    const m = getMarks() || {};
    box.innerHTML = geoMapSvg({});
    const svg = box.querySelector('svg');
    for (const [cls, ids] of Object.entries(m)) if (cls !== 'label') (ids || []).forEach((id) => svg.querySelectorAll(`[data-id="${CSS.escape(id)}"]`).forEach((n) => n.classList.add(cls)));
    for (const id of m.label || []) { const c = geo2C(id); if (c) { const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('x', c.cx); t.setAttribute('y', c.cy); t.setAttribute('class', 'geo-label'); t.style.fontSize = `${14 / Math.sqrt(geo.zoom)}px`; t.textContent = c.de; svg.append(t); } }
    box.append(zoomBtns);
  };
  box.addEventListener('click', (e) => { const id = e.target?.dataset?.id; if (id) onTap(id); });
  geoPan(box, draw);
  draw();
  return { box, draw };
}
const geo2ResetZoom = () => { geo.zoom = 1; geo.cx = geo.cy = null; };

/* --- ⏱️ Sprint: 60 Sekunden so viele Länder wie möglich --- */
const gsp = { kind: localStorage.getItem('schulplaner.geo2.sprintKind') || 'land', on: false, end: 0, score: 0, miss: 0, q: null, last: [], timer: null, done: false, flash: null };
const geo2SprintPool = () => GEO_EU.countries.filter((c) => c.area >= 30);
function geo2SprintNext() { const pool = geo2SprintPool().filter((c) => !gsp.last.includes(c.id)); gsp.q = pool[Math.floor(Math.random() * pool.length)]; gsp.last.push(gsp.q.id); if (gsp.last.length > 15) gsp.last.shift(); }
function geo2SprintCard() {
  const card = el('div', { class: 'card nq-card geo2-card' });
  const stop = () => { clearInterval(gsp.timer); gsp.timer = null; };
  const finish = () => {
    stop(); gsp.on = false; gsp.done = true;
    const k = `sprint-${gsp.kind}`; const rec = gsp.score > geo2Best(k); geo2SetBest(k, gsp.score);
    const t = gsp.score >= 15 ? 3 : gsp.score >= 10 ? 2 : gsp.score >= 6 ? 1 : 0;
    if (t && typeof earnTrophy === 'function') earnTrophy(t, 'Europa-Sprint');
    if (typeof earn === 'function') earn(gsp.score >= 10 ? 5 : 2, `Europa-Sprint: ${gsp.score} Länder`, null);
    if (rec && gsp.score >= 5) confetti?.(70);
    gsp.trophies = t; gsp.rec = rec;
    draw();
  };
  let map, timeEl, promptEl;
  const draw = () => {
    const kinds = el('div', { class: 'segmented small-seg' }, [['land', 'Länder'], ['cap', 'Hauptstädte']].map(([k, n]) => el('button', { class: gsp.kind === k ? 'active' : '', onclick: () => { if (gsp.on) return; gsp.kind = k; localStorage.setItem('schulplaner.geo2.sprintKind', k); gsp.done = false; draw(); } }, n)));
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '⏱️ Europa-Sprint'), kinds);
    const k = `sprint-${gsp.kind}`;
    if (!gsp.on) {
      geo2Put(card, head,
        gsp.done ? el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, String(gsp.score), el('span', {}, ' Länder')), el('p', {}, gsp.rec ? '🏆 Neuer Rekord!' : `Rekord: ${geo2Best(k)}`), gsp.miss ? el('p', { class: 'muted small' }, `${gsp.miss} daneben getippt`) : null,
          !MIT_LOHN ? null : gsp.trophies ? el('p', { class: 'fq-troph' }, `+${gsp.trophies} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Ab 6 Ländern gibt es 🏆.'))
          : el('p', { class: 'muted small' }, gsp.kind === 'land' ? 'Du hast 60 Sekunden. Tippe so viele gesuchte Länder an wie möglich!' : 'Du hast 60 Sekunden. Du siehst eine Hauptstadt und tippst das passende Land an.'),
        el('div', { class: 'ear-play' }, el('button', { class: 'btn primary', onclick: () => { geo2ResetZoom(); gsp.on = true; gsp.done = false; gsp.score = 0; gsp.miss = 0; gsp.last = []; gsp.end = Date.now() + 60000; gsp.flash = null; geo2SprintNext(); draw(); gsp.timer = setInterval(tick, 200); } }, gsp.done ? '↻ Nochmal' : '▶ Los geht’s'),
          el('span', { class: 'muted small' }, `🏆 Rekord ${geo2Best(k)}`)));
      return;
    }
    timeEl = el('b', { class: 'geo2-time' }); promptEl = el('div', { class: 'geo2-prompt' });
    map = geo2Map(tap, () => gsp.flash || {});
    geo2Put(card, head, el('div', { class: 'row gap geo2-bar' }, promptEl, timeEl, el('b', { class: 'geo2-score' }, `✓ ${gsp.score}`)), map.box);
    renderPrompt(); tick();
  };
  const renderPrompt = () => { if (promptEl) promptEl.textContent = gsp.kind === 'land' ? `Finde: ${gsp.q.de}` : `Hauptstadt: ${gsp.q.cap}`; };
  const tick = () => {
    if (!card.isConnected) { stop(); gsp.on = false; return; }
    const left = Math.max(0, Math.ceil((gsp.end - Date.now()) / 1000));
    if (timeEl) { timeEl.textContent = `⏱ ${left}s`; timeEl.classList.toggle('low', left <= 10); }
    if (left <= 0) finish();
  };
  let busy = false;
  function tap(id) {
    if (!gsp.on || busy) return;
    const ok = id === gsp.q.id;
    if (ok) { gsp.score++; buzz?.(6); gsp.flash = { ok: [id] }; } else { gsp.miss++; buzz?.([15, 30, 15]); gsp.flash = { bad: [id], ok: [gsp.q.id], label: [gsp.q.id] }; }
    map.draw(); card.querySelector('.geo2-score').textContent = `✓ ${gsp.score}`;
    busy = true;
    setTimeout(() => { busy = false; if (!gsp.on) return; gsp.flash = null; geo2SprintNext(); renderPrompt(); map.draw(); }, ok ? 350 : 1100);
  }
  draw();
  return card;
}

/* --- Bereiche in der Geografie-Seite --- */
// geo3.js ergänzt hier weitere Bereiche
const GEO2_TABS = [['quiz', '🎯 Quiz'], ['sprint', '⏱️ Sprint']];
const GEO2_MAKE = { sprint: () => geo2SprintCard() };
let geo2Tab = localStorage.getItem('schulplaner.geotab') || 'karte', geo2Force = false;
(() => {
  if (typeof renderGeografie !== 'function') return;
  const orig = renderGeografie;
  renderGeografie = function (...a) {
    if (!geo2Force && geo2Tab !== 'quiz' && !geo.mode && $('#geo-main .geo2-card')) return;
    geo2Force = false;
    if (!GEO2_TABS.some(([k]) => k === geo2Tab)) geo2Tab = 'karte' in GEO2_MAKE ? 'karte' : 'quiz';
    const res = orig.apply(this, a);
    if (geo.mode || typeof GEO_EU === 'undefined') return res;
    const box = $('#geo-main'); if (!box) return res;
    const intro = box.querySelector('.geo-intro');
    const tabs = el('div', { class: 'segmented mus-tabs en-tabs geo3-tabs', role: 'tablist' }, GEO2_TABS.map(([k, n, ic]) => el('button', { role: 'tab', class: geo2Tab === k ? 'active' : '', 'aria-selected': geo2Tab === k ? 'true' : 'false', onclick: () => {
      if (geo2Tab === k) return; geo2Tab = k; localStorage.setItem('schulplaner.geotab', k); clearInterval(gsp.timer); gsp.on = false; geo2ResetZoom(); geo2Force = true; renderGeografie();
    } }, el('span', { class: 'en-ti' }, ic && typeof uiIcon === 'function' ? uiIcon(ic) : n.split(' ')[0]), el('span', { class: 'en-tl' }, ic ? n : n.split(' ').slice(1).join(' ')))));
    if (intro) intro.after(tabs); else box.prepend(tabs);
    const act = tabs.querySelector('.active'); if (act) tabs.scrollLeft = act.offsetLeft - tabs.clientWidth / 2 + act.offsetWidth / 2;
    if (geo2Tab !== 'quiz') {
      [...box.children].forEach((c) => { if (c !== intro && c !== tabs) c.hidden = true; });
      geo2ResetZoom();
      const make = GEO2_MAKE[geo2Tab];
      if (make) box.append(make());
    }
    return res;
  };
})();
