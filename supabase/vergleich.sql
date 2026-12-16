-- TapTell: Zeiträume vergleichen (Analytics → Vergleich)
-- Einmal in Supabase ausführen. Liest nur, ändert keine Daten.
-- Ein Besuch zählt zu dem Zeitraum, in dem er begonnen hat: Wer kurz vor einer Änderung startet, hat noch den alten Stand gesehen.
-- Läuft mit den Rechten des Angemeldeten: Kunden sehen nur ihre Funnels, ausgeblendete eigene Besuche zählen nicht.
create or replace function public.funnel_period(p_funnel text, p_from timestamptz, p_to timestamptz, p_source text default null, p_device text default null)
returns jsonb language sql stable security invoker set search_path = public as $$
with raw as (
  select type, page_id, meta, sid, created_at from events
  where funnel_id = p_funnel and sid is not null
    and p_to > p_from and p_to - p_from <= interval '366 days'
    and created_at >= p_from - interval '6 hours' and created_at < p_to + interval '6 hours'
), ses as (
  select sid from raw group by sid having min(created_at) >= p_from and min(created_at) < p_to
), vis as (
  select distinct on (sid) sid, public.tt_src_group(split_part(meta, '|', 2)) g, split_part(meta, '|', 1) d
  from raw where type = 'view' and meta like '%|%'
  order by sid, created_at
), ev as (
  select r.* from raw r join ses using (sid)
  where (nullif(p_source, '') is null and nullif(p_device, '') is null)
     or r.sid in (select sid from vis where (nullif(p_source, '') is null or g = p_source)
                                        and (nullif(p_device, '') is null or d = p_device))
)
select jsonb_build_object(
  'sessions', (select count(distinct sid) from ev),
  'starts', (select count(distinct sid) from ev where type = 'start'),
  'leads', (select count(distinct sid) from ev where type = 'lead'),
  'reach', coalesce((select jsonb_object_agg(page_id, c) from (select page_id, count(distinct sid) c from ev where type = 'page' and page_id is not null group by page_id) x), '{}'::jsonb)
);
$$;
revoke all on function public.funnel_period(text, timestamptz, timestamptz, text, text) from public, anon;
grant execute on function public.funnel_period(text, timestamptz, timestamptz, text, text) to authenticated;
