-- Anfragen gehen nicht verloren: Der Funnel legt jede Anfrage erst auf dem Gerät ab und sendet sie
-- bei Netzfehlern erneut (auch beim nächsten Aufruf). Damit dabei nichts doppelt ankommt, schickt er
-- eine eigene Kennung mit (p_lead.cid, 32 Hex-Zeichen). Gleiche Kennung = dieselbe Anfrage, nur einmal speichern.
-- Einmal im Supabase SQL-Editor ausführen (oder per CLI). Alte Funnel-Seiten ohne cid laufen unverändert weiter.

create or replace function public.submit_lead(p_slug text, p_lead jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare
  f   funnels;
  cid text := p_lead->>'cid';
  lid text;
  tot text := p_lead->>'total';
begin
  select * into f from funnels where slug = p_slug and status = 'live';
  if not found then raise exception 'Funnel nicht gefunden'; end if;
  if octet_length(p_lead::text) > 3000000 then raise exception 'Daten zu groß'; end if;
  lid := case when cid ~ '^[0-9a-f]{32}$' then cid else replace(gen_random_uuid()::text, '-', '') end;
  insert into leads(id, funnel_id, funnel_name, name, email, phone, total, status, data)
  values (lid, f.id, f.name,
          left(p_lead->>'name', 200), left(p_lead->>'email', 200), left(p_lead->>'phone', 60),
          -- ein kaputter Gesamtpreis darf nie die ganze Anfrage verwerfen
          case when tot ~ '^-?[0-9]+(\.[0-9]+)?$' then tot::numeric else 0 end, 'neu',
          p_lead - 'name' - 'email' - 'phone' - 'total' - 'cid')
  on conflict (id) do nothing;
  -- schon gespeichert (erneuter Versand): keine zweite Zählung, keine zweite Benachrichtigung
  if found then insert into events(funnel_id, type) values (f.id, 'complete'); end if;
  return lid;
end $$;

revoke all on function public.submit_lead(text, jsonb) from public;
grant execute on function public.submit_lead(text, jsonb) to anon, authenticated;
