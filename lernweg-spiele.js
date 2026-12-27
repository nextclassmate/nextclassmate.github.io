/* NextClassmate – Spielarten für die Lernwege (lernweg.js). Jede bekommt die Frage q und ruft am Ende einmal ende(richtig, Hinweis) auf.
   Überall erlaubt: frage, hinweis (kleine Zeile darüber), info (Erklärung nach der Antwort), fall (Karte mit der Geschichte darüber), gross (nicht in der Meisterrunde).
   wahl     { ans, opts }                                   antippen
   tippen   { ans, accept, num, unit }                      eintippen, num: Zahl oder Bruch
   korb     { text, koerbe: ['Name' | ['Name', 'klein']], ans: 0 }   Karte in den richtigen Korb ziehen
   komma    { satz }                                        Satz mit richtigen Kommas, sie werden herausgenommen
   finden   { teile, ans: 2, fix: [richtig, falsch, …], zeilen }     Stelle antippen, mit fix danach verbessern
   fangen   { gut: [], schlecht: [] }                       alle passenden Blasen antippen
   becher   { ziel: [3, 4], kellen: [[1, 2], [1, 4]] }      Messbecher genau bis zum Strich füllen
   raster   { felder, spalten, ans }                        so viele Felder färben
   waage    { a, b, c, d }                                  ax + b = cx + d lösen, indem man auf beiden Seiten dasselbe tut
   blatt    { zucker: 1 }                                   Traubenzucker im Blatt herstellen
   bild     { bilder: [[Schlüssel, SVG, Text]], ans }       passendes Bild wählen
   ordnen, paare, schaetzen, mehrfach                       wie in quizarten.js */
'use strict';

const LW_HINWEIS = { wahl: 'Tippe die richtige Antwort an', tippen: 'Tippe die Antwort ein', korb: 'Zieh die Karte in den richtigen Korb oder tippe ihn an', komma: 'Tippe zwischen die Wörter, um Kommas zu setzen', finden: 'Tippe die Stelle an', fangen: 'Tippe alle passenden Blasen an', becher: 'Fülle den Becher genau bis zum gelben Strich', raster: 'Tippe oder wische über die Felder', waage: 'Tu auf beiden Seiten dasselbe, bis x allein steht', blatt: 'Hol alle Zutaten ins Blatt', bild: 'Welches Bild passt?', ordnen: 'Tippe alles in der richtigen Reihenfolge an', paare: 'Finde die Paare', schaetzen: 'Schieb den Regler', mehrfach: 'Mehrere Antworten sind richtig' };
const lwBtn = (cls, inhalt, tun, mehr = {}) => el('button', { type: 'button', class: `lw-knopf ${cls}`, onclick: tun, ...mehr }, inhalt);
const lwPruef = (tun, aus = true) => el('button', { type: 'button', class: 'btn primary lw-pruefen', disabled: aus, onclick: (e) => { e.currentTarget.disabled = true; tun(); } }, 'Prüfen');
const lwKB = (k) => (Array.isArray(k) ? k : [k, '']);
const lwKommaTeile = (satz) => satz.split(' ').map((w) => [w.replace(/,$/, ''), /,$/.test(w)]);
const lwGgt = (a, b) => (b ? lwGgt(b, a % b) : Math.abs(a));
const lwKuerz = ([z, n]) => { const g = lwGgt(z, n) || 1; return [z / g, n / g]; };
const lwPlus = ([a, b], [c, d]) => lwKuerz([a * d + c * b, b * d]);
// Seite einer Gleichung: 3x − 4
function lwTerm(a, b) { const x = a ? `${a === 1 ? '' : a === -1 ? '−' : String(a).replace('-', '−')}x` : ''; return !x ? String(b).replace('-', '−') : b ? `${x} ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : x; }

function lwLoesung(q) {
  switch (q.art) {
    case 'korb': return lwKB(q.koerbe[q.ans])[0];
    case 'komma': return q.satz;
    case 'finden': return q.fix ? `${q.zeilen ? '' : 'statt „'}${q.zeilen ? '' : `${lwKlar(q.teile[q.ans])}“ `}${q.zeilen ? '' : '„'}${q.fix[0]}${q.zeilen ? '' : '“'}` : q.teile[q.ans];
    case 'fangen': return q.gut.join(', ');
    case 'becher': return '';
    case 'raster': return `${q.ans} Felder`;
    case 'waage': return `x = ${String((q.d - q.b) / (q.a - q.c)).replace('-', '−')}`;
    case 'blatt': return `${6 * q.zucker} CO₂ und ${6 * q.zucker} H₂O, dazu Licht`;
    case 'bild': return q.bilder.find((b) => b[0] === q.ans)[2];
    case 'ordnen': case 'paare': case 'schaetzen': case 'mehrfach': return fqSolution({ ...q, type: q.art });
    default: return `${q.num ? String(q.ans).replace('.', ',').replace(/^(-?\d+)\/(\d+)$/, '{$1|$2}') : q.ans}${q.unit ? ` ${q.unit}` : ''}`;
  }
}
const lwKurz = (q) => q.art === 'korb' ? q.text : q.art === 'komma' ? 'Kommas setzen' : q.art === 'waage' ? `${lwTerm(q.a, q.b)} = ${lwTerm(q.c, q.d)}` : q.art === 'finden' && !q.zeilen ? `${lwKlar(q.frage || '')} ${q.teile.map(lwKlar).join(' ').replace(/ ([.,!?])/g, '$1')}` : q.frage || 'Traubenzucker herstellen';

const lwAlt = (q, ende) => { const n = fqBody({ ...q, type: q.art, text: q.frage }, (ok, _, notiz) => ende(ok, notiz)); return n; };
const LW_ART = {
  ordnen: lwAlt, paare: lwAlt, schaetzen: lwAlt, mehrfach: (q, ende) => lwAlt({ ...q, opts: lwMix(q.opts) }, ende),

  wahl(q, ende) {
    const lang = q.opts.some((o) => lwKlar(o).length > 24), opts = q.fest ? q.opts : lwMix(q.opts);
    const knoepfe = opts.map((o) => lwBtn('', el('span', {}, lwText(o)), (e) => { const gut = o === q.ans; knoepfe.forEach((b, i) => { b.disabled = true; if (opts[i] === q.ans) b.classList.add('gut'); }); if (!gut) e.currentTarget.classList.add('schlecht'); ende(gut); }));
    return el('div', { class: `lw-opts ${lang ? 'lang' : 'kurz'}` }, knoepfe);
  },

  tippen(q, ende, l) {
    const go = () => { if (!feld.value.trim() || feld.disabled) return; const r = fqCheckTyped(q, feld.value); feld.disabled = true; p.disabled = true; feld.classList.add(r.ok ? 'gut' : 'schlecht'); ende(r.ok, r.note); };
    const feld = el('input', { type: 'text', inputmode: q.num && /^[\d.,]+$/.test(String(q.ans)) ? 'decimal' : 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Deine Antwort', placeholder: q.num && /\//.test(String(q.ans)) ? 'zum Beispiel 1/2' : 'Antwort', oninput: () => { p.disabled = !feld.value.trim(); }, onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); go(); } } });
    const p = lwPruef(go); if (matchMedia('(hover: hover)').matches) l.danach = () => feld.focus({ preventScroll: true });
    return el('div', { style: 'display:flex;flex-direction:column' }, el('div', { class: 'lw-tipp' }, feld, q.unit && el('span', {}, q.unit)), p);
  },

  korb(q, ende) {
    let zu = false;
    const koerbe = q.koerbe.map((k, i) => { const [a, b] = lwKB(k); return lwBtn('lw-korb', [el('span', {}, a), b && el('small', {}, b)], () => legen(i)); });
    const legen = (i) => {
      if (zu) return; zu = true; const gut = i === q.ans, a = karte.getBoundingClientRect(), z = koerbe[q.ans].getBoundingClientRect(), x = (Number(karte.dataset.x) || 0) + z.left + z.width / 2 - a.left - a.width / 2, y = (Number(karte.dataset.y) || 0) + z.top + z.height / 2 - a.top - a.height / 2;
      koerbe.forEach((b) => { b.disabled = true; b.classList.remove('ueber'); }); koerbe[q.ans].classList.add('gut'); if (!gut) koerbe[i].classList.add('schlecht');
      karte.classList.remove('zieht', 'zurueck'); karte.classList.add('weg'); karte.style.transform = `translate(${x}px, ${y}px) scale(.45)`; ende(gut);
    };
    const karte = el('div', { class: 'lw-karte' }, lwText(q.text)); let s = null;
    const ueber = (e) => koerbe.findIndex((b) => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 20 && e.clientY <= r.bottom + 20; });
    karte.addEventListener('pointerdown', (e) => { if (zu || e.isPrimary === false) return; s = [e.clientX, e.clientY]; try { karte.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } karte.classList.remove('zurueck'); karte.classList.add('zieht'); });
    karte.addEventListener('pointermove', (e) => { if (!s || zu) return; const x = e.clientX - s[0], y = e.clientY - s[1], k = ueber(e); karte.dataset.x = x; karte.dataset.y = y; karte.style.transform = `translate(${x}px, ${y}px) rotate(${Math.max(-8, Math.min(8, x / 26))}deg)`; koerbe.forEach((b, i) => b.classList.toggle('ueber', i === k)); });
    const los = (e) => { if (!s || zu) return; const k = e.type === 'pointerup' ? ueber(e) : -1; s = null; if (k >= 0) legen(k); else { karte.dataset.x = 0; karte.dataset.y = 0; karte.classList.remove('zieht'); karte.classList.add('zurueck'); karte.style.transform = ''; koerbe.forEach((b) => b.classList.remove('ueber')); } };
    karte.addEventListener('pointerup', los); karte.addEventListener('pointercancel', los);
    return el('div', {}, el('div', { class: 'lw-ablage' }, karte), el('div', { class: `lw-koerbe ${q.koerbe.length > 3 ? 'viele' : ''}`, style: `--n:${q.koerbe.length}` }, koerbe));
  },

  komma(q, ende) {
    const t = lwKommaTeile(q.satz), an = new Set(), satz = el('p', { class: 'lw-satz' }), luecken = [];
    t.forEach(([w], i) => {
      satz.append(w); if (i === t.length - 1) return;
      const b = el('button', { type: 'button', class: 'lw-luecke', 'aria-pressed': 'false', 'aria-label': `Komma nach „${w}“`, onclick: () => { const x = !an.has(i); if (x) an.add(i); else an.delete(i); b.classList.toggle('an', x); b.textContent = x ? ',' : ''; b.setAttribute('aria-pressed', String(x)); sfx('tap'); } });
      luecken.push(b); satz.append(b, ' ');
    });
    const p = lwPruef(() => {
      let gut = true; luecken.forEach((b, i) => { const soll = t[i][1], ist = an.has(i); b.disabled = true; if (soll !== ist) gut = false; if (ist) b.classList.add(soll ? 'gut' : 'schlecht'); else if (soll) { b.classList.add('fehlt'); b.textContent = ','; } }); ende(gut);
    }, false);
    if (!q.stumm) q.stumm = true; // die Lösung steht schon im Satz
    return el('div', { style: 'display:flex;flex-direction:column' }, satz, p);
  },

  finden(q, ende) {
    const box = el('div', {}), teile = q.teile.map((t, i) => el('button', { type: 'button', class: 'lw-teil', onclick: () => {
      const gut = i === q.ans; teile.forEach((b) => { b.disabled = true; }); teile[q.ans].classList.add(q.fix ? (gut ? 'schlecht' : 'gut') : 'gut'); if (!gut) { teile[i].classList.add('schlecht'); ende(false, q.zeilen ? `Der Fehler steckt in Zeile ${q.ans + 1}.` : ''); return; }
      if (!q.fix) { ende(true); return; }
      sfx('pop'); const o = LW_ART.wahl({ ans: q.fix[0], opts: q.fix }, (ok) => { if (ok && !q.zeilen) { teile[q.ans].replaceChildren(...lwText(q.fix[0])); teile[q.ans].className = 'lw-teil gut'; } ende(ok); });
      box.append(el('div', { class: 'lw-fix' }, el('p', {}, q.fixFrage || 'Gefunden! Wie heißt es richtig?'), o)); o.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } }, q.zeilen && el('span', { class: 'lw-zeilen-nr' }, i + 1), lwText(t)));
    box.append(el('div', { class: `lw-teile ${q.zeilen ? 'zeilen' : ''}` }, teile)); return box;
  },

  fangen(q, ende, l) {
    const feld = el('div', { class: 'lw-feld' }), zaehl = el('p', { class: 'lw-zaehl', 'aria-live': 'polite' }), n = q.gut.length; let da = 0, fehl = 0, lauf = 0, aus = false;
    const zeig = () => { zaehl.textContent = `${da} von ${n} gefunden`; }; zeig();
    const b = lwMix([...q.gut.map((t) => [t, true]), ...q.schlecht.map((t) => [t, false])]).map(([t, gut]) => {
      const o = { x: 0, y: 0, vx: 0, vy: 0, w: 0, h: 50, halt: false };
      o.n = el('button', { type: 'button', class: 'lw-blase', onclick: () => {
        if (aus || o.halt) return; o.halt = true; o.n.classList.add(gut ? 'gut' : 'schlecht');
        if (gut) { da++; sfx('pop'); zeig(); if (da === n) { aus = true; setTimeout(() => ende(fehl <= 1, fehl ? `${fehl} ${fehl === 1 ? 'falsche war' : 'falsche waren'} dabei.` : ''), 350); } } else { fehl++; sfx('nope'); buzz([15, 30, 15]); }
      } }, el('span', {}, lwText(t))); feld.append(o.n); return o;
    });
    l.danach = () => {
      const W = feld.clientWidth, H = feld.clientHeight, sp = Math.max(1, Math.min(3, Math.floor(W / 190))), ze = Math.ceil(b.length / sp), ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
      b.forEach((o, i) => { o.w = o.n.offsetWidth; o.h = o.n.offsetHeight; o.x = Math.max(4, Math.min(W - o.w - 4, (i % sp + 0.5) * W / sp - o.w / 2)); o.y = 6 + Math.floor(i / sp) * (H - o.h - 12) / Math.max(1, ze - 1); const v = 12 + Math.random() * 14, r = Math.random() * 6.28; o.vx = Math.cos(r) * v; o.vy = Math.sin(r) * v * 0.6; o.n.style.transform = `translate(${o.x}px, ${o.y}px)`; });
      if (ruhig) return; let t0 = 0;
      const tick = (t) => {
        if (!feld.isConnected) return; const d = Math.min(0.05, (t - (t0 || t)) / 1000); t0 = t;
        for (const o of b) { if (o.halt) continue; o.x += o.vx * d; o.y += o.vy * d; if (o.x < 2 || o.x > W - o.w - 2) { o.vx *= -1; o.x = Math.max(2, Math.min(W - o.w - 2, o.x)); } if (o.y < 2 || o.y > H - o.h - 2) { o.vy *= -1; o.y = Math.max(2, Math.min(H - o.h - 2, o.y)); } }
        // Blasen schieben sich gegenseitig weg, damit keine verdeckt ist
        for (let i = 0; i < b.length; i++) for (let k = i + 1; k < b.length; k++) { const p = b[i], q2 = b[k], dx = p.x + p.w / 2 - q2.x - q2.w / 2, dy = p.y - q2.y, ox = (p.w + q2.w) / 2 + 6 - Math.abs(dx), oy = p.h + 6 - Math.abs(dy); if (ox > 0 && oy > 0) { if (oy < ox) { const s = dy < 0 ? -1 : 1; if (!p.halt) { p.y += s * oy / 2; p.vy = s * Math.abs(p.vy); } if (!q2.halt) { q2.y -= s * oy / 2; q2.vy = -s * Math.abs(q2.vy); } } else { const s = dx < 0 ? -1 : 1; if (!p.halt) { p.x += s * ox / 2; p.vx = s * Math.abs(p.vx); } if (!q2.halt) { q2.x -= s * ox / 2; q2.vx = -s * Math.abs(q2.vx); } } } }
        for (const o of b) o.n.style.transform = `translate(${o.x}px, ${o.y}px)`; lauf = requestAnimationFrame(tick);
      };
      lauf = requestAnimationFrame(tick);
    };
    l.aus = () => cancelAnimationFrame(lauf);
    return el('div', {}, feld, zaehl);
  },

  becher(q, ende) {
    const drin = [], Y = (v) => 270 - v * 200, box = el('div', { class: 'lw-becher' }), bild = el('div', {}), z = q.ziel, name = `{${z[0]}|${z[1]}}`; let zu = false;
    bild.innerHTML = `<svg viewBox="0 0 220 300" role="img" aria-label="Messbecher"><rect class="saft" x="33" y="270" width="124" height="0" rx="3"/><path class="ziel" d="M24 ${Y(z[0] / z[1])}H168"/><path class="glas" d="M30 26V262A10 10 0 0 0 40 272H150A10 10 0 0 0 160 262V26"/><path class="glas" style="stroke-width:3" d="M160 70H146M160 170H146"/><text x="174" y="77">1 l</text><text x="174" y="177">½ l</text></svg>`;
    const saft = $('.saft', bild), rech = el('div', { class: 'lw-rechnung', 'aria-live': 'polite' }), summe = () => drin.reduce(lwPlus, [0, 1]);
    const zeichnen = () => {
      const s = summe(), v = s[0] / s[1], ist = Math.min(1.2, v); saft.setAttribute('y', Y(ist)); saft.setAttribute('height', ist * 200); saft.classList.toggle('voll', v > z[0] / z[1] + 1e-9);
      rech.replaceChildren(...(drin.length ? [...drin.flatMap((b, i) => [i ? ' + ' : '', lwBruch(b[0], b[1])]), ' = ', s[1] === 1 ? String(s[0]) : lwBruch(s[0], s[1]), ' l'] : [el('span', { class: 'leer' }, 'Noch leer. Tippe auf eine Kelle.')])); zurueck.disabled = !drin.length || zu; p.disabled = !drin.length || zu;
    };
    const zurueck = el('button', { type: 'button', class: 'lw-klein', onclick: () => { drin.pop(); zeichnen(); } }, 'Letzte Kelle zurück');
    const p = lwPruef(() => { const s = summe(), k = lwKuerz(z), gut = s[0] === k[0] && s[1] === k[1]; zu = true; zurueck.disabled = true; $$('.lw-kellen button', box).forEach((b) => { b.disabled = true; }); ende(gut, gut ? '' : s[0] / s[1] > z[0] / z[1] ? 'Das ist zu viel.' : 'Da fehlt noch etwas.'); });
    box.append(bild, el('div', {}, rech, el('div', { class: 'lw-kellen' }, q.kellen.map((k) => lwBtn('', [lwBruch(k[0], k[1]), ' l'], () => { if (summe()[0] / summe()[1] > 1.1 || drin.length > 7) return; drin.push(k); sfx('pop'); zeichnen(); }))), zurueck));
    q.frage = q.frage || `Fülle genau ${name} Liter ein.`; const aussen = el('div', { style: 'display:flex;flex-direction:column' }, box, p); zeichnen(); return aussen;
  },

  raster(q, ende) {
    const an = new Set(), z = el('p', { class: 'lw-raster-z', 'aria-live': 'polite' }), g = el('div', { class: `lw-raster ${q.felder === 100 ? 'hundert' : ''}`, style: `--s:${q.spalten}` }); let malt = null, fertig = false;
    const stell = (i, x) => { if (x) an.add(i); else an.delete(i); f[i].classList.toggle('an', x); f[i].setAttribute('aria-pressed', String(x)); z.textContent = `${an.size} von ${q.felder} Feldern gefärbt`; p.disabled = !an.size; };
    const f = Array.from({ length: q.felder }, (_, i) => el('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': `Feld ${i + 1}`, 'data-i': i, onkeydown: (e) => { if (!fertig && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); stell(i, !an.has(i)); } } }));
    g.append(...f); const wo = (e) => { const x = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.lw-raster button'); return x && g.contains(x) ? Number(x.dataset.i) : -1; };
    g.addEventListener('pointerdown', (e) => { const i = wo(e); if (fertig || i < 0) return; e.preventDefault(); malt = !an.has(i); stell(i, malt); sfx('tap'); });
    g.addEventListener('pointermove', (e) => { if (malt == null || fertig || !e.buttons) return; const i = wo(e); if (i >= 0 && an.has(i) !== malt) stell(i, malt); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => g.addEventListener(n, () => { malt = null; }));
    // Eine ganze Reihe oder Spalte auf einmal, damit große Raster schnell gehen
    const reihe = q.felder > 30 && el('button', { type: 'button', class: 'lw-klein', style: 'align-self:center', onclick: () => { if (fertig) return; for (let r = 0; r < q.felder / q.spalten; r++) { const l = Array.from({ length: q.spalten }, (_, k) => r * q.spalten + k); if (l.every((i) => !an.has(i))) { l.forEach((i) => stell(i, true)); return; } } } }, `Ganze Reihe dazu (${q.spalten})`);
    const p = lwPruef(() => { fertig = true; if (reihe) reihe.disabled = true; ende(an.size === q.ans, an.size === q.ans ? '' : `Du hast ${an.size} Felder gefärbt.`); });
    z.textContent = `0 von ${q.felder} Feldern gefärbt`; return el('div', { style: 'display:flex;flex-direction:column' }, g, z, reihe, p);
  },

  waage(q, ende) {
    const st = { a: q.a, b: q.b, c: q.c, d: q.d }, opt = lwWaageSchritte(q); let n = 0, zu = false;
    const w = el('div', { class: 'lw-waage' }), bild = el('div', {}), log = el('div', { class: 'lw-schritte' }), ops = el('div', { class: 'lw-ops' }), meld = el('p', { class: 'lw-meldung', 'aria-live': 'polite' });
    bild.innerHTML = '<svg viewBox="0 0 600 250" aria-hidden="true"><path class="holz" d="M300 74V226M230 228H370"/><g class="arm"><path class="holz" d="M110 74H490M110 74V112M490 74V112"/><path class="schale" d="M10 112H210A24 24 0 0 1 186 168H34A24 24 0 0 1 10 112Z"/><path class="schale" d="M390 112H590A24 24 0 0 1 566 168H414A24 24 0 0 1 390 112Z"/><text class="li" x="110" y="150"/><text class="re" x="490" y="150"/></g></svg>';
    const arm = $('.arm', bild), zeile = (tat) => log.append(el('div', {}, el('span', {}, lwTerm(st.a, st.b)), el('span', {}, '='), el('span', {}, lwTerm(st.c, st.d)), el('em', {}, tat || ''))), zeig = () => { $('.li', bild).textContent = lwTerm(st.a, st.b); $('.re', bild).textContent = lwTerm(st.c, st.d); };
    const fertig = () => (st.a === 1 && st.b === 0 && st.c === 0) || (st.a === 0 && st.c === 1 && st.d === 0);
    const tu = (o) => {
      if (zu) return; const s = { ...st };
      if (o.art === '+') { s.b += o.v; s.d += o.v; } else if (o.art === 'x') { s.a += o.v; s.c += o.v; } else { if ([s.a, s.b, s.c, s.d].some((v) => v % o.v)) { meld.textContent = `Durch ${String(o.v).replace('-', '−')} geht hier nicht glatt auf. Räum vorher auf.`; sfx('nope'); return; } for (const k of 'abcd') s[k] = s[k] / o.v || 0; }
      log.lastChild.lastChild.textContent = `| ${o.t}`; Object.assign(st, s); n++; meld.textContent = ''; sfx('pop'); arm.style.transform = 'rotate(-5deg)'; setTimeout(() => { arm.style.transform = ''; }, 190); zeig(); zeile(); knoepfe();
      if (log.childElementCount > 5) log.firstChild.remove();
      if (fertig()) { zu = true; $$('button', ops).forEach((b) => { b.disabled = true; }); ende(true, n > opt + 1 ? `Gelöst in ${n} Schritten. ${opt} hätten gereicht.` : ''); } else if (n >= opt + 5) { zu = true; ende(false, 'Das wurde zu lang.'); }
    };
    // Sinnvolle und ein paar verlockende Schritte, passend zum Stand
    const knoepfe = () => {
      const o = [], add = (art, v) => { if (!v || (art === ':' && Math.abs(v) === 1 && v !== -1)) return; const t = art === ':' ? `: ${v < 0 ? `(−${-v})` : v}` : `${v < 0 ? '−' : '+'} ${art === 'x' ? (Math.abs(v) === 1 ? 'x' : `${Math.abs(v)}x`) : Math.abs(v)}`; if (!o.some((x) => x.t === t)) o.push({ art, v, t }); };
      add('+', -st.b); add('x', -st.c); add(':', st.a - st.c); add('+', -st.d); add('x', -st.a); add('+', st.b); add('x', st.c); add(':', st.a || st.c); add('+', st.d); add('+', -1); add('x', 1); add('+', 2);
      ops.replaceChildren(...o.slice(0, 6).sort((p, r) => (p.t > r.t ? 1 : -1)).map((x) => lwBtn('', x.t, () => tu(x))));
    };
    zeig(); zeile(); knoepfe(); w.append(bild, log, ops, meld); return w;
  },

  blatt(q, ende) {
    const z = { co2: 0, h2o: 0, licht: false }, soll = 6 * q.zucker, w = el('div', {}), bild = el('div', { class: 'lw-blatt' }); let zu = false;
    const mol = { co2: '<g><circle class="c" r="8"/><circle class="o" cx="-13" r="8"/><circle class="o" cx="13" r="8"/></g>', h2o: '<g><circle class="h" cx="-9" cy="6" r="6"/><circle class="h" cx="9" cy="6" r="6"/><circle class="o" r="9"/></g>', o2: '<g><circle class="o" cx="-8" r="9"/><circle class="o" cx="8" r="9"/></g>', zu: '<path class="z" d="M0 -20L18 -10V10L0 20L-18 10V-10Z"/>' };
    bild.innerHTML = `<svg viewBox="0 0 640 330" role="img" aria-label="Ein Blatt mit einem Chloroplasten"><rect class="himmel" width="640" height="330"/><circle class="sonne" cx="566" cy="62" r="34"/><g class="strahl"><path d="M520 92L470 124M508 62H452M548 112L520 150"/></g><path class="gruen" d="M60 252C60 92 260 60 560 160C470 300 230 330 60 252Z"/><path class="ader" d="M20 292C120 236 300 190 520 170M200 226L236 126M330 196L386 122M250 214L318 280M380 184L452 226"/><g class="mole"></g><text class="z1" x="24" y="38"></text><text class="z2" x="24" y="64"></text></svg>`;
    const g = $('.mole', bild), NSV = 'http://www.w3.org/2000/svg';
    const setze = (art, von, nach, n = 0) => { const a = document.createElementNS(NSV, 'g'); a.setAttribute('class', 'lw-mol'); a.innerHTML = mol[art]; a.style.transform = `translate(${von[0]}px, ${von[1]}px)`; g.append(a); a.getBoundingClientRect(); setTimeout(() => { a.style.transform = `translate(${nach[0]}px, ${nach[1]}px)`; }, 20 + n * 60); return a; };
    const platz = (i, y) => [150 + (i % 6) * 46, y + Math.floor(i / 6) * 32], teile = [];
    const zeig = () => { $('.z1', bild).textContent = `CO₂: ${z.co2}`; $('.z2', bild).textContent = `H₂O: ${z.h2o}`; bild.classList.toggle('licht', z.licht); lampe.classList.toggle('an', z.licht); $('small', lampe).textContent = z.licht ? 'scheint' : 'aus'; };
    const rein = (art) => { if (zu || z[art] >= 14) return; teile.push(setze(art, art === 'co2' ? [330, -30] : [20, 340], platz(z[art], art === 'co2' ? 150 : 218))); z[art]++; sfx('pop'); zeig(); };
    const fremd = (t) => { if (zu) return; meld.textContent = t; sfx('nope'); };
    const lampe = lwBtn('', [el('span', {}, 'Licht'), el('small', {}, 'aus')], () => { if (zu) return; z.licht = !z.licht; sfx('tap'); zeig(); }), meld = el('p', { class: 'lw-meldung', 'aria-live': 'polite' });
    const los = lwPruef(() => {
      zu = true; $$('.lw-zutaten button', w).forEach((b) => { b.disabled = true; }); const gut = z.co2 === soll && z.h2o === soll && z.licht;
      if (gut) { teile.forEach((t) => { t.style.transform = 'translate(300px, 200px)'; t.style.opacity = '0'; }); setTimeout(() => { for (let i = 0; i < q.zucker; i++) setze('zu', [300, 200], [300 + i * 50 - (q.zucker - 1) * 25, 205], i); for (let i = 0; i < Math.min(12, soll); i++) setze('o2', [300, 200], [80 + i * (480 / Math.min(12, soll)), 26 + (i % 2) * 30], i); }, 420); }
      const was = z.co2 !== soll ? `${z.co2 < soll ? 'Zu wenig' : 'Zu viel'} CO₂.` : z.h2o !== soll ? `${z.h2o < soll ? 'Zu wenig' : 'Zu viel'} Wasser.` : 'Ohne Licht läuft nichts.'; setTimeout(() => ende(gut, gut ? '' : was), gut ? 1500 : 200);
    }, false); los.textContent = 'Fotosynthese starten';
    w.style.cssText = 'display:flex;flex-direction:column'; w.append(bild, el('div', { class: 'lw-zutaten' }, lwBtn('', [el('span', {}, 'CO₂'), el('small', {}, 'aus der Luft')], () => rein('co2')), lwBtn('', [el('span', {}, 'H₂O'), el('small', {}, 'aus den Wurzeln')], () => rein('h2o')), lampe, lwBtn('', [el('span', {}, 'O₂'), el('small', {}, 'aus der Luft')], () => fremd('Sauerstoff braucht das Blatt hier nicht, er entsteht dabei.'))), meld, los); zeig(); return w;
  },

  bild(q, ende) {
    const k = lwMix(q.bilder).map(([id, svg, text]) => { const b = lwBtn('', [], () => { k.forEach((x) => { x.disabled = true; if (x.dataset.id === q.ans) x.classList.add('gut'); }); if (id !== q.ans) b.classList.add('schlecht'); ende(id === q.ans); }, { 'data-id': id }); const s = el('span', { class: 'lw-bild', style: 'display:block;width:100%;border-radius:10px' }); s.innerHTML = svg; b.append(s, text); return b; });
    return el('div', { class: 'lw-bilder' }, k);
  },
};
// Kürzeste Zahl an Schritten für ax + b = cx + d
function lwWaageSchritte({ a, b, c, d }) { let n = 0; if (c) n++; if (b) n++; if (Math.abs(a - c) !== 1 || a - c < 0) n++; return n; }

function lwFall(f) { return el('aside', { class: 'lw-fall' }, el('h2', {}, f.titel), el('p', {}, lwText(f.text)), f.daten && el('dl', {}, f.daten.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, lwText(b))]))); }

/* ---------- Bewegte Erklärung: Szenen mit Bild und einem Satz, laufen von selbst weiter ---------- */
function lwFilm(box, szenen, stand, fertig) {
  const l = lw.lauf, film = el('div', { class: 'lw-film' }), striche = el('div', { class: 'lw-striche', 'aria-hidden': 'true' }, szenen.map(() => el('i'))), bild = el('div', { class: 'lw-bild', 'aria-hidden': 'true' }), text = el('p', { class: 'lw-film-text', 'aria-live': 'polite' }), knoepfe = el('div', { class: 'lw-film-knoepfe' });
  let n = 0, rest = 0, seit = 0, t = 0, ton = false; const dauer = (s) => Math.max(6500, lwKlar(s[1]).length * 78);
  const halt = () => { if (film.classList.contains('pause')) return; clearTimeout(t); rest -= Date.now() - seit; film.classList.add('pause'); leiste(); };
  const lauf = () => { film.classList.remove('pause'); seit = Date.now(); clearTimeout(t); t = setTimeout(() => { if (n < szenen.length - 1) geh(n + 1); else leiste(); }, Math.max(300, rest)); leiste(); };
  const geh = (k) => { n = k; const s = szenen[n]; bild.innerHTML = `<svg viewBox="0 0 640 340">${s[0]}</svg>`; text.replaceChildren(...lwText(s[1])); [...striche.children].forEach((x, i) => { x.className = ''; void x.offsetWidth; x.className = i < n ? 'war' : i === n ? 'an' : ''; x.style.setProperty('--d', `${dauer(s)}ms`); }); stand(n / szenen.length); rest = dauer(s); lauf(); if (ton) sxSay(lwKlar(s[1]), 'de', 1); };
  const leiste = () => {
    const p = film.classList.contains('pause'), letzte = n === szenen.length - 1;
    knoepfe.replaceChildren(...[el('button', { type: 'button', class: 'nc-icon', disabled: !n, 'aria-label': 'Szene zurück', onclick: () => geh(Math.max(0, n - 1)) }, uiIcon('chevron-left')), el('button', { type: 'button', class: 'nc-icon', 'aria-label': p ? 'Weiterlaufen lassen' : 'Anhalten', onclick: () => (p ? lauf() : halt()) }, uiIcon(p ? 'play' : 'pause')),
      sxVoice('de') && el('button', { type: 'button', class: 'nc-icon', 'aria-pressed': String(ton), 'aria-label': 'Vorlesen', onclick: () => { ton = !ton; if (ton) sxSay(lwKlar(szenen[n][1]), 'de', 1); else speechSynthesis.cancel(); leiste(); } }, uiIcon('volume-2')),
      el('button', { type: 'button', class: 'btn primary', onclick: () => { if (!letzte) geh(n + 1); else { clearTimeout(t); fertig(); } } }, letzte ? 'Fertig' : 'Weiter')].filter(Boolean));
  };
  film.append(striche, bild, text, knoepfe); box.replaceChildren(film); l.aus = () => clearTimeout(t); geh(0);
}
