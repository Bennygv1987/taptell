-- TapTell: Smart Analytics (Verlauf pro Seite, Zurückklicks, Felder, Antworten)
-- Einmal in Supabase ausführen. Bestehende Zählungen bleiben unverändert.
-- Ohne diese Datei läuft alles weiter; Smart Analytics zeigt dann nur Erreicht, Absprung und Zeit.
--
-- Neuer Ereignistyp 'ux' (meta = ein kurzer Schlüssel, nie eingegebener Text):
--   f:<block>            Feld wurde angetippt
--   e:<block>            Feld wurde beim Weiterklicken abgelehnt (Pflichtfeld leer, Format falsch)
--   a:<block>=<option>   Antwort gewählt
-- Jeder Schlüssel höchstens einmal pro Besuch.

-- 1) Ereignistyp erlauben
alter table public.events drop constraint if exists events_type_check;
alter table public.events add constraint events_type_check
  check (type in ('view','start','page','complete','click','lead','ux'));

-- 2) Zählen (gleiche Signatur wie tracking.sql, nur 'ux' zusätzlich erlaubt)
create or replace function public.track_event(p_slug text, p_type text, p_page text default null, p_meta text default null, p_sid text default null)
returns void language plpgsql security definer set search_path = public as $$
declare fid text;
begin
  if p_type not in ('view','start','page','click','lead','ux') then return; end if;
  if p_type = 'ux' and (p_sid is null or p_meta is null or p_meta !~ '^[fea]:[^=[:space:]]{1,40}(=[^[:cntrl:]]{1,70})?$') then return; end if;
  select id into fid from funnels where slug = p_slug and status = 'live';
  if fid is null then return; end if;
  insert into events(funnel_id, type, page_id, meta, sid)
  values (fid, p_type, left(p_page, 64), left(p_meta, 400), left(p_sid, 24));
end $$;
revoke all on function public.track_event(text, text, text, text, text) from public;
grant execute on function public.track_event(text, text, text, text, text) to anon, authenticated;

-- 3) Auswertung für Smart Analytics (respektiert RLS: Kunden sehen nur ihre eigenen Funnels)
create or replace function public.funnel_flow(p_funnel text, p_days int default 30, p_source text default null, p_device text default null)
returns jsonb language sql stable security invoker set search_path = public as $$
with allev as (
  select type, page_id, meta, sid, created_at from events
  where funnel_id = p_funnel and sid is not null
    and created_at > now() - make_interval(days => greatest(1, least(coalesce(p_days, 30), 365)))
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
  'days', greatest(1, least(coalesce(p_days, 30), 365)),
  'sessions', (select count(distinct sid) from ev),
  'starts', (select count(distinct sid) from ev where type = 'start'),
  'leads', (select count(*) from done),
  'reach', coalesce((select jsonb_object_agg(page_id, c) from (select page_id, count(distinct sid) c from pg group by page_id) x), '{}'::jsonb),
  'exits', coalesce((select jsonb_object_agg(page_id, c) from (select page_id, count(*) c from lastpg group by page_id) x), '{}'::jsonb),
  'secs',  coalesce((select jsonb_object_agg(page_id, s) from (
             select page_id, round(percentile_cont(0.5) within group (order by extract(epoch from (nxt - created_at))))::int s
             from pg where nxt is not null and nxt - created_at < interval '10 minutes' group by page_id) x), '{}'::jsonb),
  'trans', coalesce((select jsonb_agg(jsonb_build_object('f', page_id, 't', nxt_page, 'n', n)) from (
             select page_id, nxt_page, count(distinct sid) n from pg
             where nxt_page is not null and nxt_page <> page_id group by 1, 2) x), '[]'::jsonb),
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
revoke all on function public.funnel_flow(text, int, text, text) from public;
grant execute on function public.funnel_flow(text, int, text, text) to authenticated;
