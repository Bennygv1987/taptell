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
-- Preis nach Score: gesetzt = Preis bei Score 40 und darunter, price_cents gilt dann für Score 100. Leer = fester Preis.
alter table public.market_funnels add column if not exists min_price_cents int check (min_price_cents between 1 and 1000000);
-- Nur freigegebene Funnels erscheinen in öffentlichen Vorschau-Links (Testfunnels also nie von selbst)
alter table public.market_funnels add column if not exists is_public boolean not null default false;
create table if not exists public.market_links (
  id         text primary key,
  branch     text not null default '',      -- leer = alle
  zips       text[] not null default '{}',
  enabled    boolean not null default true,
  views      int not null default 0,
  last_at    timestamptz,
  created_at timestamptz not null default now()
);
-- Werbekosten je Funnel und Zeitraum, für den Vergleich mit dem Erlös
create table if not exists public.market_costs (
  id           bigint generated always as identity primary key,
  funnel_id    text not null references public.funnels(id) on delete cascade,
  day_from     date not null,
  day_to       date not null check (day_to >= day_from),
  amount_cents int not null check (amount_cents between 1 and 100000000),
  note         text not null default '',
  created_at   timestamptz not null default now()
);
create index if not exists market_costs_funnel_idx on public.market_costs (funnel_id);

-- Regeln für den ganzen Marktplatz, eine Zeile
create table if not exists public.market_settings (
  id            boolean primary key default true check (id),
  guarantee     boolean not null default true,    -- Erreichbarkeits-Garantie für neue Käufe
  g_tries       int not null default 3 check (g_tries between 2 and 6),
  g_days        int not null default 2 check (g_days between 1 and 5),      -- an wie vielen verschiedenen Tagen
  g_window      int not null default 14 check (g_window between 3 and 30),  -- Tage ab Kauf
  g_auto        boolean not null default false,   -- sofort erstatten, sonst entscheidet der Admin
  push          boolean not null default true,    -- Mitteilung an passende Käufer
  sms           boolean not null default false,   -- Rufnummern per SMS bestätigen lassen (braucht SMS_API_KEY)
  sms_day       int not null default 50 check (sms_day between 1 and 1000)  -- höchstens so viele SMS in 24 Stunden
);
insert into public.market_settings default values on conflict do nothing;
-- Anfragen ohne brauchbare Nummer: Garantie über zwei Mails statt über Anrufe (Bedingungen in market_buy)
alter table public.market_settings add column if not exists g_mail boolean not null default true;
-- Käufer laden ihr Guthaben selbst online auf (Edge Function „market-pay“, Anbieter Stripe). Standard aus.
alter table public.market_settings add column if not exists pay boolean not null default false;
create table if not exists public.market_payments (
  id           text primary key,                -- Kennung der Stripe-Zahlung, damit nie doppelt gutgeschrieben wird
  client_id    text references public.clients(id) on delete set null,
  amount_cents int not null check (amount_cents > 0),
  created_at   timestamptz not null default now()
);
alter table public.market_funnels add column if not exists callback_key text;                 -- Auswahlfrage „Wann erreichen wir dich?“
alter table public.market_funnels add column if not exists sms boolean not null default false; -- Nummer nach dem Absenden per Code bestätigen
-- Anfragen mit festem Termin (Events & Verleih): Frage nach dem Datum, Tag am Angebot, belegte Tage je Käufer
alter table public.market_funnels add column if not exists date_key text;
alter table public.market_offers add column if not exists event_day date;
alter table public.market_buyers add column if not exists busy date[] not null default '{}';
alter table public.market_offers add column if not exists callback text;
alter table public.market_offers add column if not exists phone_ok_at timestamptz;             -- Code aus der SMS stimmte
alter table public.market_sales add column if not exists guarantee jsonb;                      -- Bedingungen zum Zeitpunkt des Kaufs
alter table public.market_sales add column if not exists value_cents bigint check (value_cents between 0 and 10000000000);
-- Wann der Lead zum ersten Mal auf „Angebot“ oder „Gewonnen“ stand. Danach gibt es keine Garantie mehr, auch wenn der Status zurückgesetzt wird.
alter table public.market_sales add column if not exists progressed_at timestamptz;
update public.market_sales set progressed_at = created_at where progressed_at is null and status in ('angebot','gewonnen');
-- Jede Reklamation ist ein Ticket beim Admin: Nummer, Ergebnis der Rückfrage beim Interessenten, Zeitpunkt der Entscheidung
create sequence if not exists public.market_ticket_seq;
revoke all on sequence public.market_ticket_seq from public, anon, authenticated;
alter table public.market_sales add column if not exists ticket bigint unique;
alter table public.market_sales add column if not exists claim_check text not null default '' check (claim_check in ('','gefragt','gesprochen','kein_gespraech'));
alter table public.market_sales add column if not exists claim_done_at timestamptz;
update public.market_sales set ticket = nextval('public.market_ticket_seq') where claim is not null and ticket is null;
create table if not exists public.market_attempts (
  id         bigint generated always as identity primary key,
  sale_id    text not null references public.market_sales(id) on delete cascade,
  kind       text not null check (kind in ('call','whatsapp','email')),
  reached    boolean not null,
  counts     boolean not null default false,  -- zählt für die Garantie: Anruf mit mindestens 2 Stunden Abstand
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists market_attempts_sale_idx on public.market_attempts (sale_id, created_at);
-- Versendete Codes, nur als Prüfsumme
create table if not exists public.market_sms (
  id         bigint generated always as identity primary key,
  lead_id    text not null references public.leads(id) on delete cascade,
  phone_hash text not null,
  code_hash  text not null,
  tries      int not null default 0,
  ok_at      timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists market_sms_at_idx on public.market_sms (created_at);
-- Geräte: Mitteilungen vom Dashboard und vom Marktplatz sind getrennt wählbar
alter table public.push_subscriptions add column if not exists dash boolean not null default true;
alter table public.push_subscriptions add column if not exists markt boolean not null default false;

do $$ declare t text; begin
  foreach t in array array['market_funnels','market_buyers','market_offers','market_sales','market_ledger','market_links','market_costs','market_settings','market_attempts','market_sms','market_payments'] loop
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
     and (cardinality(b.zips) = 0 or exists (select 1 from unnest(b.zips) z where o.zip like z || '%'))
     and (o.event_day is null or o.event_day <> all(b.busy));
$$;
-- Tag der Veranstaltung aus der Antwort: Datumsfeld oder Kalender, sonst nichts
create or replace function public.market_day(p_data jsonb, p_key text) returns date language plpgsql immutable as $$
begin
  return substring(coalesce(p_data->'values'->>p_key, p_data->'answers'->p_key->>'date', p_data->'answers'->>p_key, '') from '^\d{4}-\d\d-\d\d')::date;
exception when others then return null;
end $$;

-- Preis aus Höchst-, Mindestpreis und Score, auf volle Euro gerundet. Eigene Kundenpreise ersetzen den Höchstpreis, die Spanne schrumpft im gleichen Verhältnis.
create or replace function public.market_price(p_top int, p_min int, p_base int, p_score int) returns int language sql immutable as $$
  select case when p_min is null or p_base is null or p_base <= 0 or p_min >= p_base or p_top < 100 then p_top
    else greatest(100, (round((p_top * (p_min + (p_base - p_min) * least(1, greatest(0, p_score - 40) / 60.0)) / p_base) / 100.0) * 100)::int) end;
$$;
create or replace function public.market_offer_price(c public.market_funnels, o public.market_offers, cid text) returns int language sql immutable as $$
  select case when c.client_prices ? cid then market_price((c.client_prices->>cid)::int, c.min_price_cents, c.price_cents, o.score) else o.price_cents end;
$$;

-- ---------- Anfrage übernehmen: prüfen, bewerten, anbieten ----------
create or replace function public.market_intake(p_lead text) returns void
language plpgsql security definer set search_path = public as $$
declare
  l leads; c market_funnels; tpl market_funnels; man jsonb; f funnels; fl jsonb; parts jsonb := '[]'::jsonb; prev jsonb := '[]'::jsonb;
  z text; tel text; mail text; ev date; today date := (now() at time zone 'Europe/Berlin')::date; held text; ctext text; cb text; k text; v text; x jsonb; r record;
  tel_ok boolean; mail_ok boolean; name_ok boolean; dur numeric;
  pts int; sum_p int := 0; sum_m int := 0; n_all int := 0; n_hit int := 0;
begin
  select * into l from leads where id = p_lead;
  if not found or l.funnel_id is null then return; end if;
  select * into c from market_funnels where funnel_id = l.funnel_id and enabled;
  if not found then return; end if;
  -- Vom Admin eingetragen: Branche, Preis und Fragen stehen am Lead bzw. in der Vorlage, der Rest läuft wie bei jeder Anfrage
  if l.funnel_id = 'taptell-manuell' then
    man := l.data->'market'; if man is null then return; end if;
    select * into tpl from market_funnels where funnel_id = man->>'template';
    if found then c.signals := tpl.signals; c.preview_keys := tpl.preview_keys - coalesce(tpl.zip_key, ''); c.callback_key := tpl.callback_key; else c.signals := '{}'; c.preview_keys := man->'preview_keys'; end if;
    c.branch := man->>'branch'; c.price_cents := (man->>'price_cents')::int; c.min_price_cents := (man->>'min_price_cents')::int;
    c.max_buyers := (man->>'max_buyers')::int; c.days := (man->>'days')::int; c.zip_key := 'plz'; c.consent_key := 'weitergabe'; c.date_key := null; ev := nullif(man->>'event_day', '')::date;
  end if;
  select * into f from funnels where id = l.funnel_id;
  -- Funnels mit zugeordnetem Kunden gehören diesem Kunden und kommen nie in den Verkauf
  if f.client_id is not null or exists (select 1 from market_offers where lead_id = l.id) then return; end if;

  fl := case when jsonb_typeof(l.data->'fields') = 'array' then l.data->'fields' else '[]'::jsonb end;
  v := coalesce(market_value(fl, c.zip_key), '');
  z := substring(v from '(?:^|\D)(\d{5})(?:\D|$)');
  if z is null and v ~ '^\d{4}$' then z := '0' || v; end if; -- Zahlenfelder verlieren die führende Null
  if man is null and c.date_key is not null then ev := market_day(l.data, c.date_key); end if;
  tel := market_phone(l.phone); mail := lower(trim(coalesce(l.email, '')));
  tel_ok := tel ~ '^0[1-9]\d{6,12}$' and tel !~ '(\d)\1{5,}' and tel !~ '(123456|987654)';
  if tel ~ '^01[5-7]' and tel !~ '^01[5-7]\d{8,9}$' then tel_ok := false; end if;
  mail_ok := mail ~ '^[^\s@]+@[^\s@]+\.[a-z]{2,}$' and mail !~ '@(mailinator|guerrillamail|10minutemail|trashmail|wegwerfmail|yopmail|tempmail|temp-mail|byom|spam4)\.' and mail !~ '^(test|asdf|abc|aaa|qwertz)@';
  name_ok := trim(coalesce(l.name, '')) ~* '^[[:alpha:]''.-]{2,}(\s+[[:alpha:]''.-]{2,})+$';

  -- Wortlaut der Einwilligung aus dem Live-Stand festhalten
  select b->'props'->>'text' into ctext
  from jsonb_array_elements(coalesce(f.published->'pages', f.pages)) p, jsonb_array_elements(coalesce(p->'blocks', '[]'::jsonb)) b
  where b->>'type' = 'checkbox' and coalesce(nullif(b->'props'->>'key', ''), b->>'id') = c.consent_key limit 1;
  if man is not null then ctext := man->>'consent_text'; end if;

  if c.consent_key is null or coalesce(market_value(fl, c.consent_key), '') <> 'Ja' then held := 'Keine Einwilligung';
  elsif coalesce(ctext, '') !~* '(weiterge|weitergabe|weiterleit)' then held := 'Einwilligung nennt keine Weitergabe';
  elsif z is null then held := 'Keine gültige PLZ';
  elsif ev is null and (c.date_key is not null or c.branch = 'Events & Verleih') then held := 'Kein Veranstaltungsdatum';
  elsif ev <= today then held := 'Termin schon vorbei';
  elsif not tel_ok and not mail_ok then held := 'Keine brauchbaren Kontaktdaten';
  elsif exists (
    select 1 from market_offers o join leads l2 on l2.id = o.lead_id
    where o.branch = c.branch and o.status <> 'held' and o.created_at > now() - interval '30 days'
      and ((tel_ok and market_phone(l2.phone) = tel) or (mail_ok and lower(trim(l2.email)) = mail))
  ) then held := 'Doppelte Anfrage'; end if;

  -- Wunschzeit für den Rückruf: nur aus Auswahlfragen, damit nie eine Nummer oder ein Name hineinrutscht
  select left(y->>'value', 80) into cb from jsonb_array_elements(fl) y where y->>'key' = c.callback_key and y->>'type' = 'choice' and coalesce(y->>'value', '') <> '' limit 1;
  if man is not null and coalesce(man->>'callback', '') <> '' then cb := left(man->>'callback', 80); end if;

  -- Vorschau: nur Auswahl, Regler, Bewertung und Zahlen. Freitext und Kontaktfelder nie, auch nicht bei falscher Einstellung.
  for r in select e.v as k, e.n from jsonb_array_elements_text(c.preview_keys) with ordinality e(v, n) where e.v is distinct from c.callback_key and e.v is distinct from c.date_key order by e.n loop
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

  insert into market_offers (lead_id, funnel_id, branch, zip, preview, score, score_parts, price_cents, max_buyers, status, held_reason, consent_text, consent_at, callback, event_day, expires_at)
  values (l.id, l.funnel_id, c.branch, z, prev, round(100.0 * sum_p / sum_m), parts, market_price(c.price_cents, c.min_price_cents, c.price_cents, round(100.0 * sum_p / sum_m)::int), c.max_buyers,
          case when held is null then 'open' else 'held' end, held, left(ctext, 2000), coalesce((man->>'consent_at')::timestamptz, l.created_at), cb, ev, least(l.created_at + make_interval(days => c.days), ev::timestamp at time zone 'Europe/Berlin')) -- endet spätestens am Tag der Veranstaltung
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
  return jsonb_build_object('admin', is_admin(),
    'guarantee', (select jsonb_build_object('tries', s.g_tries, 'days', s.g_days, 'window', s.g_window, 'auto', s.g_auto, 'mail', s.g_mail) from market_settings s where s.guarantee),
    'push_min', coalesce((select (p.push_prefs->>'marktMin')::int from profiles p where p.id = auth.uid() and p.push_prefs->>'marktMin' ~ '^\d{1,3}$'), 0), 'client', (
    select jsonb_build_object('id', c.id, 'name', c.name, 'enabled', b.enabled, 'balance', b.balance_cents, 'branches', b.branches, 'zips', b.zips, 'busy', to_jsonb(b.busy))
    from market_buyers b join clients c on c.id = b.client_id where b.client_id = cid),
    'pay', (select pay from market_settings));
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
      'price', market_offer_price(c, o, cid), 'by_score', c.min_price_cents is not null, 'max', o.max_buyers, 'sold', o.sold,
      'created_at', o.created_at, 'expires_at', o.expires_at,
      'phone', coalesce(l.phone, '') <> '', 'email', coalesce(l.email, '') <> '', 'phone_ok', o.phone_ok_at is not null, 'callback', o.callback, 'event', o.event_day) order by o.created_at desc)
    from market_offers o join market_funnels c on c.funnel_id = o.funnel_id and c.enabled
      join funnels f on f.id = o.funnel_id and f.client_id is null join leads l on l.id = o.lead_id
    where o.status = 'open' and o.expires_at > now() and market_matches(b, o)
      and not exists (select 1 from market_sales s where s.offer_id = o.id and s.client_id = cid)), '[]'::jsonb);
end $$;

-- Stand der Erreichbarkeits-Garantie eines Kaufs. Es gelten immer die Bedingungen vom Kauftag.
-- Zwei Arten: „call“ (Anrufe an mehreren Tagen) und „email“ (Mails mit Abstand). Bei Mails gibt es das Guthaben erst nach der Frist
-- und frühestens einen Abstand nach der letzten Mail, damit die Person antworten kann. Danach bleibt noch einmal so viel Zeit zum Einlösen.
create or replace function public.market_guarantee_state(s public.market_sales) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when s.guarantee is null then null else (
    select jsonb_build_object('by', g.by, 'gap', g.gap, 'ready_at', case when g.by = 'email' and a.n >= g.need then greatest(g.due, a.last + make_interval(days => g.gap)) end, 'next_at', case when g.by = 'email' and a.n between 1 and g.need - 1 then a.last + make_interval(days => g.gap) end, 'due', g.due, 'need', g.need, 'need_days', g.days, 'until', g.until, 'done', a.n, 'days', a.d, 'reached', a.hit, 'progressed', s.progressed_at is not null,
      'ready', a.n >= g.need and a.d >= g.days and not a.hit and s.progressed_at is null and g.until > now() and (g.by = 'call' or now() >= greatest(g.due, a.last + make_interval(days => g.gap))) and s.claim is null and s.status in ('neu','kontaktiert'))
    from (select coalesce(s.guarantee->>'by', 'call') as by, (s.guarantee->>'tries')::int as need, coalesce((s.guarantee->>'days')::int, 1) as days, coalesce((s.guarantee->>'gap')::int, 0) as gap, s.created_at + make_interval(days => (s.guarantee->>'window')::int) as due,
        s.created_at + make_interval(days => (s.guarantee->>'window')::int * case when s.guarantee->>'by' = 'email' then 2 else 1 end) as until) g,
      lateral (select count(*) filter (where t.counts) as n, count(distinct (t.created_at at time zone 'Europe/Berlin')::date) filter (where t.counts) as d, coalesce(bool_or(t.reached), false) as hit, max(t.created_at) filter (where t.counts) as last from market_attempts t where t.sale_id = s.id) a) end;
$$;

-- Gekaufter Lead mit Kontaktdaten. Nach einer erstatteten Reklamation sind sie wieder gesperrt.
create or replace function public.market_sale_json(p_sale text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', s.id, 'branch', o.branch, 'zip', o.zip, 'price', s.price_cents, 'score', o.score, 'parts', o.score_parts, 'max', o.max_buyers,
    'created_at', s.created_at, 'lead_at', o.created_at, 'status', s.status, 'notes', s.notes,
    'claim', s.claim, 'claim_reason', s.claim_reason, 'claim_note', s.claim_note, 'claim_reply', s.claim_reply, 'ticket', s.ticket, 'claim_at', s.claim_at, 'claim_until', s.created_at + interval '3 days',
    'phone_ok', o.phone_ok_at is not null, 'callback', o.callback, 'event', o.event_day, 'value', s.value_cents, 'guarantee', market_guarantee_state(s),
    'attempts', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'kind', t.kind, 'reached', t.reached, 'counts', t.counts, 'at', t.created_at) order by t.id desc) from market_attempts t where t.sale_id = s.id), '[]'::jsonb),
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
  price := market_offer_price(c, o, cid);
  if price is distinct from p_price then raise exception 'Der Preis hat sich geändert. Bitte prüfe ihn noch einmal.'; end if;
  if b.balance_cents < price then raise exception 'Dein Guthaben reicht nicht aus.'; end if;
  -- Garantie je nach Kontaktweg: mit brauchbarer Nummer über Anrufe, sonst über Mails
  insert into market_sales (offer_id, client_id, price_cents, guarantee)
  values (o.id, cid, price, (select case when market_way(o.score_parts, 'Telefon') then jsonb_build_object('by', 'call', 'tries', g_tries, 'days', g_days, 'window', g_window)
    when g_mail and market_way(o.score_parts, 'E-Mail') then jsonb_build_object('by', 'email', 'tries', 2, 'gap', 3, 'window', g_window) end from market_settings where guarantee)) returning id into sid;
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
  update market_sales set status = p_status, notes = left(coalesce(p_notes, ''), 4000),
    -- vertippt: zehn Minuten lang lässt sich „Angebot“ folgenlos zurücknehmen
    progressed_at = case when p_status in ('angebot','gewonnen') then coalesce(progressed_at, now()) when progressed_at > now() - interval '10 minutes' then null else progressed_at end
  where id = p_sale and client_id = market_cid(p_client);
  if not found then raise exception 'Lead nicht gefunden'; end if;
end $$;

create or replace function public.market_sale_value(p_sale text, p_value bigint, p_client text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_value is not null and (p_value < 0 or p_value > 10000000000) then raise exception 'Bitte einen gültigen Auftragswert eingeben'; end if;
  update market_sales set value_cents = p_value where id = p_sale and client_id = market_cid(p_client);
  if not found then raise exception 'Lead nicht gefunden'; end if;
end $$;

-- Anrufversuch festhalten. Für die Garantie zählt nur, was mindestens 2 Stunden nach dem letzten gezählten Versuch liegt.
create or replace function public.market_attempt(p_sale text, p_kind text, p_reached boolean, p_client text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s market_sales;
begin
  select * into s from market_sales where id = p_sale and client_id = market_cid(p_client) for update;
  if not found or s.claim = 'accepted' then raise exception 'Lead nicht gefunden'; end if;
  if (select count(*) from market_attempts where sale_id = s.id) >= 40 then raise exception 'Mehr Versuche lassen sich nicht eintragen.'; end if;
  insert into market_attempts (sale_id, kind, reached, counts, created_by) values (s.id, p_kind, p_reached,
    not p_reached and case when s.guarantee->>'by' = 'email'
      then p_kind = 'email' and (select count(*) from market_attempts where sale_id = s.id and counts) < (s.guarantee->>'tries')::int
        and not exists (select 1 from market_attempts where sale_id = s.id and counts and created_at > now() - make_interval(days => (s.guarantee->>'gap')::int))
      else p_kind = 'call' and not exists (select 1 from market_attempts where sale_id = s.id and counts and created_at > now() - interval '2 hours') end, auth.uid());
  if p_reached and s.status = 'neu' then update market_sales set status = 'kontaktiert' where id = s.id; end if;
  return market_sale_json(s.id);
end $$;
-- Vertippt: der letzte Eintrag lässt sich zehn Minuten lang zurücknehmen
create or replace function public.market_attempt_undo(p_sale text, p_client text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from market_sales where id = p_sale and client_id = market_cid(p_client) and claim is null) then raise exception 'Lead nicht gefunden'; end if;
  delete from market_attempts where id = (select id from market_attempts where sale_id = p_sale order by id desc limit 1) and created_at > now() - interval '10 minutes';
  if not found then raise exception 'Der Eintrag lässt sich nicht mehr zurücknehmen.'; end if;
  return market_sale_json(p_sale);
end $$;

-- Guthaben zurück, Kontaktdaten wieder gesperrt
create or replace function public.market_refund(s public.market_sales, p_note text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if s.client_id is null then return; end if;
  update market_buyers set balance_cents = balance_cents + s.price_cents, updated_at = now() where client_id = s.client_id;
  insert into market_ledger (client_id, amount_cents, kind, sale_id, note, created_by) values (s.client_id, s.price_cents, 'refund', s.id, p_note, auth.uid());
end $$;

-- Garantie einlösen: je nach Einstellung sofort erstattet oder zur Prüfung beim Admin
create or replace function public.market_guarantee(p_sale text, p_client text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s market_sales; auto boolean; log text; mail boolean; why text;
begin
  select * into s from market_sales where id = p_sale and client_id = market_cid(p_client) for update;
  if not found then raise exception 'Lead nicht gefunden'; end if;
  if not coalesce((market_guarantee_state(s)->>'ready')::boolean, false) then raise exception 'Die Bedingungen der Garantie sind noch nicht erfüllt.'; end if;
  mail := coalesce(s.guarantee->>'by', 'call') = 'email'; why := case when mail then 'Garantie: keine Antwort' else 'Garantie: nicht erreicht' end;
  select g_auto into auto from market_settings;
  select string_agg(to_char(created_at at time zone 'Europe/Berlin', 'DD.MM. HH24:MI'), ', ' order by id) into log from market_attempts where sale_id = s.id and counts;
  update market_sales set claim = case when auto then 'accepted' else 'open' end, claim_reason = why, claim_note = left(case when mail then 'Mails am ' else 'Anrufe am ' end || log, 1000), claim_at = now() where id = s.id;
  if auto then perform market_refund(s, why); end if;
  return market_sale_json(s.id);
end $$;

create or replace function public.market_claim(p_sale text, p_reason text, p_note text, p_client text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(p_reason, '') not in ('Nummer falsch','Nicht erreichbar','Doppelt erhalten','Kein Interesse angefragt','Angaben falsch') then raise exception 'Bitte einen Grund wählen'; end if;
  if p_reason = 'Nicht erreichbar' and exists (select 1 from market_sales where id = p_sale and guarantee is not null) then raise exception 'Dafür gibt es die Erreichbarkeits-Garantie: Trag deine Versuche ein.'; end if;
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
    'offers', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'lead_id', o.lead_id, 'name', l.name, 'funnel', f.name, 'branch', o.branch, 'zip', o.zip, 'score', o.score, 'parts', o.score_parts, 'price', o.price_cents, 'max', o.max_buyers, 'sold', o.sold, 'status', o.status, 'held', o.held_reason, 'expired', o.expires_at <= now(), 'phone_ok', o.phone_ok_at is not null, 'callback', o.callback, 'event', o.event_day, 'created_at', o.created_at) order by o.created_at desc)
      from (select * from market_offers order by created_at desc limit 300) o left join leads l on l.id = o.lead_id left join funnels f on f.id = o.funnel_id), '[]'::jsonb),
    'sales', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'client', k.name, 'name', l.name, 'phone', l.phone, 'email', l.email, 'branch', o.branch, 'zip', o.zip, 'price', s.price_cents, 'status', s.status, 'claim', s.claim, 'claim_reason', s.claim_reason, 'claim_note', s.claim_note, 'claim_reply', s.claim_reply, 'ticket', s.ticket, 'claim_at', s.claim_at, 'check', s.claim_check, 'created_at', s.created_at) order by s.created_at desc)
      from (select * from market_sales order by created_at desc limit 300) s join market_offers o on o.id = s.offer_id left join clients k on k.id = s.client_id left join leads l on l.id = o.lead_id), '[]'::jsonb),
    'buyers', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name, 'enabled', b.enabled, 'balance', b.balance_cents, 'branches', b.branches, 'zips', b.zips, 'bought', (select count(*) from market_sales s where s.client_id = k.id), 'refunded', (select count(*) from market_sales s where s.client_id = k.id and s.claim = 'accepted')) order by k.name)
      from market_buyers b join clients k on k.id = b.client_id), '[]'::jsonb),
    'settings', (select to_jsonb(g) - 'id' from market_settings g),
    'push_devices', (select count(*) from push_subscriptions u join profiles p on p.id = u.user_id join market_buyers b on b.client_id = p.client_id and b.enabled where u.markt),
    'sms_24h', (select count(*) from market_sms where created_at > now() - interval '24 hours'),
    'funnels', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'enabled', c.enabled, 'branch', c.branch, 'price', c.price_cents, 'min', c.min_price_cents, 'public', c.is_public, 'live', f.status = 'live') order by f.name)
      from market_funnels c join funnels f on f.id = c.funnel_id), '[]'::jsonb),
    'links', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'branch', k.branch, 'zips', k.zips, 'enabled', k.enabled, 'views', k.views, 'last_at', k.last_at, 'created_at', k.created_at,
        'offers', (select count(*) from market_link_offers(k, false) o where o.status = 'open' and o.expires_at > now()),
        'requests', (select count(*) from leads l where l.data->>'market_link' = k.id)) order by k.created_at desc) from market_links k), '[]'::jsonb));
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
  update market_sales set claim = case when p_ok then 'accepted' else 'rejected' end, claim_reply = left(coalesce(p_reply, ''), 1000), claim_done_at = now() where id = s.id;
  if p_ok then perform market_refund(s, case when s.claim_reason like 'Garantie%' then s.claim_reason else 'Reklamation: ' || s.claim_reason end); end if;
end $$;

-- ---------- Tickets: Reklamationen und Garantie-Fälle zur Prüfung ----------
-- Alles zu einem Fall, mit Quote des Käufers. Enthält Kontaktdaten: nur für Admins (market_ticket) und die Edge Function.
create or replace function public.market_ticket_json(p_sale text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', s.id, 'ticket', s.ticket, 'client', k.name, 'branch', o.branch, 'zip', o.zip, 'price', s.price_cents, 'status', s.status, 'progressed', s.progressed_at is not null,
    'bought_at', s.created_at, 'claim', s.claim, 'by', coalesce(s.guarantee->>'by', 'call'), 'reason', s.claim_reason, 'note', s.claim_note, 'reply', s.claim_reply, 'check', s.claim_check, 'at', s.claim_at, 'done_at', s.claim_done_at,
    'phone_ok', o.phone_ok_at is not null, 'callback', o.callback, 'consent_text', o.consent_text,
    'contact', case when l.id is null then null else jsonb_build_object('name', l.name, 'email', l.email, 'phone', l.phone) end,
    'attempts', coalesce((select jsonb_agg(jsonb_build_object('kind', t.kind, 'reached', t.reached, 'counts', t.counts, 'at', t.created_at) order by t.id) from market_attempts t where t.sale_id = s.id), '[]'::jsonb),
    'bought', q.bought, 'refunded', q.refunded, 'open', q.open,
    'others_reached', (select count(*) from market_sales z where z.offer_id = s.offer_id and z.id <> s.id and (z.status in ('angebot','gewonnen') or exists (select 1 from market_attempts t where t.sale_id = z.id and t.reached))))
  from market_sales s join market_offers o on o.id = s.offer_id left join clients k on k.id = s.client_id left join leads l on l.id = o.lead_id,
    lateral (select count(*) as bought, count(*) filter (where z.claim = 'accepted') as refunded, count(*) filter (where z.claim = 'open') as open from market_sales z where z.client_id = s.client_id) q
  where s.id = p_sale and s.claim is not null;
$$;
create or replace function public.market_ticket(p_sale text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin perform market_need_admin(); return market_ticket_json(p_sale); end $$;
create or replace function public.market_ticket_check(p_sale text, p_check text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform market_need_admin();
  update market_sales set claim_check = p_check where id = p_sale and claim = 'open';
  if not found then raise exception 'Dieses Ticket ist schon entschieden.'; end if;
end $$;
-- Neue Reklamation: Nummer vergeben, danach den Admin benachrichtigen (E-Mail und Push über lead-notify)
create or replace function public.market_ticket_new() returns trigger
language plpgsql security definer set search_path = public as $$
begin new.ticket := coalesce(new.ticket, nextval('market_ticket_seq')); return new; end $$;
create or replace function public.market_ticket_send() returns trigger
language plpgsql security definer set search_path = public as $$
declare secret text;
begin
  begin
    select decrypted_secret into secret from vault.decrypted_secrets where name = 'lead_notify_secret' limit 1;
    if secret is null then return new; end if;
    perform net.http_post(url := 'https://ounjoeqznxlnnvcvyaoj.supabase.co/functions/v1/lead-notify', headers := jsonb_build_object('Content-Type', 'application/json', 'x-taptell-secret', secret), body := jsonb_build_object('action', 'market-ticket', 'sale_id', new.id));
  exception when others then raise warning 'TapTell Leads: keine Mitteilung zu Ticket %: %', new.ticket, sqlerrm; -- die Reklamation bleibt immer bestehen
  end;
  return new;
end $$;
drop trigger if exists market_sales_ticket on public.market_sales;
create trigger market_sales_ticket before update on public.market_sales for each row when (old.claim is null and new.claim is not null) execute function public.market_ticket_new();
drop trigger if exists market_sales_ticket_send on public.market_sales;
create trigger market_sales_ticket_send after update on public.market_sales for each row when (old.claim is null and new.claim = 'open') execute function public.market_ticket_send();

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
declare on_ boolean := coalesce((p->>'enabled')::boolean, false); low int := nullif(p->>'min_price_cents', '')::int;
begin
  perform market_need_admin();
  if on_ then
    if exists (select 1 from funnels where id = p_funnel and client_id is not null) then raise exception 'Der Funnel gehört einem Kunden. Seine Leads dürfen nicht verkauft werden.'; end if;
    if p->>'branch' = 'Events & Verleih' and coalesce(p->>'date_key', '') = '' then raise exception 'Für „Events & Verleih“ fehlt noch die Frage nach dem Datum.'; end if;
    if coalesce(p->>'zip_key', '') = '' or coalesce(p->>'consent_key', '') = '' or coalesce(p->>'branch', '') = '' or coalesce((p->>'price_cents')::int, 0) < 1 then
      raise exception 'Es fehlen noch Branche, Preis, PLZ-Feld oder Einwilligung.'; end if;
  end if;
  if low is not null and (low < 100 or low >= coalesce((p->>'price_cents')::int, 0)) then raise exception 'Der Mindestpreis muss unter dem Höchstpreis liegen'; end if;
  if exists (select 1 from jsonb_each_text(coalesce(p->'client_prices', '{}'::jsonb)) e where e.value !~ '^\d{1,7}$') then raise exception 'Preis je Kunde ungültig'; end if;
  insert into market_funnels as m (funnel_id, enabled, enabled_at, branch, price_cents, max_buyers, days, zip_key, consent_key, preview_keys, signals, client_prices, min_price_cents, callback_key, sms, date_key)
  values (p_funnel, on_, case when on_ then now() end, trim(coalesce(p->>'branch', '')), coalesce((p->>'price_cents')::int, 0), coalesce((p->>'max_buyers')::int, 1), coalesce((p->>'days')::int, 7),
          nullif(p->>'zip_key', ''), nullif(p->>'consent_key', ''), coalesce(p->'preview_keys', '[]'::jsonb), coalesce(p->'signals', '{}'::jsonb), coalesce(p->'client_prices', '{}'::jsonb), low, nullif(p->>'callback_key', ''), coalesce((p->>'sms')::boolean, false), nullif(p->>'date_key', ''))
  on conflict (funnel_id) do update set enabled = excluded.enabled, enabled_at = case when excluded.enabled and not m.enabled then now() else m.enabled_at end,
    branch = excluded.branch, price_cents = excluded.price_cents, max_buyers = excluded.max_buyers, days = excluded.days, zip_key = excluded.zip_key,
    consent_key = excluded.consent_key, preview_keys = excluded.preview_keys, signals = excluded.signals, client_prices = excluded.client_prices, min_price_cents = excluded.min_price_cents, callback_key = excluded.callback_key, sms = excluded.sms, date_key = excluded.date_key, updated_at = now();
end $$;

-- Hat der Lead diesen Kontaktweg brauchbar angegeben? Ergebnis der Score-Prüfung, nie der Wert selbst
create or replace function public.market_way(p_parts jsonb, p_label text) returns boolean language sql immutable as $$
  select exists (select 1 from jsonb_array_elements(p_parts) x where x->>'label' = p_label and (x->>'p')::int > 0);
$$;

-- ---------- Vorschau-Links: Marktplatz ohne Anmeldung, ohne Kontaktdaten ----------
-- Beispieldaten („demo-“) und nicht freigegebene Funnels nur für den Admin (p_test)
create or replace function public.market_link_offers(k public.market_links, p_test boolean) returns setof public.market_offers
language sql stable security definer set search_path = public as $$
  select o.* from market_offers o join market_funnels c on c.funnel_id = o.funnel_id and c.enabled
    join funnels f on f.id = o.funnel_id and f.client_id is null join leads l on l.id = o.lead_id
  where o.status in ('open','sold') and o.created_at > now() - interval '30 days' and (p_test or (c.is_public and (f.status = 'live' or f.id = 'taptell-manuell') and f.id not like 'demo-%'))
    and (k.branch = '' or o.branch = k.branch) and (cardinality(k.zips) = 0 or exists (select 1 from unnest(k.zips) z where o.zip like z || '%'));
$$;
-- Öffentlich: nur grobe Region (2 Ziffern), Tag statt Uhrzeit, höchstens drei Angaben, keine Kennungen. Unter fünf Angeboten keine Einzelheiten.
create or replace function public.market_preview(p_token text, p_count boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare k market_links; adm boolean := coalesce(is_admin(), false); n_real int; n_open int;
begin
  select * into k from market_links where id = p_token and enabled;
  if not found then return null; end if;
  if p_count and not adm then update market_links set views = views + 1, last_at = now() where id = k.id; end if;
  select count(*) into n_real from market_link_offers(k, false) o where o.status = 'open' and o.expires_at > now();
  select count(*) into n_open from market_link_offers(k, adm) o where o.status = 'open' and o.expires_at > now();
  if not adm and n_real < 5 then return jsonb_build_object('branch', k.branch, 'zips', k.zips, 'few', true); end if;
  return jsonb_build_object('branch', k.branch, 'zips', k.zips, 'few', n_open = 0, 'admin', adm, 'real', case when adm then n_real end, 'guarantee', (select g_tries from market_settings where guarantee), 'guarantee_mail', (select g_mail from market_settings where guarantee), 'open', n_open,
    'month', (select count(*) from market_link_offers(k, adm)),
    'score', (select round(avg(o.score)) from market_link_offers(k, adm) o where o.status = 'open' and o.expires_at > now()),
    'from', (select min(o.price_cents) from market_link_offers(k, adm) o where o.status = 'open' and o.expires_at > now()),
    'offers', coalesce((select jsonb_agg(jsonb_build_object('branch', o.branch, 'zip', left(o.zip, 2), 'score', o.score, 'price', o.price_cents, 'max', o.max_buyers, 'sold', o.sold, 'phone', market_way(o.score_parts, 'Telefon'), 'email', market_way(o.score_parts, 'E-Mail'), 'phone_ok', o.phone_ok_at is not null, 'event', to_char(o.event_day, 'YYYY-MM'),
        'day', (o.created_at at time zone 'Europe/Berlin')::date,
        'preview', (select coalesce(jsonb_agg(e.x order by e.n), '[]'::jsonb) from jsonb_array_elements(o.preview) with ordinality e(x, n) where e.n <= 3)) order by o.created_at desc)
      from (select * from market_link_offers(k, adm) m where m.status = 'open' and m.expires_at > now() order by m.created_at desc limit 8) o), '[]'::jsonb));
end $$;

create or replace function public.market_link_save(p_branch text, p_zips text[]) returns text
language plpgsql security definer set search_path = public as $$
declare t text; base text;
begin
  perform market_need_admin();
  if exists (select 1 from unnest(coalesce(p_zips, '{}')) z where z !~ '^\d{1,5}$') then raise exception 'PLZ-Gebiete bitte als 1 bis 5 Ziffern eingeben'; end if;
  base := replace(replace(replace(replace(lower(coalesce(p_branch, '')), 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  base := trim(both '-' from left(regexp_replace(base, '[^a-z0-9]+', '-', 'g'), 24));
  t := case when base = '' then 'leads' else base end || '-' || left(replace(gen_random_uuid()::text, '-', ''), 10);
  insert into market_links (id, branch, zips) values (t, trim(coalesce(p_branch, '')), coalesce(p_zips, '{}'));
  return t;
end $$;
create or replace function public.market_link_set(p_id text, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
begin perform market_need_admin(); update market_links set enabled = p_on where id = p_id; end $$;
create or replace function public.market_link_delete(p_id text) returns void
language plpgsql security definer set search_path = public as $$
begin perform market_need_admin(); delete from market_links where id = p_id; end $$;
create or replace function public.market_funnel_public(p_funnel text, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform market_need_admin();
  if p_on and p_funnel like 'demo-%' then raise exception 'Beispieldaten dürfen nicht öffentlich gezeigt werden.'; end if;
  update market_funnels set is_public = p_on where funnel_id = p_funnel;
end $$;

-- ---------- Leads von Hand eintragen (nur Admin) ----------
-- Vorlagen: Fragen der Funnels mit Verkaufseinstellungen, damit ein eingetragener Lead dieselben Angaben und denselben Score bekommt
create or replace function public.market_manual_form() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform market_need_admin();
  return coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'branch', c.branch, 'price', c.price_cents, 'min', c.min_price_cents, 'max', c.max_buyers, 'days', c.days, 'date', c.date_key is not null,
      'questions', coalesce((select jsonb_agg(jsonb_build_object('key', q.k, 'type', q.b->>'type', 'label', coalesce(nullif(q.b->'props'->>'question', ''), nullif(q.b->'props'->>'label', ''), nullif(q.b->'props'->>'placeholder', ''), q.page, q.k),
          'multi', coalesce(q.b->'props'->>'multi', '') = 'true', 'unit', q.b->'props'->>'unit',
          'options', coalesce((select jsonb_agg(o.x->>'label' order by o.n) from jsonb_array_elements(case when jsonb_typeof(q.b->'props'->'options') = 'array' then q.b->'props'->'options' else '[]'::jsonb end) with ordinality o(x, n) where coalesce(o.x->>'label', '') <> ''), '[]'::jsonb)) order by q.pn, q.bn)
        from (select coalesce(nullif(b.x->'props'->>'key', ''), b.x->>'id') as k, b.x as b, p.x->>'name' as page, p.n as pn, b.n as bn
          from jsonb_array_elements(coalesce(f.published->'pages', f.pages)) with ordinality p(x, n), jsonb_array_elements(coalesce(p.x->'blocks', '[]'::jsonb)) with ordinality b(x, n)
          where b.x->>'type' in ('choice','slider') or (b.x->>'type' = 'input' and b.x->'props'->>'inputType' = 'number')) q where q.k is distinct from c.zip_key and q.k is distinct from c.date_key), '[]'::jsonb)) order by f.name)
    from market_funnels c join funnels f on f.id = c.funnel_id where f.id <> 'taptell-manuell' and f.client_id is null and c.branch <> '' and c.price_cents > 0 and f.deleted_at is null), '[]'::jsonb);
end $$;

create or replace function public.market_manual_save(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t market_funnels; o market_offers; lid text := replace(gen_random_uuid()::text, '-', ''); own int := nullif(p->>'price_cents', '')::int; br text := trim(coalesce(p->>'branch', ''));
  nm text := left(trim(coalesce(p->>'name', '')), 200); tel text := left(trim(coalesce(p->>'phone', '')), 60); mail text := left(trim(coalesce(p->>'email', '')), 200); z text := trim(coalesce(p->>'zip', ''));
  ev date := nullif(p->>'event_day', '')::date; day date := nullif(p->>'consent_day', '')::date; today date := (now() at time zone 'Europe/Berlin')::date; ans jsonb; fl jsonb; ct text;
begin
  perform market_need_admin();
  select * into t from market_funnels where funnel_id = nullif(p->>'template', '') and funnel_id <> 'taptell-manuell';
  if found then br := t.branch; end if;
  if br = '' then raise exception 'Bitte eine Branche wählen'; end if;
  if ev is null and (br = 'Events & Verleih' or t.date_key is not null) then raise exception 'Bitte den Tag der Veranstaltung angeben'; end if;
  if ev <= today then raise exception 'Der Tag der Veranstaltung liegt nicht in der Zukunft'; end if;
  if z !~ '^\d{5}$' then raise exception 'Bitte eine fünfstellige PLZ eingeben'; end if;
  if tel = '' and mail = '' then raise exception 'Bitte Telefon oder E-Mail angeben'; end if;
  if own is not null and (own < 100 or own > 1000000) then raise exception 'Der Preis muss zwischen 1 und 10.000 € liegen'; end if;
  if own is null and t.funnel_id is null then raise exception 'Bitte einen Preis eingeben'; end if;
  if coalesce(p->>'consent_how', '') not in ('Telefonisch','Persönlich','Schriftlich','Online') or day is null or day > today then raise exception 'Bitte angeben, wie und wann die Person zugestimmt hat'; end if;
  ct := (p->>'consent_how') || ' am ' || to_char(day, 'DD.MM.YYYY') || ' erteilt: Die Person ist einverstanden, dass ihre Angaben an einen passenden Fachbetrieb aus ihrer Region weitergegeben werden und dieser sie zu ihrer Anfrage kontaktiert.';
  select coalesce(jsonb_agg(jsonb_build_object('key', left(x->>'key', 80), 'label', left(x->>'label', 120), 'value', left(x->>'value', 160), 'type', case when x->>'type' in ('slider','input') then x->>'type' else 'choice' end) || case when x->>'type' = 'input' then '{"inputType":"number"}'::jsonb else '{}'::jsonb end), '[]'::jsonb)
    into ans from jsonb_array_elements(case when jsonb_typeof(p->'answers') = 'array' then p->'answers' else '[]'::jsonb end) x where coalesce(trim(x->>'label'), '') <> '' and coalesce(trim(x->>'value'), '') <> '';
  fl := ans || jsonb_build_array(jsonb_build_object('key', 'plz', 'label', 'Postleitzahl', 'value', z, 'type', 'input'))
    || case when nm <> '' then jsonb_build_array(jsonb_build_object('key', 'name', 'label', 'Name', 'value', nm, 'type', 'input')) else '[]'::jsonb end
    || case when mail <> '' then jsonb_build_array(jsonb_build_object('key', 'email', 'label', 'E-Mail', 'value', mail, 'type', 'input', 'inputType', 'email')) else '[]'::jsonb end
    || case when tel <> '' then jsonb_build_array(jsonb_build_object('key', 'telefon', 'label', 'Telefon', 'value', tel, 'type', 'input', 'inputType', 'tel')) else '[]'::jsonb end
    || jsonb_build_array(jsonb_build_object('key', 'weitergabe', 'label', 'Einwilligung', 'value', 'Ja', 'type', 'checkbox'));
  -- Sammel-Funnel anlegen, falls es ihn noch nicht gibt (Entwurf, also nie öffentlich ausfüllbar)
  insert into funnels (id, name, slug, status, client_id, shared, theme, settings, pages) values ('taptell-manuell', 'Eingetragene Leads', 'taptell-eingetragene-leads', 'draft', null, false, '{}', '{"currency":"EUR","basePrice":0,"baseLabel":"Grundpreis","kind":"lead"}',
    '[{"id":"tmp1","name":"Hinweis","blocks":[{"id":"tmb1","type":"text","props":{"text":"Hier sammeln sich die Leads, die du im Marktplatz von Hand einträgst.","align":"center"}}]}]') on conflict (id) do nothing;
  insert into market_funnels (funnel_id, enabled, enabled_at, branch, price_cents) values ('taptell-manuell', true, now(), '', 0) on conflict (funnel_id) do update set enabled = true where not market_funnels.enabled;
  -- Der Auslöser auf „leads“ prüft, bewertet und bietet an
  insert into leads (id, funnel_id, funnel_name, name, email, phone, status, notes, data) values (lid, 'taptell-manuell', 'Eingetragene Leads', nullif(nm, ''), nullif(mail, ''), nullif(tel, ''), 'neu', left(coalesce(p->>'note', ''), 2000),
    jsonb_build_object('fields', fl, 'items', '[]'::jsonb, 'source', 'manuell', 'market', jsonb_build_object('template', t.funnel_id, 'branch', br, 'price_cents', coalesce(own, t.price_cents), 'min_price_cents', case when own is null then t.min_price_cents end,
      'max_buyers', least(3, greatest(1, coalesce((p->>'max_buyers')::int, 1))), 'days', least(30, greatest(1, coalesce((p->>'days')::int, 7))), 'preview_keys', (select coalesce(jsonb_agg(x->'key'), '[]'::jsonb) from jsonb_array_elements(ans) x),
      'callback', left(trim(coalesce(p->>'callback', '')), 80), 'event_day', ev, 'consent_text', ct, 'consent_at', case when day = today then now() else day::timestamp at time zone 'Europe/Berlin' end)));
  select * into o from market_offers where lead_id = lid;
  if not found then raise exception 'Der Lead konnte nicht übernommen werden. Bitte prüfe die Angaben.'; end if;
  if o.status = 'held' then raise exception '%', case o.held_reason when 'Doppelte Anfrage' then 'Diese Person ist in den letzten 30 Tagen schon mit derselben Branche im Marktplatz.' when 'Keine brauchbaren Kontaktdaten' then 'Telefon und E-Mail wirken ungültig. Bitte prüfe sie.' else o.held_reason end; end if;
  return jsonb_build_object('id', o.id, 'score', o.score, 'price', o.price_cents);
end $$;

-- Für selbst eingetragene Leads keine Benachrichtigung an dich selbst
drop trigger if exists leads_notify on public.leads;
create trigger leads_notify after insert on public.leads for each row when (new.funnel_id is distinct from 'taptell-manuell') execute function public.notify_new_lead();

-- ---------- Rentabilität: Werbekosten gegen Erlös ----------
-- Zählt alle Anfragen des Zeitraums, auch zurückgehaltene und unverkaufte: Bezahlt sind sie alle. Erlös = Verkäufe genau dieser Anfragen ohne Erstattungen.
-- Kosten eines Zeitraums werden gleichmäßig auf seine Tage verteilt. p_days = 0: gesamt.
create or replace function public.market_margin(p_days int default 30) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare today date := (now() at time zone 'Europe/Berlin')::date; a date := case when p_days > 0 then today - (p_days - 1) else date '2000-01-01' end;
begin
  perform market_need_admin();
  return jsonb_build_object(
    'funnels', coalesce((select jsonb_agg(to_jsonb(x) order by x.name) from (
      select f.id, f.name, c.branch, c.price_cents as price, c.min_price_cents as min,
        (select coalesce(round(sum(k.amount_cents::numeric * greatest(0, least(k.day_to, today) - greatest(k.day_from, a) + 1) / greatest(1, least(k.day_to, today) - k.day_from + 1))), 0)::bigint from market_costs k where k.funnel_id = f.id and k.day_from <= today) as cost,
        q.leads, q.held, q.sales, q.revenue, q.refunded, q.open_value
      from market_funnels c join funnels f on f.id = c.funnel_id cross join lateral (
        select count(l.id) as leads, count(*) filter (where o.status = 'held') as held, coalesce(sum(s.n), 0) as sales, coalesce(sum(s.sum), 0) as revenue, coalesce(sum(s.refund), 0) as refunded,
          coalesce(sum(o.price_cents * (o.max_buyers - o.sold)) filter (where o.status = 'open' and o.expires_at > now()), 0) as open_value
        from leads l left join market_offers o on o.lead_id = l.id
          left join lateral (select count(*) filter (where m.claim is distinct from 'accepted') as n, sum(m.price_cents) filter (where m.claim is distinct from 'accepted') as sum, sum(m.price_cents) filter (where m.claim = 'accepted') as refund from market_sales m where m.offer_id = o.id) s on true
        where l.funnel_id = f.id and (l.created_at at time zone 'Europe/Berlin')::date >= a) q
      where f.id <> 'taptell-manuell') x), '[]'::jsonb),
    'costs', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'funnel', f.name, 'from', k.day_from, 'to', k.day_to, 'amount', k.amount_cents, 'note', k.note) order by k.day_from desc, k.id desc)
      from (select * from market_costs order by day_from desc, id desc limit 100) k join funnels f on f.id = k.funnel_id), '[]'::jsonb));
end $$;
create or replace function public.market_cost_save(p_funnel text, p_from date, p_to date, p_amount int, p_note text default '') returns void
language plpgsql security definer set search_path = public as $$
begin
  perform market_need_admin();
  if p_from is null or p_to is null or p_to < p_from then raise exception 'Bitte einen gültigen Zeitraum wählen'; end if;
  if coalesce(p_amount, 0) < 1 then raise exception 'Bitte einen Betrag eingeben'; end if;
  insert into market_costs (funnel_id, day_from, day_to, amount_cents, note) values (p_funnel, p_from, p_to, p_amount, left(coalesce(p_note, ''), 200));
end $$;
create or replace function public.market_cost_delete(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin perform market_need_admin(); delete from market_costs where id = p_id; end $$;

-- ---------- Regeln (nur Admin) ----------
create or replace function public.market_settings_save(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform market_need_admin();
  update market_settings set guarantee = coalesce((p->>'guarantee')::boolean, guarantee), g_tries = coalesce((p->>'g_tries')::int, g_tries), g_days = least(coalesce((p->>'g_days')::int, g_days), coalesce((p->>'g_tries')::int, g_tries)),
    g_window = coalesce((p->>'g_window')::int, g_window), g_auto = coalesce((p->>'g_auto')::boolean, g_auto), g_mail = coalesce((p->>'g_mail')::boolean, g_mail), push = coalesce((p->>'push')::boolean, push), sms = coalesce((p->>'sms')::boolean, sms), pay = coalesce((p->>'pay')::boolean, pay), sms_day = coalesce((p->>'sms_day')::int, sms_day) where id;
end $$;

-- ---------- Mitteilungen an passende Käufer ----------
create or replace function public.market_push_save(p_endpoint text, p_p256dh text, p_auth text, p_ua text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet'; end if;
  -- gleiches Gerät, andere Person: der alte Dashboard-Empfang endet
  insert into push_subscriptions as s (user_id, endpoint, p256dh, auth, ua, dash, markt) values (auth.uid(), p_endpoint, p_p256dh, p_auth, left(p_ua, 200), false, true)
  on conflict (endpoint) do update set dash = s.dash and s.user_id = auth.uid(), markt = true, user_id = auth.uid(), p256dh = excluded.p256dh, auth = excluded.auth, ua = excluded.ua;
end $$;
create or replace function public.market_push_off(p_endpoint text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update push_subscriptions set markt = false where endpoint = p_endpoint and user_id = auth.uid();
  delete from push_subscriptions where endpoint = p_endpoint and user_id = auth.uid() and not dash;
  return exists (select 1 from push_subscriptions where endpoint = p_endpoint and user_id = auth.uid()); -- true: das Dashboard nutzt das Gerät noch
end $$;
create or replace function public.market_push_min(p_min int) returns void
language sql security definer set search_path = public as $$
  update profiles set push_prefs = coalesce(push_prefs, '{}'::jsonb) || jsonb_build_object('marktMin', least(100, greatest(0, coalesce(p_min, 0)))) where id = auth.uid();
$$;
-- Wer wird benachrichtigt, und zu welchem Preis? Nur für die Edge Function.
create or replace function public.market_push_targets(p_offer text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('user', p.id, 'price', market_offer_price(c, o, b.client_id), 'branch', o.branch, 'zip', left(o.zip, 2), 'score', o.score, 'max', o.max_buyers, 'callback', o.callback, 'event', o.event_day)), '[]'::jsonb)
  from market_offers o join market_funnels c on c.funnel_id = o.funnel_id and c.enabled join market_buyers b on b.enabled and market_matches(b, o) join profiles p on p.client_id = b.client_id
  where o.id = p_offer and o.status = 'open' and o.expires_at > now() and (select push from market_settings)
    and o.score >= coalesce(case when p.push_prefs->>'marktMin' ~ '^\d{1,3}$' then (p.push_prefs->>'marktMin')::int end, 0);
$$;
create or replace function public.market_push_offer() returns trigger
language plpgsql security definer set search_path = public as $$
declare secret text;
begin
  begin
    if not (select push from market_settings) then return new; end if;
    select decrypted_secret into secret from vault.decrypted_secrets where name = 'lead_notify_secret' limit 1;
    if secret is null then return new; end if;
    perform net.http_post(url := 'https://ounjoeqznxlnnvcvyaoj.supabase.co/functions/v1/lead-notify', headers := jsonb_build_object('Content-Type', 'application/json', 'x-taptell-secret', secret), body := jsonb_build_object('action', 'market', 'offer_id', new.id));
  exception when others then raise warning 'TapTell Leads: keine Mitteilung zu %: %', new.id, sqlerrm; -- das Angebot bleibt immer bestehen
  end;
  return new;
end $$;
drop trigger if exists market_offers_push on public.market_offers;
create trigger market_offers_push after insert on public.market_offers for each row when (new.status = 'open') execute function public.market_push_offer();

-- ---------- Rufnummer per SMS-Code bestätigen ----------
-- Aufruf nur aus der Edge Function „phone-check“. Grenzen gegen Missbrauch: nur deutsche Handynummern, frische Anfragen, 2 SMS je Anfrage, 3 je Nummer und Tag, Tagesgrenze insgesamt.
create or replace function public.market_sms_begin(p_lead text, p_hash text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g market_settings; l leads; tel text; h text; n int; last timestamptz;
begin
  select * into g from market_settings;
  select * into l from leads where id = p_lead and created_at > now() - interval '15 minutes';
  if not g.sms or not found then return jsonb_build_object('off', true); end if;
  if not exists (select 1 from market_funnels c join market_offers o on o.lead_id = l.id where c.funnel_id = l.funnel_id and c.enabled and c.sms and o.status <> 'held' and o.phone_ok_at is null) then return jsonb_build_object('off', true); end if;
  tel := market_phone(l.phone); if tel !~ '^01[5-7]\d{8,9}$' then return jsonb_build_object('off', true); end if;
  perform pg_advisory_xact_lock(hashtext('market_sms')); -- Grenzen gelten auch bei gleichzeitigen Aufrufen
  h := encode(sha256(convert_to(tel, 'UTF8')), 'hex');
  select count(*), max(created_at) into n, last from market_sms where lead_id = l.id;
  if n >= 2 then return jsonb_build_object('off', true); end if;
  if last > now() - interval '30 seconds' then return jsonb_build_object('wait', true); end if;
  if (select count(*) from market_sms where phone_hash = h and created_at > now() - interval '24 hours') >= 3 or (select count(*) from market_sms where created_at > now() - interval '24 hours') >= g.sms_day then return jsonb_build_object('off', true); end if;
  insert into market_sms (lead_id, phone_hash, code_hash) values (l.id, h, p_hash);
  return jsonb_build_object('to', '+49' || substr(tel, 2), 'last', right(tel, 3), 'again', n = 0);
end $$;
create or replace function public.market_sms_check(p_lead text, p_hash text) returns text
language plpgsql security definer set search_path = public as $$
declare m market_sms;
begin
  select * into m from market_sms where lead_id = p_lead and created_at > now() - interval '15 minutes' order by id desc limit 1 for update;
  if not found then return 'expired'; end if;
  if m.ok_at is not null then return 'ok'; end if;
  if m.tries >= 5 then return 'locked'; end if;
  update market_sms set tries = tries + 1, ok_at = case when code_hash = p_hash then now() end where id = m.id;
  if m.code_hash is distinct from p_hash then return case when m.tries >= 4 then 'locked' else 'wrong' end; end if;
  update market_offers set phone_ok_at = now(), score_parts = (select jsonb_agg(case when x.v->>'label' = 'Telefon' then x.v || '{"note":"Per SMS bestätigt"}'::jsonb else x.v end order by x.n) from jsonb_array_elements(score_parts) with ordinality x(v, n)) where lead_id = p_lead;
  return 'ok';
end $$;

-- ---------- Belegte Tage: pflegt der Käufer selbst. Anfragen für diese Tage sieht er nicht und bekommt keine Mitteilung ----------
create or replace function public.market_busy_save(p_days text[], p_client text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cid text := market_cid(p_client); d date[];
begin
  if cardinality(coalesce(p_days, '{}')) > 800 then raise exception 'Zu viele Tage'; end if;
  if exists (select 1 from unnest(p_days) x where x !~ '^\d{4}-\d\d-\d\d$') then raise exception 'Ungültiges Datum'; end if;
  select coalesce(array_agg(distinct x::date order by x::date), '{}') into d from unnest(p_days) x where x::date >= (now() at time zone 'Europe/Berlin')::date;
  update market_buyers set busy = d, updated_at = now() where client_id = cid;
  if not found then raise exception 'Kein Zugang'; end if;
  return to_jsonb(d);
end $$;
-- ---------- Online-Aufladung: ruft nur „market-pay“ nach bestätigter Zahlung auf. Dieselbe Zahlung zählt nie zweimal ----------
create or replace function public.market_pay_credit(p_payment text, p_client text, p_amount int) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_amount is null or p_amount not between 100 and 1000000 then raise exception 'Ungültiger Betrag'; end if;
  insert into market_payments (id, client_id, amount_cents) values (p_payment, p_client, p_amount) on conflict (id) do nothing;
  if not found then return false; end if;
  update market_buyers set balance_cents = balance_cents + p_amount, updated_at = now() where client_id = p_client;
  if not found then raise exception 'Käufer nicht gefunden'; end if;
  insert into market_ledger (client_id, amount_cents, kind, note) values (p_client, p_amount, 'topup', 'Online aufgeladen');
  return true;
end $$;

-- ---------- Rechte: nur Angemeldete (Ausnahme: die Vorschau), interne Funktionen gar nicht von außen ----------
do $$ declare r record; begin
  for r in select p.oid::regprocedure as sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'market\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', r.sig);
    if r.proname in ('market_me','market_feed','market_buy','market_mine','market_sale_update','market_claim','market_admin','market_withdraw','market_claim_decide','market_topup','market_buyer_save','market_funnel_get','market_funnel_save','market_link_save','market_link_set','market_link_delete','market_funnel_public','market_manual_form','market_manual_save','market_margin','market_cost_save','market_cost_delete','market_preview','market_sale_value','market_attempt','market_attempt_undo','market_guarantee','market_ticket','market_ticket_check','market_settings_save','market_push_save','market_push_off','market_push_min','market_busy_save') then
      execute format('grant execute on function %s to authenticated', r.sig);
    end if;
    -- einzige Funktion ohne Anmeldung
    if r.proname = 'market_preview' then execute format('grant execute on function %s to anon', r.sig); end if;
  end loop;
end $$;
