/* NextClassmate – Spickzettel (Premium): das Wichtigste eines Lernzettels auf einer A4-Seite, zum Üben und Ausdrucken.
   Nimmt nur, was im Lernzettel steht: Merksätze, Formeln, Tabellen, Listen und Sätze mit fett gedruckten Begriffen, dazu die Karteikarten.
   Die Schrift wird so groß, wie es auf eine Seite passt. Den ganzen Lernzettel zu drucken bleibt gratis. */
'use strict';

const SZ_KEY = 'schulplaner.spick'; // zuletzt geöffnetes Thema, damit Neuladen es wiederfindet
const sz = { id: null, a: null, aus: new Set(), luecken: false };
// Ein Satz, der so anfängt, bezieht sich auf den davor. Dann kommt der mit aufs Blatt
const SZ_BEZUG = /^(?:Sie|Er|Es|Das|Dies\w*|Dabei|Dadurch|Dafür|Damit|Dann|Danach|Daher|Darum|Davon|Deshalb|Deswegen|Dort|Hier|So|Beide|Ihre?|Sein\w*|Aber|Und|Denn|Also|Jede[rs]?|Diese\w*)\b/;
const SZ_GROSS = 15, SZ_KLEIN = 9.4; // Schrift in Pixeln auf dem A4-Blatt, das sind rund 11 bis 7 Punkt

function spickAuf(id) { sz.id = id; sz.a = null; sz.aus = new Set(); try { sessionStorage.setItem(SZ_KEY, id); } catch (e) { /* egal */ } showView('spick'); }
function spickZurueck() { const [f, i] = String(sz.id || '').split('/'); if (f && i) wissenOpen(f, i); else wissenOpen(); }

/* ---------- Das Wichtigste herausziehen ---------- */
// Ein Satz endet bei Punkt, Ausrufe- oder Fragezeichen vor einem Großbuchstaben. Formeln und Abkürzungen bleiben ganz
function szSaetze(t) {
  const merk = [], fest = t.replace(/\$[^$]+\$|\b(?:z\. ?B|d\. ?h|u\. ?a|bzw|ca|usw|Nr|Abb|vgl|sog|Chr|\d+)\./g, (x) => `\u0001${merk.push(x) - 1}\u0001`);
  return fest.split(/(?<=[.!?][“)*]*)\s+(?=[„(*\u0001A-ZÄÖÜ])/).map((s) => s.replace(/\u0001(\d+)\u0001/g, (_, n) => merk[n]));
}
function szTeile(a) {
  const teile = [{ t: '', md: [] }], z = a.body.split('\n');
  for (let i = 0; i < z.length; i++) {
    const l = z[i], jetzt = teile[teile.length - 1];
    if (/^```/.test(l)) { while (++i < z.length && !/^```/.test(z[i])); continue; } // Bilder und Graphen passen nicht auf den Zettel
    if (/^## /.test(l)) { teile.push({ t: l.slice(3).trim(), md: [] }); continue; }
    if (/^> /.test(l)) { const b = [l]; while (/^>/.test(z[i + 1] || '')) b.push(z[++i]); if (/^> (Merke|Fehler):/.test(l) || !/^> \w+:/.test(l)) jetzt.md.push(b.join('\n')); continue; }
    if (/^\$\$/.test(l)) { const b = [l]; if (!/\$\$\s*$/.test(l.slice(2))) while (i + 1 < z.length) { b.push(z[++i]); if (/\$\$\s*$/.test(z[i])) break; } jetzt.md.push(b.join('\n')); continue; }
    if (/^(\||- |\d+\. |### )/.test(l)) { const b = [l], art = l[0] === '|' ? /^\|/ : /^(- |\d+\. |\s+\S)/; if (!/^###/.test(l)) while (art.test(z[i + 1] || '')) b.push(z[++i]); jetzt.md.push(b.join('\n')); continue; }
    if (l.trim()) { const b = [l]; while ((z[i + 1] || '').trim() && !/^(#|>|\||- |\d+\. |\$\$|```)/.test(z[i + 1])) b.push(z[++i]); const s = szSaetze(b.join(' ').replace(/\s*\((?:im|in der|siehe|s\.) (?:Diagramm|Bild|Graph|Abbildung|Schema|Zeichnung)[^)]*\)/g, '')), da = s.map((x) => /\*\*|\$/.test(x));
      for (let k = s.length - 1; k > 0; k--) if (da[k] && SZ_BEZUG.test(s[k])) da[k - 1] = true;
      if (da.some(Boolean)) jetzt.md.push(s.filter((_, k) => da[k]).join(' ')); }
  }
  const out = teile.filter((x) => x.md.some((m) => !/^###/.test(m))).map((x, i) => ({ k: `t${i}`, t: x.t || 'Kurz gesagt', md: x.md.join('\n\n') }));
  if (a.karten.length) out.push({ k: 'karten', t: 'Fragen und Antworten', karten: a.karten });
  return out;
}

/* ---------- Das Blatt ---------- */
function szBlatt(a, teile) {
  const inhalt = el('div', { class: 'sz-inhalt' }, teile.map((x) => {
    const s = el('section', { 'data-k': x.k }, el('h2', {}, wInline(x.t)));
    if (x.karten) s.append(el('dl', {}, x.karten.flatMap(([q, w]) => el('div', {}, el('dt', {}, wInline(q)), el('dd', {}, wInline(w)))))); else s.append(...wHtml(x.md));
    return s;
  }));
  $$('a', inhalt).forEach((l) => l.replaceWith(...l.childNodes)); $$('[id]', inhalt).forEach((x) => x.removeAttribute('id'));
  return el('article', { class: `sz-blatt ${sz.luecken ? 'luecken' : ''}` }, el('header', {}, el('h1', {}, a.titel), el('span', {}, `${wName(a.fach)} · Zum Üben, nicht für die Arbeit`)), inhalt, el('footer', {}, 'nextclassmate.github.io'));
}
// Größte Schrift, bei der alles in die zwei Spalten passt. Passt es auch klein nicht, fallen Teile von hinten weg
function szPassen(blatt) {
  const box = $('.sz-inhalt', blatt), passt = (g) => { blatt.style.setProperty('--g', `${g}px`); return box.scrollWidth <= box.clientWidth + 1 && box.scrollHeight <= box.clientHeight + 1; }, weg = [];
  while (!passt(SZ_KLEIN)) {
    // Zuerst einzelne Karten, dann ganze Abschnitte
    const karte = $('dl > div:last-child', box), teil = karte && karte.parentElement.children.length > 1 ? karte : box.lastElementChild; if (!teil || (teil !== karte && box.children.length < 2)) break;
    weg.push(teil === karte ? 'karten' : teil.dataset.k); teil.remove();
  }
  let von = SZ_KLEIN, bis = SZ_GROSS; if (passt(bis)) von = bis; else for (let i = 0; i < 7; i++) { const m = (von + bis) / 2; if (passt(m)) von = m; else bis = m; }
  passt(von); return new Set(weg);
}
function szZeigen(box, a, frei) {
  const alle = szTeile(a), an = alle.filter((x) => !sz.aus.has(x.k)), blatt = szBlatt(a, an.length ? an : alle.slice(0, 1)), rahmen = el('div', { class: 'sz-rahmen' }, blatt), hinweis = el('p', { class: 'sz-hinweis', 'aria-live': 'polite' });
  const steuer = el('div', { class: 'sz-steuer' }, el('h2', {}, 'Was soll drauf?'),
    el('div', { class: 'nc-chips', role: 'group', 'aria-label': 'Abschnitte' }, alle.map((x) => { const da = !sz.aus.has(x.k); return el('button', { type: 'button', class: da ? 'active' : '', 'aria-pressed': String(da), onclick: () => { if (da) { if (an.length > 1) sz.aus.add(x.k); } else sz.aus.delete(x.k); szZeigen(box, a, frei); $$('.nc-chips button', box)[alle.indexOf(x)]?.focus({ preventScroll: true }); } }, wInline(x.t)); })),
    el('label', { class: 'check-label' }, el('input', { type: 'checkbox', checked: sz.luecken, onchange: (e) => { sz.luecken = e.target.checked; blatt.classList.toggle('luecken', sz.luecken); } }), 'Mit Lücken zum Ausfüllen'),
    hinweis, el('button', { type: 'button', class: 'btn primary', onclick: () => print() }, uiIcon('printer'), 'Drucken oder als PDF sichern'));
  const alles = el('div', { class: 'sz' }, steuer, rahmen); box.replaceChildren(frei ? alles : pmDavor('spick', alles));
  const messen = () => {
    const weg = szPassen(blatt), namen = alle.filter((x) => weg.has(x.k)).map((x) => (x.k === 'karten' ? 'einige Fragen' : `„${wPlain(x.t)}“`));
    hinweis.textContent = namen.length ? `Nicht mehr aufs Blatt passt: ${namen.join(', ')}. Schalte oben etwas aus, wenn dir das wichtiger ist.` : 'Passt auf eine Seite.';
  };
  messen(); szSkala(); document.fonts?.ready.then(() => { if (blatt.isConnected) { messen(); szSkala(); } });
}
// Das Blatt ist immer A4 groß und wird nur für den Bildschirm verkleinert
function szSkala() { const r = $('.sz-rahmen'); if (r) r.style.setProperty('--s', Math.min(1, r.clientWidth / 794)); }
addEventListener('resize', () => { if (currentView === 'spick') szSkala(); });

async function renderSpick() {
  const box = $('#spick-main'); if (!sz.id) try { sz.id = sessionStorage.getItem(SZ_KEY); } catch (e) { /* egal */ }
  const frei = hatPremium(), id = sz.id || (frei ? null : 'bio/zelle');
  if (!id) {
    if (!wk.index) { box.replaceChildren(wSkeleton()); try { await wIndex(); } catch (e) { box.replaceChildren(wFail()); return; } }
    const l = [...new Set([...lpTests().flatMap(drThemen), ...wData().zuletzt.map(wFind)])].filter(Boolean).slice(0, 8), zeile = (a) => lnZeile('scissors', a.t, wName(a.f), () => spickAuf(`${a.f}/${a.i}`));
    if (currentView === 'spick' && !sz.id) box.replaceChildren(...(l.length ? lnGruppe('Wofür brauchst du einen Spickzettel?', l.map(zeile)) : [leerStand('scissors', 'Such dir zuerst ein Thema aus', 'Auf jedem Lernzettel findest du oben die Schere. Damit wird daraus ein Spickzettel.', el('button', { type: 'button', class: 'btn primary', onclick: () => wissenOpen() }, 'Zu den Themen'))]));
    return;
  }
  if (sz.a && `${sz.a.fach}/${sz.a.id}` === id && $('.sz-blatt', box) && Boolean($('.pm-seite', box)) !== frei) return; // steht schon da
  box.replaceChildren(wSkeleton());
  const [f, i] = id.split('/'); let a;
  try { a = (await wFile(f)).find((x) => x.id === i); if (a) await wNeeds(a); } catch (e) { if (currentView === 'spick') box.replaceChildren(wFail()); return; }
  if (currentView !== 'spick' || (sz.id && sz.id !== id)) return;
  if (!a) { sz.id = null; try { sessionStorage.removeItem(SZ_KEY); } catch (e) { /* egal */ } if (frei) renderSpick(); return; }
  sz.a = a; szZeigen(box, a, frei);
}
S_ORTE.push(['Spickzettel', 'scissors', 'spick', 'spickzettel zusammenfassung kurz drucken merkzettel ubersicht']);
