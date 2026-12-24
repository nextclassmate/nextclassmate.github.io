// Fotografiert jedes Werkzeug für die Kacheln in „Entdecken“: node werkzeuge/vorschaubilder.cjs [id …]
// Braucht Playwright und ImageMagick. Schreibt img/wz/<id>.webp (360 × 270).
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), ziel = path.join(root, 'img/wz'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-'));
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': typ[path.extname(q.url.split('?')[0]) || '.html'] || 'application/octet-stream' }); r.end(d); })).listen(0);
(async () => {
  fs.mkdirSync(ziel, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 900 }, deviceScaleFactor: 1.5, colorScheme: 'light', locale: 'de-DE', serviceWorkers: 'block' });
  await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: 'body > :not(main), .nc-tabs, .nc-top { display: none !important; } main, #view-probieren { display: block !important; } #probieren-main { padding: 20px; }' });
  const ids = process.argv.length > 2 ? process.argv.slice(2) : await p.evaluate(() => enListe().filter((x) => x.id).map((x) => x.id));
  for (const id of ids) {
    await p.evaluate((i) => { probierenAuf(i); }, id); await p.waitForTimeout(450);
    // Der größte Zeichenbereich in der Karte, sonst der Inhalt unter der Überschrift
    const r = await p.evaluate(() => {
      const k = document.querySelector('#probieren-main').firstElementChild, gross = [...k.querySelectorAll('svg, canvas, .wz-stage, .wz-view')].map((e) => [e, e.getBoundingClientRect()]).filter(([, c]) => c.width > 180 && c.height > 110).sort((x, y) => y[1].width * y[1].height - x[1].width * x[1].height)[0];
      const e = gross?.[0] || k; e.scrollIntoView({ block: 'center' }); const c = e.getBoundingClientRect(), kopf = gross ? 0 : 64;
      return { x: c.x, y: c.y + kopf, w: c.width, h: c.height - kopf, art: gross ? e.tagName : 'karte' };
    });
    let w = r.w, h = r.h; if (w / h > 4 / 3) w = Math.min(r.w, h * 4 / 3 * (r.art === 'karte' ? 1 : 1.25)); else h = Math.min(r.h, w * 3 / 4 * (r.art === 'karte' ? 1 : 1.25));
    const png = path.join(tmp, `${id}.png`);
    await p.screenshot({ path: png, clip: { x: r.x + (r.art === 'karte' ? 0 : (r.w - w) / 2), y: Math.max(0, r.y + (r.art === 'karte' ? 0 : (r.h - h) / 2)), width: w, height: h } });
    execFileSync('convert', [png, '-resize', '360x270', '-background', 'white', '-gravity', 'center', '-extent', '360x270', '-quality', '72', path.join(ziel, `${id}.webp`)]);
  }
  console.log(`${ids.length} Bilder`); await b.close(); srv.close(); fs.rmSync(tmp, { recursive: true });
})();
