// Service Worker: Offline-Nutzung und Benachrichtigungen
// Bei jeder neuen Version die Nummer erhöhen, dann wird der alte Speicher gelöscht.
const VERSION = 'v10.1';
const CACHE = `schulplaner-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './boot.js?v=10.1',
  './styles.css?v=10.1',
  './schrift.css?v=10.1',
  './look.css?v=10.1',
  './sprachen.css?v=10.1',
  './plan.css?v=10.1',
  './faecher8.css?v=10.1',
  './labor.css?v=10.1',
  './lernen.css?v=10.1',
  './spiele.css?v=10.1',
  './heute.css?v=10.1',
  './rechner.css?v=10.1',
  './neu.css?v=10.1',
  './wissen.css?v=10.1',
  './ansicht.css?v=10.1',
  './chat.css?v=10.1',
  './system.css?v=10.1',
  './tag.css?v=10.1',
  './ki.css?v=10.1',
  './premium.css?v=10.1',
  './noten-plus.css?v=10.1',
  './landschaft.css?v=10.1',
  './farben.css?v=10.1',
  './lerntyp.css?v=10.1',
  './schnell.css?v=10.1',
  './abend.css?v=10.1',
  './premium-lernen.css?v=10.1',
  './netz.css?v=10.1',
  './config.js?v=10.1',
  './icons.js?v=10.1',
  './nico.js?v=10.1',
  './netz.js?v=10.1',
  './ferien-data.js?v=10.1',
  './heute.js?v=10.1',
  './tag.js?v=10.1',
  './heft.js?v=10.1',
  './system.js?v=10.1',
  './woche.js?v=10.1',
  './fokus-optik.js?v=10.1',
  './fokus.js?v=10.1',
  './chat.js?v=10.1',
  './farben.js?v=10.1',
  './app.js?v=10.1',
  './wissen-lesen.js?v=10.1',
  './wissen.js?v=10.1',
  './scan.js?v=10.1',
  './plan.js?v=10.1',
  './schrift.js?v=10.1',
  './schrift-goodnotes.js?v=10.1',
  './rechner.js?v=10.1',
  './calc.js?v=10.1',
  './calc2.js?v=10.1',
  './rechner2.js?v=10.1',
  './rechner3.js?v=10.1',
  './music.js?v=10.1',
  './music2.js?v=10.1',
  './music3.js?v=10.1',
  './mathsprint.js?v=10.1',
  './geo-data.js?v=10.1',
  './quizarten.js?v=10.1',
  './faecher.js?v=10.1',
  './lernspiele.js?v=10.1',
  './faecher2.js?v=10.1',
  './englisch2.js?v=10.1',
  './chemie.js?v=10.1',
  './chemie2.js?v=10.1',
  './bio2.js?v=10.1',
  './bio3.js?v=10.1',
  './mathe3.js?v=10.1',
  './mathe4.js?v=10.1',
  './deutsch3.js?v=10.1',
  './faecher3.js?v=10.1',
  './physik.js?v=10.1',
  './faecher4.js?v=10.1',
  './faecher5.js?v=10.1',
  './faecher6.js?v=10.1',
  './faecher7.js?v=10.1',
  './sprachen.js?v=10.1',
  './latein2.js?v=10.1',
  './englisch3.js?v=10.1',
  './deutsch4.js?v=10.1',
  './franzoesisch2.js?v=10.1',
  './spanisch2.js?v=10.1',
  './insta.js?v=10.1',
  './werkzeug.js?v=10.1',
  './mathe5.js?v=10.1',
  './mathe6.js?v=10.1',
  './physik2.js?v=10.1',
  './info2.js?v=10.1',
  './chemie3.js?v=10.1',
  './bio4.js?v=10.1',
  './spiele.js?v=10.1',
  './arcade.js?v=10.1',
  './schlange.js?v=10.1',
  './brett.js?v=10.1',
  './cooldown.js?v=10.1',
  './vorschau.js?v=10.1',
  './geo-world.js?v=10.1',
  './geo.js?v=10.1',
  './geo2.js?v=10.1',
  './bausteine8.js?v=10.1',
  './geo3.js?v=10.1',
  './geschichte8.js?v=10.1',
  './religion8.js?v=10.1',
  './politik8.js?v=10.1',
  './kunst8.js?v=10.1',
  './musik8.js?v=10.1',
  './fragen2.js?v=10.1',
  './mascot.js?v=10.1',
  './karten.js?v=10.1',
  './tages.js?v=10.1',
  './retention.js?v=10.1',
  './entdecken.js?v=10.1',
  './themen.js?v=10.1',
  './dran.js?v=10.1',
  './hilfe.js?v=10.1',
  './kacheln.js?v=10.1',
  './profil.js?v=10.1',
  './lerntyp.js?v=10.1',
  './schnell.js?v=10.1',
  './abend.js?v=10.1',
  './lernplan.js?v=10.1',
  './rekorde.js?v=10.1',
  './spick.js?v=10.1',
  './ki.js?v=10.1',
  './landschaft-welten.js?v=10.1',
  './landschaft.js?v=10.1',
  './premium.js?v=10.1',
  './nachhilfe.js?v=10.1',
  './noten-plus.js?v=10.1',
  './noten-bericht.js?v=10.1',
  './wissen/index.json?v=10.1',
  './wissen/bio.md?v=10.1',
  './wissen/chemie.md?v=10.1',
  './wissen/deutsch.md?v=10.1',
  './wissen/englisch.md?v=10.1',
  './wissen/franzoesisch.md?v=10.1',
  './wissen/geo.md?v=10.1',
  './wissen/geschichte.md?v=10.1',
  './wissen/informatik.md?v=10.1',
  './wissen/kunst.md?v=10.1',
  './wissen/latein.md?v=10.1',
  './wissen/lernen.md?v=10.1',
  './wissen/mathe.md?v=10.1',
  './wissen/music.md?v=10.1',
  './wissen/philosophie.md?v=10.1',
  './wissen/physik.md?v=10.1',
  './wissen/politik.md?v=10.1',
  './wissen/psychologie.md?v=10.1',
  './wissen/religion.md?v=10.1',
  './wissen/spanisch.md?v=10.1',
  './wissen/sport.md?v=10.1',
  './wissen/wirtschaft.md?v=10.1',
  './img/fach/bio.webp',
  './img/fach/chemie.webp',
  './img/fach/deutsch.webp',
  './img/fach/englisch.webp',
  './img/fach/franzoesisch.webp',
  './img/fach/geo.webp',
  './img/fach/geschichte.webp',
  './img/fach/informatik.webp',
  './img/fach/kunst.webp',
  './img/fach/latein.webp',
  './img/fach/lernen.webp',
  './img/fach/mathe.webp',
  './img/fach/music.webp',
  './img/fach/philosophie.webp',
  './img/fach/physik.webp',
  './img/fach/politik.webp',
  './img/fach/psychologie.webp',
  './img/fach/religion.webp',
  './img/fach/spanisch.webp',
  './img/fach/sport.webp',
  './img/fach/titel.webp',
  './img/fach/wirtschaft.webp',
  './img/nico/daumen-p.webp',
  './img/nico/daumen.webp',
  './img/nico/denkt-p.webp',
  './img/nico/denkt.webp',
  './img/nico/fokus-p.webp',
  './img/nico/fokus.webp',
  './img/nico/hallo-p.webp',
  './img/nico/hallo.webp',
  './img/nico/jubelt-p.webp',
  './img/nico/jubelt.webp',
  './img/nico/kopf.webp',
  './img/nico/liest-p.webp',
  './img/nico/liest.webp',
  './img/nico/schlaeft-p.webp',
  './img/nico/schlaeft.webp',
  './img/nico/zeigt-p.webp',
  './img/nico/zeigt.webp',
  './img/marke/landschaft.webp',
  './img/marke/moldoc-dunkel.webp',
  './img/marke/moldoc-hell.webp',
  './img/marke/welt-all.webp',
  './img/marke/welt-meer.webp',
  './img/marke/welt-stadt.webp',
  './vendor/fonts/bericht-400.ttf',
  './vendor/fonts/bericht-700.ttf',
  './vendor/fonts/bodoni-moda.woff2',
  './vendor/fonts/inter-ext.woff2',
  './vendor/fonts/inter.woff2',
  './vendor/fonts/schibsted-grotesk-ext.woff2',
  './vendor/fonts/schibsted-grotesk.woff2',
  './vendor/fonts/source-serif-ext.woff2',
  './vendor/fonts/source-serif-italic.woff2',
  './vendor/fonts/source-serif-normal.woff2',
  './vendor/katex/katex.min.css',
  './vendor/katex/katex.min.js',
  './vendor/katex/mhchem.min.js',
  './vendor/katex/fonts/KaTeX_AMS-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Main-Bold.woff2',
  './vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2',
  './vendor/katex/fonts/KaTeX_Main-Italic.woff2',
  './vendor/katex/fonts/KaTeX_Main-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2',
  './vendor/katex/fonts/KaTeX_Math-Italic.woff2',
  './vendor/katex/fonts/KaTeX_Size1-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Size2-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Size3-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Size4-Regular.woff2',
  './vendor/patrick-hand/patrick-hand-latin-400-normal.woff2',
  './vendor/mathjs/math.min.js?v=15.3.0',
  './vendor/flags/TwemojiCountryFlags.woff2',
  './rechtliches.html',
  './umzug.html',
  './manifest.webmanifest',
  './icons/blau-192.png',
  './icons/blau-512.png',
  './icons/blau-apple-180.png',
  './icons/blau-klein-96.png',
  './icons/blau-favicon-48.png',
  './icons/nc-badge-96.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('schulplaner-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // fremde Dienste (z. B. Wetter) nicht anfassen
  // Seite selbst: erst Netz (damit neue Versionen sofort kommen), sonst gespeicherte Version
  if (req.mode === 'navigate') {
    const base = new URL('./', self.location).pathname;
    // Andere Seiten (leopold-beuer/, info/ …) lädt der Browser selbst. Hier darf nie die App dafür einspringen,
    // und Weiterleitungen (Adresse ohne Schrägstrich am Ende) klappen nur so.
    if (url.pathname !== base && url.pathname !== `${base}index.html`) {
      if (url.pathname.endsWith('.html')) e.respondWith(fetch(req).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || Response.error())));
      return;
    }
    // no-cache: Browser fragt immer beim Server nach, ob es eine neue Version gibt
    const netz = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('./index.html', copy));
      }
      return res;
    });
    const gemerkt = () => caches.match('./index.html');
    // Bei langsamem Netz startet die App nach 1,2 Sekunden aus dem Speicher, statt weiß zu bleiben
    const bald = new Promise((ok) => { setTimeout(() => gemerkt().then((hit) => hit && ok(hit)), 1200); });
    e.respondWith(Promise.race([netz.catch(gemerkt), bald]));
    return;
  }
  // Alles andere (CSS, JS, Bilder, Texterkennung): gespeicherte Version, sonst Netz und merken
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return res;
  })));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data && e.notification.data.url ? e.notification.data.url : './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
