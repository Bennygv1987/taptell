-- Push-Mitteilungen für neue Eingänge (Dashboard als App, sw.js)
-- Einmal im Supabase SQL-Editor ausführen. Danach:
--   1) VAPID-Schlüssel erzeugen:   npx web-push generate-vapid-keys
--   2) Secrets setzen:             supabase secrets set VAPID_PUBLIC_KEY=… VAPID_PRIVATE_KEY=… VAPID_SUBJECT=mailto:anfragen@taptell.de
--   3) Funktion neu deployen:      supabase functions deploy lead-notify --no-verify-jwt

-- Ein Eintrag pro Gerät und Browser, auf dem jemand Mitteilungen eingeschaltet hat
create table if not exists public.push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  endpoint    text not null unique,
  p256dh      text not null,
  auth        text not null,
  ua          text,
  created_at  timestamptz not null default now(),
  last_ok     timestamptz
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions(user_id);
alter table public.push_subscriptions enable row level security;
drop policy if exists "own read" on public.push_subscriptions;
create policy "own read" on public.push_subscriptions for select using (user_id = auth.uid());
-- Dashboard und Marktplatz getrennt (siehe leadmarkt.sql)
alter table public.push_subscriptions add column if not exists dash boolean not null default true;
alter table public.push_subscriptions add column if not exists markt boolean not null default false;
-- Schreiben nur über die Funktionen unten (gleiches Gerät kann den Besitzer wechseln, wenn sich jemand anderes anmeldet)

-- Einstellungen je Person, z. B. {"mute": {"<client_id>": 1, "_none": 1}} = für diese Kunden keine Mitteilungen
alter table public.profiles add column if not exists push_prefs jsonb not null default '{}'::jsonb;

create or replace function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text, p_ua text)
returns void language sql security definer set search_path = public as $$
  insert into push_subscriptions(user_id, endpoint, p256dh, auth, ua)
  values (auth.uid(), p_endpoint, p_p256dh, p_auth, left(p_ua, 200))
  on conflict (endpoint) do update set user_id = auth.uid(), p256dh = excluded.p256dh, auth = excluded.auth, ua = excluded.ua, dash = true, markt = push_subscriptions.markt and push_subscriptions.user_id = auth.uid(), created_at = now();
$$;

create or replace function public.delete_push_subscription(p_endpoint text)
returns void language sql security definer set search_path = public as $$
  update push_subscriptions set dash = false where endpoint = p_endpoint and user_id = auth.uid();
  delete from push_subscriptions where endpoint = p_endpoint and user_id = auth.uid() and not markt;
$$;

create or replace function public.set_push_prefs(p_prefs jsonb)
returns void language sql security definer set search_path = public as $$
  update profiles set push_prefs = coalesce(p_prefs, '{}'::jsonb) where id = auth.uid();
$$;

revoke all on function public.save_push_subscription(text, text, text, text) from public;
revoke all on function public.delete_push_subscription(text) from public;
revoke all on function public.set_push_prefs(jsonb) from public;
grant execute on function public.save_push_subscription(text, text, text, text) to authenticated;
grant execute on function public.delete_push_subscription(text) to authenticated;
grant execute on function public.set_push_prefs(jsonb) to authenticated;

-- Push im Versandprotokoll erlauben
alter table public.deliveries drop constraint if exists deliveries_kind_check;
alter table public.deliveries add constraint deliveries_kind_check check (kind in ('email','webhook','push'));
