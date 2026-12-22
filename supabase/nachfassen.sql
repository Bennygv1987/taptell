-- Nachfassen: TapTell fragt per Mail nach, wie der Stand einer offenen Anfrage ist. Mehrfach ausführbar.
-- Reihenfolge: erst diese Datei, dann supabase/lead-link.sql, dann lead-notify deployen.
-- Standardmäßig überall aus. Einstellung je Kunde in clients.data.follow, je Funnel in funnels.settings.automation.follow
-- (mode: client = wie beim Kunden, off = aus, own = eigene Werte). Standardwerte gleich halten mit FOLLOW_DEFAULTS in _shared/automation-mail.mjs.
create extension if not exists pg_cron;
alter table public.leads add column if not exists confirmed_at timestamptz; -- wie in lead-link.sql

-- An jedem Eingang: seit wann der Status gilt (setzt nur der Server), Wiedervorlage, Grund bei „Verloren“
alter table public.leads add column if not exists stage_at timestamptz;
alter table public.leads add column if not exists follow_on date;
alter table public.leads add column if not exists lost_reason text;
-- Zuständiger Mitarbeiter: id aus clients.data.team (mitarbeiter.sql)
alter table public.leads add column if not exists assignee text;
-- Verlauf, schreibt nur der Trigger: {at, by, f, t, g} Statuswechsel (von, nach, Grund), {at, by, d} Erinnerung oder {at, by, a} zuständig (Name, leer = niemand).
-- by: 'admin', 'link' (Mail oder Kundenlink) oder der Name des Logins
alter table public.leads add column if not exists history jsonb not null default '[]'::jsonb;

-- Wie oft per Mail schon nachgefragt wurde
create table if not exists public.lead_follow (
  lead_id   text primary key references public.leads(id) on delete cascade,
  n         int not null default 0,
  last_at   timestamptz,
  prev_last timestamptz
);
alter table public.lead_follow enable row level security; -- keine Regeln: nur der Server liest und schreibt
revoke all on public.lead_follow from anon, authenticated;

-- Höchstens eine Runde je Einstellung und Tag
create table if not exists public.follow_log (
  key        text not null,
  day        date not null,
  created_at timestamptz not null default now(),
  primary key (key, day)
);
alter table public.follow_log enable row level security;
revoke all on public.follow_log from anon, authenticated;

create or replace function public.follow_num(p text, p_def int, p_min int, p_max int) returns int
language sql immutable set search_path = public as $$
  select least(p_max, greatest(p_min, case when p ~ '^\d{1,6}$' then p::int else p_def end));
$$;

-- Gültige Einstellung eines Funnels, null = aus. Feedback wird nie nachgefasst, über die Kundeneinstellung nur freigeschaltete Funnels.
-- Hauptschalter je Kunde (clients.data.followUse, Standard aus): ohne ihn keine Mails und keine Erinnerungen, auch bei eigener Einstellung im Funnel
create or replace function public.follow_ui(f public.funnels) returns boolean
language sql stable security definer set search_path = public as $$
  select f.client_id is null or exists (select 1 from clients c where c.id = f.client_id and c.data->>'followUse' = 'true')
$$;
create or replace function public.follow_cfg(f public.funnels) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare o jsonb := f.settings#>'{automation,follow}'; c jsonb;
begin
  if f.id is null or f.deleted_at is not null or lead_link_feedback(f) then return null; end if;
  if o->>'mode' = 'off' or not follow_ui(f) then return null; end if;
  if o->>'mode' = 'own' then
    return case when o->>'on' = 'true' then o || jsonb_build_object('key', 'f:' || f.id) end;
  end if;
  if f.client_id is null or not f.shared then return null; end if;
  select data->'follow' into c from clients where id = f.client_id;
  return case when c->>'on' = 'true' then c || jsonb_build_object('key', 'c:' || f.client_id) end;
end $$;

-- Tage bis zur Nachfrage für einen Status, 0 = für diesen Status nicht nachfragen
create or replace function public.follow_days(cfg jsonb, p_status text) returns int
language sql immutable set search_path = public as $$
  select case coalesce(nullif(p_status, ''), 'neu')
    when 'neu' then follow_num(cfg#>>'{days,neu}', 1, 0, 90)
    when 'kontaktiert' then follow_num(cfg#>>'{days,kontaktiert}', 3, 0, 90)
    when 'angebot' then follow_num(cfg#>>'{days,angebot}', 7, 0, 90)
    else 0 end;
$$;

-- Jeder Statuswechsel zählt, egal ob im Dashboard, auf der Anfrage-Seite oder aus der Mail: Die Uhr beginnt neu,
-- eine alte Wiedervorlage fällt weg. Einen Grund gibt es nur bei „Verloren“.
create or replace function public.lead_stage() returns trigger
language plpgsql security definer set search_path = public as $$
declare h jsonb := coalesce(old.history, '[]'::jsonb); la jsonb := h->-1; e jsonb; who text;
begin
  if new.status is distinct from old.status then
    new.stage_at := now();
    if new.follow_on is not distinct from old.follow_on then new.follow_on := null; end if;
  else new.stage_at := old.stage_at; end if;
  if new.status is distinct from 'verloren' then new.lost_reason := null; end if;
  new.lost_reason := nullif(left(btrim(new.lost_reason), 60), '');
  if new.status is distinct from old.status or (new.follow_on is not null and new.follow_on is distinct from old.follow_on) then
    delete from lead_follow where lead_id = new.id;
  end if;
  if new.status is distinct from old.status then
    -- Gleich wieder rückgängig gemacht: beide Schritte weglassen
    if la->>'f' = new.status and la->>'t' = old.status and (la->>'at')::timestamptz > now() - interval '2 minutes' then h := h - (-1);
    else e := jsonb_build_object('f', old.status, 't', new.status); end if;
  elsif new.follow_on is not null and new.follow_on is distinct from old.follow_on then
    if la ? 'd' then h := h - (-1); end if;
    e := jsonb_build_object('d', new.follow_on);
  end if;
  if e is not null then
    if auth.uid() is null then who := 'link';
    else select case when p.role = 'admin' then 'admin' else coalesce(nullif(btrim(p.name), ''), 'Kunde') end into who from profiles p where p.id = auth.uid(); end if;
    h := h || jsonb_build_array(e || jsonb_build_object('at', now(), 'by', coalesce(who, 'Kunde')));
  end if;
  new.assignee := nullif(left(new.assignee, 40), '');
  if new.assignee is distinct from old.assignee then
    if h->-1 ? 'a' and (h->-1->>'at')::timestamptz > now() - interval '2 minutes' then h := h - (-1); end if;
    if auth.uid() is null then who := 'link';
    else select case when p.role = 'admin' then 'admin' else coalesce(nullif(btrim(p.name), ''), 'Kunde') end into who from profiles p where p.id = auth.uid(); end if;
    h := h || jsonb_build_array(jsonb_build_object('at', now(), 'by', coalesce(who, 'Kunde'), 'a', case when new.assignee is null then '' else coalesce((
      select x->>'n' from funnels f join clients c on c.id = f.client_id, jsonb_array_elements(c.data->'team') x where f.id = new.funnel_id and x->>'id' = new.assignee limit 1), 'Mitarbeiter') end));
  end if;
  if new.status = 'verloren' and h->-1->>'t' = 'verloren' and (h->-1->>'g') is distinct from new.lost_reason then
    h := jsonb_set(h, '{-1}', (h->-1) || jsonb_build_object('g', new.lost_reason));
  end if;
  if jsonb_array_length(h) > 100 then h := h - 0; end if;
  new.history := h;
  return new;
end $$;
drop trigger if exists lead_stage on public.leads;
create trigger lead_stage before update on public.leads for each row execute function public.lead_stage();

-- Eigene Status-Namen und Gründe: Funnel (settings.automation.stages) vor Kunde (clients.data.stages, nur Anfragen).
-- Standard-Gründe gleich halten mit LOST_REASONS in _shared/automation-mail.mjs. Bewerbungen haben keine Gründe.
create or replace function public.lead_stages(f public.funnels) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare o jsonb := f.settings#>'{automation,stages}'; c jsonb; bw boolean := lead_link_kind(f) = 'bewerbung';
begin
  if lead_link_feedback(f) then return '{}'::jsonb; end if;
  if not bw then select data->'stages' into c from clients where id = f.client_id; end if;
  return jsonb_build_object(
    'names', case when jsonb_typeof(c->'names') = 'object' then c->'names' else '{}'::jsonb end || case when jsonb_typeof(o->'names') = 'object' then o->'names' else '{}'::jsonb end,
    'reasons', case when bw then '[]'::jsonb when jsonb_typeof(o->'reasons') = 'array' then o->'reasons' when jsonb_typeof(c->'reasons') = 'array' then c->'reasons'
      else '["Keine Antwort", "Zu teuer", "Kein Interesse", "Anderer Anbieter"]'::jsonb end);
end $$;

-- Fällige Eingänge übernehmen und gleich vormerken, damit nichts doppelt rausgeht. Je Einstellung höchstens 10 am Tag, der Rest folgt am nächsten.
create or replace function public.follow_claim(p_now timestamptz default now()) returns jsonb
language plpgsql security definer set search_path = public as $$
declare loc timestamp := p_now at time zone 'Europe/Berlin'; today date := loc::date; g record; due jsonb; res jsonb := '[]'::jsonb;
begin
  perform pg_advisory_xact_lock(hashtext('taptell-nachfassen'));
  for g in
    select x.cfg->>'key' as key, (array_agg(x.cfg))[1] as cfg, array_agg(x.id) as funnels, min(x.client_id) as client_id
    from (select f.id, f.client_id, follow_cfg(f) as cfg from funnels f where f.deleted_at is null) x
    where x.cfg is not null group by x.cfg->>'key'
  loop
    if extract(hour from loc) < follow_num(g.cfg->>'hour', 8, 6, 19) or extract(hour from loc) >= 20 then continue; end if;
    if coalesce(g.cfg->>'weekdays', 'true') <> 'false' and extract(isodow from loc) > 5 then continue; end if;
    if exists (select 1 from follow_log where key = g.key and day = today) then continue; end if;
    select jsonb_agg(jsonb_build_object('id', d.id, 'days', d.days, 'last', d.last) order by d.at) into due from (
      select l.id, l.created_at as at, coalesce(k.n, 0) + 1 >= follow_num(g.cfg->>'max', 3, 1, 20) as last, today - (coalesce(l.stage_at, l.created_at) at time zone 'Europe/Berlin')::date as days
      from leads l left join lead_follow k on k.lead_id = l.id
      where l.funnel_id = any(g.funnels) and coalesce(nullif(l.status, ''), 'neu') in ('neu', 'kontaktiert', 'angebot')
        and coalesce(l.data->>'test', 'false') <> 'true' and coalesce(l.data->>'demo', 'false') <> 'true'
        -- nur Eingänge ab dem Einschalten, auf Wunsch auch die der 30 Tage davor
        and (l.created_at at time zone 'Europe/Berlin')::date >= (case when g.cfg->>'from' ~ '^\d{4}-\d\d-\d\d$' then (g.cfg->>'from')::date else today end) - (case when g.cfg->>'old' = 'true' then 30 else 0 end)
        and coalesce(k.n, 0) < follow_num(g.cfg->>'max', 3, 1, 20)
        and (l.follow_on is null or l.follow_on <= today)
        and case when l.follow_on is not null and (k.last_at is null or (k.last_at at time zone 'Europe/Berlin')::date < l.follow_on) then true
          else follow_days(g.cfg, l.status) > 0 and today - (greatest(coalesce(l.stage_at, l.created_at), k.last_at) at time zone 'Europe/Berlin')::date >= follow_days(g.cfg, l.status) end
      order by l.created_at limit 10) d;
    if due is null then continue; end if;
    insert into follow_log (key, day) values (g.key, today);
    insert into lead_follow as k (lead_id, n, last_at) select x->>'id', 1, p_now from jsonb_array_elements(due) x
    on conflict (lead_id) do update set n = k.n + 1, prev_last = k.last_at, last_at = p_now;
    res := res || jsonb_build_object('key', g.key, 'client_id', g.client_id, 'cfg', g.cfg, 'leads', due);
  end loop;
  return res;
end $$;

-- Versand gescheitert: Vormerkung zurücknehmen, die nächste volle Stunde versucht es noch einmal
create or replace function public.follow_release(p_key text, p_leads text[], p_now timestamptz default now()) returns void
language sql security definer set search_path = public as $$
  delete from follow_log where key = p_key and day = (p_now at time zone 'Europe/Berlin')::date;
  update lead_follow set n = greatest(0, n - 1), last_at = prev_last where lead_id = any(p_leads);
$$;

-- Notiz anhängen, gleiches Format wie die Notizen im Dashboard (fbNote in src/app/15-feedback.js). Gelesen werden Notizen über den Link nie.
create or replace function public.lead_note_add(p_lead text, p_text text) returns void
language plpgsql security definer set search_path = public as $$
declare t text := left(btrim(regexp_replace(coalesce(p_text, ''), '\s+', ' ', 'g')), 1000);
begin
  if t = '' then raise exception 'Notiz ist leer'; end if;
  if (select length(notes) from leads where id = p_lead) > 20000 then raise exception 'Zu viele Notizen'; end if;
  update leads set notes = notes || case when notes = '' then '' else E'\n' end || to_char(now() at time zone 'Europe/Berlin', 'DD.MM.YYYY, HH24:MI') || ' · ' || t, confirmed_at = coalesce(confirmed_at, now()) where id = p_lead;
end $$;

create or replace function public.lead_link_note(p_token text, p_text text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare i text := lead_link_find(p_token);
begin
  if i is null then return jsonb_build_object('gone', true); end if;
  perform 1 from leads where id = i for update;
  perform lead_note_add(i, p_text);
  -- Wer eine Notiz schreibt, ist dran: Die nächste Nachfrage zählt ab heute
  insert into lead_follow (lead_id, last_at) values (i, now()) on conflict (lead_id) do update set last_at = now();
  return jsonb_build_object('ok', true);
end $$;

-- Wiedervorlage; p_miss = „Nicht erreicht“, landet zusätzlich als Notiz bei der Anfrage. Gilt auch für „Heute dran“ im Dashboard, darum ohne eingeschaltete Mails.
create or replace function public.lead_link_later(p_token text, p_days int default null, p_miss boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare l leads; f funnels; cfg jsonb; d date;
begin
  select * into l from leads where id = lead_link_find(p_token) for update;
  if not found then return jsonb_build_object('gone', true); end if;
  select * into f from funnels where id = l.funnel_id;
  if lead_link_feedback(f) then raise exception 'Nicht für Feedback'; end if;
  if not follow_ui(f) then raise exception 'Nachfassen ist aus'; end if;
  cfg := coalesce(follow_cfg(f), '{}'::jsonb);
  if coalesce(nullif(l.status, ''), 'neu') not in ('neu', 'kontaktiert', 'angebot') then raise exception 'Schon abgeschlossen'; end if;
  d := (now() at time zone 'Europe/Berlin')::date + least(60, greatest(1, coalesce(p_days, nullif(follow_days(cfg, l.status), 0), 3)));
  if coalesce(cfg->>'weekdays', 'true') <> 'false' and extract(isodow from d) > 5 then d := d + (8 - extract(isodow from d)::int); end if;
  if p_miss then perform lead_note_add(l.id, 'Nicht erreicht'); end if;
  update leads set confirmed_at = coalesce(confirmed_at, now()), follow_on = d where id = l.id; -- wer erinnert werden will, hat die Anfrage gesehen
  return jsonb_build_object('snooze', d);
end $$;

-- Grund zu „Verloren“: aus der eingestellten Liste oder frei, höchstens 60 Zeichen (leer = zurücknehmen). Nicht für Bewerbungen.
create or replace function public.lead_link_reason(p_token text, p_reason text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare l leads; f funnels;
begin
  select * into l from leads where id = lead_link_find(p_token) for update;
  if not found then return jsonb_build_object('gone', true); end if;
  select * into f from funnels where id = l.funnel_id;
  if l.status is distinct from 'verloren' or jsonb_array_length(lead_stages(f)->'reasons') = 0 then raise exception 'Grund unbekannt'; end if;
  update leads set lost_reason = left(btrim(regexp_replace(coalesce(p_reason, ''), '\s+', ' ', 'g')), 60) where id = l.id returning * into l;
  return jsonb_build_object('reason', l.lost_reason);
end $$;

-- Jede Stunde nachsehen; ohne eingeschaltetes Nachfassen passiert nichts (kein Aufruf der Funktion)
create or replace function public.kick_follow() returns void
language plpgsql security definer set search_path = public as $$
declare
  secret text;
  base   text := 'https://ounjoeqznxlnnvcvyaoj.supabase.co';
begin
  if not exists (select 1 from funnels f where f.deleted_at is null and follow_cfg(f) is not null) then return; end if;
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'lead_notify_secret' limit 1;
  if secret is null then return; end if;
  perform net.http_post(
    url     := base || '/functions/v1/lead-notify',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-taptell-secret', secret),
    body    := jsonb_build_object('action', 'follow')
  );
end $$;

revoke all on function public.follow_num(text, int, int, int), public.follow_cfg(public.funnels), public.follow_ui(public.funnels), public.follow_days(jsonb, text), public.lead_stage(), public.lead_stages(public.funnels),
  public.follow_claim(timestamptz), public.follow_release(text, text[], timestamptz), public.lead_note_add(text, text), public.kick_follow() from public, anon, authenticated;
grant execute on function public.follow_claim(timestamptz), public.follow_release(text, text[], timestamptz) to service_role;
revoke all on function public.lead_link_note(text, text), public.lead_link_later(text, int, boolean), public.lead_link_reason(text, text) from public;
grant execute on function public.lead_link_note(text, text), public.lead_link_later(text, int, boolean), public.lead_link_reason(text, text) to anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'taptell-nachfassen';
select cron.schedule('taptell-nachfassen', '10 * * * *', $$ select public.kick_follow() $$);
