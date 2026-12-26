/* NextClassmate – Eigene Farben für die ganze App (Premium). Aus einem Farbton werden alle Farben berechnet, immer mit genug Kontrast zum Lesen.
   Gespeichert wird nur state.settings.eigen = { h, c, g }: Farbton, Stärke, Hintergrund mitfärben. Ohne Premium gilt die freie App-Farbe weiter. Aussehen in farben.css. */
'use strict';

/* ---------- Rechnen: OKLCH, damit gleiche Helligkeit auch gleich hell aussieht ---------- */
function fbLinear(l, c, h) {
  const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180);
  const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
}
// Zu kräftige Farben gibt es auf dem Bildschirm nicht: Stärke senken, bis alles passt
function fbHex(l, c, h) {
  let r = fbLinear(l, c, h);
  while (c > 0 && r.some((v) => v < -0.0005 || v > 1.0005)) { c = Math.max(0, c - 0.004); r = fbLinear(l, c, h); }
  return `#${r.map((v) => { const w = Math.min(1, Math.max(0, v)); return Math.round(255 * (w <= 0.0031308 ? 12.92 * w : 1.055 * w ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0'); }).join('')}`;
}
const fbHell = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
function fbKontrast(a, b) { const [x, y] = [fbHell(a), fbHell(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }
// Geht von der Wunschhelligkeit in Schritten weiter, bis der Kontrast zu allen genannten Flächen reicht
function fbSicher(l, schritt, c, h, flaechen, soll) {
  let f = fbHex(l, c, h);
  while (l > 0.02 && l < 0.98 && flaechen.some((x) => fbKontrast(f, x) < soll)) { l += schritt; f = fbHex(l, c, h); }
  return f;
}

/* ---------- Alle Werte für eine Farbe ---------- */
// art: hell, dunkel oder nacht („Heute“)
function farbWerte({ h, c, g }, art) {
  const grau = c < 0.02, w = {};
  if (g) {
    const s = grau ? 0 : Math.min(1, c / 0.15), f = (l, k) => fbHex(l, k * s, h);
    if (art === 'hell') Object.assign(w, grau
      ? { '--bg': '#e9eaec', '--card': '#ffffff', '--fill': '#e4e6e9', '--fill-2': '#f4f5f6', '--line': '#d9dbdf', '--line-2': '#c6c9ce' }
      : { '--bg': f(0.945, 0.035), '--card': f(0.99, 0.006), '--fill': f(0.93, 0.035), '--fill-2': f(0.968, 0.018), '--line': f(0.895, 0.04), '--line-2': f(0.84, 0.05) });
    else {
      const t = art === 'nacht' ? -0.035 : 0;
      Object.assign(w, grau
        ? { '--bg': '#000000', '--card': '#111214', '--fill': '#1d1f22', '--fill-2': '#17181b', '--line': '#232529', '--line-2': '#383b41' }
        : { '--bg': f(0.205 + t, 0.05), '--card': f(0.255 + t, 0.055), '--fill': f(0.32 + t, 0.06), '--fill-2': f(0.285 + t, 0.055), '--line': f(0.33 + t, 0.055), '--line-2': f(0.41 + t, 0.06) });
    }
    w['--glass'] = w['--card'];
  }
  const boden = { hell: ['#f5f6f7', '#ffffff', '#eef0f2'], dunkel: ['#111214', '#1a1c1f', '#25282c'], nacht: ['#07080c', '#10131b', '#1c202b'] }[art];
  const flaechen = [w['--bg'] || boden[0], w['--card'] || boden[1], w['--fill'] || boden[2]];
  w['--feld'] = grau ? (art === 'hell' ? '#17191c' : '#4a4f58') : fbSicher(0.58, -0.01, c, h, ['#ffffff'], 4.7);
  w['--accent'] = art === 'hell' ? (grau ? '#17191c' : fbSicher(0.56, -0.01, c, h, flaechen, 4.6)) : grau ? '#e4e6ea' : fbSicher(0.78, 0.01, Math.min(c, 0.15), h, flaechen, 5);
  if (g) w['--muted'] = art === 'hell' ? fbSicher(0.52, -0.01, 0.02, grau ? 260 : h, flaechen, 4.6) : fbSicher(0.72, 0.01, 0.025, grau ? 260 : h, flaechen, 4.8);
  w['--f-hell'] = grau ? '#7d8494' : fbSicher(0.66, -0.01, c, h, ['#ffffff'], 3.6); // Kacheln auf „Tools“
  if (art === 'nacht') { w['--r1'] = grau ? '#6b7280' : fbSicher(0.66, -0.01, c, h, ['#ffffff'], 4.5); w['--r3'] = w['--accent']; }
  return w;
}

/* ---------- Anwenden ---------- */
const FB_NAMEN = ['--bg', '--card', '--glass', '--fill', '--fill-2', '--line', '--line-2', '--muted', '--feld', '--accent', '--r1', '--r3', '--f-hell'];
const farbeEigen = () => (hatPremium() && state.settings.eigen ? state.settings.eigen : null);
let fbStand = '';
// Aus applyTheme(): schreibt die Farben auf die ganze Seite oder nimmt sie wieder weg
function farbenSetzen(art) {
  const e = farbeEigen(), stand = e ? `${art} ${e.h} ${e.c} ${e.g}` : '', wurzel = document.documentElement;
  if (e) wurzel.dataset.accent = 'eigen';
  if (stand === fbStand) return;
  fbStand = stand;
  const w = e ? farbWerte(e, art) : {};
  for (const n of FB_NAMEN) { if (w[n]) wurzel.style.setProperty(n, w[n]); else wurzel.style.removeProperty(n); }
}

// Bild für die Premium-Übersicht
const pmFarben = () => ['#17191c', '#8a3ffc', '#00857c', '#c2255c', '#c2570c'].map((f, i) => `<g transform="translate(${26 + i * 72} ${i % 2 ? 44 : 26})"><rect width="60" height="140" rx="13" fill="${f}"/><rect x="9" y="14" width="26" height="6" rx="3" fill="#fff"/><path d="M17 74A17 17 0 1 1 43 74" stroke="#fff" stroke-width="6"/><rect x="9" y="94" width="42" height="13" rx="4" fill="#fff" opacity=".28"/><rect x="9" y="113" width="42" height="13" rx="4" fill="#fff" opacity=".28"/></g>`).join('');

/* ---------- Auswahl ---------- */
const FB_WAHL = [['Schwarz', 0, 0], ['Grün', 150, 0.17], ['Violett', 300, 0.21], ['Türkis', 192, 0.12], ['Himmel', 238, 0.15], ['Beere', 350, 0.2], ['Koralle', 28, 0.19], ['Orange', 55, 0.17], ['Gold', 88, 0.15], ['Limette', 125, 0.18], ['Wald', 160, 0.07], ['Sand', 70, 0.05]];
const fbTupfer = (h, c) => (c < 0.02 ? '#17191c' : fbHex(0.66, c, h));

// Zwei kleine Seiten aus der App, damit man die Farbe sieht, bevor sie überall gilt
function fbMuster() {
  const bogen = el('div', { class: 'fb-bogen' });
  bogen.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke-width="11"><path class="bahn" d="M24 96A51 51 0 1 1 96 96"/><path class="voll" pathLength="100" stroke-dasharray="62 200" d="M24 96A51 51 0 1 1 96 96"/></g><g fill="none" stroke-width="4"><path class="bahn zwei" d="M34 86A37 37 0 1 1 86 86"/><path class="zwei" pathLength="100" stroke-dasharray="40 200" d="M34 86A37 37 0 1 1 86 86"/></g></svg>`;
  bogen.append(el('b', {}, '23'));
  const leiste = () => el('div', { class: 'fb-leiste' }, uiIcon('house'), uiIcon('library'), el('i', {}), uiIcon('calendar-days'));
  const nacht = el('div', { class: 'fb-seite' }, el('b', {}, 'Heute'), bogen, el('div', { class: 'fb-karte' }, el('span', {}, 'Mathe'), el('small', {}, 'morgen')), leiste());
  const tag = el('div', { class: 'fb-seite' }, el('b', {}, 'Lernen'), el('div', { class: 'fb-feld' }, el('span', {}, 'Weiterüben'), el('i', {})), el('div', { class: 'fb-karte' }, el('span', {}, 'Bio'), el('small', {}, '12 Karten')), el('div', { class: 'fb-karte' }, el('span', {}, 'Englisch'), el('small', {}, '8 Karten')), leiste());
  const box = el('div', { class: 'fb-muster', 'aria-hidden': 'true' }, nacht, tag);
  return [box, (e) => {
    const t = state.settings.theme, dunkel = t === 'dark' || (t === 'auto' && darkQuery.matches), text = { nacht: '#ffffff', dunkel: '#eceef0', hell: '#17191c' };
    for (const [seite, art] of [[nacht, 'nacht'], [tag, dunkel ? 'dunkel' : 'hell']]) {
      const w = { ...farbWerte({ ...e, g: true }, art), ...(e.g ? {} : { hell: { '--bg': '#f5f6f7', '--card': '#ffffff', '--muted': '#686e76' }, dunkel: { '--bg': '#111214', '--card': '#1a1c1f', '--muted': '#9ea4ac' }, nacht: { '--bg': '#07080c', '--card': '#10131b', '--muted': '#9ba3b4' } }[art]), ...farbWerte(e, art), '--text': text[art] };
      for (const [n, v] of Object.entries(w)) seite.style.setProperty(n, v);
    }
  }];
}

function farbenAuf() {
  ncZaehl('premium', 'farben');
  const e = { h: 300, c: 0.21, g: true, ...(state.settings.eigen || {}) }, [muster, faerben] = fbMuster();
  const dlg = el('dialog', { class: 'pm fb', 'aria-labelledby': 'fb-titel' });
  const knoepfe = el('div', { class: 'fb-wahl', role: 'group', 'aria-label': 'Farbe' }, FB_WAHL.map(([name, h, c]) => el('button', { type: 'button', style: `--f:${fbTupfer(h, c)}`, onclick: () => { Object.assign(e, { h, c }); zeig(); } }, el('i', {}), el('span', {}, name))));
  const regler = el('input', { type: 'range', min: '0', max: '359', step: '1', 'aria-label': 'Farbton', oninput: () => { Object.assign(e, { h: Number(regler.value), c: 0.18 }); zeig(); } });
  regler.style.background = `linear-gradient(90deg, ${Array.from({ length: 13 }, (_, i) => fbTupfer(i * 30, 0.18)).join(', ')})`;
  const boden = el('input', { type: 'checkbox', class: 'switch', onchange: () => { e.g = boden.checked; zeig(); } });
  const zeig = () => {
    faerben(e); regler.value = e.h; boden.checked = e.g; dlg.style.setProperty('--f', fbTupfer(e.h, e.c));
    [...knoepfe.children].forEach((b, i) => b.setAttribute('aria-pressed', String(FB_WAHL[i][1] === e.h && FB_WAHL[i][2] === e.c)));
  };
  const fertig = (neu) => { if (neu) state.settings.eigen = neu; else delete state.settings.eigen; save(); dlg.close(); applyTheme(); renderSettings(); $('#farbe-eigen').focus({ preventScroll: true }); };
  dlg.append(muster, el('div', { class: 'pm-text' }, !hatPremium() && el('p', { class: 'pm-bald' }, uiIcon('crown'), 'Premium kommt bald'), el('h2', { id: 'fb-titel' }, 'Deine eigene Farbe'), knoepfe,
    el('label', { class: 'fb-regler' }, el('span', {}, 'Oder misch dir eine'), regler), el('label', { class: 'fb-boden' }, el('span', {}, 'Hintergrund mitfärben'), boden),
    hatPremium() ? el('button', { type: 'button', class: 'btn primary', onclick: () => fertig({ h: e.h, c: e.c, g: e.g }) }, 'Übernehmen') : pmBescheid(),
    farbeEigen() && el('button', { type: 'button', class: 'btn', onclick: () => fertig(null) }, 'Zurück zur normalen Farbe'),
    el('button', { type: 'button', class: 'btn', onclick: () => dlg.close() }, hatPremium() ? 'Abbrechen' : 'Schließen')));
  zeig();
  dlg.addEventListener('click', (x) => { if (x.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}
// Knopf in den Einstellungen neben den freien Farben
function farbenKnopf() {
  const b = $('#farbe-eigen'), e = farbeEigen();
  b.hidden = !MIT_PREMIUM; b.classList.toggle('active', !!e); b.style.setProperty('--f', e ? fbTupfer(e.h, e.c) : '');
  b.replaceChildren(uiIcon('crown'));
}
