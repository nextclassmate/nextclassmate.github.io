/* NextClassmate – KI-Bot: Vorschau als Kacheln wie auf „Tools“. Antippen zeigt, was er können soll, manchmal mit einem festen Beispiel.
   Das Gespräch selbst (ki-chat.js) lädt nur für Konten, die der Server freigeschaltet hat. Alle anderen sehen die Vorschau, und es wird nichts gespeichert.
   Schalter MIT_KI und Ziel KI_AB_NUTZERN in config.js, Aussehen in ki.css. */
'use strict';

/* ---------- Handschrift aus den Vorlagen von „Meine Schrift“ ---------- */
function kiStrich(teil) {
  const p = teil.trim().split(/\s+/).map((s) => ({ ecke: s.endsWith('*'), xy: s.replace('*', '').split(',').map(Number) }));
  const griff = (i) => (p[i].ecke || !p[i - 1] || !p[i + 1] ? [0, 0] : [0, 1].map((k) => (p[i + 1].xy[k] - p[i - 1].xy[k]) / 6));
  return p.slice(1).reduce((d, b, i) => {
    const a = p[i].xy, g = griff(i), h = griff(i + 1);
    return `${d}C${(a[0] + g[0]).toFixed(1)} ${(a[1] + g[1]).toFixed(1)} ${(b.xy[0] - h[0]).toFixed(1)} ${(b.xy[1] - h[1]).toFixed(1)} ${b.xy.join(' ')}`;
  }, `M${p[0].xy.join(' ')}`);
}
// Schreibt den Text ab x, y (Oberkante); ab = wann der erste Strich beginnt (Sekunden nach dem Einblenden)
function kiHand(text, x, y, ab = 0, gross = 0.6) {
  let out = '', n = 0;
  for (const z of text) {
    if (z === ' ') { x += 15; continue; }
    const striche = GLYPH_TEMPLATE[z].split(';'), xs = striche.flatMap((s) => s.trim().split(/\s+/).map((q) => parseFloat(q))), links = Math.min(...xs);
    out += `<g transform="translate(${(x - links * gross).toFixed(1)} ${y}) scale(${gross})">${striche.map((s) => `<path class="zug" pathLength="1" style="--ab:${(ab + n++ * 0.13).toFixed(2)}s" d="${kiStrich(s)}"/>`).join('')}</g>`;
    x += (Math.max(...xs) - links) * gross + 7;
  }
  return out;
}
const kiWelle = (x, y, lang, hoch, n) => `M${x} ${y}${Array.from({ length: n }, (_, i) => `q${lang / 2} ${i % 2 ? hoch : -hoch} ${lang} 0`).join('')}`;

/* ---------- Die Tafeln: Die Klassen k1 bis k4 schalten Teile des Bildes dazu ---------- */
function kiTafelRechnung() {
  const netz = [];
  for (let x = 10; x < 400; x += 20) netz.push(`M${x} 0V210`);
  for (let y = 10; y < 210; y += 20) netz.push(`M0 ${y}H400`);
  return `<path class="karo" d="${netz.join('')}"/><path class="rand" d="M50 0V210"/>
    <g class="blau">${kiHand('2x + 6 = 20', 72, 12, 0.2)}${kiHand('2x = 26', 72, 72, 1.8)}${kiHand('x = 13', 72, 132, 2.9)}</g>
    <g class="rot k1"><path class="zug" pathLength="1" transform="translate(9 0)" style="--lang:.6s" d="M196 86C174 78 146 84 141 101C136 121 160 128 180 125C203 122 211 104 199 91C192 84 178 82 166 84"/></g>
    <g class="rot k2"><path class="zug" pathLength="1" d="M160 107L206 97"/></g><g class="gut k2">${kiHand('14', 226, 72, 0.4)}</g>
    <g class="rot k3"><path class="zug" pathLength="1" d="M137 167L178 157"/></g><g class="gut k3">${kiHand('7', 226, 132, 0.4)}</g>
    <g class="gut k4"><path class="zug" pathLength="1" style="--lang:.45s" d="M282 152L298 170L334 122"/></g>`;
}
function kiTafelHimmel() {
  const teilchen = [[210, 92], [262, 60], [314, 92], [156, 128], [246, 138], [368, 112], [104, 70]];
  const strahlen = teilchen.map(([x, y], n) => Array.from({ length: 6 }, (_, i) => `<g transform="translate(${x} ${y}) rotate(${i * 60 + n * 17})"><path class="zug" pathLength="1" style="--ab:${(n * 0.12).toFixed(2)}s;--lang:.5s" d="${kiWelle(8, 0, 6, 6, 5)}"/></g>`).join('')).join('');
  return `<defs><linearGradient id="kiAbend" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2a63"/><stop offset=".5" stop-color="#c2456b"/><stop offset="1" stop-color="#ff9a3d"/></linearGradient></defs>
    <rect class="tag" width="400" height="210"/><rect class="abend" width="400" height="210" fill="url(#kiAbend)"/>
    <circle class="sonne" cx="44" cy="40" r="20"/>
    <g class="lang k1"><path class="zug" pathLength="1" style="--lang:1.3s" d="${kiWelle(78, 34, 44, 26, 8)}"/></g>
    <g class="kurz k1"><path class="zug" pathLength="1" style="--ab:.3s;--lang:1.3s" d="${kiWelle(70, 78, 9, 13, 16)}"/></g>
    <g class="abendrot k3"><path class="zug" pathLength="1" style="--ab:1.2s;--lang:1.4s" d="${kiWelle(104, 148, 40, 22, 4)}"/></g>
    <g class="kurz streu k2">${strahlen}</g><g class="luft">${teilchen.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>
    <path class="boden" d="M0 210V186C90 168 170 176 240 180S350 172 400 182V210Z"/>
    <g class="wer"><circle cx="292" cy="150" r="7"/><path d="M284 180V168Q284 160 292 160T300 168V180Z"/></g>`;
}
function kiTafelZelle() {
  const gruen = [[92, 62, -20], [146, 168, 8], [316, 160, -14], [272, 42, 12]].map(([x, y, w]) => `<g class="chloro" transform="translate(${x} ${y}) rotate(${w})"><ellipse rx="25" ry="13"/><path d="M-14 -5V5M-7 -8V8M0 -9V9M7 -8V8M14 -5V5"/></g>`).join('');
  const frage = (x, y, k) => `<g class="frage ${k}"><circle class="ring" cx="${x}" cy="${y}" r="17"/><circle class="knopf" cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 6}">?</text></g>`;
  const wort = (x, y, b, t, k) => `<g class="wort ${k}"><rect x="${x - b / 2}" y="${y - 15}" width="${b}" height="30" rx="15"/><text x="${x}" y="${y + 5.5}">${t}</text></g>`;
  return `<g transform="translate(-8 5) scale(.95)"><rect class="wand" x="34" y="16" width="332" height="180" rx="26"/><rect class="innen" x="42" y="24" width="316" height="164" rx="19"/>
    <path class="saft" d="M196 60C240 48 262 78 256 108C252 140 214 146 192 132C168 118 164 70 196 60Z"/>${gruen}
    <circle class="kern" cx="112" cy="116" r="32"/><circle class="kern2" cx="119" cy="122" r="11"/>
    <g class="mito" transform="translate(312 100) rotate(-24)"><ellipse rx="31" ry="17"/><path d="M-21 0Q-17 -14 -12 0T-3 0T6 0T15 0T22 0"/></g>
    ${frage(112, 116, 'k1')}${wort(112, 116, 86, 'Zellkern', 'k2')}${frage(312, 100, 'k3')}${wort(296, 100, 134, 'Mitochondrium', 'k4')}</g>`;
}

/* ---------- Was er können soll: ein Punkt auf einmal ist offen, manche zeigen ein kurzes Beispiel ---------- */
const KI_KANN = [
  { art: 'lernen', titel: 'Erklären', kurz: 'Schritt für Schritt', text: 'Du fragst so lange nach, bis du es verstanden hast.', bild: kiTafelHimmel, tafel: 't1 k1 k2', beispiel: [
    ['ich', 'Warum ist der Himmel blau?'], ['bot', 'Im Sonnenlicht stecken alle Farben. Rot hat lange Wellen, Blau hat kurze.'], ['bot', 'Die Luft lenkt die kurzen blauen Wellen in alle Richtungen ab. Deshalb kommt das Blau von überall.']] },
  { art: 'fehler', titel: 'Fehler finden', kurz: 'Zeigt dir die Zeile', text: 'Er zeigt dir die Zeile, in der etwas nicht stimmt. Verbessern kannst du es selbst.', bild: kiTafelRechnung, tafel: 't0 k1', beispiel: [
    ['ich', 'Warum stimmt das nicht?'], ['bot', 'Zeile 1 passt. Schau noch mal auf die 26. Was musst du rechts mit der 20 machen, wenn links die + 6 wegfällt?'], ['ich', 'Minus 6, also 14']] },
  { art: 'quiz', titel: 'Abfragen', kurz: 'Vor dem nächsten Test', text: 'Du sagst das Thema, er stellt die Fragen und gibt dir Tipps.', bild: kiTafelZelle, tafel: 't2 k1 k2 k3', beispiel: [
    ['bot', 'Und was ist das hier?'], ['ich', 'Ein Chloroplast?'], ['bot', 'Noch nicht. Chloroplasten sind grün. Tipp: Dieses Teil versorgt die Zelle mit Energie.']] },
  { art: 'foto', titel: 'Fotos lesen', kurz: 'Statt abzutippen', text: 'Du fotografierst die Aufgabe, statt sie abzutippen.' },
  { art: 'stufen', titel: 'Tipps geben', kurz: 'Erst danach die Lösung', text: 'So kommst du selbst drauf. Aufsätze schreibt er nicht für dich.' },
  { art: 'lernplan', titel: 'Mitplanen', kurz: 'Kennt deinen Stundenplan', text: 'Er weiß, was du morgen hast und wann der nächste Test ist.' },
];
function kiMehr(p) {
  const tafel = p.bild && el('div', { class: `ki-tafel ${p.tafel}` });
  if (tafel) tafel.innerHTML = `<svg viewBox="0 0 400 210" ${p.bild === kiTafelHimmel ? 'preserveAspectRatio="xMidYMid slice"' : ''} aria-hidden="true">${p.bild()}</svg>`;
  return el('div', { class: 'ki-mehr', id: 'ki-mehr' }, el('p', {}, p.text), tafel && el('div', { class: 'ki-beispiel' }, tafel, el('div', { class: 'ki-verlauf' }, p.beispiel.map(([wer, t]) => el('p', { class: wer }, el('span', { class: 'sr-only' }, wer === 'ich' ? 'Schüler: ' : 'Bot: '), t)))));
}
// Die Erklärung klappt unter der Kachel über die ganze Breite auf, es ist immer nur eine offen
function kiKacheln() {
  const box = el('div', { class: 'to-gross drei' }), karten = KI_KANN.map((p) => { const k = biKachel(p.art, p.titel, p.kurz, () => auf(k, p)); k.setAttribute('aria-expanded', 'false'); return k; });
  function auf(k, p) {
    const war = k.getAttribute('aria-expanded') === 'true';
    $('#ki-mehr', box)?.remove(); karten.forEach((x) => x.setAttribute('aria-expanded', 'false')); if (war) return;
    k.setAttribute('aria-expanded', 'true'); k.after(kiMehr(p)); $('#ki-mehr', box).scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  box.append(...karten); return box;
}
// Frei oder nicht entscheidet der Server (ki_status in supabase/ki-bot.sql), einmal pro Konto und Start gefragt
let kiKonto = null;
async function kiPruefen() {
  const ich = isAccount() ? getAuth().userId : null; if (ich === kiKonto) return;
  if ($('#ki-main > .kc')) { $('#ki-main').replaceChildren(); kiVorschau(); } // abgemeldet oder anderes Konto
  kiKonto = ich; if (!ich) return;
  try {
    const s = await sb('/rest/v1/rpc/ki_status', { method: 'POST', body: {}, token: await accessToken() }); if (!s?.frei) return;
    if (typeof kiChat !== 'function') await new Promise((ok, no) => {
      const v = $('script[src^="ki.js"]').getAttribute('src').split('?')[1] || '', js = el('script', { src: `ki-chat.js?${v}` }); js.onload = ok; js.onerror = no;
      document.head.append(el('link', { rel: 'stylesheet', href: `ki-chat.css?${v}` }), js);
    });
    if (kiKonto === ich) kiChat(s);
  } catch (e) { if (kiKonto === ich && e.status !== 404) kiKonto = null; } // ohne Netz beim nächsten Öffnen noch mal
}
function renderKi() { kiVorschau(); kiPruefen(); }
function kiVorschau() {
  if ($('#ki-main').firstChild) return; // Neuzeichnen lässt eine offene Kachel offen
  const zeile = (icon, titel, klein, auf, ende) => el('button', { type: 'button', class: 'ui-row', onclick: auf }, uiTile(icon, 'var(--gray)'), el('span', { class: 'ui-row-t' }, el('b', {}, titel), klein && el('small', {}, klein)), ende);
  $('#ki-main').replaceChildren(
    el('p', { class: 'ki-kopf' }, `Der KI-Bot startet, wenn ${KI_AB_NUTZERN.toLocaleString('de-DE')} Leute NextClassmate nutzen. Bis dahin siehst du hier, was er können soll.`),
    kiKacheln(),
    el('div', { class: 'ui-group' }, zeile('share', 'Freunden zeigen', 'Dann geht es schneller los', () => shareApp(), el('span', { class: 'ui-chev' }, uiIcon('chevron-right'))),
      MIT_PREMIUM && zeile('crown', 'Das kommt mit Premium', '', () => premiumAuf(), pmZeichen(true))));
}
