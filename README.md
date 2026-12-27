# NextClassmate

Lernzettel, Übungen, Karteikarten, Stundenplan und Noten als Web-App (PWA): https://nextclassmate.github.io/

Reines HTML, CSS und JavaScript, kein Build-Schritt. GitHub Pages veröffentlicht den Branch `main` automatisch.

- Neue Version: `node werkzeuge/version.cjs 4.1` trägt die Nummer überall ein und schreibt die Offline-Liste in `sw.js` neu. Ohne neue Nummer sehen Nutzer den alten Stand.
- Lernzettel stehen in `wissen/<fach>.md`, der Aufbau in `wissen/FORMAT.md`. Nach jeder Änderung `node werkzeuge/wissen-pruefen.cjs` laufen lassen, das schreibt auch den Suchindex.
- Logo: Monogramm NC, Vorlage in `icons/nc-logo.svg`. Unter 60 px `nc-klein-96.png` nehmen, dort sind die feinen Linien kräftiger. Geänderte Symbole brauchen einen neuen Dateinamen, sonst bleibt das alte im Browser-Speicher.
- Gestaltung: `neu.css` und `wissen.css` werden zuletzt geladen und gelten für alles.
- `umzug.html` holt gespeicherte Daten von der früheren Adresse. Die Datei muss bleiben, solange dort noch jemand umzieht.
- Admin-Board: `admin/` zeigt Nutzungszahlen, nur für das Konto aus `supabase/admin-board.sql`. Nach Änderungen dort die Nummer `?v=` in `admin/index.html` erhöhen, `version.cjs` fasst sie nicht an. `admin/widget.js` ist die Vorlage für das iPhone-Widget (App Scriptable), das Board setzt den Schlüssel ein. Push-Nachrichten schickt die Edge Function `supabase/functions/admin-push` (bei ihr muss „Verify JWT“ aus sein), angestoßen von pg_cron und pg_net.
- Lernplan: `lernplan.js` (verteilen und abhaken), `lernplan-neu.js` (animierte Eingabe), `lernplan-seite.js` (Übersicht), `lernplan-runde.js` (geführte Lernrunde), `lernplan.css`, `lernplan-push.js` (Kalender und Push). Push braucht `supabase/lernplan-push.sql` und die Edge Function `supabase/functions/lernplan-push` („Verify JWT“ aus), danach `MIT_LERNPUSH` in `config.js` auf `true`.
- Dokumentation: [`docs/`](docs/README.md) mit der Systemarchitektur und Grafiken. Nach größeren Umbauten anpassen.
- Lokal starten: `python3 -m http.server 8000`
- Anmeldung beim ersten Öffnen: `anmeldung.js` (Seiten und Zeichnungen), Schimpfwort-Filter für Namen in `namen.js`.
- Ferientermine stehen in `ferien-data.js` und reichen bis Sommer 2029. Neue Schuljahre von https://www.kmk.org/service/ferienregelung.html ergänzen.
- Nicos Kommentare beim Lernen und bei den Noten: alle Sätze stehen in `nico-sagt.js`, ohne KI und ohne Server. Bei schwachen Noten macht er Mut und nennt nie ein schwaches Fach.
- Fokus-Timer: `fokus-optik.js` bewegt die Bilder mit WebGL2, ohne das stehen sie still und statt der Sonnenfinsternis erscheint ein Ring. Die Naturbilder liegen in `img/fokus`, hoch fürs Handy und `-breit` für den Computer, `-tiefe` ist die Entfernung für den Nebel. Neue Bilder brauchen neue Shader, denn Horizont und Kamera stehen dort fest.
- Vorseite: `info/`. Die Handys zeigen echte Bilder der App mit Beispieldaten aus `info/bild` (804 × 1748, Handyformat 402 × 874 mit 54 px Platz oben). Sieht eine Seite der App anders aus, dort ein neues Bild ablegen. Die flachen Zeichnungen stammen aus `bilder.js` und `kacheln.js` und stehen fest in der Seite.
