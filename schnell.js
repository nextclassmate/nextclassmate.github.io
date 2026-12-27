/* NextClassmate – „Morgen Test?“: Themen wählen, kurz lesen, üben und am Ende wissen, was sitzt und was nicht.
   Hier stehen die Themenwahl und der Durchgang durch ein einzelnes Thema. Den Plan für den ganzen Abend macht abend.js daraus.
   Nimmt den Lernzettel, seine Karten und Aufgaben. Lädt nach wissen.js, themen.js und dran.js. */
'use strict';

const SN_KEY = 'schulplaner.schnell'; // angefangener Durchgang, damit man später weitermachen kann
const sn = { id: null, teil: 'wahl', n: 0, sek: 0, a: null, liste: null, erg: null, luecken: false, fach: null, alle: false, q: '', neu: false, wahl: [], ab: null };
let snTipp = 0; // letzte Berührung: Nur wer wirklich dabei ist, sammelt Lernzeit

/* ---------- Merken ---------- */
function snMerken() { if (sn.ab || AB_TEILE.includes(sn.teil)) return; try { if (sn.id && ['lesen', 'ueben'].includes(sn.teil)) localStorage.setItem(SN_KEY, JSON.stringify({ id: sn.id, teil: sn.teil, n: sn.teil === 'lesen' ? sn.n : 0, sek: sn.sek, tag: todayIso() })); else localStorage.removeItem(SN_KEY); } catch (e) { /* egal */ } }
// Offener Durchgang von heute oder gestern
function snOffen() {
  try { const o = JSON.parse(localStorage.getItem(SN_KEY)); return o?.id && daysBetween(o.tag, todayIso()) <= 1 ? o : null; } catch (e) { return null; }
}
setInterval(() => { if (!document.hidden && currentView === 'schnell' && (['lesen', 'ueben'].includes(sn.teil) || sn.teil === 'zettel') && Date.now() - snTipp < 120000) sn.sek++; }, 1000);
for (const art of ['pointerdown', 'keydown', 'scroll']) addEventListener(art, () => { snTipp = Date.now(); }, { passive: true });

/* ---------- Wege hinein ---------- */
const schnellHash = () => ['schnell', abHash() || sn.id].filter(Boolean).join('/');
function schnellWahl(fach = null, wahl = []) { snMerken(); Object.assign(sn, { id: null, teil: 'wahl', a: null, liste: null, ab: null, fach, alle: false, q: '', wahl, datum: null, neu: true }); showView('schnell'); }
function schnellAuf(id, { teil = 'lesen', n = 0, sek = 0 } = {}) {
  Object.assign(sn, { id, teil, n, sek, a: null, liste: null, erg: null, ab: null, luecken: false, neu: true });
  snTipp = Date.now(); showView('schnell');
}
function schnellWeiter() { const o = snOffen(); if (o) schnellAuf(o.id, o); else schnellWahl(); }
// Pfeil oben links: von der Themenwahl zurück zu „Heute“, sonst erst zur Auswahl
function schnellZurueck() { if (abZurueck()) return; if (sn.teil === 'wahl') showView('today'); else schnellWahl(); }

/* ---------- Einstieg auf „Heute“ ---------- */
function schnellKarte() {
  const o = snOffen(), thema = o && wFind(o.id), test = drTests().find((e) => daysBetween(todayIso(), e.date) <= 3), th = test && drThemen(test).filter(snPasst);
  const karte = (t, s, auf) => el('button', { type: 'button', class: 'sn-karte', onclick: auf }, el('span', {}, el('b', {}, t), el('small', {}, s)), uiIcon('arrow-right'));
  const plan = typeof abKarte === 'function' && abKarte(); if (plan) return karte(...plan);
  if (thema) return karte('Weiterlernen', thema.t, schnellWeiter);
  if (test) return karte(`${test.subject}: ${EVENT_TYPES[test.type] || 'Test'} ${drWann(test.date).replace(/ /g, '\u00a0')}?`, th.length ? 'Dein Lernplan für heute ist fertig.' : 'Sag, was drankommt, und du bekommst deinen Lernplan.', () => abAusTest(test));
  return karte('Morgen Test?', 'Sag, was drankommt, und du bekommst deinen Lernplan.', () => schnellWahl());
}

/* ---------- 1. Thema finden ---------- */
const SN_FAECHER = Object.keys(W_FAECHER).filter((f) => f !== 'lernen');
const snPasst = (a) => a.f !== 'lernen' && a.c > 3;
function snWahl() {
  const treffer = el('div', { class: 'sn-treffer', 'aria-live': 'polite' }), leiste = el('div', { class: 'ab-leiste' }), key = (a) => `${a.f}/${a.i}`, drin = (a) => sn.wahl.includes(key(a));
  const neu = (id) => { zeichnen(); if (id) $(`[data-id="${id}"]`, treffer)?.focus({ preventScroll: true }); };
  const um = (a) => { if (!drin(a) && sn.wahl.length >= AB_MAX) { toast(`Mehr als ${AB_MAX} Themen schafft man an einem Abend nicht.`); return; } sn.wahl = drin(a) ? sn.wahl.filter((x) => x !== key(a)) : [...sn.wahl, key(a)]; neu(key(a)); };
  const zeile = (a, fach = true) => el('button', { type: 'button', class: `sn-zeile ${drin(a) ? 'an' : ''}`, 'data-id': key(a), 'aria-pressed': String(drin(a)), onclick: () => um(a) }, fach && wBild(a.f), el('span', { class: 'sn-t' }, el('b', {}, a.t), el('small', {}, `${fach ? `${wName(a.f)}, ` : ''}${wLevel(a)}`)), el('i', { class: 'ab-haken', 'aria-hidden': 'true' }, uiIcon('check')));
  const leisteZeichnen = () => {
    const l = sn.wahl.map(wFind).filter(Boolean); leiste.hidden = !l.length;
    leiste.replaceChildren(el('span', {}, el('b', {}, wPl(l.length, 'Thema', 'Themen')), el('small', {}, l.map((a) => a.t).join(', '))), el('button', { type: 'button', class: 'btn primary', onclick: () => abVorbereiten(sn.wahl, { date: sn.datum }) }, 'Zum Plan'));
  };
  const klasse = parseInt(state.profile?.grade, 10) || 0;
  const setKlasse = (g) => { state.profile = { ...state.profile, grade: g === klasse ? null : g }; save(); renderSchnell(); };
  const meine = [...new Set(Object.keys(state.subjects).map(fachOf).filter(Boolean))], faecher = [...meine, ...SN_FAECHER.filter((f) => !meine.includes(f))].filter((f) => f !== 'lernen');
  const zeichnen = () => {
    leisteZeichnen();
    const liste_ = abListeLesen(sn.q, sn.fach);
    if (liste_) {
      const { da, fehlt } = liste_, neuDa = da.filter((a) => !drin(a));
      treffer.replaceChildren(...[da.length > 0 && el('h2', {}, da.length === 1 ? 'Ein Thema erkannt' : `${da.length} Themen erkannt`),
        neuDa.length > 1 && el('button', { type: 'button', class: 'btn primary ab-alle', onclick: () => { sn.wahl = [...sn.wahl, ...neuDa.map(key)].slice(0, AB_MAX); neu(); } }, 'Alle auswählen'),
        da.length > 0 && el('div', { class: 'sn-liste' }, da.map((a) => zeile(a))),
        fehlt.length > 0 && el('p', { class: 'muted ab-fehlt' }, `Nicht gefunden: ${fehlt.join(', ')}. Versuch ein anderes Wort dafür.`)].filter(Boolean));
      return;
    }
    if (sn.q.trim()) {
      // Zuerst Themen, bei denen ein Wort so anfängt wie eingetippt; nur sonst die ungefähren Treffer
      const worte = sNorm(sn.q).split(/[^a-z0-9]+/).filter(Boolean), alleT = sucheIn(sn.q).filter(snPasst), genau = alleT.filter((a) => worte.every((w) => ` ${sNorm(`${a.t} ${a.s}`).replace(/[^a-z0-9]+/g, ' ')}`.includes(` ${w}`)));
      const l = (genau.length ? genau : alleT).slice(0, 8), nah = l.length ? l : sucheIn(sn.q, { oder: true }).filter(snPasst).slice(0, 5);
      treffer.replaceChildren(...(nah.length ? [el('div', { class: 'sn-liste' }, nah.map((a) => zeile(a)))] : [el('p', { class: 'muted' }, 'Dazu gibt es noch kein Thema. Versuch ein anderes Wort oder wähle unten dein Fach.')]));
      return;
    }
    const tests = sn.fach ? [] : drTests().map((e) => [e, drThemen(e).filter(snPasst).length]).filter(([, n]) => n).slice(0, 3);
    const im = wk.index.filter((a) => a.f === sn.fach && snPasst(a)), passend = im.filter(wPasst).sort((a, b) => klasse && Number(b.v <= klasse && b.z >= klasse) - Number(a.v <= klasse && a.z >= klasse)), liste = sn.alle || !passend.length ? im : passend;
    const ausTest = sn.fach ? drTests().filter((e) => fachOf(e.subject) === sn.fach).flatMap(drThemen).filter((a, i, l) => snPasst(a) && l.indexOf(a) === i) : [];
    treffer.replaceChildren(...[
      tests.length > 0 && el('h2', {}, 'Aus deinen Tests'), tests.length > 0 && el('div', { class: 'sn-liste' }, tests.map(([e, n]) => el('button', { type: 'button', class: 'sn-zeile', onclick: () => abAusTest(e) }, wBild(fachOf(e.subject)), el('span', { class: 'sn-t' }, el('b', {}, `${drName(e)} ${drWann(e.date)}`), el('small', {}, `${wPl(n, 'Thema', 'Themen')}, direkt zum Plan`)), uiIcon('chevron-right', 'ui-chev')))),
      el('h2', {}, sn.fach ? wName(sn.fach) : 'Oder wähle dein Fach'),
      sn.fach ? el('div', { class: 'nc-chips sn-chips' }, el('button', { type: 'button', onclick: () => { sn.fach = null; sn.alle = false; zeichnen(); } }, uiIcon('chevron-left'), 'Alle Fächer'))
        : el('div', { class: 'bi-drei' }, faecher.map((f) => biKachel(biFach(f), wName(f), '', () => { sn.fach = f; sn.alle = false; zeichnen(); treffer.scrollIntoView({ block: 'nearest' }); }))),
      sn.fach && ausTest.length > 0 && el('p', { class: 'sn-sub' }, 'Für deinen Test'), sn.fach && ausTest.length > 0 && el('div', { class: 'sn-liste' }, ausTest.map((a) => zeile(a, false))),
      sn.fach && el('p', { class: 'sn-sub', id: 'sn-klasse' }, 'Deine Klasse'),
      sn.fach && el('div', { class: 'sn-klassen', role: 'group', 'aria-labelledby': 'sn-klasse' }, [5, 6, 7, 8, 9, 10, 11, 12, 13].map((g) => el('button', { type: 'button', class: g === klasse ? 'active' : '', 'aria-pressed': String(g === klasse), 'aria-label': `Klasse ${g}`, onclick: () => setKlasse(g) }, g))),
      sn.fach && el('div', { class: 'sn-liste' }, liste.filter((a) => !ausTest.includes(a)).map((a) => zeile(a, false))),
      sn.fach && liste.length < im.length && el('button', { type: 'button', class: 'nc-link', onclick: () => { sn.alle = true; zeichnen(); } }, `Alle ${im.length} Themen zeigen`),
    ].filter(Boolean));
  };
  const feld = el('input', { type: 'search', class: 'sn-suche', placeholder: 'Zum Beispiel Brüche, Dreisatz', 'aria-label': 'Themen suchen, mehrere mit Komma', autocomplete: 'off', enterkeyhint: 'search', value: sn.q, oninput: (e) => { sn.q = e.target.value; zeichnen(); },
    // Eine Liste aus dem Klassenchat hat Zeilen, ein einzeiliges Feld würde sie zusammenkleben
    onpaste: (e) => { const t = e.clipboardData?.getData('text') || ''; if (!/\n/.test(t.trim())) return; e.preventDefault(); sn.q = feld.value = t.split('\n').map((z) => z.replace(/^\s*(?:[-•*–]|\d+[.)])\s*/, '').trim()).filter(Boolean).join(', ').replace(/:,/g, ':').slice(0, 400); zeichnen(); } });
  zeichnen();
  return [el('header', { class: 'sn-kopf' }, el('h1', {}, 'Was kommt im Test dran?'), el('p', {}, 'Wähle alle Themen aus oder füg die Liste aus dem Klassenchat ein.')),
    el('label', { class: 'sn-feld' }, uiIcon('search'), feld), treffer, leiste];
}

/* ---------- Kopf der drei Schritte ---------- */
const SN_TEILE = [['lesen', 'Lesen'], ['ueben', 'Üben'], ['fertig', 'Ergebnis']];
function snSchritte(anteil) {
  const i = SN_TEILE.findIndex(([k]) => k === sn.teil);
  return el('ol', { class: 'sn-schritte', 'aria-label': `Schritt ${i + 1} von 3: ${SN_TEILE[i][1]}` }, SN_TEILE.map(([, n], k) => el('li', { class: k === i ? 'an' : k < i ? 'war' : '' }, el('i', {}, el('u', { style: `width:${k < i ? 100 : k > i ? 0 : Math.round(anteil * 100)}%` })), el('span', {}, n))));
}
const SN_QUIZ = 6, SN_AUFGABEN = 3;
// Geschätzte Restzeit in Minuten: Lesezeit des Themas, eine halbe Minute je Frage, anderthalb je Aufgabe
function snRest() {
  const a = sn.a, uebung = a ? Math.min(SN_QUIZ, a.karten.length) * 0.5 + Math.min(SN_AUFGABEN, a.aufgaben.length) * 1.5 : 0;
  if (sn.teil === 'lesen' && sn.ab) return Math.max(1, Math.round(sn.ab.lese * (1 - sn.n / snAbschnitte(a).length) + abUebung(sn.ab)));
  if (sn.teil === 'lesen') return Math.max(1, Math.round((wFind(sn.id)?.w || 3) * (1 - sn.n / snAbschnitte(a).length) + uebung));
  return Math.max(1, Math.round(sn.liste.slice(sn.n).reduce((m, x) => m + (x.art === 'quiz' ? 0.5 : 1.5), 0)));
}

/* ---------- 2. Kurz lesen: ein Abschnitt nach dem anderen ---------- */
function snAbschnitte(a) {
  if (sn.ab?.kurz) return [abKurzfassung(a)];
  if (a.teile_) return a.teile_;
  const teile = ['']; let zaun = false;
  a.body.split('\n').forEach((z) => { if (/^```/.test(z)) zaun = !zaun; if (!zaun && /^## /.test(z) && teile[teile.length - 1].trim()) teile.push(''); teile[teile.length - 1] += `${z}\n`; });
  // Die Einleitung vor der ersten Überschrift gehört zum ersten Abschnitt
  if (teile.length > 1 && !/^## /.test(teile[0].trim())) teile.splice(0, 2, teile[0] + teile[1]);
  return (a.teile_ = teile);
}
function snLesen() {
  const t = snAbschnitte(sn.a), geh = (d) => { sn.n += d; if (sn.n >= t.length) { sn.teil = 'ueben'; sn.n = 0; sn.liste = null; } snMerken(); renderSchnell(true); };
  const body = el('div', { class: 'w-body' }); body.append(...wHtml(t[sn.n]));
  return [sn.ab ? abKopf((sn.n + 1) / t.length * 0.5) : snSchritte((sn.n + 1) / t.length), el('p', { class: 'sn-meta' }, el('span', {}, !sn.ab ? sn.a.titel : t.length > 1 ? `Abschnitt ${sn.n + 1} von ${t.length}` : 'Kurzfassung'), el('span', {}, `Noch etwa ${snRest()} Min.`)), body,
    el('div', { class: 'sn-fuss' }, sn.n > 0 && el('button', { type: 'button', class: 'btn', 'aria-label': 'Voriger Abschnitt', onclick: () => geh(-1) }, uiIcon('chevron-left')),
      el('button', { type: 'button', class: 'btn primary', onclick: () => geh(1) }, sn.n + 1 < t.length ? 'Weiter' : 'Jetzt üben')),
    sn.n + 1 < t.length && el('button', { type: 'button', class: 'nc-link sn-skip', onclick: () => geh(t.length - sn.n) }, 'Kenne ich schon, direkt üben'), nicoKommentar('liest', sn.n ? '' : 'Ich lese mit.', { weg: !sn.n })];
}

/* ---------- 3. Üben: Fragen und Aufgaben, Falsches kommt am Ende noch einmal ---------- */
function snListe(nur) {
  const a = sn.a, quiz = thFragen(a).map((f) => ({ art: 'quiz', id: f.q, ...f })), auf = a.aufgaben.map((x) => ({ art: 'aufgabe', id: x.q, ...x }));
  if (nur) return [...quiz, ...auf].filter((x) => nur.has(x.id));
  return [...quiz.slice(0, SN_QUIZ), ...auf.slice(0, SN_AUFGABEN)];
}
function snAntwort(x, gut) {
  sn.fertigBis = sn.n;
  if (!x.nochmal) { sn.erg.push({ x, gut }); if (!gut && sn.ab?.art !== 'check') sn.liste.push({ ...x, w: x.w && shuffle(x.w.slice()), nochmal: true }); }
  else if (gut) sn.erg.find((e) => e.x.id === x.id).spaeter = true;
}
function snUeben() {
  if (!sn.liste) { sn.liste = sn.ab ? abListe(sn.ab) : snListe(); sn.erg = []; sn.n = 0; }
  const x = sn.liste[sn.n], nico = nicoDabei(!sn.n, sn.zuletzt), weiter = el('div', { class: 'th-weiter', 'aria-live': 'polite' });
  const naechste = (gut = null) => { sn.n++; sn.zuletzt = gut; if (sn.n >= sn.liste.length) snFertig(); renderSchnell(true); };
  const check = sn.ab?.art === 'check', kopf = [sn.ab ? abKopf(sn.ab.art === 'lernen' ? 0.5 + sn.n / sn.liste.length / 2 : sn.n / sn.liste.length) : snSchritte(sn.n / sn.liste.length), el('p', { class: 'sn-meta' }, el('span', {}, x.nochmal ? 'Noch einmal' : `${x.art === 'quiz' ? 'Frage' : 'Aufgabe'} ${sn.n + 1} von ${sn.liste.length}`), el('span', {}, `Noch etwa ${snRest()} Min.`))];
  if (x.art === 'quiz') {
    const antwort = (t, knopf) => {
      const gut = t === x.x; snAntwort(x, gut); $('.ab-weissnicht', box)?.remove();
      antworten.forEach((b, i) => { b.disabled = true; if (x.w[i] === x.x) b.classList.add('richtig'); }); if (!gut) knopf?.classList.add('falsch');
      weiter.replaceChildren(el('b', {}, gut ? 'Richtig' : x.nochmal ? 'Die richtige Antwort ist grün.' : check ? 'Gut zu wissen. Das üben wir gleich.' : 'Leider falsch. Die Frage kommt gleich noch einmal.'), el('button', { type: 'button', class: 'btn primary', onclick: () => naechste() }, sn.n + 1 < sn.liste.length ? 'Weiter' : 'Ergebnis'));
      nicoAntwort(box, gut);
      weiter.lastChild.focus({ preventScroll: true }); weiter.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    const antworten = x.w.map((t) => el('button', { type: 'button', class: 'th-antwort', onclick: (e) => antwort(t, e.currentTarget) }, wInline(t)));
    const box = el('div', { class: 'th-quiz' }, !/\?\s*$/.test(x.q) && el('p', { class: 'sn-was' }, 'Was gehört dazu?'), el('h2', {}, wInline(x.q)), el('div', { class: 'th-antworten' }, antworten), check && el('button', { type: 'button', class: 'nc-link ab-weissnicht', onclick: () => antwort(null) }, 'Weiß ich nicht'), weiter, nico);
    return [...kopf, box];
  }
  const q = el('div', { class: 'w-q' }), s = el('div', { class: 'w-a', hidden: true }), act = el('div', { class: 'sn-fuss' });
  q.append(...wHtml(x.q)); s.append(...wHtml(x.a));
  const sag = (gut) => { snAntwort(x, gut); naechste(gut); };
  act.append(el('button', { type: 'button', class: 'btn primary', onclick: () => { s.hidden = false; act.replaceChildren(el('button', { type: 'button', class: 'btn', onclick: () => sag(false) }, 'Noch nicht'), el('button', { type: 'button', class: 'btn primary', onclick: () => sag(true) }, 'Hatte ich richtig')); act.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, 'Lösung zeigen'));
  return [...kopf, el('div', { class: 'sn-aufgabe' }, el('p', { class: 'muted' }, 'Löse sie erst selbst, im Kopf oder auf Papier.'), q, s, act, nico)];
}

/* ---------- 4. Ergebnis: Was sitzt, was noch nicht? ---------- */
function snFertig() {
  if (sn.ab) { abTeilFertig(); return; }
  const gut = sn.erg.filter((e) => e.gut).length, von = sn.erg.length, min = Math.round(sn.sek / 60);
  sn.teil = 'fertig'; sn.min = min;
  track('quiz', von); if (min) track('focusMin', min);
  wRate(sn.id, gut === von ? (sn.luecken ? 1 : 2) : gut >= von * 0.6 ? 1 : 0); // speichert auch
  snMerken(); if (typeof sfx === 'function') sfx('win');
}
function snErgebnis() {
  const sitzt = sn.erg.filter((e) => e.gut), offen = sn.erg.filter((e) => !e.gut), von = sn.erg.length, a = sn.a, fach = Object.keys(state.subjects).find((s) => fachOf(s) === a.fach) || wName(a.fach);
  const zeile = (e) => el('li', {}, el('details', {}, el('summary', {}, el('span', { class: 'sn-frage' }, ...(e.x.art === 'quiz' ? [wInline(e.x.q)] : [wInline(e.x.q.split('\n')[0])])), !e.gut && e.spaeter && el('small', {}, 'Beim zweiten Mal richtig')),
    el('div', { class: 'w-a' }, ...(e.x.art === 'quiz' ? [wInline(e.x.x)] : wHtml(e.x.a)))));
  const naechste = (wk.index || []).filter((x) => x.f === a.fach && x.b === a.bereich && snPasst(x)), n = naechste[naechste.findIndex((x) => x.i === a.id) + 1];
  const test = drTests().find((e) => fachOf(e.subject) === a.fach), eintragen = el('section', { class: 'sn-test' });
  const eintrag = (tage) => {
    ensureSubject(fach); const e = { id: uid(), type: 'test', title: '', subject: fach, date: iso(addDays(new Date(), tage)), note: a.titel }; state.events.push(e); save();
    eintragen.replaceChildren(el('p', {}, el('b', {}, 'Eingetragen.'), ` Auf „Heute“ siehst du jetzt, dass der Test ${drWann(e.date)} ist.`));
  };
  if (!test) eintragen.append(el('h2', {}, 'Wann ist der Test?'), el('div', { class: 'nc-chips sn-chips' }, [['Morgen', 1], ['Übermorgen', 2]].map(([t, d]) => el('button', { type: 'button', onclick: () => eintrag(d) }, t)),
    el('button', { type: 'button', onclick: () => { ensureSubject(fach); openEvent(null, { subject: fach, note: a.titel }); } }, 'Anderer Tag')));
  const d = wData().gelesen[sn.id]?.d;
  return [snSchritte(1), el('div', { class: 'sn-erg' }, ergebnisRing(sitzt.length, von), el('div', {}, el('h1', {}, !offen.length ? 'Das sitzt.' : sitzt.length >= von * 0.7 ? 'Fast alles sitzt.' : sitzt.length ? 'Ein Teil sitzt schon.' : 'Das braucht noch eine Runde.'),
    el('p', {}, `${a.titel}: ${sitzt.length} von ${von} auf Anhieb richtig${sn.min > 0 ? `, in ${sn.min} ${sn.min === 1 ? 'Minute' : 'Minuten'}` : ''}.`))), nicoFazit(sitzt.length, von),
  el('div', { class: 'sn-fuss' }, offen.length > 0 ? el('button', { type: 'button', class: 'btn primary', onclick: () => { const nur = new Set(offen.map((e) => e.x.id)); Object.assign(sn, { teil: 'ueben', liste: snListe(nur), erg: [], n: 0, sek: 0, luecken: true }); snMerken(); renderSchnell(true); } }, 'Lücken üben') : el('button', { type: 'button', class: 'btn primary', onclick: () => showView('today') }, 'Fertig'),
    n ? el('button', { type: 'button', class: 'btn', onclick: () => schnellAuf(`${n.f}/${n.i}`) }, 'Nächstes Thema') : el('button', { type: 'button', class: 'btn', onclick: () => schnellWahl(a.fach) }, 'Anderes Thema')),
  offen.length > 0 && el('section', { class: 'sn-stand offen' }, el('h2', {}, `Noch nicht sicher: ${offen.length}`), el('ul', {}, offen.map(zeile))),
  sitzt.length > 0 && el('section', { class: 'sn-stand' }, el('h2', {}, `Sitzt: ${sitzt.length}`), el('ul', {}, sitzt.map(zeile))),
  !test && eintragen,
  el('p', { class: 'sn-dann' }, d ? `Am ${formatDate(d)} steht das Thema zum Wiederholen auf „Heute“. ` : '', el('button', { type: 'button', class: 'nc-link', onclick: () => themaAuf(wFind(sn.id)) }, 'Ganzes Thema öffnen'))];
}

/* ---------- Zeichnen ---------- */
// Von außen neu gezeichnet (etwa nach dem Abgleich): Eine offene Frage oder Suche bleibt stehen
function schnellZeigen() { if (sn.neu || sn.teil === 'fertig' || $('#schnell-main').dataset.teil !== sn.teil) renderSchnell(); }
async function renderSchnell(hoch = false) {
  const box = $('#schnell-main');
  $('#top-back').hidden = false; $('#view-title').textContent = 'Morgen Test?';
  if (!wk.index || (sn.id && !sn.a) || abFehlt()) {
    const id = sn.id; box.replaceChildren(wSkeleton());
    try {
      await wIndex(); await abLaden();
      if (id) { const [f, i] = id.split('/'), a = (await wFile(f)).find((x) => x.id === i); if (a) await wNeeds(a); if (sn.id !== id) return; if (a) sn.a = a; else Object.assign(sn, { id: null, teil: 'wahl' }); }
    } catch (e) { box.replaceChildren(netzHinweis({ was: 'Die Themen', mehrere: true, nochmal: () => renderSchnell() })); return; }
    if (currentView !== 'schnell') return;
  }
  if (sn.teil === 'lesen') sn.n = Math.min(sn.n, snAbschnitte(sn.a).length - 1);
  if (sn.neu) { sn.neu = false; snMerken(); }
  box.dataset.teil = sn.teil;
  box.replaceChildren(...(sn.teil === 'wahl' ? snWahl() : sn.teil === 'lesen' ? snLesen() : sn.teil === 'ueben' ? snUeben() : AB_TEILE.includes(sn.teil) ? abZeigen() : snErgebnis()).filter(Boolean));
  if (hoch) { window.scrollTo(0, 0); $('h1, h2', box)?.setAttribute('tabindex', '-1'); $('h1, h2', box)?.focus({ preventScroll: true }); }
}
