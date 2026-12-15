-- Kundenzugänge lesen freigegebene Funnels nur noch über die Sicht „client_funnels“: ohne Automationen
-- (Empfänger, Regeln, Webhooks samt Geheimnissen, Meta-Zugriffsschlüssel, interne Notizen), auch nicht im Live-Stand.
-- Einmal im Supabase SQL-Editor ausführen (oder per CLI). Mehrfach ausführbar.
drop view if exists public.client_funnels cascade;
create view public.client_funnels with (security_barrier = true) as
  select f.id, f.name, f.slug, f.status, f.client_id, f.shared, f.theme, f.settings - 'automation' as settings, f.pages, f.created_at, f.updated_at,
    f.published #- '{settings,automation}' as published, '[]'::jsonb as versions, f.overview_color, f.deleted_at, f.deleted_status
  from public.funnels f
  where f.shared and f.client_id is not null and f.client_id = public.my_client();
-- Die Sicht filtert selbst nach dem angemeldeten Kunden. Nur lesen, nur angemeldet.
revoke all on public.client_funnels from public, anon, authenticated;
grant select on public.client_funnels to authenticated;

-- Direkter Zugriff auf die Tabelle nur noch für Admins
drop policy if exists "client reads shared" on public.funnels;

-- Kennzahlen: Kunden kommen über die Sicht an ihre Funnels (Ereignisse bleiben über can_see_funnel geschützt)
create or replace function public.funnel_stats()
returns table(funnel_id text, views bigint, starts bigint, completes bigint, pages jsonb, daily jsonb)
language sql stable security invoker set search_path = public as $$
  select f.id,
    (select count(*) from events e where e.funnel_id = f.id and e.type = 'view'),
    (select count(*) from events e where e.funnel_id = f.id and e.type = 'start'),
    (select count(*) from events e where e.funnel_id = f.id and e.type = 'complete'),
    coalesce((select jsonb_object_agg(page_id, c) from (
      select page_id, count(*) c from events e where e.funnel_id = f.id and e.type = 'page' and page_id is not null group by page_id) p), '{}'::jsonb),
    coalesce((select jsonb_object_agg(d, jsonb_build_object('v', v, 'l', l)) from (
      select to_char(created_at at time zone 'Europe/Berlin', 'YYYY-MM-DD') d,
             count(*) filter (where type = 'view') v, count(*) filter (where type = 'complete') l
      from events e where e.funnel_id = f.id and e.created_at > now() - interval '90 days' group by 1) x), '{}'::jsonb)
  from (select id from funnels union select id from client_funnels) f;
$$;
grant execute on function public.funnel_stats() to authenticated;
