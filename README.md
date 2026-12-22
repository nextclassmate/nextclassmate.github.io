# NextClassmate

Stundenplan, Hausaufgaben, Noten und Karteikarten als Web-App (PWA): https://nextclassmate.github.io/

Reines HTML, CSS und JavaScript, kein Build-Schritt. GitHub Pages veröffentlicht den Branch `main` automatisch.

- Neue Version: Nummer in `sw.js` und bei allen `?v=` in `index.html` erhöhen, sonst sehen Nutzer den alten Stand.
- `umzug.html` holt gespeicherte Daten von der früheren Adresse. Die Datei muss bleiben, solange dort noch jemand umzieht.
- Lokal starten: `python3 -m http.server 8000`
