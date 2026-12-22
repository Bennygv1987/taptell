-- Papierkorb für Eingänge, Sofort-Meldung bei Ausfällen, tägliches Backup. Mehrfach ausführbar.
-- Davor: schema, automation, mail-queue, lead-link, nachfassen, leadmarkt. Dazu die Edge Function „waechter“:
--   supabase functions deploy waechter --no-verify-jwt     (nutzt dieselben Secrets wie lead-notify)
-- Reihenfolge beim ersten Mal: erst lead-notify und waechter deployen, dann diese Datei ausführen.

-- ---------- 1) Papierkorb für Anfragen, Feedback und Bewerbungen ----------
-- Jedes Löschen (einzeln, mehrere, „Zurücksetzen“ je Kunde) legt den Eingang samt Links, Protokoll und Nachfass-Stand
-- hier ab. Nach 30 Tagen räumt „waechter“ ihn mit seinen Dateien endgültig weg. Kunden sehen diese Tabelle nie.
create table if not exists public.lead_trash (
  id         text primary key,
  lead       jsonb not null,
  extra      jsonb not null default '{}'::jsonb,
  deleted_at timestamptz not null default now(),
  deleted_by uuid
);
create index if not exists lead_trash_at on public.lead_trash (deleted_at);
alter table public.lead_trash enable row level security;
revoke all on public.lead_trash from anon, authenticated;
grant select, delete on public.lead_trash to authenticated;
drop policy if exists "admin reads trash" on public.lead_trash;
create policy "admin reads trash" on public.lead_trash for select using (public.is_admin());
drop policy if exists "admin empties trash" on public.lead_trash;
create policy "admin empties trash" on public.lead_trash for delete using (public.is_admin());

create or replace function public.lead_to_trash() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into lead_trash (id, lead, extra, deleted_by) values (old.id, to_jsonb(old), jsonb_build_object(
    'links',      coalesce((select jsonb_agg(to_jsonb(x)) from lead_links x where x.lead_id = old.id), '[]'::jsonb),
    'follow',     coalesce((select jsonb_agg(to_jsonb(x)) from lead_follow x where x.lead_id = old.id), '[]'::jsonb),
    'queue',      coalesce((select jsonb_agg(to_jsonb(x)) from mail_queue x where x.lead_id = old.id), '[]'::jsonb),
    'deliveries', coalesce((select jsonb_agg(to_jsonb(x)) from deliveries x where x.lead_id = old.id), '[]'::jsonb),
    'offers',     coalesce((select jsonb_agg(x.id) from market_offers x where x.lead_id = old.id), '[]'::jsonb)), auth.uid())
  on conflict (id) do update set lead = excluded.lead, extra = excluded.extra, deleted_at = now(), deleted_by = excluded.deleted_by;
  return old;
end $$;
drop trigger if exists leads_trash on public.leads;
create trigger leads_trash before delete on public.leads for each row execute function public.lead_to_trash();

-- Was im Papierkorb liegt, darf nicht als „neu“ zurückkommen: weder durch ein zweites, veraltetes Dashboard-Fenster
-- noch durch einen Funnel, der seine Anfrage erneut sendet. Sonst gingen alle Mails ein zweites Mal raus.
create or replace function public.lead_not_from_trash() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from lead_trash where id = new.id) then return null; end if;
  return new;
end $$;
drop trigger if exists leads_no_ghost on public.leads;
create trigger leads_no_ghost before insert on public.leads for each row execute function public.lead_not_from_trash();
revoke all on function public.lead_to_trash() from public, anon, authenticated;
revoke all on function public.lead_not_from_trash() from public, anon, authenticated;

-- Von Hand eingetragene Eingänge zählen in der Auswertung wie ein echter: ein Besuch, ein Start, die beantworteten Seiten,
-- eine Anfrage. Nur wenn der Admin einträgt; ein Funnel-Besucher kann das nicht auslösen (submit_lead zählt dort selbst).
create or replace function public.lead_manual_count() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_sid text := 'm' || left(md5(new.id), 11); v_src text; v_pages jsonb;
begin
  if not is_admin() then return new; end if;
  v_src := case when new.data->'utm'->>'utm_medium' = 'paid' then 'meta' else coalesce(nullif(new.data->'utm'->>'utm_source', ''), 'direkt') end;
  insert into events (funnel_id, type, meta, sid, created_at) values
    (new.funnel_id, 'view', '|' || left(replace(v_src, '|', ''), 60), v_sid, new.created_at),
    (new.funnel_id, 'start', null, v_sid, new.created_at),
    (new.funnel_id, 'lead', null, v_sid, new.created_at),
    (new.funnel_id, 'complete', null, null, new.created_at);
  -- Startseite plus alle Seiten mit Antworten
  select coalesce(published->'pages', pages) into v_pages from funnels where id = new.funnel_id;
  insert into events (funnel_id, type, page_id, sid, created_at)
    select distinct new.funnel_id, 'page', left(p, 64), v_sid, new.created_at from (
      select v_pages->0->>'id' p
      union select jsonb_array_elements_text(case when jsonb_typeof(new.data->'path') = 'array' then new.data->'path' else '[]'::jsonb end)) x where p is not null;
  return new;
end $$;
revoke all on function public.lead_manual_count() from public, anon, authenticated;
drop trigger if exists leads_manual_count on public.leads;
create trigger leads_manual_count after insert on public.leads for each row
  when (new.data->>'manual' = 'true' and new.funnel_id is not null) execute function public.lead_manual_count();

-- Wiederherstellen ohne Auslöser: keine Mail, kein Webhook, kein neues Marktplatz-Angebot
create or replace function public.lead_restore(p_ids text[]) returns setof public.leads
language plpgsql security definer set search_path = public as $$
declare t lead_trash;
begin
  if not is_admin() then raise exception 'Nur für Admins'; end if;
  -- Auslöser nur für diese Transaktion aus; ein Fehler dreht auch das zurück
  alter table leads disable trigger user; alter table deliveries disable trigger user;
  for t in select * from lead_trash where id = any(p_ids) for update loop
    insert into leads select (jsonb_populate_record(null::leads, t.lead ||
      case when exists (select 1 from funnels f where f.id = t.lead->>'funnel_id') then '{}'::jsonb else '{"funnel_id":null}'::jsonb end)).*
    on conflict (id) do nothing;
    insert into lead_links select * from jsonb_populate_recordset(null::lead_links, t.extra->'links') on conflict do nothing;
    insert into lead_follow select * from jsonb_populate_recordset(null::lead_follow, t.extra->'follow') on conflict do nothing;
    -- verzögerte Bestätigung nur, wenn sie noch aktuell ist
    insert into mail_queue select q.* from jsonb_populate_recordset(null::mail_queue, t.extra->'queue') q
      where (q.sent_at is not null or q.send_at > now() - interval '1 hour') and exists (select 1 from funnels f where f.id = q.funnel_id) on conflict do nothing;
    insert into deliveries (lead_id, funnel_id, kind, target, status, http_status, error, attempts, created_at)
      select d.lead_id, d.funnel_id, d.kind, d.target, d.status, d.http_status, d.error, d.attempts, d.created_at
      from jsonb_populate_recordset(null::deliveries, t.extra->'deliveries') d where exists (select 1 from funnels f where f.id = d.funnel_id);
    update market_offers o set lead_id = t.id where o.lead_id is null and to_jsonb(o.id) in (select jsonb_array_elements(t.extra->'offers'));
    delete from lead_trash where id = t.id;
  end loop;
  alter table leads enable trigger user; alter table deliveries enable trigger user;
  return query select * from leads where id = any(p_ids);
end $$;
revoke all on function public.lead_restore(text[]) from public, anon;
grant execute on function public.lead_restore(text[]) to authenticated;

-- ---------- 2) Meldungen an den Admin ----------
-- Gleiche Störung (key) = eine Meldung, die hochzählt. Benachrichtigt wird sofort, danach höchstens alle 6 Stunden.
-- Versand über „waechter“, bewusst getrennt von lead-notify: Fällt lead-notify aus, kommt die Meldung trotzdem.
create table if not exists public.admin_alerts (
  id          bigint generated always as identity primary key,
  key         text not null,
  title       text not null,
  body        text not null default '',
  lead_id     text,
  count       int not null default 1,
  first_at    timestamptz not null default now(),
  last_at     timestamptz not null default now(),
  notified_at timestamptz,
  sent        jsonb,
  resolved_at timestamptz
);
create unique index if not exists admin_alerts_open on public.admin_alerts (key) where resolved_at is null;
alter table public.admin_alerts enable row level security;
revoke all on public.admin_alerts from anon, authenticated;
grant select, update on public.admin_alerts to authenticated;
drop policy if exists "admin reads alerts" on public.admin_alerts;
create policy "admin reads alerts" on public.admin_alerts for select using (public.is_admin());
drop policy if exists "admin resolves alerts" on public.admin_alerts;
create policy "admin resolves alerts" on public.admin_alerts for update using (public.is_admin()) with check (public.is_admin());

create or replace function public.waechter_call(p_body jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare secret text; base text := 'https://ounjoeqznxlnnvcvyaoj.supabase.co';
begin
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'lead_notify_secret' limit 1;
  if secret is null then return; end if;
  perform net.http_post(url := base || '/functions/v1/waechter',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-taptell-secret', secret), body := p_body);
end $$;
revoke all on function public.waechter_call(jsonb) from public, anon, authenticated;

create or replace function public.raise_alert(p_key text, p_title text, p_body text, p_lead text default null) returns void
language plpgsql security definer set search_path = public as $$
declare a admin_alerts;
begin
  insert into admin_alerts as x (key, title, body, lead_id) values (left(p_key, 300), left(p_title, 200), left(p_body, 1000), p_lead)
  on conflict (key) where resolved_at is null do update set count = x.count + 1, last_at = now(), title = excluded.title, body = excluded.body, lead_id = excluded.lead_id
  returning * into a;
  if a.notified_at is null or a.notified_at < now() - interval '6 hours' then
    update admin_alerts set notified_at = now() where id = a.id;
    perform waechter_call(jsonb_build_object('action', 'alert', 'id', a.id));
  end if;
end $$;
revoke all on function public.raise_alert(text, text, text, text) from public, anon, authenticated;
grant execute on function public.raise_alert(text, text, text, text) to service_role;

-- Fehlgeschlagene Mail, Webhook, Push oder Meta-Meldung. Tests (Ziel „Test: …“) und bewusst Übersprungenes melden nichts.
create or replace function public.delivery_alert() returns trigger
language plpgsql security definer set search_path = public as $$
declare f text; l leads; what text;
begin
  begin
    select name into f from funnels where id = new.funnel_id;
    select * into l from leads where id = new.lead_id;
    what := case when new.kind = 'push' then 'Mitteilung aufs Handy' when new.target ~ '^Meta' then 'Meldung an Meta' when new.kind = 'webhook' then 'Webhook'
      when new.target ~ '^Nachfassen' then 'Nachfass-Mail' when l.email is not null and lower(new.target) = lower(l.email) then 'Bestätigung' else 'Benachrichtigung' end;
    perform raise_alert('zustellung:' || new.kind || ':' || coalesce(new.funnel_id, '') || ':' || new.target,
      what || ' nicht zugestellt',
      concat_ws(E'\n', 'Funnel: ' || f, 'Eingang: ' || coalesce(nullif(l.name, ''), l.email, l.phone), 'Ziel: ' || new.target, 'Grund: ' || coalesce(new.error, 'HTTP ' || new.http_status, 'unbekannt')), new.lead_id);
  exception when others then raise warning 'Meldung nicht angelegt: %', sqlerrm; -- das Protokoll selbst bleibt immer
  end;
  return new;
end $$;
revoke all on function public.delivery_alert() from public, anon, authenticated;
drop trigger if exists deliveries_alert on public.deliveries;
create trigger deliveries_alert after insert on public.deliveries for each row
  when (new.target not like 'Test: %' and (new.status = 'failed' or (new.status = 'skipped' and new.error like '%fehlt%'))) execute function public.delivery_alert();

-- Merkzettel je Eingang: lead-notify hakt ihn nach der Verarbeitung ab. Bleibt er offen, ist die Funktion ausgefallen
-- oder abgestürzt. Dann gäbe es nicht einmal einen Eintrag im Protokoll.
create table if not exists public.lead_jobs (
  lead_id   text primary key references public.leads(id) on delete cascade,
  queued_at timestamptz not null default now(),
  done_at   timestamptz,
  alerted   boolean not null default false
);
alter table public.lead_jobs enable row level security; -- keine Regeln: nur der Server
revoke all on public.lead_jobs from anon, authenticated;
create or replace function public.lead_job() returns trigger
language plpgsql security definer set search_path = public as $$
begin insert into lead_jobs (lead_id) values (new.id) on conflict do nothing; return new; end $$;
revoke all on function public.lead_job() from public, anon, authenticated;
drop trigger if exists leads_job on public.leads;
create trigger leads_job after insert on public.leads for each row when (new.funnel_id is distinct from 'taptell-manuell') execute function public.lead_job();

-- ---------- 3) Backup ----------
-- Jede Nacht ein Stand aller Tabellen im privaten Speicher „backups“, 14 Tage lang. Funnel-Versionen (groß, selbst schon
-- Sicherungen) nur sonntags. Einspielen: supabase/backup-einspielen.mjs. Nicht enthalten: Logins (auth) und Bilddateien.
create table if not exists public.backup_runs (
  id          bigint generated always as identity primary key,
  started_at  timestamptz not null default now(),
  finished_at timestamptz,
  ok          boolean,
  whole       boolean not null default false,
  folder      text,
  n_rows      bigint,
  bytes       bigint,
  error       text
);
alter table public.backup_runs enable row level security;
revoke all on public.backup_runs from anon, authenticated;
grant select on public.backup_runs to authenticated;
drop policy if exists "admin reads backups" on public.backup_runs;
create policy "admin reads backups" on public.backup_runs for select using (public.is_admin());

insert into storage.buckets (id, name, public) values ('backups', 'backups', false) on conflict (id) do update set public = false;
drop policy if exists "backups admin read" on storage.objects;
create policy "backups admin read" on storage.objects for select to authenticated using (bucket_id = 'backups' and public.is_admin());

-- Welche Tabellen, in welcher Reihenfolge sortiert, wie viele Zeilen. Neue Tabellen sind von selbst dabei.
create or replace function public.backup_tables(p_whole boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r record; n bigint; b bigint; res jsonb := '[]'::jsonb;
begin
  for r in select c.oid, c.relname::text as t, (select array_agg(a.attname::text order by array_position(i.indkey::int[], a.attnum::int)) from pg_index i join pg_attribute a on a.attrelid = c.oid and a.attnum = any(i.indkey) where i.indrelid = c.oid and i.indisprimary) as pk
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' order by c.relname loop
    continue when r.t in ('backup_runs', 'lead_jobs') or (not p_whole and r.t in ('funnel_versions', 'funnel_backups'));
    execute format('select count(*) from public.%I', r.t) into n;
    b := pg_total_relation_size(r.oid);
    res := res || jsonb_build_array(jsonb_build_object('t', r.t, 'pk', coalesce(to_jsonb(r.pk), '[]'::jsonb), 'n', n, 'bytes', b));
  end loop;
  return res;
end $$;
revoke all on function public.backup_tables(boolean) from public, anon, authenticated;
grant execute on function public.backup_tables(boolean) to service_role;

-- Startet nachts stündlich neu, bis ein Lauf geklappt hat
create or replace function public.kick_backup(p_force boolean default false) returns bigint
language plpgsql security definer set search_path = public as $$
declare i bigint; w boolean := extract(isodow from now() at time zone 'Europe/Berlin') = 7;
begin
  if not p_force and exists (select 1 from backup_runs where ok and started_at > now() - interval '12 hours') then return null; end if;
  if exists (select 1 from backup_runs where ok is null and started_at > now() - interval '10 minutes') then return null; end if;
  insert into backup_runs (whole) values (w or p_force or not exists (select 1 from backup_runs where ok and whole)) returning id, whole into i, w;
  perform waechter_call(jsonb_build_object('action', 'backup', 'run', i, 'whole', w));
  return i;
end $$;
revoke all on function public.kick_backup(boolean) from public, anon, authenticated;
create or replace function public.backup_now() returns bigint
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Nur für Admins'; end if;
  return kick_backup(true);
end $$;
revoke all on function public.backup_now() from public, anon;
grant execute on function public.backup_now() to authenticated;

-- ---------- 4) Wächter: alle 5 Minuten ----------
create or replace function public.watch() returns void
language plpgsql security definer set search_path = public as $$
declare r record; n int;
begin
  for r in select j.lead_id, l.name, l.email, l.phone, l.funnel_name from lead_jobs j join leads l on l.id = j.lead_id
    where j.done_at is null and not j.alerted and j.queued_at between now() - interval '2 days' and now() - interval '10 minutes' limit 20 loop
    perform raise_alert('offen:' || r.lead_id, 'Eingang ohne Benachrichtigung',
      concat_ws(E'\n', 'Funnel: ' || r.funnel_name, 'Eingang: ' || coalesce(nullif(r.name, ''), r.email, r.phone, 'Ohne Namen'), 'Der Versand ist nicht durchgelaufen. Es ist offen, ob Mails rausgegangen sind. Der Eingang selbst ist gespeichert.'), r.lead_id);
    update lead_jobs set alerted = true where lead_id = r.lead_id;
  end loop;
  select count(*) into n from mail_queue where sent_at is null and send_at < now() - interval '30 minutes';
  if n > 0 then perform raise_alert('mail-queue', 'Verzögerte Bestätigungen hängen', n || ' Mails warten seit über 30 Minuten.'); end if;
  if exists (select 1 from backup_runs) and not exists (select 1 from backup_runs where ok and started_at > now() - interval '30 hours')
     and (select min(started_at) from backup_runs) < now() - interval '1 hour' then
    perform raise_alert('backup', 'Kein aktuelles Backup', 'Das letzte erfolgreiche Backup ist älter als 30 Stunden.');
  end if;
  update backup_runs set ok = false, error = 'Nicht fertig geworden', finished_at = now() where ok is null and started_at < now() - interval '15 minutes';
  delete from lead_jobs where queued_at < now() - interval '30 days';
end $$;
revoke all on function public.watch() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname in ('taptell-backup', 'taptell-waechter');
select cron.schedule('taptell-backup', '20 1-4 * * *', $$ select public.kick_backup() $$);
select cron.schedule('taptell-waechter', '*/5 * * * *', $$ select public.watch() $$);
