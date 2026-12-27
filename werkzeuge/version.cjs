// Neue Version setzen: node werkzeuge/version.cjs 4.1
// Trägt die Nummer in index.html und sw.js ein und schreibt in sw.js die Liste der Dateien neu,
// die offline da sein müssen. Danach in den Einstellungen (index.html) prüfen, ob die Nummer stimmt.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), v = process.argv[2];
if (!/^\d+\.\d+(\.\d+)?$/.test(v || '')) { console.error('Aufruf: node werkzeuge/version.cjs 4.1'); process.exit(1); }
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8'), write = (f, t) => fs.writeFileSync(path.join(root, f), t);
const dir = (d, re) => fs.readdirSync(path.join(root, d)).filter((f) => re.test(f)).sort().map((f) => `./${d}/${f}`);

let html = read('index.html').replace(/(\.(?:js|css))\?v=[\d.]+/g, `$1?v=${v}`);
html = html.replace(/(NextClassmate · Version )[\d.]+/, `$1${v}`);
write('index.html', html);

const shell = ['./', './index.html',
  ...[...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css)\?v=[\d.]+)"/g)].map((m) => `./${m[1]}`),
  `./wissen/index.json?v=${v}`, ...dir('wissen', /\.md$/).filter((f) => !f.endsWith('FORMAT.md')).map((f) => `${f}?v=${v}`),
  ...dir('img/fach', /\.webp$/), ...dir('img/nico', /\.webp$/), ...dir('img/nico/gross', /\.webp$/), ...dir('img/marke', /\.webp$/), ...dir('img/fokus', /\.webp$/), ...dir('vendor/fonts', /\.(woff2|ttf)$/),
  './vendor/katex/katex.min.css', './vendor/katex/katex.min.js', './vendor/katex/mhchem.min.js',
  ...dir('vendor/katex/fonts', /(Main|Math|Size\d|AMS)-.*\.woff2$/),
  './vendor/patrick-hand/patrick-hand-latin-400-normal.woff2', './vendor/mathjs/math.min.js?v=15.3.0', './vendor/flags/TwemojiCountryFlags.woff2',
  './rechtliches.html', './umzug.html', './umzug.js?v=1', './manifest.webmanifest', './icons/blau-192.png', './icons/blau-512.png', './icons/blau-apple-180.png', './icons/blau-klein-96.png', './icons/blau-favicon-48.png', './icons/nc-badge-96.png'];
const missing = shell.map((f) => f.replace(/\?.*/, '')).filter((f) => f !== './' && !fs.existsSync(path.join(root, f)));
if (missing.length) { console.error('Fehlt:', missing.join(', ')); process.exit(1); }
write('sw.js', read('sw.js').replace(/const VERSION = 'v[\d.]+'/, `const VERSION = 'v${v}'`)
  .replace(/const SHELL = \[[\s\S]*?\n\];/, `const SHELL = [\n${[...new Set(shell)].map((f) => `  '${f}',`).join('\n')}\n];`));
const kb = Math.round([...new Set(shell)].reduce((n, f) => n + (f === './' ? 0 : fs.statSync(path.join(root, f.replace(/\?.*/, ''))).size), 0) / 1024);
console.log(`Version ${v}, ${shell.length} Dateien offline, ${kb} KB`);
