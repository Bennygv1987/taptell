-- Angebote (Zusatz-Modul je Kunde, clients.data.offer.on). Mehrfach ausführbar.
-- Das Angebot liegt direkt an der Anfrage (leads.offer): gleiche Zugriffsrechte, Papierkorb, Backup und Löschung wie die Anfrage.
-- Gespeichert wird nur über offer_save: prüft Zugriff und Modul und vergibt fortlaufende Nummern je Kunde ohne Doppelte.
alter table public.leads add column if not exists offer jsonb;
create table if not exists public.offer_numbers (client_id text primary key references public.clients(id) on delete cascade, last int not null default 0);
alter table public.offer_numbers enable row level security;
revoke all on public.offer_numbers from public, anon, authenticated;

create or replace function public.offer_save(p_lead text, p_offer jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_client text; v_conf jsonb; v_old jsonb; v_no int; o jsonb;
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet'; end if;
  select f.client_id, c.data->'offer', l.offer into v_client, v_conf, v_old
    from leads l join funnels f on f.id = l.funnel_id join clients c on c.id = f.client_id
    where l.id = p_lead and (is_admin() or (f.shared and f.client_id = my_client())) for update of l;
  if v_client is null then raise exception 'Anfrage nicht gefunden'; end if;
  if not coalesce((v_conf->>'on')::boolean, false) then raise exception 'Angebote sind für diesen Kunden nicht aktiv'; end if;
  if jsonb_typeof(p_offer) is distinct from 'object' or length(p_offer::text) > 60000 then raise exception 'Ungültiges Angebot'; end if;
  o := p_offer - 'no' - 'at';
  if v_old->>'no' is not null then o := o || jsonb_build_object('no', v_old->>'no');
  else
    insert into offer_numbers as n (client_id, last) values (v_client, greatest(1, case when v_conf->>'start' ~ '^\d{1,7}$' then (v_conf->>'start')::int else 1 end))
      on conflict (client_id) do update set last = greatest(n.last + 1, excluded.last) returning last into v_no;
    o := o || jsonb_build_object('no', coalesce(nullif(left(btrim(coalesce(v_conf->>'prefix', '')), 12), ''), 'AN') || '-' || to_char(now() at time zone 'Europe/Berlin', 'YYYY') || '-' || case when v_no < 10000 then lpad(v_no::text, 4, '0') else v_no::text end);
  end if;
  o := o || jsonb_build_object('at', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'));
  update leads set offer = o where id = p_lead;
  return o;
end $$;
revoke all on function public.offer_save(text, jsonb) from public, anon;
grant execute on function public.offer_save(text, jsonb) to authenticated;

-- Vorlagen für E-Mail und Angebot (clients.data.offer), eingerichtet vom Admin oder vom Kunden-Login für den eigenen Betrieb.
-- p = {set:{feld: wert oder null}, tpl:[{id, n, m, …} oder {id, del:true}]}: Es kommen nur geänderte Felder, damit sich zwei Mitarbeiter nicht überschreiben.
-- An- und ausschalten („on“) kann nur der Admin, das läuft nicht hierüber.
create or replace function public.set_client_offer(p_client text, p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cid text; cur jsonb; t jsonb; x jsonb; k text; v jsonb; i int; n jsonb; adm boolean := coalesce(is_admin(), false);
  c_set constant text[] := array['mode','style','color','title','days','disc','discT','vat','net','prefix','start','intro','cond','ctaT','ctaX','who','tel','mail','foot','mSub','mTxt','mSubP','mTxtP'];
  c_tpl constant text[] := array['id','n','m','who','tel','mail','mSub','mTxt','mSubP','mTxtP'];
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet'; end if;
  cid := case when adm then p_client else my_client() end;
  if cid is null or cid is distinct from p_client then raise exception 'Kein Zugriff'; end if;
  if jsonb_typeof(p) is distinct from 'object' or length(p::text) > 200000 then raise exception 'Ungültige Eingabe'; end if;
  select coalesce(data->'offer', '{}'::jsonb) into cur from clients where id = cid for update;
  if not found then raise exception 'Kunde nicht gefunden'; end if;
  if not adm and not coalesce((cur->>'on')::boolean, false) then raise exception 'Angebote sind nicht aktiv'; end if;
  for k, v in select * from jsonb_each(coalesce(p->'set', '{}'::jsonb)) loop
    if not k = any(c_set) then raise exception 'Unbekanntes Feld'; end if;
    if jsonb_typeof(v) = 'null' then cur := cur - k; continue; end if;
    if jsonb_typeof(v) <> (case when k = 'net' then 'boolean' else 'string' end) or length(v #>> '{}') > 6000
      or (k = 'color' and v #>> '{}' !~* '^#([0-9a-f]{3}|[0-9a-f]{6})$') or (k = 'style' and v #>> '{}' not in ('klar', 'buehne', 'karten')) or (k = 'mode' and v #>> '{}' not in ('pdf', 'mail'))
      or (k in ('days', 'start') and v #>> '{}' !~ '^\d{1,7}$') then raise exception 'Ungültiger Wert: %', k; end if;
    cur := cur || jsonb_build_object(k, v);
  end loop;
  t := case when jsonb_typeof(cur->'tpl') = 'array' then cur->'tpl' else '[]'::jsonb end;
  for x in select * from jsonb_array_elements(coalesce(p->'tpl', '[]'::jsonb)) loop
    if coalesce(x->>'id', '') !~ '^[A-Za-z0-9_-]{1,40}$' then raise exception 'Ungültige Vorlage'; end if;
    select (o - 1)::int into i from jsonb_array_elements(t) with ordinality e(y, o) where y->>'id' = x->>'id' limit 1;
    if coalesce((x->>'del')::boolean, false) then if i is not null then t := t - i; end if; continue; end if;
    if length(btrim(coalesce(x->>'n', ''))) not between 1 and 60 then raise exception 'Die Vorlage braucht einen Namen'; end if;
    n := '{}'::jsonb;
    for k, v in select * from jsonb_each(x) loop
      if not k = any(c_tpl) then raise exception 'Unbekanntes Feld'; end if;
      if jsonb_typeof(v) <> 'string' or length(v #>> '{}') > 6000 then raise exception 'Ungültiger Wert: %', k; end if;
      n := n || jsonb_build_object(k, v);
    end loop;
    if i is null then t := t || jsonb_build_array(n); else t := jsonb_set(t, array[i::text], n); end if;
  end loop;
  if jsonb_array_length(t) > 50 then raise exception 'Zu viele Vorlagen'; end if;
  cur := case when jsonb_array_length(t) = 0 then cur - 'tpl' else cur || jsonb_build_object('tpl', t) end;
  if length(cur::text) > 400000 then raise exception 'Zu viel Text'; end if;
  update clients set data = coalesce(data, '{}'::jsonb) || jsonb_build_object('offer', cur) where id = cid;
  return cur;
end $$;
revoke all on function public.set_client_offer(text, jsonb) from public, anon;
grant execute on function public.set_client_offer(text, jsonb) to authenticated;

-- Preis aus einem Angebot auch für neue Anfragen übernehmen: ändert den Preis an der Antwort im Funnel (Live-Stand und Entwurf).
-- Darf der Admin immer, der Kunde nur mit clients.data.offer.prices (stellt nur der Admin ein). Bestehende Anfragen und Angebote bleiben, wie sie sind.
-- Jede Änderung steht in price_log; damit gleicht ein offenes Admin-Dashboard seinen Stand ab, bevor es einen Funnel speichert (priceSync).
create table if not exists public.price_log (
  id bigint generated always as identity primary key,
  funnel_id text not null references public.funnels(id) on delete cascade,
  client_id text, kind text not null, key text not null default '', opt text not null default '', label text not null default '',
  p_from numeric not null, p_to numeric not null, by_id uuid, by_name text not null default '', at timestamptz not null default now()
);
create index if not exists price_log_client on public.price_log (client_id, id desc);
alter table public.price_log enable row level security;
revoke all on public.price_log from public, anon, authenticated;
grant select on public.price_log to authenticated;
drop policy if exists "admin liest" on public.price_log;
create policy "admin liest" on public.price_log for select using (public.is_admin());

create or replace function public.price_num(v jsonb) returns numeric language sql immutable set search_path = public as $$
  select case when v #>> '{}' ~ '^-?\d{1,9}(\.\d{1,12})?$' then (v #>> '{}')::numeric else 0 end;
$$;
-- Aktueller Preis in einem Stand {pages, settings}: null = Antwort gibt es nicht (mehr)
create or replace function public.price_get(st jsonb, p_kind text, p_key text, p_opt text) returns numeric language sql immutable set search_path = public as $$
  select case when p_kind = 'base' then price_num(st->'settings'->'basePrice') else (
    select price_num(o->p_kind) from jsonb_array_elements(st->'pages') p, jsonb_array_elements(case when jsonb_typeof(p->'blocks') = 'array' then p->'blocks' else '[]' end) b,
      jsonb_array_elements(case when jsonb_typeof(b->'props'->'options') = 'array' then b->'props'->'options' else '[]' end) o
    where b->>'type' = 'choice' and coalesce(nullif(b->'props'->>'key', ''), b->>'id') = p_key and o->>'id' = p_opt limit 1) end;
$$;
-- Setzt den Preis überall, wo noch der alte steht
create or replace function public.price_put(st jsonb, p_kind text, p_key text, p_opt text, p_from numeric, p_to numeric) returns jsonb
language plpgsql immutable set search_path = public as $$
declare x text[];
begin
  if p_kind = 'base' then return case when price_num(st->'settings'->'basePrice') = p_from then jsonb_set(st, '{settings,basePrice}', to_jsonb(p_to)) else st end; end if;
  for x in select array['pages', (pn - 1)::text, 'blocks', (bn - 1)::text, 'props', 'options', (n - 1)::text, p_kind]
    from jsonb_array_elements(st->'pages') with ordinality p(pv, pn), jsonb_array_elements(case when jsonb_typeof(pv->'blocks') = 'array' then pv->'blocks' else '[]' end) with ordinality b(bv, bn),
      jsonb_array_elements(case when jsonb_typeof(bv->'props'->'options') = 'array' then bv->'props'->'options' else '[]' end) with ordinality o(ov, n)
    where bv->>'type' = 'choice' and coalesce(nullif(bv->'props'->>'key', ''), bv->>'id') = p_key and ov->>'id' = p_opt and price_num(ov->p_kind) = p_from
  loop st := jsonb_set(st, x, to_jsonb(p_to)); end loop;
  return st;
end $$;

-- p = {kind: price | unitPrice | base, key, opt, from, to, label}. Antwort {ok:true} oder {now: Preis}, wenn im Funnel inzwischen etwas anderes steht.
create or replace function public.offer_price(p_lead text, p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare f funnels; v_conf jsonb; k text := p->>'kind'; q text := coalesce(p->>'key', ''); o text := coalesce(p->>'opt', ''); a numeric; b numeric; n numeric; st jsonb;
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet'; end if;
  select x.* into f from leads l join funnels x on x.id = l.funnel_id
    where l.id = p_lead and x.deleted_at is null and (is_admin() or (x.shared and x.client_id = my_client())) for update of x;
  if f.id is null then raise exception 'Anfrage nicht gefunden'; end if;
  select data->'offer' into v_conf from clients where id = f.client_id;
  if not coalesce((v_conf->>'on')::boolean, false) then raise exception 'Angebote sind für diesen Kunden nicht aktiv'; end if;
  if not coalesce(is_admin(), false) and not coalesce((v_conf->>'prices')::boolean, false) then raise exception 'Preise für neue Anfragen ändert hier nur TapTell'; end if;
  if coalesce(k, '') not in ('price', 'unitPrice', 'base') or length(q) > 200 or length(o) > 200
    or coalesce(p->>'from', '') !~ '^\d{1,7}(\.\d{1,12})?$' or coalesce(p->>'to', '') !~ '^\d{1,7}(\.\d{1,2})?$' then raise exception 'Ungültiger Preis'; end if;
  a := (p->>'from')::numeric; b := trim_scale((p->>'to')::numeric);
  -- Maßgeblich ist, was Besucher sehen: der Live-Stand, sonst der Entwurf
  n := price_get(coalesce(f.published, jsonb_build_object('pages', f.pages, 'settings', f.settings)), k, q, o);
  if n is null then raise exception 'Diese Antwort gibt es im Funnel nicht mehr'; end if;
  if n <> a then return jsonb_build_object('now', n); end if;
  st := price_put(jsonb_build_object('pages', f.pages, 'settings', f.settings), k, q, o, a, b);
  update funnels set pages = st->'pages', settings = st->'settings', published = case when published is null then null else price_put(published, k, q, o, a, b) end where id = f.id;
  insert into price_log (funnel_id, client_id, kind, key, opt, label, p_from, p_to, by_id, by_name)
    values (f.id, f.client_id, k, q, o, left(coalesce(p->>'label', ''), 200), a, b, auth.uid(), coalesce((select nullif(name, '') from profiles where id = auth.uid()), ''));
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.offer_price(text, jsonb), public.price_num(jsonb), public.price_get(jsonb, text, text, text), public.price_put(jsonb, text, text, text, numeric, numeric) from public, anon, authenticated;
grant execute on function public.offer_price(text, jsonb) to authenticated;
