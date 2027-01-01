-- TapTell Swipe (taptell.de/swipe#<schlüssel>): offene Anfragen eines Kunden ohne Login als Kartenstapel durchgehen. Mehrfach ausführbar.
-- Davor: lead-link.sql, nachfassen.sql, status-push.sql, nachrichten.sql. Erst diese Datei, dann lead-notify und das Dashboard.
-- Der Schlüssel steht nur in der Mail oder im kopierten Link, hier liegt seine Prüfsumme. Er zeigt immer die gerade offenen Eingänge (Status „neu“),
-- nie Feedback, und gilt 30 Tage. Wann ein Link geöffnet wurde, wird bewusst nicht gespeichert (Datenschutzerklärung Abschnitt 4).
create table if not exists public.swipe_links (
  token_hash text primary key,
  client_id  text not null references public.clients(id) on delete cascade,
  msg_id     uuid references public.client_msgs(id) on delete cascade, -- aus einer Nachricht, leer = kopierter Link oder Popup
  bw         boolean not null default false,                          -- auch Bewerbungen
  test       boolean not null default false,                          -- Testeingänge statt echter, nur zum Ausprobieren durch den Admin
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days'
);
create index if not exists swipe_links_client on public.swipe_links (client_id);
create index if not exists swipe_links_msg on public.swipe_links (msg_id);
alter table public.swipe_links enable row level security; -- keine Regeln: nur die Funktionen hier kommen heran
revoke all on public.swipe_links from anon, authenticated;

create or replace function public.swipe_find(p_token text) returns public.swipe_links
language sql stable security definer set search_path = public as $$
  select k.* from swipe_links k where p_token ~ '^[0-9a-f]{64}$' and k.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex') and k.expires_at > now();
$$;
-- Eingänge, die zu einem Link gehören: gleiche Auswahl wie openOf in lead-notify und msgOpenOf im Dashboard, hier noch mit jedem Status
create or replace function public.swipe_scope(k public.swipe_links) returns setof text
language sql stable security definer set search_path = public as $$
  select l.id from leads l join funnels f on f.id = l.funnel_id
  where f.client_id = (k).client_id and f.shared and f.deleted_at is null and not lead_link_feedback(f)
    and ((k).bw or lead_link_kind(f) <> 'bewerbung') and (coalesce(l.data->>'test', 'false') = 'true') = (k).test;
$$;

-- Neuer Schlüssel, nur für den Server und die beiden Funktionen darunter
create or replace function public.swipe_make(p_client text, p_msg uuid default null, p_bw boolean default false, p_test boolean default false, p_days int default 30) returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare t text := encode(gen_random_bytes(32), 'hex');
begin
  delete from swipe_links where expires_at < now() - interval '30 days';
  insert into swipe_links (token_hash, client_id, msg_id, bw, test, expires_at)
    values (encode(sha256(convert_to(t, 'UTF8')), 'hex'), p_client, p_msg, coalesce(p_bw, false), coalesce(p_test, false), now() + make_interval(days => least(30, greatest(1, p_days))));
  return t;
end $$;
-- Admin kopiert einen Link für einen Kunden
create or replace function public.swipe_new(p_client text, p_bw boolean default false, p_test boolean default false) returns text
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Keine Berechtigung'; end if;
  if not exists (select 1 from clients where id = p_client) then raise exception 'Kunde nicht gefunden'; end if;
  return swipe_make(p_client, null, p_bw, p_test);
end $$;
-- Kunde öffnet den Stapel aus dem Popup im Dashboard: nur der eigene Betrieb, nur einen Tag gültig
create or replace function public.swipe_mine(p_bw boolean default false) returns text
language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null or my_client() is null then raise exception 'Keine Berechtigung'; end if;
  return swipe_make(my_client(), null, p_bw, false, 1);
end $$;
-- Admin sperrt Links: die einer Nachricht oder alle eines Kunden
create or replace function public.swipe_stop(p_msg uuid default null, p_client text default null) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not is_admin() then raise exception 'Keine Berechtigung'; end if;
  delete from swipe_links where (p_msg is not null and msg_id = p_msg) or (p_client is not null and client_id = p_client);
  get diagnostics n = row_count; return n;
end $$;

-- Offene Eingänge, neueste zuerst. Keine Notizen, keine Werbe-Kennungen, keine Seitenadresse
create or replace function public.swipe_get(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare k swipe_links := swipe_find(p_token); c clients; res jsonb;
begin
  if k.token_hash is null then return jsonb_build_object('gone', true); end if;
  select * into c from clients where id = k.client_id;
  select coalesce(jsonb_agg(x.j order by x.created_at desc), '[]'::jsonb) into res from (
    select l.created_at, jsonb_build_object('id', l.id, 'no', l.nr, 'name', l.name, 'email', l.email, 'phone', l.phone, 'total', l.total, 'created_at', l.created_at, 'unread', l.confirmed_at is null,
      'funnel', coalesce(l.funnel_name, f.name), 'kind', lead_link_kind(f), 'names', lead_stages(f)->'names', 'currency', coalesce(f.settings->>'currency', 'EUR'), 'origin', lead_link_details(l, f)->'origin',
      'fields', coalesce((select jsonb_agg(jsonb_build_object('label', y->'label', 'value', y->'value', 'type', y->'type', 'inputType', y->'inputType', 'image', case when y->>'image' like 'https://%' then y->'image' end) order by n)
        from jsonb_array_elements(case when jsonb_typeof(l.data->'fields') = 'array' then l.data->'fields' else '[]'::jsonb end) with ordinality t(y, n)), '[]'::jsonb),
      'items', coalesce((select jsonb_agg(jsonb_build_object('label', y->'label', 'detail', y->'detail', 'amount', y->'amount') order by n)
        from jsonb_array_elements(case when jsonb_typeof(l.data->'items') = 'array' then l.data->'items' else '[]'::jsonb end) with ordinality t(y, n)), '[]'::jsonb)) j
    from leads l join funnels f on f.id = l.funnel_id
    where l.id in (select swipe_scope(k)) and coalesce(nullif(l.status, ''), 'neu') = 'neu'
    order by l.created_at desc limit 200) x;
  return jsonb_build_object('client', c.name, 'test', k.test, 'private', k.bw and coalesce(c.data->'bwPrivate' = 'true'::jsonb, false),
    'avatar', coalesce(c.data->>'avatar', (select data->>'avatar' from app_settings where id = 1)), 'leads', res);
end $$;

-- Eine Karte einsortieren. p_from = Status, den die Seite kennt: Hat ihn inzwischen jemand anderes geändert, bleibt dessen Stand.
-- Rückgängig: p_status = 'neu'; p_unread stellt dabei „ungelesen“ wieder her, wenn der Eingang es vorher war.
create or replace function public.swipe_set(p_token text, p_lead text, p_status text, p_from text default 'neu', p_unread boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare k swipe_links := swipe_find(p_token); l leads;
begin
  if k.token_hash is null then return jsonb_build_object('gone', true); end if;
  if p_status is null or p_status not in ('neu', 'kontaktiert', 'angebot', 'gewonnen', 'verloren') then raise exception 'Status unbekannt'; end if;
  select * into l from leads where id = p_lead and id in (select swipe_scope(k)) for update;
  if not found then return jsonb_build_object('missing', true); end if;
  if coalesce(nullif(l.status, ''), 'neu') <> coalesce(p_from, 'neu') then return jsonb_build_object('taken', true, 'status', l.status); end if;
  update leads set status = p_status, confirmed_at = case when p_status <> 'neu' then coalesce(confirmed_at, now()) when p_unread then null else confirmed_at end where id = l.id;
  -- Mitteilung an den Admin erst zwei Minuten nach der letzten Karte, dann alle zusammen (stageBundle in _shared/status-push.mjs)
  update lead_watch w set due = now() + interval '2 minutes' where w.claimed_at is null and w.at > now() - interval '15 minutes' and w.lead_id in (select swipe_scope(k));
  return jsonb_build_object('status', p_status);
end $$;

revoke all on function public.swipe_find(text), public.swipe_scope(public.swipe_links), public.swipe_make(text, uuid, boolean, boolean, int), public.swipe_new(text, boolean, boolean), public.swipe_mine(boolean), public.swipe_stop(uuid, text), public.swipe_get(text), public.swipe_set(text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.swipe_make(text, uuid, boolean, boolean, int) to service_role;
grant execute on function public.swipe_new(text, boolean, boolean), public.swipe_mine(boolean), public.swipe_stop(uuid, text) to authenticated;
grant execute on function public.swipe_get(text), public.swipe_set(text, text, text, text, boolean) to anon, authenticated;
