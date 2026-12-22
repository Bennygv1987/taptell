-- TapTell: Auswertung für einen frei gewählten Tag oder Zeitraum (Analytics)
-- Einmal in Supabase ausführen, nach quellen.sql und smart-analytics.sql. Ändert keine Daten.
-- Ersetzt funnel_insights und funnel_flow: ohne p_from/p_to liefern sie dasselbe wie bisher (letzte p_days Tage).
-- Mit p_from/p_to (Tage, beide eingeschlossen, deutsche Zeit) zählt ein Besuch zu dem Tag, an dem er begonnen hat.
-- Läuft mit den Rechten des Angemeldeten: Kunden sehen nur ihre Funnels, ausgeblendete eigene Besuche zählen nicht.
-- Von Hand eingetragene Eingänge haben alle Seiten zur selben Zeit (sicherheit.sql, lead_manual_count): Sie zählen als Besuch,
-- aber nicht für Verweildauer und Seitenwechsel (nxt > created_at).
begin;
drop function if exists public.funnel_insights(text, int, text);
create or replace function public.funnel_insights(p_funnel text, p_days int default 90, p_source text default null, p_from date default null, p_to date default null)
returns jsonb language sql stable security invoker set search_path = public as $$
with lim as (
  select case when p_from is null then now() - make_interval(days => greatest(1, least(coalesce(p_days, 90), 365))) else p_from::timestamp at time zone 'Europe/Berlin' end a,
         case when p_from is null then now() + interval '1 day' else (coalesce(p_to, p_from) + 1)::timestamp at time zone 'Europe/Berlin' end b,
         case when p_from is null then interval '0' else interval '6 hours' end pad
), roh as (
  select e.type, e.page_id, e.meta, e.sid, e.created_at from events e, lim
  where e.funnel_id = p_funnel and e.created_at > lim.a - lim.pad and e.created_at < lim.b + lim.pad
), ses as (
  select sid, min(created_at) t from roh where sid is not null group by sid
), allev as (
  select roh.*, coalesce(ses.t, roh.created_at) t from roh left join ses using (sid), lim
  where coalesce(ses.t, roh.created_at) >= lim.a and coalesce(ses.t, roh.created_at) < lim.b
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
  'secs',   coalesce((select jsonb_object_agg(page_id, s) from (select page_id, round(avg(extract(epoch from (nxt - created_at))))::int s from pg where nxt > created_at and nxt - created_at < interval '10 minutes' group by page_id) x), '{}'::jsonb),
  'clicks', coalesce((select jsonb_agg(jsonb_build_object('page', page_id, 'meta', meta, 'n', n) order by n desc) from (select page_id, meta, count(*) n from ev where type = 'click' group by page_id, meta order by count(*) desc limit 50) x), '[]'::jsonb),
  'devices', coalesce((select jsonb_object_agg(d, c) from (select split_part(meta, '|', 1) d, count(*) c from ev where type = 'view' and meta like '%|%' group by 1) x), '{}'::jsonb),
  'sources', coalesce((select jsonb_object_agg(s, c) from (select coalesce(nullif(split_part(meta, '|', 2), ''), 'direkt') s, count(*) c from ev where type = 'view' and meta like '%|%' group by 1 order by count(*) desc limit 12) x), '{}'::jsonb),
  'hours',  coalesce((select jsonb_object_agg(h, c) from (select extract(hour from created_at at time zone 'Europe/Berlin')::int h, count(*) c from ev where type = 'view' group by 1) x), '{}'::jsonb),
  'codes',  coalesce((select jsonb_object_agg(r, c) from (select split_part(meta, '|', 3) r, count(*) c from ev where type = 'view' and split_part(meta, '|', 3) <> '' group by 1 order by count(*) desc limit 300) x), '{}'::jsonb),
  -- Besuche und Anfragen pro Tag (letzte 14 Tage, deutsche Zeit) für den Verlauf
  'daily',  coalesce((select jsonb_object_agg(d, jsonb_build_object('v', v, 'l', l)) from (
              select to_char(t at time zone 'Europe/Berlin', 'YYYY-MM-DD') d,
                     count(distinct sid) filter (where type = 'view') v,
                     count(distinct sid) filter (where type = 'lead') l
              from ev where sid is not null and (p_from is not null or t > now() - interval '15 days') group by 1) x), '{}'::jsonb),
  -- Vergleich aller Quellen, unabhängig vom Filter
  'bySource', coalesce((select jsonb_agg(jsonb_build_object('g', g, 'n', n, 's', s, 'l', l) order by n desc) from (
              select src.g, count(*) n,
                     count(*) filter (where exists (select 1 from allev a where a.sid = src.sid and a.type = 'start')) s,
                     count(*) filter (where exists (select 1 from allev a where a.sid = src.sid and a.type = 'lead')) l
              from src group by src.g order by count(*) desc limit 12) x), '[]'::jsonb)
);
$$;
revoke all on function public.funnel_insights(text, int, text, date, date) from public, anon;
grant execute on function public.funnel_insights(text, int, text, date, date) to authenticated;

drop function if exists public.funnel_flow(text, int, text, text);
create or replace function public.funnel_flow(p_funnel text, p_days int default 30, p_source text default null, p_device text default null, p_from date default null, p_to date default null)
returns jsonb language sql stable security invoker set search_path = public as $$
with lim as (
  select case when p_from is null then now() - make_interval(days => greatest(1, least(coalesce(p_days, 30), 365))) else p_from::timestamp at time zone 'Europe/Berlin' end a,
         case when p_from is null then now() + interval '1 day' else (coalesce(p_to, p_from) + 1)::timestamp at time zone 'Europe/Berlin' end b,
         case when p_from is null then interval '0' else interval '6 hours' end pad
), roh as (
  select e.type, e.page_id, e.meta, e.sid, e.created_at from events e, lim
  where e.funnel_id = p_funnel and e.sid is not null and e.created_at > lim.a - lim.pad and e.created_at < lim.b + lim.pad
), ses as (
  select sid, min(created_at) t from roh where sid is not null group by sid
), allev as (
  select roh.*, coalesce(ses.t, roh.created_at) t from roh left join ses using (sid), lim
  where coalesce(ses.t, roh.created_at) >= lim.a and coalesce(ses.t, roh.created_at) < lim.b
), vis as (
  select distinct on (sid) sid, public.tt_src_group(split_part(meta, '|', 2)) g, split_part(meta, '|', 1) d
  from allev where type = 'view' and meta like '%|%'
  order by sid, created_at
), ev as (
  select a.* from allev a
  where (nullif(p_source, '') is null and nullif(p_device, '') is null)
     or a.sid in (select sid from vis where (nullif(p_source, '') is null or g = p_source)
                                        and (nullif(p_device, '') is null or d = p_device))
), pg as (
  select sid, page_id, created_at,
         lead(page_id) over w as nxt_page,
         lead(created_at) over w as nxt,
         row_number() over (partition by sid order by created_at desc) as rn
  from ev where type = 'page'
  window w as (partition by sid order by created_at)
), done as (
  select distinct sid from ev where type = 'lead'
), ux as (
  select sid, meta m, created_at from ev where type = 'ux' and meta is not null
), lastpg as (
  select sid, page_id from pg where rn = 1 and sid not in (select sid from done)
), lastf as (
  select distinct on (u.sid) u.sid, l.page_id, substr(u.m, 3) b
  from ux u join lastpg l on l.sid = u.sid
  where u.m like 'f:%'
  order by u.sid, u.created_at desc
)
select jsonb_build_object(
  'days', case when p_from is null then greatest(1, least(coalesce(p_days, 30), 365)) else coalesce(p_to, p_from) - p_from + 1 end,
  'sessions', (select count(distinct sid) from ev),
  'starts', (select count(distinct sid) from ev where type = 'start'),
  'leads', (select count(*) from done),
  'reach', coalesce((select jsonb_object_agg(page_id, c) from (select page_id, count(distinct sid) c from pg group by page_id) x), '{}'::jsonb),
  'exits', coalesce((select jsonb_object_agg(page_id, c) from (select page_id, count(*) c from lastpg group by page_id) x), '{}'::jsonb),
  'secs',  coalesce((select jsonb_object_agg(page_id, s) from (
             select page_id, round(percentile_cont(0.5) within group (order by extract(epoch from (nxt - created_at))))::int s
             from pg where nxt > created_at and nxt - created_at < interval '10 minutes' group by page_id) x), '{}'::jsonb),
  'trans', coalesce((select jsonb_agg(jsonb_build_object('f', page_id, 't', nxt_page, 'n', n)) from (
             select page_id, nxt_page, count(distinct sid) n from pg
             where nxt_page is not null and nxt_page <> page_id and nxt > created_at group by 1, 2) x), '[]'::jsonb),
  'focus', coalesce((select jsonb_object_agg(b, c) from (select substr(m, 3) b, count(distinct sid) c from ux where m like 'f:%' group by 1) x), '{}'::jsonb),
  'errors', coalesce((select jsonb_object_agg(b, c) from (select substr(m, 3) b, count(distinct sid) c from ux where m like 'e:%' group by 1) x), '{}'::jsonb),
  'quit',  coalesce((select jsonb_object_agg(b, c) from (select b, count(*) c from lastf group by 1) x), '{}'::jsonb),
  'picks', coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n, 'l', l)) from (
             select substr(m, 3) k, count(distinct sid) n, count(distinct sid) filter (where sid in (select sid from done)) l
             from ux where m like 'a:%' group by 1 order by 2 desc limit 400) x), '[]'::jsonb),
  'devices', coalesce((select jsonb_object_agg(d, jsonb_build_object('n', n, 'l', l)) from (
             select v.d, count(*) n, count(*) filter (where v.sid in (select sid from done)) l
             from vis v where v.sid in (select sid from ev) and v.d <> '' group by 1) x), '{}'::jsonb)
);
$$;
revoke all on function public.funnel_flow(text, int, text, text, date, date) from public, anon;
grant execute on function public.funnel_flow(text, int, text, text, date, date) to authenticated;

-- Alle sichtbaren Funnels zusammen: Besuche, Starts und Anfragen je Funnel und Tag
create or replace function public.funnels_range(p_from date, p_to date)
returns jsonb language sql stable security invoker set search_path = public as $$
with lim as (
  select p_from::timestamp at time zone 'Europe/Berlin' a, (p_to + 1)::timestamp at time zone 'Europe/Berlin' b
), ses as (
  select e.funnel_id f, e.sid, min(e.created_at) t, bool_or(e.type = 'start') s, bool_or(e.type = 'lead') l
  from events e, lim
  where e.sid is not null and p_to >= p_from and p_to - p_from <= 366
    and e.created_at >= lim.a - interval '6 hours' and e.created_at < lim.b + interval '6 hours'
  group by e.funnel_id, e.sid
), d as (
  select f, to_char(t at time zone 'Europe/Berlin', 'YYYY-MM-DD') k, count(*) v, count(*) filter (where s) s, count(*) filter (where l) l
  from ses, lim where t >= lim.a and t < lim.b group by 1, 2
)
select coalesce(jsonb_object_agg(f, x), '{}'::jsonb) from (
  select f, jsonb_build_object('v', sum(v), 's', sum(s), 'l', sum(l), 'daily', jsonb_object_agg(k, jsonb_build_object('v', v, 'l', l))) x from d group by f) y;
$$;
revoke all on function public.funnels_range(date, date) from public, anon;
grant execute on function public.funnels_range(date, date) to authenticated;
commit;
