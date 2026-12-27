// Service Worker: Offline-Nutzung und Benachrichtigungen
// Bei jeder neuen Version die Nummer erhöhen, dann wird der alte Speicher gelöscht.
const VERSION = 'v12.21';
const CACHE = `schulplaner-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './boot.js?v=12.21',
  './styles.css?v=12.21',
  './schrift.css?v=12.21',
  './look.css?v=12.21',
  './sprachen.css?v=12.21',
  './plan.css?v=12.21',
  './faecher8.css?v=12.21',
  './labor.css?v=12.21',
  './lernen.css?v=12.21',
  './spiele.css?v=12.21',
  './heute.css?v=12.21',
  './rechner.css?v=12.21',
  './neu.css?v=12.21',
  './wissen.css?v=12.21',
  './ansicht.css?v=12.21',
  './chat.css?v=12.21',
  './system.css?v=12.21',
  './tag.css?v=12.21',
  './heute-bilder.css?v=12.21',
  './ki.css?v=12.21',
  './premium.css?v=12.21',
  './noten-plus.css?v=12.21',
  './landschaft.css?v=12.21',
  './farben.css?v=12.21',
  './lerntyp.css?v=12.21',
  './schnell.css?v=12.21',
  './abend.css?v=12.21',
  './premium-lernen.css?v=12.21',
  './lernplan.css?v=12.21',
  './netz.css?v=12.21',
  './nico-sagt.css?v=12.21',
  './tablet.css?v=12.21',
  './anmeldung.css?v=12.21',
  './config.js?v=12.21',
  './icons.js?v=12.21',
  './namen.js?v=12.21',
  './nico.js?v=12.21',
  './nico-sagt.js?v=12.21',
  './netz.js?v=12.21',
  './ferien-data.js?v=12.21',
  './heute.js?v=12.21',
  './tag.js?v=12.21',
  './heft.js?v=12.21',
  './bilder.js?v=12.21',
  './heute-bilder.js?v=12.21',
  './system.js?v=12.21',
  './woche.js?v=12.21',
  './fokus-optik.js?v=12.21',
  './fokus.js?v=12.21',
  './chat.js?v=12.21',
  './farben.js?v=12.21',
  './app.js?v=12.21',
  './wissen-lesen.js?v=12.21',
  './wissen.js?v=12.21',
  './scan.js?v=12.21',
  './plan.js?v=12.21',
  './schrift.js?v=12.21',
  './schrift-goodnotes.js?v=12.21',
  './rechner.js?v=12.21',
  './calc.js?v=12.21',
  './calc2.js?v=12.21',
  './rechner2.js?v=12.21',
  './rechner3.js?v=12.21',
  './music.js?v=12.21',
  './music2.js?v=12.21',
  './music3.js?v=12.21',
  './mathsprint.js?v=12.21',
  './geo-data.js?v=12.21',
  './quizarten.js?v=12.21',
  './faecher.js?v=12.21',
  './lernspiele.js?v=12.21',
  './faecher2.js?v=12.21',
  './englisch2.js?v=12.21',
  './chemie.js?v=12.21',
  './chemie2.js?v=12.21',
  './bio2.js?v=12.21',
  './bio3.js?v=12.21',
  './mathe3.js?v=12.21',
  './mathe4.js?v=12.21',
  './deutsch3.js?v=12.21',
  './faecher3.js?v=12.21',
  './physik.js?v=12.21',
  './faecher4.js?v=12.21',
  './faecher5.js?v=12.21',
  './faecher6.js?v=12.21',
  './faecher7.js?v=12.21',
  './sprachen.js?v=12.21',
  './latein2.js?v=12.21',
  './englisch3.js?v=12.21',
  './deutsch4.js?v=12.21',
  './franzoesisch2.js?v=12.21',
  './spanisch2.js?v=12.21',
  './insta.js?v=12.21',
  './werkzeug.js?v=12.21',
  './mathe5.js?v=12.21',
  './mathe6.js?v=12.21',
  './physik2.js?v=12.21',
  './info2.js?v=12.21',
  './chemie3.js?v=12.21',
  './bio4.js?v=12.21',
  './spiele.js?v=12.21',
  './arcade.js?v=12.21',
  './schlange.js?v=12.21',
  './brett.js?v=12.21',
  './cooldown.js?v=12.21',
  './vorschau.js?v=12.21',
  './geo-world.js?v=12.21',
  './geo.js?v=12.21',
  './geo2.js?v=12.21',
  './bausteine8.js?v=12.21',
  './geo3.js?v=12.21',
  './geschichte8.js?v=12.21',
  './religion8.js?v=12.21',
  './politik8.js?v=12.21',
  './kunst8.js?v=12.21',
  './musik8.js?v=12.21',
  './fragen2.js?v=12.21',
  './mascot.js?v=12.21',
  './karten.js?v=12.21',
  './tages.js?v=12.21',
  './anmeldung-karte.js?v=12.21',
  './anmeldung.js?v=12.21',
  './retention.js?v=12.21',
  './entdecken.js?v=12.21',
  './themen.js?v=12.21',
  './dran.js?v=12.21',
  './hilfe.js?v=12.21',
  './kacheln.js?v=12.21',
  './profil.js?v=12.21',
  './lerntyp.js?v=12.21',
  './schnell.js?v=12.21',
  './abend.js?v=12.21',
  './lernplan.js?v=12.21',
  './lernplan-seite.js?v=12.21',
  './lernplan-neu.js?v=12.21',
  './lernplan-push.js?v=12.21',
  './lernplan-runde.js?v=12.21',
  './rekorde.js?v=12.21',
  './spick.js?v=12.21',
  './ki.js?v=12.21',
  './landschaft-welten.js?v=12.21',
  './landschaft.js?v=12.21',
  './premium.js?v=12.21',
  './nachhilfe.js?v=12.21',
  './noten-plus.js?v=12.21',
  './noten-bericht.js?v=12.21',
  './wissen/index.json?v=12.21',
  './wissen/astronomie.md?v=12.21',
  './wissen/bio.md?v=12.21',
  './wissen/chemie.md?v=12.21',
  './wissen/deutsch.md?v=12.21',
  './wissen/englisch.md?v=12.21',
  './wissen/ernaehrung.md?v=12.21',
  './wissen/franzoesisch.md?v=12.21',
  './wissen/geo.md?v=12.21',
  './wissen/geschichte.md?v=12.21',
  './wissen/informatik.md?v=12.21',
  './wissen/italienisch.md?v=12.21',
  './wissen/kunst.md?v=12.21',
  './wissen/latein.md?v=12.21',
  './wissen/lernen.md?v=12.21',
  './wissen/mathe.md?v=12.21',
  './wissen/music.md?v=12.21',
  './wissen/paedagogik.md?v=12.21',
  './wissen/philosophie.md?v=12.21',
  './wissen/physik.md?v=12.21',
  './wissen/politik.md?v=12.21',
  './wissen/psychologie.md?v=12.21',
  './wissen/religion.md?v=12.21',
  './wissen/russisch.md?v=12.21',
  './wissen/spanisch.md?v=12.21',
  './wissen/sport.md?v=12.21',
  './wissen/technik.md?v=12.21',
  './wissen/theater.md?v=12.21',
  './wissen/wirtschaft.md?v=12.21',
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
  './img/nico/gross/fokus-p.webp',
  './img/nico/gross/fokus.webp',
  './img/nico/gross/jubelt-p.webp',
  './img/nico/gross/jubelt.webp',
  './img/nico/gross/schlaeft-p.webp',
  './img/nico/gross/schlaeft.webp',
  './img/nico/gross/zeigt-p.webp',
  './img/nico/gross/zeigt.webp',
  './img/marke/landschaft.webp',
  './img/marke/moldoc-bericht.webp',
  './img/marke/moldoc-dunkel.webp',
  './img/marke/moldoc-hell.webp',
  './img/fokus/berge-breit-tiefe.webp',
  './img/fokus/berge-breit.webp',
  './img/fokus/berge-klein.webp',
  './img/fokus/berge-tiefe.webp',
  './img/fokus/berge.webp',
  './img/fokus/finster-klein.webp',
  './img/fokus/meer-breit.webp',
  './img/fokus/meer-klein.webp',
  './img/fokus/meer.webp',
  './img/fokus/polarlicht.webp',
  './img/fokus/regen-breit.webp',
  './img/fokus/regen-klein.webp',
  './img/fokus/regen.webp',
  './vendor/fonts/bericht-400.ttf',
  './vendor/fonts/bericht-700.ttf',
  './vendor/fonts/bodoni-moda.woff2',
  './vendor/fonts/bodoni-tag-ext.woff2',
  './vendor/fonts/bodoni-tag.woff2',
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
  './umzug.js?v=1',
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

// Erinnerung an den Lernplan (lernplan-push.js). Die Nachricht vom Server ist leer: Was heute dran ist, liegt nur hier auf dem Gerät
self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    const jetzt = new Date(), tag = [jetzt.getFullYear(), jetzt.getMonth() + 1, jetzt.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    let titel = 'Dein Lernplan wartet', text = 'Schau nach, was heute dran ist.';
    try {
      const plan = await (await (await caches.open('nc-lernplan')).match('./lernplan-heute.json')).json(), h = plan[tag];
      if (h && h.min) { titel = jetzt.getHours() < 18 ? `Heute ${h.min} Minuten lernen` : `Noch ${h.min} Minuten offen`; text = h.text; }
      else if (h) { titel = 'Für heute geschafft'; text = 'Alles abgehakt.'; }
    } catch (err) { /* kein Plan gespeichert: der allgemeine Text reicht */ }
    await self.registration.showNotification(titel, { body: text, tag: 'lernplan', icon: './icons/blau-192.png', badge: './icons/nc-badge-96.png', data: { url: './#lernplan' } });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data && e.notification.data.url ? e.notification.data.url : './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
