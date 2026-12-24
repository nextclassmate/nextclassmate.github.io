// Service Worker: Offline-Nutzung und Benachrichtigungen
// Bei jeder neuen Version die Nummer erhöhen, dann wird der alte Speicher gelöscht.
const VERSION = 'v4.0';
const CACHE = `schulplaner-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './styles.css?v=4.0',
  './schrift.css?v=4.0',
  './look.css?v=4.0',
  './sprachen.css?v=4.0',
  './plan.css?v=4.0',
  './faecher8.css?v=4.0',
  './labor.css?v=4.0',
  './lernen.css?v=4.0',
  './spiele.css?v=4.0',
  './heute.css?v=4.0',
  './rechner.css?v=4.0',
  './neu.css?v=4.0',
  './wissen.css?v=4.0',
  './config.js?v=4.0',
  './icons.js?v=4.0',
  './ferien-data.js?v=4.0',
  './heute.js?v=4.0',
  './app.js?v=4.0',
  './wissen-lesen.js?v=4.0',
  './wissen.js?v=4.0',
  './scan.js?v=4.0',
  './plan.js?v=4.0',
  './schrift.js?v=4.0',
  './rechner.js?v=4.0',
  './calc.js?v=4.0',
  './calc2.js?v=4.0',
  './music.js?v=4.0',
  './music2.js?v=4.0',
  './music3.js?v=4.0',
  './mathsprint.js?v=4.0',
  './geo-data.js?v=4.0',
  './quizarten.js?v=4.0',
  './faecher.js?v=4.0',
  './lernspiele.js?v=4.0',
  './faecher2.js?v=4.0',
  './englisch2.js?v=4.0',
  './chemie.js?v=4.0',
  './chemie2.js?v=4.0',
  './bio2.js?v=4.0',
  './bio3.js?v=4.0',
  './mathe3.js?v=4.0',
  './mathe4.js?v=4.0',
  './deutsch3.js?v=4.0',
  './faecher3.js?v=4.0',
  './physik.js?v=4.0',
  './faecher4.js?v=4.0',
  './faecher5.js?v=4.0',
  './faecher6.js?v=4.0',
  './faecher7.js?v=4.0',
  './sprachen.js?v=4.0',
  './latein2.js?v=4.0',
  './englisch3.js?v=4.0',
  './deutsch4.js?v=4.0',
  './franzoesisch2.js?v=4.0',
  './spanisch2.js?v=4.0',
  './insta.js?v=4.0',
  './werkzeug.js?v=4.0',
  './mathe5.js?v=4.0',
  './mathe6.js?v=4.0',
  './physik2.js?v=4.0',
  './info2.js?v=4.0',
  './chemie3.js?v=4.0',
  './bio4.js?v=4.0',
  './spiele.js?v=4.0',
  './arcade.js?v=4.0',
  './cooldown.js?v=4.0',
  './vorschau.js?v=4.0',
  './geo-world.js?v=4.0',
  './geo.js?v=4.0',
  './geo2.js?v=4.0',
  './bausteine8.js?v=4.0',
  './geo3.js?v=4.0',
  './geschichte8.js?v=4.0',
  './religion8.js?v=4.0',
  './politik8.js?v=4.0',
  './kunst8.js?v=4.0',
  './musik8.js?v=4.0',
  './fragen2.js?v=4.0',
  './mascot.js?v=4.0',
  './flix2.js?v=4.0',
  './karten.js?v=4.0',
  './tages.js?v=4.0',
  './retention.js?v=4.0',
  './wissen/index.json?v=4.0',
  './wissen/bio.md?v=4.0',
  './wissen/chemie.md?v=4.0',
  './wissen/deutsch.md?v=4.0',
  './wissen/englisch.md?v=4.0',
  './wissen/franzoesisch.md?v=4.0',
  './wissen/geo.md?v=4.0',
  './wissen/geschichte.md?v=4.0',
  './wissen/informatik.md?v=4.0',
  './wissen/kunst.md?v=4.0',
  './wissen/latein.md?v=4.0',
  './wissen/lernen.md?v=4.0',
  './wissen/mathe.md?v=4.0',
  './wissen/music.md?v=4.0',
  './wissen/philosophie.md?v=4.0',
  './wissen/physik.md?v=4.0',
  './wissen/politik.md?v=4.0',
  './wissen/psychologie.md?v=4.0',
  './wissen/religion.md?v=4.0',
  './wissen/spanisch.md?v=4.0',
  './wissen/sport.md?v=4.0',
  './wissen/wirtschaft.md?v=4.0',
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
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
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
    // no-cache: Browser fragt immer beim Server nach, ob es eine neue Version gibt
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
      // Nur die App selbst als Startseite merken, nicht andere Seiten wie info/ oder rechtliches.html
      const base = new URL('./', self.location).pathname;
      if (res.ok && (url.pathname === base || url.pathname === `${base}index.html`)) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('./index.html', copy));
      }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))));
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
