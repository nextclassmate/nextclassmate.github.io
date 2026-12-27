/* NextClassmate – Nico, der Dachs: ein Bild je Haltung (img/nico) und sein Pullover in Wunschfarbe.
   Vier Haltungen gibt es für „Heute“ (heute-bilder.js) auch größer in img/nico/gross.
   Der Pullover liegt als eigenes Bild darüber, deshalb reicht ein Farbfilter und Fell und Augen bleiben, wie sie sind. */
'use strict';
const NICO_GROESSE = { kopf: [358, 300], hallo: [351, 520], zeigt: [428, 520], jubelt: [416, 520], daumen: [287, 520], liest: [287, 520], denkt: [292, 520], fokus: [294, 520], schlaeft: [286, 520] };
const NICO_PULLI = [
  { id: 'p-blau', name: 'Navy', price: 0, f: 'brightness(.62)', c: '#14286e' },
  { id: 'p-gruen', name: 'Grün', price: 60, f: 'hue-rotate(-88deg) saturate(.75) brightness(1.15)', c: '#1c7a4a' },
  { id: 'p-rot', name: 'Rot', price: 60, f: 'hue-rotate(128deg) saturate(1.1) brightness(1.1)', c: '#b8322b' },
  { id: 'p-lila', name: 'Lila', price: 60, f: 'hue-rotate(38deg) brightness(1.05)', c: '#6d35b5' },
  { id: 'p-ocker', name: 'Ocker', price: 80, f: 'hue-rotate(168deg) saturate(1.1) brightness(1.7)', c: '#c98a1d' },
  { id: 'p-grau', name: 'Grau', price: 80, f: 'saturate(0) brightness(1.15)', c: '#5c6068' },
];
const nicoPulli = () => NICO_PULLI.find((x) => x.id === (typeof state !== 'undefined' && state?.rewards?.flixWear?.pulli)) || NICO_PULLI[0];
const nicoSrc = (pose, pulli) => `img/nico/${pose}${pulli ? '-p' : ''}.webp`;
function nicoBild(pose, { cls = '', alt = '', pulli = nicoPulli(), gross = false } = {}) {
  const [w, h] = NICO_GROESSE[pose], bild = (p) => el('img', { src: gross ? nicoSrc(pose, p).replace('nico/', 'nico/gross/') : nicoSrc(pose, p), alt: p ? '' : alt, width: w, height: h, decoding: 'async', draggable: 'false' });
  const box = el('span', { class: `nico ${cls}`, 'data-pose': pose }, bild(false));
  if (pulli.f && pose !== 'kopf') { const p = bild(true); p.className = 'nico-p'; p.style.filter = pulli.f; box.append(p); }
  return box;
}
// Für Ergebnisse: ab 70 Prozent jubelt Nico, sonst macht er Mut
