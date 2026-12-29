-- TapTell – Besuche der Startseite taptell.de zählen, ohne Cookies und ohne Personenbezug
-- Gespeichert werden nur: zufällige Kennung je Seitenaufruf, Schritt, Quelle, Geräteart, Zeit. Keine IP, kein Browser, kein Name.
-- Schritte (type:k): view · sec:<abschnitt> · try:<k|b|f> · tryend:<k|b|f> · demo:0…4 · sent
-- Schreiben: site_track (öffentlich, jeder Schritt je Aufruf nur einmal). Lesen: site_stats (nur Admin).
create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  sid text not null,
  step text not null,
  src text not null default 'direkt',
  dev text not null default 'Handy',
  at timestamptz not null default now(),
  unique (sid, step)
);
create index if not exists site_events_at on public.site_events (at);
alter table public.site_events enable row level security;
revoke all on public.site_events from anon, authenticated;

create or replace function public.site_track(p_sid text, p_step text, p_src text default null, p_dev text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_sid is null or p_sid !~ '^[a-z0-9]{6,16}$' then return; end if;
  if p_step is null or p_step !~ '^(view|sent|sec:(vorteile|ablauf|dashboard|vergleich|funktionen|beispiele|faq|ende)|(try|tryend):[kbf]|demo:[0-4])$' then return; end if;
  -- Schutz vor Unfug: mehr als 6000 Einträge in einer Stunde kommen nicht von echten Besuchern
  if p_step = 'view' then
    if (select count(*) from site_events where at > now() - interval '1 hour') > 6000 then return; end if;
    if random() < 0.02 then delete from site_events where at < now() - interval '13 months'; end if;
  elsif not exists (select 1 from site_events where sid = p_sid and step = 'view' and at > now() - interval '12 hours') then return;
  end if;
  insert into site_events(sid, step, src, dev)
  values (p_sid, p_step,
          coalesce(nullif(regexp_replace(lower(left(btrim(coalesce(p_src, '')), 60)), '[^a-z0-9äöüß._ -]', '', 'g'), ''), 'direkt'),
          case when p_dev in ('Handy', 'Tablet', 'Desktop') then p_dev else 'Handy' end)
  on conflict (sid, step) do nothing;
end $$;
revoke all on function public.site_track(text, text, text, text) from public;
grant execute on function public.site_track(text, text, text, text) to anon, authenticated;

create or replace function public.site_stats(p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare d int := greatest(1, least(coalesce(p_days, 30), 365)); r jsonb;
begin
  if not public.is_admin() then raise exception 'Nur für Admins'; end if;
  with v as (select sid, src, dev, at from site_events where step = 'view' and at > now() - make_interval(days => d)),
       e as (select s.sid, s.step from site_events s join v using (sid)),
       q as (select v.src, count(*) n,
                    count(*) filter (where exists (select 1 from e where e.sid = v.sid and e.step like 'try:%')) t,
                    count(*) filter (where exists (select 1 from e where e.sid = v.sid and e.step = 'demo:0')) o,
                    count(*) filter (where exists (select 1 from e where e.sid = v.sid and e.step = 'sent')) s
               from v group by v.src order by n desc, v.src limit 12)
  select jsonb_build_object('days', d,
    'since', (select min(at) from site_events),
    'visits', (select count(*) from v),
    'before', (select count(*) from site_events where step = 'view' and at <= now() - make_interval(days => d) and at > now() - make_interval(days => 2 * d)),
    'steps', coalesce((select jsonb_object_agg(step, n) from (select step, count(*) n from e group by step) x), '{}'::jsonb),
    'tried', (select count(distinct sid) from e where step like 'try:%'),
    'devs', coalesce((select jsonb_object_agg(dev, n) from (select dev, count(*) n from v group by dev) x), '{}'::jsonb),
    'src', coalesce((select jsonb_agg(jsonb_build_object('s', src, 'n', n, 't', t, 'o', o, 'a', s) order by n desc, src) from q), '[]'::jsonb)) into r;
  return r;
end $$;
revoke all on function public.site_stats(int) from public, anon;
grant execute on function public.site_stats(int) to authenticated;
