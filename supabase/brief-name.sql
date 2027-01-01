-- Name im Brief (Mail an den Betrieb, Format „Karte mit Animation“, Schalter „Name im Brief zeigen“).
-- lead-notify legt je Mail einen Eintrag an, api/brief.js holt ihn beim Abruf des Bildes. Gespeichert ist nur die Prüfsumme des Schlüssels.
-- card = {n: Name, l: Zeile darunter, a: Nummer des Avatars, st: Stil, i: Initialen}. Nach 30 Tagen weg, mit dem Eingang sofort.
create table if not exists public.brief_cards (
  token_hash text primary key,
  lead_id    text references public.leads(id) on delete cascade, -- leer = Testmail mit Beispieldaten
  card       jsonb not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days'
);
create index if not exists brief_cards_lead on public.brief_cards (lead_id);
create index if not exists brief_cards_end on public.brief_cards (expires_at);
alter table public.brief_cards enable row level security; -- keine Regeln: nur der Server
revoke all on public.brief_cards from anon, authenticated;

create or replace function public.brief_card(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select b.card from public.brief_cards b
  where p_token ~ '^[0-9a-f]{64}$' and b.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex') and b.expires_at > now();
$$;
revoke all on function public.brief_card(text) from public;
grant execute on function public.brief_card(text) to anon, authenticated, service_role;

select cron.schedule('taptell-brief', '50 3 * * *', $$ delete from public.brief_cards where expires_at < now() $$);
