/* NextClassmate – Lernplan: einen Test anlegen oder ändern, Schritt für Schritt und mit gezeichneten Bildern wie bei der Anmeldung (anmeldung.js).
   Fach, Art, Themen, Datum, Lerntage und Minuten; der gelbe Ball führt durch alle Seiten und hüpft am Ende über den fertigen Plan.
   Grundgerüst kommt aus anmeldung.css (.anm, .an-…), Eigenes steht in lernplan.css (.lpn-…). Lädt nach lernplan.js.
   Gespeichert wird alles am Test in state.events. Wer zwischendurch schließt, macht beim nächsten Mal an derselben Stelle weiter. */
'use strict';

const LPN_ARTEN = [['klassenarbeit', 'Klassenarbeit'], ['test', 'Test'], ['klausur', 'Klausur'], ['referat', 'Referat']];
const LPN_FAECHER = ['Mathe', 'Deutsch', 'Englisch', 'Bio', 'Physik', 'Chemie', 'Geschichte', 'Erdkunde', 'Französisch', 'Latein', 'Spanisch', 'Politik', 'Musik', 'Religion', 'Ethik', 'Informatik'];
const LPN_THEMEN = 12; // so viele Themen passen in einen Plan, ohne dass er unübersichtlich wird
let lpnMerk = null; // angefangene Eingabe

/* ---------- Der Entwurf als Test ---------- */
const lpnTagN = (n) => iso(addDays(parseIso(todayIso()), n));
// k Lerntage gleichmäßig bis zum Tag vor dem Test verteilt
function lpnStreuen(k, n) { return k <= 1 ? [lpnTagN(n - 1)] : Array.from({ length: k }, (_, i) => lpnTagN(Math.round(i * (n - 1) / (k - 1)))); }
function lpnTest(a) {
  return { ...a.e, id: a.id, type: a.type || 'test', subject: a.subject, date: a.date, note: a.themen.join('\n'), stand: Object.fromEntries(a.themen.filter((t) => a.stand[t] === 0 || a.stand[t] === 2).map((t) => [t, a.stand[t]])),
    plan: a.e?.plan || todayIso(), min: a.min || 30, lerntage: [...(a.e?.lerntage || []).filter((t) => t < todayIso()), ...a.tage].sort() };
}
// Der Plan mit diesem Entwurf. Geübt wird so oft, dass jeder Lerntag etwas hat, ohne dass es an einem Tag zu viel wird
function lpnVorschau(a) {
  const heute = todayIso(), basis = lpnTest(a), tests = [...lpTests().filter((e) => e.id !== basis.id), basis].sort((x, y) => x.date.localeCompare(y.date)), alt = lpDaten();
  const versuch = (runden, dicht) => {
    const x = { ...basis, runden, dicht }, d = JSON.parse(JSON.stringify(alt)), alle = tests.map((e) => (e === basis ? x : e)).flatMap(lpAufgaben);
    for (const id of Object.keys(d.tage)) if (id.split('|')[0] === String(x.id)) { delete d.tage[id]; delete d.fest[id]; }
    lpVerteilen(alle, d, heute);
    const p = lpSicht(tests, alle, d, heute), seine = p.aufgaben.filter((b) => b.e === x && !b.fertig), tage = [...new Set(seine.map((b) => b.tag))].sort();
    const voll = tage.filter((t) => lpSumme(seine.filter((b) => b.tag === t)) > x.min + 15), leer = a.tage.filter((t) => !tage.includes(t)).length;
    return { x, p, seine, tage, voll, leer, gut: !voll.length };
  };
  let best = null;
  for (let runden = 1; runden <= 8; runden++) {
    let v = versuch(runden, false); if (!v.gut) { const w = versuch(runden, true); if (w.voll.length < v.voll.length) v = w; }
    if (!best || (v.gut && (v.leer < best.leer || runden <= 3))) best = v;
    if (!v.gut || (!v.leer && runden >= 3)) break;
  }
  return best;
}
function lpnSpeichern(a) {
  const { x } = lpnVorschau(a), d = lpDaten(); ensureSubject(x.subject);
  const titel = [EVENT_TYPES[x.type], x.subject].join(' ');
  if (!a.e) state.events.push(Object.assign(x, { title: titel }));
  else { const eigen = a.e.title && a.e.title !== [EVENT_TYPES[a.e.type], a.e.subject].filter(Boolean).join(' '); Object.assign(a.e, x, { title: eigen ? a.e.title : titel }); }
  for (const id of Object.keys(d.tage)) if (id.split('|')[0] === String(x.id)) { delete d.tage[id]; delete d.fest[id]; }
  save(); return x.id;
}
// Weniger Lerntage als Themen, zu wenig Zeit: in einfachen Worten, was hilft
const lpnKnapp = (v) => (v.voll.length ? `Das wird knapp: An ${v.voll.length === 1 ? 'einem Tag' : `${v.voll.length} Tagen`} ist es mehr, als du dir vorgenommen hast. Nimm mehr Lerntage oder mehr Zeit am Tag.` : '');

/* ---------- Ändern: erst fragen, was ---------- */
function lpnAendern(e) {
  if (!e.lerntage?.length || !topicsOf(e).length) { lpNeuAuf(e); return; }
  const zeile = (icon, t, s, ab) => el('button', { type: 'button', class: 'ui-row', onclick: () => { dlg.close(); lpNeuAuf(e, ab); } }, uiIcon(icon), el('span', { class: 'lpn-z' }, el('b', {}, t), el('small', {}, s)), uiIcon('chevron-right'));
  const n = topicsOf(e).length, k = e.lerntage.filter((t) => t >= todayIso()).length;
  const dlg = npDialog(`${lpWas(e)} ${e.subject}`, 'np-lernplan', el('div', { class: 'np-in lpn-menue' }, zeile('list', 'Themen', wPl(n, 'Thema', 'Themen'), 'themen'), zeile('calendar-days', 'Datum', lpDatum(e.date), 'datum'),
    zeile('calendar-check', 'Lerntage', k ? `Noch ${wPl(k, 'Lerntag', 'Lerntage')}` : 'Kein Lerntag mehr übrig', 'tage'), zeile('timer', 'Zeit am Tag', `${e.min || 30} Minuten`, 'min'),
    el('button', { type: 'button', class: 'btn danger-text', onclick: () => { if (!confirm(`${lpWas(e)} ${e.subject} mit dem Lernplan löschen?`)) return; state.events = state.events.filter((x) => x.id !== e.id); save(); dlg.close(); renderLernplan(); toast('Gelöscht'); } }, 'Test löschen')));
}

/* ---------- Die Seiten ---------- */
function lpNeuAuf(e = null, ab = '') {
  if ($('.lpn')) return;
  if (!wk.index && !wk.fail) { wIndex().catch(() => {}).then(() => lpNeuAuf(e, ab)); return; }
  const B = '#4a8fd8', Y = '#ffd23f', K = '#07080c', W = '#fff', PI = Math.PI, N = getComputedStyle(document.documentElement).getPropertyValue('--feld').trim() || '#14286e';
  const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches, heute = todayIso();
  if (e?.date <= heute) e = null;
  const kurz = Boolean(e?.lerntage?.length && ab); // nur eine Angabe ändern
  const merk = !e && lpnMerk?.heute === heute ? lpnMerk : null;
  const a = merk?.a || { e, id: e?.id || uid(), type: DR_TESTS.includes(e?.type) ? e.type : '', subject: e?.subject || '', date: e?.date || '', themen: e ? [...new Set(topicsOf(e))] : [], stand: { ...e?.stand }, tage: (e?.lerntage || []).filter((t) => t >= heute && t < e.date), min: e?.min || 0 };
  const nTage = () => daysBetween(heute, a.date);

  /* Rechenhilfen */
  const klemm = (x, u = 0, o = 1) => Math.min(o, Math.max(u, x)), von = (t, x, y) => klemm((t - x) / (y - x)), misch = (x, y, p) => x + (y - x) * p;
  const aus = (p) => 1 - (1 - p) ** 3, einAus = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2), feder = (p) => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2;
  const prall = (p) => { const n = 7.5625, d = 2.75; if (p < 1 / d) return n * p * p; if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75; if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375; return n * (p -= 2.625 / d) * p + 0.984375; };
  const txt = (x, y, s, t, f = W, cls = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" class="${cls}">${escapeHtml(String(t))}</text>`;
  const auf = (x, y, p, s) => (p <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${Math.max(0, feder(p))})">${s}</g>`);
  const wurf = (x, y, p, hoch = 50) => [misch(x[0], y[0], p), misch(x[1], y[1], p) - Math.sin(p * PI) * hoch, misch(x[2], y[2], p)];
  const fahne = (x, y, s, f = Y) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-46" stroke="${W}" stroke-width="5" stroke-linecap="round"/><path d="M2 -46H36L27 -34L36 -22H2Z" fill="${f}"/></g>`;
  // Hüpft der Reihe nach über alle Orte und fängt dann wieder vorn an; am Ziel macht der Ball Pause
  const huepf = (orte, t, dauer = 0.5, hoch = 34, pause = 3) => { const n = orte.length; if (n < 2) { const o = orte[0]; return [o[0], o[1] - Math.abs(Math.sin(t * 3.2)) * hoch, o[2]]; } const q = Math.max(0, t) / dauer % (n - 1 + pause), i = Math.min(n - 1, Math.floor(q)); return i >= n - 1 ? orte[n - 1] : wurf(orte[i], orte[i + 1], einAus(q % 1), hoch); };
  let letzte = 0, verlust = 0, takt = 1;
  const weich = {}, folg = (k, ziel, schnell = 0.2) => { const x = weich[k] ?? ziel; return (weich[k] = Math.abs(ziel - x) < 0.001 || RUHIG ? ziel : x + (ziel - x) * (1 - (1 - schnell) ** takt)); };

  /* Bilder: bild(t, w) und ball(t, w), t = Sekunden seit dem Öffnen, w = Sekunden seit der Auswahl oder −1 */
  const FAECHER = ['Mathe', 'Deutsch', 'Englisch', 'Physik', 'Bio', 'Geschichte'], block = (i) => [-119 + (i % 3) * 119, i < 3 ? -83 : 83];
  const FACH_BILD = {
    Mathe: [K, `<path d="M-34 0H34M0 -34V34" stroke="#363b49" stroke-width="3"/><path d="M-30 -34Q0 62 30 -34" fill="none" stroke="${B}" stroke-width="9" stroke-linecap="round"/>`], Deutsch: [W, txt(0, 34, 96, 'ß', K)], Englisch: [B, txt(0, 20, 62, 'the')],
    Physik: [B, `<g fill="none" stroke="${W}" stroke-width="7"><ellipse rx="48" ry="18"/><ellipse rx="48" ry="18" transform="rotate(60)"/><ellipse rx="48" ry="18" transform="rotate(120)"/></g><circle r="9" fill="${W}"/>`],
    Bio: [K, `<path d="M-34 42C-52 -14 -14 -46 40 -44C44 12 14 52 -34 42ZM-44 54C-26 22 -6 2 18 -18" fill="#fff" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`],
    Geschichte: [W, `<path d="M-42 -40H42V-26H-42ZM-32 -20H-18V32H-32ZM-7 -20H7V32H-7ZM18 -20H32V32H18ZM-46 38H46V52H-46Z" fill="${K}"/>`],
  };
  const bildVon = (f) => FAECHER.find((x) => fachOf(x) === fachOf(f) && fachOf(f)) || '';
  let kal = null;
  const kalDaten = () => { const erster = (new Date(kal.j, kal.m, 1).getDay() + 6) % 7, n = new Date(kal.j, kal.m + 1, 0).getDate(), reihen = Math.ceil((erster + n) / 7), dy = reihen > 5 ? 40 : 48; return { n, r: reihen > 5 ? 17 : 18.5, ort: (d) => [-141 + ((erster + d - 1) % 7) * 47, -66 + Math.floor((erster + d - 1) / 7) * dy], iso: (d) => `${kal.j}-${String(kal.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}` }; };
  const kalAuf = (d) => { kal = { j: +d.slice(0, 4), m: +d.slice(5, 7) - 1 }; }; kalAuf(a.date || lpnTagN(1));
  const gefallen = {}; // Thema → wann der Baustein losfällt
  const turm = () => { const n = Math.max(5, a.themen.length + 1), h = 296 / n; return { h, y: (i) => 165 - (i + 1) * h }; };
  // Der Weg zum Test: alle Tage als Spielfeld, eine Reihe hin, eine zurück
  const feld = () => { const n = nTage() + 1, sp = Math.min(7, Math.max(3, Math.ceil(Math.sqrt(n * 1.25)))), z = Math.ceil(n / sp), dx = Math.min(86, 290 / (sp - 1)), dy = Math.min(86, 296 / z); return { n, r: Math.min(dx, dy) * 0.41, ort: (i) => { const r = Math.floor(i / sp), c = i % sp; return [((r % 2 ? sp - 1 - c : c) - (sp - 1) / 2) * dx, (r - (z - 1) / 2) * dy + 8]; } }; };
  let plan = null; // Vorschau für die letzte Seite
  const saeulen = () => { const l = plan.tage.map((t) => plan.seine.filter((b) => b.tag === t).sort((x, y) => x.art.localeCompare(y.art))), n = l.length + 1.4, br = Math.min(58, 330 / n), hoch = Math.min(4.2, 196 / Math.max(...l.map(lpSumme))); return { l, br, b: br - Math.min(9, br * 0.22), x: (i) => (i - (n - 1) / 2) * br, h: (i) => lpSumme(l[i]) * hoch, hoch }; };

  const S = {
    fach: { bg: K, zeit: 1.05,
      idle(t) { const f = [0, 1, 5, 3], q = Math.max(0, t - 0.9) / 0.5, i = Math.floor(q) % 4; return wurf([...block(f[i]), 20], [...block(f[(i + 1) % 4]), 20], einAus(q % 1), 26); },
      ball(t, w) { return w < 0 ? this.idle(t) : wurf(this.idle(t - w), [112, -108, 24], einAus(von(w, 0.05, 0.65)), 40); },
      bild(t, w) { const i = FAECHER.indexOf(bildVon(a.subject)), z = w < 0 ? 0 : einAus(von(w, 0.05, 0.65)), k = (n) => von(t, 0.25 + n * 0.07, 0.45 + n * 0.07);
        let o = [0, 2, 1, 3, 5, 4].map((n) => { const [x, y] = block(n), [bg, s] = FACH_BILD[FAECHER[n]]; return `<g transform="translate(${x} ${y})" opacity="${k(n)}"><rect x="${n % 3 === 0 ? -1500 : -60}" y="${n < 3 ? -900 : -83.5}" width="${n % 3 === 1 ? 120 : 1560}" height="983.5" fill="${bg}"/><g transform="scale(${Math.max(0, feder(von(t, 0.3 + n * 0.07, 0.8 + n * 0.07)))})">${s}</g></g>`; }).join('');
        if (w >= 0) { const [x, y] = i < 0 ? [0, 0] : block(i), g = misch(i < 0 ? 0 : 60, 1500, z ** 2), h = misch(i < 0 ? 0 : 83.5, 1500, z ** 2), kn = subjectShort(a.subject);
          o += `<rect x="${x - g}" y="${y - h}" width="${g * 2}" height="${h * 2}" fill="${i < 0 ? N : FACH_BILD[FAECHER[i]][0]}"/><g transform="translate(${misch(x, 0, z)} ${misch(y, 0, z)}) scale(${misch(i < 0 ? 0 : 1, 2, z)})">${i < 0 ? txt(0, 14, 40, kn) : FACH_BILD[FAECHER[i]][1]}</g>`; }
        return o; } },
    art: { bg: N, zeit: 1.05,
      stapel: () => ({ test: 1, klassenarbeit: 3, klausur: 6 }[a.type] || 2),
      ball(t) { const m = folg('mik', a.type === 'referat' ? 1 : 0, 0.13), y = 12 * Math.sin(Math.max(0, t - 0.7) * 2.6); return [misch(78, 0, m), misch(-92 + y, -62, m), misch(24, 46, m)]; },
      bild(t) { const m = folg('mik', a.type === 'referat' ? 1 : 0, 0.13), n = folg('blatt', this.stapel(), 0.14), h = aus(von(t, 0.3, 0.9)); let o = '';
        for (let i = 6; i >= 1; i--) { const p = klemm(n - i + 1); if (p > 0) o += `<g transform="translate(${(i - 1) * 7} ${(1 - p) * -330 - (i - 1) * 7}) rotate(${(i % 2 ? -1 : 1) * (i - 1) * 1.6})" opacity="${klemm(p * 3)}"><rect x="-82" y="-104" width="164" height="224" rx="8" fill="${i % 2 ? W : '#cfe0f5'}"/>${i === 1 ? `<path d="M-58 -70H20" stroke="${B}" stroke-width="13" stroke-linecap="round"/>${[-34, -6, 22, 50, 78].map((y, j) => `<path d="M-58 ${y}H${[56, 40, 58, 26, 50][j]}" stroke="#c3cad8" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="${aus(von(t, 0.8 + j * 0.12, 1.3 + j * 0.12))} 2"/>`).join('')}` : ''}</g>`; }
        return `<g transform="translate(${-m * 420} ${(1 - h) * 330})">${o}</g><g transform="translate(0 ${(1 - m) * 380})"><path d="M0 0V140M-58 146H58" stroke="${W}" stroke-width="15" stroke-linecap="round"/><path d="M-62 -62V-52A62 62 0 0 0 62 -52V-62" fill="none" stroke="${W}" stroke-width="11" stroke-linecap="round"/></g>`; },
      drauf() { const m = weich.mik || 0; return m > 0.6 ? `<g opacity="${von(m, 0.6, 1)}" stroke="${K}" stroke-width="4" stroke-linecap="round"><path d="M-26 -78H26M-34 -62H34M-26 -46H26"/></g>` : ''; } },
    themen: { bg: K,
      ball(t) { const n = a.themen.length, { h, y } = turm(), r = folg('tr', Math.min(24, h * 0.55)), neu = n ? von(jetzt(), gefallen[a.themen[n - 1]] || 0, (gefallen[a.themen[n - 1]] || 0) + 0.5) : 1, ziel = folg('ty', (n ? y(n - 1) + 2 : 165) - r, 0.16); return [0, ziel - (neu < 1 ? Math.sin(neu * PI) * 60 : Math.abs(Math.sin(t * 3)) * (n ? 12 : 46)), r]; },
      bild() { const { h } = turm(), hh = folg('th', h, 0.16), F = [B, W, N, '#cfe0f5'], s = Math.min(18, hh * 0.46), lang = Math.floor(232 / (s * 0.53)), jt = jetzt();
        return `<rect x="-1500" y="165" width="3000" height="900" fill="#1b1d24"/>${a.themen.map((x, i) => { const p = RUHIG ? 1 : prall(von(jt, gefallen[x] || 0, (gefallen[x] || 0) + 0.6)), y = 165 - (i + 1) * hh - (1 - p) * 420, f = F[i % 4], dx = [0, 7, -6, 4, -8][i % 5]; return `<g transform="translate(${dx} ${y})"><rect x="-128" y="2" width="256" height="${hh - 4}" rx="${Math.min(10, hh * 0.22)}" fill="${f}"/>${txt(0, hh / 2 + s * 0.36, s, x.length > lang ? `${x.slice(0, lang - 1).trim()}…` : x, f === N || f === B ? W : K, 'eng')}</g>`; }).join('')}`; } },
    stand: { bg: N, akt: 0,
      zeile: (i) => { const n = a.themen.length, h = Math.min(58, 300 / n); return { h, y: (i - (n - 1) / 2) * h, b: Math.min(30, h * 0.56) }; },
      ball(t) { const i = Math.min(this.akt, a.themen.length - 1), z = this.zeile(i), r = z.b * 0.62; return [folg('sx', -150 + 100 * ((a.stand[a.themen[i]] ?? 1) + 1), 0.18), folg('sy', z.y, 0.2) - Math.abs(Math.sin(Math.max(0, t - 0.8) * 2.8)) * 7, r + 2]; },
      bild(t) { return a.themen.map((x, i) => { const z = this.zeile(i), v = folg(`s${i}`, t < 0.35 + i * 0.05 ? 0 : (a.stand[x] ?? 1) + 1, 0.14); return `<rect x="-150" y="${z.y - z.b / 2}" width="300" height="${z.b}" rx="${z.b / 2}" fill="#fff" opacity=".18"/><rect x="-150" y="${z.y - z.b / 2}" width="${Math.max(z.b, v * 100)}" height="${z.b}" rx="${z.b / 2}" fill="${i === this.akt ? W : '#b9d2f2'}"/>`; }).join(''); } },
    datum: { bg: B,
      ball(t, w) { const v = this.vorher || [0, -141, 14], z = kalDaten(), i = a.date.slice(0, 7) === z.iso(1).slice(0, 7); if (w < 0 || !a.date) return [0, -141, 14]; if (!i) return wurf(v, [0, -141, 14], von(w, 0, 0.4), 0); const [x, y] = z.ort(+a.date.slice(8)), p = von(w, 0, 0.85); return [misch(v[0], x, aus(von(p, 0, 0.35))), p < 0.25 ? v[1] : misch(v[1], y, prall(von(p, 0.25, 1))), misch(v[2], z.r, von(p, 0, 0.4))]; },
      bild(t) { const z = kalDaten(), h = heute.slice(0, 7) === z.iso(1).slice(0, 7) ? +heute.slice(8) : 0, m = kal.j * 12 + kal.m, geht = (d) => { const x = lpnTagN(d); return +x.slice(0, 4) * 12 + +x.slice(5, 7) - 1; };
        return `<text x="-159" y="-135" font-size="18" fill="#fff" class="links eng">${new Date(kal.j, kal.m, 1).toLocaleDateString('de-DE', { month: 'long' })} ${kal.j}</text><path d="M112 -149l-8 8l8 8" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="${m <= geht(1) ? 0.3 : 1}"/><path d="M146 -149l8 8l-8 8" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="${m >= geht(LP_WEIT) ? 0.3 : 1}"/>
          ${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d, i) => txt(-141 + i * 47, -99, 14, d, K, 'eng')).join('')}${Array.from({ length: z.n }, (_, i) => { const d = i + 1, [x, y] = z.ort(d), tag = z.iso(d), zu = tag <= heute || daysBetween(heute, tag) > LP_WEIT; return auf(x, y, von(t, 0.3 + i * 0.014, 0.65 + i * 0.014), `<circle r="${z.r}" fill="${d === h ? W : K}" opacity="${zu && d !== h ? 0.45 : 1}"/>${txt(0, 5.5, 15.5, d, d === h ? K : zu ? '#c9cdd8' : W, 'eng')}`); }).join('')}`; },
      drauf(t, w) { const z = kalDaten(); if (w < 0.8 || a.date.slice(0, 7) !== z.iso(1).slice(0, 7)) return ''; const d = +a.date.slice(8), [x, y] = z.ort(d); return txt(x, y + 5.5, 15.5, d, K, 'eng'); } },
    tage: { bg: K,
      ball(t) { const f = feld(), rb = Math.max(7, f.r * 0.42), o = [...a.tage.map((x) => daysBetween(heute, x)), f.n - 1].map((i) => { const [x, y] = f.ort(i); return [x, y - f.r - rb * 0.55, rb]; }); o[o.length - 1][1] -= f.r * 0.5; return huepf(o, t - 1.1, 0.46, Math.min(34, f.r * 1.5)); },
      bild(t) { const f = feld(), an = new Set(a.tage), p = einAus(von(t, 0.25, 1)); let weg = ''; for (let i = 0; i < f.n; i++) weg += `${i ? 'L' : 'M'}${f.ort(i).join(' ')}`;
        return `<path d="${weg}" pathLength="1" stroke-dasharray="${p} 2" fill="none" stroke="#23262f" stroke-width="${f.r * 0.6}" stroke-linejoin="round" stroke-linecap="round"/>${Array.from({ length: f.n }, (_, i) => { const [x, y] = f.ort(i), tag = lpnTagN(i), k = von(t, 0.3 + i * 0.6 / f.n, 0.65 + i * 0.6 / f.n); if (i === f.n - 1) return auf(x, y, k, `<circle r="${f.r}" fill="${B}"/>${fahne(-f.r * 0.32, f.r * 0.55, f.r / 38, W)}`); const g = folg(`t${tag}`, an.has(tag) ? 1 : 0, 0.22), gross = f.r > 21, n = parseIso(tag).getDate();
          return auf(x, y, k, `<circle r="${f.r * misch(0.8, 1, g)}" fill="#2b2f3a"/><circle r="${f.r * g}" fill="${W}"/>${gross ? txt(0, -f.r * 0.22, f.r * 0.4, DAY_SHORT[weekdayIndex(parseIso(tag))], g > 0.5 ? K : '#b6bcc8', 'eng') + txt(0, f.r * 0.48, f.r * 0.66, n, g > 0.5 ? K : '#b6bcc8', 'eng') : txt(0, f.r * 0.32, f.r * 0.88, n, g > 0.5 ? K : '#b6bcc8', 'eng')}`); }).join('')}`; } },
    min: { bg: W, zeit: 0.95,
      ball() { const k = (weich.min || 0) / 60 * 2 * PI; return [Math.sin(k) * 112, -Math.cos(k) * 112, 22]; },
      bild(t) { const m = t < 0.5 ? (weich.min = 0) : folg('min', a.min || 30, 0.1); return `<circle r="112" fill="none" stroke="#dbe7f2" stroke-width="28"/><circle r="112" fill="none" stroke="${B}" stroke-width="28" pathLength="60" stroke-dasharray="${m} 100" transform="rotate(-90)"/>${txt(0, 14, 74, Math.round(m), K)}${txt(0, 44, 19, 'Minuten', K, 'eng')}`; } },
    fertig: { bg: N, w: 372, h: 330,
      ball(t) { const s = saeulen(), r = Math.max(8, Math.min(16, s.br * 0.32)), o = s.l.map((_, i) => [s.x(i), 118 - s.h(i) - r, r]); o.push([s.x(s.l.length) + 1, 118 - 50 * Math.min(1.6, s.br / 30) - r, r]); return t < 1.2 ? [o[0][0], misch(-420, o[0][1], prall(von(t, 0.5, 1.2))), r] : huepf(o, t - 1.3, 0.44, 40, 5); },
      bild(t) { const s = saeulen(), n = s.l.length, f = { lernen: W, ueben: B, wdh: Y };
        return `<path d="M-1500 121H1500" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>${s.l.map((l, i) => { const p = feder(von(t, 0.25 + i * 0.6 / n, 0.8 + i * 0.6 / n)), tag = parseIso(plan.tage[i]); let y = 118; const st = l.map((b) => { const h = b.min * s.hoch * Math.max(0, p); y -= h; return `<rect x="${s.x(i) - s.b / 2}" y="${y}" width="${s.b}" height="${Math.max(0, h - 2.5)}" rx="${Math.min(6, s.b * 0.2)}" fill="${f[b.art]}"/>`; }).join('');
          return `${st}${s.br > 24 ? txt(s.x(i), 139, 13, DAY_SHORT[weekdayIndex(tag)], W, 'eng') + txt(s.x(i), 157, 15, tag.getDate(), W, 'eng') : s.br > 13 || i % 2 === 0 ? txt(s.x(i), 139, Math.min(12, s.br * 0.8), tag.getDate(), W, 'eng') : ''}`; }).join('')}${auf(s.x(n) - 6, 118, von(t, 0.9, 1.4), fahne(0, 0, Math.min(1.6, s.br / 30), W))}`; } },
  };

  /* Bausteine */
  const haken = () => uiIcon('check');
  const weiter = (text = 'Weiter', extra = {}) => el('button', { type: 'submit', class: 'an-btn', form: 'an-form', ...extra }, text);
  const link = (text, tun) => el('button', { type: 'button', class: 'an-link', onclick: tun }, text);
  const wahl = (liste, akt, cls, tun) => { const k = el('div', { class: `an-wahl ${cls}`, role: 'group', 'aria-labelledby': 'an-titel' }, liste.map(([wert, text = wert, dazu]) => el('button', { type: 'button', class: 'an-o', 'aria-pressed': String(wert === akt), onclick: (ev) => { $$('.an-o', k).forEach((b) => b.setAttribute('aria-pressed', String(b === ev.currentTarget))); tun(wert); } }, el('span', {}, String(text), dazu && el('small', {}, dazu)), haken()))); return k; };
  const eingabe = (attr, extra) => el('div', { class: 'an-feld' }, el('input', { type: 'text', autocomplete: 'off', ...attr }), extra);
  let warte = null;
  const gewaehlt = () => { clearTimeout(warte); s.vorher = letzterBall; wahlZeit = jetzt(); buzz(6); if (s.zeit) warte = setTimeout(naechste, RUHIG ? 250 : s.zeit * 1000); wach(); };
  const datumLang = (d) => parseIso(d).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const neueTage = (k) => { a.tage = lpnStreuen(klemm(k, 1, nTage()), nTage()); };

  const SEITEN = {
    fach: () => {
      const eigene = Object.keys(state.subjects || {}), name = (f) => eigene.find((x) => fachOf(x) === fachOf(f)) || f, sechs = FAECHER.map(name);
      const nimm = (f) => { if (f !== a.subject) { a.subject = f; a.themen = []; a.stand = {}; } gewaehlt(); };
      const rest = () => [...new Set([...eigene.filter((x) => !sechs.includes(x)), ...LPN_FAECHER.filter((f) => !eigene.some((x) => fachOf(x) === fachOf(f)) && !sechs.includes(f))])];
      const mehr = () => { const f = eingabe({ placeholder: 'Oder eintippen', 'aria-label': 'Anderes Fach eintippen', maxlength: 40, enterkeyhint: 'next', oninput: (ev) => { eigenes = ev.target.value.trim(); knopf.disabled = !eigenes; } });
        $('.an-wahl', ui).replaceWith(wahl(rest().map((x) => [x]), a.subject, 'zwei viele', nimm), f); fuss.replaceChildren(knopf); $('.an-wahl .an-o', ui)?.focus({ preventScroll: true }); };
      let eigenes = ''; const knopf = weiter('Weiter', { disabled: true });
      s.weiter = () => { if (eigenes) { s.weiter = null; nimm(eigene.find((x) => sameSubject(x, eigenes)) || eigenes); } };
      s.tipp = (x, y) => { if (Math.abs(x) < 190 && wahlZeit < 0) { const i = klemm(Math.floor((x + 178) / 119), 0, 2) + (y > 0 ? 3 : 0); $$('.an-o', ui).forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); nimm(sechs[i]); } };
      return [['Für welches Fach lernst du?', wahl([...sechs.map((f) => [f]), ['Andere', a.subject && !sechs.includes(a.subject) ? a.subject : 'Andere']], sechs.includes(a.subject) ? a.subject : a.subject && 'Andere', 'zwei', (x) => (x === 'Andere' ? mehr() : nimm(x)))], []];
    },
    art: () => [['Was schreibst du?', wahl(LPN_ARTEN, a.type, '', (x) => { a.type = x; gewaehlt(); })], []],
    themen: () => {
      const knopf = weiter(), liste = el('div', { class: 'lpn-themen', role: 'group', 'aria-label': 'Themen' }), fach = fachOf(a.subject), alle = (wk.index || []).filter((x) => x.f === fach); let q = '', ganz = false;
      const um = (t) => { t = t.replace(/\s+/g, ' ').trim().slice(0, 80); if (!t) return; if (a.themen.includes(t)) { a.themen = a.themen.filter((x) => x !== t); delete a.stand[t]; } else if (a.themen.length >= LPN_THEMEN) { hinweis.textContent = `Höchstens ${LPN_THEMEN} Themen. Fass ein paar zusammen.`; return; } else { a.themen.push(t); gefallen[t] = jetzt(); buzz(6); } hinweis.textContent = ''; wach(); };
      const feldchen = eingabe({ placeholder: alle.length ? 'Thema suchen oder eintippen' : 'Thema eintippen', 'aria-label': 'Thema suchen oder selbst eintippen, mehrere mit Komma', enterkeyhint: 'done', oninput: (ev) => { q = ev.target.value; zeig(); }, onkeydown: (ev) => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); if (q.trim()) dazu(); else if (a.themen.length) vor(); } } });
      const hinweis = el('p', { class: 'an-fehler', role: 'status' });
      const dazu = () => { q.split(/[,;\n]/).forEach((x) => { if (x.trim() && !a.themen.includes(x.trim())) um(x); }); q = $('input', feldchen).value = ''; zeig(); };
      const zeig = () => {
        const s1 = q.trim(), mehrere = /[,;]/.test(s1), passt = s1 && !mehrere ? sucheIn(s1, { fach }) : ganz ? alle : alle.filter(wPasst), frei = fach && !mehrere ? passt.filter((x) => !a.themen.includes(x.t)).slice(0, s1 ? 8 : ganz ? 99 : 10) : [];
        const eins = (t, an) => el('button', { type: 'button', class: 'an-o', 'aria-pressed': String(an), onclick: () => { um(t); if (s1 && !an) { q = $('input', feldchen).value = ''; } zeig(); } }, el('span', {}, t), an ? haken() : uiIcon('plus'));
        const oben = liste.scrollTop;
        liste.replaceChildren(...[s1 && !frei.some((x) => x.t.toLowerCase() === s1.toLowerCase()) && el('button', { type: 'button', class: 'an-o', onclick: dazu }, el('span', {}, mehrere ? 'Alle hinzufügen' : `„${s1}“ hinzufügen`), uiIcon('plus')), ...(s1 ? [] : a.themen.map((t) => eins(t, true))), ...frei.map((x) => eins(x.t, false)),
          !s1 && !ganz && fach && alle.length > frei.length + a.themen.length && el('button', { type: 'button', class: 'an-link', onclick: () => { ganz = true; zeig(); } }, `Alle ${alle.length} Themen zeigen`)].filter(Boolean));
        liste.scrollTop = oben;
        const n = a.themen.length; knopf.disabled = !n; knopf.textContent = n ? `Weiter mit ${wPl(n, 'Thema', 'Themen')}` : 'Wähl mindestens ein Thema';
      };
      zeig(); return [['Was kommt dran?', feldchen, hinweis, liste], [knopf]];
    },
    stand: () => { S.stand.akt = 0; return [['Wie gut kannst du das schon?', el('p', {}, 'Was schwer ist, kommt öfter dran.'), el('ul', { class: 'lpn-stand' }, a.themen.map((t, i) => el('li', {}, el('b', {}, t), el('div', { role: 'group', 'aria-label': `Wie gut kannst du ${t}?` }, LP_STAND.map((n, k) => el('button', { type: 'button', class: 'an-o', 'aria-pressed': String((a.stand[t] ?? 1) === k), onclick: (ev) => { a.stand[t] = k; S.stand.akt = i; $$('button', ev.currentTarget.parentNode).forEach((b, j) => b.setAttribute('aria-pressed', String(j === k))); buzz(6); wach(); } }, n))))))], [weiter()]]; },
    datum: () => {
      const knopf = weiter('Weiter', { disabled: !a.date }), raus = el('output', {}), hin = el('p', { class: 'an-fehler', role: 'status' }), pfeil = (d, icon, name) => el('button', { type: 'button', class: 'an-o', 'aria-label': name, onclick: () => nimm(a.date ? iso(addDays(parseIso(a.date), d)) : lpnTagN(1)) }, uiIcon(icon)), minus = pfeil(-1, 'chevron-left', 'Einen Tag früher'), plus = pfeil(1, 'chevron-right', 'Einen Tag später');
      const zeig = () => { raus.className = a.date ? 'da' : ''; knopf.disabled = !a.date; minus.disabled = !a.date || nTage() <= 1; plus.disabled = a.date && nTage() >= LP_WEIT; const hol = a.date && holidayOn(a.date);
        raus.replaceChildren(...(a.date ? [el('span', {}, parseIso(a.date).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.,', ',')), el('span', {}, nTage() === 1 ? 'morgen' : `in ${nTage()} Tagen`)] : ['Tippe auf einen Tag']));
        hin.textContent = !a.date ? '' : hol ? `Da sind ${hol.name}. Stimmt das?` : weekdayIndex(parseIso(a.date)) > 4 ? 'Das ist ein Wochenende. Stimmt das?' : ''; };
      const nimm = (d) => { const n = daysBetween(heute, d); if (n < 1 || n > LP_WEIT) return; const k = a.tage.length; a.date = d; if (k) neueTage(k); kalAuf(d); zeig(); gewaehlt(); };
      s.tipp = (x, y) => { if (y < -118) { const d = x > 129 && x < 178 ? 1 : x > 80 ? -1 : 0, m = kal.j * 12 + kal.m + d, g = (n) => { const z = lpnTagN(n); return +z.slice(0, 4) * 12 + +z.slice(5, 7) - 1; }; if (d && m >= g(1) && m <= g(LP_WEIT)) { kal = { j: Math.floor(m / 12), m: m % 12 }; if (a.date) { s.vorher = letzterBall; wahlZeit = jetzt(); } wach(); } return; } const z = kalDaten(); for (let d = 1; d <= z.n; d++) { const o = z.ort(d); if (Math.abs(x - o[0]) < 23.5 && Math.abs(y - o[1]) < 24) return nimm(z.iso(d)); } };
      zeig(); return [[a.type === 'referat' ? 'Wann hältst du es?' : `Wann schreibst du ${a.subject}?`, el('div', { class: 'an-tag' }, minus, raus, plus), hin], [knopf]];
    },
    tage: () => {
      if (!a.tage.length) neueTage(Math.min(a.themen.length + 2, 10));
      const raus = el('output', { 'aria-live': 'polite' }), k = (d, icon, name) => el('button', { type: 'button', class: 'an-o', 'aria-label': name, onclick: () => { neueTage(a.tage.length + d); buzz(6); zeig(); } }, uiIcon(icon)), minus = k(-1, 'minus', 'Einen Lerntag weniger'), plus = k(1, 'plus', 'Einen Lerntag mehr');
      const tausch = (tag) => { const da = a.tage.includes(tag); if (da && a.tage.length === 1) { hin.textContent = 'Ein Lerntag muss bleiben.'; return; } a.tage = da ? a.tage.filter((x) => x !== tag) : [...a.tage, tag].sort(); buzz(6); zeig(); };
      const hin = el('p', { role: 'status' }), einzeln = el('div', { class: 'an-wahl zwei viele', role: 'group', 'aria-label': 'Lerntage einzeln', hidden: true });
      const zeig = () => { const n = a.tage.length; raus.replaceChildren(el('b', {}, n), el('span', {}, n === 1 ? 'Lerntag' : 'Lerntage')); minus.disabled = n <= 1; plus.disabled = n >= nTage(); hin.textContent = nTage() === 1 ? 'Bis morgen ist nur noch heute Zeit.' : 'Tippe im Bild auf einen Tag, wenn du ihn tauschen willst.'; $$('.an-o', einzeln).forEach((b) => b.setAttribute('aria-pressed', String(a.tage.includes(b.dataset.tag)))); wach(); };
      einzeln.append(...Array.from({ length: nTage() }, (_, i) => { const t = lpnTagN(i); return el('button', { type: 'button', class: 'an-o', 'data-tag': t, 'aria-label': datumLang(t), onclick: () => tausch(t) }, el('span', {}, i ? parseIso(t).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' }) : 'Heute'), haken()); }));
      s.tipp = (x, y) => { const f = feld(); for (let i = 0; i < f.n - 1; i++) { const o = f.ort(i); if (Math.hypot(x - o[0], y - o[1]) < f.r * 1.2) return tausch(lpnTagN(i)); } };
      zeig(); return [['An wie vielen Tagen willst du lernen?', hin, el('div', { class: 'an-tag lpn-anzahl' }, minus, raus, plus), einzeln], [weiter(), nTage() > 1 && link('Tage als Liste', (ev) => { einzeln.hidden = false; ev.currentTarget.remove(); })].filter(Boolean)];
    },
    min: () => { const zeiten = [15, 30, 45, 60].map((m) => [m, lpnVorschau({ ...a, min: m })]), rat = (zeiten.find(([, v]) => !v.voll.length && v.x.runden > 1) || zeiten.find(([, v]) => !v.voll.length) || [])[0]; return [['Wie lange an einem Lerntag?', el('p', {}, 'Pausen kommen noch dazu.'), wahl(zeiten.map(([m, v]) => [m, `${m} Minuten`, v.voll.length ? 'wird knapp' : m === rat ? 'unser Vorschlag' : 'passt']), a.min, 'zwei', (x) => { a.min = x; gewaehlt(); })], []]; },
    fertig: () => {
      const schnitt = lpFuenf(lpSumme(plan.seine) / Math.max(1, plan.tage.length)), knapp = lpnKnapp(plan), erst = plan.tage[0], uhr = el('select', { 'aria-label': 'Uhrzeit im Kalender', onchange: (ev) => { lpnUhr = +ev.target.value; } }, [13, 14, 15, 16, 17, 18, 19].map((h) => el('option', { value: h, selected: h === lpnUhr }, `${h}:00 Uhr`)));
      return [['Dein Plan steht.', el('p', {}, `${wPl(plan.tage.length, 'Lerntag', 'Lerntage')} mit etwa ${schnitt} Minuten. ${erst === heute ? 'Heute geht es los' : `Los geht es am ${datumLang(erst)}`}.${plan.leer ? ` ${plan.leer === 1 ? 'Ein Tag bleibt' : `${plan.leer} Tage bleiben`} frei, mehr brauchst du nicht.` : ''}`),
        el('ul', { class: 'lpn-legende' }, ['l', 'u', 'w'].map((k) => plan.seine.filter((b) => b.art[0] === k).sort((x, y) => x.tag.localeCompare(y.tag))[0]).filter(Boolean).map((b) => el('li', { class: b.art[0] }, el('b', {}, b.tag === heute ? 'Heute' : `${DAY_SHORT[weekdayIndex(parseIso(b.tag))]} ${parseIso(b.tag).getDate()}.${parseIso(b.tag).getMonth() + 1}.`), el('span', {}, lpTitel(b))))), knapp && el('p', { class: 'lpn-knapp' }, knapp),
        el('div', { class: 'lpn-kal' }, el('button', { type: 'button', class: 'an-o', onclick: () => sichern(true) }, uiIcon('calendar-days'), el('span', {}, a.e ? 'Speichern und neu in den Kalender' : 'Speichern und in meinen Kalender')), uhr), el('p', { class: 'lpn-klein' }, 'Im Kalender steht nur, dass du lernst. Was genau dran ist, zeigt dir der Lernplan, auch wenn er sich anpasst.')],
        [el('button', { type: 'submit', class: 'an-btn', form: 'an-form' }, a.e ? 'Änderung speichern' : 'Plan speichern')]];
    },
  };

  /* Ablauf */
  const FOLGE = kurz ? { themen: ['themen', 'stand', 'fertig'], datum: ['datum', 'tage', 'fertig'], tage: ['tage', 'fertig'], min: ['min', 'fertig'] }[ab] || ['fertig']
    : ['fach', 'art', 'themen', 'stand', 'datum', 'tage', 'min', 'fertig'].filter((k) => !(e && ((k === 'fach' && a.subject) || (k === 'art' && a.type) || (k === 'datum' && a.date))));
  let seite = '', s = null, anfang = 0, wahlZeit = -1, alt = null, wechsel = 0, letzterBall = [0, 0, 20], letzterOrt = null, raf = 0;
  const jetzt = () => performance.now() / 1000 - verlust;
  const naechste = () => geh(FOLGE[FOLGE.indexOf(seite) + 1]);
  const vor = () => { if (s.weiter) { s.weiter(); return; } if (seite === 'fertig') sichern(false); else naechste(); };
  const zurueck = () => { const i = FOLGE.indexOf(seite); if (i > 0) geh(FOLGE[i - 1]); else schliessen(); };
  function schliessen() { if (!a.e) lpnMerk = a.subject ? { a, seite, heute } : null; zu(() => { if (currentView === 'lernplan') renderLernplan(); }); if (lpnMerk && !a.e) toast('Deine Eingabe ist gemerkt'); }
  function sichern(kalender) {
    const neu = !a.e, id = lpnSpeichern(a); lpnMerk = null; lpWahl = id;
    zu(() => { if (currentView === 'lernplan') renderLernplan(); else showView('lernplan'); window.scrollTo(0, 0); });
    if (kalender) lpKalender(lpnUhr, id);
    setTimeout(() => { if (neu) confetti(40); if (!kalender) toast(neu ? 'Dein Lernplan steht' : 'Lernplan geändert'); }, RUHIG ? 0 : 500);
  }
  // Zum Schluss zieht sich alles in den Ball zusammen, dahinter steht der Plan
  function zu(tun) {
    clearTimeout(warte); const [x, y] = letzterOrt || [innerWidth / 2, innerHeight / 2]; box.style.setProperty('--x', `${x}px`); box.style.setProperty('--y', `${y}px`);
    document.body.classList.remove('lpn-offen'); draussen.forEach((n) => { n.inert = false; }); tun(); box.classList.add('zu'); box.inert = true; removeEventListener('keydown', taste);
    if (farbe) farbe.setAttribute('content', farbeAlt); if (davor?.isConnected) davor.focus({ preventScroll: true });
    setTimeout(() => { cancelAnimationFrame(raf); raf = -1; box.remove(); for (const k of ['resize', 'scroll']) window.visualViewport?.removeEventListener(k, tastatur); if (RUHIG) removeEventListener('resize', wach); }, RUHIG ? 30 : 760);
  }
  const taste = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); schliessen(); } };

  function geh(k) {
    if (!k) return; clearTimeout(warte); const start = !box.isConnected;
    if (k === 'fertig') plan = lpnVorschau(a);
    if (!start) { alt = { r: letztesR, ball: letzterOrt }; gAlt.replaceChildren(...gNeu.childNodes); setz(gAlt, { transform: gNeu.getAttribute('transform') }); setz(fAlt, { fill: s.bg }); stil(eAlt, 'display', ''); wechsel = jetzt(); }
    seite = k; s = S[k]; s.vorher = s.tipp = s.weiter = null; anfang = jetzt(); wahlZeit = -1; gNeu._html = null;
    for (const x of Object.keys(weich)) delete weich[x];
    if (k === 'datum' && a.date) { kalAuf(a.date); wahlZeit = anfang + 0.4; }
    if (k === 'themen') a.themen.forEach((t, i) => { gefallen[t] = anfang + 0.3 + i * 0.12; });
    const bauen = () => {
      box.classList.remove('weg'); box.dataset.seite = k;
      const [[titel, ...inhalt], knoepfe] = SEITEN[k]();
      ui.replaceChildren(el('h1', { id: 'an-titel', tabindex: '-1' }, titel), ...inhalt.filter(Boolean)); fuss.replaceChildren(...knoepfe);
      [...ui.children, ...fuss.children].forEach((n, i) => { n.style.setProperty('--n', i); n.style.setProperty('--v', start ? '.45s' : '.12s'); });
      const i = FOLGE.indexOf(k) + 1; $('i', balken).style.width = `${i / FOLGE.length * 100}%`; balken.setAttribute('aria-valuenow', i); zurueckKnopf.style.visibility = i > 1 ? '' : 'hidden';
      box.scrollTop = 0; $('h1', ui).focus({ preventScroll: true });
    };
    if (start || RUHIG) bauen(); else { box.classList.add('weg'); setTimeout(bauen, 170); }
    wach();
  }

  /* Zeichnen: altes Bild, neues Bild und Ball als eigene Ebenen, wie bei der Anmeldung */
  const NS = 'http://www.w3.org/2000/svg', knoten = (t, at = {}, ...k) => { const n = document.createElementNS(NS, t); Object.entries(at).forEach(([x, y]) => n.setAttribute(x, y)); n.append(...k); return n; };
  const ebene = (...k) => knoten('svg', { class: 'an-ebene' }, ...k), voll = () => knoten('rect', { width: '100%', height: '100%' });
  const fAlt = voll(), fNeu = voll(), gAlt = knoten('g'), gNeu = knoten('g'), rand = knoten('rect', { fill: 'none', stroke: '#2b2e38', 'stroke-width': 1.5, rx: 20 }), drauf = knoten('g');
  const eAlt = ebene(fAlt, gAlt), eNeu = ebene(fNeu, gNeu), rahmen = el('div', { class: 'an-ebene' }, eAlt, eNeu), kugel = el('i', { class: 'an-kugel' }), bild = el('div', { class: 'an-bild', 'aria-hidden': 'true' }, rahmen, kugel, ebene(rand, drauf)); eAlt.style.display = 'none';
  const setz = (n, at) => { for (const k in at) { const v = String(at[k]); if (n.getAttribute(k) !== v) n.setAttribute(k, v); } }, stil = (n, k, v) => { if (n['_' + k] !== v) { n['_' + k] = v; n.style[k] = v; } };
  const vorlage = knoten('g');
  function gleiche(ist, soll) {
    if (ist.nodeName !== soll.nodeName) { ist.replaceWith(soll); return; }
    if (ist.nodeType !== 1) { if (ist.data !== soll.data) ist.data = soll.data; return; }
    for (const { name } of [...ist.attributes]) if (!soll.hasAttribute(name)) ist.removeAttribute(name);
    for (const { name, value } of soll.attributes) if (ist.getAttribute(name) !== value) ist.setAttribute(name, value);
    kinder(ist, soll);
  }
  function kinder(ist, soll) { const x = [...ist.childNodes], y = [...soll.childNodes]; y.forEach((n, i) => (x[i] ? gleiche(x[i], n) : ist.append(n))); x.slice(y.length).forEach((n) => n.remove()); }
  const zeichne = (g, html) => { if (g._html === html) return; g._html = html; vorlage.innerHTML = html; kinder(g, vorlage); };
  const zurueckKnopf = el('button', { type: 'button', 'aria-label': 'Zurück', onclick: zurueck }, uiIcon('chevron-left')), balken = el('div', { class: 'an-balken', role: 'progressbar', 'aria-label': 'Fortschritt', 'aria-valuemin': 0, 'aria-valuemax': FOLGE.length }, el('i'));
  const platz = el('div', { class: 'an-platz', onclick: (ev) => { if (!s.tipp) return; const r = platz.getBoundingClientRect(), m = masstab(r); s.tipp((ev.clientX - r.left - r.width / 2) / m, (ev.clientY - r.top - r.height / 2) / m); } });
  const ui = el('form', { class: 'an-ui', id: 'an-form', novalidate: true, onsubmit: (ev) => { ev.preventDefault(); const b = $('.an-btn', fuss); if (b && !b.disabled) vor(); } }), fuss = el('div', { class: 'an-fuss' });
  const box = el('div', { class: 'anm lpn', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'an-titel' }, bild, el('div', { class: 'an-oben' }, zurueckKnopf, balken, el('button', { type: 'button', class: 'lpn-zu', 'aria-label': 'Schließen', onclick: schliessen }, uiIcon('x'))), platz, ui, fuss);
  box.addEventListener('touchstart', () => {}, { passive: true }); // sonst zeigt Safari beim Antippen kein :active
  function tastatur() {
    const v = window.visualViewport; if (!v || !box.isConnected) return;
    const offen = v.scale < 1.05 && bild.clientHeight - v.height > 120 && !!document.activeElement?.matches?.('.an-feld input');
    box.classList.toggle('tippt', offen); box.classList.toggle('eng', offen && v.height < 330);
    box.style.setProperty('--frei', `${v.height}px`); box.style.height = offen ? `${v.height}px` : ''; box.style.top = offen ? `${v.offsetTop}px` : ''; if (offen) box.scrollTop = 0; wach();
  }
  for (const k of ['resize', 'scroll']) window.visualViewport?.addEventListener(k, tastatur);
  box.addEventListener('focusout', () => setTimeout(tastatur, 60));
  const masstab = (r) => Math.min(r.width / (s.w || 358), r.height / (s.h || 330));
  let letztesR = null; const TR = 0.7;
  function male() {
    if (raf === -1) return;
    const echt = performance.now() / 1000, pause = letzte ? echt - letzte : 0; takt = Math.min(3, pause * 60) || 1; if (pause > 0.05) verlust += pause - 0.034; letzte = echt;
    const n = jetzt(), t = RUHIG ? 6 : n - anfang, w = wahlZeit < 0 ? -1 : RUHIG ? 6 : Math.max(-1, n - wahlZeit), W0 = innerWidth, H0 = bild.clientHeight, r = platz.getBoundingClientRect();
    const zR = [r.left, r.top, r.width, r.height, 20], wechselt = alt && !RUHIG, p = wechselt ? einAus(von(n, wechsel, wechsel + TR)) : 1, R = wechselt ? zR.map((x, i) => misch(alt.r[i], x, p)) : zR;
    const m = masstab(r), cx = r.left + r.width / 2, cy = r.top + r.height / 2, tr = `translate(${cx} ${cy}) scale(${m})`;
    zeichne(gNeu, s.bild(t, w)); setz(gNeu, { transform: tr }); setz(fNeu, { fill: s.bg });
    // Während des Wechsels steht der Ball der neuen Seite still und der alte fliegt zu ihm
    letzterBall = s.ball(alt ? Math.max(t, TR) : t, w); let o = [cx + letzterBall[0] * m, cy + letzterBall[1] * m, letzterBall[2] * m];
    if (wechselt) o = wurf(alt.ball, o, p, 40);
    letzterOrt = o; letztesR = R;
    stil(rahmen, 'clipPath', `inset(${R[1].toFixed(1)}px ${(W0 - R[0] - R[2]).toFixed(1)}px ${(H0 - R[1] - R[3]).toFixed(1)}px ${R[0].toFixed(1)}px round 20px)`);
    stil(eNeu, 'clipPath', wechselt ? `circle(${(aus(von(n, wechsel + 0.1, wechsel + TR)) * Math.hypot(W0, H0)).toFixed(1)}px at ${o[0].toFixed(1)}px ${o[1].toFixed(1)}px)` : 'none');
    stil(rand, 'display', s.bg === K && !wechselt ? '' : 'none'); if (!wechselt) setz(rand, { x: R[0] + 0.75, y: R[1] + 0.75, width: Math.max(0, R[2] - 1.5), height: Math.max(0, R[3] - 1.5) });
    stil(kugel, 'transform', `translate3d(${(o[0] - 48).toFixed(2)}px, ${(o[1] - 48).toFixed(2)}px, 0) scale(${(Math.max(0, o[2]) / 48).toFixed(4)})`);
    if (alt && (p >= 1 || RUHIG)) { alt = null; gAlt.replaceChildren(); stil(eAlt, 'display', 'none'); }
    zeichne(drauf, !alt && s.drauf ? s.drauf(t, w) : ''); setz(drauf, { transform: tr });
    raf = RUHIG ? 0 : requestAnimationFrame(male);
  }
  const wach = () => { if (RUHIG) requestAnimationFrame(male); else if (!raf) raf = requestAnimationFrame(male); };
  if (RUHIG) addEventListener('resize', wach);

  const davor = document.activeElement, draussen = [...document.body.children].filter((n) => !n.inert && n.id !== 'toast' && !/^(SCRIPT|STYLE)$/.test(n.nodeName)), farbe = $('meta[name="theme-color"]'), farbeAlt = farbe?.getAttribute('content');
  document.body.classList.add('lpn-offen'); draussen.forEach((n) => { n.inert = true; }); farbe?.setAttribute('content', '#111214'); addEventListener('keydown', taste);
  geh(FOLGE.includes(merk?.seite) ? merk.seite : FOLGE[0]); document.body.append(box); $('h1', ui).focus({ preventScroll: true }); wach();
}
let lpnUhr = 16; // Uhrzeit im Kalender
