/* NextClassmate – Anmeldung beim ersten Öffnen: eine Frage je Seite, dazu eine gezeichnete Grafik. Ein gelber Ball führt durch alle Seiten.
   Gezeichnet wird in einem SVG über den ganzen Bildschirm; jede Seite hat eine Funktion für das Bild und eine für den Ball, beide nur abhängig von der Zeit.
   Alle Angaben außer dem Alter sind freiwillig und bleiben auf dem Gerät. Ein Konto gibt es ab 16, Jüngere sind nach „Passt“ fertig.
   Fehlt diese Datei, erscheint die einfache Altersfrage aus index.html. Aussehen in anmeldung.css, Karte in anmeldung-karte.js, Namensfilter in namen.js. */
'use strict';
// ab: Seite, mit der es losgeht, wenn jemand auf „Neu hier“ oder „Konto erstellen“ tippt. Ohne Angabe: der erste Besuch
function anmeldung(ab = '') {
  // Wer das Alter schon gesagt hat, wird nicht noch einmal gefragt. Wer hier schon ein Konto hatte, landet zuerst beim Anmelden
  const ALTER = localStorage.getItem(AGE_KEY);
  if (document.querySelector('.anm:not(.zu)') || (!ab && ALTER && (getAuth() || localStorage.getItem('schulplaner.hadAccount')))) return;
  const B = '#327fbe', Y = '#ffd23f', K = '#07080c', W = '#fff', G = '#111214', PI = Math.PI;
  const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Wer über einen Link auf ein bestimmtes Thema kommt, will dorthin: Dann bleibt es bei der Altersfrage
  const DIREKT = !ab && !ALTER && startHash.length > 1 && startHash !== '#today';

  /* ---------- Rechenhilfen ---------- */
  const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), von = (t, a, b) => klemm((t - a) / (b - a)), misch = (a, b, p) => a + (b - a) * p;
  const aus = (p) => 1 - (1 - p) ** 3, einAus = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2), feder = (p) => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2;
  const prall = (p) => { const n = 7.5625, d = 2.75; if (p < 1 / d) return n * p * p; if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75; if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375; return n * (p -= 2.625 / d) * p + 0.984375; };
  const zug = (d, p, farbe, w) => (p <= 0 ? '' : `<path d="${d}" pathLength="1" stroke-dasharray="1.001 2" stroke-dashoffset="${1 - p}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
  const txt = (x, y, s, t, f = W, cls = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" class="${cls}">${escapeHtml(String(t))}</text>`;
  const auf = (x, y, p, s) => (p <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${Math.max(0, feder(p))})">${s}</g>`);
  const gitter = (w, h, s = 46) => { let d = ''; for (let x = -Math.ceil(w / s) * s; x <= w; x += s) d += `M${x} ${-h}V${h}`; for (let y = -Math.ceil(h / s) * s; y <= h; y += s) d += `M${-w} ${y}H${w}`; return `<path d="${d}" stroke="#1c1f2b" stroke-width="1.5"/>`; };
  // Der Ball springt von a nach b
  const wurf = (a, b, p, hoch = 50) => [misch(a[0], b[0], p), misch(a[1], b[1], p) - Math.sin(p * PI) * hoch, misch(a[2], b[2], p)];

  /* ---------- Angaben ---------- */
  const a = { alter: ALTER || '', name: '', schule: '', klasse: 0, land: '', fach: '', datum: '', min: 0, user: '', pw: '', code: '' };
  const heute = todayIso(), tageBis = (d) => Math.round((new Date(`${d}T12:00`) - new Date(`${heute}T12:00`)) / 864e5), tage = (n) => `${n} ${n === 1 ? 'Tag' : 'Tage'}`;
  function ferien() {
    if (!a.land || a.schule === 'Uni / Hochschule') return null;
    const f = (FERIEN[LAND_CODES[a.land]] || []).find(([, ende]) => ende >= heute); if (!f) return null;
    const jetzt = f[0] <= heute; return { name: f[2], jetzt, n: jetzt ? tageBis(f[1]) + 1 : tageBis(f[0]) };
  }
  const stufen = () => { const g = gradeLevels(a.schule); return { ...g, list: ['Gymnasium', 'Gesamtschule'].includes(a.schule) ? g.list.filter((n) => n > 4) : g.list }; };

  /* ---------- Seiten: bild(t, w) und ball(t, w); t = Sekunden seit dem Öffnen, w = Sekunden seit der Auswahl oder −1 ---------- */
  const par = (x) => 40 - 0.0075 * x * x;
  const wippe = (t) => 9 * Math.sin((t - 0.6) * 2.5) * von(t, 0.6, 1.1), rollt = (t) => 58 * Math.sin((t - 0.95) * 2.5) * von(t, 0.6, 1.1);
  let kal = { j: +heute.slice(0, 4), m: +heute.slice(5, 7) - 1 };
  const kalDaten = () => { const erster = (new Date(kal.j, kal.m, 1).getDay() + 6) % 7, n = new Date(kal.j, kal.m + 1, 0).getDate(), reihen = Math.ceil((erster + n) / 7), dy = reihen > 5 ? 40 : 48; return { n, r: reihen > 5 ? 17 : 18.5, ort: (d) => [-141 + ((erster + d - 1) % 7) * 47, -66 + Math.floor((erster + d - 1) / 7) * dy], iso: (d) => `${kal.j}-${String(kal.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}` }; };
  const KS = 0.186, staat = (x, y) => [(x - 750) * KS, (y - 1000) * KS];
  const CODE_LAND = Object.fromEntries(Object.entries(LAND_CODES).map(([name, c]) => [`DE-${c}`, name]));
  const landOrt = () => { const s = ANM_KARTE.items.find((i) => CODE_LAND[i[0]] === a.land); return s && [...staat(s[2], s[3]), a.land === 'Bremen' || a.land === 'Hamburg' || a.land === 'Berlin' || a.land === 'Saarland' ? 9 : 13]; };
  const stufe = (i, n) => { const br = 316 / n; return { x: -158 + (i + 0.5) * br, b: br - Math.min(8, br * 0.25), h: 26 + i * (152 / Math.max(8, n - 1)) }; };
  const FAECHER = ['Mathe', 'Deutsch', 'Englisch', 'Chemie', 'Bio', 'Geschichte'];
  const FACH_BILD = {
    Mathe: [K, `<path d="M-30 -34Q0 62 30 -34" fill="none" stroke="${B}" stroke-width="9" stroke-linecap="round"/>`], Deutsch: [W, txt(0, 34, 96, 'ß', K)], Englisch: [B, txt(0, 20, 62, 'the')],
    Chemie: [B, '<path d="M-13 -46V-14L-38 34Q-42 46 -30 46H30Q42 46 38 34L13 -14V-46" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="M-21 44H21L30 18H-30Z" fill="#fff"/><path d="M-20 -46H20" stroke="#fff" stroke-width="9" stroke-linecap="round"/>'],
    Bio: [K, `<path d="M-34 42C-52 -14 -14 -46 40 -44C44 12 14 52 -34 42ZM-44 54C-26 22 -6 2 18 -18" fill="#fff" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`],
    Geschichte: [W, `<path d="M-42 -40H42V-26H-42ZM-32 -20H-18V32H-32ZM-7 -20H7V32H-7ZM18 -20H32V32H18ZM-46 38H46V52H-46Z" fill="${K}"/>`],
  };
  const block = (i) => [-119 + (i % 3) * 119, i < 3 ? -83 : 83];
  // Handschrift: Der Ball wird der i-Punkt, sonst der Punkt am Ende
  const mess = document.createElement('canvas').getContext('2d');
  function schrift() {
    const n = a.name.trim() || ''; mess.font = '100px "Patrick Hand"';
    const s = Math.min(150, 29000 / Math.max(1, mess.measureText(n).width + 24)), f = s / 100, br = mess.measureText(n).width * f, x = -br / 2 - (n.includes('i') ? 0 : 9), i = n.indexOf('i');
    return { n, s, x, ball: !n ? [-120, 22, 11] : i >= 0 ? [x + (mess.measureText(n.slice(0, i)).width + mess.measureText('i').width / 2) * f, 33 - s * 0.66, Math.max(6, s * 0.1)] : [x + br + s * 0.1, 33 - s * 0.07, Math.max(6, s * 0.09)] };
  }
  let letzte = 0, verlust = 0, takt = 1; // Uhr der Bewegung, takt = Dauer des letzten Bildes in Sechzigstelsekunden
  const weich = {}; // Werte, die ihrem Ziel sanft folgen
  const folg = (k, ziel, schnell = 0.2) => { const x = weich[k] ?? ziel; return (weich[k] = Math.abs(ziel - x) < 0.001 || RUHIG ? ziel : x + (ziel - x) * (1 - (1 - schnell) ** takt)); };

  const kachelZahl = (n) => txt(0, 33, String(n).length > 2 ? 74 : 92, n, W);
  function kacheln(t) {
    const f = ferien(), l = [];
    if (a.datum) l.push([B, kachelZahl(tageBis(a.datum)), `${a.fach === 'Kein Test' || !a.fach ? '' : `${a.fach}-`}Test`, tageBis(a.datum) ? `noch ${tage(tageBis(a.datum))}` : 'heute']);
    if (f) l.push([W, txt(0, 33, f.n > 99 ? 74 : 92, Math.round(misch(f.n + 25, f.n, aus(von(t, 0.9, 2)))), K), f.name, `noch ${tage(f.n)}`]);
    const m = a.min || 25;
    l.push([K, `<circle r="50" fill="none" stroke="#23262f" stroke-width="13"/><circle r="50" fill="none" stroke="${B}" stroke-width="13" pathLength="60" stroke-dasharray="${m * einAus(von(t, 1, 2))} 100" transform="rotate(-90)"/>${txt(0, 9, 26, `${m}:00`)}`, 'Fokus-Timer', `${m} Minuten`]);
    if (a.klasse) l.push([B, [0, 1, 2, 3].map((i) => `<rect x="${-58 + i * 30}" y="${24 - i * 20}" width="25" height="${26 + i * 20}" rx="6" fill="${i === 3 ? K : W}"/>`).join('') + txt(-30, -12, 42, `${a.klasse}.`), stufen().unit(a.klasse), a.schule || '']);
    const ort = { 1: [[0, 9]], 2: [[-91, 9], [91, 9]], 3: [[-91, -100], [91, -100], [-91, 118]], 4: [[-91, -100], [91, -100], [-91, 118], [91, 118]] }[l.length];
    return l.map((k, n) => ({ k, ort: ort[n] }));
  }

  const S = {
    start: { voll: 1, bg: K, w: 340, h: 330,
      ball(t) { const r = 27, q = Math.max(0, t - 0.85), x = -150 * Math.exp(-0.95 * q) * Math.cos(3.6 * q), s = 0.015 * x, n = Math.hypot(s, 1), f = von(t, 0.3, 0.85); return [x + s / n * (r + 12), par(x) - (r + 12) / n - (1 - f * f) * 460 + 80, r]; },
      bild: (t) => `${gitter(1500, 700)}<path d="M-1500 120H1500M-46 -700V170" stroke="#4a4e5e" stroke-width="2"/>${zug(`M-330 ${par(-330) + 80}Q0 ${40 + 0.0075 * 108900 + 80} 330 ${par(330) + 80}`, einAus(von(t, 0.05, 0.95)), B, 24)}` },
    alter: { bg: B, zeit: 0.95,
      ball(t, w) { const k = this.kipp(t, w) * PI / 180, x = w < 0 ? rollt(t) : misch(rollt(t - w), a.alter === 'under' ? -104 : 104, aus(von(w, 0, 0.6))), y = -34; return [x * Math.cos(k) - y * Math.sin(k), 62 + x * Math.sin(k) + y * Math.cos(k), 25]; },
      kipp: (t, w) => (w < 0 ? wippe(t) : misch(wippe(t - w), a.alter === 'under' ? -14 : 14, aus(von(w, 0, 0.5)))),
      bild(t, w) { const u = a.alter === 'under', d = w < 0 ? 0 : von(w, 0, 0.3); return `<g opacity="${u ? 1 : 1 - 0.65 * d}">${auf(-88, -46, von(t, 0.45, 0.9), txt(0, 28, 94, '15'))}</g><g opacity="${u ? 1 - 0.65 * d : 1}">${auf(88, -46, von(t, 0.6, 1.05), txt(0, 28, 94, '16'))}</g><path d="M0 68L300 1045H-300Z" fill="${K}"/><g transform="translate(0 62) rotate(${this.kipp(t, w)})"><rect x="-142" y="-9" width="284" height="18" rx="9" fill="#fff"/></g>`; } },
    name: { bg: W,
      ball(t) { const z = schrift().ball; const b = [folg('nx', z[0]), folg('ny', z[1]), folg('nr', z[2])]; if (!a.name.trim()) b[1] -= Math.abs(Math.sin((t - 0.7) * 3.4)) * 34; return b; },
      bild() { let l = ''; for (let y = -693; y <= 700; y += 66) l += `M-1500 ${y}H1500`; const s = schrift(); return `<path d="${l}" stroke="#d9e0f2" stroke-width="2"/>${s.n ? `<text x="${s.x}" y="33" font-size="${s.s}" class="hand" fill="${B}" stroke="${B}" stroke-width="${s.s * 0.045}" stroke-linejoin="round">${escapeHtml(s.n.replace('i', 'ı'))}</text>` : ''}`; } },
    schule: { bg: K, zeit: 0.85,
      ball: (t, w) => [0, -38, 23 + (w < 0 ? 0 : 5 * Math.sin(von(w, 0, 0.5) * PI))],
      bild(t) { const h = aus(von(t, 0.35, 1)), f = [], wi = 3 * Math.sin(t * 6); for (let s = 0; s < 4; s++) for (let z = 0; z < 2; z++) f.push(`<rect x="${[-128, -86, 58, 100][s]}" y="${[42, 94][z]}" width="28" height="34" rx="4" fill="${t > 1 + (s + z * 4) * 0.13 ? W : '#22619a'}"/>`);
        return `<g transform="translate(0 ${(1 - h) * 330})"><rect x="-148" y="18" width="296" height="160" rx="6" fill="${B}"/><path d="M-50 180V-52L0 -96L50 -52V180Z" fill="#4c97d3"/><path d="M0 -92V-142" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M2 -141H${40 + wi}L${32 + wi} -128L${40 + wi} -115H2Z" fill="#fff"/><path d="M-22 170V112A22 22 0 0 1 22 112V170Z" fill="#fff"/>${f.join('')}</g><rect x="-1500" y="150" width="3000" height="900" fill="#1b1d24"/>`; },
      drauf(t, w) { const d = w < 0 ? 0 : 360 * einAus(von(w, 0, 0.7)); return `<g transform="translate(0 -38)" stroke="${K}" stroke-width="4.5" stroke-linecap="round" opacity="${von(t, 0.75, 0.95)}"><path d="M0 0L0 -13" transform="rotate(${misch(-300, 0, aus(von(t, 0.8, 2.4))) + d})"/><path d="M0 0L0 -9" transform="rotate(${misch(120, 240, aus(von(t, 0.8, 2.4))) + d / 12})"/></g>`; } },
    klasse: { bg: B, zeit: () => 0.9 + Math.min(1.5, stufen().list.indexOf(a.klasse) * 0.28),
      hupf(w) { const k = stufen().list.indexOf(a.klasse); if (w < 0 || k < 0) return [0, 0, 0]; const q = w / Math.min(0.28, 1.5 / Math.max(1, k)); return q >= k ? [k, 0, 1] : [Math.floor(q), q % 1, 0]; },
      ball(t, w) { const n = stufen().list.length, r = Math.min(22, stufe(0, n).b * 0.8), oben = (i) => 165 - stufe(i, n).h - r - 3, [i, p, da] = this.hupf(w); if (w < 0) return [stufe(0, n).x, oben(0) - (t < 0.7 ? 0 : Math.abs(Math.sin((t - 0.7) * 2 * PI)) * 34), r]; if (da || i >= n - 1) return [stufe(i, n).x, oben(i), r]; return [misch(stufe(i, n).x, stufe(i + 1, n).x, p), misch(oben(i), oben(i + 1), p) - Math.sin(p * PI) * 42, r]; },
      bild(t, w) { const l = stufen().list, n = l.length, [i, , da] = this.hupf(w), zahl = `${l[i]}.`;
        return l.map((k, j) => { const s = stufe(j, n), h = s.h * feder(von(t, 0.3 + j * 0.05, 0.75 + j * 0.05)), an = da && j === i; return `<rect x="${s.x - s.b / 2}" y="${165 - h}" width="${s.b}" height="${Math.max(0, h + 10)}" rx="${Math.min(7, s.b / 3)}" fill="${an ? K : W}"/>${h > 18 ? txt(s.x, 156, n > 12 ? 11.5 : 14, k, an ? W : K) : ''}`; }).join('') + (t > 0.55 ? txt(-150, -28, 112, zahl, W, 'links') : ''); } },
    land: { bg: K, h: 410,
      ball(t, w) { const z = landOrt(), h = [0, -20 + 9 * Math.sin(t * 2.4), 15]; if (w < 0 || !z) return h; const p = von(w, 0, 0.75), v = this.vorher || h; return [misch(v[0], z[0], aus(von(p, 0, 0.7))), p < 0.35 ? v[1] - Math.sin(p / 0.35 * PI / 2) * 46 : misch(v[1] - 46, z[1], prall(von(p, 0.35, 1))), misch(v[2], z[2], p)]; },
      fest: () => a.land, rein: (g, t) => g.firstChild.childNodes.forEach((n, i) => { const p = aus(von(t, 0.35 + i * 0.045, 0.85 + i * 0.045)); setz(n, { opacity: p, transform: `translate(0 ${-1290 * (1 - p)})` }); }), bild: () => `<g class="staaten" transform="scale(${KS}) translate(-750 -1000)">${ANM_KARTE.items.slice().sort((x, y) => y[3] - x[3]).map((i) => `<path class="staat ${CODE_LAND[i[0]] === a.land ? 'da' : ''}" opacity="0" d="${i[1]}"/>`).join('')}</g>` },
    fach: { bg: K, zeit: 1.1, i: () => FAECHER.indexOf(a.fach),
      idle(t) { const f = [0, 1, 5, 3], q = Math.max(0, t - 0.9) / 0.5, i = Math.floor(q) % 4, p = q % 1; const b = wurf([...block(f[i]), 20], [...block(f[(i + 1) % 4]), 20], einAus(p), 26); return b; },
      ball(t, w) { if (w < 0) return this.idle(t); const z = einAus(von(w, 0.05, 0.65)); return wurf(this.idle(t - w), a.fach === 'Mathe' ? [0, 50, 24] : [118, -112, 24], z, 40); },
      bild(t, w) { const i = this.i(), z = w < 0 ? 0 : einAus(von(w, 0.05, 0.65)); const zelle = (f, n) => { const [x, y] = block(n), [bg, s] = FACH_BILD[f]; return `<g transform="translate(${x} ${y})" opacity="${von(t, 0.25 + n * 0.07, 0.45 + n * 0.07)}"><rect x="${n % 3 === 0 ? -1500 : -60}" y="${n < 3 ? -900 : -83.5}" width="${n % 3 === 1 ? 120 : 1560}" height="983.5" fill="${bg}"/><g transform="scale(${Math.max(0, feder(von(t, 0.3 + n * 0.07, 0.8 + n * 0.07)))})">${s}</g></g>`; };
        let o = [0, 2, 1, 3, 5, 4].map((n) => zelle(FAECHER[n], n)).join('');
        if (w >= 0 && a.fach !== 'Kein Test') { const [x, y] = i < 0 ? [0, 0] : block(i), bg = i < 0 ? B : FACH_BILD[a.fach][0], g = misch(i < 0 ? 0 : 60, 1500, z ** 2), h = misch(i < 0 ? 0 : 83.5, 1500, z ** 2);
          o += `<rect x="${x - g}" y="${y - h}" width="${g * 2}" height="${h * 2}" fill="${bg}"/>${a.fach === 'Mathe' ? `<g opacity="${z}">${gitter(1500, 700, 46)}</g>${zug('M-240 -696Q0 832 240 -696', 1, B, 18).replace('/>', ` opacity="${von(z, 0.5, 1)}"/>`)}` : ''}<g transform="translate(${misch(x, 0, z)} ${misch(y, 0, z)}) scale(${misch(i < 0 ? 0 : 1, 2, z)})" opacity="${a.fach === 'Mathe' ? 1 - von(z, 0.3, 0.7) : 1}">${i < 0 ? txt(0, 14, 40, subjectShort(a.fach)) : FACH_BILD[a.fach][1]}</g>`; }
        return o; } },
    datum: { bg: B,
      ball(t, w) { const v = this.vorher || [0, -141, 14], z = kalDaten(), i = a.datum.slice(0, 7) === z.iso(1).slice(0, 7); if (w < 0 || !a.datum) return [0, -141, 14]; if (!i) return wurf(v, [0, -141, 14], von(w, 0, 0.4), 0); const [x, y] = z.ort(+a.datum.slice(8)), p = von(w, 0, 0.85); return [misch(v[0], x, aus(von(p, 0, 0.35))), p < 0.25 ? v[1] : misch(v[1], y, prall(von(p, 0.25, 1))), misch(v[2], z.r, von(p, 0, 0.4))]; },
      bild(t, w) { const z = kalDaten(), g = a.datum.slice(0, 7) === z.iso(1).slice(0, 7) && w > 0.8 ? +a.datum.slice(8) : 0, h = heute.slice(0, 7) === z.iso(1).slice(0, 7) ? +heute.slice(8) : 0, reihe = g && h && g > h && z.ort(g)[1] === z.ort(h)[1], frueh = kal.j === +heute.slice(0, 4) && kal.m === +heute.slice(5, 7) - 1;
        return `<text x="-159" y="-135" font-size="18" fill="#fff" class="links eng">${new Date(kal.j, kal.m, 1).toLocaleDateString('de-DE', { month: 'long' })} ${kal.j}</text><path d="M112 -149l-8 8l8 8" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="${frueh ? 0.3 : 1}"/><path d="M146 -149l8 8l-8 8" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
          ${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d, i) => txt(-141 + i * 47, -99, 14, d, W, 'eng')).join('')}${Array.from({ length: z.n }, (_, i) => { const d = i + 1, [x, y] = z.ort(d), alt = z.iso(d) < heute; return auf(x, y, von(t, 0.35 + i * 0.016, 0.7 + i * 0.016), `<circle r="${z.r}" fill="${d === h ? W : K}"/>${reihe && d > h && d < g ? '' : txt(0, 5.5, 15.5, d, d === h ? K : alt ? '#7b8190' : W, 'eng')}`); }).join('')}${reihe ? zug(`M${z.ort(h)[0] + z.r} ${z.ort(h)[1]}H${z.ort(g)[0]}`, aus(von(w, 0.85, 1.25)), W, 8) : ''}`; },
      drauf(t, w) { const z = kalDaten(); if (w < 0.8 || a.datum.slice(0, 7) !== z.iso(1).slice(0, 7)) return ''; const d = +a.datum.slice(8), [x, y] = z.ort(d); return txt(x, y + 5.5, 15.5, d, K, 'eng'); } },
    fokus: { bg: W, zeit: 1, ziel: () => a.min || 15,
      ball() { const k = (weich.min || 0) / 60 * 2 * PI; return [Math.sin(k) * 112, -Math.cos(k) * 112, 22]; },
      bild(t) { const m = t < 0.6 ? (weich.min = 0) : folg('min', this.ziel(), 0.09); return `<circle r="112" fill="none" stroke="#dbe7f2" stroke-width="28"/><circle r="112" fill="none" stroke="${B}" stroke-width="28" pathLength="60" stroke-dasharray="${m} 100" transform="rotate(-90)"/>${txt(0, 21, 60, `${Math.round(m)}:00`, K)}`; } },
    fertig: { voll: 1, bg: G, w: 356, h: 440, cy: 31,
      ball(t) { const l = kacheln(9), z = l[l.length - 1], kl = z.k[2] !== 'Fokus-Timer', y = kl ? z.ort[1] - 51 : z.ort[1] - 50, x = kl ? z.ort[0] + 44.5 : z.ort[0]; return [x, misch(-420, y, prall(von(t, 1.05, 1.85))), kl ? 15 : 9]; },
      bild: (t) => kacheln(t).map(({ k, ort: [x, y] }, n) => { const p = feder(von(t, 0.35 + n * 0.13, 0.95 + n * 0.13)); return p <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${Math.max(0, p)}) rotate(${(1 - p) * -14})"><rect x="-83" y="-74" width="166" height="148" rx="18" fill="${k[0]}" ${k[0] === K ? 'stroke="#2b2e38" stroke-width="1.5"' : ''}/>${k[1]}</g><g opacity="${von(t, 0.8 + n * 0.13, 1.1 + n * 0.13)}"><text class="links eng" x="${x - 80}" y="${y + 98}" font-size="17" fill="#fff" style="font-weight:650">${escapeHtml(k[2])}</text><text class="links" x="${x - 80}" y="${y + 118}" font-size="14.5" fill="#a9adb6" style="font-weight:450;letter-spacing:0">${escapeHtml(k[3])}</text></g>`; }).join('') },
    konto: { bg: B,
      ball(t) { const q = Math.max(0, t - 0.9) / 0.85, i = Math.floor(q) % 2, l = [[-104, -26, 20], [62, -82, 20]]; return wurf(l[i], l[1 - i], q % 1, 62); },
      bild(t) { const p = aus(von(t, 0.3, 0.9)), q = aus(von(t, 0.42, 1.02)), z = (w) => [0, 1, 2].map((i) => zug(`M${-w} ${i * 20}H${w * [1, 0.4, 0.7][i]}`, aus(von(t, 1.2 + i * 0.2, 1.6 + i * 0.2)), i ? W : B, 8)).join(''); return `<g transform="translate(62 ${(1 - q) * 260})"><rect x="-96" y="-62" width="192" height="130" rx="12" fill="#fff"/><rect x="-86" y="-52" width="172" height="110" rx="5" fill="${K}"/><g transform="translate(4 -20)">${z(48)}</g><path d="M-112 68H112L101 84H-101Z" fill="#fff"/></g><g transform="translate(-104 ${(1 - p) * 300})"><rect x="-46" y="-6" width="92" height="160" rx="16" fill="#fff" stroke="${B}" stroke-width="7"/><rect x="-35" y="9" width="70" height="130" rx="7" fill="${K}"/><g transform="translate(0 46)">${z(22)}</g></g>`; } },
    user: { bg: W, winkel: (t) => 16 * Math.exp(-1.1 * Math.max(0, t - 0.5)) * Math.cos((t - 0.5) * 4.2),
      ball(t) { const k = this.winkel(t) * PI / 180; return [-Math.sin(k) * 130, -190 + Math.cos(k) * 130, 20]; },
      bild(t) { const n = a.user, s = Math.min(38, 340 / Math.max(6, n.length)); return `<g transform="translate(0 -190) rotate(${this.winkel(t)}) translate(0 190)"><path d="M-70 -1000L0 -66L70 -1000" fill="none" stroke="${K}" stroke-width="13" stroke-linejoin="round"/><rect x="-126" y="-44" width="252" height="172" rx="20" fill="${B}"/><rect x="-24" y="-32" width="48" height="10" rx="5" fill="#fff"/><rect x="-108" y="6" width="216" height="104" rx="10" fill="#fff"/>${txt(0, 58 + s * 0.35, s, n, K)}</g>`; } },
    pw: { bg: B, ball: () => [0, 58, 21],
      bild(t) { const z = folg('schloss', a.pw.length >= 8 ? 1 : 0, 0.24), h = aus(von(t, 0.3, 0.8)); return `<g transform="translate(0 ${(1 - h) * 300})"><path d="M-54 8V-52A54 54 0 0 1 54 -52V${misch(-32, 8, z)}" transform="translate(0 ${misch(-34, 0, z)})" fill="none" stroke="#fff" stroke-width="25"/><rect x="-94" y="-8" width="188" height="140" rx="24" fill="${K}"/><path d="M0 62V94" stroke="${Y}" stroke-width="14" stroke-linecap="round"/></g>`; } },
    code: { bg: K, y: (t) => -14 + 7 * Math.sin(t * 2.6) - (1 - prall(von(t, 0.4, 1.2))) * 230,
      ball(t) { return [0, this.y(t), 24]; },
      bild(t) { const welle = (y, h, s, f) => { let d = `M-1500 ${y}`; for (let x = -1500; x <= 1500; x += 25) d += `L${x} ${(y + h * Math.sin(x / 38 + t * s)).toFixed(1)}`; return `<path d="${d}V1000H-1500Z" fill="${f}"/>`; }, r = (g) => `${(82 * Math.cos(g * PI / 180)).toFixed(1)} ${(82 * Math.sin(g * PI / 180)).toFixed(1)}`;
        return `${welle(62, 9, 2.4, '#1d4f7a')}<g transform="translate(0 ${this.y(t)}) rotate(${6 * Math.sin(t * 2)})"><circle r="82" fill="none" stroke="#fff" stroke-width="44"/>${[0, 90, 180, 270].map((g) => `<path d="M${r(g + 27)}A82 82 0 0 1 ${r(g + 63)}" fill="none" stroke="${B}" stroke-width="44"/>`).join('')}</g>${welle(88, 9, -2.8, B)}`; } },
  };

  /* ---------- Bausteine der Seiten ---------- */
  const haken = () => uiIcon('check');
  const weiter = (text = 'Weiter', extra = {}) => el('button', { type: 'submit', class: 'an-btn', form: 'an-form', ...extra }, text);
  const link = (text, tun) => el('button', { type: 'button', class: 'an-link', onclick: tun }, text);
  const wahl = (liste, akt, cls, tun) => { const box = el('div', { class: `an-wahl ${cls}`, role: 'group', 'aria-labelledby': 'an-titel' }, liste.map(([wert, text = wert]) => el('button', { type: 'button', class: 'an-o', 'aria-pressed': String(wert === akt), onclick: (e) => { $$('.an-o', box).forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); tun(wert); } }, String(text), cls.includes('fuenf') ? null : haken()))); return box; };
  const fehler = (text = '') => { const p = $('.an-fehler', box), f = $('.an-feld', box); if (p) p.textContent = text; if (f) { f.classList.remove('falsch'); if (text) { void f.offsetWidth; f.classList.add('falsch'); buzz?.([20, 40, 20]); $('input', f).focus(); } } return false; };
  const feld = (attr, extra) => el('div', { class: 'an-feld' }, el('input', { 'aria-labelledby': 'an-titel', 'aria-describedby': 'an-fehler', ...attr }), extra);
  const meldung = () => el('p', { class: 'an-fehler', id: 'an-fehler', role: 'alert' });
  // Auswahl getroffen: Bild antworten lassen, dann von selbst weiter
  let warte = null;
  const gewaehlt = (tun) => { clearTimeout(warte); s.vorher = letzterBall; wahlZeit = jetzt(); const z = typeof s.zeit === 'function' ? s.zeit() : s.zeit; if (z) warte = setTimeout(tun || vor, RUHIG ? 250 : z * 1000); wach(); };

  const SEITEN = {
    start: () => [['NextClassmate', el('p', {}, 'Die kostenlose Lern-App für Tests, Hausaufgaben, Stundenplan und Noten.')],
      [weiter('Los geht’s'), ALTER === 'under' ? '' : link(ALTER ? 'Ich habe schon ein Konto' : 'Ich bin 16 oder älter und habe schon ein Konto', () => { zu(() => { alterGesagt('ok', true); $('#login').scrollTop = 0; }); }),
        el('p', { class: 'an-recht' }, el('a', { href: 'rechtliches.html#impressum' }, 'Impressum'), ' · ', el('a', { href: 'rechtliches.html#datenschutz' }, 'Datenschutz'), ' · ', el('a', { href: 'rechtliches.html#nutzung' }, 'Nutzung'), ' · ', el('a', { href: 'umzug.html' }, 'Alte Daten holen'))]],
    alter: () => [['Bist du schon 16?', el('p', {}, 'Du kannst in jedem Alter alles lernen. Ein Konto gibt es aber erst ab 16. Wir merken uns nur deine Antwort, nicht dein Geburtsdatum.'), wahl([['under', 'Unter 16'], ['ok', '16 oder älter']], a.alter, '', (x) => { a.alter = x; gewaehlt(DIREKT ? () => zu(fertig) : vor); })], []],
    name: () => { const knopf = weiter('Weiter', { disabled: !a.name.trim() });
      return [['Wie heißt du?', el('p', {}, 'Vorname oder Spitzname, wie du magst.'), feld({ value: a.name, maxlength: 20, placeholder: 'Dein Name', autocomplete: 'given-name', autocapitalize: 'words', enterkeyhint: 'next', oninput: (e) => { a.name = e.target.value; knopf.disabled = !a.name.trim(); if ($('.an-fehler', box).textContent) fehler(); wach(); } }), meldung()], [knopf, link('Überspringen', () => { a.name = ''; vor(); })]]; },
    schule: () => [['Auf welche Schule gehst du?', wahl([['Gymnasium'], ['Realschule'], ['Gesamtschule'], ['Hauptschule'], ['Grundschule'], ['Berufsschule'], ['Uni / Hochschule', 'Uni'], ['Andere Schule', 'Andere']], a.schule, 'zwei', (x) => { if (x !== a.schule) a.klasse = 0; a.schule = x; gewaehlt(); })], [link('Überspringen', () => { a.schule = ''; a.klasse = 0; vor(); })]],
    klasse: () => { const g = stufen(); return [[{ Klasse: 'In welche Klasse gehst du?', Lehrjahr: 'In welchem Lehrjahr bist du?', Semester: 'In welchem Semester bist du?' }[g.label], el('p', {}, 'Du bekommst Lernzettel, die zu dir passen.'), wahl(g.list.map((n) => [n]), a.klasse, 'fuenf', (x) => { a.klasse = x; gewaehlt(); })], [link('Überspringen', () => { a.klasse = 0; vor(); })]]; },
    land: () => { const knopf = weiter('Weiter', { disabled: !a.land }), platz = el('div', { 'aria-live': 'polite' }), huelle = el('div', { class: 'an-land' });
      const zeig = () => { const f = ferien(); huelle.classList.toggle('da', !!a.land); knopf.disabled = !a.land; sel.value = a.land; platz.replaceChildren(...(f ? [el('div', { class: 'an-ferien' }, el('span', {}, f.name), el('b', {}, f.jetzt ? `noch ${tage(f.n)}` : `in ${f.n} ${f.n === 1 ? 'Tag' : 'Tagen'}`))] : [])); };
      const nimm = (l) => { if (!l || l === a.land) return; a.land = l; zeig(); gewaehlt(); };
      const sel = el('select', { 'aria-labelledby': 'an-titel', onchange: (e) => nimm(e.target.value) }, el('option', { value: '', disabled: true }, 'Tippe auf die Karte oder hier'), Object.keys(LAND_CODES).map((l) => el('option', { value: l }, l)));
      huelle.append(sel, uiIcon('chevron-down')); zeig();
      s.tipp = (x, y) => { const p = [x / KS + 750, y / KS + 1000]; let best = null, weit = 170; for (const i of ANM_KARTE.items) { const klein = ['DE-HB', 'DE-HH', 'DE-BE', 'DE-SL'].includes(i[0]), d = Math.hypot(p[0] - i[2], p[1] - i[3]); if (klein && d < 60) { best = i; break; } if (mess.isPointInPath(new Path2D(i[1]), ...p)) { best = i; weit = 0; } else if (d < weit) { best = i; weit = d; } } if (best) nimm(CODE_LAND[best[0]]); };
      return [['In welchem Bundesland?', el('p', {}, 'Dann siehst du, wann Ferien sind.'), huelle, platz], [knopf, link('Überspringen', () => { a.land = ''; vor(); })]]; },
    fach: () => { const nimm = (x) => { a.fach = x; if (x === 'Kein Test') a.datum = ''; gewaehlt(); };
      const mehr = (x) => { if (x !== 'Andere') return nimm(x); $('.an-wahl', box).replaceWith(wahl([...COMMON_SUBJECTS.filter((f) => !FAECHER.includes(f)).map((f) => [f]), ['Kein Test']], a.fach, 'zwei viele', nimm)); $('.an-wahl .an-o', box).focus({ preventScroll: true }); };
      return [['Worin schreibst du als Nächstes einen Test?', wahl([...['Mathe', 'Deutsch', 'Englisch', 'Bio', 'Chemie', 'Geschichte'].map((f) => [f]), ['Andere', a.fach && !FAECHER.includes(a.fach) && a.fach !== 'Kein Test' ? a.fach : 'Andere'], ['Kein Test']], a.fach, 'zwei', mehr)], []]; },
    datum: () => { const knopf = weiter('Weiter', { disabled: !a.datum }), raus = el('output', {}), pfeil = (d, icon, name) => el('button', { type: 'button', class: 'an-o', 'aria-label': name, onclick: () => nimm(iso(addDays(new Date(`${a.datum || heute}T12:00`), a.datum || d > 0 ? d : 0))) }, uiIcon(icon)), minus = pfeil(-1, 'chevron-left', 'Einen Tag früher'), plus = pfeil(1, 'chevron-right', 'Einen Tag später');
      const zeig = () => { raus.className = a.datum ? 'da' : ''; knopf.disabled = !a.datum; minus.disabled = !a.datum || a.datum <= heute; const n = a.datum && tageBis(a.datum); raus.replaceChildren(...(a.datum ? [el('span', {}, new Date(`${a.datum}T12:00`).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.,', ',')), el('span', {}, n === 0 ? 'heute' : n === 1 ? 'morgen' : tage(n))] : ['Tippe auf einen Tag'])); };
      const nimm = (d) => { if (d < heute) return; a.datum = d; kal = { j: +d.slice(0, 4), m: +d.slice(5, 7) - 1 }; zeig(); gewaehlt(); };
      s.tipp = (x, y) => { if (y < -118) { const d = x > 129 && x < 178 ? 1 : x > 80 ? -1 : 0, m = kal.j * 12 + kal.m + d, m0 = +heute.slice(0, 4) * 12 + +heute.slice(5, 7) - 1; if (d && m >= m0 && m < m0 + 12) { kal = { j: Math.floor(m / 12), m: m % 12 }; if (a.datum) { s.vorher = letzterBall; wahlZeit = jetzt(); } wach(); } return; } const z = kalDaten(); for (let d = 1; d <= z.n; d++) { const [px, py] = z.ort(d); if (Math.hypot(x - px, y - py) < 23) return nimm(z.iso(d)); } };
      zeig(); return [[a.fach ? `Wann ist der ${a.fach}-Test?` : 'Wann ist der Test?', el('p', {}, 'Dann siehst du immer, wie viel Zeit noch ist.'), el('div', { class: 'an-tag' }, minus, raus, plus)], [knopf, link('Weiß ich noch nicht', () => { a.datum = ''; vor(); })]]; },
    fokus: () => [['Wie lange lernst du am Stück?', el('p', {}, 'So stellen wir deinen Fokus-Timer ein.'), wahl([15, 25, 45, 60].map((n) => [n, `${n} min`]), a.min, 'zwei', (x) => { a.min = x; gewaehlt(); })], [link('Überspringen', () => { a.min = 0; vor(); })]],
    fertig: () => [[a.name.trim() ? `Passt, ${a.name.trim()}.` : 'Passt.', el('p', {}, 'Das ist jetzt für dich eingestellt.')], [weiter(a.alter === 'ok' && ACCOUNTS_READY ? 'Weiter' : 'Los geht’s')]],
    konto: () => [['Auch auf anderen Geräten lernen?', el('p', {}, 'Mit Konto hast du alles auf Handy, iPad und Computer. Ohne Konto bleibt es auf diesem Gerät.')], [weiter('Konto erstellen'), el('button', { type: 'button', class: 'an-btn rand', onclick: () => zu(enterApp) }, 'Ohne Konto weiter')]],
    user: () => [['Denk dir einen Benutzernamen aus', el('p', {}, 'Kein echter Name, keine E-Mail nötig.'), feld({ name: 'username', value: a.user, maxlength: 20, placeholder: 'Benutzername', autocomplete: 'username', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'next', oninput: (e) => { a.user = e.target.value.trim(); if ($('.an-fehler', box).textContent) fehler(); wach(); } }), meldung()], [weiter(), link('Doch ohne Konto weiter', () => zu(enterApp))]],
    pw: () => { const staerke = el('div', { class: 'an-staerke', 'aria-hidden': 'true' }, Array.from({ length: 8 }, () => el('i'))), zeig = () => $$('i', staerke).forEach((x, i) => x.classList.toggle('da', i < a.pw.length));
      const f = feld({ name: 'password', type: 'password', value: a.pw, placeholder: 'Passwort', autocomplete: 'new-password', enterkeyhint: 'go', oninput: (e) => { a.pw = e.target.value; zeig(); if ($('.an-fehler', box).textContent) fehler(); wach(); } }, el('button', { type: 'button', 'aria-label': 'Passwort anzeigen', 'aria-pressed': 'false', onclick: (e) => { const i = $('input', f), an = i.type === 'password'; i.type = an ? 'text' : 'password'; e.currentTarget.setAttribute('aria-pressed', String(an)); } }, uiIcon('eye')));
      zeig(); return [['Und ein Passwort', el('p', {}, 'Mindestens 8 Zeichen.'), el('input', { type: 'text', name: 'username', autocomplete: 'username', value: a.user, hidden: true, readonly: true }), f, staerke, meldung()], [weiter('Konto erstellen'), el('p', { class: 'an-recht' }, 'Damit stimmst du den ', el('a', { href: 'rechtliches.html#nutzung', target: '_blank' }, 'Nutzungsbedingungen'), ' zu. Infos zu deinen Daten: ', el('a', { href: 'rechtliches.html#datenschutz', target: '_blank' }, 'Datenschutz'))]]; },
    code: () => { const knopf = weiter('Ich habe ihn gesichert'); return [['Dein Notfall-Code', el('p', {}, 'Passwort vergessen? Nur mit diesem Code kommst du wieder rein. Heb ihn gut auf.'), el('div', { class: 'an-code' }, a.code)], [el('button', { type: 'button', class: 'an-btn', onclick: () => $('#recovery-image').click() }, 'Als Bild speichern'), link('Kopieren', () => $('#recovery-copy').click()), Object.assign(knopf, { className: 'an-btn rand' })]]; },
  };

  /* ---------- Ablauf ---------- */
  const FOLGE = ['start', 'alter', 'name', 'schule', 'klasse', 'land', 'fach', 'datum', 'fokus', 'fertig', 'konto', 'user', 'pw', 'code'];
  const FRAGEN = FOLGE.filter((k) => !S[k].voll && !(k === 'alter' && ALTER));
  const dabei = (k) => !(k === 'alter' && ALTER) && !(k === 'klasse' && !a.schule) && !(k === 'land' && a.schule === 'Uni / Hochschule') && !(k === 'datum' && (!a.fach || a.fach === 'Kein Test'));
  let seite = 'start', s = S.start, anfang = 0, wahlZeit = -1, alt = null, wechsel = 0, letzterBall = [0, 0, 20], letzterOrt = null, raf = 0, sperre = false, gespeichert = false;
  const jetzt = () => performance.now() / 1000 - verlust;
  const nachbar = (r) => { let i = FOLGE.indexOf(seite) + r; while (FOLGE[i] && !dabei(FOLGE[i])) i += r; return FOLGE[i]; };
  const vor = () => geh(nachbar(1));
  // Nach „Passt“ ist gespeichert, nach dem Konto gibt es kein Zurück mehr
  const zurueck = () => { const z = nachbar(-1); if (z && seite !== 'konto' && seite !== 'code') geh(z); };

  // Weiter-Knopf oder Eingabetaste
  async function absenden() {
    if (sperre) return;
    if (seite === 'name') { a.name = a.name.trim(); if (a.name && !nameErlaubt(a.name)) return fehler(NAME_GESPERRT); }
    if (seite === 'fertig') { speichern(); if (a.alter !== 'ok' || !ACCOUNTS_READY) return zu(enterApp); }
    if (seite === 'user') {
      if (!USERNAME_RE.test(a.user)) return fehler('3 bis 20 Zeichen: Buchstaben ohne Umlaute, Zahlen und _ . -');
      if (!nameErlaubt(a.user)) return fehler(NAME_GESPERRT);
      const frei = await beschaeftigt(() => sb('/rest/v1/rpc/username_available', { method: 'POST', body: { name: a.user } }).catch((e) => e));
      if (frei === false) return fehler('Diesen Benutzernamen gibt es schon. Nimm bitte einen anderen.');
      if (frei !== true) return fehler(authErrorText(frei instanceof Error ? frei : {}, 'signup'));
    }
    if (seite === 'pw') { if (a.pw.length < 8) return fehler('Das Passwort braucht mindestens 8 Zeichen.'); return beschaeftigt(konto); }
    if (seite === 'code') { $('#recovery-code').textContent = ''; return zu(enterApp); }
    vor();
  }
  async function beschaeftigt(tun) { const b = $('.an-btn', box); sperre = true; b.disabled = true; try { return await tun(); } finally { sperre = false; b.disabled = false; } }
  async function konto() {
    try {
      const r = await sb('/auth/v1/signup', { method: 'POST', body: { email: usernameToEmail(a.user), password: a.pw, data: { username: a.user } } });
      if (!r.access_token) return fehler('Das hat nicht geklappt. Versuch es später nochmal.');
      saveSession(r, a.user);
    } catch (e) {
      const text = authErrorText(e, 'signup');
      if (/Benutzername/.test(text)) { geh('user'); setTimeout(() => fehler(text), 700); return; }
      return fehler(text);
    }
    // Ab hier gibt es das Konto. Klappt etwas nicht, holt die App es später nach
    a.pw = ''; adoptUsername(); await pushNow(true); try { await claimReferral(); } catch (e) { /* egal */ }
    a.code = await neuerNotfallCode();
    if (!a.code) return zu(enterApp);
    $('#recovery-code').textContent = a.code; vor(); // „Als Bild“ und „Kopieren“ benutzen die Knöpfe der alten Seite
  }
  function speichern() {
    if (!gespeichert) { localStorage.setItem(AGE_KEY, a.alter); if (!getAuth()) ohneKonto(); gespeichert = true; }
    if (DIREKT) return;
    const p = { ...state.profile }; if (a.name) p.name = a.name; if (a.schule) p.school = a.schule; if (a.klasse) p.grade = a.klasse; if (a.land) p.land = a.land; state.profile = p;
    if (a.datum && a.fach) { ensureSubject(a.fach); state.events.push({ id: uid(), type: 'test', title: '', subject: a.fach, date: a.datum, note: '' }); }
    if (a.min) { fokusW.min = a.min; fokusMerken(); }
    save();
  }
  const fertig = () => { speichern(); enterApp(); };
  // Zum Schluss zieht sich die Anmeldung in den Ball zusammen, dahinter steht die App
  function zu(tun) {
    clearTimeout(warte); const [x, y] = letzterOrt || [innerWidth / 2, innerHeight / 2]; box.style.setProperty('--x', `${x}px`); box.style.setProperty('--y', `${y}px`);
    document.body.classList.remove('age-check'); $('#age-gate').hidden = true; tun(); box.classList.add('zu'); box.inert = true;
    setTimeout(() => { cancelAnimationFrame(raf); raf = -1; box.remove(); for (const x of ['resize', 'scroll']) window.visualViewport?.removeEventListener(x, tastatur); }, RUHIG ? 30 : 760);
  }

  function geh(k) {
    if (!k) return; clearTimeout(warte); const nurStart = !box.isConnected;
    if (!nurStart) { alt = { s, r: letztesR, ball: letzterOrt, }; gAlt.replaceChildren(...gNeu.childNodes); setz(gAlt, { transform: gNeu.getAttribute('transform') }); setz(fAlt, { fill: s.bg }); stil(eAlt, 'display', ''); wechsel = jetzt(); }
    seite = k; s = S[k]; s.vorher = null; s.tipp = null; anfang = jetzt(); wahlZeit = -1; gNeu._fest = gNeu._html = null;
    if ((k === 'land' && a.land) || (k === 'datum' && a.datum)) wahlZeit = anfang + 0.4;
    if (k === 'name') ['nx', 'ny', 'nr'].forEach((x) => delete weich[x]);
    const bauen = () => {
      box.classList.remove('weg'); box.classList.toggle('voll', !!s.voll); box.dataset.seite = k;
      const [[titel, ...inhalt], knoepfe] = SEITEN[k]();
      ui.replaceChildren(el('h1', { id: 'an-titel', tabindex: '-1' }, titel), ...inhalt.filter(Boolean)); fuss.replaceChildren(...knoepfe);
      [...ui.children, ...fuss.children].forEach((n, i) => { n.style.setProperty('--n', i); n.style.setProperty('--v', nurStart ? '1.1s' : '.12s'); });
      $('i', balken).style.width = `${(FRAGEN.indexOf(k) + 1) / FRAGEN.length * 100}%`; balken.setAttribute('aria-valuenow', FRAGEN.indexOf(k) + 1); zurueckKnopf.style.visibility = k === 'konto' || k === 'code' ? 'hidden' : '';
      box.scrollTop = 0; const feldchen = $('.an-feld input', ui);
      if (feldchen && (matchMedia('(pointer: fine)').matches || k === 'pw')) feldchen.focus({ preventScroll: true }); else if (!nurStart) $('h1', ui).focus({ preventScroll: true });
    };
    if (nurStart || RUHIG) bauen(); else { box.classList.add('weg'); setTimeout(bauen, 170); }
    wach();
  }

  /* ---------- Zeichnen ---------- */
  const NS = 'http://www.w3.org/2000/svg', knoten = (t, at = {}, ...k) => { const n = document.createElementNS(NS, t); Object.entries(at).forEach(([x, y]) => n.setAttribute(x, y)); n.append(...k); return n; };
  // Drei Ebenen, die das Handy einzeln auf der Grafikkarte bewegt: altes Bild, neues Bild, Ball. So wird beim Wechsel und beim Springen nichts neu gezeichnet
  const ebene = (...k) => knoten('svg', { class: 'an-ebene' }, ...k), voll = (at) => knoten('rect', { width: '100%', height: '100%', ...at });
  const fAlt = voll(), fNeu = voll(), gAlt = knoten('g'), gNeu = knoten('g'), rand = knoten('rect', { fill: 'none', stroke: '#2b2e38', 'stroke-width': 1.5, rx: 20 }), drauf = knoten('g');
  const eAlt = ebene(fAlt, gAlt), eNeu = ebene(fNeu, gNeu), rahmen = el('div', { class: 'an-ebene' }, eAlt, eNeu), kugel = el('i', { class: 'an-kugel' });
  const bild = el('div', { class: 'an-bild', 'aria-hidden': 'true' }, rahmen, kugel, ebene(rand, drauf));
  // Nur schreiben, was sich geändert hat, sonst zeichnet der Browser die ganze Fläche neu
  const setz = (n, at) => { for (const k in at) { const v = String(at[k]); if (n.getAttribute(k) !== v) n.setAttribute(k, v); } }, stil = (n, k, v) => { if (n['_' + k] !== v) { n['_' + k] = v; n.style[k] = v; } };
  const vorlage = knoten('g');
  function gleiche(ist, soll) {
    if (ist.nodeName !== soll.nodeName) { ist.replaceWith(soll); return; }
    if (ist.nodeType !== 1) { if (ist.data !== soll.data) ist.data = soll.data; return; }
    for (const { name } of [...ist.attributes]) if (!soll.hasAttribute(name)) ist.removeAttribute(name);
    for (const { name, value } of soll.attributes) if (ist.getAttribute(name) !== value) ist.setAttribute(name, value);
    kinder(ist, soll);
  }
  function kinder(ist, soll) { const a = [...ist.childNodes], b = [...soll.childNodes]; b.forEach((n, i) => (a[i] ? gleiche(a[i], n) : ist.append(n))); a.slice(b.length).forEach((n) => n.remove()); }
  const zeichne = (g, html) => { if (g._html === html) return; g._html = html; vorlage.innerHTML = html; kinder(g, vorlage); };
  const zurueckKnopf = el('button', { type: 'button', 'aria-label': 'Zurück', onclick: zurueck }, uiIcon('chevron-left')), balken = el('div', { class: 'an-balken', role: 'progressbar', 'aria-label': 'Fortschritt', 'aria-valuemin': 0, 'aria-valuemax': FRAGEN.length }, el('i'));
  const platz = el('div', { class: 'an-platz', onclick: (e) => { if (!s.tipp) return; const r = platz.getBoundingClientRect(), m = masstab(r); s.tipp((e.clientX - r.left - r.width / 2) / m, (e.clientY - r.top - r.height / 2) / m); } });
  const ui = el('form', { class: 'an-ui', id: 'an-form', novalidate: true, onsubmit: (e) => { e.preventDefault(); absenden(); } }), fuss = el('div', { class: 'an-fuss' });
  const box = el('div', { class: 'anm', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'an-titel' }, el('div', { class: 'an-oben' }, zurueckKnopf, balken), platz, ui, fuss);
  box.prepend(bild);
  box.addEventListener('touchstart', () => {}, { passive: true }); // sonst zeigt Safari beim Antippen kein :active
  // Ist die Handy-Tastatur offen, passt sich die Seite in den freien Platz darüber ein: Frage, Feld und Knopf bleiben sichtbar
  let ortVorher = null, ortSeit = -1, platzOrt = null;
  function tastatur() {
    const v = window.visualViewport; if (!v || !box.isConnected) return;
    const auf = v.scale < 1.05 && bild.clientHeight - v.height > 120 && !!document.activeElement?.matches?.('.an-feld input');
    if (auf !== box.classList.contains('tippt')) { ortVorher = platzOrt; ortSeit = jetzt(); }
    box.classList.toggle('tippt', auf); box.classList.toggle('eng', auf && v.height < 330);
    box.style.setProperty('--frei', `${v.height}px`); box.style.height = auf ? `${v.height}px` : ''; box.style.top = auf ? `${v.offsetTop}px` : ''; if (auf) box.scrollTop = 0; wach();
  }
  for (const x of ['resize', 'scroll']) window.visualViewport?.addEventListener(x, tastatur);
  box.addEventListener('focusout', () => setTimeout(tastatur, 60));
  const masstab = (r) => Math.min(r.width / (s.w || 358), r.height / (s.h || 330));
  let letztesR = null; const TR = 0.7;
  function male() {
    if (raf === -1) return;
    // War das Handy kurz beschäftigt, geht die Bewegung dort weiter, wo sie war, statt zu springen
    const echt = performance.now() / 1000, pause = letzte ? echt - letzte : 0; takt = Math.min(3, pause * 60) || 1; if (pause > 0.05) verlust += pause - 0.034; letzte = echt;
    // Der Ladebildschirm liegt noch darüber: erst danach anfangen
    if (seite === 'start' && !alt) { const b = $('#nc-boot:not(.done)'); box.classList.toggle('wartet', !!b); if (b) anfang = jetzt(); }
    const n = jetzt(), t = RUHIG ? 6 : n - anfang, w = wahlZeit < 0 ? -1 : RUHIG ? 6 : Math.max(-1, n - wahlZeit), W0 = innerWidth, H0 = bild.clientHeight;
    let r = platzOrt = platz.getBoundingClientRect();
    if (ortVorher && !RUHIG) { const q = aus(von(n, ortSeit, ortSeit + 0.35)), v = ortVorher; r = { left: misch(v.left, r.left, q), top: misch(v.top, r.top, q), width: misch(v.width, r.width, q), height: misch(v.height, r.height, q) }; if (q >= 1) ortVorher = null; }
    const zR = s.voll ? [0, 0, W0, H0, 0] : [r.left, r.top, r.width, r.height, 20], wechselt = alt && !RUHIG, p = wechselt ? einAus(von(n, wechsel, wechsel + TR)) : 1, R = wechselt ? zR.map((x, i) => misch(alt.r[i], x, p)) : zR;
    const m = masstab(r), cx = r.left + r.width / 2, cy = r.top + r.height / 2 - (s.cy || 0) * m, tr = `translate(${cx} ${cy}) scale(${m})`;
    if (s.fest) { const f = s.fest(t); if (gNeu._fest !== f) { gNeu._fest = f; zeichne(gNeu, s.bild(t, w)); } s.rein(gNeu, t); } else zeichne(gNeu, s.bild(t, w));
    setz(gNeu, { transform: tr }); setz(fNeu, { fill: s.bg });
    // Während des Wechsels steht der Ball der neuen Seite still und der alte fliegt zu ihm
    letzterBall = s.ball(alt ? Math.max(t, TR) : t, w); let o = [cx + letzterBall[0] * m, cy + letzterBall[1] * m, letzterBall[2] * m];
    if (wechselt) o = wurf(alt.ball, o, p, 40);
    letzterOrt = o; letztesR = R;
    stil(rahmen, 'clipPath', s.voll && !wechselt ? 'none' : `inset(${R[1].toFixed(1)}px ${(W0 - R[0] - R[2]).toFixed(1)}px ${(H0 - R[1] - R[3]).toFixed(1)}px ${R[0].toFixed(1)}px round ${R[4].toFixed(1)}px)`);
    stil(eNeu, 'clipPath', wechselt ? `circle(${(aus(von(n, wechsel + 0.1, wechsel + TR)) * Math.hypot(W0, H0)).toFixed(1)}px at ${o[0].toFixed(1)}px ${o[1].toFixed(1)}px)` : 'none');
    stil(rand, 'display', s.bg === K && !s.voll && !wechselt ? '' : 'none'); if (!wechselt) setz(rand, { x: R[0] + 0.75, y: R[1] + 0.75, width: Math.max(0, R[2] - 1.5), height: Math.max(0, R[3] - 1.5) });
    stil(kugel, 'transform', `translate3d(${(o[0] - 48).toFixed(2)}px, ${(o[1] - 48).toFixed(2)}px, 0) scale(${(Math.max(0, o[2]) / 48).toFixed(4)})`);
    if (alt && (p >= 1 || RUHIG)) { alt = null; gAlt.replaceChildren(); stil(eAlt, 'display', 'none'); }
    zeichne(drauf, !alt && s.drauf ? s.drauf(t, w) : ''); setz(drauf, { transform: tr });
    raf = RUHIG ? 0 : requestAnimationFrame(male);
  }
  const wach = () => { if (RUHIG) requestAnimationFrame(male); else if (!raf) raf = requestAnimationFrame(male); };
  if (RUHIG) { addEventListener('resize', wach); }

  document.body.classList.add('age-check'); $('#age-gate').hidden = true; geh(ab || 'start'); document.body.append(box); wach();
  $('meta[name="theme-color"]')?.setAttribute('content', K);
  document.fonts?.load('100px "Patrick Hand"', 'Mia').then(wach, () => {});
}
anmeldung();
