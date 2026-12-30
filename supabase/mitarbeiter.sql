-- Mitarbeiter je Kunde (clients.data.team = [{id, n, pic, k}], k: a = nur Anfragen, b = nur Bewerbungen, fehlt = beides) zum Zuweisen von Anfragen, keine Logins. Mehrfach ausführbar.
-- Der Admin pflegt sie im Kundenfenster, ein Kunden-Login über diese Funktion für den eigenen Betrieb.
-- Die Spalte leads.assignee und der Verlauf stehen in nachfassen.sql.
create or replace function public.set_client_team(p_team jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare cid text := public.my_client(); x jsonb; t jsonb := '[]'::jsonb;
begin
  if cid is null then raise exception 'Kein Kunde'; end if;
  if jsonb_typeof(p_team) is distinct from 'array' then raise exception 'Ungültig'; end if;
  if jsonb_array_length(p_team) > 50 then raise exception 'Zu viele Mitarbeiter'; end if;
  for x in select * from jsonb_array_elements(p_team) loop
    if coalesce(x->>'id', '') !~ '^[A-Za-z0-9_-]{1,40}$' or length(btrim(coalesce(x->>'n', ''))) not between 1 and 60 then raise exception 'Ungültiger Mitarbeiter'; end if;
    if x->>'pic' is not null and (length(x->>'pic') > 40000 or x->>'pic' !~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$') then raise exception 'Ungültiges Bild'; end if;
    if coalesce(x->>'k', '') not in ('', 'a', 'b') then raise exception 'Ungültige Zuständigkeit'; end if;
    t := t || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('id', x->>'id', 'n', btrim(x->>'n'), 'pic', x->>'pic', 'k', nullif(x->>'k', ''))));
  end loop;
  update clients set data = jsonb_set(coalesce(data, '{}'::jsonb), '{team}', t) where id = cid;
end $$;
revoke all on function public.set_client_team(jsonb) from public, anon;
grant execute on function public.set_client_team(jsonb) to authenticated;
