// Service Worker: Offline-Nutzung und Benachrichtigungen
// Bei jeder neuen Version die Nummer erhöhen, dann wird der alte Speicher gelöscht.
const VERSION = 'v3.00';
const CACHE = `schulplaner-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './styles.css?v=3.00',
  './lernen.css?v=3.00',
  './config.js?v=3.00',
  './app.js?v=3.00',
  './calc.js?v=3.00',
  './calc2.js?v=3.00',
  './music.js?v=3.00',
  './music2.js?v=3.00',
  './music3.js?v=3.00',
  './mathsprint.js?v=3.00',
  './geo-data.js?v=3.00',
  './quizarten.js?v=3.00',
  './faecher.js?v=3.00',
  './lernspiele.js?v=3.00',
  './faecher2.js?v=3.00',
  './englisch2.js?v=3.00',
  './chemie.js?v=3.00',
  './chemie2.js?v=3.00',
  './bio2.js?v=3.00',
  './bio3.js?v=3.00',
  './mathe3.js?v=3.00',
  './mathe4.js?v=3.00',
  './deutsch3.js?v=3.00',
  './faecher3.js?v=3.00',
  './physik.js?v=3.00',
  './faecher4.js?v=3.00',
  './faecher5.js?v=3.00',
  './faecher6.js?v=3.00',
  './faecher7.js?v=3.00',
  './spiele.js?v=3.00',
  './geo-world.js?v=3.00',
  './geo.js?v=3.00',
  './geo2.js?v=3.00',
  './mascot.js?v=3.00',
  './flix2.js?v=3.00',
  './karten.js?v=3.00',
  './tages.js?v=3.00',
  './retention.js?v=3.00',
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
  if (url.origin !== location.origin) return; // fremde Dienste (z. B. Ferien) nicht anfassen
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
