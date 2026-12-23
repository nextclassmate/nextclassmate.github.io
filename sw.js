// Service Worker: Offline-Nutzung und Benachrichtigungen
// Bei jeder neuen Version die Nummer erhöhen, dann wird der alte Speicher gelöscht.
const VERSION = 'v3.11';
const CACHE = `schulplaner-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './styles.css?v=3.11',
  './schrift.css?v=3.11',
  './look.css?v=3.11',
  './faecher8.css?v=3.11',
  './lernen.css?v=3.11',
  './spiele.css?v=3.11',
  './heute.css?v=3.11',
  './config.js?v=3.11',
  './icons.js?v=3.11',
  './ferien-data.js?v=3.11',
  './heute.js?v=3.11',
  './app.js?v=3.11',
  './scan.js?v=3.11',
  './plan.js?v=3.11',
  './plan.css?v=3.11',
  './vendor/patrick-hand/patrick-hand-latin-400-normal.woff2',
  './schrift.js?v=3.11',
  './calc.js?v=3.11',
  './calc2.js?v=3.11',
  './music.js?v=3.11',
  './music2.js?v=3.11',
  './music3.js?v=3.11',
  './mathsprint.js?v=3.11',
  './geo-data.js?v=3.11',
  './quizarten.js?v=3.11',
  './faecher.js?v=3.11',
  './lernspiele.js?v=3.11',
  './faecher2.js?v=3.11',
  './englisch2.js?v=3.11',
  './chemie.js?v=3.11',
  './chemie2.js?v=3.11',
  './bio2.js?v=3.11',
  './bio3.js?v=3.11',
  './mathe3.js?v=3.11',
  './mathe4.js?v=3.11',
  './deutsch3.js?v=3.11',
  './faecher3.js?v=3.11',
  './physik.js?v=3.11',
  './faecher4.js?v=3.11',
  './faecher5.js?v=3.11',
  './faecher6.js?v=3.11',
  './faecher7.js?v=3.11',
  './sprachen.js?v=3.11',
  './latein2.js?v=3.11',
  './englisch3.js?v=3.11',
  './deutsch4.js?v=3.11',
  './franzoesisch2.js?v=3.11',
  './spanisch2.js?v=3.11',
  './sprachen.css?v=3.11',
  './insta.js?v=3.11',
  './werkzeug.js?v=3.11',
  './mathe5.js?v=3.11',
  './mathe6.js?v=3.11',
  './physik2.js?v=3.11',
  './info2.js?v=3.11',
  './chemie3.js?v=3.11',
  './bio4.js?v=3.11',
  './labor.css?v=3.11',
  './spiele.js?v=3.11',
  './arcade.js?v=3.11',
  './cooldown.js?v=3.11',
  './vorschau.js?v=3.11',
  './geo-world.js?v=3.11',
  './geo.js?v=3.11',
  './geo2.js?v=3.11',
  './bausteine8.js?v=3.11',
  './geo3.js?v=3.11',
  './geschichte8.js?v=3.11',
  './religion8.js?v=3.11',
  './politik8.js?v=3.11',
  './kunst8.js?v=3.11',
  './musik8.js?v=3.11',
  './fragen2.js?v=3.11',
  './geo-maps.js?v=3.11',
  './mascot.js?v=3.11',
  './flix2.js?v=3.11',
  './karten.js?v=3.11',
  './tages.js?v=3.11',
  './retention.js?v=3.11',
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
