/* NextClassmate – KI-Bot: Vorschau mit drei Beispielgesprächen, die sich beim Öffnen von selbst abspielen.
   Alles hier ist fest geschrieben: Es gibt noch keinen Bot, kein Eingabefeld, und es wird nichts gespeichert oder verschickt.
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

/* ---------- Die Tafeln: k1, k2 … schaltet der Ablauf nacheinander dazu ---------- */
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

/* ---------- Drei Gespräche: Schüler tippt, Bot antwortet, k schaltet die Tafel weiter ---------- */
const KI_AKTE = [
  { titel: 'Findet deinen Fehler', kurz: 'Fehler', bild: kiTafelRechnung, vorlauf: 3600, ablauf: [
    { ich: 'Warum stimmt das nicht?' },
    { bot: 'Zeile 1 passt. Schau noch mal auf die 26.', k: 1 },
    { bot: 'Links fällt die + 6 weg. Was musst du dann rechts mit der 20 machen?' },
    { ich: 'Minus 6, also 14', k: 2 },
    { bot: 'Genau. Und was ist dann x?' },
    { ich: '7!', k: 3 },
    { bot: 'Stimmt. Die Probe: 2 · 7 + 6 = 20.', k: 4 }] },
  { titel: 'Erklärt Schritt für Schritt', kurz: 'Erklären', bild: kiTafelHimmel, vorlauf: 500, ablauf: [
    { ich: 'Warum ist der Himmel blau?' },
    { bot: 'Im Sonnenlicht stecken alle Farben. Rot hat lange Wellen, Blau hat kurze.', k: 1 },
    { bot: 'Die Luft lenkt die kurzen blauen Wellen in alle Richtungen ab. Deshalb kommt das Blau von überall.', k: 2 },
    { ich: 'Und abends?' },
    { bot: 'Da ist der Weg durch die Luft viel länger. Das Blau geht unterwegs verloren, Rot kommt noch an.', k: 3 }] },
  { titel: 'Fragt dich vor dem Test ab', kurz: 'Abfragen', bild: kiTafelZelle, vorlauf: 500, ablauf: [
    { ich: 'Frag mich zur Pflanzenzelle ab' },
    { bot: 'Los geht’s. Was ist das?', k: 1 },
    { ich: 'Der Zellkern', k: 2 },
    { bot: 'Richtig, darin liegt die Erbinformation. Und das hier?', k: 3 },
    { ich: 'Ein Chloroplast?' },
    { bot: 'Noch nicht. Chloroplasten sind grün. Tipp: Dieses Teil versorgt die Zelle mit Energie.' },
    { ich: 'Mitochondrium!', k: 4 },
    { bot: 'Ja! Zwei von zwei, einmal mit Tipp.' }] },
];

const ki = { neu: true, akt: 0, lauf: 0, pause: false };
const kiRuhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Wartet und hält dabei an, solange pausiert oder die App im Hintergrund ist; false heißt: Dieser Durchlauf ist vorbei
async function kiWarte(ms, lauf) {
  for (let t = 0; t < ms;) {
    await new Promise((r) => setTimeout(r, 40));
    if (lauf !== ki.lauf || currentView !== 'ki') return false;
    if (!ki.pause && !document.hidden) t += 40;
  }
  return true;
}
function kiBlase(s) {
  const verlauf = $('#ki-main .ki-verlauf');
  const b = el('p', { class: s.ich ? 'ich' : 'bot' }, el('span', { class: 'sr-only' }, s.ich ? 'Schüler: ' : 'Bot: '), s.ich || s.bot.split(' ').flatMap((w, i) => [i ? ' ' : '', el('span', { style: `--n:${i}` }, w)]));
  verlauf.append(b); verlauf.scrollTo({ top: verlauf.scrollHeight, behavior: kiRuhig() ? 'auto' : 'smooth' });
  if (s.k) $('#ki-main .ki-tafel').classList.add(`k${s.k}`);
}
function kiPauseZeigen() {
  const b = $('#ki-main .ki-pause'), art = ki.fertig ? 'nochmal' : ki.pause ? 'weiter' : 'pause';
  b.replaceChildren(uiIcon({ nochmal: 'rotate-ccw', weiter: 'play', pause: 'pause' }[art])); b.setAttribute('aria-label', { nochmal: 'Noch mal abspielen', weiter: 'Weiter abspielen', pause: 'Beispiel anhalten' }[art]);
  $('#ki-main .ki-buehne').classList.toggle('steht', ki.pause);
}
async function kiSpiel(n) {
  const akt = KI_AKTE[n], lauf = ++ki.lauf, haupt = $('#ki-main'), tafel = $('.ki-tafel', haupt), feld = $('.ki-tippt', haupt);
  Object.assign(ki, { akt: n, pause: false, fertig: false });
  tafel.className = `ki-tafel t${n}`; tafel.innerHTML = `<svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${akt.bild()}</svg>`;
  $('.ki-verlauf', haupt).replaceChildren(); feld.textContent = '';
  const knoepfe = $$('.ki-akte button', haupt), stand = (p) => knoepfe[n].style.setProperty('--p', p);
  knoepfe.forEach((b, i) => { b.setAttribute('aria-pressed', i === n); b.style.setProperty('--p', 0); });
  if (kiRuhig()) { akt.ablauf.forEach(kiBlase); stand(1); $('.ki-pause', haupt).hidden = true; return; }
  kiPauseZeigen();
  if (!await kiWarte(akt.vorlauf, lauf)) return;
  for (const [i, s] of akt.ablauf.entries()) {
    if (s.ich) {
      for (let z = 1; z <= s.ich.length; z++) { feld.textContent = s.ich.slice(0, z); if (!await kiWarte(40, lauf)) return; }
      if (!await kiWarte(320, lauf)) return;
      feld.textContent = '';
    } else {
      const denkt = el('p', { class: 'bot denkt', 'aria-hidden': 'true' }, el('i'), el('i'), el('i')), v = $('.ki-verlauf', haupt);
      v.append(denkt); v.scrollTop = v.scrollHeight;
      const weiter = await kiWarte(640, lauf); denkt.remove(); if (!weiter) return;
    }
    kiBlase(s); stand((i + 1) / akt.ablauf.length);
    if (!await kiWarte(s.ich ? 700 : 900 + s.bot.length * 32, lauf)) return;
  }
  if (!await kiWarte(1800, lauf)) return;
  if (n + 1 < KI_AKTE.length) kiSpiel(n + 1); else { ki.fertig = true; kiPauseZeigen(); }
}
function renderKi() {
  if (!ki.neu && $('#ki-main').firstChild) return; // Neuzeichnen derselben Seite unterbricht das Gespräch nicht
  ki.neu = false;
  $('#ki-main').replaceChildren(
    el('header', { class: 'ki-kopf' }, el('h1', {}, 'Frag, bis du es verstehst.'), el('p', {}, 'So soll dein KI-Bot werden. Noch kannst du ihn nichts fragen.')),
    el('div', { class: 'ki-akte', role: 'group', 'aria-label': 'Beispiele' }, KI_AKTE.map((a, i) => el('button', { type: 'button', 'aria-label': a.titel, onclick: () => kiSpiel(i) }, el('b', {}, a.titel), el('b', { class: 'kurz' }, a.kurz), el('i')))),
    el('section', { class: 'ki-buehne', 'aria-label': 'Beispielgespräch mit dem KI-Bot' },
      el('div', { class: 'ki-tafel' }), el('button', { type: 'button', class: 'ki-pause', onclick: () => { if (ki.fertig) kiSpiel(0); else { ki.pause = !ki.pause; kiPauseZeigen(); } } }),
      el('div', { class: 'ki-verlauf', tabindex: '0', role: 'group', 'aria-label': 'Verlauf des Beispiels' }),
      el('div', { class: 'ki-zeile', 'aria-hidden': 'true' }, el('span', { class: 'ki-tippt' }), el('span', { class: 'ki-senden' }, uiIcon('arrow-up')))),
    el('section', { class: 'ki-start' }, el('p', {}, 'Startet ab ', el('b', {}, KI_AB_NUTZERN.toLocaleString('de-DE')), ' Nutzern'),
      el('button', { type: 'button', class: 'btn', onclick: () => shareApp() }, 'Freunden zeigen')),
    MIT_PREMIUM && el('button', { type: 'button', class: 'ki-premium', onclick: () => premiumAuf() }, 'Das kommt mit Premium', pmZeichen(true)));
  kiSpiel(0);
}
