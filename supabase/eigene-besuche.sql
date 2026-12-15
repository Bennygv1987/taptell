-- TapTell: eigene Besuche aus der Auswertung ausblenden (und zurückholen)
-- Einmal in Supabase ausführen. Es wird nichts gelöscht: ausgeblendete Besuche bekommen nur eine Markierung.
-- Wird schema.sql später noch einmal ausgeführt, bleibt diese Datei gültig.

-- 1) Markierung
alter table public.events add column if not exists own boolean not null default false;

-- 2) Ausgeblendete Ereignisse sind für alle Auswertungen unsichtbar. Alle Auswertungen (funnel_stats, funnel_insights,
--    funnel_flow, funnel_ab) laufen mit den Rechten des Angemeldeten, deshalb genügt diese eine Regel.
drop policy if exists "ohne eigene besuche" on public.events;
create policy "ohne eigene besuche" on public.events as restrictive for select using (not own);

-- 3) Liste der Besuche, auch der ausgeblendeten (nur Admin)
create or replace function public.funnel_visits(p_funnel text, p_days int default 7)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'nur für Admins' using errcode = '42501'; end if;
  return (
    select coalesce(jsonb_agg(to_jsonb(x) order by x.at desc), '[]'::jsonb) from (
      select sid,
             (extract(epoch from min(created_at)) * 1000)::bigint as at,
             extract(epoch from max(created_at) - min(created_at))::int as secs,
             coalesce(max(split_part(meta, '|', 1)) filter (where type = 'view' and meta like '%|%' and meta not like '{%'), '') as dev,
             coalesce(max(split_part(meta, '|', 2)) filter (where type = 'view' and meta like '%|%' and meta not like '{%'), '') as src,
             count(distinct page_id) filter (where type = 'page')::int as pages,
             bool_or(type = 'lead') as lead,
             bool_or(own) as own
      from events
      where funnel_id = p_funnel and sid is not null
        and created_at > now() - make_interval(days => greatest(1, least(coalesce(p_days, 7), 90)))
      group by sid order by min(created_at) desc limit 500
    ) x);
end $$;
revoke all on function public.funnel_visits(text, int) from public, anon;
grant execute on function public.funnel_visits(text, int) to authenticated;

-- 4) Ausblenden oder wieder mitzählen (nur Admin). Abschlüsse (type 'complete') haben keine Besuchs-ID
--    und werden über den Zeitpunkt der Anfrage desselben Besuchs gefunden.
create or replace function public.set_visits_own(p_funnel text, p_sids text[], p_own boolean)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'nur für Admins' using errcode = '42501'; end if;
  update events c set own = p_own
   where c.funnel_id = p_funnel and c.type = 'complete' and c.own is distinct from p_own
     and exists (select 1 from events l where l.funnel_id = p_funnel and l.sid = any(p_sids) and l.type = 'lead'
                   and c.created_at between l.created_at - interval '20 seconds' and l.created_at + interval '20 seconds');
  update events set own = p_own where funnel_id = p_funnel and sid = any(p_sids) and own is distinct from p_own;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.set_visits_own(text, text[], boolean) from public, anon;
grant execute on function public.set_visits_own(text, text[], boolean) to authenticated;
