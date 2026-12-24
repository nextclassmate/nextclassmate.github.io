#!/usr/bin/env node
/* Prüft alle Lernzettel in wissen/*.md und schreibt wissen/index.json für die Suche.
   Aufruf: node werkzeuge/wissen-pruefen.cjs            alles prüfen und Index schreiben
           node werkzeuge/wissen-pruefen.cjs mathe bio  nur diese Fächer prüfen, Index bleibt unverändert */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), W = require('../wissen-lesen.js');
const katex = require('../vendor/katex/katex.min.js'); global.katex = katex; global.window = global; global.self = global;
try { new Function('require', 'module', 'exports', fs.readFileSync(path.join(root, 'vendor/katex/mhchem.min.js'), 'utf8'))(() => katex, { exports: {} }, {}); } catch (e) { console.log('mhchem:', e.message); }
const math = require('../vendor/mathjs/math.min.js');
const only = process.argv.slice(2), files = fs.readdirSync(path.join(root, 'wissen')).filter((f) => f.endsWith('.md') && f !== 'FORMAT.md');
const errs = [], warns = [], all = [];
for (const f of files) {
  const fach = f.replace('.md', '');
  if (!W.FAECHER[fach]) { errs.push(`${f}: unbekanntes Fach`); continue; }
  all.push(...W.lesen(fs.readFileSync(path.join(root, 'wissen', f), 'utf8'), fach));
}
const ids = new Set();
for (const a of all) { const k = `${a.fach}/${a.id}`; if (ids.has(k)) errs.push(`${k}: id doppelt`); ids.add(k); }
for (const a of all) {
  if (only.length && !only.includes(a.fach)) continue;
  const k = `${a.fach}/${a.id || a.titel}`, E = (m) => errs.push(`${k}: ${m}`), Q = (m) => warns.push(`${k}: ${m}`);
  if (!/^[a-z0-9-]+$/.test(a.id)) E('id fehlt oder enthält falsche Zeichen');
  if (!a.bereich) E('bereich fehlt');
  if (!a.von || a.von < 5 || a.bis > 13 || a.bis < a.von) E(`stufe "${a.stufe}" (erlaubt 5 bis 13, z. B. 9-10)`);
  if (a.kurz.length < 20 || a.kurz.length > 170) E(`kurz braucht 20 bis 170 Zeichen, hat ${a.kurz.length}`);
  if (a.aufgaben.length < 3) E(`nur ${a.aufgaben.length} Aufgaben, mindestens 3`);
  if (a.karten.length < 4) E(`nur ${a.karten.length} Karten, mindestens 4`);
  a.aufgaben.forEach((x, i) => { if (!x.a) E(`Aufgabe ${i + 1} ohne Lösung (Zeile mit "! ")`); });
  const words = W.klartext(a.body).split(' ').length; if (words < 180) Q(`kurzer Text, ${words} Wörter`);
  const opt = {
    tex: (s, d) => { try { return katex.renderToString(s, { displayMode: d, throwOnError: true, strict: 'ignore' }); } catch (e) { E(`Formel ${s}: ${e.message.split('\n')[0]}`); return ''; } },
    rechne: (ex, x) => math.evaluate(ex, { x }),
  };
  const parts = [a.body, ...a.aufgaben.flatMap((x) => [x.q, x.a])];
  const h = parts.map((p) => W.html(p, opt)).join('\n'); a.karten.flat().forEach((t) => W.inline(t, opt.tex));
  for (const p of parts) for (const m of p.matchAll(/^f:\s*(.+?)( \|.*)?$/gm)) { try { math.parse(m[1]); let ok = 0; for (let x = -9.9; x < 10; x += .7) if (isFinite(math.evaluate(m[1], { x }))) ok++; if (!ok) E(`Graph ${m[1]} liefert keine Zahlen`); } catch (e) { E(`Graph ${m[1]}: ${e.message}`); } }
  for (const s of a.body.matchAll(/```svg[^\n]*\n([\s\S]*?)```/g)) { if (!/viewBox=/.test(s[1])) E('svg ohne viewBox'); if (/<script|href=|on\w+=|<style|<foreignObject/i.test(s[1])) E('svg mit verbotenem Inhalt'); if (/(fill|stroke)="#/.test(s[1])) Q('svg mit festen Farben, bitte Klassen benutzen'); if ((s[1].match(/<(?!\/)[a-z]/g) || []).length !== (s[1].match(/<\/|\/>/g) || []).length) E('svg: Tags nicht geschlossen'); }
  if ((a.body.match(/^```/gm) || []).length % 2) E('``` nicht geschlossen');
  for (const m of h.matchAll(/#wissen\/([a-z]+\/[a-z0-9-]+)/g)) if (!ids.has(m[1])) (only.length ? Q : E)(`Link auf ${m[1]} führt ins Leere`);
  a.verwandt.forEach((v) => { if (!ids.has(v)) (only.length ? Q : E)(`verwandt ${v} gibt es nicht`); });
  if (/[\u{1F000}-\u{1FAFF}]/u.test(a.body + a.titel)) E('bitte keine Emojis');
  if (/—|–(?! ?\d)(?<!\d ?–)/.test(a.kurz + a.titel)) Q('Gedankenstrich in Titel oder kurz');
}
if (!only.length && !errs.length) {
  const idx = all.map((a) => ({ f: a.fach, i: a.id, t: a.titel, b: a.bereich, v: a.von, z: a.bis, k: a.kurz, s: a.suche, n: a.aufgaben.length, c: a.karten.length, w: Math.max(2, Math.round(W.klartext(a.body).split(' ').length / 170)) }));
  fs.writeFileSync(path.join(root, 'wissen/index.json'), `[\n${idx.map((x) => JSON.stringify(x)).join(',\n')}\n]\n`);
}
warns.forEach((w) => console.log('Hinweis', w)); errs.forEach((e) => console.log('FEHLER ', e));
const by = {}; all.forEach((a) => (by[a.fach] = (by[a.fach] || 0) + 1));
console.log(`${all.length} Lernzettel, ${errs.length} Fehler, ${warns.length} Hinweise`, JSON.stringify(by));
process.exit(errs.length ? 1 : 0);
