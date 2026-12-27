# Systemarchitektur NextClassmate

Stand 27. Dezember 2026 · Version 12.2, aus dem Quellcode gelesen

NextClassmate ist eine statische Web-App ohne eigenen Anwendungsserver. Rechenarbeit und Daten liegen auf dem Gerät. Supabase übernimmt Anmeldung, Postgres-Datenbank und Zugriffsschutz für alle, die ein Konto haben.

## Systemkontext

Zwei Gruppen nutzen das System, und der Browser ruft drei fremde Dienste direkt auf. Ohne Konto werden Schuldaten wie Plan und Noten nicht an Supabase übertragen.

```mermaid
flowchart LR
  S["Schülerinnen und Schüler"] --> APP
  B["Betreiber"] --> ADM
  subgraph NC["NextClassmate (eigener Code)"]
    APP["Web-App (PWA)<br/>läuft im Browser, auch offline"]
    ADM["Admin-Board"]
  end
  APP -->|Koordinaten| OM["Open-Meteo<br/>Wetter und Ortssuche"]
  APP -->|neue Version?| GH["GitHub Pages<br/>liefert alle Dateien aus"]
  APP -->|Konto, Berichte| SB["Supabase (EU, Irland)<br/>Anmeldung, Postgres, Serverfunktionen"]
  ADM -->|Zahlen abrufen| SB
```

Push-Nachrichten an den Betreiber laufen zusätzlich über den Push-Dienst seines Browsers. Schülerinnen und Schüler unter 16 bekommen kein Konto. Das Alter geben sie selbst an, es wird nicht geprüft.

## Komponenten

Der größte Teil des Systems ist JavaScript im Browser. Auf dem Server gibt es Tabellen, Datenbankfunktionen und zwei kleine Edge Functions.

```mermaid
flowchart LR
  subgraph G["Browser auf dem Gerät"]
    UI["Oberfläche<br/>Heute, Lernen, Plan, Tools"]
    K["Kern (app.js)<br/>Zustand, Navigation, Noten, Speichern"]
    L["Lernmodule<br/>Lernzettel, Übungen, Quiz, Rechner"]
    LS[("localStorage<br/>App-Daten, Token, Einstellungen")]
    A["Konto und Abgleich"]
    SW["Service Worker mit Cache"]
    UI --> K
    UI --> L
    K --> LS
    K --> A
  end
  subgraph SB["Supabase"]
    AU["Auth"]
    API["Daten-API (REST)"]
    PG[("Postgres<br/>Zeilenregeln, Funktionen, Zeitaufträge")]
    API --> PG
  end
  A -->|Passwort, Refresh-Token| AU
  A -->|Bearer-Token| API
  SW -->|Dateien| GH["GitHub Pages"]
```

| Komponente | Aufgabe | Technik und Ort im Code |
| --- | --- | --- |
| Oberfläche | Seiten für Heute, Lernen, Plan und Tools | HTML und CSS, `index.html`, `heute.js`, `plan.js` |
| Kern | Zustand, Navigation, Notenberechnung, Speichern | JavaScript ohne Framework, `app.js` |
| Lernmodule | 543 Lernzettel, Übungen, Quiz, Karteikarten | Markdown in `wissen/`, `wissen.js`, je Fach eigene Dateien |
| Texterkennung | Stundenplan und Vokabeln aus Fotos lesen | Tesseract als WebAssembly auf dem Gerät, `scan.js` |
| Formeln und Rechnen | Formeln setzen, Ausdrücke und Graphen berechnen | KaTeX und math.js, beide lokal in `vendor/` |
| Konto und Abgleich | Anmeldung, Token, Synchronisierung | `fetch` ohne Supabase-Bibliothek, `app.js`, `anmeldung.js` |
| Service Worker | Offline-Betrieb und Versionswechsel | `sw.js` |
| Supabase Auth | Passwörter prüfen, Token ausstellen | Dienst von Supabase |
| Postgres | Konten, App-Daten, Bestenliste, Ereignisse | `supabase/*.sql` |
| Edge Function `admin-push` | Push-Nachrichten an den Betreiber | Deno, alle 5 Minuten von der Datenbank angestoßen |
| Edge Function `melde-mail` | E-Mail bei gemeldeten Klassenbeiträgen | Deno und Resend, gehört zur ausgeblendeten Klasse |
| Admin-Board | Nutzung, Feedback und Fehler ansehen | `admin/`, nur für ein festgelegtes Konto |
| Alte Adresse | Weiterleitung und ältere installierte Apps | eigenes Repository mit eigenem Service Worker |

## Architekturprinzipien

Die Prinzipien sind aus dem Code und seinen Kommentaren abgeleitet.

- **Zuerst das Gerät:** Jede Änderung wird sofort lokal gespeichert. Das Netz ist eine Ergänzung, keine Voraussetzung.
- **So wenig Server wie möglich:** Was der Browser kann, macht der Browser. Es gibt keinen eigenen Server zu betreiben.
- **Der Server vertraut dem Client nicht:** Wer etwas lesen darf, entscheidet die Datenbank und nicht die App.
- **Wenig Daten:** Die Anmeldung kommt ohne E-Mail-Adresse aus. Fotos bleiben auf dem Gerät. Die Nutzungsstatistik braucht eine Zustimmung.
- **Keine fremden Skripte:** Alle Bibliotheken und Schriften liegen im eigenen Repository.
- **Kein Build-Schritt:** Der Quellcode ist genau das, was der Browser lädt.

## Entscheidungen und ihr Preis

Fast jede Entscheidung spart Betrieb und Kosten und verschiebt dafür Verantwortung in den Browser oder in die Datenbankregeln.

| Entscheidung | Nutzen | Preis |
| --- | --- | --- |
| Statische Seite auf GitHub Pages | Kein Server zu warten, einfache Veröffentlichung | Keine eigenen HTTP-Header, keine HttpOnly-Cookies |
| Supabase für Anmeldung und Datenbank | Geprüfte Anmeldung und Postgres aus einer Hand | Abhängigkeit von einem Anbieter, Regeln müssen exakt stimmen |
| Browser spricht direkt mit der Datenbank-API | Keine Zwischenschicht | Zeilenregeln sind die entscheidende Schranke |
| Ein JSON-Dokument pro Konto | Einfacher Abgleich, gleiche Form lokal und auf dem Server | Kein Zusammenführen einzelner Änderungen |
| Benutzername statt E-Mail | Weniger personenbezogene Daten | Passwort lässt sich nur mit dem Notfall-Code zurücksetzen |
| Token im localStorage | Funktioniert ohne eigenen Server, Anmeldung bleibt erhalten | Eingeschleuster Code könnte die Token lesen |
| JavaScript ohne Framework und Build | Wenig Abhängigkeiten, direkt lesbar | 108 einzelne Skripte teilen sich einen globalen Namensraum |

## Authentifizierung

Supabase Auth prüft das Passwort und stellt Token aus. Die Datenbank leitet daraus bei jedem Zugriff ab, wem eine Zeile gehört.

```mermaid
sequenceDiagram
  actor P as Person
  participant A as App im Browser
  participant U as Supabase Auth
  participant D as API und Postgres
  P->>A: Name und Passwort
  A->>U: Passwort prüfen
  U-->>A: Access- und Refresh-Token
  Note over A: Token im localStorage
  A->>D: eigene Daten, Bearer-Token
  Note over D: Token gültig?<br/>Regel je Zeile: auth.uid() = user_id
  D-->>A: nur die eigene Zeile
  Note over A: Token läuft bald ab (1 Stunde)
  A->>U: Refresh-Token
  U-->>A: neue Token
```

Aus dem Benutzernamen bildet die App intern eine technische Adresse, weil Supabase eine E-Mail erwartet. Eine echte E-Mail-Adresse wird nicht abgefragt.

### Nutzer-ID in der Adresse

Die Nutzer-ID im Query-Parameter ist nur ein Filter und gibt keinen Zugriff. Sie steht an zwei Stellen: beim Laden der App-Daten und beim Speichern des Notfall-Codes.

Die Regeln in `supabase/setup.sql` vergleichen jede Zeile mit `auth.uid()` aus dem geprüften Token. Datenbankfunktionen für das eigene Konto nehmen keine Nutzer-ID entgegen.

### Token im localStorage

Das Risiko ist eingeschleuster Code (XSS), denn Skripte auf der Seite können den localStorage lesen. Eine Content-Security-Policy in der App erlaubt nur eigene Skripte und keinen Inline-Code.

HttpOnly-Cookies wären gegen das Auslesen stärker. Sie bräuchten einen eigenen Server vor Supabase und eine eigene Domain. Der localStorage ist damit ein bewusster Kompromiss der statischen Seite.

### Passwort vergessen

1. Beim Anlegen des Kontos erzeugt die App einen Notfall-Code mit 16 Zeichen und zeigt ihn an.
2. Auf dem Server liegt nur sein SHA-256-Hash.
3. Eine Datenbankfunktion prüft den Code und setzt das neue Passwort. Der Code ist danach verbraucht.
4. Alle bestehenden Sitzungen des Kontos werden beendet.
5. Pro Benutzername sind höchstens 5 falsche Codes in der Stunde möglich.

### Abmelden

Abmelden beendet die Sitzung auf dem Server. Auf Wunsch löscht die App dabei auch die Daten auf dem Gerät. In fremden Rahmen starten App und Admin-Board nicht, das schützt vor untergeschobenen Klicks.

## Datenhaltung

Das Gerät ist der erste Speicherort. Mit Konto liegt eine Kopie als ein JSON-Dokument in der Tabelle `planner`, höchstens 5 MB pro Konto.

```mermaid
sequenceDiagram
  participant A as App, Gerät A
  participant L as localStorage A
  participant S as Supabase
  participant B as App, Gerät B
  A->>L: Änderung speichern
  Note over A: 2 Sekunden warten
  A->>S: ganzes JSON hochladen
  S-->>A: gespeichert
  B->>S: beim Öffnen: Stand holen
  S-->>B: JSON und Zeitstempel
  Note over B: neuer Stand: übernehmen
  opt B hat selbst noch offene Änderungen
    B->>S: überschreibt das ganze JSON
  end
```

Beim Anmelden fragt die App nach, falls Gerät und Konto verschiedene Daten haben. Im laufenden Betrieb gibt es keine Konfliktprüfung: Sind auf zwei Geräten gleichzeitig Änderungen offen, bleibt nur der letzte Upload.

| Speicherort | Inhalt | Lebensdauer |
| --- | --- | --- |
| localStorage | App-Daten, Token, Einstellungen, Zwischenstände | Bis zum Löschen der Browserdaten |
| Cache des Service Workers | App-Dateien und Lernzettel | Bis zur nächsten Version |
| `profiles` | Benutzername, Hash des Notfall-Codes | Bis zur Kontolöschung |
| `planner` | App-Daten des Kontos | Bis zur Kontolöschung |
| `game_scores` | Bestwerte pro Spiel und Konto | Bis zur Kontolöschung |
| `app_events` | Statistik, Feedback, Abstürze | 12 Monate, gelöscht wird bei neuen Einträgen |

**Ohne Netz** startet die App aus dem Cache und arbeitet mit den lokalen Daten weiter. Auch bei langsamem Netz wartet sie höchstens 1,2 Sekunden, wenn eine Kopie da ist. Offene Änderungen lädt sie hoch, sobald die Verbindung zurück ist.

## Datensharing

Zwischen Nutzern wird heute nur die Bestenliste geteilt. Sie zeigt Angemeldeten den Benutzernamen und den Bestwert der zehn Besten je Spiel.

| Daten | Wer sie sehen kann | Weg |
| --- | --- | --- |
| Plan, Aufgaben, Noten, Karten | Das eigene Konto; der Betreiber technisch über die Datenbank | Tabelle `planner` |
| Bestwerte in Spielen | Andere Angemeldete, sobald man in den Top 10 ist | Funktion `game_top` |
| Nutzungsstatistik, nur nach Zustimmung | Betreiber | Funktion `log_events`, zufällige Gerätenummer |
| Absturzberichte ab 16 | Betreiber | Funktion `log_events`, ohne Zustimmung nur mit einer Sitzungsnummer |
| Koordinaten für das Wetter | Open-Meteo | Direkter Aufruf, ohne eigenen Ort die Landeshauptstadt |
| IP-Adresse und technische Zugriffsdaten | GitHub, Supabase, Open-Meteo | Entsteht bei jedem Aufruf |

Die App-Daten sind auf dem Transportweg verschlüsselt, aber nicht Ende zu Ende.

**Klasse und Chat** sind im Code vorhanden und mit `MIT_KLASSE = false` ausgeblendet. Der Entwurf sieht einen Klassencode mit 6 Zeichen vor. Alle Zugriffe laufen über Funktionen, die die Mitgliedschaft prüfen, nicht direkt über die Tabellen.
