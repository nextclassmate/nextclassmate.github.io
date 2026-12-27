/* NextClassmate – Server-Einstellungen
   Hier kommen die zwei Werte aus Supabase rein (Project Settings → API):
   - supabaseUrl:     "Project URL", z. B. https://abcdefgh.supabase.co
   - supabaseAnonKey: der "anon public" bzw. "publishable" Schlüssel
   Beide dürfen öffentlich sein. NIEMALS den "service_role"/"secret" Schlüssel hier eintragen!
   Solange die Felder leer sind, läuft NextClassmate ohne Konten (Daten nur auf dem Gerät). */
window.KLASSLY_CONFIG = {
  supabaseUrl: 'https://nidludwxirhuhipxrvei.supabase.co',
  supabaseAnonKey: 'sb_publishable_NggnfIckOqUX0oKhQuEQEQ_BFQAqhVA',
  // Instagram-Name ohne @. Leer = kein Hinweis in der App
  instagram: 'nextclassmate',
};
// Ausgeblendete Bereiche. Auf true stellen, dann sind sie wieder da: Gespeicherte Daten bleiben erhalten.
const MIT_KLASSE = false; // Klasse mit Chat und geteilten Hausaufgaben. Vor dem Einschalten den Löschauftrag aus supabase/klasse-loeschen.sql entfernen
const MIT_LOHN = false;   // Münzen, Trophäen, Level und Shop. Ohne sie ist alles frei, was es vorher zu kaufen gab

// Platzhalter für den geplanten KI-Bot: Knopf in der Mitte der Leiste. Auf false stellen, dann ist er weg
const MIT_KI = true;
const KI_AB_NUTZERN = 100; // so viele Nutzer nennt die Ankündigung als Ziel
// Kleine Premium-Zeichen mit „Premium kommt bald“ (premium.js). Auf false stellen, dann sind sie weg
const MIT_PREMIUM = true;
// Auf true stellen, sobald es Premium gibt: Wer Bescheid haben wollte, sieht es dann einmal beim Öffnen der App
const PREMIUM_DA = false;
// Ob dieser Nutzer Premium hat. Zum Ausprobieren gibt es einen Code, hier steht nur seine Prüfsumme (SHA-256).
// Das schützt nur vor neugierigem Antippen: Sobald man Premium kaufen kann, muss der Server prüfen, wer es hat
const PREMIUM_PRUEFSUMME = '3765bcacc488ca5a7bd94e797b4ac157da3d03ff2f77512c7106fe6714ee1e5a';
const hatPremium = () => state.settings.premiumCode === PREMIUM_PRUEFSUMME;

// Tägliche Erinnerung an den Lernplan als Push-Nachricht (lernplan-push.js). Erst auf true stellen, wenn supabase/lernplan-push.sql
// ausgeführt und die Funktion supabase/functions/lernplan-push eingerichtet ist. Bis dahin gibt es die Erinnerungen über den Kalender
const MIT_LERNPUSH = false;
