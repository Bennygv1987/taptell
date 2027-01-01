-- Neuer Eingang sofort im offenen Dashboard (src/app/32-live.js, src/app/52-neuer-eingang.js). Mehrfach ausführbar.
-- Der Auslöser schickt nur ein leeres Zeichen „es gibt etwas Neues“ über Supabase Realtime, nie Namen, Antworten oder Kennungen.
-- Den Eingang selbst holt das Dashboard danach wie immer über die geschützte Tabelle leads.
create or replace function public.lead_ping() returns trigger
language plpgsql security definer set search_path = public as $$
declare c text; s boolean;
begin
  begin
    select client_id, shared into c, s from funnels where id = new.funnel_id;
    perform realtime.send('{}'::jsonb, 'neu', 'eingang:admin', true);
    if c is not null and s then perform realtime.send('{}'::jsonb, 'neu', 'eingang:k:' || c, true); end if;
  exception when others then null; -- ein Fehler hier darf nie einen Eingang verhindern
  end;
  return null;
end $$;
revoke all on function public.lead_ping() from public, anon, authenticated;
drop trigger if exists leads_ping on public.leads;
create trigger leads_ping after insert on public.leads for each row execute function public.lead_ping();

-- Mithören: der Admin alles, ein Kunde nur seinen Betrieb. Senden darf niemand außer dem Auslöser.
drop policy if exists "eingang hoeren" on realtime.messages;
create policy "eingang hoeren" on realtime.messages for select to authenticated using (
  realtime.messages.extension = 'broadcast' and (
    (realtime.topic() = 'eingang:admin' and public.is_admin())
    or realtime.topic() = 'eingang:k:' || public.my_client()));

-- „Popup bei neuen Eingängen“ (pop) als weiterer Schalter: Funktion set_client_fx in darstellung.sql

-- Bis wann hat dieser Login neue Eingänge schon als Popup gesehen? Je Login getrennt: Liest der Admin, kommt es beim Kunden trotzdem.
alter table public.profiles add column if not exists pop_at timestamptz;
create or replace function public.lead_pop_seen(p_at timestamptz) returns void
language sql security definer set search_path = public as $$
  update profiles set pop_at = greatest(pop_at, least(p_at, now())) where id = auth.uid();
$$;
revoke all on function public.lead_pop_seen(timestamptz) from public, anon;
grant execute on function public.lead_pop_seen(timestamptz) to authenticated;
