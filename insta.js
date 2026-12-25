/* NextClassmate – Hinweis auf unser Instagram-Profil (Spiele-Ecke und Belohnungen).
   Nur ein normaler Link: Ohne Klick wird nichts von Instagram geladen.
   Das Geschenk hängt absichtlich NICHT am Klick oder am Folgen. Instagram verbietet es, Follower, Aufrufe oder Klicks zu belohnen. */
'use strict';
const INSTA_GIFT = 30;            // 🪙, einmal pro Konto
const INSTA_KEY = 'FLIX-GESCHENK'; // steht in rewards.redeemed und wandert so auf andere Geräte mit
const INSTA_MIN_GRADE = 7;        // Instagram ist ab 13, jüngeren Klassen zeigen wir nichts

function instaName() {
  const n = String(window.KLASSLY_CONFIG?.instagram || '').trim().replace(/^@/, '');
  return /^[A-Za-z0-9._]{1,30}$/.test(n) ? n : '';
}
function instaCard() {
  const name = instaName(), grade = Number(state.profile?.grade) || 0;
  if (!name || (grade && grade < INSTA_MIN_GRADE)) return null;
  const got = state.rewards.redeemed.includes(INSTA_KEY);
  return el('div', { class: 'card insta-card' },
    el('span', { class: 'insta-ic', 'aria-hidden': 'true' }, uiIcon('camera')),
    el('div', { class: 'grow' },
      el('b', {}, 'NextClassmate auf Instagram'),
      el('p', { class: 'muted small' }, `Neue Funktionen und kurze Videos findest du bei @${name}. Instagram ist ab 13.`)),
    el('div', { class: 'insta-btns' },
      got || !MIT_LOHN ? null : el('button', { class: 'btn', onclick: instaGift }, `${INSTA_GIFT} Münzen abholen`),
      el('a', { class: 'btn primary', href: `https://www.instagram.com/${name}/`, target: '_blank', rel: 'noopener noreferrer' }, 'Profil ansehen')));
}
function instaGift() {
  if (state.rewards.redeemed.includes(INSTA_KEY)) return;
  state.rewards.redeemed.push(INSTA_KEY);
  state.rewards.coins += INSTA_GIFT;
  save(); renderCoins(); coinBurst(INSTA_GIFT); confetti(50);
  toast(`+${INSTA_GIFT} Münzen geschenkt`);
  render();
}
