// Umzug auf eine eigene Domain vorbereiten. Ändert hier nichts, sondern schreibt fertige Ordner:
//   node werkzeuge/domain-umzug.cjs nextclassmate.de ../umzug [--mail support@nextclassmate.de] [--schul ../schul-]
//   app/    kommt ins neue Repo und bekommt die Domain
//   alt/    ersetzt danach den Inhalt von nextclassmate.github.io: Umzugsseite, Weiterleitungen, installierte Apps
//   schul/  ersetzt den Inhalt der noch älteren Adresse (nur mit --schul)
// Die Domain NIE im Repo nextclassmate.github.io eintragen: Dann leitet GitHub sofort weiter,
// und niemand ohne Konto kommt mehr an seine Noten und Termine.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), ALT = 'nextclassmate.github.io';
const arg = process.argv.slice(2), opt = (n) => { const i = arg.indexOf(n); return i < 0 ? '' : arg.splice(i, 2)[1] || ''; };
const mail = opt('--mail'), schul = opt('--schul'), [domain, ziel] = arg;
const ende = (t) => { console.error(t); process.exit(1); };
if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(domain || '') || domain.endsWith('github.io') || !ziel) ende('Aufruf: node werkzeuge/domain-umzug.cjs nextclassmate.de ../umzug [--mail …] [--schul …]');
const aus = path.resolve(ziel);
if (fs.existsSync(aus) && fs.readdirSync(aus).length) ende(`${aus} ist nicht leer.`);

const kopiere = (von, nach) => {
  for (const f of execFileSync('git', ['-C', von, 'ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)) {
    fs.mkdirSync(path.dirname(path.join(nach, f)), { recursive: true });
    fs.copyFileSync(path.join(von, f), path.join(nach, f));
  }
};
const alle = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? alle(path.join(d, e.name)) : [path.join(d, e.name)]));
const text = (f) => /\.(js|cjs|html|css|md|xml|txt|ts|sql|webmanifest)$/.test(f);
const aendere = (f, fn) => { const a = fs.readFileSync(f, 'utf8'), b = fn(a); if (a !== b) fs.writeFileSync(f, b); };
// Genau eine Stelle ersetzen. Fehlt sie, hat sich die App geändert: lieber abbrechen als halb umziehen
const eins = (t, von, nach, wo) => { if (t.split(von).length !== 2) ende(`${wo}: Stelle nicht gefunden: ${von}`); return t.replace(von, () => nach); };

// 1. Die App mit neuer Adresse
const app = path.join(aus, 'app');
kopiere(root, app);
fs.rmSync(path.join(app, 'werkzeuge/domain-umzug'), { recursive: true, force: true });
fs.rmSync(path.join(app, 'werkzeuge/domain-umzug.cjs'), { force: true });
for (const f of alle(app).filter(text)) aendere(f, (t) => {
  t = t.replaceAll(ALT, domain);
  return mail ? t.replaceAll('moldoc.kontakt@icloud.com', mail) : t;
});
aendere(path.join(app, 'app.js'), (t) => eins(t, "location.hostname === 'leopoldbeuer-code.github.io'", "location.hostname.endsWith('.github.io')", 'app.js'));
aendere(path.join(app, 'umzug.html'), (t) => eins(t, 'href="https://leopoldbeuer-code.github.io/Schul-/"', `href="https://${ALT}/?umzug=1"`, 'umzug.html'));
aendere(path.join(app, 'umzug.js'), (t) => {
  t = eins(t, "const ALT = 'https://leopoldbeuer-code.github.io';", `const ALT = ['https://${ALT}', 'https://leopoldbeuer-code.github.io'];`, 'umzug.js');
  t = eins(t, 'e.origin !== ALT', '!ALT.includes(e.origin)', 'umzug.js');
  t = eins(t, "von.postMessage({ typ: 'nc-umzug-fertig' }, ALT)", "von.postMessage({ typ: 'nc-umzug-fertig' }, e.origin)", 'umzug.js');
  return eins(t, "von.postMessage({ typ: 'nc-umzug-bereit' }, ALT)", "ALT.forEach((a) => von.postMessage({ typ: 'nc-umzug-bereit' }, a))", 'umzug.js');
});
aendere(path.join(app, 'rechtliches.html'), (t) => eins(t, 'NextClassmate ist von leopoldbeuer-code.github.io/Schul-/ nach', `NextClassmate ist von ${ALT} (und davor leopoldbeuer-code.github.io/Schul-/) nach`, 'rechtliches.html')
  .replace('Die alte Adresse leitet hierher weiter.', 'Die alten Adressen leiten hierher weiter.'));
fs.writeFileSync(path.join(app, 'CNAME'), `${domain}\n`);
// Für Cloudflare Pages: Installierte Apps an der alten Adresse holen ihre Dateien von hier. GitHub erlaubt das von selbst
fs.writeFileSync(path.join(app, '_headers'), '/*\n  Access-Control-Allow-Origin: *\n');

// 2. Die alte Adresse
const alt = path.join(aus, 'alt'), neu = `https://${domain}`;
const schreibe = (f, t) => { fs.mkdirSync(path.dirname(path.join(alt, f)), { recursive: true }); fs.writeFileSync(path.join(alt, f), t); };
// Das Teilen-Bild heißt nach jeder Änderung anders
const bild = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/og\d+\.jpg/)[0];
const vorlage = (f) => fs.readFileSync(path.join(__dirname, 'domain-umzug', f), 'utf8').replaceAll('{{DOMAIN}}', domain).replaceAll('{{BILD}}', bild);
schreibe('index.html', vorlage('alt-index.html'));
schreibe('sw.js', vorlage('alt-sw.js'));
const seite = (p, skript) => `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>NextClassmate ist umgezogen</title>
  <link rel="canonical" href="${neu}/${p}">
  <script>location.replace(${skript} + location.search + location.hash);</script>
  <noscript><meta http-equiv="refresh" content="0; url=${neu}/${p}"></noscript>
</head>
<body><p>NextClassmate ist umgezogen: <a href="${neu}/${p}">Zur neuen Adresse</a></p></body>
</html>
`;
schreibe('404.html', seite('', `'${neu}' + location.pathname`));
for (const f of alle(app).map((x) => path.relative(app, x)).filter((x) => x.endsWith('.html') && !['index.html', '404.html'].includes(x) && !x.startsWith('google'))) {
  const p = f.replace(/(^|\/)index\.html$/, '$1');
  schreibe(f, seite(p, `'${neu}/${p}'`));
}
schreibe('.nojekyll', '');
schreibe('README.md', `# Alte Adresse von NextClassmate\n\nDie App liegt jetzt unter ${neu}/. Diese Seite muss online bleiben: Der QR-Code auf dem T-Shirt, alte Links, installierte Apps und Daten von Nutzern ohne Konto hängen daran.\n\nHier niemals eine eigene Domain eintragen.\n`);
for (const f of ['manifest.webmanifest', bild, ...fs.readdirSync(root).filter((x) => /^google\w+\.html$/.test(x))]) fs.copyFileSync(path.join(root, f), path.join(alt, f));
fs.cpSync(path.join(root, 'icons'), path.join(alt, 'icons'), { recursive: true });

// 3. Die noch ältere Adresse zeigt direkt auf die neue Domain
if (schul) {
  const s = path.join(aus, 'schul');
  kopiere(path.resolve(schul), s);
  for (const f of alle(s).filter(text)) aendere(f, (t) => t.replaceAll(ALT, domain));
}

const rest = alle(app).filter(text).flatMap((f) => fs.readFileSync(f, 'utf8').split('\n').flatMap((z, i) => (z.includes(ALT) ? [`${path.relative(app, f)}:${i + 1}`] : [])));
console.log(`Fertig: ${aus}\nAlte Adresse steht in der App noch hier (gewollt nur umzug.html, umzug.js und rechtliches.html): ${rest.join(', ')}`);
