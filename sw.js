// Service Worker: Offline-Nutzung und Benachrichtigungen
// Bei jeder neuen Version die Nummer erhöhen, dann wird der alte Speicher gelöscht.
const VERSION = 'v3.12';
const CACHE = `schulplaner-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './styles.css?v=3.12',
  './schrift.css?v=3.12',
  './look.css?v=3.12',
  './faecher8.css?v=3.12',
  './lernen.css?v=3.12',
  './spiele.css?v=3.12',
  './heute.css?v=3.12',
  './config.js?v=3.12',
  './icons.js?v=3.12',
  './ferien-data.js?v=3.12',
  './heute.js?v=3.12',
  './app.js?v=3.12',
  './scan.js?v=3.12',
  './plan.js?v=3.12',
  './plan.css?v=3.12',
  './vendor/patrick-hand/patrick-hand-latin-400-normal.woff2',
  './schrift.js?v=3.12',
  './rechner.js?v=3.12',
  './rechner.css?v=3.12',
  './calc.js?v=3.12',
  './calc2.js?v=3.12',
  './music.js?v=3.12',
  './music2.js?v=3.12',
  './music3.js?v=3.12',
  './mathsprint.js?v=3.12',
  './geo-data.js?v=3.12',
  './quizarten.js?v=3.12',
  './faecher.js?v=3.12',
  './lernspiele.js?v=3.12',
  './faecher2.js?v=3.12',
  './englisch2.js?v=3.12',
  './chemie.js?v=3.12',
  './chemie2.js?v=3.12',
  './bio2.js?v=3.12',
  './bio3.js?v=3.12',
  './mathe3.js?v=3.12',
  './mathe4.js?v=3.12',
  './deutsch3.js?v=3.12',
  './faecher3.js?v=3.12',
  './physik.js?v=3.12',
  './faecher4.js?v=3.12',
  './faecher5.js?v=3.12',
  './faecher6.js?v=3.12',
  './faecher7.js?v=3.12',
  './sprachen.js?v=3.12',
  './latein2.js?v=3.12',
  './englisch3.js?v=3.12',
  './deutsch4.js?v=3.12',
  './franzoesisch2.js?v=3.12',
  './spanisch2.js?v=3.12',
  './sprachen.css?v=3.12',
  './insta.js?v=3.12',
  './werkzeug.js?v=3.12',
  './mathe5.js?v=3.12',
  './mathe6.js?v=3.12',
  './physik2.js?v=3.12',
  './info2.js?v=3.12',
  './chemie3.js?v=3.12',
  './bio4.js?v=3.12',
  './labor.css?v=3.12',
  './spiele.js?v=3.12',
  './arcade.js?v=3.12',
  './cooldown.js?v=3.12',
  './vorschau.js?v=3.12',
  './geo-world.js?v=3.12',
  './geo.js?v=3.12',
  './geo2.js?v=3.12',
  './bausteine8.js?v=3.12',
  './geo3.js?v=3.12',
  './geschichte8.js?v=3.12',
  './religion8.js?v=3.12',
  './politik8.js?v=3.12',
  './kunst8.js?v=3.12',
  './musik8.js?v=3.12',
  './fragen2.js?v=3.12',
  './geo-maps.js?v=3.12',
  './mascot.js?v=3.12',
  './flix2.js?v=3.12',
  './karten.js?v=3.12',
  './tages.js?v=3.12',
  './retention.js?v=3.12',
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
