-- NextClassmate: alte Daten der Klassen-Funktion löschen (Datenschutz, Punkt 8)
-- Einmal im Supabase "SQL Editor" ausführen (nach klasse.sql und spiele.sql). Man kann es gefahrlos mehrmals ausführen.
--
-- Was passiert: Die Klasse ist seit Version 7.0 ausgeblendet. Ab dem 27.01.2027 löscht der Server jede Nacht um 4 Uhr
-- alles, was in Klassen liegt: Klassen, Mitglieder, Beiträge, Antworten, „Hilfreich“, Ausfälle, Meldungen, Spielstände.
-- Dazu die früheren Einladungen (referrals), die nur für die ausgeblendeten Münzen-Belohnungen da waren.
-- Vor dem Datum passiert nichts. So ist es in der App und in der Datenschutzerklärung angekündigt.
--
-- WICHTIG: Bevor die Klasse wieder eingeschaltet wird (MIT_KLASSE in config.js), diesen Auftrag entfernen:
--   select cron.unschedule(jobid) from cron.job where jobname = 'nextclassmate-klasse-loeschen';

create extension if not exists pg_cron;

create or replace function public._klasse_loeschen()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if now() < timestamptz '2027-01-27 00:00:00+01' then return; end if;
  -- Alle anderen Klassen-Tabellen hängen mit "on delete cascade" an public.classes
  delete from public.class_game_scores;
  delete from public.class_reports;
  delete from public.class_helpful;
  delete from public.class_changes;
  delete from public.class_posts;
  delete from public.class_members;
  delete from public.classes;
  delete from public.referrals;
end $$;
revoke all on function public._klasse_loeschen() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'nextclassmate-klasse-loeschen';
select cron.schedule('nextclassmate-klasse-loeschen', '0 4 * * *', 'select public._klasse_loeschen()');

-- Zur Kontrolle: so viele Klassen und Beiträge liegen gerade noch auf dem Server
select (select count(*) from public.classes) as klassen, (select count(*) from public.class_posts) as beitraege;
