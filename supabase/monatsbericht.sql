-- Monatsbericht per E-Mail an Kunden (je Kunde einschaltbar: Kunden → Kunde → Bericht, standardmäßig aus)
-- Einmal im Supabase SQL-Editor ausführen (oder per CLI), davor lead-notify neu deployen.
-- Jeder Kunde bekommt je Monat höchstens einen Bericht; scheitert der Versand, wird es am 2. und 3. noch einmal versucht.
create table if not exists public.report_log (
  client_id  text not null references public.clients(id) on delete cascade,
  month      text not null check (month ~ '^\d{4}-\d{2}$'),
  status     text not null default 'sending' check (status in ('sending','ok','empty')),
  target     text,
  created_at timestamptz not null default now(),
  primary key (client_id, month)
);
alter table public.report_log enable row level security;
drop policy if exists "admin reads" on public.report_log;
create policy "admin reads" on public.report_log for select using (public.is_admin());
revoke all on public.report_log from anon;

create or replace function public.kick_monthly_report() returns void
language plpgsql security definer set search_path = public as $$
declare
  secret text;
  base   text := 'https://ounjoeqznxlnnvcvyaoj.supabase.co';
begin
  if not exists (select 1 from clients where data->'report'->>'on' = 'true') then return; end if;
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'lead_notify_secret' limit 1;
  if secret is null then return; end if;
  perform net.http_post(
    url     := base || '/functions/v1/lead-notify',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-taptell-secret', secret),
    body    := jsonb_build_object('action', 'monthly')
  );
end $$;
revoke all on function public.kick_monthly_report() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'taptell-monatsbericht';
select cron.schedule('taptell-monatsbericht', '0 7 1-3 * *', $$ select public.kick_monthly_report() $$);
