-- NextClassmate: tägliche Erinnerung an den Lernplan als Push-Nachricht.
-- Einmal im Supabase SQL Editor ausführen, nochmal ausführen schadet nicht. Dazu gehört die Edge Function lernplan-push.
-- Gespeichert wird je Gerät nur: die Adresse, die der Browser für Push vergibt, die Prüfsumme eines Geheimnisses vom Gerät,
-- zwei Uhrzeiten und die Tage, an denen noch etwas offen ist. Kein Name, kein Konto, kein Fach, keine Themen.

create table if not exists public.lernplan_push (
  adresse text primary key,
  geheim_summe text not null,
  uhr1 smallint not null check (uhr1 between 14 and 17),
  uhr2 smallint not null check (uhr2 between 18 and 19),
  tage date[] not null,
  zuletzt timestamptz
);
create table if not exists public.lernplan_push_schluessel (
  nur_einer boolean primary key default true check (nur_einer),
  oeffentlich text not null, privat text not null
);
-- Niemand darf die Tabellen direkt lesen oder ändern, nur die Funktionen unten
alter table public.lernplan_push enable row level security;
alter table public.lernplan_push_schluessel enable row level security;
revoke all on public.lernplan_push, public.lernplan_push_schluessel from public, anon, authenticated;

-- Anmelden oder ändern. Ändern darf nur, wer das Geheimnis kennt. Ohne offenen Tag wird die Zeile gelöscht.
create or replace function public.lernplan_push_an(adresse text, geheim text, uhr1 int, uhr2 int, tage date[]) returns void
language plpgsql security definer set search_path = '' as $$
declare
  summe text := encode(sha256(convert_to(coalesce(geheim, ''), 'UTF8')), 'hex');
  heute date := (now() at time zone 'Europe/Berlin')::date;
  offen date[] := (select array_agg(distinct t order by t) from unnest(lernplan_push_an.tage) t where t between (now() at time zone 'Europe/Berlin')::date and (now() at time zone 'Europe/Berlin')::date + 62);
begin
  -- Nur die Push-Dienste der Browser-Hersteller, keine beliebigen Adressen
  if adresse is null or length(adresse) > 1000 or length(coalesce(geheim, '')) <> 48 or cardinality(lernplan_push_an.tage) > 100
     or adresse !~ '^https://(web[.]push[.]apple[.]com|fcm[.]googleapis[.]com|updates[.]push[.]services[.]mozilla[.]com|[a-z0-9-]+[.]notify[.]windows[.]com)/' then
    raise exception 'ungueltig' using errcode = '22023';
  end if;
  if exists (select 1 from public.lernplan_push p where p.adresse = lernplan_push_an.adresse and p.geheim_summe <> summe) then
    raise exception 'fremd' using errcode = '42501';
  end if;
  if offen is null then
    delete from public.lernplan_push p where p.adresse = lernplan_push_an.adresse;
    return;
  end if;
  -- Schutz vor Überfüllen: mehr Geräte nimmt die Tabelle nicht an
  if not exists (select 1 from public.lernplan_push p where p.adresse = lernplan_push_an.adresse) and (select count(*) from public.lernplan_push) >= 20000 then
    raise exception 'voll' using errcode = '53400';
  end if;
  insert into public.lernplan_push as p (adresse, geheim_summe, uhr1, uhr2, tage)
    values (lernplan_push_an.adresse, summe, lernplan_push_an.uhr1, lernplan_push_an.uhr2, offen)
    on conflict on constraint lernplan_push_pkey do update set uhr1 = excluded.uhr1, uhr2 = excluded.uhr2, tage = excluded.tage where p.geheim_summe = excluded.geheim_summe;
end $$;

create or replace function public.lernplan_push_aus(adresse text, geheim text) returns void
language sql security definer set search_path = '' as $$
  delete from public.lernplan_push p where p.adresse = lernplan_push_aus.adresse and p.geheim_summe = encode(sha256(convert_to(lernplan_push_aus.geheim, 'UTF8')), 'hex');
$$;
revoke all on function public.lernplan_push_an(text, text, int, int, date[]), public.lernplan_push_aus(text, text) from public;
grant execute on function public.lernplan_push_an(text, text, int, int, date[]), public.lernplan_push_aus(text, text) to anon, authenticated;

-- Ab hier nur für den Server selbst (service_role).
create or replace function public._lernplan_push_schluessel(neu_oeffentlich text, neu_privat text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.lernplan_push_schluessel (oeffentlich, privat) values (neu_oeffentlich, neu_privat) on conflict do nothing;
  return (select jsonb_build_object('oeffentlich', oeffentlich, 'privat', privat) from public.lernplan_push_schluessel);
end $$;

-- Wer ist in dieser Stunde dran? Nur zu den zwei eingestellten Uhrzeiten, nur wenn heute noch etwas offen ist, jede Stunde höchstens einmal
create or replace view public._lernplan_push_dran with (security_invoker = true) as
  select p.adresse from public.lernplan_push p, (select now() at time zone 'Europe/Berlin' as jetzt) u
   where extract(hour from u.jetzt)::int in (p.uhr1, p.uhr2) and u.jetzt::date = any (p.tage)
     and (p.zuletzt is null or p.zuletzt < date_trunc('hour', now()));
revoke all on public._lernplan_push_dran from public, anon, authenticated;

-- Holt bis zu 200 Adressen und merkt sie als erinnert vor
create or replace function public._lernplan_push_holen() returns jsonb
language sql security definer set search_path = '' as $$
  with dran as (select p.adresse from public.lernplan_push p where p.adresse in (select d.adresse from public._lernplan_push_dran d) limit 200 for update skip locked),
  raus as (update public.lernplan_push p set zuletzt = now() from dran where p.adresse = dran.adresse returning p.adresse)
  select coalesce(jsonb_agg(adresse), '[]'::jsonb) from raus;
$$;
create or replace function public._lernplan_push_weg(adressen text[]) returns void
language sql security definer set search_path = '' as $$
  delete from public.lernplan_push p where p.adresse = any (adressen);
$$;
revoke all on function public._lernplan_push_schluessel(text, text), public._lernplan_push_holen(), public._lernplan_push_weg(text[]) from public, anon, authenticated;
grant execute on function public._lernplan_push_schluessel(text, text), public._lernplan_push_holen(), public._lernplan_push_weg(text[]) to service_role;

-- Jede volle Stunde: löscht, was vorbei ist, und ruft die Edge Function nur, wenn jemand dran ist.
create or replace function public._lernplan_push_anstossen() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.lernplan_push p where not exists (select 1 from unnest(p.tage) t where t >= (now() at time zone 'Europe/Berlin')::date);
  if exists (select 1 from public._lernplan_push_dran) then
    perform net.http_post(url := 'https://nidludwxirhuhipxrvei.supabase.co/functions/v1/lernplan-push', body := '{}'::jsonb);
  end if;
end $$;
revoke all on function public._lernplan_push_anstossen() from public, anon, authenticated;

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;
select cron.unschedule(jobid) from cron.job where jobname = 'nextclassmate-lernplan-push';
select cron.schedule('nextclassmate-lernplan-push', '0 * * * *', 'select public._lernplan_push_anstossen()');
select 'Fertig: Die Datenbank ist bereit für die Lern-Erinnerung.' as ergebnis;
