-- Nachrichten vom Admin an seine Kunden: Popup im Dashboard und E-Mail (Seite „Nachrichten“, src/app/50-nachrichten.js). Mehrfach ausführbar.
-- Anlegen und verschicken kann nur der Server (lead-notify, Aktion msg-send). Kunden sehen nur ihre eigenen Popups, nur über msg_mine.
create table if not exists public.client_msgs (
  id         uuid primary key,
  kind       text not null,
  content    jsonb not null default '{}',
  popup      boolean not null default false,
  mail       boolean not null default false,
  until      timestamptz not null default now() + interval '14 days', -- so lange erscheint das Popup
  created_by uuid,
  sent_at    timestamptz not null default now(),
  stopped_at timestamptz                                             -- Popup zurückgezogen
);
create table if not exists public.client_msg_to (
  msg_id    uuid not null references public.client_msgs(id) on delete cascade,
  client_id text not null references public.clients(id) on delete cascade,
  primary key (msg_id, client_id)
);
create table if not exists public.client_msg_mail (
  msg_id    uuid not null references public.client_msgs(id) on delete cascade,
  email     text not null,
  client_id text references public.clients(id) on delete cascade,
  token     uuid not null unique default gen_random_uuid(),           -- Abmelde-Link
  status    text not null default 'offen' check (status in ('offen', 'versucht', 'ok', 'failed', 'abgemeldet')),
  error     text,
  sent_at   timestamptz,
  primary key (msg_id, email)
);
create table if not exists public.client_msg_seen (
  msg_id  uuid not null references public.client_msgs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text,
  at      timestamptz not null default now(),
  clicked boolean not null default false,
  primary key (msg_id, user_id)
);
-- Wer keine Nachrichten per Mail mehr möchte. Wartungshinweise (kind = termin) gehen trotzdem raus, sie gehören zum Vertrag
create table if not exists public.client_msg_off (
  email text primary key,
  at    timestamptz not null default now()
);
create index if not exists client_msg_to_client on public.client_msg_to (client_id);

do $$ declare t text; begin
  foreach t in array array['client_msgs', 'client_msg_to', 'client_msg_mail', 'client_msg_seen', 'client_msg_off'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('drop policy if exists "admin reads" on public.%I', t);
    execute format('create policy "admin reads" on public.%I for select using ((select public.is_admin()))', t);
  end loop;
end $$;
grant select on public.client_msgs, public.client_msg_to, public.client_msg_seen, public.client_msg_off to authenticated;
grant select (msg_id, email, client_id, status, error, sent_at) on public.client_msg_mail to authenticated; -- ohne den Abmelde-Schlüssel

-- Offene Popups des angemeldeten Kunden
create or replace function public.msg_mine() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by x.sent_at desc), '[]') from (
    select m.id, m.kind, m.content - 'more' - 'subject' as content, m.sent_at
    from client_msgs m join client_msg_to t on t.msg_id = m.id
    where auth.uid() is not null and not is_admin() and t.client_id = my_client() and m.popup and m.stopped_at is null and m.until > now()
      and not exists (select 1 from client_msg_seen s where s.msg_id = m.id and s.user_id = auth.uid())
    order by m.sent_at desc limit 5) x
$$;
-- Popup geschlossen (p_click: über den Knopf). Danach kommt es für diesen Login nicht wieder
create or replace function public.msg_seen(p_id uuid, p_click boolean default false) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or is_admin() then return; end if;
  insert into client_msg_seen as s (msg_id, user_id, client_id, clicked)
    select t.msg_id, auth.uid(), t.client_id, coalesce(p_click, false) from client_msg_to t join client_msgs m on m.id = t.msg_id
    where t.msg_id = p_id and t.client_id = my_client() and m.popup
  on conflict (msg_id, user_id) do update set clicked = s.clicked or excluded.clicked;
end $$;
-- Admin zieht ein Popup zurück. Schon verschickte Mails holt das nicht zurück
create or replace function public.msg_stop(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Keine Berechtigung'; end if;
  update client_msgs set stopped_at = now() where id = p_id and stopped_at is null;
end $$;
-- Abmelden über den Link in der Mail (taptell.de/abmelden#<schlüssel>), erst nach dem Klick auf der Seite, nie beim bloßen Abruf
create or replace function public.msg_unsub(p_token uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare v text;
begin
  select email into v from client_msg_mail where token = p_token;
  if v is null then return false; end if;
  insert into client_msg_off (email) values (v) on conflict do nothing;
  return true;
end $$;
revoke all on function public.msg_mine(), public.msg_seen(uuid, boolean), public.msg_stop(uuid), public.msg_unsub(uuid) from public, anon, authenticated;
grant execute on function public.msg_mine(), public.msg_seen(uuid, boolean), public.msg_stop(uuid) to authenticated;
grant execute on function public.msg_unsub(uuid) to anon, authenticated;
