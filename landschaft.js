/* NextClassmate – Heute als Landschaft (Vorschau auf Premium): Tests und Aufgaben sind Berge. Je näher der Tag, desto größer stehen sie vor einem.
   Ziehen oder scrollen geht in der Zeit nach vorn, Antippen fliegt zum Berg. Die Karte auf „Heute“ und das Premium-Fenster zeigen dasselbe Gelände als stehendes Bild. */
'use strict';

const LS_TIEFE = 12, LS_TAGE = 21, LS_REIHE = 0.27;
const LS_PLATZ = [0.3, -0.34, 0.02, -0.5, 0.46, -0.16, 0.18, -0.42];

/* ---------- Woraus die Berge entstehen ---------- */
function lsBerge() {
  const heute = todayIso(), out = [];
  const wann = (n) => (n < 0 ? 'überfällig' : n === 0 ? 'heute' : n === 1 ? 'morgen' : `in ${n} Tagen`);
  state.events.map((e) => ({ e, n: daysBetween(heute, e.date) })).filter((x) => x.n >= 0 && x.n <= LS_TAGE).sort((a, b) => a.n - b.n).slice(0, 5)
    .forEach(({ e, n }) => out.push({ n, hoch: e.type === 'klassenarbeit' ? 1 : e.type === 'test' ? 0.8 : 0.55, name: e.subject || e.title || EVENT_TYPES[e.type] || 'Termin', wann: wann(n), mehr: [EVENT_TYPES[e.type], topicsOf(e).slice(0, 3).join(', ')].filter(Boolean).join(': '), knopf: 'Ansehen', auf: () => viewTest(e) }));
  // Hausaufgaben für denselben Tag sind ein Hügel
  const tage = new Map();
  state.homework.filter((h) => !h.done && h.due).forEach((h) => { const n = Math.max(-1, daysBetween(heute, h.due)); if (n <= LS_TAGE) tage.set(n, [...(tage.get(n) || []), h]); });
  [...tage].sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([n, l]) => out.push({ n, hoch: Math.min(0.5, 0.26 + l.length * 0.06), klein: true, name: l.length === 1 ? l[0].subject || 'Aufgabe' : `${l.length} Aufgaben`, wann: wann(n), mehr: l.map((h) => h.text || h.subject).slice(0, 3).join(', '), knopf: 'Zu den Aufgaben', auf: () => showView('homework') }));
  return out.sort((a, b) => a.n - b.n).map((b, i) => ({ ...b, u: LS_PLATZ[i % LS_PLATZ.length], z: 1 + Math.max(0, b.n) * 0.85 }));
}

/* ---------- Gelände: Punkte jeder Linie von hinten nach vorn ---------- */
function lsGelaende(W, H, berge, { cam = 0, auf = 1, oben = H * 0.36, unten = H, hoehe = H * 0.38, breit = 1.12, punkte = 90 } = {}) {
  const hoch = (u, z) => {
    let h = 0.05 * Math.sin(u * 9 + z * 1.7) + 0.04 * Math.sin(u * 17 - z * 2.3) + 0.03 * Math.cos(z * 4 + u * 5);
    for (const b of berge) { const x = (u - b.u) / (b.klein ? 0.14 : 0.17), y = (z - b.z) / (b.klein ? 0.7 : 1.05), q = x * x + y * y; if (q < 9) h += b.hoch * auf * Math.exp(-q); }
    return h;
  };
  const ort = (u, z) => { const k = 1 / (1 + (z - cam) * 0.3); return [W / 2 + u * W * breit * k, oben + (unten - oben) * k * 1.12 - hoch(u, z) * hoehe * k]; };
  const reihen = [];
  for (let i = Math.floor((cam + LS_TIEFE) / LS_REIHE); i * LS_REIHE >= cam; i--) { const z = i * LS_REIHE; reihen.push({ nah: 1 - (z - cam) / LS_TIEFE, p: Array.from({ length: punkte + 1 }, (_, j) => ort(-1 + 2 * j / punkte, z)) }); }
  return { reihen, spitzen: berge.map((b) => ({ b, xy: ort(b.u, b.z), fern: b.z - cam })) };
}
function lsBild(berge, W = 400, H = 210) {
  const { reihen } = lsGelaende(W, H, berge, { oben: H * 0.42, unten: H * 1.15, hoehe: H * 0.62, punkte: 56 });
  return `<g class="ls-bild">${reihen.filter((_, i) => i % 2 === 0).map((r) => { const d = `M${r.p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`; return `<path class="grund" d="${d}V${H * 2}H${-W}Z"/><path class="linie" d="${d}" stroke-opacity="${(0.3 + 0.7 * r.nah).toFixed(2)}"/>`; }).join('')}</g>`;
}
const LS_BEISPIEL = [{ u: 0.3, z: 2.7, hoch: 1 }, { u: -0.34, z: 6.1, hoch: 0.7 }, { u: 0.02, z: 7.8, hoch: 0.85 }, { u: -0.12, z: 1, hoch: 0.34, klein: true }];

/* ---------- Die ganze Ansicht ---------- */
function landschaftAuf() {
  const berge = lsBerge(), now = new Date(), aufgaben = tdAufgaben(now), t = tagBild(now, aufgaben.filter((x) => !x.fertig).length), [gross, zeile1, zeile2] = ringMitte(t);
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, weit = Math.max(0, ...berge.map((b) => b.z - 1.6));
  const noten = gradeSubjects().map((n) => subjectAverage(n).avg).filter((x) => x != null), s = t.s;
  const danach = s.art === 'stunde' ? (s.dann ? ['danach', [s.dann.v, s.dann.start, s.dann.room].filter(Boolean).join(', ')].join(' ') : 'danach Schulschluss') : s.art === 'leer' ? '' : s.d || '';
  const dlg = el('dialog', { class: 'ls', 'aria-label': 'Dein Tag als Landschaft' }), flaeche = el('canvas', { 'aria-hidden': 'true' }), schilder = el('div', { class: 'ls-schilder' }), fuss = el('div', { class: 'ls-fuss', 'aria-live': 'polite' });
  const werte = () => fuss.replaceChildren(el('dl', {}, [...ringWerte(t, aufgaben).map((w) => [w.l, `${w.n}${w.e}`]), noten.length && ['Schnitt', fmtAvg(mean(noten), gradeScale())]].filter(Boolean).map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v)))));
  let cam = 0, ziel = 0, hebt = ruhig ? 1 : 0, wahl = null, bild = 0, start = 0;

  const waehle = (b) => {
    wahl = b; ziel = b ? Math.min(weit, Math.max(0, b.z - 1.6)) : ziel;
    if (b) fuss.replaceChildren(el('div', { class: 'ls-wahl' }, el('div', {}, el('b', {}, `${b.name}, ${b.wann}`), b.mehr && el('span', {}, b.mehr)), el('button', { type: 'button', class: 'btn', onclick: () => { dlg.close(); b.auf(); } }, b.knopf))); else werte();
    weiter();
  };
  const tafeln = berge.map((b) => { const k = el('button', { type: 'button', class: b.klein ? 'klein' : '', onclick: () => waehle(wahl === b ? null : b) }, el('b', {}, b.name), el('span', {}, b.wann)); schilder.append(k); return k; });

  function malen() {
    const W = dlg.clientWidth, H = dlg.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), schmal = W < 700, c = flaeche.getContext('2d');
    if (flaeche.width !== Math.round(W * dpr) || flaeche.height !== Math.round(H * dpr)) { flaeche.width = W * dpr; flaeche.height = H * dpr; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const farbe = getComputedStyle(schilder).color, grund = '#05060c', kopf = $('.ls-kopf', dlg).getBoundingClientRect().bottom;
    const g = lsGelaende(W, H, berge, { cam, auf: 1 - (1 - hebt) ** 3, oben: Math.max(kopf + 70, H * (schmal ? 0.33 : 0.38)), unten: H - (schmal ? 150 : 90), hoehe: H * (schmal ? 0.29 : 0.38), breit: schmal ? 1.5 : 1.12, punkte: schmal ? 54 : 96 });
    for (const r of g.reihen) {
      c.beginPath(); r.p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.globalAlpha = Math.min(1, (0.25 + 0.75 * r.nah)); c.strokeStyle = farbe; c.lineWidth = 0.7 + 1.4 * r.nah;
      c.save(); c.lineTo(W * 2, H * 2); c.lineTo(-W, H * 2); c.closePath(); c.globalAlpha = 1; c.fillStyle = grund; c.fill(); c.restore();
      c.beginPath(); r.p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
    }
    // Schilder: von vorn nach hinten setzen, bei Überschneidung wächst der Stiel nach oben
    const belegt = g.spitzen.filter((q) => !q.b.klein && q.fern > 0.35).map((q) => ({ X: q.xy[0], Y: q.xy[1] + 8, w: 10, h: 16, b: q.b })); c.globalAlpha = 1;
    g.spitzen.map((s, i) => ({ ...s, k: tafeln[i] })).sort((a, b) => a.fern - b.fern).forEach(({ b, xy: [x, y], fern, k }) => {
      const da = fern > 0.35 && x > -20 && x < W + 20 && hebt > 0.7; k.hidden = !da; if (!da) return;
      const w = k.offsetWidth, h = k.offsetHeight, X = Math.min(W - w / 2 - 10, Math.max(w / 2 + 10, x)); let Y = y - (b.klein ? 16 : 30); const Y0 = Y;
      for (let n = 0; n < 30 && belegt.some((q) => q.b !== b && Math.abs(q.X - X) < (q.w + w) / 2 + 6 && Math.abs(q.Y - q.h / 2 - (Y - h / 2)) < (q.h + h) / 2 + 2); n++) Y -= 9;
      // Kleine Schilder ohne Platz kommen erst beim Weitergehen
      if (b.klein && Y0 - Y > 50) { k.hidden = true; return; }
      Y = Math.max(kopf + h + 4, Y); belegt.push({ X, Y, w, h });
      k.style.transform = `translate(${X - w / 2}px, ${Y - h}px)`; k.style.opacity = Math.max(0.5, Math.min(1, 1.15 - fern / 14)); k.setAttribute('aria-pressed', String(b === wahl));
      c.strokeStyle = c.fillStyle = b.klein ? farbe : '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x, Y); c.stroke(); c.beginPath(); c.arc(x, y, b.klein ? 3.5 : 5, 0, 7); c.fill();
    });
  }
  function schritt(jetzt) {
    bild = 0; if (!dlg.open) return;
    start ||= jetzt; if (hebt < 1) hebt = Math.min(1, (jetzt - start) / 1300);
    cam += ruhig ? ziel - cam : (ziel - cam) * 0.12; if (Math.abs(ziel - cam) < 0.004) cam = ziel;
    malen(); if (hebt < 1 || cam !== ziel) weiter();
  }
  function weiter() { if (!bild) bild = requestAnimationFrame(schritt); }
  const geh = (d) => { ziel = Math.min(weit, Math.max(0, ziel + d)); weiter(); };

  dlg.append(flaeche, el('div', { class: 'ls-kopf' }, el('div', { class: 'ls-jetzt' }, gross && el('b', {}, gross), el('div', {}, el('strong', {}, [zeile1, zeile2].filter(Boolean).join(' ')), danach && el('span', {}, danach))),
    el('div', { class: 'ls-knoepfe' }, el('button', { type: 'button', class: 'ls-premium', onclick: () => premiumAuf('landschaft') }, pmZeichen()), el('button', { type: 'button', class: 'nc-icon', 'aria-label': 'Schließen', onclick: () => dlg.close() }, uiIcon('x')))),
  schilder, berge.length ? '' : el('p', { class: 'ls-frei' }, el('b', {}, 'Freie Sicht'), 'Sobald du einen Test oder eine Aufgabe einträgst, wächst hier ein Berg.'), fuss);
  werte();
  // Ziehen geht überall, auch wenn der Finger auf einem Schild beginnt; danach zählt das Loslassen nicht als Tippen
  let zug = null, gezogen = false;
  dlg.addEventListener('pointerdown', (e) => { gezogen = false; zug = e.target === flaeche || schilder.contains(e.target) ? { y: e.clientY, weg: 0 } : null; });
  dlg.addEventListener('pointermove', (e) => { if (!zug) return; const d = e.clientY - zug.y; zug.y = e.clientY; zug.weg += Math.abs(d); if (zug.weg > 6) { gezogen = true; if (wahl) { wahl = null; werte(); } geh(d / 70); } });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => dlg.addEventListener(n, () => { zug = null; }));
  dlg.addEventListener('click', (e) => { if (gezogen) { gezogen = false; e.preventDefault(); e.stopPropagation(); } else if (e.target === flaeche) waehle(null); }, true);
  dlg.addEventListener('wheel', (e) => { e.preventDefault(); if (wahl) { wahl = null; werte(); } geh(-e.deltaY / 260); }, { passive: false });
  const neu = () => { malen(); };
  addEventListener('resize', neu);
  dlg.addEventListener('close', () => { removeEventListener('resize', neu); cancelAnimationFrame(bild); dlg.remove(); });
  document.body.append(dlg); dlg.showModal(); malen(); weiter();
}

/* ---------- Karte auf „Heute“ ---------- */
function lsKarte() {
  const berge = lsBerge(), k = el('button', { type: 'button', class: 'card ls-karte', onclick: landschaftAuf });
  k.innerHTML = `<svg viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${lsBild(berge, 400, 190)}</svg>`;
  k.append(el('span', { class: 'ls-titel' }, el('b', {}, 'Heute als Landschaft'), pmZeichen(true)), el('small', {}, berge.length ? 'Deine Tests und Aufgaben als Berge' : 'Tests und Aufgaben werden zu Bergen'));
  return k;
}
