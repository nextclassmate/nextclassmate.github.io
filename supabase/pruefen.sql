-- NextClassmate: Sicherheits-Check. NUR LESEN: Diese Abfrage ändert nichts und zeigt keine Daten von Nutzern.
-- Im Supabase "SQL Editor" einfügen und auf Run klicken. Alles mit „PRÜFEN“ steht oben.
with tabellen as (
  select c.oid, c.relname, c.relrowsecurity as rls,
         (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as regeln,
         concat_ws(', ',
           case when has_table_privilege('anon', c.oid, 'select') or has_any_column_privilege('anon', c.oid, 'select') then 'anon liest' end,
           case when has_any_column_privilege('anon', c.oid, 'insert,update') or has_table_privilege('anon', c.oid, 'delete') then 'anon schreibt' end,
           case when has_any_column_privilege('authenticated', c.oid, 'select') then 'Konten lesen' end,
           case when has_any_column_privilege('authenticated', c.oid, 'insert,update') or has_table_privilege('authenticated', c.oid, 'delete') then 'Konten schreiben' end) as rechte
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
), offen(name) as (values ('username_available'), ('reset_password_with_code'), ('log_events'), ('user_count'), ('admin_widget')
), erg(bereich, name, stand, ok) as (
  select 'Tabelle', relname, 'RLS ' || case when rls then 'an' else 'AUS' end || ', ' || regeln || ' Regeln, Rechte: ' || coalesce(nullif(rechte, ''), 'keine'),
         rls and rechte not like '%anon%' from tabellen
  union all
  select 'Ansicht', c.relname, 'Ansichten umgehen oft RLS. Rechte ansehen', not (has_table_privilege('anon', c.oid, 'select') or has_table_privilege('authenticated', c.oid, 'select'))
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('v', 'm')
  union all
  select 'Regel', tablename || ': ' || policyname, cmd || ' für ' || array_to_string(roles, ',') || ' | using ' || coalesce(qual, '-') || ' | check ' || coalesce(with_check, '-'),
         coalesce(qual, with_check) like '%auth.uid()%' and coalesce(with_check, qual) like '%auth.uid()%' and not 'anon' = any(roles)
    from pg_policies where schemaname in ('public', 'storage')
  union all
  select 'Speicher', b.name, case when b.public then 'Bucket ist ÖFFENTLICH' else 'Bucket ist privat' end, not b.public from storage.buckets b
  union all
  select 'Speicher', 'alle Buckets', 'Es gibt keine', true where not exists (select 1 from storage.buckets)
  union all
  select 'Funktion ohne Konto', p.proname, case when o.name is null then 'Ist ohne Anmeldung aufrufbar und steht nicht auf der Liste' else 'Gewollt ohne Anmeldung' end, o.name is not null
    from pg_proc p left join offen o on o.name = p.proname
   where p.pronamespace = 'public'::regnamespace and p.prorettype <> 'trigger'::regtype and has_function_privilege('anon', p.oid, 'execute')
     and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  union all
  select 'Funktion mit Sonderrechten', p.proname, 'search_path ist nicht festgelegt', false
    from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef and not exists (select 1 from unnest(p.proconfig) x where x like 'search_path=%')
  union all
  select 'Sperre', 'Passwort-Code durchprobieren', case when x.da then 'sicherheit.sql ist aktiv' else 'FEHLT: sicherheit.sql ausführen' end, x.da
    from (select exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and proname = 'reset_password_with_code' and prosrc like '%_limited%') as da) x
  union all
  select 'Sperre', 'Neue Härtung', case when x.da then 'haertung.sql ist aktiv' else 'haertung.sql ist noch nicht ausgeführt' end, x.da
    from (select exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and proname = 'reset_password_with_code' and prosrc like '%auth.sessions%') as da) x
  union all
  select 'Löschfristen', 'pg_cron', case when x.da then 'eingeschaltet' else 'FEHLT: datenschutz.sql ausführen' end, x.da
    from (select exists (select 1 from pg_extension where extname = 'pg_cron') as da) x
)
select case when ok then 'ok' else 'PRÜFEN' end as ergebnis, bereich, name, stand from erg order by coalesce(ok, false), bereich, name;
