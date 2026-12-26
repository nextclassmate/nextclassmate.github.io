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

-- Schlüssel für das Widget auf dem Homebildschirm. Es gibt höchstens einen, gespeichert wird nur sein Hash.
create table if not exists public.admin_widget_key (
  nur_einer boolean primary key default true check (nur_einer),
  hash text not null,
  angelegt timestamptz not null default now()
);
alter table public.admin_widget_key enable row level security;
revoke all on public.admin_widget_key from public, anon, authenticated;

-- Neuen Schlüssel anlegen (der alte geht dann nicht mehr) oder mit an = false nur sperren
create or replace function public.admin_widget_schluessel(an boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare k text;
begin
  if auth.uid() is null or not exists (select 1 from public.admin_konto where user_id = auth.uid()) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  delete from public.admin_widget_key where nur_einer;
  if an is not true then return null; end if;
  k := encode(extensions.gen_random_bytes(24), 'hex');
  insert into public.admin_widget_key (hash) values (encode(extensions.digest(k, 'sha256'), 'hex'));
  return k;
end $$;
revoke all on function public.admin_widget_schluessel(boolean) from public, anon;
grant execute on function public.admin_widget_schluessel(boolean) to authenticated;

-- Die Zahlen fürs Widget: nur Anzahlen, keine Namen und keine Texte. Ohne den richtigen Schlüssel kommt nichts.
create or replace function public.admin_widget(schluessel text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare heute date := (now() at time zone 'Europe/Berlin')::date; res jsonb;
begin
  if schluessel is null or length(schluessel) <> 48 or not exists (
      select 1 from public.admin_widget_key where hash = encode(extensions.digest(schluessel, 'sha256'), 'hex')) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  perform public._admin_tag_zaehlen();
  with k as (
    select (p.created_at at time zone 'Europe/Berlin')::date as seit, z.zuletzt, (z.zuletzt at time zone 'Europe/Berlin')::date as tag
      from public.profiles p join public._admin_zuletzt() z on z.uid = p.id
  )
  select jsonb_build_object(
    'stand', now(), 'konten', count(*),
    'jetzt', count(*) filter (where zuletzt > now() - interval '15 minutes'),
    'heute', count(*) filter (where tag = heute),
    'neu_woche', count(*) filter (where seit > heute - 7),
    'wieder', jsonb_build_object('alt', count(*) filter (where seit <= heute - 7), 'da', count(*) filter (where seit <= heute - 7 and tag >= seit + 7)),
    'premium', (select count(*) from public.planner where data->'settings'->>'premiumBescheid' = 'true'),
    'feedback', (select count(*) from public.app_events where kind = 'feedback' and at > now() - interval '7 days'),
    'fehler', (select count(*) from public.app_events where kind = 'crash' and at > now() - interval '7 days'),
    'tage', (select jsonb_agg(jsonb_build_object('tag', (array['So','Mo','Di','Mi','Do','Fr','Sa'])[1 + extract(dow from t.d)::int], 'aktiv', a.konten) order by t.d)
        from (select heute - 6 + i as d from generate_series(0, 6) i) t left join public.admin_tage a on a.tag = t.d)
  ) into res from k;
  return res;
end $$;
revoke all on function public.admin_widget(text) from public;
grant execute on function public.admin_widget(text) to anon, authenticated;

-- Push-Nachrichten: angemeldete Geräte des Admin-Kontos und was schon gemeldet wurde.
-- Verschickt werden sie von der Edge Function admin-push (supabase/functions/admin-push/index.ts).
create table if not exists public.admin_push_geraete (
  adresse text primary key,
  abo jsonb not null,
  test boolean not null default true, -- bekommt beim nächsten Mal die Bestätigung
  angelegt timestamptz not null default now()
);
create table if not exists public.admin_push_stand (
  nur_einer boolean primary key default true check (nur_einer),
  oeffentlich text, privat text,
  beitraege_bis timestamptz not null default now(),
  fehler_bis timestamptz not null default now(),
  konten_bis timestamptz not null default now(),
  takt boolean not null default false
);
insert into public.admin_push_stand default values on conflict do nothing;
alter table public.admin_push_geraete enable row level security;
alter table public.admin_push_stand enable row level security;
revoke all on public.admin_push_geraete, public.admin_push_stand from public, anon, authenticated;

-- Gerät anmelden. Ab jetzt wird gemeldet, Altes nicht mehr.
create or replace function public.admin_push_an(abo jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare ziel text := abo->>'endpoint';
begin
  if auth.uid() is null or not exists (select 1 from public.admin_konto where user_id = auth.uid()) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  -- Nur die Push-Dienste der Browser-Hersteller, keine beliebigen Adressen
  if ziel is null or length(ziel) > 1000 or length(abo->'keys'->>'p256dh') is distinct from 87 or length(abo->'keys'->>'auth') is distinct from 22
     or ziel !~ '^https://(web[.]push[.]apple[.]com|fcm[.]googleapis[.]com|updates[.]push[.]services[.]mozilla[.]com|[a-z0-9-]+[.]notify[.]windows[.]com)/' then
    raise exception 'abo_ungueltig' using errcode = '22023';
  end if;
  if not exists (select 1 from public.admin_push_geraete) then
    update public.admin_push_stand set beitraege_bis = now(), fehler_bis = now(), konten_bis = now() where nur_einer;
  end if;
  insert into public.admin_push_geraete (adresse, abo)
    values (ziel, jsonb_build_object('endpoint', ziel, 'keys', jsonb_build_object('p256dh', abo->'keys'->>'p256dh', 'auth', abo->'keys'->>'auth')))
    on conflict (adresse) do update set abo = excluded.abo, test = true;
  -- Höchstens 5 Geräte, das älteste fliegt raus
  delete from public.admin_push_geraete where adresse in (select g.adresse from public.admin_push_geraete g order by g.angelegt desc offset 5);
end $$;
revoke all on function public.admin_push_an(jsonb) from public, anon;
grant execute on function public.admin_push_an(jsonb) to authenticated;

create or replace function public.admin_push_aus(ziel text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from public.admin_konto where user_id = auth.uid()) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  delete from public.admin_push_geraete where adresse = ziel;
end $$;
revoke all on function public.admin_push_aus(text) from public, anon;
grant execute on function public.admin_push_aus(text) to authenticated;

-- Was gibt es zu melden? Nur Anzahlen, keine Namen und keine Texte. Zwischen 22 und 7 Uhr ist Ruhe.
-- Feedback und Meldungen sofort, Fehler höchstens alle 3 Stunden, neue Konten einmal am Tag ab 18 Uhr.
create or replace function public._admin_push_neues() returns table (feedback bigint, meldungen bigint, fehler bigint, konten bigint)
language sql stable security definer set search_path = '' as $$
  select x.* from public.admin_push_stand s, lateral (select extract(hour from now() at time zone 'Europe/Berlin')::int as h) u, lateral (select
    (select count(*) from public.app_events where kind = 'feedback' and at > s.beitraege_bis) as feedback,
    (select count(*) from public.class_reports where created_at > s.beitraege_bis) as meldungen,
    (select count(*) from public.app_events where kind = 'crash' and at > s.fehler_bis and s.fehler_bis < now() - interval '3 hours') as fehler,
    (select count(*) from public.profiles where created_at > s.konten_bis and u.h >= 18
        and (s.konten_bis at time zone 'Europe/Berlin')::date < (now() at time zone 'Europe/Berlin')::date) as konten) x
   where u.h between 7 and 21 and x.feedback + x.meldungen + x.fehler + x.konten > 0;
$$;
revoke all on function public._admin_push_neues() from public, anon, authenticated;

-- Die drei Funktionen für die Edge Function: Nur der Server selbst (service_role) darf sie aufrufen.
create or replace function public._admin_push_schluessel(neu_oeffentlich text, neu_privat text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  update public.admin_push_stand set oeffentlich = neu_oeffentlich, privat = neu_privat where nur_einer and privat is null;
  return (select oeffentlich from public.admin_push_stand);
end $$;

-- Holt alles, was jetzt raus muss, und merkt es als gemeldet vor. Gibt es nichts, kommt null.
create or replace function public._admin_push_holen() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.admin_push_stand; n record; teile text[] := '{}'; ziel text; post jsonb;
begin
  select * into s from public.admin_push_stand for update; -- zwei gleichzeitige Aufrufe melden nichts doppelt
  if not exists (select 1 from public.admin_push_geraete) then return null; end if;
  select * into n from public._admin_push_neues();
  if found then
    if n.meldungen > 0 then teile := teile || case n.meldungen when 1 then '1 neue Meldung' else n.meldungen || ' neue Meldungen' end; ziel := 'meldungen'; end if;
    if n.feedback > 0 then teile := teile || case n.feedback when 1 then '1 neues Feedback' else n.feedback || ' neue Feedbacks' end; ziel := coalesce(ziel, 'feedback'); end if;
    if n.fehler > 0 then teile := teile || case n.fehler when 1 then '1 neuer Fehler' else n.fehler || ' neue Fehler' end; ziel := coalesce(ziel, 'fehler'); end if;
    if n.konten > 0 then teile := teile || case n.konten when 1 then '1 neues Konto' else n.konten || ' neue Konten' end; ziel := coalesce(ziel, 'nutzer'); end if;
    update public.admin_push_stand set
      beitraege_bis = case when n.feedback + n.meldungen > 0 then now() else beitraege_bis end,
      fehler_bis = case when n.fehler > 0 then now() else fehler_bis end,
      konten_bis = case when n.konten > 0 then now() else konten_bis end where nur_einer;
  end if;
  select jsonb_agg(p) into post from (
    select jsonb_build_object('abo', abo, 'titel', 'Push ist an', 'text', 'Ab jetzt hörst du hier von neuem Feedback, Meldungen, Fehlern und Konten.', 'ziel', '') as p
      from public.admin_push_geraete where test
    union all
    select jsonb_build_object('abo', abo, 'titel', 'NextClassmate', 'text', array_to_string(teile, ', '), 'ziel', ziel)
      from public.admin_push_geraete where cardinality(teile) > 0 and not test) x;
  update public.admin_push_geraete set test = false where test;
  if post is null then return null; end if;
  return jsonb_build_object('oeffentlich', s.oeffentlich, 'privat', s.privat, 'sendungen', post);
end $$;

create or replace function public._admin_push_weg(adresse text) returns void
language sql security definer set search_path = '' as $$
  delete from public.admin_push_geraete g where g.adresse = _admin_push_weg.adresse;
$$;
revoke all on function public._admin_push_schluessel(text, text), public._admin_push_holen(), public._admin_push_weg(text) from public, anon, authenticated;
grant execute on function public._admin_push_schluessel(text, text), public._admin_push_holen(), public._admin_push_weg(text) to service_role;

-- Alle 5 Minuten nachsehen. Die Edge Function wird nur gerufen, wenn es wirklich etwas zu melden gibt.
create or replace function public._admin_push_anstossen() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.admin_push_geraete) and exists (select 1 from public._admin_push_neues()) then
    perform net.http_post(url := 'https://nidludwxirhuhipxrvei.supabase.co/functions/v1/admin-push', body := '{}'::jsonb);
  end if;
end $$;
revoke all on function public._admin_push_anstossen() from public, anon, authenticated;
do $$ begin
  update public.admin_push_stand set takt = false where nur_einer;
  create extension if not exists pg_cron;
  create extension if not exists pg_net with schema extensions;
  perform cron.unschedule(jobid) from cron.job where jobname = 'nextclassmate-admin-push';
  perform cron.schedule('nextclassmate-admin-push', '*/5 * * * *', 'select public._admin_push_anstossen()');
  update public.admin_push_stand set takt = true where nur_einer;
exception when others then
  raise notice 'pg_cron oder pg_net ist nicht eingeschaltet: Es kommen keine Push-Nachrichten von allein.';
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
    'widget', (select angelegt from public.admin_widget_key),
    'push', (select jsonb_build_object('takt', takt, 'geraete', (select count(*) from public.admin_push_geraete)) from public.admin_push_stand),
    'speicher', pg_catalog.pg_database_size(pg_catalog.current_database())
  ) into res;
  return res;
end $$;
revoke all on function public.admin_board(int) from public, anon;
grant execute on function public.admin_board(int) to authenticated;

notify pgrst, 'reload schema';
select 'Fertig! Admin ist jetzt: ' || p.username as ergebnis
  from public.admin_konto a join public.profiles p on p.id = a.user_id;
