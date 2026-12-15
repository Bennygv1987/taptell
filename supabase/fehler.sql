-- Fehlerprotokoll fürs Dashboard: Abstürze bei Admins und Kunden, gesammelt je Fehler (Einstellungen → Fehlerprotokoll)
-- Einmal im Supabase SQL-Editor ausführen (oder per CLI). Keine Eingaben, keine Kontaktdaten, nur technische Angaben.
create table if not exists public.app_errors (
  id          bigint generated always as identity primary key,
  sig         text not null unique,
  message     text not null,
  stack       text,
  view        text,
  version     text,
  browser     text,
  role        text,
  count       int not null default 1,
  first_at    timestamptz not null default now(),
  last_at     timestamptz not null default now(),
  resolved_at timestamptz
);
alter table public.app_errors enable row level security;
drop policy if exists "admin all" on public.app_errors;
create policy "admin all" on public.app_errors for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.app_errors from anon;

-- Melden darf nur, wer angemeldet ist. Gleicher Fehler zählt hoch statt neu anzulegen, höchstens 500 verschiedene.
create or replace function public.report_error(p_message text, p_stack text, p_view text, p_version text, p_browser text)
returns void language plpgsql security definer set search_path = public as $$
declare
  s text := md5(left(coalesce(p_message, ''), 300) || '|' || left(coalesce(p_stack, ''), 400));
  r text;
begin
  select role into r from profiles where id = auth.uid();
  if r is null or coalesce(p_message, '') = '' then return; end if;
  update app_errors set count = count + 1, last_at = now(), resolved_at = null, version = left(p_version, 40), view = left(p_view, 40) where sig = s;
  if found then return; end if;
  delete from app_errors where last_at < now() - interval '90 days';
  if (select count(*) from app_errors) >= 500 then return; end if;
  insert into app_errors (sig, message, stack, view, version, browser, role)
  values (s, left(p_message, 300), left(p_stack, 1500), left(p_view, 40), left(p_version, 40), left(p_browser, 200), r)
  on conflict (sig) do nothing;
end $$;
revoke all on function public.report_error(text, text, text, text, text) from public, anon;
grant execute on function public.report_error(text, text, text, text, text) to authenticated;
