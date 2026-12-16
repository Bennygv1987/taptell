-- Chat-Funnels: Grenzen für die KI-Assistenz (Edge Function chat-reply). Mehrfach ausführbar.
-- Gespeichert wird nur, wann für welchen Funnel gefragt wurde, dazu eine Prüfsumme der Adresse. Keine Texte.
create table if not exists public.chat_usage (
  id bigint generated always as identity primary key,
  funnel_id text not null,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists chat_usage_time on public.chat_usage (created_at);
create index if not exists chat_usage_ip on public.chat_usage (ip_hash, created_at);
alter table public.chat_usage enable row level security; -- keine Regeln: von außen nicht lesbar
revoke all on public.chat_usage from anon, authenticated;

-- Prüft die Grenzen, zählt die Frage und liefert den veröffentlichten Funnel samt Wissen. Nur für den Server.
create or replace function public.chat_begin(p_slug text, p_ip text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare f funnels; s jsonb;
begin
  select * into f from funnels where slug = p_slug and status = 'live';
  if not found then return jsonb_build_object('off', true); end if;
  s := coalesce(f.published->'settings', f.settings);
  if coalesce(s->>'dialog', '') <> 'true' or coalesce(s->>'dlgAi', '') <> 'true' then return jsonb_build_object('off', true); end if;
  perform pg_advisory_xact_lock(hashtext('chat_usage')); -- Grenzen gelten auch bei gleichzeitigen Aufrufen
  delete from chat_usage where created_at < now() - interval '2 days';
  if (select count(*) from chat_usage where ip_hash = p_ip and created_at > now() - interval '10 minutes') >= 15
     or (select count(*) from chat_usage where ip_hash = p_ip and created_at > now() - interval '24 hours') >= 40
     or (select count(*) from chat_usage where funnel_id = f.id::text and created_at > now() - interval '24 hours') >= 300
     or (select count(*) from chat_usage where created_at > now() - interval '24 hours') >= 1000
  then return jsonb_build_object('off', true, 'limit', true); end if;
  insert into chat_usage (funnel_id, ip_hash) values (f.id::text, p_ip);
  return jsonb_build_object('name', coalesce(f.published->>'name', f.name), 'theme', coalesce(f.published->'theme', f.theme) - 'customCss', 'settings', s, 'pages', coalesce(f.published->'pages', f.pages));
end $$;
revoke all on function public.chat_begin(text, text) from public, anon, authenticated;
grant execute on function public.chat_begin(text, text) to service_role;
