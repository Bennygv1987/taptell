-- TapTell Leads: Leads per E-Mail zum Direktkauf anbieten, Bezahlung auf Rechnung. Seite: taptell.de/lead-angebot#<schlüssel>
-- Nach leadmarkt.sql und lead-link.sql ausführen. Mehrfach ausführbar, ändert keine bestehende Tabelle und keine bestehende Funktion.
-- Ein Kauf landet wie jeder andere in market_sales (ohne Kunde), damit Umsatz und Rentabilität stimmen. Rechnungsdaten stehen in deal_sales.
-- Kontaktdaten, Name und Freitexte verlassen den Server erst nach dem Kauf. Links ändern beim bloßen Abruf nichts (Mail-Scanner).

create table if not exists public.deal_contacts (
  id          text primary key default replace(gen_random_uuid()::text, '-', ''),
  company     text not null,
  person      text not null default '',
  email       text not null unique,
  street      text not null default '',
  zip         text not null default '',
  city        text not null default '',
  vat         text not null default '',
  list        text not null default '',
  limit_cents int not null default 30000 check (limit_cents between 0 and 10000000), -- so viel darf höchstens unbezahlt offen sein
  consent     text not null,                                                         -- wie und wann der Betrieb den Angeboten zugestimmt hat
  enabled     boolean not null default true,
  off_at      timestamptz,                                                           -- hat sich selbst abgemeldet
  created_at  timestamptz not null default now()
);
create table if not exists public.deal_invites (
  id          text primary key default replace(gen_random_uuid()::text, '-', ''),
  offer_id    text not null references public.market_offers(id) on delete cascade,
  contact_id  text not null references public.deal_contacts(id) on delete cascade,
  token_hash  text unique,                                                           -- nur die Prüfsumme, den Schlüssel kennt allein die Mail
  price_cents int not null check (price_cents between 100 and 1000000),
  tax         text not null check (tax in ('netto','brutto','ohne')),
  expires_at  timestamptz not null,
  sent_at     timestamptz,
  error       text,
  opened_at   timestamptz,
  created_at  timestamptz not null default now(),
  unique (offer_id, contact_id)
);
create table if not exists public.deal_sales (
  sale_id     text primary key references public.market_sales(id) on delete cascade,
  invite_id   text unique references public.deal_invites(id) on delete set null,
  contact_id  text references public.deal_contacts(id) on delete set null,
  buyer       jsonb not null,                                                        -- Rechnungsempfänger, festgeschrieben beim Kauf
  tax         text not null,
  state       text not null default 'offen' check (state in ('offen','gestellt','bezahlt','storniert')),
  invoice_no  text not null default '',
  invoiced_at timestamptz,
  paid_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists deal_sales_contact_idx on public.deal_sales (contact_id, state);
do $$ declare t text; begin
  foreach t in array array['deal_contacts','deal_invites','deal_sales'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

create or replace function public.deal_find(p_token text) returns public.deal_invites
language sql stable security definer set search_path = public as $$
  select * from deal_invites where p_token ~ '^[0-9a-f]{64}$' and token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
$$;
-- Angebot noch zu haben? Gleiche Bedingungen wie market_buy
create or replace function public.deal_open(o public.market_offers) returns boolean
language sql stable security definer set search_path = public as $$
  select o.status = 'open' and o.expires_at > now() and o.sold < o.max_buyers
    and exists (select 1 from market_funnels c join funnels f on f.id = c.funnel_id and f.client_id is null join leads l on l.id = o.lead_id where c.funnel_id = o.funnel_id and c.enabled);
$$;
-- Antworten wie auf der Lead-Karte. Vor dem Kauf (p_all = false) nur, was market_intake für die Vorschau freigegeben hat, sonst nur die Frage.
create or replace function public.deal_fields(o public.market_offers, l public.leads, p_all boolean) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(case
      when p_all then jsonb_build_object('label', x->>'label', 'value', x->>'value', 'inputType', x->>'inputType')
      when x->>'key' = (case when l.funnel_id = 'taptell-manuell' then 'plz' else (select c.zip_key from market_funnels c where c.funnel_id = o.funnel_id) end) then jsonb_build_object('label', left(x->>'label', 120), 'value', left(o.zip, 3) || '..')
      when exists (select 1 from jsonb_array_elements(o.preview) p where p->>'label' = left(x->>'label', 120) and p->>'value' = left(x->>'value', 160)) then jsonb_build_object('label', left(x->>'label', 120), 'value', left(x->>'value', 160))
      else jsonb_build_object('label', left(x->>'label', 120), 'locked', true) end order by n), '[]'::jsonb)
  from jsonb_array_elements(case when jsonb_typeof(l.data->'fields') = 'array' then l.data->'fields' else '[]'::jsonb end) with ordinality t(x, n)
  where coalesce(x->>'type', '') not in ('checkbox','signature','upload') and coalesce(trim(x->>'value'), '') <> '';
$$;

-- ---------- Öffentlich: Angebot ansehen, kaufen, abmelden ----------
create or replace function public.deal_get(p_token text, p_seen boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare k deal_invites; o market_offers; l leads; f funnels; d deal_sales; s market_sales; r jsonb;
begin
  k := deal_find(p_token);
  if k.id is null then return jsonb_build_object('state', 'weg'); end if;
  -- Erst zählen, wenn die Seite wirklich bei jemandem auf dem Bildschirm ist
  if p_seen then update deal_invites set opened_at = now() where id = k.id and opened_at is null; end if;
  select * into d from deal_sales where invite_id = k.id;
  select * into o from market_offers where id = k.offer_id;
  if d.sale_id is null and (k.expires_at <= now() or not deal_open(o)) then return jsonb_build_object('state', case when o.sold >= o.max_buyers then 'vergeben' else 'vorbei' end, 'branch', o.branch); end if;
  if d.state = 'storniert' then return jsonb_build_object('state', 'storniert'); end if;
  if d.sale_id is not null and d.created_at < now() - interval '90 days' then return jsonb_build_object('state', 'weg'); end if;
  select * into l from leads where id = o.lead_id;
  if not found then return jsonb_build_object('state', 'weg'); end if;
  select * into f from funnels where id = l.funnel_id;
  r := jsonb_build_object('state', 'offen', 'branch', o.branch, 'zip', left(o.zip, 3), 'score', o.score, 'parts', o.score_parts, 'price', k.price_cents, 'tax', k.tax,
    'max', o.max_buyers, 'sold', o.sold, 'created_at', o.created_at, 'expires_at', least(k.expires_at, o.expires_at), 'callback', o.callback, 'event', o.event_day, 'phone_ok', o.phone_ok_at is not null,
    'phone', market_way(o.score_parts, 'Telefon'), 'email', market_way(o.score_parts, 'E-Mail'), 'fields', deal_fields(o, l, d.sale_id is not null),
    'details', jsonb_strip_nulls(jsonb_build_object('duration', lead_link_details(l, f)->'duration', 'times', lead_link_details(l, f)->'times')));
  if d.sale_id is null then
    return r || jsonb_build_object('buyer', (select jsonb_build_object('company', c.company, 'person', c.person, 'street', c.street, 'zip', c.zip, 'city', c.city, 'vat', c.vat) from deal_contacts c where c.id = k.contact_id));
  end if;
  select * into s from market_sales where id = d.sale_id;
  return r || jsonb_build_object('state', 'gekauft', 'zip', o.zip, 'price', s.price_cents, 'tax', d.tax, 'bought_at', d.created_at, 'buyer', d.buyer, 'consent_text', o.consent_text, 'consent_at', o.consent_at,
    'contact', jsonb_build_object('name', l.name, 'phone', l.phone, 'email', l.email));
end $$;

create or replace function public.deal_buy(p_token text, p_price int, p_buyer jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare k deal_invites; o market_offers; c deal_contacts; b jsonb; sid text; owed int; secret text;
begin
  k := deal_find(p_token);
  if k.id is null then raise exception 'Dieser Link gilt nicht mehr.'; end if;
  -- Zeile sperren: Kaufen zwei gleichzeitig, kommt der zweite erst nach dem ersten dran und sieht den Verkauf
  select * into o from market_offers where id = k.offer_id for update;
  if exists (select 1 from deal_sales where invite_id = k.id) then return deal_get(p_token); end if; -- doppelt getippt
  if not deal_open(o) then raise exception 'Dieser Lead ist leider schon vergeben.'; end if;
  if k.expires_at <= now() then raise exception 'Dieses Angebot ist abgelaufen.'; end if;
  if k.price_cents is distinct from p_price then raise exception 'Der Preis hat sich geändert. Bitte lade die Seite neu.'; end if;
  select * into c from deal_contacts where id = k.contact_id for update;
  if not c.enabled then raise exception 'Dein Zugang ist gerade pausiert. Bitte melde dich kurz bei uns.'; end if;
  b := jsonb_build_object('company', left(trim(coalesce(p_buyer->>'company', '')), 160), 'person', left(trim(coalesce(p_buyer->>'person', '')), 120), 'street', left(trim(coalesce(p_buyer->>'street', '')), 160),
    'zip', left(trim(coalesce(p_buyer->>'zip', '')), 10), 'city', left(trim(coalesce(p_buyer->>'city', '')), 80), 'vat', left(trim(coalesce(p_buyer->>'vat', '')), 40), 'email', c.email);
  if length(b->>'company') < 2 or length(b->>'street') < 3 or b->>'zip' !~ '^\d{4,5}$' or length(b->>'city') < 2 then raise exception 'Bitte fülle Firma und Anschrift für die Rechnung aus.'; end if;
  select coalesce(sum(s.price_cents), 0) into owed from deal_sales d join market_sales s on s.id = d.sale_id where d.contact_id = c.id and d.state in ('offen','gestellt');
  if owed + k.price_cents > c.limit_cents then raise exception 'Bei dir sind noch Rechnungen offen. Sobald sie bezahlt sind, kannst du wieder kaufen.'; end if;
  insert into market_sales (offer_id, client_id, price_cents) values (o.id, null, k.price_cents) returning id into sid;
  insert into deal_sales (sale_id, invite_id, contact_id, buyer, tax) values (sid, k.id, c.id, b, k.tax);
  update market_offers set sold = sold + 1, status = case when sold + 1 >= max_buyers then 'sold' else status end where id = o.id;
  -- Anschrift für das nächste Mal merken, vorhandene Angaben bleiben
  update deal_contacts set person = coalesce(nullif(person, ''), b->>'person'), vat = coalesce(nullif(vat, ''), b->>'vat'), street = case when street = '' then b->>'street' else street end,
    zip = case when street = '' then b->>'zip' else zip end, city = case when street = '' then b->>'city' else city end where id = c.id;
  begin
    select decrypted_secret into secret from vault.decrypted_secrets where name = 'lead_notify_secret' limit 1;
    if secret is not null then
      perform net.http_post(url := 'https://ounjoeqznxlnnvcvyaoj.supabase.co/functions/v1/lead-notify', headers := jsonb_build_object('Content-Type', 'application/json', 'x-taptell-secret', secret), body := jsonb_build_object('action', 'deal-sold', 'sale_id', sid));
    end if;
  exception when others then raise warning 'TapTell Leads: keine Mail zum Kauf %: %', sid, sqlerrm; -- der Kauf bleibt immer bestehen
  end;
  return deal_get(p_token);
end $$;

create or replace function public.deal_off(p_token text) returns boolean
language plpgsql security definer set search_path = public as $$
declare k deal_invites := deal_find(p_token);
begin
  if k.id is null then return false; end if;
  update deal_contacts set off_at = coalesce(off_at, now()) where id = k.contact_id;
  return true;
end $$;

-- ---------- Admin ----------
create or replace function public.deal_admin() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform market_need_admin();
  return jsonb_build_object(
    'contacts', coalesce((select jsonb_agg(to_jsonb(c) || jsonb_build_object('bought', (select count(*) from deal_sales d where d.contact_id = c.id and d.state <> 'storniert'),
        'owed', (select coalesce(sum(s.price_cents), 0) from deal_sales d join market_sales s on s.id = d.sale_id where d.contact_id = c.id and d.state in ('offen','gestellt'))) order by lower(c.company)) from deal_contacts c), '[]'::jsonb),
    'invites', coalesce((select jsonb_agg(jsonb_build_object('offer', k.offer_id, 'contact', k.contact_id, 'price', k.price_cents, 'tax', k.tax, 'expires_at', k.expires_at, 'sent_at', k.sent_at, 'error', k.error, 'opened_at', k.opened_at,
        'bought', exists (select 1 from deal_sales d where d.invite_id = k.id)) order by k.sent_at desc nulls last) from deal_invites k join (select id from market_offers order by created_at desc limit 300) o on o.id = k.offer_id), '[]'::jsonb),
    'sales', coalesce((select jsonb_agg(jsonb_build_object('id', d.sale_id, 'contact', d.contact_id, 'buyer', d.buyer, 'price', s.price_cents, 'tax', d.tax, 'state', d.state, 'no', d.invoice_no, 'invoiced_at', d.invoiced_at, 'paid_at', d.paid_at, 'at', d.created_at,
        'branch', o.branch, 'zip', o.zip, 'score', o.score, 'name', l.name, 'phone', l.phone, 'email', l.email) order by d.created_at desc)
      from deal_sales d join market_sales s on s.id = d.sale_id join market_offers o on o.id = s.offer_id left join leads l on l.id = o.lead_id), '[]'::jsonb));
end $$;

create or replace function public.deal_contact_save(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare i text := nullif(p->>'id', ''); m text := lower(trim(coalesce(p->>'email', ''))); n text := left(trim(coalesce(p->>'company', '')), 160); ok text := left(trim(coalesce(p->>'consent', '')), 300);
begin
  perform market_need_admin();
  if length(n) < 2 then raise exception 'Bitte gib den Namen der Firma ein.'; end if;
  if m !~ '^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$' then raise exception 'Bitte gib eine gültige E-Mail-Adresse ein.'; end if;
  if length(ok) < 3 then raise exception 'Bitte trag ein, wie der Betrieb den Angeboten zugestimmt hat.'; end if;
  if coalesce(p->>'zip', '') !~ '^(\d{4,5})?$' then raise exception 'Bitte prüfe die PLZ.'; end if;
  if exists (select 1 from deal_contacts where email = m and id is distinct from i) then raise exception 'Diese E-Mail-Adresse gibt es schon.'; end if;
  if i is null then insert into deal_contacts (company, email, consent) values (n, m, ok) returning id into i; end if;
  update deal_contacts set company = n, email = m, consent = ok, person = left(trim(coalesce(p->>'person', '')), 120), street = left(trim(coalesce(p->>'street', '')), 160), zip = coalesce(p->>'zip', ''), city = left(trim(coalesce(p->>'city', '')), 80),
    vat = left(trim(coalesce(p->>'vat', '')), 40), list = left(trim(coalesce(p->>'list', '')), 60), limit_cents = coalesce((p->>'limit_cents')::int, limit_cents), enabled = coalesce((p->>'enabled')::boolean, enabled) where id = i;
  if not found then raise exception 'Empfänger nicht gefunden'; end if;
  return i;
end $$;
create or replace function public.deal_contact_delete(p_id text) returns void
language plpgsql security definer set search_path = public as $$
begin perform market_need_admin(); delete from deal_contacts where id = p_id; end $$; -- Käufe und Rechnungsdaten bleiben stehen

create or replace function public.deal_invoice(p_sale text, p_state text, p_no text default '') returns void
language plpgsql security definer set search_path = public as $$
begin
  perform market_need_admin();
  if p_state not in ('offen','gestellt','bezahlt','storniert') then raise exception 'Unbekannter Stand'; end if;
  update deal_sales set state = p_state, invoice_no = left(trim(coalesce(p_no, '')), 60),
    invoiced_at = case when p_state = 'offen' then null when p_state = 'storniert' then invoiced_at else coalesce(invoiced_at, now()) end, paid_at = case when p_state = 'bezahlt' then coalesce(paid_at, now()) end
    where sale_id = p_sale and state <> 'storniert';
  if not found then raise exception 'Dieser Kauf ist schon storniert.'; end if;
  -- Storniert zählt nicht zum Umsatz, die Kontaktdaten sind auf der Seite wieder gesperrt
  if p_state = 'storniert' then update market_sales set claim = 'accepted', claim_reason = 'Storniert', claim_at = now(), claim_done_at = now() where id = p_sale and claim is null; end if;
end $$;

-- Angebote anlegen, den Versand übernimmt lead-notify (Aktion deal-send). Erneut anbieten ersetzt Preis und Link.
create or replace function public.deal_prepare(p_offer text, p_contacts text[], p_price int, p_tax text, p_hours int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare o market_offers; till timestamptz;
begin
  perform market_need_admin();
  if p_price is null or p_price not between 100 and 1000000 then raise exception 'Bitte gib einen Preis zwischen 1 und 10.000 € ein.'; end if;
  if p_tax is null or p_tax not in ('netto','brutto','ohne') then raise exception 'Bitte wähle, wie der Preis gemeint ist.'; end if;
  if coalesce(cardinality(p_contacts), 0) not between 1 and 25 then raise exception 'Bitte wähle 1 bis 25 Empfänger.'; end if;
  select * into o from market_offers where id = p_offer;
  if not found or not deal_open(o) then raise exception 'Dieser Lead ist nicht mehr im Angebot.'; end if;
  till := least(o.expires_at, now() + make_interval(hours => greatest(1, least(720, coalesce(p_hours, 48)))));
  insert into deal_invites as k (offer_id, contact_id, price_cents, tax, expires_at)
    select o.id, c.id, p_price, p_tax, till from deal_contacts c where c.id = any(p_contacts) and c.enabled and c.off_at is null
  on conflict (offer_id, contact_id) do update set price_cents = excluded.price_cents, tax = excluded.tax, expires_at = excluded.expires_at, token_hash = null, sent_at = null, error = null, opened_at = null
    where not exists (select 1 from deal_sales d where d.invite_id = k.id);
  return jsonb_build_object('offer', jsonb_build_object('branch', o.branch, 'zip', left(o.zip, 3), 'score', o.score, 'price', p_price, 'tax', p_tax, 'max', o.max_buyers, 'sold', o.sold, 'expires_at', till, 'created_at', o.created_at, 'callback', o.callback, 'event', o.event_day,
      'phone', market_way(o.score_parts, 'Telefon'), 'email', market_way(o.score_parts, 'E-Mail'), 'phone_ok', o.phone_ok_at is not null, 'fields', (select deal_fields(o, l, false) from leads l where l.id = o.lead_id)),
    'to', coalesce((select jsonb_agg(jsonb_build_object('invite', k.id, 'email', c.email, 'person', c.person, 'company', c.company)) from deal_invites k join deal_contacts c on c.id = k.contact_id
      where k.offer_id = o.id and c.id = any(p_contacts) and k.sent_at is null and k.token_hash is null), '[]'::jsonb));
end $$;

-- Alles zu einem Kauf, mit Kontaktdaten: nur für die Edge Function
create or replace function public.deal_sale_json(p_sale text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', s.id, 'branch', o.branch, 'zip', o.zip, 'score', o.score, 'price', s.price_cents, 'tax', d.tax, 'bought_at', d.created_at, 'created_at', o.created_at, 'state', d.state, 'buyer', d.buyer, 'callback', o.callback, 'event', o.event_day,
    'contact', jsonb_build_object('name', l.name, 'phone', l.phone, 'email', l.email), 'fields', deal_fields(o, l, true))
  from deal_sales d join market_sales s on s.id = d.sale_id join market_offers o on o.id = s.offer_id join leads l on l.id = o.lead_id where d.sale_id = p_sale;
$$;

-- ---------- Rechte ----------
do $$ declare r record; begin
  for r in select p.oid::regprocedure as sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'deal\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', r.sig);
    if r.proname in ('deal_get','deal_buy','deal_off') then execute format('grant execute on function %s to anon, authenticated', r.sig); end if;
    if r.proname in ('deal_admin','deal_contact_save','deal_contact_delete','deal_invoice','deal_prepare') then execute format('grant execute on function %s to authenticated', r.sig); end if;
  end loop;
end $$;
