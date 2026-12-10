-- TapTell: Auswertung getrennt nach Quelle (Meta-Anzeigen, Website, Direkt …)
-- Einmal im Supabase SQL-Editor ausführen (oder per CLI), nach tracking.sql.
-- Ersetzt funnel_insights: gleiche Ausgabe wie bisher, dazu
--   p_source  optional: nur Besuche aus dieser Quellen-Gruppe auswerten
--   bySource  Besuche, Starts und Anfragen je Quelle (immer über alle Besuche, für den Vergleich)
--   starts, leads, daily  damit Kennzahlen und Verlauf auch gefiltert stimmen
-- Die Quelle steht im view-Ereignis (meta = Gerät|Quelle|Code), ein Besuch = eine sid.

create or replace function public.tt_src_group(s text) returns text
language sql immutable set search_path = public as $$
  select case
    when coalesce(lower(s), '') in ('', 'direkt') then 'direkt'
    when lower(s) ~ '^meta' then 'meta'                                   -- utm_source=meta (eigene Anzeigen)
    when lower(s) ~ '(facebook|instagram|^fb$|^ig$)' then 'facebook'      -- fbclid ohne utm, Links aus Posts
    when lower(s) ~ 'google' then 'google'
    else left(lower(s), 60)
  end
$$;

drop function if exists public.funnel_insights(text, int);
drop function if exists public.funnel_insights(text, int, text);
create or replace function public.funnel_insights(p_funnel text, p_days int default 90, p_source text default null)
returns jsonb language sql stable security invoker set search_path = public as $$
with allev as (
  select type, page_id, meta, sid, created_at from events
  where funnel_id = p_funnel and created_at > now() - make_interval(days => greatest(1, least(coalesce(p_days, 90), 365)))
), src as (
  select distinct on (sid) sid, public.tt_src_group(split_part(meta, '|', 2)) g
  from allev where type = 'view' and sid is not null and meta like '%|%'
  order by sid, created_at
), ev as (
  select * from allev
  where nullif(p_source, '') is null or sid in (select sid from src where g = p_source)
), pg as (
  select sid, page_id, created_at,
         lead(created_at) over (partition by sid order by created_at) as nxt,
         row_number() over (partition by sid order by created_at desc) as rn
  from ev where type = 'page' and sid is not null
), done as (
  select distinct sid from ev where type = 'lead' and sid is not null
)
select jsonb_build_object(
  'source', nullif(p_source, ''),
  'sessions', (select count(distinct sid) from ev where sid is not null),
  'starts', (select count(distinct sid) from ev where type = 'start' and sid is not null),
  'leads', (select count(*) from done),
  'reach',  coalesce((select jsonb_object_agg(page_id, c) from (select page_id, count(distinct sid) c from pg group by page_id) x), '{}'::jsonb),
  'exits',  coalesce((select jsonb_object_agg(page_id, c) from (select page_id, count(*) c from pg where rn = 1 and sid not in (select sid from done) group by page_id) x), '{}'::jsonb),
  'secs',   coalesce((select jsonb_object_agg(page_id, s) from (select page_id, round(avg(extract(epoch from (nxt - created_at))))::int s from pg where nxt is not null and nxt - created_at < interval '10 minutes' group by page_id) x), '{}'::jsonb),
  'clicks', coalesce((select jsonb_agg(jsonb_build_object('page', page_id, 'meta', meta, 'n', n) order by n desc) from (select page_id, meta, count(*) n from ev where type = 'click' group by page_id, meta order by count(*) desc limit 50) x), '[]'::jsonb),
  'devices', coalesce((select jsonb_object_agg(d, c) from (select split_part(meta, '|', 1) d, count(*) c from ev where type = 'view' and meta like '%|%' group by 1) x), '{}'::jsonb),
  'sources', coalesce((select jsonb_object_agg(s, c) from (select coalesce(nullif(split_part(meta, '|', 2), ''), 'direkt') s, count(*) c from ev where type = 'view' and meta like '%|%' group by 1 order by count(*) desc limit 12) x), '{}'::jsonb),
  'hours',  coalesce((select jsonb_object_agg(h, c) from (select extract(hour from created_at at time zone 'Europe/Berlin')::int h, count(*) c from ev where type = 'view' group by 1) x), '{}'::jsonb),
  'codes',  coalesce((select jsonb_object_agg(r, c) from (select split_part(meta, '|', 3) r, count(*) c from ev where type = 'view' and split_part(meta, '|', 3) <> '' group by 1 order by count(*) desc limit 300) x), '{}'::jsonb),
  -- Besuche und Anfragen pro Tag (letzte 14 Tage, deutsche Zeit) für den Verlauf
  'daily',  coalesce((select jsonb_object_agg(d, jsonb_build_object('v', v, 'l', l)) from (
              select to_char(created_at at time zone 'Europe/Berlin', 'YYYY-MM-DD') d,
                     count(distinct sid) filter (where type = 'view') v,
                     count(distinct sid) filter (where type = 'lead') l
              from ev where sid is not null and created_at > now() - interval '15 days' group by 1) x), '{}'::jsonb),
  -- Vergleich aller Quellen, unabhängig vom Filter
  'bySource', coalesce((select jsonb_agg(jsonb_build_object('g', g, 'n', n, 's', s, 'l', l) order by n desc) from (
              select src.g, count(*) n,
                     count(*) filter (where exists (select 1 from allev a where a.sid = src.sid and a.type = 'start')) s,
                     count(*) filter (where exists (select 1 from allev a where a.sid = src.sid and a.type = 'lead')) l
              from src group by src.g order by count(*) desc limit 12) x), '[]'::jsonb)
);
$$;
revoke all on function public.funnel_insights(text, int, text) from public;
grant execute on function public.funnel_insights(text, int, text) to authenticated;
