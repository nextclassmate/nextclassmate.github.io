// Neue Version setzen: node werkzeuge/version.cjs 4.1
// Trägt die Nummer in index.html und sw.js ein und schreibt in sw.js die Liste der Dateien neu,
// die offline da sein müssen. Danach in den Einstellungen (index.html) prüfen, ob die Nummer stimmt.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), v = process.argv[2];
if (!/^\d+\.\d+(\.\d+)?$/.test(v || '')) { console.error('Aufruf: node werkzeuge/version.cjs 4.1'); process.exit(1); }
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8'), write = (f, t) => fs.writeFileSync(path.join(root, f), t);
const dir = (d, re) => fs.readdirSync(path.join(root, d)).filter((f) => re.test(f)).sort().map((f) => `./${d}/${f}`);

const old = (read('sw.js').match(/const VERSION = 'v([\d.]+)'/) || [])[1];
let html = read('index.html').replace(/(\.(?:js|css))\?v=[\d.]+/g, `$1?v=${v}`);
if (old) html = html.split(`Version ${old}`).join(`Version ${v}`);
write('index.html', html);

const shell = ['./', './index.html',
  ...[...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css)\?v=[\d.]+)"/g)].map((m) => `./${m[1]}`),
  `./wissen/index.json?v=${v}`, ...dir('wissen', /\.md$/).filter((f) => !f.endsWith('FORMAT.md')).map((f) => `${f}?v=${v}`),
  ...dir('img/fach', /\.webp$/), ...dir('img/wz', /\.webp$/), ...dir('img/szene', /\.webp$/),  ...dir('img/nico', /\.webp$/), ...dir('img/marke', /\.webp$/), ...dir('vendor/fonts', /\.woff2$/),
  './vendor/katex/katex.min.css', './vendor/katex/katex.min.js', './vendor/katex/mhchem.min.js',
  ...dir('vendor/katex/fonts', /(Main|Math|Size\d|AMS)-.*\.woff2$/),
  './vendor/patrick-hand/patrick-hand-latin-400-normal.woff2', './vendor/mathjs/math.min.js?v=15.3.0', './vendor/flags/TwemojiCountryFlags.woff2',
  './rechtliches.html', './umzug.html', './manifest.webmanifest', './icons/nc-192.png', './icons/nc-512.png', './icons/nc-apple-180.png', './icons/nc-klein-96.png', './icons/nc-favicon-48.png', './icons/nc-badge-96.png'];
const missing = shell.map((f) => f.replace(/\?.*/, '')).filter((f) => f !== './' && !fs.existsSync(path.join(root, f)));
if (missing.length) { console.error('Fehlt:', missing.join(', ')); process.exit(1); }
write('sw.js', read('sw.js').replace(/const VERSION = 'v[\d.]+'/, `const VERSION = 'v${v}'`)
  .replace(/const SHELL = \[[\s\S]*?\n\];/, `const SHELL = [\n${[...new Set(shell)].map((f) => `  '${f}',`).join('\n')}\n];`));
const kb = Math.round([...new Set(shell)].reduce((n, f) => n + (f === './' ? 0 : fs.statSync(path.join(root, f.replace(/\?.*/, ''))).size), 0) / 1024);
console.log(`Version ${v}, ${shell.length} Dateien offline, ${kb} KB`);
