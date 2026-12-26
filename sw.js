// Service Worker: Offline-Nutzung und Benachrichtigungen
// Bei jeder neuen Version die Nummer erhöhen, dann wird der alte Speicher gelöscht.
const VERSION = 'v9.3';
const CACHE = `schulplaner-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './boot.js?v=9.3',
  './styles.css?v=9.3',
  './schrift.css?v=9.3',
  './look.css?v=9.3',
  './sprachen.css?v=9.3',
  './plan.css?v=9.3',
  './faecher8.css?v=9.3',
  './labor.css?v=9.3',
  './lernen.css?v=9.3',
  './spiele.css?v=9.3',
  './heute.css?v=9.3',
  './rechner.css?v=9.3',
  './neu.css?v=9.3',
  './wissen.css?v=9.3',
  './ansicht.css?v=9.3',
  './chat.css?v=9.3',
  './system.css?v=9.3',
  './tag.css?v=9.3',
  './ki.css?v=9.3',
  './premium.css?v=9.3',
  './noten-plus.css?v=9.3',
  './landschaft.css?v=9.3',
  './lerntyp.css?v=9.3',
  './schnell.css?v=9.3',
  './abend.css?v=9.3',
  './config.js?v=9.3',
  './icons.js?v=9.3',
  './nico.js?v=9.3',
  './ferien-data.js?v=9.3',
  './heute.js?v=9.3',
  './tag.js?v=9.3',
  './heft.js?v=9.3',
  './system.js?v=9.3',
  './woche.js?v=9.3',
  './fokus-optik.js?v=9.3',
  './fokus.js?v=9.3',
  './chat.js?v=9.3',
  './app.js?v=9.3',
  './wissen-lesen.js?v=9.3',
  './wissen.js?v=9.3',
  './scan.js?v=9.3',
  './plan.js?v=9.3',
  './schrift.js?v=9.3',
  './schrift-goodnotes.js?v=9.3',
  './rechner.js?v=9.3',
  './calc.js?v=9.3',
  './calc2.js?v=9.3',
  './rechner2.js?v=9.3',
  './rechner3.js?v=9.3',
  './music.js?v=9.3',
  './music2.js?v=9.3',
  './music3.js?v=9.3',
  './mathsprint.js?v=9.3',
  './geo-data.js?v=9.3',
  './quizarten.js?v=9.3',
  './faecher.js?v=9.3',
  './lernspiele.js?v=9.3',
  './faecher2.js?v=9.3',
  './englisch2.js?v=9.3',
  './chemie.js?v=9.3',
  './chemie2.js?v=9.3',
  './bio2.js?v=9.3',
  './bio3.js?v=9.3',
  './mathe3.js?v=9.3',
  './mathe4.js?v=9.3',
  './deutsch3.js?v=9.3',
  './faecher3.js?v=9.3',
  './physik.js?v=9.3',
  './faecher4.js?v=9.3',
  './faecher5.js?v=9.3',
  './faecher6.js?v=9.3',
  './faecher7.js?v=9.3',
  './sprachen.js?v=9.3',
  './latein2.js?v=9.3',
  './englisch3.js?v=9.3',
  './deutsch4.js?v=9.3',
  './franzoesisch2.js?v=9.3',
  './spanisch2.js?v=9.3',
  './insta.js?v=9.3',
  './werkzeug.js?v=9.3',
  './mathe5.js?v=9.3',
  './mathe6.js?v=9.3',
  './physik2.js?v=9.3',
  './info2.js?v=9.3',
  './chemie3.js?v=9.3',
  './bio4.js?v=9.3',
  './spiele.js?v=9.3',
  './arcade.js?v=9.3',
  './schlange.js?v=9.3',
  './brett.js?v=9.3',
  './cooldown.js?v=9.3',
  './vorschau.js?v=9.3',
  './geo-world.js?v=9.3',
  './geo.js?v=9.3',
  './geo2.js?v=9.3',
  './bausteine8.js?v=9.3',
  './geo3.js?v=9.3',
  './geschichte8.js?v=9.3',
  './religion8.js?v=9.3',
  './politik8.js?v=9.3',
  './kunst8.js?v=9.3',
  './musik8.js?v=9.3',
  './fragen2.js?v=9.3',
  './mascot.js?v=9.3',
  './karten.js?v=9.3',
  './tages.js?v=9.3',
  './retention.js?v=9.3',
  './entdecken.js?v=9.3',
  './themen.js?v=9.3',
  './dran.js?v=9.3',
  './hilfe.js?v=9.3',
  './kacheln.js?v=9.3',
  './profil.js?v=9.3',
  './lerntyp.js?v=9.3',
  './schnell.js?v=9.3',
  './abend.js?v=9.3',
  './ki.js?v=9.3',
  './landschaft.js?v=9.3',
  './premium.js?v=9.3',
  './nachhilfe.js?v=9.3',
  './noten-plus.js?v=9.3',
  './noten-bericht.js?v=9.3',
  './wissen/index.json?v=9.3',
  './wissen/bio.md?v=9.3',
  './wissen/chemie.md?v=9.3',
  './wissen/deutsch.md?v=9.3',
  './wissen/englisch.md?v=9.3',
  './wissen/franzoesisch.md?v=9.3',
  './wissen/geo.md?v=9.3',
  './wissen/geschichte.md?v=9.3',
  './wissen/informatik.md?v=9.3',
  './wissen/kunst.md?v=9.3',
  './wissen/latein.md?v=9.3',
  './wissen/lernen.md?v=9.3',
  './wissen/mathe.md?v=9.3',
  './wissen/music.md?v=9.3',
  './wissen/philosophie.md?v=9.3',
  './wissen/physik.md?v=9.3',
  './wissen/politik.md?v=9.3',
  './wissen/psychologie.md?v=9.3',
  './wissen/religion.md?v=9.3',
  './wissen/spanisch.md?v=9.3',
  './wissen/sport.md?v=9.3',
  './wissen/wirtschaft.md?v=9.3',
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
