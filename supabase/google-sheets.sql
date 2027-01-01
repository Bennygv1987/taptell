-- Eingänge nach Google Sheets (Edge Function „sheets“, src/app/53-sheets.js). Mehrfach ausführbar.
-- Davor: schema, nummern, nachfassen, mitarbeiter. Erst die Function „sheets“ deployen, dann diese Datei ausführen.
-- Lesen und schreiben darf alles hier nur der Server: keine Regeln, keine Rechte für Logins. Kunden nur mit clients.data.sheets = true.

-- Google-Konto je Login. token = Schlüssel von Google, verschlüsselt mit GOOGLE_CLIENT_SECRET (nur als Supabase-Secret hinterlegt)
create table if not exists public.sheet_accounts (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  token      text not null,
  broken     boolean not null default false,                -- Zugriff bei Google entzogen, neu verbinden
  created_at timestamptz not null default now()
);
create table if not exists public.sheet_links (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.sheet_accounts(user_id) on delete cascade,
  client_id  text references public.clients(id) on delete cascade, -- leer = alle Kunden (nur Admin)
  kind       text not null check (kind in ('alle', 'anfrage', 'bewerbung', 'feedback')),
  per_funnel boolean not null default false,
  title      text not null,
  book       text not null,
  url        text not null,
  state      jsonb not null default '{}',                    -- Blätter und Überschriften, siehe syncBook
  dirty      boolean not null default true,
  busy_until timestamptz,                                    -- läuft gerade oder wartet nach einer Grenze bei Google
  synced_at  timestamptz,
  code       text,                                           -- weg, getrennt, gesperrt, spaeter, fehler
  error      text,
  created_at timestamptz not null default now()
);
create index if not exists sheet_links_user on public.sheet_links(user_id);
-- Nur anhängen, damit gleichzeitige Eingänge nie aufeinander warten
create table if not exists public.sheet_queue (
  id        bigint generated always as identity primary key,
  client_id text,
  at        timestamptz not null default now()
);
alter table public.sheet_accounts enable row level security;
alter table public.sheet_links enable row level security;
alter table public.sheet_queue enable row level security;
revoke all on public.sheet_accounts, public.sheet_links, public.sheet_queue from anon, authenticated;

create or replace function public.sheet_note() returns trigger
language plpgsql security definer set search_path = public as $$
declare l leads; c text;
begin
  if tg_op = 'DELETE' then l := old; else l := new; end if;
  if tg_op = 'UPDATE' and (new.name, new.email, new.phone, new.total, new.status, new.notes, new.funnel_id, new.follow_on, new.lost_reason, new.assignee, new.stage_at, new.nr, new.data->'fields', new.data->'test')
    is not distinct from (old.name, old.email, old.phone, old.total, old.status, old.notes, old.funnel_id, old.follow_on, old.lost_reason, old.assignee, old.stage_at, old.nr, old.data->'fields', old.data->'test') then return null; end if;
  select client_id into c from funnels where id = l.funnel_id;
  if exists (select 1 from sheet_links where client_id is null or client_id = c) then insert into sheet_queue (client_id) values (c); end if;
  return null;
exception when others then
  raise warning 'sheet_note: %', sqlerrm; return null; -- die Tabelle darf nie einen Eingang verhindern
end $$;
revoke all on function public.sheet_note() from public, anon, authenticated;
drop trigger if exists leads_sheet on public.leads;
create trigger leads_sheet after insert or update or delete on public.leads for each row execute function public.sheet_note();

-- Fällige Tabellen übernehmen, jede nur einmal gleichzeitig. Steht busy_until noch, obwohl die Zeit um ist, wurde der letzte Abgleich abgebrochen und läuft erneut. p_link = genau diese, sofort (Knopf „Jetzt abgleichen“)
create or replace function public.sheet_claim(p_link uuid default null) returns setof public.sheet_links
language plpgsql security definer set search_path = public as $$
begin
  if p_link is not null then
    return query update sheet_links set busy_until = now() + interval '4 minutes', dirty = false where id = p_link and (busy_until is null or busy_until < now() or code = 'spaeter') returning *;
    return;
  end if;
  -- „where true“ muss sein: Zugriffe über die API lehnt Supabase sonst ab (safeupdate), direkt in der Datenbank fällt das nicht auf
  with q as (delete from sheet_queue where true returning client_id)
  update sheet_links l set dirty = true where not l.dirty and exists (select 1 from q where l.client_id is null or q.client_id = l.client_id);
  return query update sheet_links set busy_until = now() + interval '4 minutes', dirty = false where id in (
    select id from sheet_links where (dirty or busy_until is not null) and coalesce(code, '') not in ('weg', 'getrennt', 'gesperrt') and (busy_until is null or busy_until < now())
    order by synced_at nulls first limit 10 for update skip locked) returning *;
end $$;
revoke all on function public.sheet_claim(uuid) from public, anon, authenticated;
grant execute on function public.sheet_claim(uuid) to service_role;

-- Jede Minute, ohne Änderung passiert nichts. Nachts einmal alle: Namen von Mitarbeitern, Kunden oder Status können sich ohne Eingang ändern
create or replace function public.kick_sheets(p_all boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare secret text;
begin
  if p_all then update sheet_links set dirty = true where not dirty; end if;
  if not exists (select 1 from sheet_queue) and not exists (select 1 from sheet_links where (dirty or busy_until is not null) and coalesce(code, '') not in ('weg', 'getrennt', 'gesperrt') and (busy_until is null or busy_until < now())) then return; end if;
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'lead_notify_secret' limit 1;
  if secret is null then return; end if;
  perform net.http_post(url := 'https://ounjoeqznxlnnvcvyaoj.supabase.co/functions/v1/sheets',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-taptell-secret', secret), body := jsonb_build_object('action', 'run'));
end $$;
revoke all on function public.kick_sheets(boolean) from public, anon, authenticated;
select cron.unschedule(jobid) from cron.job where jobname in ('taptell-sheets', 'taptell-sheets-nacht');
select cron.schedule('taptell-sheets', '* * * * *', $$ select public.kick_sheets() $$);
select cron.schedule('taptell-sheets-nacht', '40 2 * * *', $$ select public.kick_sheets(true) $$);
