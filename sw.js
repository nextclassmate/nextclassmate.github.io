// Service Worker: Offline-Nutzung und Benachrichtigungen
// Bei jeder neuen Version die Nummer erhöhen, dann wird der alte Speicher gelöscht.
const VERSION = 'v9.9';
const CACHE = `schulplaner-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './boot.js?v=9.9',
  './styles.css?v=9.9',
  './schrift.css?v=9.9',
  './look.css?v=9.9',
  './sprachen.css?v=9.9',
  './plan.css?v=9.9',
  './faecher8.css?v=9.9',
  './labor.css?v=9.9',
  './lernen.css?v=9.9',
  './spiele.css?v=9.9',
  './heute.css?v=9.9',
  './rechner.css?v=9.9',
  './neu.css?v=9.9',
  './wissen.css?v=9.9',
  './ansicht.css?v=9.9',
  './chat.css?v=9.9',
  './system.css?v=9.9',
  './tag.css?v=9.9',
  './ki.css?v=9.9',
  './premium.css?v=9.9',
  './noten-plus.css?v=9.9',
  './landschaft.css?v=9.9',
  './farben.css?v=9.9',
  './lerntyp.css?v=9.9',
  './schnell.css?v=9.9',
  './abend.css?v=9.9',
  './premium-lernen.css?v=9.9',
  './config.js?v=9.9',
  './icons.js?v=9.9',
  './nico.js?v=9.9',
  './ferien-data.js?v=9.9',
  './heute.js?v=9.9',
  './tag.js?v=9.9',
  './heft.js?v=9.9',
  './system.js?v=9.9',
  './woche.js?v=9.9',
  './fokus-optik.js?v=9.9',
  './fokus.js?v=9.9',
  './chat.js?v=9.9',
  './farben.js?v=9.9',
  './app.js?v=9.9',
  './wissen-lesen.js?v=9.9',
  './wissen.js?v=9.9',
  './scan.js?v=9.9',
  './plan.js?v=9.9',
  './schrift.js?v=9.9',
  './schrift-goodnotes.js?v=9.9',
  './rechner.js?v=9.9',
  './calc.js?v=9.9',
  './calc2.js?v=9.9',
  './rechner2.js?v=9.9',
  './rechner3.js?v=9.9',
  './music.js?v=9.9',
  './music2.js?v=9.9',
  './music3.js?v=9.9',
  './mathsprint.js?v=9.9',
  './geo-data.js?v=9.9',
  './quizarten.js?v=9.9',
  './faecher.js?v=9.9',
  './lernspiele.js?v=9.9',
  './faecher2.js?v=9.9',
  './englisch2.js?v=9.9',
  './chemie.js?v=9.9',
  './chemie2.js?v=9.9',
  './bio2.js?v=9.9',
  './bio3.js?v=9.9',
  './mathe3.js?v=9.9',
  './mathe4.js?v=9.9',
  './deutsch3.js?v=9.9',
  './faecher3.js?v=9.9',
  './physik.js?v=9.9',
  './faecher4.js?v=9.9',
  './faecher5.js?v=9.9',
  './faecher6.js?v=9.9',
  './faecher7.js?v=9.9',
  './sprachen.js?v=9.9',
  './latein2.js?v=9.9',
  './englisch3.js?v=9.9',
  './deutsch4.js?v=9.9',
  './franzoesisch2.js?v=9.9',
  './spanisch2.js?v=9.9',
  './insta.js?v=9.9',
  './werkzeug.js?v=9.9',
  './mathe5.js?v=9.9',
  './mathe6.js?v=9.9',
  './physik2.js?v=9.9',
  './info2.js?v=9.9',
  './chemie3.js?v=9.9',
  './bio4.js?v=9.9',
  './spiele.js?v=9.9',
  './arcade.js?v=9.9',
  './schlange.js?v=9.9',
  './brett.js?v=9.9',
  './cooldown.js?v=9.9',
  './vorschau.js?v=9.9',
  './geo-world.js?v=9.9',
  './geo.js?v=9.9',
  './geo2.js?v=9.9',
  './bausteine8.js?v=9.9',
  './geo3.js?v=9.9',
  './geschichte8.js?v=9.9',
  './religion8.js?v=9.9',
  './politik8.js?v=9.9',
  './kunst8.js?v=9.9',
  './musik8.js?v=9.9',
  './fragen2.js?v=9.9',
  './mascot.js?v=9.9',
  './karten.js?v=9.9',
  './tages.js?v=9.9',
  './retention.js?v=9.9',
  './entdecken.js?v=9.9',
  './themen.js?v=9.9',
  './dran.js?v=9.9',
  './hilfe.js?v=9.9',
  './kacheln.js?v=9.9',
  './profil.js?v=9.9',
  './lerntyp.js?v=9.9',
  './schnell.js?v=9.9',
  './abend.js?v=9.9',
  './lernplan.js?v=9.9',
  './rekorde.js?v=9.9',
  './spick.js?v=9.9',
  './ki.js?v=9.9',
  './landschaft-welten.js?v=9.9',
  './landschaft.js?v=9.9',
  './premium.js?v=9.9',
  './nachhilfe.js?v=9.9',
  './noten-plus.js?v=9.9',
  './noten-bericht.js?v=9.9',
  './wissen/index.json?v=9.9',
  './wissen/bio.md?v=9.9',
  './wissen/chemie.md?v=9.9',
  './wissen/deutsch.md?v=9.9',
  './wissen/englisch.md?v=9.9',
  './wissen/franzoesisch.md?v=9.9',
  './wissen/geo.md?v=9.9',
  './wissen/geschichte.md?v=9.9',
  './wissen/informatik.md?v=9.9',
  './wissen/kunst.md?v=9.9',
  './wissen/latein.md?v=9.9',
  './wissen/lernen.md?v=9.9',
  './wissen/mathe.md?v=9.9',
  './wissen/music.md?v=9.9',
  './wissen/philosophie.md?v=9.9',
  './wissen/physik.md?v=9.9',
  './wissen/politik.md?v=9.9',
  './wissen/psychologie.md?v=9.9',
  './wissen/religion.md?v=9.9',
  './wissen/spanisch.md?v=9.9',
  './wissen/sport.md?v=9.9',
  './wissen/wirtschaft.md?v=9.9',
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
