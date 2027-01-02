-- Werbe-Wächter: meldet dem Admin, wenn auf einem Funnel mit laufender Werbung keine oder deutlich weniger Besucher ankommen
-- oder die Seite nicht lädt. Mehrfach ausführbar. Davor: sicherheit.sql (raise_alert, waechter_call), quellen.sql.
-- Dazu Edge Function „waechter“ (Aktion „pages“ ruft die überwachten Seiten auf). Dashboard: src/app/54-werbe-waechter.js.
-- Je Funnel einschaltbar, Standard aus. Nur der Admin sieht davon etwas.

create table if not exists public.ad_watch (
  funnel_id  text primary key references public.funnels(id) on delete cascade,
  active     boolean not null default true,
  scope      text not null default 'ads' check (scope in ('ads', 'all')),     -- nur Besuche aus Werbung oder alle
  hours      int check (hours between 1 and 72),                              -- feste Grenze in Stunden (nachts zählt nicht), leer = automatisch
  until      date,                                                            -- Ende der Werbung, danach schaltet sich der Wächter aus
  slug       text not null,                                                   -- Adresse, auf die die Anzeige zeigt (Stand beim Einschalten)
  base_from  timestamptz,                                                     -- Vergleichswerte erst ab hier (z. B. nach „Budget verringert“)
  clock_from timestamptz not null default now(),                              -- frühestens ab hier zählt die Zeit ohne Besucher
  paused_at  timestamptz,                                                     -- Werbung pausiert: weiter geht es mit den nächsten Besuchern
  alarm      text check (alarm in ('none', 'low', 'page')),
  alarm_at   timestamptz,
  page_fail  int not null default 0,
  page_at    timestamptz,
  page_err   text,
  log        jsonb not null default '[]'::jsonb,                              -- [{t, k, n}] die letzten 40 Einträge
  updated_at timestamptz not null default now()
);
alter table public.ad_watch enable row level security; -- keine Regeln: nur über die Funktionen unten
revoke all on public.ad_watch from anon, authenticated;

-- Besucher aus Werbung: eigene UTM-Kennungen von Meta (meta, fb, ig, an, msg, th), fbclid, gclid und andere Werbenetze
create or replace function public.ad_src(s text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(lower(s), '') ~ '(^meta|^fb|^ig$|^an$|^msg$|^th$|facebook|instagram|^google$|google.?ads|^bing$|tiktok|linkedin|pinterest|snapchat|^ads?$|anzeige)'
$$;

-- Ein Besuch = eine sid, gezählt wird der erste Aufruf. Ausgeblendete eigene Besuche zählen nie.
create or replace function public.watch_visits(p_funnel text, p_scope text, p_from timestamptz, p_to timestamptz) returns setof timestamptz
language sql stable security definer set search_path = public as $$
  select min(created_at) from events
  where funnel_id = p_funnel and type = 'view' and not own and sid is not null and created_at > p_from and created_at <= p_to
    and case p_scope when 'ads' then ad_src(split_part(meta, '|', 2)) when 'other' then not ad_src(split_part(meta, '|', 2)) else true end
  group by sid
$$;

-- Der Stand eines Funnels. Die Grenze kommt aus seinen eigenen Zahlen: Wie viele Besucher wären seit dem letzten normalerweise gekommen?
-- Erst ab „zero“ erwarteten Besuchern ohne einen einzigen ist die Lücke kein Zufall mehr. Nachts kommen weniger, das ist eingerechnet.
create or replace function public.watch_calc(w public.ad_watch, p_now timestamptz default now()) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  tz constant text := 'Europe/Berlin'; zero constant numeric := 5; min_h constant int := 3;
  v timestamptz[]; last timestamptz; first timestamptz; ref timestamptz; due timestamptz; t timestamptz; t0 timestamptz;
  cnt numeric[] := array_fill(0::numeric, array[24]); wt numeric[] := array_fill(0::numeric, array[24]); pri numeric[]; tot int; mix numeric; s numeric;
  rate numeric; nd int; rate2 numeric; nd2 int; acc numeric := 0; x numeric; h int; i int; learn boolean; st text := 'ok';
  n24 int; n48 int; today int; usual numeric := 0; other int; days jsonb;
begin
  select coalesce(array_agg(a order by a), '{}') into v from watch_visits(w.funnel_id, w.scope, p_now - interval '30 days', p_now) a;
  last := v[array_length(v, 1)]; ref := greatest(coalesce(last, w.clock_from), w.clock_from);

  -- Besucher je Tag: Mittelwert (Median) der vollen 24 Stunden vor dem letzten Besuch, höchstens 14 Tage, Tage ganz ohne Werbung davor zählen nicht
  select min(a) into first from unnest(v) a where a > greatest(coalesce(last, p_now) - interval '14 days', w.base_from);
  select percentile_cont(0.5) within group (order by c), count(*) into rate, nd from (
    select (select count(*) from unnest(v) a where a > last - make_interval(hours => 24 * (k + 1)) and a <= last - make_interval(hours => 24 * k)) c
    from generate_series(0, 13) k where last - make_interval(hours => 24 * (k + 1)) >= first - interval '12 hours') q;
  select count(*) into tot from unnest(v) a where a >= first;
  learn := last is null or nd < 3 or tot < 10 or coalesce(rate, 0) < 1;

  -- Verteilung über den Tag: eigene Zahlen, geglättet, gemischt mit einer üblichen (nachts wenig)
  pri := array[.6,.45,.4,.4,.45,.6,.9,1.1,1.15,1.2,1.2,1.2,1.25,1.25,1.2,1.2,1.25,1.3,1.35,1.4,1.45,1.4,1.2,.8];
  select sum(a) into s from unnest(pri) a;
  for h, i in select extract(hour from a at time zone tz)::int, count(*) from unnest(v) a where a >= first group by 1 loop cnt[h + 1] := i; end loop;
  mix := tot / (tot + 80.0);
  for h in 0..23 loop
    wt[h + 1] := (1 - mix) * pri[h + 1] / s + mix * (cnt[(h + 23) % 24 + 1] + 2 * cnt[h + 1] + cnt[(h + 1) % 24 + 1]) / 4 / greatest(tot, 1);
  end loop;

  -- Ab wann es auffällt
  if w.hours is not null then
    t := ref; -- feste Grenze: Stunden zwischen 6 und 23 Uhr
    for i in 1..400 loop
      exit when acc >= w.hours; h := extract(hour from t at time zone tz);
      t0 := least(date_trunc('hour', t) + interval '1 hour', case when h between 6 and 22 then t + make_interval(secs => ((w.hours - acc) * 3600)::float) else 'infinity' end);
      if h between 6 and 22 then acc := acc + extract(epoch from t0 - t) / 3600; end if; t := t0;
      exit when w.hours - acc < 0.001;
    end loop;
    due := t;
  elsif learn then due := ref + case when nd >= 3 then interval '48 hours' else interval '24 hours' end; -- noch keine Vergleichswerte
  else
    t := ref;
    for i in 1..400 loop
      h := extract(hour from t at time zone tz); t0 := date_trunc('hour', t) + interval '1 hour'; x := rate * wt[h + 1] * extract(epoch from t0 - t) / 3600;
      if acc + x >= zero then t := t + (t0 - t) * ((zero - acc) / x)::float; exit; end if;
      acc := acc + x; t := t0;
    end loop;
    due := greatest(t, ref + make_interval(hours => min_h));
  end if;
  if p_now >= due then st := 'none'; end if;

  select count(*) filter (where a > p_now - interval '24 hours'), count(*) filter (where a > p_now - interval '48 hours'), count(*) filter (where a >= date_trunc('day', p_now at time zone tz) at time zone tz)
    into n24, n48, today from unnest(v) a;
  for h in 0..23 loop
    usual := usual + rate * wt[h + 1] * least(1, greatest(0, extract(epoch from (p_now at time zone tz) - date_trunc('day', p_now at time zone tz)) / 3600 - h));
  end loop;

  -- Deutlich weniger: die letzten 48 Stunden gegen die Tage davor
  if st = 'ok' and w.hours is null and w.clock_from <= p_now - interval '48 hours' then
    select min(a) into first from unnest(v) a where a > greatest(p_now - interval '16 days', w.base_from);
    select percentile_cont(0.5) within group (order by c), count(*) into rate2, nd2 from (
      select (select count(*) from unnest(v) a where a > p_now - make_interval(hours => 48 + 24 * (k + 1)) and a <= p_now - make_interval(hours => 48 + 24 * k)) c
      from generate_series(0, 13) k where p_now - make_interval(hours => 48 + 24 * (k + 1)) >= first - interval '12 hours') q;
    if nd2 >= 4 and rate2 * 2 >= 8 and n48 <= rate2 * 2 * 0.3 then st := 'low'; end if;
  end if;

  select count(*) into other from watch_visits(w.funnel_id, 'other', ref, p_now);
  select jsonb_agg(c order by d) into days from (
    select d, (select count(*) from unnest(v) a where (a at time zone tz)::date = d::date) c
    from generate_series((p_now at time zone tz)::date - 13, (p_now at time zone tz)::date, interval '1 day') d) q;
  return jsonb_build_object('state', st, 'learn', learn, 'last', last, 'due', due, 'ref', ref, 'rate', round(coalesce(rate, 0), 1), 'rate2', rate2,
    'today', today, 'usual', round(coalesce(usual, 0), 1), 'n24', n24, 'n48', n48, 'other', other, 'days', days);
end $$;

create or replace function public.watch_note(w public.ad_watch, p_k text, p_n text default null) returns jsonb
language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(x order by o), '[]'::jsonb) from (
    select x, o from jsonb_array_elements(w.log || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('t', now(), 'k', p_k, 'n', nullif(left(p_n, 300), ''))))) with ordinality q(x, o) order by o desc limit 40) y
$$;

create or replace function public.watch_when(t timestamptz) returns text
language sql stable set search_path = public as $$
  select case (t at time zone 'Europe/Berlin')::date - (now() at time zone 'Europe/Berlin')::date when 0 then 'heute' when -1 then 'gestern' else to_char(t at time zone 'Europe/Berlin', 'DD.MM.') end || to_char(t at time zone 'Europe/Berlin', ' HH24:MI') || ' Uhr'
$$;

-- Alle 10 Minuten: Stand rechnen, melden, von selbst entwarnen. Zu den Besuchen wird nachts (22 bis 7 Uhr) nicht gemeldet.
create or replace function public.watch_ads() returns void
language plpgsql security definer set search_path = public as $$
declare w ad_watch; f record; c jsonb; neu text; k text; n int; h int := extract(hour from now() at time zone 'Europe/Berlin'); who text; ttl text; txt text;
begin
  for w in select * from ad_watch where active order by funnel_id for update skip locked loop
    begin
      k := 'besuche:' || w.funnel_id;
      select fu.name, fu.slug, fu.status, cl.name kunde into f from funnels fu left join clients cl on cl.id = fu.client_id where fu.id = w.funnel_id;
      if w.until is not null and w.until < (now() at time zone 'Europe/Berlin')::date then
        update ad_watch set active = false, alarm = null, alarm_at = null, log = watch_note(w, 'ende'), updated_at = now() where funnel_id = w.funnel_id;
        update admin_alerts set resolved_at = now() where key = k and resolved_at is null; continue;
      end if;
      if w.paused_at is not null then
        select count(*) into n from watch_visits(w.funnel_id, w.scope, greatest(w.paused_at + interval '1 hour', now() - interval '24 hours'), now());
        if n >= 2 then update ad_watch set paused_at = null, clock_from = now(), log = watch_note(w, 'weiter'), updated_at = now() where funnel_id = w.funnel_id; end if;
        continue;
      end if;
      c := watch_calc(w); neu := null;
      if w.page_fail >= 2 then neu := 'page';
      elsif w.alarm = 'none' then -- Entwarnung erst nach zwei Besuchern, ein einzelner kann ein Test sein
        select count(*) into n from watch_visits(w.funnel_id, w.scope, w.alarm_at, now()); if n < 2 then neu := 'none'; end if;
      elsif c->>'state' = 'none' then neu := 'none';
      elsif c->>'state' = 'low' or (w.alarm = 'low' and (c->>'n24')::numeric < (c->>'rate')::numeric * 0.5) then neu := 'low'; end if;
      continue when neu is not distinct from w.alarm;
      if neu is null then
        update ad_watch set alarm = null, alarm_at = null, clock_from = case when w.alarm = 'page' then clock_from else now() end, log = watch_note(w, 'wieder', w.alarm), updated_at = now() where funnel_id = w.funnel_id;
        update admin_alerts set resolved_at = now() where key = k and resolved_at is null; continue;
      end if;
      continue when neu <> 'page' and (h >= 22 or h < 7);
      who := '„' || left(f.name, 80) || '“';
      ttl := case neu when 'page' then who || ' lädt nicht' when 'none' then who || ': keine Besucher mehr' || case w.scope when 'ads' then ' aus der Werbung' else '' end else who || ': deutlich weniger Besucher' end;
      txt := concat_ws(E'\n',
        case when neu = 'page' then 'Grund: ' || coalesce(w.page_err, 'Seite antwortet nicht') end,
        case when neu = 'page' then 'Adresse: taptell.de/' || w.slug end,
        case when neu <> 'page' then 'Letzter Besuch: ' || coalesce(watch_when((c->>'last')::timestamptz), 'noch keiner') end,
        case when neu = 'none' and not (c->>'learn')::boolean then 'Sonst: rund ' || round((c->>'rate')::numeric) || ' Besucher am Tag' end,
        case when neu = 'low' then 'Letzte 48 Std.: ' || (c->>'n48') || ' Besucher, sonst rund ' || coalesce(round((c->>'rate2')::numeric * 2)::text, '?') end,
        case when neu <> 'page' and w.page_at is not null and w.page_fail = 0 then case when neu = 'none' and w.scope = 'ads' and (c->>'other')::int > 2
          then 'Die Seite lädt, und über andere Wege kommen Besucher an. Es liegt also eher an der Anzeige.' else 'Die Seite selbst lädt. Schau in den Werbeanzeigenmanager.' end end,
        case when f.kunde is not null then 'Kunde: ' || f.kunde end);
      update ad_watch set alarm = neu, alarm_at = now(), log = watch_note(w, 'alarm', neu), updated_at = now() where funnel_id = w.funnel_id;
      update admin_alerts set resolved_at = now() where key = k and resolved_at is null;
      perform raise_alert(k, ttl, txt);
    exception when others then raise warning 'Werbe-Wächter %: %', w.funnel_id, sqlerrm;
    end;
  end loop;
  if exists (select 1 from ad_watch where active and paused_at is null) then perform waechter_call('{"action":"pages"}'::jsonb); end if;
end $$;

-- Ergebnis des Seitenaufrufs durch „waechter“
create or replace function public.watch_page(p_funnel text, p_err text) returns void
language sql security definer set search_path = public as $$
  update ad_watch set page_fail = case when p_err is null then 0 else least(page_fail + 1, 1000) end, page_err = left(p_err, 200), page_at = now() where funnel_id = p_funnel
$$;

-- ---------- Dashboard (nur Admin) ----------
-- Alle überwachten Funnels mit Stand, dazu (cand) Funnels, auf denen gerade Besucher aus Werbung ankommen und über die noch nicht entschieden ist
create or replace function public.watch_list() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Nur für Admins' using errcode = '42501'; end if;
  return jsonb_build_object(
    'rows', coalesce((select jsonb_agg(to_jsonb(w) - 'updated_at' || case when w.active then jsonb_build_object('calc', watch_calc(w)) else '{}'::jsonb end order by w.funnel_id) from ad_watch w), '[]'::jsonb),
    'cand', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'n', x.n) order by x.n desc) from funnels f,
      lateral (select count(*) n from watch_visits(f.id, 'ads', now() - interval '3 days', now())) x
      where f.status = 'live' and x.n >= 3 and not exists (select 1 from ad_watch w where w.funnel_id = f.id)), '[]'::jsonb));
end $$;

-- Ein- und ausschalten, Einstellungen
create or replace function public.watch_save(p_funnel text, p_on boolean, p_scope text default 'ads', p_hours int default null, p_until date default null) returns void
language plpgsql security definer set search_path = public as $$
declare w ad_watch; s text; l timestamptz; was boolean;
begin
  if not is_admin() then raise exception 'Nur für Admins' using errcode = '42501'; end if;
  select slug into s from funnels where id = p_funnel; if s is null then raise exception 'Funnel nicht gefunden'; end if;
  select active into was from ad_watch where funnel_id = p_funnel for update;
  insert into ad_watch (funnel_id, active, slug) values (p_funnel, false, s) on conflict do nothing;
  select * into w from ad_watch where funnel_id = p_funnel;
  w.active := p_on; w.scope := coalesce(p_scope, 'ads'); w.hours := p_hours; w.until := p_until;
  if p_on and was is distinct from true then
    -- Frisch eingeschaltet: Kamen in den letzten zwei Tagen Besucher, gilt deren Verlauf; sonst läuft die Zeit ab jetzt
    select max(a) into l from watch_visits(p_funnel, w.scope, now() - interval '48 hours', now()) a;
    w.clock_from := case when l is null then now() else now() - interval '3 days' end;
    w.slug := s; w.paused_at := null; w.alarm := null; w.alarm_at := null; w.page_fail := 0; w.page_at := null; w.page_err := null; w.log := watch_note(w, 'an');
  elsif not p_on and was then w.alarm := null; w.alarm_at := null; w.paused_at := null; w.log := watch_note(w, 'aus'); end if;
  update ad_watch set active = w.active, scope = w.scope, hours = w.hours, until = w.until, clock_from = w.clock_from, slug = w.slug, paused_at = w.paused_at, alarm = w.alarm, alarm_at = w.alarm_at,
    page_fail = w.page_fail, page_at = w.page_at, page_err = w.page_err, log = w.log, updated_at = now() where funnel_id = p_funnel;
  if not p_on then update admin_alerts set resolved_at = now() where key = 'besuche:' || p_funnel and resolved_at is null; end if;
end $$;

-- Grund angeben (auch ohne Alarm): bestimmt, wie es weitergeht
--   budget  Vergleichswerte beginnen neu    pause  still, bis wieder Besucher kommen    beendet  Wächter aus
--   normal / behoben / sonst  Meldung erledigt, die Zeit zählt ab jetzt neu
create or replace function public.watch_reason(p_funnel text, p_reason text, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
declare w ad_watch; s text; t text := nullif(btrim(coalesce(p_note, '')), '');
begin
  if not is_admin() then raise exception 'Nur für Admins' using errcode = '42501'; end if;
  if p_reason not in ('budget', 'pause', 'beendet', 'normal', 'behoben', 'sonst') then raise exception 'Unbekannter Grund'; end if;
  select * into w from ad_watch where funnel_id = p_funnel for update; if not found then raise exception 'Wird nicht überwacht'; end if;
  select slug into s from funnels where id = p_funnel;
  update ad_watch set active = p_reason <> 'beendet', paused_at = case when p_reason = 'pause' then now() end, base_from = case when p_reason = 'budget' then now() else base_from end,
    clock_from = now(), alarm = null, alarm_at = null, page_fail = 0, slug = s, log = watch_note(w, 'g:' || p_reason, t), updated_at = now() where funnel_id = p_funnel;
  update admin_alerts set resolved_at = now() where key = 'besuche:' || p_funnel and resolved_at is null;
end $$;

revoke all on function public.watch_visits(text, text, timestamptz, timestamptz), public.watch_calc(public.ad_watch, timestamptz), public.watch_note(public.ad_watch, text, text), public.watch_when(timestamptz),
  public.watch_ads(), public.watch_page(text, text), public.watch_list(), public.watch_save(text, boolean, text, int, date), public.watch_reason(text, text, text), public.ad_src(text) from public, anon, authenticated;
grant execute on function public.watch_page(text, text) to service_role;
grant execute on function public.watch_list(), public.watch_save(text, boolean, text, int, date), public.watch_reason(text, text, text) to authenticated;
grant select on public.ad_watch to service_role;

select cron.unschedule(jobid) from cron.job where jobname = 'taptell-werbe-waechter';
select cron.schedule('taptell-werbe-waechter', '*/10 * * * *', $$ select public.watch_ads() $$);
