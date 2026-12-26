-- NextClassmate: Härtung (im Supabase "SQL Editor" ausführen, als LETZTE Datei, nach sicherheit.sql, benutzername.sql,
-- jetzt-ausfuehren.sql und statistik.sql). Mehrmals ausführen ist in Ordnung. Es löscht keine Nutzerdaten.
--  1) Passwort zurückgesetzt: alle alten Anmeldungen enden
--  2) Zähler: 1 Tag, nur für Namensänderungen 30 Tage. Vorher galt entweder „3-mal in 30 Tagen“ nicht oder Zähler blieben für immer
--  3) Statistik und Feedback: Obergrenze für alle zusammen, damit niemand die Datenbank vollschreibt
--  4) Eigener Beitrag gelöscht heißt wirklich gelöscht, so wie es im Datenschutz steht

-- 1) wie in sicherheit.sql, neu ist nur die Zeile mit auth.sessions
create or replace function public.reset_password_with_code(name text, code text, new_password text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid; k text := 'reset:' || lower(coalesce(name, ''));
begin
  if public._limited(k, 5, interval '1 hour') then raise exception 'too_many'; end if;
  if length(new_password) < 8 or length(code) <> 16 then return false; end if;
  select id into uid from public.profiles
   where username = lower(name)
     and recovery_hash is not null
     and recovery_hash = encode(extensions.digest(upper(code), 'sha256'), 'hex');
  if uid is null then perform public._hit(k); return false; end if;
  update auth.users set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')), updated_at = now() where id = uid;
  update public.profiles set recovery_hash = null where id = uid; -- Code ist jetzt verbraucht
  delete from auth.sessions where user_id = uid; -- wer das alte Passwort kannte, fliegt raus
  return true;
end $$;
revoke all on function public.reset_password_with_code(text, text, text) from public;
grant execute on function public.reset_password_with_code(text, text, text) to anon;

-- 2)
create or replace function public._hit(k text) returns void
language sql security definer set search_path = '' as $$
  insert into public.security_hits (key) values (k);
  delete from public.security_hits
   where at < now() - interval '30 days' or (at < now() - interval '1 day' and key not like 'rename:%');
$$;
revoke all on function public._hit(text) from public, anon, authenticated;

-- 3) wie in statistik.sql, neu ist die Obergrenze: 3000 Einträge pro Stunde und 20000 pro Tag für alle zusammen
create index if not exists app_events_at on public.app_events (at desc);
create or replace function public.log_events(pdevice text, pevents jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare e jsonb; n int := 0;
begin
  if pdevice is null or length(pdevice) > 40 or jsonb_typeof(pevents) is distinct from 'array' then return; end if;
  if (select count(*) from public.app_events where at > now() - interval '1 hour') >= 3000 then return; end if;
  if (select count(*) from public.app_events where at > now() - interval '1 day') >= 20000 then return; end if;
  if (select count(*) from public.app_events where device = pdevice and at > now() - interval '1 day') > 500 then return; end if;
  if random() < 0.01 then delete from public.app_events where at < now() - interval '12 months'; end if;
  for e in select * from jsonb_array_elements(pevents) loop
    n := n + 1; exit when n > 40;
    insert into public.app_events (device, kind, name, version, view)
    values (pdevice, left(coalesce(e->>'k', '?'), 30), left(e->>'n', 300), left(e->>'v', 12), left(e->>'w', 30));
  end loop;
end $$;
revoke all on function public.log_events(text, jsonb) from public;
grant execute on function public.log_events(text, jsonb) to anon, authenticated;

-- 4) Gemeldete Beiträge werden nur ausgeblendet, sonst verschwände mit ihnen die Meldung
create or replace function public.delete_post(pid uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.class_posts p
   where p.id = pid and p.author = auth.uid() and not exists (select 1 from public.class_reports r where r.post_id = p.id);
  update public.class_posts p set hidden = true
   where p.id = pid and (p.author = auth.uid() or exists (select 1 from public.classes c where c.id = p.class_id and c.owner = auth.uid()));
end $$;
revoke all on function public.delete_post(uuid) from public, anon;
grant execute on function public.delete_post(uuid) to authenticated;

notify pgrst, 'reload schema';
