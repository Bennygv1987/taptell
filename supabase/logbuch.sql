-- Logbuch für den Admin: Logins, Status, Zuweisungen, Löschungen und weitere Änderungen in zeitlicher Reihenfolge. Mehrfach ausführbar.
-- Davor: schema, nachfassen, mitarbeiter, angebote, nummern, papierkorb, sicherheit, lead-link. Ansicht: src/app/49-logbuch.js.
-- Bewusst ohne Namen, Kontaktdaten und Notiztexte von Interessenten und ohne IP-Adressen: Es steht nur die Nummer des Eingangs darin.
-- Schreiben können nur die Auslöser hier, lesen nur Admins. Ändern oder löschen kann im Dashboard niemand. Nach zwölf Monaten räumt ein Job auf.

create table if not exists public.activity (
  id        bigint generated always as identity primary key,
  at        timestamptz not null default now(),
  kind      text not null,
  client_id text,          -- absichtlich ohne Verweis: Einträge bleiben, auch wenn Kunde, Funnel oder Eingang weg sind
  funnel_id text,
  lead_id   text,
  lead_nr   text,
  by_kind   text not null, -- admin · kunde · link (Lead-Seite ohne Login) · besucher (Funnel) · system
  by_id     uuid,
  by_name   text,
  info      jsonb not null default '{}'::jsonb
);
create index if not exists activity_at on public.activity (at desc, id desc);
create index if not exists activity_client on public.activity (client_id, at desc);
create index if not exists activity_lead on public.activity (lead_id, at desc);
alter table public.activity enable row level security;
revoke all on public.activity from anon, authenticated;
grant select on public.activity to authenticated;
drop policy if exists "admin reads activity" on public.activity;
create policy "admin reads activity" on public.activity for select using ((select public.is_admin()));

-- p_merge: Gleiches direkt hintereinander (Tippen in der Notiz) bleibt ein Eintrag
create or replace function public.act_log(p_kind text, p_client text, p_funnel text, p_lead text, p_nr text, p_info jsonb default '{}'::jsonb, p_merge interval default null) returns void
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); p profiles; bk text; prev bigint;
begin
  if u is not null then
    select * into p from profiles where id = u;
    bk := case when p.role = 'admin' then 'admin' else 'kunde' end;
  else bk := case when coalesce(auth.role(), '') = 'anon' then case when p_kind = 'eingang' then 'besucher' else 'link' end else 'system' end; end if;
  if p_merge is not null then
    select id into prev from activity where kind = p_kind and client_id is not distinct from p_client and lead_id is not distinct from p_lead
      and by_kind = bk and by_id is not distinct from u and at > now() - p_merge order by at desc limit 1;
    if prev is not null then
      update activity set at = now(), info = info || p_info || case when info ? 'keys' and p_info ? 'keys'
        then jsonb_build_object('keys', (select jsonb_agg(distinct x) from jsonb_array_elements((info->'keys') || (p_info->'keys')) x)) else '{}'::jsonb end where id = prev;
      return;
    end if;
  end if;
  insert into activity (kind, client_id, funnel_id, lead_id, lead_nr, by_kind, by_id, by_name, info)
  values (p_kind, p_client, p_funnel, p_lead, p_nr, bk, u, nullif(btrim(coalesce(p.name, '')), ''), jsonb_strip_nulls(coalesce(p_info, '{}'::jsonb)));
end $$;
revoke all on function public.act_log(text, text, text, text, text, jsonb, interval) from public, anon, authenticated;

create or replace function public.act_team_name(p_client text, p_id text) returns text
language sql stable security definer set search_path = public as $$
  select x->>'n' from clients c, jsonb_array_elements(case when jsonb_typeof(c.data->'team') = 'array' then c.data->'team' else '[]'::jsonb end) x where c.id = p_client and x->>'id' = p_id limit 1
$$;
revoke all on function public.act_team_name(text, text) from public, anon, authenticated;

-- ---------- Eingänge ----------
create or replace function public.act_leads() returns trigger
language plpgsql security definer set search_path = public as $$
declare l leads; c text; t jsonb;
begin
  if tg_op = 'DELETE' then l := old; else l := new; end if;
  select client_id into c from funnels where id = l.funnel_id;
  t := case when l.data->>'test' = 'true' or l.data->>'demo' = 'true' then '{"test":true}'::jsonb else '{}'::jsonb end;
  if tg_op = 'INSERT' then
    perform act_log('eingang', c, l.funnel_id, l.id, l.nr, t || case when l.data->>'manual' = 'true' then '{"manual":true}'::jsonb else '{}'::jsonb end);
    return null;
  elsif tg_op = 'DELETE' then
    perform act_log('geloescht', c, l.funnel_id, l.id, l.nr, t); return null;
  end if;
  if new.status is distinct from old.status then
    perform act_log('status', c, l.funnel_id, l.id, l.nr, t || jsonb_build_object('f', old.status, 't', new.status, 'g', new.lost_reason));
  else
    if new.lost_reason is distinct from old.lost_reason and new.lost_reason is not null then
      perform act_log('grund', c, l.funnel_id, l.id, l.nr, t || jsonb_build_object('g', new.lost_reason), interval '10 minutes'); end if;
    if (new.confirmed_at is null) <> (old.confirmed_at is null) then
      perform act_log(case when new.confirmed_at is null then 'ungelesen' else 'gelesen' end, c, l.funnel_id, l.id, l.nr, t); end if;
  end if;
  if new.assignee is distinct from old.assignee then
    perform act_log('zuweisung', c, l.funnel_id, l.id, l.nr, t || jsonb_build_object('t', case when new.assignee is not null then coalesce(act_team_name(c, new.assignee), 'Mitarbeiter') end,
      'f', case when old.assignee is not null then coalesce(act_team_name(c, old.assignee), 'Mitarbeiter') end)); end if;
  if new.follow_on is distinct from old.follow_on and new.follow_on is not null then
    perform act_log('erinnerung', c, l.funnel_id, l.id, l.nr, t || jsonb_build_object('d', new.follow_on), interval '10 minutes'); end if;
  if new.notes is distinct from old.notes then perform act_log('notiz', c, l.funnel_id, l.id, l.nr, t, interval '30 minutes'); end if;
  if new.offer is distinct from old.offer then perform act_log('angebot', c, l.funnel_id, l.id, l.nr, t, interval '30 minutes'); end if;
  if new.name is distinct from old.name then perform act_log('name', c, l.funnel_id, l.id, l.nr, t, interval '30 minutes'); end if;
  return null;
exception when others then
  raise warning 'logbuch: %', sqlerrm; return null; -- das Logbuch darf nie eine Anfrage oder das Speichern verhindern
end $$;

-- Aus dem Papierkorb: wieder da oder endgültig weg
create or replace function public.act_trash() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform act_log(case when exists (select 1 from leads where id = old.id) then 'zurueck' else 'endgueltig' end,
    (select client_id from funnels where id = old.lead->>'funnel_id'), old.lead->>'funnel_id', old.id, old.lead->>'nr');
  return null;
exception when others then raise warning 'logbuch: %', sqlerrm; return null;
end $$;

-- ---------- Funnels, Kunden, Zugänge ----------
create or replace function public.act_funnels() returns trigger
language plpgsql security definer set search_path = public as $$
declare n jsonb;
begin
  if tg_op = 'DELETE' then perform act_log('funnel_del', old.client_id, old.id, null, null, jsonb_build_object('n', old.name)); return null; end if;
  n := jsonb_build_object('n', new.name);
  if tg_op = 'INSERT' then perform act_log('funnel_neu', new.client_id, new.id, null, null, n); return null; end if;
  if (new.deleted_at is null) <> (old.deleted_at is null) then
    perform act_log(case when new.deleted_at is null then 'funnel_zurueck' else 'funnel_weg' end, new.client_id, new.id, null, null, n); return null; end if;
  if new.status is distinct from old.status then perform act_log(case when new.status = 'live' then 'funnel_live' else 'funnel_offline' end, new.client_id, new.id, null, null, n); end if;
  if new.client_id is distinct from old.client_id then perform act_log('funnel_kunde', coalesce(new.client_id, old.client_id), new.id, null, null, n || jsonb_build_object('off', new.client_id is null));
  elsif new.shared is distinct from old.shared then perform act_log('freigabe', new.client_id, new.id, null, null, n || jsonb_build_object('on', new.shared)); end if;
  return null;
exception when others then raise warning 'logbuch: %', sqlerrm; return null;
end $$;

create or replace function public.act_clients() returns trigger
language plpgsql security definer set search_path = public as $$
declare k jsonb;
begin
  if tg_op = 'INSERT' then perform act_log('kunde_neu', new.id, null, null, null, jsonb_build_object('n', new.name)); return null; end if;
  if tg_op = 'DELETE' then perform act_log('kunde_weg', old.id, null, null, null, jsonb_build_object('n', old.name)); return null; end if;
  select jsonb_agg(x) into k from (
    select key x from jsonb_object_keys(coalesce(new.data, '{}'::jsonb) || coalesce(old.data, '{}'::jsonb)) key
      where new.data->key is distinct from old.data->key and key not in ('swatches', 'notes', 'hide')
    union all select 'name' where new.name is distinct from old.name
    union all select 'contact' where new.contact is distinct from old.contact
    union all select 'logo' where new.logo is distinct from old.logo) y;
  if k is not null then perform act_log('einstellung', new.id, null, null, null, jsonb_build_object('keys', k), interval '30 minutes'); end if;
  return null;
exception when others then raise warning 'logbuch: %', sqlerrm; return null;
end $$;

create or replace function public.act_profiles() returns trigger
language plpgsql security definer set search_path = public as $$
declare p profiles;
begin
  if tg_op = 'DELETE' then p := old; else p := new; end if;
  perform act_log(case when tg_op = 'DELETE' then 'zugang_weg' else 'zugang_neu' end, p.client_id, null, null, null, jsonb_build_object('n', coalesce(nullif(btrim(p.name), ''), p.email)));
  return null;
exception when others then raise warning 'logbuch: %', sqlerrm; return null;
end $$;

-- Login: eine neue Sitzung in der Anmeldung von Supabase. Ein Fehler hier darf nie jemanden aussperren.
create or replace function public.act_login() returns trigger
language plpgsql security definer set search_path = public as $$
declare p profiles;
begin
  select * into p from profiles where id = new.user_id;
  if found then
    insert into activity (kind, client_id, by_kind, by_id, by_name, info)
    values ('login', p.client_id, case when p.role = 'admin' then 'admin' else 'kunde' end, p.id, coalesce(nullif(btrim(p.name), ''), p.email),
      jsonb_strip_nulls(jsonb_build_object('ua', left(new.user_agent, 300))));
  end if;
  return null;
exception when others then raise warning 'logbuch: %', sqlerrm; return null;
end $$;

-- Kunden bleiben wochenlang angemeldet, deshalb zählt auch das Öffnen des Dashboards: höchstens ein Eintrag je Stunde und Zugang
create or replace function public.activity_open(p_ua text default null) returns void
language plpgsql security definer set search_path = public as $$
declare p profiles;
begin
  select * into p from profiles where id = auth.uid();
  if not found or p.role = 'admin' then return; end if;
  perform pg_advisory_xact_lock(hashtext('activity-open-' || p.id));
  if exists (select 1 from activity where by_id = p.id and kind in ('login', 'besuch') and at > now() - interval '1 hour') then return; end if;
  insert into activity (kind, client_id, by_kind, by_id, by_name, info)
  values ('besuch', p.client_id, 'kunde', p.id, coalesce(nullif(btrim(p.name), ''), p.email), jsonb_strip_nulls(jsonb_build_object('ua', left(p_ua, 300))));
end $$;
revoke all on function public.activity_open(text) from public, anon;
grant execute on function public.activity_open(text) to authenticated;
revoke all on function public.act_leads(), public.act_trash(), public.act_funnels(), public.act_clients(), public.act_profiles(), public.act_login() from public, anon, authenticated;

drop trigger if exists zz_activity on public.leads;
create trigger zz_activity after insert or update or delete on public.leads for each row execute function public.act_leads();
drop trigger if exists zz_activity on public.lead_trash;
create trigger zz_activity after delete on public.lead_trash for each row execute function public.act_trash();
drop trigger if exists zz_activity on public.funnels;
create trigger zz_activity after insert or delete on public.funnels for each row execute function public.act_funnels();
drop trigger if exists zz_activity_u on public.funnels;
create trigger zz_activity_u after update on public.funnels for each row
  when (old.status is distinct from new.status or old.deleted_at is distinct from new.deleted_at or old.client_id is distinct from new.client_id or old.shared is distinct from new.shared) execute function public.act_funnels();
drop trigger if exists zz_activity on public.clients;
create trigger zz_activity after insert or update or delete on public.clients for each row execute function public.act_clients();
drop trigger if exists zz_activity on public.profiles;
create trigger zz_activity after insert or delete on public.profiles for each row execute function public.act_profiles();
drop trigger if exists zz_activity_login on auth.sessions;
create trigger zz_activity_login after insert on auth.sessions for each row execute function public.act_login();

select cron.unschedule(jobid) from cron.job where jobname = 'taptell-logbuch';
select cron.schedule('taptell-logbuch', '40 3 * * *', $$ delete from public.activity where at < now() - interval '12 months' $$);

-- Einmalig: was schon bekannt ist (Eingänge, Verlauf, Papierkorb, offene Sitzungen), damit das Logbuch nicht leer anfängt
insert into public.activity (at, kind, client_id, funnel_id, lead_id, lead_nr, by_kind, by_id, by_name, info)
select * from (
  select l.created_at, 'eingang', f.client_id, l.funnel_id, l.id, l.nr, case when l.data->>'manual' = 'true' then 'admin' else 'besucher' end, null::uuid, null::text,
    jsonb_strip_nulls(jsonb_build_object('test', case when l.data->>'test' = 'true' or l.data->>'demo' = 'true' then true end, 'manual', case when l.data->>'manual' = 'true' then true end))
  from leads l left join funnels f on f.id = l.funnel_id
  union all
  select (h->>'at')::timestamptz, case when h ? 't' then 'status' when h ? 'a' then 'zuweisung' else 'erinnerung' end, f.client_id, l.funnel_id, l.id, l.nr,
    case h->>'by' when 'admin' then 'admin' when 'link' then 'link' else 'kunde' end, null, case when h->>'by' not in ('admin', 'link') then h->>'by' end,
    jsonb_strip_nulls(jsonb_build_object('f', h->'f', 't', case when h ? 't' then h->>'t' else nullif(h->>'a', '') end, 'g', h->'g', 'd', h->'d'))
  from leads l left join funnels f on f.id = l.funnel_id, jsonb_array_elements(case when jsonb_typeof(l.history) = 'array' then l.history else '[]'::jsonb end) h where h ? 'at'
  union all
  select t.deleted_at, 'geloescht', f.client_id, t.lead->>'funnel_id', t.id, t.lead->>'nr', case when p.role = 'admin' then 'admin' when p.id is not null then 'kunde' else 'system' end, t.deleted_by, p.name, '{}'::jsonb
  from lead_trash t left join funnels f on f.id = t.lead->>'funnel_id' left join profiles p on p.id = t.deleted_by
  union all
  select s.created_at, 'login', p.client_id, null, null, null, case when p.role = 'admin' then 'admin' else 'kunde' end, p.id, coalesce(nullif(btrim(p.name), ''), p.email), jsonb_strip_nulls(jsonb_build_object('ua', left(s.user_agent, 300)))
  from auth.sessions s join profiles p on p.id = s.user_id) x
where not exists (select 1 from public.activity) order by 1;
