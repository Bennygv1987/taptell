-- TapTell Leads (Beta): Marktplatz, auf dem Betriebe Anfragen gegen Guthaben freischalten. Ansicht: taptell.de/leads
-- Einmal im Supabase SQL-Editor ausführen (oder per CLI). Mehrfach ausführbar.
-- Bestehende Tabellen und Zugriffsrechte bleiben unverändert. Einzige Verbindung ist ein Auslöser auf „leads“,
-- der bei nicht freigegebenen Funnels sofort endet und das Speichern einer Anfrage nie verhindern kann.
-- Alle Tabellen sind von außen gesperrt: Gelesen und geschrieben wird nur über die Funktionen unten.

create table if not exists public.market_funnels (
  funnel_id     text primary key references public.funnels(id) on delete cascade,
  enabled       boolean not null default false,
  enabled_at    timestamptz,
  branch        text not null default '',
  price_cents   int not null default 0 check (price_cents between 0 and 1000000),
  max_buyers    int not null default 1 check (max_buyers between 1 and 3),
  days          int not null default 7 check (days between 1 and 30),
  zip_key       text,
  consent_key   text,
  preview_keys  jsonb not null default '[]'::jsonb,
  signals       jsonb not null default '{}'::jsonb,   -- {"besitz":["Eigentum"]}: Antworten, die für einen starken Lead sprechen
  client_prices jsonb not null default '{}'::jsonb,   -- {"<Kunde>": Cent}
  updated_at    timestamptz not null default now()
);
create table if not exists public.market_buyers (
  client_id     text primary key references public.clients(id) on delete cascade,
  enabled       boolean not null default false,
  branches      text[] not null default '{}',   -- leer = alle
  zips          text[] not null default '{}',   -- PLZ-Anfänge, leer = bundesweit
  balance_cents int not null default 0 check (balance_cents >= 0),
  updated_at    timestamptz not null default now()
);
create table if not exists public.market_offers (
  id           text primary key default replace(gen_random_uuid()::text, '-', ''),
  lead_id      text unique references public.leads(id) on delete set null,
  funnel_id    text references public.funnels(id) on delete set null,
  branch       text not null default '',
  zip          text,
  preview      jsonb not null default '[]'::jsonb,
  score        int not null default 0,
  score_parts  jsonb not null default '[]'::jsonb,
  price_cents  int not null,
  max_buyers   int not null default 1,
  sold         int not null default 0,
  status       text not null default 'open' check (status in ('open','sold','withdrawn','held')),
  held_reason  text,
  consent_text text,
  consent_at   timestamptz,
  expires_at   timestamptz not null,
  created_at   timestamptz not null default now()
);
create index if not exists market_offers_open_idx on public.market_offers (status, created_at desc);
create table if not exists public.market_sales (
  id           text primary key default replace(gen_random_uuid()::text, '-', ''),
  offer_id     text not null references public.market_offers(id) on delete cascade,
  client_id    text references public.clients(id) on delete set null,
  price_cents  int not null,
  status       text not null default 'neu' check (status in ('neu','kontaktiert','angebot','gewonnen','verloren')),
  notes        text not null default '',
  claim        text check (claim in ('open','accepted','rejected')),
  claim_reason text,
  claim_note   text,
  claim_reply  text,
  claim_at     timestamptz,
  created_at   timestamptz not null default now(),
  unique (offer_id, client_id)
);
create index if not exists market_sales_client_idx on public.market_sales (client_id, created_at desc);
create table if not exists public.market_ledger (
  id           bigint generated always as identity primary key,
  client_id    text references public.clients(id) on delete set null,
  amount_cents int not null,
  kind         text not null check (kind in ('topup','purchase','refund')),
  sale_id      text references public.market_sales(id) on delete set null,
  note         text not null default '',
  created_by   uuid,
  created_at   timestamptz not null default now()
);
create index if not exists market_ledger_client_idx on public.market_ledger (client_id, created_at desc);

do $$ declare t text; begin
  foreach t in array array['market_funnels','market_buyers','market_offers','market_sales','market_ledger'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- ---------- Hilfen ----------
create or replace function public.market_phone(p text) returns text language sql immutable as $$
  select regexp_replace(regexp_replace(coalesce(p, ''), '\D', '', 'g'), '^(00)?490?', '0');
$$;
create or replace function public.market_value(p_fields jsonb, p_key text) returns text language sql immutable as $$
  select x->>'value' from jsonb_array_elements(case when jsonb_typeof(p_fields) = 'array' then p_fields else '[]'::jsonb end) x
  where x->>'key' = p_key and coalesce(x->>'value', '') <> '' limit 1;
$$;
-- Kunde, für den gehandelt wird. Admins dürfen zum Testen einen Kunden angeben, alle anderen sind immer sie selbst.
create or replace function public.market_cid(p_client text) returns text language sql stable security definer set search_path = public as $$
  select case when is_admin() then p_client else my_client() end;
$$;
create or replace function public.market_matches(b public.market_buyers, o public.market_offers) returns boolean language sql immutable as $$
  select (cardinality(b.branches) = 0 or o.branch = any(b.branches))
     and (cardinality(b.zips) = 0 or exists (select 1 from unnest(b.zips) z where o.zip like z || '%'));
$$;

-- ---------- Anfrage übernehmen: prüfen, bewerten, anbieten ----------
create or replace function public.market_intake(p_lead text) returns void
language plpgsql security definer set search_path = public as $$
declare
  l leads; c market_funnels; f funnels; fl jsonb; parts jsonb := '[]'::jsonb; prev jsonb := '[]'::jsonb;
  z text; tel text; mail text; held text; ctext text; k text; v text; x jsonb; r record;
  tel_ok boolean; mail_ok boolean; name_ok boolean; dur numeric;
  pts int; sum_p int := 0; sum_m int := 0; n_all int := 0; n_hit int := 0;
begin
  select * into l from leads where id = p_lead;
  if not found or l.funnel_id is null then return; end if;
  select * into c from market_funnels where funnel_id = l.funnel_id and enabled;
  if not found then return; end if;
  select * into f from funnels where id = l.funnel_id;
  -- Funnels mit zugeordnetem Kunden gehören diesem Kunden und kommen nie in den Verkauf
  if f.client_id is not null or exists (select 1 from market_offers where lead_id = l.id) then return; end if;

  fl := case when jsonb_typeof(l.data->'fields') = 'array' then l.data->'fields' else '[]'::jsonb end;
  v := coalesce(market_value(fl, c.zip_key), '');
  z := substring(v from '(?:^|\D)(\d{5})(?:\D|$)');
  if z is null and v ~ '^\d{4}$' then z := '0' || v; end if; -- Zahlenfelder verlieren die führende Null
  tel := market_phone(l.phone); mail := lower(trim(coalesce(l.email, '')));
  tel_ok := tel ~ '^0[1-9]\d{6,12}$' and tel !~ '(\d)\1{5,}' and tel !~ '(123456|987654)';
  if tel ~ '^01[5-7]' and tel !~ '^01[5-7]\d{8,9}$' then tel_ok := false; end if;
  mail_ok := mail ~ '^[^\s@]+@[^\s@]+\.[a-z]{2,}$' and mail !~ '@(mailinator|guerrillamail|10minutemail|trashmail|wegwerfmail|yopmail|tempmail|temp-mail|byom|spam4)\.' and mail !~ '^(test|asdf|abc|aaa|qwertz)@';
  name_ok := trim(coalesce(l.name, '')) ~* '^[[:alpha:]''.-]{2,}(\s+[[:alpha:]''.-]{2,})+$';

  -- Wortlaut der Einwilligung aus dem Live-Stand festhalten
  select b->'props'->>'text' into ctext
  from jsonb_array_elements(coalesce(f.published->'pages', f.pages)) p, jsonb_array_elements(coalesce(p->'blocks', '[]'::jsonb)) b
  where b->>'type' = 'checkbox' and coalesce(nullif(b->'props'->>'key', ''), b->>'id') = c.consent_key limit 1;

  if c.consent_key is null or coalesce(market_value(fl, c.consent_key), '') <> 'Ja' then held := 'Keine Einwilligung';
  elsif coalesce(ctext, '') !~* '(weiterge|weitergabe|weiterleit)' then held := 'Einwilligung nennt keine Weitergabe';
  elsif z is null then held := 'Keine gültige PLZ';
  elsif not tel_ok and not mail_ok then held := 'Keine brauchbaren Kontaktdaten';
  elsif exists (
    select 1 from market_offers o join leads l2 on l2.id = o.lead_id
    where o.branch = c.branch and o.status <> 'held' and o.created_at > now() - interval '30 days'
      and ((tel_ok and market_phone(l2.phone) = tel) or (mail_ok and lower(trim(l2.email)) = mail))
  ) then held := 'Doppelte Anfrage'; end if;

  -- Vorschau: nur Auswahl, Regler, Bewertung und Zahlen. Freitext und Kontaktfelder nie, auch nicht bei falscher Einstellung.
  for r in select e.v as k, e.n from jsonb_array_elements_text(c.preview_keys) with ordinality e(v, n) order by e.n loop
    n_all := n_all + 1;
    select y into x from jsonb_array_elements(fl) y where y->>'key' = r.k and coalesce(y->>'value', '') <> '' limit 1;
    if found then
      n_hit := n_hit + 1;
      if r.k is distinct from c.zip_key and (x->>'type' in ('choice','slider','rating','calendar') or (x->>'type' = 'input' and x->>'inputType' = 'number' and length(x->>'value') <= 8)) then
        prev := prev || jsonb_build_array(jsonb_build_object('label', left(x->>'label', 120), 'value', left(x->>'value', 160)));
      end if;
    end if;
  end loop;

  -- Score: erreichte Punkte von den möglichen, auf 100 umgerechnet. Geprüft wird Plausibilität, nicht die Person.
  pts := case when tel_ok then 25 else 0 end; sum_p := sum_p + pts; sum_m := sum_m + 25;
  parts := parts || jsonb_build_array(jsonb_build_object('label', 'Telefon', 'p', pts, 'm', 25, 'note', case when tel_ok then 'Nummer plausibel' when tel = '' then 'Nicht angegeben' else 'Nummer wirkt ungültig' end));
  pts := case when mail_ok then 12 else 0 end; sum_p := sum_p + pts; sum_m := sum_m + 12;
  parts := parts || jsonb_build_array(jsonb_build_object('label', 'E-Mail', 'p', pts, 'm', 12, 'note', case when mail_ok then 'Adresse plausibel' when mail = '' then 'Nicht angegeben' else 'Adresse wirkt ungültig' end));
  pts := case when name_ok then 8 when trim(coalesce(l.name, '')) <> '' then 4 else 0 end; sum_p := sum_p + pts; sum_m := sum_m + 8;
  parts := parts || jsonb_build_array(jsonb_build_object('label', 'Name', 'p', pts, 'm', 8, 'note', case when name_ok then 'Vor- und Nachname' when pts > 0 then 'Nur teilweise' else 'Nicht angegeben' end));
  if n_all > 0 then
    pts := round(15.0 * n_hit / n_all); sum_p := sum_p + pts; sum_m := sum_m + 15;
    parts := parts || jsonb_build_array(jsonb_build_object('label', 'Angaben', 'p', pts, 'm', 15, 'note', n_hit || ' von ' || n_all || ' Fragen beantwortet'));
  end if;
  if l.data->>'durationSec' ~ '^\d{1,7}(\.\d+)?$' then
    dur := (l.data->>'durationSec')::numeric;
    pts := case when dur < 10 then 0 when dur < 20 then 7 else 15 end; sum_p := sum_p + pts; sum_m := sum_m + 15;
    parts := parts || jsonb_build_array(jsonb_build_object('label', 'Sorgfalt', 'p', pts, 'm', 15, 'note', case when dur < 10 then 'Auffällig schnell ausgefüllt' when dur < 20 then 'Zügig ausgefüllt' else 'In Ruhe ausgefüllt' end));
  end if;
  n_all := 0; n_hit := 0;
  for r in select e.key as k, e.value as labels from jsonb_each(c.signals) e where jsonb_typeof(e.value) = 'array' and jsonb_array_length(e.value) > 0 loop
    n_all := n_all + 1; v := ', ' || coalesce(market_value(fl, r.k), '') || ', ';
    if exists (select 1 from jsonb_array_elements_text(r.labels) t where position(', ' || t || ', ' in v) > 0) then n_hit := n_hit + 1; end if;
  end loop;
  if n_all > 0 then
    pts := round(25.0 * n_hit / n_all); sum_p := sum_p + pts; sum_m := sum_m + 25;
    parts := parts || jsonb_build_array(jsonb_build_object('label', 'Kaufsignale', 'p', pts, 'm', 25, 'note', n_hit || ' von ' || n_all || ' treffen zu'));
  end if;

  insert into market_offers (lead_id, funnel_id, branch, zip, preview, score, score_parts, price_cents, max_buyers, status, held_reason, consent_text, consent_at, expires_at)
  values (l.id, l.funnel_id, c.branch, z, prev, round(100.0 * sum_p / sum_m), parts, c.price_cents, c.max_buyers,
          case when held is null then 'open' else 'held' end, held, left(ctext, 2000), l.created_at, l.created_at + make_interval(days => c.days))
  on conflict (lead_id) do nothing;
end $$;

create or replace function public.market_new_lead() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    perform market_intake(new.id);
  exception when others then
    raise warning 'TapTell Leads: Anfrage % nicht übernommen: %', new.id, sqlerrm; -- die Anfrage selbst bleibt immer gespeichert
  end;
  return new;
end $$;
drop trigger if exists leads_market on public.leads;
create trigger leads_market after insert on public.leads for each row execute function public.market_new_lead();

-- ---------- Für Käufer ----------
create or replace function public.market_me(p_client text default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare cid text := market_cid(p_client);
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet'; end if;
  return jsonb_build_object('admin', is_admin(), 'client', (
    select jsonb_build_object('id', c.id, 'name', c.name, 'enabled', b.enabled, 'balance', b.balance_cents, 'branches', b.branches, 'zips', b.zips)
    from market_buyers b join clients c on c.id = b.client_id where b.client_id = cid));
end $$;

create or replace function public.market_feed(p_client text default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare cid text := market_cid(p_client); b market_buyers;
begin
  select * into b from market_buyers where client_id = cid and enabled;
  if not found then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', o.id, 'branch', o.branch, 'zip', left(o.zip, 3), 'preview', o.preview, 'score', o.score, 'parts', o.score_parts,
      'price', coalesce((c.client_prices->>cid)::int, o.price_cents), 'max', o.max_buyers, 'sold', o.sold,
      'created_at', o.created_at, 'expires_at', o.expires_at,
      'phone', coalesce(l.phone, '') <> '', 'email', coalesce(l.email, '') <> '') order by o.created_at desc)
    from market_offers o join market_funnels c on c.funnel_id = o.funnel_id and c.enabled
      join funnels f on f.id = o.funnel_id and f.client_id is null join leads l on l.id = o.lead_id
    where o.status = 'open' and o.expires_at > now() and market_matches(b, o)
      and not exists (select 1 from market_sales s where s.offer_id = o.id and s.client_id = cid)), '[]'::jsonb);
end $$;

-- Gekaufter Lead mit Kontaktdaten. Nach einer erstatteten Reklamation sind sie wieder gesperrt.
create or replace function public.market_sale_json(p_sale text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', s.id, 'branch', o.branch, 'zip', o.zip, 'price', s.price_cents, 'score', o.score, 'parts', o.score_parts, 'max', o.max_buyers,
    'created_at', s.created_at, 'lead_at', o.created_at, 'status', s.status, 'notes', s.notes,
    'claim', s.claim, 'claim_reason', s.claim_reason, 'claim_note', s.claim_note, 'claim_reply', s.claim_reply, 'claim_until', s.created_at + interval '3 days',
    'consent_text', o.consent_text, 'consent_at', o.consent_at, 'gone', l.id is null,
    'contact', case when l.id is null or s.claim = 'accepted' then null else jsonb_build_object('name', l.name, 'email', l.email, 'phone', l.phone) end,
    'fields', case when l.id is null or s.claim = 'accepted' then '[]'::jsonb else coalesce((
      select jsonb_agg(jsonb_build_object('label', x->>'label', 'value', x->>'value'))
      from jsonb_array_elements(case when jsonb_typeof(l.data->'fields') = 'array' then l.data->'fields' else '[]'::jsonb end) x
      where x->>'type' not in ('checkbox','signature','upload')), '[]'::jsonb) end)
  from market_sales s join market_offers o on o.id = s.offer_id left join leads l on l.id = o.lead_id where s.id = p_sale;
$$;

create or replace function public.market_buy(p_offer text, p_price int, p_client text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cid text := market_cid(p_client); o market_offers; b market_buyers; c market_funnels; price int; sid text;
begin
  -- Zeile sperren: Klicken zwei gleichzeitig, kommt der zweite erst nach dem ersten dran und sieht den Verkauf
  select * into o from market_offers where id = p_offer for update;
  if not found or o.status <> 'open' or o.expires_at <= now() or o.sold >= o.max_buyers then raise exception 'Dieser Lead ist leider schon vergeben.'; end if;
  select * into c from market_funnels where funnel_id = o.funnel_id and enabled;
  if not found or not exists (select 1 from funnels f join leads l on l.id = o.lead_id where f.id = o.funnel_id and f.client_id is null) then raise exception 'Dieser Lead wird nicht mehr angeboten.'; end if;
  select * into b from market_buyers where client_id = cid and enabled for update;
  if not found or not market_matches(b, o) then raise exception 'Dieser Lead ist für dich nicht freigegeben.'; end if;
  if exists (select 1 from market_sales where offer_id = o.id and client_id = cid) then raise exception 'Diesen Lead hast du schon freigeschaltet.'; end if;
  price := coalesce((c.client_prices->>cid)::int, o.price_cents);
  if price is distinct from p_price then raise exception 'Der Preis hat sich geändert. Bitte prüfe ihn noch einmal.'; end if;
  if b.balance_cents < price then raise exception 'Dein Guthaben reicht nicht aus.'; end if;
  insert into market_sales (offer_id, client_id, price_cents) values (o.id, cid, price) returning id into sid;
  update market_buyers set balance_cents = balance_cents - price, updated_at = now() where client_id = cid;
  insert into market_ledger (client_id, amount_cents, kind, sale_id, created_by) values (cid, -price, 'purchase', sid, auth.uid());
  update market_offers set sold = sold + 1, status = case when sold + 1 >= max_buyers then 'sold' else status end where id = o.id;
  return market_sale_json(sid);
end $$;

create or replace function public.market_mine(p_client text default null) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'sales', coalesce((select jsonb_agg(market_sale_json(s.id) order by s.created_at desc) from (select id, created_at from market_sales where client_id = market_cid(p_client) order by created_at desc limit 500) s), '[]'::jsonb),
    'ledger', coalesce((select jsonb_agg(jsonb_build_object('amount', g.amount_cents, 'kind', g.kind, 'note', g.note, 'at', g.created_at) order by g.id desc) from (select * from market_ledger where client_id = market_cid(p_client) order by id desc limit 200) g), '[]'::jsonb));
$$;

create or replace function public.market_sale_update(p_sale text, p_status text, p_notes text, p_client text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  update market_sales set status = p_status, notes = left(coalesce(p_notes, ''), 4000) where id = p_sale and client_id = market_cid(p_client);
  if not found then raise exception 'Lead nicht gefunden'; end if;
end $$;

create or replace function public.market_claim(p_sale text, p_reason text, p_note text, p_client text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(p_reason, '') not in ('Nummer falsch','Nicht erreichbar','Doppelt erhalten','Kein Interesse angefragt','Angaben falsch') then raise exception 'Bitte einen Grund wählen'; end if;
  update market_sales set claim = 'open', claim_reason = p_reason, claim_note = left(coalesce(p_note, ''), 1000), claim_at = now()
  where id = p_sale and client_id = market_cid(p_client) and claim is null and created_at > now() - interval '3 days';
  if not found then raise exception 'Dieser Lead lässt sich nicht mehr reklamieren.'; end if;
  return market_sale_json(p_sale);
end $$;

-- ---------- Nur Admin ----------
create or replace function public.market_need_admin() returns void language plpgsql stable security definer set search_path = public as $$
begin if not is_admin() then raise exception 'Keine Berechtigung'; end if; end $$;

create or replace function public.market_admin() returns jsonb
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  perform market_need_admin();
  -- Anfragen nachholen, deren Übernahme einmal gescheitert ist
  for r in select l.id from leads l join market_funnels c on c.funnel_id = l.funnel_id and c.enabled
    where l.created_at >= c.enabled_at and not exists (select 1 from market_offers o where o.lead_id = l.id) limit 100 loop
    begin perform market_intake(r.id); exception when others then raise warning 'TapTell Leads: %', sqlerrm; end;
  end loop;
  return jsonb_build_object(
    'offers', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'lead_id', o.lead_id, 'name', l.name, 'funnel', f.name, 'branch', o.branch, 'zip', o.zip, 'score', o.score, 'parts', o.score_parts, 'price', o.price_cents, 'max', o.max_buyers, 'sold', o.sold, 'status', o.status, 'held', o.held_reason, 'expired', o.expires_at <= now(), 'created_at', o.created_at) order by o.created_at desc)
      from (select * from market_offers order by created_at desc limit 300) o left join leads l on l.id = o.lead_id left join funnels f on f.id = o.funnel_id), '[]'::jsonb),
    'sales', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'client', k.name, 'name', l.name, 'phone', l.phone, 'email', l.email, 'branch', o.branch, 'zip', o.zip, 'price', s.price_cents, 'status', s.status, 'claim', s.claim, 'claim_reason', s.claim_reason, 'claim_note', s.claim_note, 'claim_reply', s.claim_reply, 'created_at', s.created_at) order by s.created_at desc)
      from (select * from market_sales order by created_at desc limit 300) s join market_offers o on o.id = s.offer_id left join clients k on k.id = s.client_id left join leads l on l.id = o.lead_id), '[]'::jsonb),
    'buyers', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name, 'enabled', b.enabled, 'balance', b.balance_cents, 'branches', b.branches, 'zips', b.zips, 'bought', (select count(*) from market_sales s where s.client_id = k.id)) order by k.name)
      from market_buyers b join clients k on k.id = b.client_id), '[]'::jsonb),
    'funnels', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'enabled', c.enabled, 'branch', c.branch, 'price', c.price_cents, 'live', f.status = 'live') order by f.name)
      from market_funnels c join funnels f on f.id = c.funnel_id), '[]'::jsonb));
end $$;

create or replace function public.market_withdraw(p_offer text, p_off boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform market_need_admin();
  update market_offers set status = case when p_off then 'withdrawn' else 'open' end where id = p_offer and status in ('open','withdrawn') and sold < max_buyers;
  if not found then raise exception 'Dieser Lead lässt sich nicht mehr ändern.'; end if;
end $$;

create or replace function public.market_claim_decide(p_sale text, p_ok boolean, p_reply text default '') returns void
language plpgsql security definer set search_path = public as $$
declare s market_sales;
begin
  perform market_need_admin();
  select * into s from market_sales where id = p_sale and claim = 'open' for update;
  if not found then raise exception 'Reklamation schon entschieden'; end if;
  update market_sales set claim = case when p_ok then 'accepted' else 'rejected' end, claim_reply = left(coalesce(p_reply, ''), 1000) where id = s.id;
  if p_ok and s.client_id is not null then
    update market_buyers set balance_cents = balance_cents + s.price_cents, updated_at = now() where client_id = s.client_id;
    insert into market_ledger (client_id, amount_cents, kind, sale_id, note, created_by) values (s.client_id, s.price_cents, 'refund', s.id, 'Reklamation: ' || s.claim_reason, auth.uid());
  end if;
end $$;

create or replace function public.market_topup(p_client text, p_amount int, p_note text default '') returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform market_need_admin();
  if p_amount is null or p_amount = 0 or abs(p_amount) > 1000000 then raise exception 'Bitte einen Betrag bis 10.000 € eingeben'; end if;
  insert into market_buyers (client_id) values (p_client) on conflict do nothing;
  update market_buyers set balance_cents = balance_cents + p_amount, updated_at = now() where client_id = p_client and balance_cents + p_amount >= 0 returning balance_cents into n;
  if n is null then raise exception 'So viel Guthaben ist nicht vorhanden'; end if;
  insert into market_ledger (client_id, amount_cents, kind, note, created_by) values (p_client, p_amount, 'topup', left(coalesce(p_note, ''), 200), auth.uid());
  return n;
end $$;

create or replace function public.market_buyer_save(p_client text, p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare zs text[]; bs text[];
begin
  perform market_need_admin();
  select coalesce(array_agg(distinct x), '{}') into zs from jsonb_array_elements_text(coalesce(p->'zips', '[]'::jsonb)) x;
  select coalesce(array_agg(distinct x), '{}') into bs from jsonb_array_elements_text(coalesce(p->'branches', '[]'::jsonb)) x;
  if exists (select 1 from unnest(zs) z where z !~ '^\d{1,5}$') then raise exception 'PLZ-Gebiete bitte als 1 bis 5 Ziffern eingeben'; end if;
  insert into market_buyers (client_id, enabled, branches, zips) values (p_client, coalesce((p->>'enabled')::boolean, false), bs, zs)
  on conflict (client_id) do update set enabled = excluded.enabled, branches = excluded.branches, zips = excluded.zips, updated_at = now();
end $$;

create or replace function public.market_funnel_get(p_funnel text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform market_need_admin();
  return jsonb_build_object('config', (select to_jsonb(c) from market_funnels c where c.funnel_id = p_funnel),
    'buyers', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name) order by k.name) from market_buyers b join clients k on k.id = b.client_id), '[]'::jsonb));
end $$;

create or replace function public.market_funnel_save(p_funnel text, p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare on_ boolean := coalesce((p->>'enabled')::boolean, false);
begin
  perform market_need_admin();
  if on_ then
    if exists (select 1 from funnels where id = p_funnel and client_id is not null) then raise exception 'Der Funnel gehört einem Kunden. Seine Leads dürfen nicht verkauft werden.'; end if;
    if coalesce(p->>'zip_key', '') = '' or coalesce(p->>'consent_key', '') = '' or coalesce(p->>'branch', '') = '' or coalesce((p->>'price_cents')::int, 0) < 1 then
      raise exception 'Es fehlen noch Branche, Preis, PLZ-Feld oder Einwilligung.'; end if;
  end if;
  if exists (select 1 from jsonb_each_text(coalesce(p->'client_prices', '{}'::jsonb)) e where e.value !~ '^\d{1,7}$') then raise exception 'Preis je Kunde ungültig'; end if;
  insert into market_funnels as m (funnel_id, enabled, enabled_at, branch, price_cents, max_buyers, days, zip_key, consent_key, preview_keys, signals, client_prices)
  values (p_funnel, on_, case when on_ then now() end, trim(coalesce(p->>'branch', '')), coalesce((p->>'price_cents')::int, 0), coalesce((p->>'max_buyers')::int, 1), coalesce((p->>'days')::int, 7),
          nullif(p->>'zip_key', ''), nullif(p->>'consent_key', ''), coalesce(p->'preview_keys', '[]'::jsonb), coalesce(p->'signals', '{}'::jsonb), coalesce(p->'client_prices', '{}'::jsonb))
  on conflict (funnel_id) do update set enabled = excluded.enabled, enabled_at = case when excluded.enabled and not m.enabled then now() else m.enabled_at end,
    branch = excluded.branch, price_cents = excluded.price_cents, max_buyers = excluded.max_buyers, days = excluded.days, zip_key = excluded.zip_key,
    consent_key = excluded.consent_key, preview_keys = excluded.preview_keys, signals = excluded.signals, client_prices = excluded.client_prices, updated_at = now();
end $$;

-- ---------- Rechte: nur Angemeldete, interne Funktionen gar nicht von außen ----------
do $$ declare r record; begin
  for r in select p.oid::regprocedure as sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'market\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', r.sig);
    if r.proname in ('market_me','market_feed','market_buy','market_mine','market_sale_update','market_claim','market_admin','market_withdraw','market_claim_decide','market_topup','market_buyer_save','market_funnel_get','market_funnel_save') then
      execute format('grant execute on function %s to authenticated', r.sig);
    end if;
  end loop;
end $$;
