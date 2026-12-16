-- TapTell: ein Tag Stunde für Stunde (Analytics → Übersicht → Tagesverlauf)
-- Einmal in Supabase ausführen. Liest nur, ändert keine Daten. Uhrzeiten gelten für Deutschland.
-- Ein Besuch zählt zu der Stunde, in der er begonnen hat, auch wenn die Anfrage später kommt.
-- Läuft mit den Rechten des Angemeldeten: Kunden sehen nur ihre Funnels, ausgeblendete eigene Besuche zählen nicht.
create or replace function public.funnel_day(p_funnel text, p_day date, p_source text default null)
returns jsonb language sql stable security invoker set search_path = public as $$
with lim as (
  select p_day::timestamp at time zone 'Europe/Berlin' a, (p_day + 1)::timestamp at time zone 'Europe/Berlin' b
), raw as (
  select e.type, e.meta, e.sid, e.created_at from events e, lim
  where e.funnel_id = p_funnel and e.sid is not null
    and e.created_at >= lim.a - interval '6 hours' and e.created_at < lim.b + interval '6 hours'
), ses as (
  select sid, min(created_at) t, bool_or(type = 'start') s, bool_or(type = 'lead') l from raw group by sid
), src as (
  select distinct on (sid) sid, public.tt_src_group(split_part(meta, '|', 2)) g
  from raw where type = 'view' and meta like '%|%' order by sid, created_at
), x as (
  select extract(hour from ses.t at time zone 'Europe/Berlin')::int h, ses.s, ses.l, coalesce(src.g, 'direkt') g
  from ses cross join lim left join src using (sid)
  where ses.t >= lim.a and ses.t < lim.b and (nullif(p_source, '') is null or src.g = p_source)
)
select coalesce(jsonb_object_agg(h, jsonb_build_object('v', v, 's', s, 'l', l, 'src', srcs)), '{}'::jsonb) from (
  select h, sum(n)::int v, sum(ns)::int s, sum(nl)::int l, jsonb_object_agg(g, n) srcs
  from (select h, g, count(*) n, count(*) filter (where s) ns, count(*) filter (where l) nl from x group by h, g) y
  group by h) z;
$$;
revoke all on function public.funnel_day(text, date, text) from public, anon;
grant execute on function public.funnel_day(text, date, text) to authenticated;
