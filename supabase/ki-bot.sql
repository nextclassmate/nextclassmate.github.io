-- NextClassmate: KI-Bot, Sperre und Kostenlimit
-- Einmal komplett im Supabase "SQL Editor" ausführen (nach admin-board.sql). Mehrmals ausführen macht nichts kaputt.
--
-- Wer darf fragen? Nur das eine Konto aus admin_konto (admin-board.sql). Für alle anderen gibt es den Bot nicht.
-- Was darf er kosten? Höchstens budget_usd im Monat. Die KI rechnet in Dollar ab: 4,40 $ sind mit 19 % Steuer knapp 5 €.
-- Gespeichert werden nur Zeitpunkt, Anzahl der Tokens und Kosten, nie Fragen, Antworten oder Fotos.

create table if not exists public.ki_einstellung (
  nur_eine boolean primary key default true check (nur_eine),
  an boolean not null default true,             -- Notschalter: false schaltet den Bot sofort ab
  budget_usd numeric not null default 4.40 check (budget_usd between 0 and 20),
  fragen_am_tag int not null default 20 check (fragen_am_tag between 0 and 200)
);
insert into public.ki_einstellung default values on conflict do nothing;

create table if not exists public.ki_verbrauch (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete set null, -- Konto gelöscht: Die Kosten zählen im Monat trotzdem weiter
  am timestamptz not null default now(),
  kosten_usd numeric not null check (kosten_usd >= 0), -- vor der Antwort der Höchstpreis, danach der echte
  tokens_rein int, tokens_raus int,
  fertig boolean not null default false
);
create index if not exists ki_verbrauch_am on public.ki_verbrauch (am);
alter table public.ki_einstellung enable row level security;
alter table public.ki_verbrauch enable row level security;
revoke all on public.ki_einstellung, public.ki_verbrauch from public, anon, authenticated;

-- Anfang des Monats in UTC (so rechnet auch Anthropic) und des Tages in deutscher Zeit
create or replace function public._ki_stand(wer uuid) returns table (erlaubt boolean, an boolean, budget numeric, verbraucht numeric, am_tag int, heute int)
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_konto where user_id = wer), e.an, e.budget_usd,
    (select coalesce(sum(v.kosten_usd), 0) from public.ki_verbrauch v where v.am >= date_trunc('month', now() at time zone 'UTC') at time zone 'UTC'),
    e.fragen_am_tag,
    (select count(*)::int from public.ki_verbrauch v where v.user_id = wer and v.am >= date_trunc('day', now() at time zone 'Europe/Berlin') at time zone 'Europe/Berlin' and not (v.fertig and v.kosten_usd = 0))
  from public.ki_einstellung e;
$$;

-- Vor jeder Frage: Platz im Budget reservieren. Zwei Fragen gleichzeitig können das Limit so nicht überschreiten.
create or replace function public._ki_reservieren(wer uuid, hoechstens numeric) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s record; nr bigint;
begin
  perform pg_advisory_xact_lock(hashtext('ki_verbrauch'));
  select * into s from public._ki_stand(wer);
  if s.erlaubt is not true then return jsonb_build_object('grund', 'gesperrt'); end if;
  if not s.an then return jsonb_build_object('grund', 'aus'); end if;
  if hoechstens is null or hoechstens <= 0 then return jsonb_build_object('grund', 'fehler'); end if;
  if s.verbraucht + hoechstens > s.budget then return jsonb_build_object('grund', 'budget'); end if;
  if s.heute >= s.am_tag then return jsonb_build_object('grund', 'tag'); end if;
  insert into public.ki_verbrauch (user_id, kosten_usd) values (wer, hoechstens) returning id into nr;
  return jsonb_build_object('nr', nr, 'rest', s.am_tag - s.heute - 1);
end $$;

-- Nach der Antwort: echte Kosten eintragen. Kommt keine Rückmeldung, bleibt der Höchstpreis stehen.
create or replace function public._ki_abrechnen(nr bigint, kosten numeric, rein int, raus int) returns void
language sql security definer set search_path = '' as $$
  update public.ki_verbrauch set kosten_usd = greatest(kosten, 0), tokens_rein = rein, tokens_raus = raus, fertig = true where id = nr and not fertig;
$$;

-- Für die App: Ist der Bot für mich frei? Andere Konten bekommen nur „nein“ zu sehen.
create or replace function public.ki_status() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when s.erlaubt and s.an then jsonb_build_object('frei', true, 'rest', greatest(s.am_tag - s.heute, 0), 'verbraucht', round(s.verbraucht, 4), 'budget', s.budget)
    else jsonb_build_object('frei', false) end from public._ki_stand(auth.uid()) s;
$$;

revoke all on function public._ki_stand(uuid), public._ki_reservieren(uuid, numeric), public._ki_abrechnen(bigint, numeric, int, int), public.ki_status() from public, anon, authenticated;
grant execute on function public._ki_reservieren(uuid, numeric), public._ki_abrechnen(bigint, numeric, int, int) to service_role;
grant execute on function public.ki_status() to authenticated;
