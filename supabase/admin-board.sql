-- NextClassmate: Admin-Board (Seite /admin/)
-- Einmal komplett im Supabase "SQL Editor" ausführen. Mehrmals ausführen macht nichts kaputt.
--
-- >>> BEIM ERSTEN MAL: Trag in der nächsten Zeile deinen Benutzernamen aus der App ein. <<<
-- Bei Updates kannst du die Zeile so lassen, dann bleibt dein Konto Admin.
select set_config('nc.admin', 'HIER-DEIN-BENUTZERNAME', false);

-- Wer darf rein? Genau ein Konto. Gemerkt wird die Konto-Nummer, nicht der Name:
-- Den Namen kann später niemand übernehmen, und du kannst dich umbenennen.
create table if not exists public.admin_konto (
  user_id uuid primary key references auth.users on delete cascade
);
alter table public.admin_konto enable row level security;
revoke all on public.admin_konto from public, anon, authenticated;

do $$
declare nm text := lower(trim(current_setting('nc.admin'))); uid uuid;
begin
  if nm = 'hier-dein-benutzername' then
    if exists (select 1 from public.admin_konto) then return; end if; -- schon eingerichtet: Das Admin-Konto bleibt
    raise exception 'Bitte zuerst oben im Text deinen Benutzernamen eintragen und dann nochmal auf Run klicken.';
  end if;
  select id into uid from public.profiles where username = nm;
  if uid is null then raise exception 'Den Benutzernamen "%" gibt es nicht. Bitte prüf die Schreibweise.', nm; end if;
  delete from public.admin_konto where user_id <> uid;
  insert into public.admin_konto (user_id) values (uid) on conflict do nothing;
end $$;

-- Wie viele Konten waren an einem Tag aktiv? Gespeichert wird nur die Anzahl, keine Namen.
create table if not exists public.admin_tage (
  tag date primary key,
  konten int not null
);
alter table public.admin_tage enable row level security;
revoke all on public.admin_tage from public, anon, authenticated;

-- Wann wurde ein Konto zuletzt benutzt? Aus Daten, die für Anmeldung und Sync ohnehin da sind.
create or replace function public._admin_zuletzt() returns table (uid uuid, zuletzt timestamptz)
language sql stable security definer set search_path = '' as $$
  select u.id, least(now(), greatest(u.created_at, u.last_sign_in_at, p.updated_at, s.t))
    from auth.users u
    left join public.planner p on p.user_id = u.id
    left join (select user_id, max(greatest(created_at, refreshed_at at time zone 'UTC')) as t
                 from auth.sessions group by user_id) s on s.user_id = u.id;
$$;
revoke all on function public._admin_zuletzt() from public, anon, authenticated;

create or replace function public._admin_tag_zaehlen() returns void
language sql security definer set search_path = '' as $$
  insert into public.admin_tage as t (tag, konten)
  select (now() at time zone 'Europe/Berlin')::date, count(*) from public._admin_zuletzt()
   where (zuletzt at time zone 'Europe/Berlin')::date = (now() at time zone 'Europe/Berlin')::date
  on conflict (tag) do update set konten = greatest(t.konten, excluded.konten);
$$;
revoke all on function public._admin_tag_zaehlen() from public, anon, authenticated;

-- Jede Stunde kurz vor voll zählen, damit auch Tage stimmen, an denen niemand das Board öffnet
do $$ begin
  create extension if not exists pg_cron;
  perform cron.unschedule(jobid) from cron.job where jobname = 'nextclassmate-admin-tage';
  perform cron.schedule('nextclassmate-admin-tage', '55 * * * *', 'select public._admin_tag_zaehlen()');
exception when others then
  raise notice 'pg_cron ist nicht eingeschaltet: Es wird nur gezählt, wenn du das Board öffnest.';
end $$;

-- Alles für das Board auf einmal. Nur das Admin-Konto bekommt eine Antwort.
-- Nicht dabei sind Inhalte (Noten, Hausaufgaben, Termine), IP-Adressen und genaue Uhrzeiten pro Person.
create or replace function public.admin_board(tage int default 7) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  n int := least(greatest(coalesce(tage, 7), 1), 365);
  heute date := (now() at time zone 'Europe/Berlin')::date;
  von date := (now() at time zone 'Europe/Berlin')::date - least(greatest(coalesce(tage, 7), 1), 365) + 1;
  ab timestamptz;
  res jsonb;
begin
  if me is null or not exists (select 1 from public.admin_konto where user_id = me) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  ab := von::timestamp at time zone 'Europe/Berlin';
  perform public._admin_tag_zaehlen();

  with k as (
    select p.id, p.username, p.created_at, z.zuletzt,
           (p.created_at at time zone 'Europe/Berlin')::date as seit,
           (z.zuletzt at time zone 'Europe/Berlin')::date as tag
      from public.profiles p join public._admin_zuletzt() z on z.uid = p.id
  ), ev as (
    select e.*, (e.at at time zone 'Europe/Berlin')::date as tag,
           (e.device not like 's-%' and e.kind not in ('crash', 'feedback')) as statistik
      from public.app_events e
  )
  select jsonb_build_object(
    'stand', now(), 'heute', heute, 'tage', n,
    'konten', (select jsonb_build_object(
        'gesamt', count(*),
        'neu', count(*) filter (where seit >= von),
        'neu_vorher', count(*) filter (where seit >= von - n and seit < von),
        'jetzt', count(*) filter (where zuletzt > now() - interval '15 minutes'),
        'heute', count(*) filter (where tag = heute),
        'woche', count(*) filter (where tag > heute - 7),
        'monat', count(*) filter (where tag > heute - 30)) from k),
    'liste', coalesce((select jsonb_agg(jsonb_build_object('name', username, 'seit', seit, 'zuletzt', tag, 'ich', id = me)
        order by tag desc, username) from k), '[]'::jsonb),
    'neu_tage', coalesce((select jsonb_object_agg(seit, c) from (select seit, count(*) c from k where seit >= von group by seit) x), '{}'::jsonb),
    'konten_tage', coalesce((select jsonb_object_agg(tag, konten) from public.admin_tage where tag >= von - n), '{}'::jsonb),
    'geraete_tage', coalesce((select jsonb_object_agg(tag, c) from (select tag, count(distinct device) c from ev
        where statistik and tag >= von - n group by tag) x), '{}'::jsonb),
    'geraete', (select jsonb_build_object(
        'zeitraum', count(distinct device) filter (where tag >= von),
        'jetzt', count(distinct device) filter (where at > now() - interval '15 minutes')) from ev where statistik),
    'bereiche', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'anzahl', c, 'geraete', g) order by c desc, name) from (
        select name, count(*) c, count(distinct device) g from ev
         where kind = 'view' and statistik and tag >= von and name is not null group by name order by 2 desc limit 40) x), '[]'::jsonb),
    -- Von den Konten, die mindestens eine Woche alt sind: Wie viele wurden nach dem 7. Tag noch benutzt?
    'wieder', (select jsonb_build_object('alt', count(*), 'da', count(*) filter (where tag >= seit + 7)) from k where seit <= heute - 7),
    'zettel', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'geraete', g) order by g desc, name) from (
        select name, count(distinct device) g from ev where kind = 'zettel' and statistik and tag >= von and name is not null
         group by name order by 2 desc, 1 limit 20) x), '[]'::jsonb),
    'premium_was', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'geraete', g) order by g desc, name) from (
        select name, count(distinct device) g from ev where kind = 'premium' and statistik and tag >= von and name is not null
         group by name order by 2 desc, 1 limit 20) x), '[]'::jsonb),
    'spiele', coalesce((select jsonb_agg(jsonb_build_object('name', game, 'konten', c) order by c desc, game) from (
        select game, count(*) c from public.game_scores group by game order by 2 desc, 1 limit 40) x), '[]'::jsonb),
    'feedback', coalesce((select jsonb_agg(jsonb_build_object('tag', tag, 'text', name, 'version', version, 'bereich', view) order by at desc) from (
        select * from ev where kind = 'feedback' order by at desc limit 100) x), '[]'::jsonb),
    'fehler', coalesce((select jsonb_agg(jsonb_build_object('text', name, 'anzahl', c, 'zuletzt', z, 'version', v) order by z desc, c desc) from (
        select name, count(*) c, max(tag) z, (array_agg(version order by at desc))[1] v from ev
         where kind = 'crash' and tag >= von group by name order by 3 desc, 2 desc limit 50) x), '[]'::jsonb),
    'versionen', coalesce((select jsonb_agg(jsonb_build_object('name', version, 'geraete', c) order by c desc) from (
        select version, count(distinct device) c from ev where statistik and tag >= von and version is not null
         group by version order by 2 desc limit 8) x), '[]'::jsonb),
    'meldungen', coalesce((select jsonb_agg(jsonb_build_object('tag', (created_at at time zone 'Europe/Berlin')::date,
        'grund', reason, 'notiz', note, 'text', post_text, 'von', post_author) order by created_at desc) from (
        select * from public.class_reports order by created_at desc limit 50) x), '[]'::jsonb),
    -- Nur die Anzahl: Wie viele Konten wollen Bescheid, wenn Premium kommt (Schalter in den App-Einstellungen)?
    'premium', (select count(*) from public.planner where data->'settings'->>'premiumBescheid' = 'true'),
    'speicher', pg_catalog.pg_database_size(pg_catalog.current_database())
  ) into res;
  return res;
end $$;
revoke all on function public.admin_board(int) from public, anon;
grant execute on function public.admin_board(int) to authenticated;

notify pgrst, 'reload schema';
select 'Fertig! Admin ist jetzt: ' || p.username as ergebnis
  from public.admin_konto a join public.profiles p on p.id = a.user_id;
