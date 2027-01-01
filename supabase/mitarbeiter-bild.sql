-- Foto eines Mitarbeiters in der Mail an den Betrieb („Wer kümmert sich?“), ausgeliefert von api/team.js unter /mb/<prüfsumme>.jpg.
-- Der Schlüssel ist die Prüfsumme des Bildes selbst (SHA-256 über clients.data.team[].pic), lead-notify rechnet sie genauso. Kein Name, kein Kunde in der Adresse.
-- Wird das Bild gelöscht oder getauscht, gibt es unter der alten Adresse nichts mehr. Heraus kommt nur das Bild. Mehrfach ausführbar.
create or replace function public.member_pic(p_key text) returns text
language sql stable security definer set search_path = '' as $$
  select t->>'pic' from public.clients c, jsonb_array_elements(case when jsonb_typeof(c.data->'team') = 'array' then c.data->'team' else '[]'::jsonb end) t
  where p_key ~ '^[0-9a-f]{64}$' and t->>'pic' is not null and encode(sha256(convert_to(t->>'pic', 'UTF8')), 'hex') = p_key
  limit 1;
$$;
revoke all on function public.member_pic(text) from public;
grant execute on function public.member_pic(text) to anon, authenticated, service_role;
