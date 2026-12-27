// Service Worker: Offline-Nutzung und Benachrichtigungen
// Bei jeder neuen Version die Nummer erhöhen, dann wird der alte Speicher gelöscht.
const VERSION = 'v12.22';
const CACHE = `schulplaner-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './boot.js?v=12.22',
  './styles.css?v=12.22',
  './schrift.css?v=12.22',
  './look.css?v=12.22',
  './sprachen.css?v=12.22',
  './plan.css?v=12.22',
  './faecher8.css?v=12.22',
  './labor.css?v=12.22',
  './lernen.css?v=12.22',
  './spiele.css?v=12.22',
  './heute.css?v=12.22',
  './rechner.css?v=12.22',
  './neu.css?v=12.22',
  './wissen.css?v=12.22',
  './ansicht.css?v=12.22',
  './chat.css?v=12.22',
  './system.css?v=12.22',
  './tag.css?v=12.22',
  './heute-bilder.css?v=12.22',
  './ki.css?v=12.22',
  './premium.css?v=12.22',
  './noten-plus.css?v=12.22',
  './landschaft.css?v=12.22',
  './farben.css?v=12.22',
  './lerntyp.css?v=12.22',
  './schnell.css?v=12.22',
  './abend.css?v=12.22',
  './premium-lernen.css?v=12.22',
  './lernplan.css?v=12.22',
  './netz.css?v=12.22',
  './nico-sagt.css?v=12.22',
  './tablet.css?v=12.22',
  './anmeldung.css?v=12.22',
  './config.js?v=12.22',
  './icons.js?v=12.22',
  './namen.js?v=12.22',
  './nico.js?v=12.22',
  './nico-sagt.js?v=12.22',
  './netz.js?v=12.22',
  './ferien-data.js?v=12.22',
  './heute.js?v=12.22',
  './tag.js?v=12.22',
  './heft.js?v=12.22',
  './bilder.js?v=12.22',
  './heute-bilder.js?v=12.22',
  './system.js?v=12.22',
  './woche.js?v=12.22',
  './fokus-optik.js?v=12.22',
  './fokus.js?v=12.22',
  './chat.js?v=12.22',
  './farben.js?v=12.22',
  './app.js?v=12.22',
  './wissen-lesen.js?v=12.22',
  './wissen.js?v=12.22',
  './scan.js?v=12.22',
  './plan.js?v=12.22',
  './schrift.js?v=12.22',
  './schrift-goodnotes.js?v=12.22',
  './rechner.js?v=12.22',
  './calc.js?v=12.22',
  './calc2.js?v=12.22',
  './rechner2.js?v=12.22',
  './rechner3.js?v=12.22',
  './music.js?v=12.22',
  './music2.js?v=12.22',
  './music3.js?v=12.22',
  './mathsprint.js?v=12.22',
  './geo-data.js?v=12.22',
  './quizarten.js?v=12.22',
  './faecher.js?v=12.22',
  './lernspiele.js?v=12.22',
  './faecher2.js?v=12.22',
  './englisch2.js?v=12.22',
  './chemie.js?v=12.22',
  './chemie2.js?v=12.22',
  './bio2.js?v=12.22',
  './bio3.js?v=12.22',
  './mathe3.js?v=12.22',
  './mathe4.js?v=12.22',
  './deutsch3.js?v=12.22',
  './faecher3.js?v=12.22',
  './physik.js?v=12.22',
  './faecher4.js?v=12.22',
  './faecher5.js?v=12.22',
  './faecher6.js?v=12.22',
  './faecher7.js?v=12.22',
  './sprachen.js?v=12.22',
  './latein2.js?v=12.22',
  './englisch3.js?v=12.22',
  './deutsch4.js?v=12.22',
  './franzoesisch2.js?v=12.22',
  './spanisch2.js?v=12.22',
  './insta.js?v=12.22',
  './werkzeug.js?v=12.22',
  './mathe5.js?v=12.22',
  './mathe6.js?v=12.22',
  './physik2.js?v=12.22',
  './info2.js?v=12.22',
  './chemie3.js?v=12.22',
  './bio4.js?v=12.22',
  './spiele.js?v=12.22',
  './arcade.js?v=12.22',
  './schlange.js?v=12.22',
  './brett.js?v=12.22',
  './cooldown.js?v=12.22',
  './vorschau.js?v=12.22',
  './geo-world.js?v=12.22',
  './geo.js?v=12.22',
  './geo2.js?v=12.22',
  './bausteine8.js?v=12.22',
  './geo3.js?v=12.22',
  './geschichte8.js?v=12.22',
  './religion8.js?v=12.22',
  './politik8.js?v=12.22',
  './kunst8.js?v=12.22',
  './musik8.js?v=12.22',
  './fragen2.js?v=12.22',
  './mascot.js?v=12.22',
  './karten.js?v=12.22',
  './tages.js?v=12.22',
  './anmeldung-karte.js?v=12.22',
  './anmeldung.js?v=12.22',
  './retention.js?v=12.22',
  './entdecken.js?v=12.22',
  './themen.js?v=12.22',
  './dran.js?v=12.22',
  './hilfe.js?v=12.22',
  './kacheln.js?v=12.22',
  './profil.js?v=12.22',
  './lerntyp.js?v=12.22',
  './schnell.js?v=12.22',
  './abend.js?v=12.22',
  './lernplan.js?v=12.22',
  './lernplan-seite.js?v=12.22',
  './lernplan-neu.js?v=12.22',
  './lernplan-push.js?v=12.22',
  './lernplan-runde.js?v=12.22',
  './rekorde.js?v=12.22',
  './spick.js?v=12.22',
  './ki.js?v=12.22',
  './landschaft-welten.js?v=12.22',
  './landschaft.js?v=12.22',
  './premium.js?v=12.22',
  './nachhilfe.js?v=12.22',
  './noten-plus.js?v=12.22',
  './noten-bericht.js?v=12.22',
  './wissen/index.json?v=12.22',
  './wissen/astronomie.md?v=12.22',
  './wissen/bio.md?v=12.22',
  './wissen/chemie.md?v=12.22',
  './wissen/deutsch.md?v=12.22',
  './wissen/englisch.md?v=12.22',
  './wissen/ernaehrung.md?v=12.22',
  './wissen/franzoesisch.md?v=12.22',
  './wissen/geo.md?v=12.22',
  './wissen/geschichte.md?v=12.22',
  './wissen/informatik.md?v=12.22',
  './wissen/italienisch.md?v=12.22',
  './wissen/kunst.md?v=12.22',
  './wissen/latein.md?v=12.22',
  './wissen/lernen.md?v=12.22',
  './wissen/mathe.md?v=12.22',
  './wissen/music.md?v=12.22',
  './wissen/paedagogik.md?v=12.22',
  './wissen/philosophie.md?v=12.22',
  './wissen/physik.md?v=12.22',
  './wissen/politik.md?v=12.22',
  './wissen/psychologie.md?v=12.22',
  './wissen/religion.md?v=12.22',
  './wissen/russisch.md?v=12.22',
  './wissen/spanisch.md?v=12.22',
  './wissen/sport.md?v=12.22',
  './wissen/technik.md?v=12.22',
  './wissen/theater.md?v=12.22',
  './wissen/wirtschaft.md?v=12.22',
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
