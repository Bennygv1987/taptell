-- Lead ohne Login: Link aus der Benachrichtigungs-Mail (taptell.de/lead#…). Mehrfach ausführbar.
-- Der Schlüssel steht nur in der Mail, hier liegt seine Prüfsumme. Er öffnet genau einen Eingang und gilt 90 Tage.
-- Schaltet man „Lead öffnen“, „Als gelesen markieren“ und die Status-Buttons im Funnel aus, sind alle seine Links sofort gesperrt.
alter table public.leads add column if not exists confirmed_at timestamptz;

create table if not exists public.lead_links (
  token_hash text primary key,
  lead_id    text not null references public.leads(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '90 days'
);
create index if not exists lead_links_lead on public.lead_links (lead_id);
alter table public.lead_links enable row level security; -- keine Regeln: nur der Server legt Links an
revoke all on public.lead_links from anon, authenticated;

-- Art des Funnels, gleiche Regeln wie funnelKind in functions/_shared/report.mjs
create or replace function public.lead_link_feedback(f public.funnels) returns boolean
language sql immutable set search_path = public as $$
  select case
    when f.settings->>'kind' in ('anfrage','feedback','bericht','bewerbung') then f.settings->>'kind' = 'feedback'
    when lower(coalesce(f.settings->>'template','') || ' ' || coalesce(f.name,'')) ~ 'feedback|restaurant|bewertung|zufrieden|wie war' then true
    when lower(coalesce(f.settings->>'template','') || ' ' || coalesce(f.name,'')) ~ 'recruit|azubi|pflege|bewerb|job|karriere|montage|abnahme|bericht|protokoll' then false
    else jsonb_path_exists(coalesce(f.pages, '[]'::jsonb), '$[*].blocks[*] ? (@.type == "rating")') end;
$$;

-- Gültiger Link → Eingang, sonst nichts
create or replace function public.lead_link_find(p_token text) returns text
language sql stable security definer set search_path = public as $$
  select l.id from lead_links k join leads l on l.id = k.lead_id join funnels f on f.id = l.funnel_id
  where p_token ~ '^[0-9a-f]{64}$' and k.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex') and k.expires_at > now()
    and ('true' in (f.settings#>>'{automation,notify,leadLink}', f.settings#>>'{automation,notify,confirmBtn}')
      or (f.settings#>>'{automation,notify,format}' = 'card' and coalesce(f.settings#>>'{automation,notify,statusBtns}', 'true') <> 'false')); -- Status-Buttons der Kartenansicht
$$;

-- Details wie im Dashboard („Details“, „Zeit pro Seite“), schon ausgewertet: keine Notizen, keine Werbe-Kennungen, keine Seitenadresse
create or replace function public.lead_link_details(l public.leads, f public.funnels) returns jsonb
language sql stable set search_path = public as $$
  with d as (select coalesce(l.data, '{}'::jsonb) d),
  pg as (select p, n from jsonb_array_elements(case when jsonb_typeof(f.pages) = 'array' then f.pages else '[]'::jsonb end) with ordinality t(p, n)),
  tm as (select case when jsonb_typeof(d.d->'times') = 'object' then d.d->'times' else '{}'::jsonb end t from d)
  select jsonb_strip_nulls(jsonb_build_object(
    'origin', (select case
        when jsonb_typeof(d->'utm'->'ref') = 'string' and d->'utm'->>'ref' <> '' then coalesce((select c->>'name' from jsonb_array_elements(case when jsonb_typeof(f.settings#>'{codes,items}') = 'array' then f.settings#>'{codes,items}' else '[]'::jsonb end) c where c->>'ref' = d->'utm'->>'ref' limit 1), d->'utm'->>'ref')
        when coalesce(d->'utm'->>'utm_source', '') = '' then 'Direkt'
        when d->'utm' ? 'fbclid' or lower(d->'utm'->>'utm_source') ~ 'insta|facebook|meta|fb' then 'Social Media'
        when d->'utm' ? 'gclid' or lower(d->'utm'->>'utm_source') ~ 'google' then 'Google'
        else initcap(left(d->'utm'->>'utm_source', 40)) end from d),
    'ua', (select left(nullif(d->>'userAgent', ''), 300) from d),
    'geo', (select case when jsonb_typeof(d->'geo') = 'object' then jsonb_build_object('city', left(d->'geo'->>'city', 60), 'region', left(d->'geo'->>'region', 60), 'country', left(d->'geo'->>'country', 4)) end from d),
    'duration', (select case when d->>'durationSec' ~ '^\d{1,7}(\.\d+)?$' then round((d->>'durationSec')::numeric) end from d),
    'ab', (select jsonb_agg(jsonb_build_object('v', upper(left(x.value #>> '{}', 3)), 'page', (select p->>'name' from pg where p#>>'{ab,id}' = x.key limit 1)))
      from d, jsonb_each(case when jsonb_typeof(d->'ab') = 'object' then d->'ab' else '{}'::jsonb end) x),
    'times', (select nullif(coalesce((select jsonb_agg(jsonb_build_object('n', p->>'name', 's', round((t->>(p->>'id'))::numeric)) order by n) from pg, tm
        where t->>(p->>'id') ~ '^\d{1,7}(\.\d+)?$' and (t->>(p->>'id'))::numeric > 0), '[]'::jsonb)
      || coalesce((select jsonb_build_array(jsonb_build_object('n', 'Gelöschte Seiten', 's', round(sum(v::numeric)))) from tm, jsonb_each_text(t) e(k, v)
        where v ~ '^\d{1,7}(\.\d+)?$' and not exists (select 1 from pg where p->>'id' = k) having sum(v::numeric) > 0), '[]'::jsonb), '[]'::jsonb))
  ));
$$;

-- Nur was ein Betrieb zum Bearbeiten braucht, dazu die ausgewerteten Details (lead_link_details)
create or replace function public.lead_link_get(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare l leads; f funnels;
begin
  select * into l from leads where id = lead_link_find(p_token);
  if not found then return jsonb_build_object('gone', true); end if;
  select * into f from funnels where id = l.funnel_id;
  return jsonb_build_object(
    'name', l.name, 'email', l.email, 'phone', l.phone, 'total', l.total, 'status', l.status, 'created_at', l.created_at, 'confirmed_at', l.confirmed_at, 'details', lead_link_details(l, f),
    'funnel', coalesce(l.funnel_name, f.name), 'feedback', lead_link_feedback(f),
    'avatar', coalesce((select c.data->>'avatar' from clients c where c.id = f.client_id), (select data->>'avatar' from app_settings where id = 1)), 'currency', coalesce(f.settings->>'currency', 'EUR'),
    'brand', jsonb_build_object('name', f.theme->>'logoText', 'logo', f.theme->>'logoImg', 'color', f.theme->>'primary'),
    'fields', coalesce((select jsonb_agg(jsonb_build_object('label', x->'label', 'value', x->'value', 'type', x->'type', 'inputType', x->'inputType', 'image', x->'image') order by n)
      from jsonb_array_elements(case when jsonb_typeof(l.data->'fields') = 'array' then l.data->'fields' else '[]'::jsonb end) with ordinality t(x, n)), '[]'::jsonb),
    'items', coalesce((select jsonb_agg(jsonb_build_object('label', x->'label', 'detail', x->'detail', 'amount', x->'amount') order by n)
      from jsonb_array_elements(case when jsonb_typeof(l.data->'items') = 'array' then l.data->'items' else '[]'::jsonb end) with ordinality t(x, n)), '[]'::jsonb));
end $$;

-- confirm: als gelesen markieren, „neu“ wird „kontaktiert“ · undo: zurücknehmen · status: Status setzen (zählt als gelesen)
create or replace function public.lead_link_set(p_token text, p_action text, p_status text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare l leads; f funnels; ok text[];
begin
  select * into l from leads where id = lead_link_find(p_token) for update;
  if not found then return jsonb_build_object('gone', true); end if;
  select * into f from funnels where id = l.funnel_id;
  ok := case when lead_link_feedback(f) then array['neu','kontaktiert','erledigt'] else array['neu','kontaktiert','angebot','gewonnen','verloren'] end;
  if p_status is not null and not (p_status = any(ok)) then raise exception 'Status unbekannt'; end if;
  if p_action = 'confirm' then
    update leads set confirmed_at = coalesce(confirmed_at, now()), status = case when coalesce(status, 'neu') = 'neu' then 'kontaktiert' else status end where id = l.id returning * into l;
  elsif p_action = 'undo' then
    update leads set confirmed_at = null, status = coalesce(p_status, status) where id = l.id returning * into l;
  elsif p_action = 'status' and p_status is not null then
    update leads set status = p_status, confirmed_at = case when p_status = 'neu' then confirmed_at else coalesce(confirmed_at, now()) end where id = l.id returning * into l;
  else raise exception 'Aktion unbekannt'; end if;
  return jsonb_build_object('status', l.status, 'confirmed_at', l.confirmed_at);
end $$;

revoke all on function public.lead_link_find(text), public.lead_link_feedback(public.funnels), public.lead_link_details(public.leads, public.funnels) from public, anon, authenticated;
revoke all on function public.lead_link_get(text), public.lead_link_set(text, text, text) from public;
grant execute on function public.lead_link_get(text), public.lead_link_set(text, text, text) to anon, authenticated;
