-- NextClassmate: Löschfristen (Datenschutz)
-- Einmal im Supabase "SQL Editor" ausführen (nach klasse.sql). Man kann es gefahrlos mehrmals ausführen.
-- Vorher unter Database → Extensions die Erweiterung "pg_cron" einschalten (oder die erste Zeile macht das).
--
-- Was passiert: Jede Nacht um 3 Uhr löscht der Server automatisch
--   • Meldungen (class_reports), die älter als 90 Tage sind,
--   • Ausfälle und Vertretungen (class_changes), die älter als 30 Tage sind,
--   • Absturzberichte, Statistik und Feedback (app_events), die älter als 12 Monate sind,
--   • Zähler gegen Missbrauch (security_hits) nach 1 Tag, für Namensänderungen nach 30 Tagen.
-- So steht es in der Datenschutzerklärung (Punkt 8).

create extension if not exists pg_cron;

create or replace function public._datenschutz_aufraeumen()
returns void language sql security definer set search_path = '' as $$
  delete from public.class_reports where created_at < now() - interval '90 days';
  delete from public.class_changes where at < now() - interval '30 days';
  delete from public.app_events where at < now() - interval '12 months';
  delete from public.security_hits where at < now() - interval '30 days' or (at < now() - interval '1 day' and key not like 'rename:%');
$$;
revoke all on function public._datenschutz_aufraeumen() from public, anon, authenticated;

-- Alten Auftrag gleichen Namens entfernen, dann neu anlegen
select cron.unschedule(jobid) from cron.job where jobname = 'nextclassmate-loeschfristen';
select cron.schedule('nextclassmate-loeschfristen', '0 3 * * *', 'select public._datenschutz_aufraeumen()');

-- Gleich einmal ausführen
select public._datenschutz_aufraeumen();
