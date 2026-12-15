-- Kundennotizen „nur für dich“: getrennt von der Kundenzeile, weil Kunden ihre eigene Zeile in „clients“ lesen dürfen.
-- Einmal im Supabase SQL-Editor ausführen (oder per CLI). Mehrfach ausführbar.

create table if not exists public.client_private (
  -- erst am Ende der Transaktion geprüft: Beim Anlegen eines Kunden wird die Notiz vor der Kundenzeile geschrieben
  client_id  text primary key references public.clients(id) on delete cascade deferrable initially deferred,
  notes      text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.client_private enable row level security;
drop policy if exists "admin all" on public.client_private;
create policy "admin all" on public.client_private for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.client_private from anon;
grant select, insert, update, delete on public.client_private to authenticated;

-- Notizen landen beim Speichern immer in der gesperrten Tabelle, egal welche Version des Dashboards speichert
create or replace function public.clients_split_notes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.data ? 'notes' then
    insert into client_private (client_id, notes) values (new.id, coalesce(new.data->>'notes', ''))
    on conflict (client_id) do update set notes = excluded.notes, updated_at = now() where client_private.notes is distinct from excluded.notes;
    new.data := new.data - 'notes';
  end if;
  return new;
end $$;
revoke all on function public.clients_split_notes() from public, anon, authenticated;
drop trigger if exists clients_split_notes on public.clients;
create trigger clients_split_notes before insert or update on public.clients for each row execute function public.clients_split_notes();

-- Vorhandene Notizen einmal umziehen (der Auslöser erledigt es)
update public.clients set data = data where data ? 'notes';
