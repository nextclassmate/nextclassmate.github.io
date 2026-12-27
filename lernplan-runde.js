/* NextClassmate – Lernplan: die geführte Runde. „Los geht’s“ führt durch alles, was heute dran ist: lesen, Fragen, Aufgaben, und am Ende sagt man, wie es lief.
   Daraus lernt der Plan: Was schwer war, kommt noch einmal dran, was sitzt, seltener. Eigene Themen ohne Lernzettel bekommen drei Schritte für Heft und Buch.
   Texte, Fragen und Aufgaben kommen aus den Lernzetteln (wissen.js, themen.js, schnell.js). Lädt nach lernplan-seite.js, Aussehen in lernplan.css.
   Am Test merkt sich die Runde fragen („fach/thema|Frage“ → 1 richtig, 0 falsch), mehr (Thema → zusätzliche Runden) und karten (eigenes Thema → selbst geschriebene Fragen mit Antwort). */
'use strict';

const LPR_EIGEN = [['book-open', 'Lies nach', 'Schlag dein Heft oder Buch auf und lies alles zu diesem Thema. Schreib dir drei Dinge auf, die du dir merken willst.'],
  ['pencil', 'Probier es selbst', 'Klapp das Heft zu. Lös zwei Aufgaben aus dem Unterricht noch einmal, ohne nachzusehen.'],
  ['message-circle', 'Erklär es laut', 'Erzähl das Thema jemandem oder dir selbst, als würdest du es zum ersten Mal erklären. Wo du stockst, schaust du noch einmal nach.']];
let lprPause = null; // angefangene Aufgabe von heute

const lprMix = (l, e) => { const rang = (x) => ({ 0: 0, 1: 2 }[e.fragen?.[x.id]] ?? 1); return shuffle(l).sort((x, y) => rang(x) - rang(y)); }; // zuerst, was falsch war, dann Neues
const lprPool = (a, z) => ({ quiz: thFragen(a).map((f) => ({ art: 'quiz', ...f, id: `${z.f}/${z.i}|${f.q}`, von: a.titel })), auf: a.aufgaben.map((x) => ({ art: 'aufgabe', q: x.q, a: x.a, id: `${z.f}/${z.i}|${x.q}`, von: a.titel })) });
// Eigene Fragen zu Themen, die es bei uns nicht gibt: Der Plan fragt sie später ab
const lprEigene = (e, t) => lpEigene(e, t).map(([q, a]) => ({ art: 'aufgabe', eigen: true, q, a, id: `${t}|${q}`, von: t }));
async function lprLaden(z) { const a = (await wFile(z.f)).find((x) => x.id === z.i); if (a) await wNeeds(a); return a; }
// Die Schritte einer Aufgabe, so viele Fragen und Aufgaben, wie in die geplante Zeit passen
async function lprSchritte(b) {
  const lesen = (a) => snAbschnitte(a).map((t, i, l) => ({ art: 'lesen', t, i, n: l.length, von: a.titel })), tipps = LPR_EIGEN.map(([icon, titel, text]) => ({ art: 'eigen', icon, titel, text }));
  const eigen = () => { const k = lprMix(lprEigene(b.e, b.t), b.e); return b.art === 'ueben' && k.length ? [...k, ...tipps.slice(1)] : b.art === 'wdh' ? tipps.slice(1) : [...(b.art === 'lernen' ? tipps.slice(0, 1) : []), { art: 'karten' }, tipps[1], ...(b.art === 'lernen' ? tipps.slice(2) : [])]; };
  if (b.art === 'wdh') {
    const l = (await Promise.all([...new Set(topicsOf(b.e))].map((t) => lpZettel(b.e, t)).filter(Boolean).map(async (z) => { const a = await lprLaden(z); return a && lprPool(a, z); }))).filter(Boolean);
    for (const t of new Set(topicsOf(b.e))) { const k = lprEigene(b.e, t); if (k.length) l.push({ quiz: [], auf: k, eigen: true }); } if (!l.length) return eigen();
    const je = Math.max(2, Math.floor(b.min / 0.9 / l.length)), out = l.flatMap((p) => [...lprMix(p.quiz, b.e).slice(0, Math.ceil(je * 0.75)), ...lprMix(p.auf, b.e).slice(0, p.eigen ? je : Math.max(1, Math.floor(je * 0.25)))]);
    return shuffle(out).slice(0, 24);
  }
  const a = b.z && await lprLaden(b.z); if (!a) return eigen();
  const p = lprPool(a, b.z), rest = b.min - (b.art === 'lernen' ? b.z.w : 0), teil = { Quiz: 0.8, Aufgaben: 0.25 }[lpModus(b)] || 0.5; // so viel der Zeit gehört den Fragen
  const auf = lprMix(p.auf, b.e).slice(0, Math.max(1, Math.min(8, Math.round(rest * (1 - teil) / 1.5)))), quiz = lprMix(p.quiz, b.e).slice(0, Math.max(3, Math.min(20, Math.round(rest * teil / 0.5))));
  return [...(b.art === 'lernen' ? lesen(a) : []), ...(teil < 0.5 ? [...auf, ...quiz] : [...quiz, ...auf])];
}

async function lprAuf(b) {
  if ($('.lpr') || !b) return;
  let l = [], n = 0, erg = [], sek = 0, tipp = Date.now(), laeuft = true; const davor = document.activeElement;
  const ball = el('i', { class: 'lpr-ball' }), bahn = el('div', { class: 'lpr-bahn', role: 'progressbar', 'aria-label': 'Fortschritt', 'aria-valuemin': 0 }, el('i'), ball, uiIcon('flag')), kopf = el('b'), art = el('span'), mitte = el('div', { class: 'lpr-mitte' }), fuss = el('footer', { class: 'lpr-fuss' });
  const box = el('div', { class: 'lpr', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Lernrunde' }, el('header', { class: 'lpr-oben' }, el('button', { type: 'button', class: 'nc-icon', 'aria-label': 'Runde unterbrechen', onclick: () => zu(true) }, uiIcon('x')), el('div', {}, el('p', {}, kopf, art), bahn)), mitte, fuss);
  const draussen = [...document.body.children].filter((x) => !x.inert && x.id !== 'toast' && !/^(SCRIPT|STYLE)$/.test(x.nodeName)), taste = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); zu(true); } };
  for (const k of ['pointerdown', 'keydown', 'wheel', 'touchmove']) box.addEventListener(k, () => { tipp = Date.now(); }, { passive: true });
  const uhr = setInterval(() => { if (!document.hidden && Date.now() - tipp < 90000) sek++; }, 1000);
  document.body.classList.add('lpn-offen'); draussen.forEach((x) => { x.inert = true; }); addEventListener('keydown', taste); document.body.append(box);
  const zeit = () => { const m = Math.floor(sek / 60); if (m) { track('focusMin', m); sek -= m * 60; save(); } return m; };
  function zu(merken) {
    if (!laeuft) return; laeuft = false; clearInterval(uhr); if (!zeit()) save(); if (merken && n > 0 && n < l.length) lprPause = { id: b.id, tag: todayIso(), l, n, erg };
    document.body.classList.remove('lpn-offen'); draussen.forEach((x) => { x.inert = false; }); removeEventListener('keydown', taste); box.classList.add('zu'); setTimeout(() => box.remove(), 260);
    render(); if (davor?.isConnected) davor.focus({ preventScroll: true });
  }
  const knopf = (t, tun, cls = 'primary') => el('button', { type: 'button', class: `btn ${cls}`, onclick: tun }, t);
  const zeig = (cls, inhalt, knoepfe) => { box.dataset.art = cls; mitte.replaceChildren(...inhalt.filter(Boolean)); fuss.replaceChildren(...knoepfe.filter(Boolean)); mitte.scrollTop = 0; const h = $('h1, h2', mitte); h?.setAttribute('tabindex', '-1'); h?.focus({ preventScroll: true }); };
  const stand = () => { const p = l.length ? n / l.length : 0; bahn.style.setProperty('--p', p); bahn.setAttribute('aria-valuemax', l.length); bahn.setAttribute('aria-valuenow', n); kopf.textContent = b.t; art.textContent = lpModus(b); };
  const weiter = () => { n++; stand(); if (n >= l.length) ende(); else schritt(); };
  const merk = (x, gut) => { if (x.nochmal) return; erg.push({ x, gut }); b.e.fragen = { ...b.e.fragen, [x.id]: gut ? 1 : 0 }; if (!gut) l.push({ ...x, w: x.w && shuffle(x.w.slice()), nochmal: true }); };

  function schritt() {
    const x = l[n]; stand();
    if (x.art === 'lesen') { const k = el('div', { class: 'w-body' }); k.append(...wHtml(x.t)); return zeig('lesen', [x.n > 1 && el('p', { class: 'lpr-was' }, `Abschnitt ${x.i + 1} von ${x.n}`), k], [n > 0 && knopf('Zurück', () => { n--; schritt(); }, ''), knopf(l[n + 1]?.art === 'lesen' ? 'Weiter' : 'Verstanden, jetzt üben', weiter)]); }
    if (x.art === 'eigen') return zeig('eigen', [el('div', { class: 'lpr-eigen' }, el('span', {}, uiIcon(x.icon)), el('h1', {}, x.titel), el('p', {}, x.text))], [knopf('Erledigt', weiter)]);
    if (x.art === 'karten') return kartenSeite();
    const was = el('p', { class: 'lpr-was' }, x.nochmal ? 'Noch einmal' : b.art === 'wdh' ? x.von : x.eigen ? 'Deine Frage' : x.art === 'quiz' ? 'Frage' : 'Aufgabe');
    if (x.art === 'quiz') {
      const tasten = x.w.map((t) => el('button', { type: 'button', class: 'th-antwort', onclick: (ev) => {
        const gut = t === x.x; merk(x, gut); buzz(gut ? 10 : [20, 40, 20]); tasten.forEach((k, i) => { k.disabled = true; if (x.w[i] === x.x) k.classList.add('richtig'); }); if (!gut) ev.currentTarget.classList.add('falsch');
        box.classList.toggle('hopp', gut); setTimeout(() => box.classList.remove('hopp'), 600); fuss.replaceChildren(el('b', { role: 'status' }, gut ? 'Richtig' : x.nochmal ? 'Die richtige Antwort ist grün.' : 'Noch nicht. Die Frage kommt gleich noch einmal.'), knopf('Weiter', weiter)); fuss.lastChild.focus({ preventScroll: true });
      } }, wInline(t)));
      return zeig('quiz', [was, el('h1', {}, wInline(x.q)), el('div', { class: 'lpr-antworten' }, tasten)], [el('p', {}, 'Tippe auf eine Antwort.')]);
    }
    const q = el('div', { class: 'w-q' }), s = el('div', { class: 'w-a', hidden: true }), sag = (gut) => { merk(x, gut); weiter(); }; if (x.eigen) { q.append(el('p', {}, x.q)); s.append(el('p', {}, x.a)); } else { q.append(...wHtml(x.q)); s.append(...wHtml(x.a)); }
    zeig('aufgabe', [was, q, s], [el('p', {}, 'Lös sie erst selbst, im Kopf oder auf Papier.'), knopf('Lösung zeigen', () => { s.hidden = false; fuss.replaceChildren(knopf('Noch nicht', () => sag(false), ''), knopf('Hatte ich richtig', () => sag(true))); s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); })]);
  }

  // Selbst Fragen aufschreiben. Gemerkt wird schon beim Tippen, gefragt gleich danach und an den nächsten Tagen
  function kartenSeite() {
    const t = b.t, liste = el('ol', { class: 'lpr-karten' }), alle = () => [...liste.children].map((li) => $$('input', li).map((i) => i.value.trim())).filter(([q, a]) => q && a), los = knopf('Weiter', () => { const k = lprMix(lprEigene(b.e, t), b.e); l.splice(n + 1, 0, ...k); save(); weiter(); });
    const merke = () => { const k = alle(); b.e.karten = { ...b.e.karten, [t]: k }; if (!k.length) delete b.e.karten[t]; los.textContent = k.length ? `Mit ${wPl(k.length, 'Frage', 'Fragen')} üben` : 'Ohne Fragen weiter'; };
    const feld = (name, wert) => el('input', { type: 'text', maxlength: 200, placeholder: name, 'aria-label': name, value: wert || '', autocomplete: 'off', oninput: merke, onchange: save });
    const zeile = ([q, a] = []) => liste.append(el('li', {}, feld('Frage', q), feld('Antwort', a)));
    lpEigene(b.e, t).forEach(zeile); while (liste.children.length < 3) zeile(); merke();
    zeig('karten', [el('h1', {}, 'Schreib dir Fragen auf'), el('p', { class: 'lpr-folge' }, 'Was könnte im Test drankommen? Der Plan fragt dich gleich danach und an den nächsten Tagen wieder.'), liste, el('button', { type: 'button', class: 'btn', onclick: () => { if (liste.children.length < 20) { zeile(); $('input', liste.lastChild).focus(); } } }, uiIcon('plus'), 'Noch eine Frage')], [los]);
  }

  /* Wie lief es? Der Plan passt sich gleich an */
  function ende() {
    lprPause = null; const gut = erg.filter((x) => x.gut).length, q = erg.length ? gut / erg.length : 0.6; if (erg.length) track('quiz', erg.length);
    if (!lpDaten().fertig[b.id]) lpHaken(b);
    if (b.art === 'wdh') return fertig(gut);
    const e = b.e, t = b.t, alt = { stand: { ...e.stand }, mehr: { ...e.mehr } }; let wahl = q >= 0.9 ? 2 : q >= 0.6 ? 1 : 0;
    const satz = el('p', { class: 'lpr-folge', role: 'status' }), reihe = el('div', { class: 'lpr-wie', role: 'group', 'aria-label': 'Wie gut kannst du das jetzt?' });
    const nimm = (k) => {
      wahl = k; e.stand = { ...alt.stand, [t]: k }; e.mehr = { ...alt.mehr }; const d = lpDaten();
      for (const id of Object.keys(d.tage)) if (id.startsWith(`${e.id}|${t}|u`) && !d.fertig[id] && !d.fest[id]) delete d.tage[id];
      let naechste = lpPlan().aufgaben.filter((x) => x.e === e && x.t === t && !x.fertig).sort((x, y) => x.tag.localeCompare(y.tag))[0];
      if (!k && !naechste) { e.mehr[t] = Math.min(3, (e.mehr[t] || 0) + 1); naechste = lpPlan().aufgaben.filter((x) => x.e === e && x.t === t && !x.fertig)[0]; }
      save(); [...reihe.children].forEach((x, i) => x.setAttribute('aria-pressed', String(i === k)));
      const wann = naechste && lpTagName(naechste.tag, todayIso()), tag = wann === 'Morgen' ? 'morgen' : `am ${wann}`;
      satz.textContent = !naechste ? 'Das Thema kommt am letzten Lerntag in der Wiederholung noch einmal dran.' : k === 2 ? `Stark. ${tag[0].toUpperCase()}${tag.slice(1)} frischst du es nur kurz auf.` : k ? `${tag[0].toUpperCase()}${tag.slice(1)} übst du es noch einmal.` : `Kein Problem. ${tag[0].toUpperCase()}${tag.slice(1)} üben wir es noch einmal, und danach öfter.`;
    };
    reihe.append(...LP_STAND.map((x, k) => el('button', { type: 'button', onclick: () => { buzz(6); nimm(k); } }, el('span', { 'aria-hidden': 'true' }, [0, 1, 2].map((i) => el('i', { class: i <= k ? 'da' : '' }))), x)));
    zeig('ende', [el('div', { class: 'lpr-erg' }, erg.length > 0 && el('b', {}, gut, el('small', {}, ` von ${erg.length}`)), el('h1', {}, erg.length ? q >= 0.9 ? 'Das sitzt.' : q >= 0.6 ? 'Schon viel richtig.' : 'Guter Anfang.' : 'Geschafft.')), el('h2', {}, 'Wie gut kannst du das jetzt?'), reihe, satz], [knopf('Weiter', () => fertig(gut))]);
    nimm(wahl);
  }
  function fertig(gut) {
    const p = lpPlan(), offen = (p.tage[p.heute] || []).filter((x) => !x.fertig), e = p.tests.find((x) => x.id === b.e.id) || b.e, danach = Object.keys(p.tage).filter((t) => t > p.heute && p.tage[t].some((x) => !x.fertig)).sort()[0], heute = (p.tage[p.heute] || []).filter((x) => x.fertig);
    kopf.textContent = lpName(e); art.textContent = '';
    if (offen.length) return zeig('weiter', [el('div', { class: 'lpr-naechste' }, el('p', { class: 'lpr-was' }, `Noch ${lpSumme(offen)} Minuten für heute`), el('h1', {}, lpTitel(offen[0])), el('p', {}, lpName(offen[0].e)))], [knopf('Später', () => zu(), ''), knopf('Gleich weiter', () => start(offen[0]))]);
    zeig('geschafft', [el('div', { class: 'lpr-jubel' }, el('div', {}, el('h1', {}, 'Für heute geschafft.'), el('p', {}, `${wPl(heute.length, 'Aufgabe', 'Aufgaben')} erledigt. ${b.art === 'wdh' && erg.length ? `${gut} von ${erg.length} Fragen richtig. ` : ''}${danach ? `Weiter geht es ${lpTagName(danach, p.heute) === 'Morgen' ? 'morgen' : `am ${lpTagName(danach, p.heute)}`}.` : 'Du bist mit deinem Plan durch. Viel Erfolg!'}`)), nicoBild('jubelt', { gross: true })), lpWeg(e, p)], [knopf('Fertig', () => zu())]);
    confetti(44); if (typeof sfx === 'function') sfx('win');
  }
  async function start(neu) {
    b = neu; const alt = lprPause?.id === b.id && lprPause.tag === todayIso() ? lprPause : null; lprPause = null; n = alt?.n || 0; erg = alt?.erg || []; l = alt?.l || [];
    stand(); if (!alt) { zeig('laden', [wSkeleton()], []); try { l = await lprSchritte(b); } catch (err) { if (laeuft) zeig('laden', [netzHinweis({ was: 'Das Thema', nochmal: () => start(b) })], []); return; } }
    if (laeuft) schritt();
  }
  start(b);
}
