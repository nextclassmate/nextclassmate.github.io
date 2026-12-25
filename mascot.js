/* NextClassmate – Nicos Pullover: Farben für die Spielfigur, mit Münzen gekauft. Steht bei den Spielen. */
'use strict';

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
let nicoProbe = null; // Farbe, die gerade nur anprobiert wird
function flixShopCard() {
  const r = flixGear(), an = nicoPulli(), zeigt = nicoProbe || an, meins = (p) => !MIT_LOHN || !p.price || r.flixOwned.includes(p.id), fehlt = zeigt.price - r.coins;
  const nimm = (p) => { r.flixWear.pulli = p.id; nicoProbe = null; save(); renderFlixShop(); };
  return el('div', { class: 'card nico-shop' }, nicoBild('hallo', { pulli: zeigt, alt: `Nico im Pullover, Farbe ${zeigt.name}` }),
    el('div', {}, el('h2', {}, 'Nicos Pullover'), el('p', { class: 'muted' }, 'Nico ist deine Spielfigur. Such ihm eine Farbe aus.'),
      el('div', { class: 'nico-farben', role: 'group', 'aria-label': 'Farbe' }, NICO_PULLI.map((p) => el('button', { type: 'button', class: p === zeigt ? 'on' : '', 'aria-pressed': String(p === zeigt), onclick: () => { if (meins(p)) return nimm(p); nicoProbe = p; renderFlixShop(); } },
        el('i', { style: `background:${p.c}` }), el('span', {}, p.name), el('small', {}, p === an ? 'trägt er' : meins(p) ? 'gehört dir' : `${p.price} Münzen`)))),
      nicoProbe && el('div', { class: 'nc-btns' }, el('button', { class: 'btn primary', type: 'button', disabled: fehlt > 0, onclick: () => { const p = nicoProbe; if (!spend(p.price, `Pullover in ${p.name}`)) return; r.flixOwned.push(p.id); nimm(p); renderCoins?.(); } }, fehlt > 0 ? `Dir fehlen ${fehlt} Münzen` : `Für ${zeigt.price} Münzen kaufen`),
        el('button', { class: 'btn', type: 'button', onclick: () => { nicoProbe = null; renderFlixShop(); } }, 'Zurück'))));
}
function renderFlixShop() { const b = document.getElementById('flix-shop'); if (b) b.replaceChildren(flixShopCard()); }
(function hookFlixShop() {
  if (typeof renderRewards !== 'function') return;
  const orig = renderRewards;
  window.renderRewards = renderRewards = function (...a) { nicoTausch(); const r = orig.apply(this, a); return r; };
  const sv = showView;
  window.showView = showView = function (name, ...a) { if (name !== 'spiele') nicoProbe = null; return sv.call(this, name, ...a); };
})();
