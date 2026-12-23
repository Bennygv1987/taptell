-- Mitteilung aufs Handy des Admins, wenn ein Kunde den Stand einer Anfrage oder Bewerbung ändert. Mehrfach ausführbar.
-- Davor: schema, push, lead-link, nachfassen, mail-queue. Erst lead-notify deployen, dann diese Datei ausführen.
-- Einstellungen je Admin in profiles.push_prefs.stage: {off:1, ev:{gelesen:1, …}, cl:{<client_id>:1}} = aus (src/app/13-mitteilungen.js).

-- Höchstens ein Eintrag je Eingang: Änderungen kurz hintereinander werden zu einer Mitteilung mit dem Endstand
create table if not exists public.lead_watch (
  lead_id    text primary key references public.leads(id) on delete cascade,
  was        text,                            -- Status vor der ersten Änderung, leer = nur gelesen
  read       boolean not null default false,
  at         timestamptz not null default now(),
  due        timestamptz not null,
  claimed_at timestamptz,
  tries      int not null default 0
);
alter table public.lead_watch enable row level security;
revoke all on public.lead_watch from anon, authenticated;

create or replace function public.lead_watch_note() returns trigger
language plpgsql security definer set search_path = public as $$
declare f funnels; moved boolean := new.status is distinct from old.status; opened boolean := old.confirmed_at is null and new.confirmed_at is not null;
begin
  -- Nur Kunden: Login (nicht Admin) oder Mail-/Kundenlink. Wartung und Hintergrundjobs haben keine dieser Rollen.
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') or is_admin() then return null; end if;
  if coalesce(new.data->>'test', 'false') = 'true' or coalesce(new.data->>'demo', 'false') = 'true' then return null; end if;
  select * into f from funnels where id = new.funnel_id;
  if not found or lead_link_feedback(f) then return null; end if;
  if not moved and not opened then
    update lead_watch set read = false where lead_id = new.id; return null; -- „Als gelesen“ zurückgenommen
  end if;
  insert into lead_watch as w (lead_id, was, read, due) values (new.id, case when moved then coalesce(old.status, 'neu') end, opened, now() + interval '2 minutes')
  on conflict (lead_id) do update set was = coalesce(w.was, excluded.was), read = w.read or excluded.read, at = now(), due = excluded.due, claimed_at = null, tries = 0;
  return null;
exception when others then
  raise warning 'lead_watch: %', sqlerrm; return null; -- eine Mitteilung darf nie das Speichern verhindern
end $$;
revoke all on function public.lead_watch_note() from public, anon, authenticated;
drop trigger if exists leads_watch on public.leads;
create trigger leads_watch after update on public.leads for each row
  when (new.status is distinct from old.status or (new.confirmed_at is null) <> (old.confirmed_at is null)) execute function public.lead_watch_note();

-- Kunde öffnet eine Anfrage im Dashboard: gleiches „Gelesen“ wie beim Öffnen aus der Mail
create or replace function public.lead_opened(p_lead text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or is_admin() then return; end if;
  update leads set confirmed_at = now() where id = p_lead and confirmed_at is null and can_see_funnel(funnel_id);
end $$;
revoke all on function public.lead_opened(text) from public, anon;
grant execute on function public.lead_opened(text) to authenticated;

-- Fällige Änderungen übernehmen. Gelöscht wird erst nach dem Versand (lead_watch_done), sonst folgt nach 10 Minuten ein neuer Versuch, höchstens drei.
create or replace function public.lead_watch_claim() returns jsonb
language plpgsql security definer set search_path = public as $$
declare res jsonb;
begin
  delete from lead_watch w using leads l where l.id = w.lead_id and w.due <= now()
    and ((not w.read and (w.was is null or l.status = w.was or l.status = 'neu')) or (w.tries >= 3 and w.claimed_at < now() - interval '10 minutes'));
  with c as (
    update lead_watch set claimed_at = now(), tries = tries + 1 where lead_id in (
      select lead_id from lead_watch where due <= now() and (claimed_at is null or claimed_at < now() - interval '10 minutes') order by due limit 50 for update skip locked)
    returning *)
  select jsonb_agg(jsonb_build_object('lead', l.id, 'name', l.name, 'email', l.email, 'created_at', l.created_at, 'at', c.at, 'claimed_at', c.claimed_at, 'read', c.read,
    'status', case when c.was is not null and l.status <> c.was and l.status <> 'neu' then l.status end, 'reason', l.lost_reason,
    'client_id', f.client_id, 'client', k.name, 'kind', lead_link_kind(f), 'names', lead_stages(f)->'names') order by c.at) into res
  from c join leads l on l.id = c.lead_id join funnels f on f.id = l.funnel_id left join clients k on k.id = f.client_id;
  return coalesce(res, '[]'::jsonb);
end $$;
create or replace function public.lead_watch_done(p_lead text, p_claimed timestamptz) returns void
language sql security definer set search_path = public as $$
  delete from lead_watch where lead_id = p_lead and claimed_at = p_claimed; -- inzwischen neu geändert: bleibt stehen
$$;
revoke all on function public.lead_watch_claim(), public.lead_watch_done(text, timestamptz) from public, anon, authenticated;
grant execute on function public.lead_watch_claim(), public.lead_watch_done(text, timestamptz) to service_role;

-- Jede Minute, ohne fällige Änderung passiert nichts
create or replace function public.kick_lead_watch() returns void
language plpgsql security definer set search_path = public as $$
declare secret text;
begin
  if not exists (select 1 from lead_watch where due <= now() and (claimed_at is null or claimed_at < now() - interval '10 minutes')) then return; end if;
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'lead_notify_secret' limit 1;
  if secret is null then return; end if;
  perform net.http_post(url := 'https://ounjoeqznxlnnvcvyaoj.supabase.co/functions/v1/lead-notify',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-taptell-secret', secret), body := jsonb_build_object('action', 'stage'));
end $$;
revoke all on function public.kick_lead_watch() from public, anon, authenticated;
select cron.unschedule(jobid) from cron.job where jobname = 'taptell-status-push';
select cron.schedule('taptell-status-push', '* * * * *', $$ select public.kick_lead_watch() $$);
