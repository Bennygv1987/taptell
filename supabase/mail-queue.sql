-- Verzögerte Bestätigungsmail an den Interessenten ("Senden nach 5 / 10 / 30 Minuten")
-- Einmal im Supabase SQL-Editor ausführen (oder per CLI), danach lead-notify neu deployen.
-- Ablauf: lead-notify legt die Mail hier ab statt sie sofort zu senden. pg_cron schaut jede Minute nach
-- und ruft lead-notify {action:'due'} nur dann auf, wenn wirklich etwas fällig ist.

create extension if not exists pg_cron;

create table if not exists public.mail_queue (
  id          uuid primary key default gen_random_uuid(),
  lead_id     text not null references public.leads(id) on delete cascade,  -- Kontakt gelöscht = Mail fällt weg
  funnel_id   text references public.funnels(id) on delete cascade,
  kind        text not null default 'confirm' check (kind in ('confirm')),
  send_at     timestamptz not null,
  claimed_at  timestamptz,
  sent_at     timestamptz,
  error       text,
  created_at  timestamptz not null default now()
);
create index if not exists mail_queue_due_idx on public.mail_queue(send_at) where sent_at is null;
alter table public.mail_queue enable row level security;
-- keine Policies: nur die Edge Function (service_role) liest und schreibt

-- Fällige Mails sicher übernehmen (zwei gleichzeitige Läufe bekommen nie dieselbe Mail).
-- Hängengebliebene Übernahmen werden nach 10 Minuten erneut versucht.
create or replace function public.claim_due_mails(p_limit int default 50)
returns setof public.mail_queue language sql security definer set search_path = public as $$
  update mail_queue q set claimed_at = now()
  where q.id in (
    select id from mail_queue
    where sent_at is null and send_at <= now() and (claimed_at is null or claimed_at < now() - interval '10 minutes')
    order by send_at limit p_limit for update skip locked
  )
  returning q.*;
$$;
revoke all on function public.claim_due_mails(int) from public, anon, authenticated;
grant execute on function public.claim_due_mails(int) to service_role;

-- Wird jede Minute von pg_cron aufgerufen; ohne fällige Mails passiert nichts (kein Aufruf der Funktion)
create or replace function public.kick_mail_queue() returns void
language plpgsql security definer set search_path = public as $$
declare
  secret text;
  base   text := 'https://ounjoeqznxlnnvcvyaoj.supabase.co';
begin
  if not exists (select 1 from mail_queue where sent_at is null and send_at <= now()
                 and (claimed_at is null or claimed_at < now() - interval '10 minutes')) then
    return;
  end if;
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'lead_notify_secret' limit 1;
  if secret is null then return; end if;
  perform net.http_post(
    url     := base || '/functions/v1/lead-notify',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-taptell-secret', secret),
    body    := jsonb_build_object('action', 'due')
  );
end $$;
revoke all on function public.kick_mail_queue() from public, anon, authenticated;

-- Job anlegen bzw. ersetzen
select cron.unschedule(jobid) from cron.job where jobname = 'taptell-mail-queue';
select cron.schedule('taptell-mail-queue', '* * * * *', $$ select public.kick_mail_queue() $$);
