// Service Worker: Offline-Nutzung und Benachrichtigungen
// Bei jeder neuen Version die Nummer erhöhen, dann wird der alte Speicher gelöscht.
const VERSION = 'v3.10';
const CACHE = `schulplaner-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './styles.css?v=3.10',
  './schrift.css?v=3.10',
  './look.css?v=3.10',
  './faecher8.css?v=3.10',
  './lernen.css?v=3.10',
  './spiele.css?v=3.10',
  './heute.css?v=3.10',
  './config.js?v=3.10',
  './icons.js?v=3.10',
  './ferien-data.js?v=3.10',
  './heute.js?v=3.10',
  './app.js?v=3.10',
  './scan.js?v=3.10',
  './plan.js?v=3.10',
  './plan.css?v=3.10',
  './vendor/patrick-hand/patrick-hand-latin-400-normal.woff2',
  './schrift.js?v=3.10',
  './calc.js?v=3.10',
  './calc2.js?v=3.10',
  './music.js?v=3.10',
  './music2.js?v=3.10',
  './music3.js?v=3.10',
  './mathsprint.js?v=3.10',
  './geo-data.js?v=3.10',
  './quizarten.js?v=3.10',
  './faecher.js?v=3.10',
  './lernspiele.js?v=3.10',
  './faecher2.js?v=3.10',
  './englisch2.js?v=3.10',
  './chemie.js?v=3.10',
  './chemie2.js?v=3.10',
  './bio2.js?v=3.10',
  './bio3.js?v=3.10',
  './mathe3.js?v=3.10',
  './mathe4.js?v=3.10',
  './deutsch3.js?v=3.10',
  './faecher3.js?v=3.10',
  './physik.js?v=3.10',
  './faecher4.js?v=3.10',
  './faecher5.js?v=3.10',
  './faecher6.js?v=3.10',
  './faecher7.js?v=3.10',
  './sprachen.js?v=3.10',
  './latein2.js?v=3.10',
  './englisch3.js?v=3.10',
  './deutsch4.js?v=3.10',
  './franzoesisch2.js?v=3.10',
  './spanisch2.js?v=3.10',
  './sprachen.css?v=3.10',
  './insta.js?v=3.10',
  './werkzeug.js?v=3.10',
  './mathe5.js?v=3.10',
  './mathe6.js?v=3.10',
  './physik2.js?v=3.10',
  './info2.js?v=3.10',
  './chemie3.js?v=3.10',
  './bio4.js?v=3.10',
  './labor.css?v=3.10',
  './spiele.js?v=3.10',
  './arcade.js?v=3.10',
  './cooldown.js?v=3.10',
  './vorschau.js?v=3.10',
  './geo-world.js?v=3.10',
  './geo.js?v=3.10',
  './geo2.js?v=3.10',
  './bausteine8.js?v=3.10',
  './geo3.js?v=3.10',
  './geschichte8.js?v=3.10',
  './religion8.js?v=3.10',
  './politik8.js?v=3.10',
  './kunst8.js?v=3.10',
  './musik8.js?v=3.10',
  './fragen2.js?v=3.10',
  './geo-maps.js?v=3.10',
  './mascot.js?v=3.10',
  './flix2.js?v=3.10',
  './karten.js?v=3.10',
  './tages.js?v=3.10',
  './retention.js?v=3.10',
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
