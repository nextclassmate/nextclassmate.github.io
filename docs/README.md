# Dokumentation

[**Systemarchitektur**](architektur.md) beschreibt, wie NextClassmate aufgebaut ist:

- [Systemkontext](architektur.md#systemkontext): Wer nutzt die App, und mit welchen Diensten spricht sie?
- [Komponenten](architektur.md#komponenten): Alle Bausteine und wo sie im Code stehen
- [Architekturprinzipien](architektur.md#architekturprinzipien)
- [Entscheidungen und ihr Preis](architektur.md#entscheidungen-und-ihr-preis)
- [Authentifizierung](architektur.md#authentifizierung): Anmeldung, Token und Nutzer-ID
- [Datenhaltung](architektur.md#datenhaltung): Speichern, Abgleich und Offline-Betrieb
- [Datensharing](architektur.md#datensharing): Wer welche Daten sehen kann

## Mitarbeiten

1. Lokal starten: `python3 -m http.server 8000`, dann `http://localhost:8000` öffnen.
2. Änderungen auf einem eigenen Branch machen und einen Pull Request gegen `main` öffnen.
3. Was in `main` landet, veröffentlicht GitHub Pages automatisch.

Versionsnummer, Lernzettel und weitere Regeln stehen in der [README](../README.md). Das Format der Lernzettel steht in [`wissen/FORMAT.md`](../wissen/FORMAT.md).
