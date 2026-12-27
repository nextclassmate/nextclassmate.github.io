/* NextClassmate – Wissen: liest die Lernzettel aus wissen/*.md und macht daraus HTML.
   Läuft im Browser und in Node (werkzeuge/wissen-pruefen.mjs). Das Format steht in wissen/FORMAT.md. */
'use strict';
(function (root) {
  const FAECHER = {
    mathe: 'Mathe', deutsch: 'Deutsch', englisch: 'Englisch', franzoesisch: 'Französisch', spanisch: 'Spanisch', latein: 'Latein', italienisch: 'Italienisch', russisch: 'Russisch',
    bio: 'Biologie', chemie: 'Chemie', physik: 'Physik', informatik: 'Informatik', astronomie: 'Astronomie', technik: 'Technik & Werken',
    geschichte: 'Geschichte', geo: 'Geografie', politik: 'Politik', wirtschaft: 'Wirtschaft & Recht',
    philosophie: 'Philosophie', religion: 'Religion & Ethik', psychologie: 'Psychologie', paedagogik: 'Pädagogik', ernaehrung: 'Ernährung & Hauswirtschaft',
    kunst: 'Kunst', music: 'Musik', theater: 'Theater', sport: 'Sport', lernen: 'Lernen lernen',
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* SVG-Blöcke entschärfen, bevor sie als HTML eingefügt werden: kein Skript, keine
     Event-Handler (onload, onclick …), keine javascript:-Verweise und keine fremden
     Inhalte (foreignObject/iframe …). Normale Zeichnungen (Pfade, Formen, Text, Farben,
     Verläufe) bleiben unangetastet. Schutz für den Fall, dass hier je von Nutzern
     erstellte oder geteilte Lernzettel gerendert werden. */
  const cleanSvg = (s) => String(s)
    .replace(/<\s*(script|foreignObject|iframe|object|embed|handler|set)\b[\s\S]*?<\/\s*\1\s*>/gi, '')
    .replace(/<\s*\/?\s*(script|foreignObject|iframe|object|embed|handler|set)\b[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/((?:xlink:)?href|src)\s*=\s*(["'])\s*(?:javascript|vbscript)\s*:[^"']*\2/gi, '$1="#"')
    .replace(/((?:xlink:)?href|src)\s*=\s*(?:javascript|vbscript)\s*:[^\s>]*/gi, '$1="#"');

  /* ---------- Datei in einzelne Lernzettel zerlegen ---------- */
  function lesen(text, fach) {
    const out = [];
    let cur = null, mode = 'kopf', fence = false;
    for (const line of text.replace(/\r/g, '').split('\n')) {
      if (/^```/.test(line)) fence = !fence;
      if (!fence && /^# /.test(line)) {
        cur = { fach, titel: line.slice(2).trim(), id: '', bereich: '', stufe: '', kurz: '', suche: '', verwandt: [], body: [], aufgaben: [], karten: [] };
        out.push(cur); mode = 'kopf'; continue;
      }
      if (!cur) continue;
      if (mode === 'kopf') {
        const m = line.match(/^(id|bereich|stufe|kurz|suche|verwandt|quellen):\s*(.*)$/);
        if (m) { cur[m[1]] = m[1] === 'verwandt' ? m[2].split(',').map((x) => x.trim()).filter(Boolean) : m[2].trim(); continue; }
        if (!line.trim()) continue;
        mode = 'text';
      }
      if (!fence && /^## /.test(line)) {
        const t = line.slice(3).trim();
        mode = t === 'Aufgaben' ? 'aufgaben' : t === 'Karten' ? 'karten' : 'text';
        if (mode !== 'text') continue;
      }
      if (mode === 'text') cur.body.push(line);
      else if (mode === 'aufgaben') {
        if (/^\? /.test(line)) cur.aufgaben.push({ q: [line.slice(2)], a: [] });
        else { const x = cur.aufgaben[cur.aufgaben.length - 1]; if (!x) continue;
          if (/^! /.test(line)) x.a.push(line.slice(2)); else if (x.a.length) x.a.push(line); else x.q.push(line); }
      } else if (mode === 'karten') { const m = line.match(/^- (.+?) :: (.+)$/); if (m) cur.karten.push([m[1].trim(), m[2].trim()]); }
    }
    for (const a of out) {
      a.body = a.body.join('\n').trim();
      a.aufgaben = a.aufgaben.map((x) => ({ q: x.q.join('\n').trim(), a: x.a.join('\n').trim() }));
      const s = a.stufe.match(/^(\d+)(?:\s*-\s*(\d+))?$/); a.von = s ? +s[1] : 0; a.bis = s ? +(s[2] || s[1]) : 0;
    }
    return out;
  }

  /* ---------- Text in einer Zeile ---------- */
  const slug = (t) => t.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function inline(t, tex) {
    const keep = [];
    const put = (h) => `\u0001${keep.push(h) - 1}\u0001`;
    t = t.replace(/\\\$/g, () => put('$'))
      .replace(/`([^`]+)`/g, (_, c) => put(`<code>${esc(c)}</code>`))
      .replace(/\$([^$\n]+)\$/g, (_, m) => put(tex(m, false)))
      .replace(/\[\[([a-z]+)\/([a-z0-9-]+)\|([^\]]+)\]\]/g, (_, f, i, l) => put(`<a class="w-link" href="#wissen/${f}/${i}">${esc(l)}</a>`));
    t = esc(t).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    return t.replace(/\u0001(\d+)\u0001/g, (_, n) => keep[n]);
  }

  /* ---------- Funktionsgraph als SVG ---------- */
  let graphNr = 0;
  function graph(src, rechne) {
    let xr = [-5, 5], yr = [-5, 5]; const fs = [], ps = []; let xl = 'x', yl = 'y';
    for (const l of src.split('\n')) {
      const m = l.match(/^(x|y|f|p|xname|yname):\s*(.+)$/); if (!m) continue;
      const [v, lab] = m[2].split(/ \| (.*)/s);
      if (m[1] === 'x' || m[1] === 'y') { const r = v.split('..').map(Number); if (m[1] === 'x') xr = r; else yr = r; }
      else if (m[1] === 'f') fs.push([v.trim(), lab]); else if (m[1] === 'p') ps.push([...v.split(',').map(Number), lab]); else if (m[1] === 'xname') xl = m[2]; else yl = m[2];
    }
    const W = 560, H = 340, P = 26, X = (x) => P + (x - xr[0]) / (xr[1] - xr[0]) * (W - 2 * P), Y = (y) => H - P - (y - yr[0]) / (yr[1] - yr[0]) * (H - 2 * P);
    const step = (r) => { const raw = (r[1] - r[0]) / 10, p = 10 ** Math.floor(Math.log10(raw)), n = raw / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; };
    const num = (n) => String(+n.toFixed(6)).replace('.', ',').replace('-', '−');
    let g = ''; const clip = `gc${++graphNr}`;
    const sx = step(xr), sy = step(yr), ax = Math.min(Math.max(0, yr[0]), yr[1]), ay = Math.min(Math.max(0, xr[0]), xr[1]);
    for (let x = Math.ceil(xr[0] / sx) * sx; x <= xr[1] + 1e-9; x += sx) { g += `<path class="g-grid" d="M${X(x).toFixed(1)} ${P}V${H - P}"/>`; if (Math.abs(x) > 1e-9) g += `<text class="g-num" x="${X(x).toFixed(1)}" y="${Math.min(H - 6, Y(ax) + 15).toFixed(1)}" text-anchor="middle">${num(x)}</text>`; }
    for (let y = Math.ceil(yr[0] / sy) * sy; y <= yr[1] + 1e-9; y += sy) { g += `<path class="g-grid" d="M${P} ${Y(y).toFixed(1)}H${W - P}"/>`; if (Math.abs(y) > 1e-9) g += `<text class="g-num" x="${Math.max(P - 5, X(ay) - 6).toFixed(1)}" y="${(Y(y) + 4).toFixed(1)}" text-anchor="end">${num(y)}</text>`; }
    g += `<path class="g-axis" d="M${P} ${Y(ax).toFixed(1)}H${W - P + 10}m-7 -4l7 4l-7 4M${X(ay).toFixed(1)} ${H - P}V${P - 10}m-4 7l4 -7l4 7"/><text class="g-ax" x="${W - 4}" y="${(Y(ax) - 9).toFixed(1)}" text-anchor="end">${esc(xl)}</text><text class="g-ax" x="${(X(ay) + 10).toFixed(1)}" y="13">${esc(yl)}</text>`;
    const leg = [];
    fs.forEach(([ex, lab], i) => {
      let d = '', pen = false, last = null; const N = 480, span = yr[1] - yr[0];
      for (let k = 0; k <= N; k++) {
        const x = xr[0] + (xr[1] - xr[0]) * k / N; let y; try { y = rechne(ex, x); } catch (e) { y = NaN; }
        if (typeof y !== 'number' || !isFinite(y) || y > yr[1] + span * .5 || y < yr[0] - span * .5) { pen = false; last = null; continue; }
        if (last != null && Math.abs(y - last) > span * .8) pen = false;
        d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; pen = true; last = y;
      }
      g += `<path class="g-f g-f${i % 4}" clip-path="url(#${clip})" d="${d}"/>`; if (lab) leg.push(`<span class="g-l${i % 4}">${esc(lab)}</span>`);
    });
    ps.forEach(([x, y, lab]) => { const r = X(x) > W - 110; g += `<circle class="g-p" cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="4.5"/>${lab ? `<text class="g-pl" x="${(X(x) + (r ? -9 : 9)).toFixed(1)}" y="${(Y(y) - 9).toFixed(1)}"${r ? ' text-anchor="end"' : ''}>${esc(lab)}</text>` : ''}`; });
    return `<figure class="w-fig w-graph"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph${leg.length ? ': ' + esc(fs.map((f) => f[1]).filter(Boolean).join(', ')) : ''}"><defs><clipPath id="${clip}"><rect x="${P}" y="${P}" width="${W - 2 * P}" height="${H - 2 * P}"/></clipPath></defs>${g}</svg>${leg.length ? `<figcaption class="g-leg">${leg.join('')}</figcaption>` : ''}</figure>`;
  }

  /* ---------- Blöcke ---------- */
  const BOX = { Merke: 'merke', Beispiel: 'beispiel', Fehler: 'fehler', Tipp: 'tipp', Quelle: 'quelle' };
  const BOXNAME = { Fehler: 'Häufiger Fehler', Quelle: 'Originaltext' };
  // opt.tex(quelle, abgesetzt) → HTML, opt.rechne(ausdruck, x) → Zahl
  function html(md, opt) {
    const tex = opt.tex, L = md.split('\n'), out = []; let i = 0;
    const isStart = (l) => /^(#{2,3} |```|> |\$\$|\||- |\d+\. )/.test(l);
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }
      let m;
      if ((m = l.match(/^```(\w*)\s*(.*)$/))) {
        const buf = []; i++; while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]); i++;
        const cap = m[2] ? `<figcaption>${inline(m[2], tex)}</figcaption>` : '';
        if (m[1] === 'graph') out.push(graph(buf.join('\n'), opt.rechne));
        else if (m[1] === 'svg') out.push(`<figure class="w-fig">${cleanSvg(buf.join('\n'))}${cap}</figure>`);
        else out.push(`<pre class="w-code"><code>${esc(buf.join('\n'))}</code></pre>`);
      } else if ((m = l.match(/^(#{2,3}) (.+)$/))) { const n = m[1].length; out.push(`<h${n} id="${slug(m[2])}">${inline(m[2], tex)}</h${n}>`); i++; }
      else if (/^\$\$/.test(l)) {
        let s = l.slice(2); i++; if (/\$\$\s*$/.test(s)) s = s.replace(/\$\$\s*$/, ''); else { while (i < L.length && !/\$\$\s*$/.test(L[i])) s += '\n' + L[i++]; s += '\n' + (L[i++] || '').replace(/\$\$\s*$/, ''); }
        out.push(`<div class="w-math">${tex(s.trim(), true)}</div>`);
      } else if (/^> /.test(l)) {
        const buf = []; while (i < L.length && /^>/.test(L[i])) buf.push(L[i++].replace(/^> ?/, ''));
        const k = buf[0].match(/^(Merke|Beispiel|Fehler|Tipp|Quelle):\s*/);
        if (k) buf[0] = buf[0].slice(k[0].length);
        out.push(`<aside class="w-box ${k ? BOX[k[1]] : 'merke'}"><b class="w-box-t">${k ? BOXNAME[k[1]] || k[1] : 'Merke'}</b><div>${html(buf.join('\n'), opt)}</div></aside>`);
      } else if (/^\|/.test(l)) {
        const rows = []; while (i < L.length && /^\|/.test(L[i])) rows.push(L[i++]);
        // Betragsstriche in Formeln sind keine Spalten
        const cells = (r) => r.replace(/\$[^$]+\$/g, (x) => x.replace(/\|/g, '\u0002')).replace(/^\||\|\s*$/g, '').split('|').map((c) => c.replace(/\u0002/g, '|').trim());
        const head = /^\|[\s:|-]+\|?$/.test(rows[1] || '');
        out.push(`<div class="w-tab"><table>${head ? `<thead><tr>${cells(rows[0]).map((c) => `<th>${inline(c, tex)}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.slice(head ? 2 : 0).map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c, tex)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      } else if (/^(- |\d+\. )/.test(l)) {
        const ol = /^\d/.test(l), re = ol ? /^\d+\. / : /^- /, items = [];
        while (i < L.length && (re.test(L[i]) || /^ {2,}\S/.test(L[i]))) { if (re.test(L[i])) items.push([L[i].replace(re, ''), []]); else items[items.length - 1][1].push(L[i].replace(/^ {2,3}/, '')); i++; }
        out.push(`<${ol ? 'ol' : 'ul'}>${items.map(([t, sub]) => `<li>${inline(t, tex)}${sub.length ? html(sub.join('\n'), opt) : ''}</li>`).join('')}</${ol ? 'ol' : 'ul'}>`);
      } else { const buf = [l]; i++; while (i < L.length && L[i].trim() && !isStart(L[i])) buf.push(L[i++]); out.push(`<p>${inline(buf.join('\n'), tex)}</p>`); }
    }
    return out.join('\n');
  }
  // Nur der lesbare Text, für die Suche
  const klartext = (md) => md.replace(/```(svg|graph)[\s\S]*?```/g, ' ').replace(/[$\\{}*`#>|]/g, ' ').replace(/\s+/g, ' ');
  const api = { FAECHER, lesen, html, inline, klartext, slug, esc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WissenLesen = api;
})(typeof window !== 'undefined' ? window : globalThis);
