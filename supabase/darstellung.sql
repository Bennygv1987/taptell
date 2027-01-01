-- Darstellung je Kunde (clients.data.fx): zuschaltbare Effekte im Dashboard. Der Admin setzt sie im Kundenfenster,
-- ein Kunden-Login über diese Funktion für den eigenen Betrieb. Nur bekannte Schalter mit true/false. Mehrfach ausführbar.
create or replace function public.set_client_fx(p_fx jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare cid text := public.my_client(); k text; v jsonb;
begin
  if cid is null then raise exception 'Kein Kunde'; end if;
  if jsonb_typeof(p_fx) <> 'object' then raise exception 'Ungültig'; end if;
  for k, v in select * from jsonb_each(p_fx) loop
    if k not in ('kpi', 'live', 'ring', 'glass', 'accent', 'hover', 'done', 'day', 'pop') or jsonb_typeof(v) <> 'boolean' then raise exception 'Unbekannter Schalter'; end if;
  end loop;
  update clients set data = jsonb_set(coalesce(data, '{}'::jsonb), '{fx}', p_fx) where id = cid;
end $$;
revoke all on function public.set_client_fx(jsonb) from public, anon;
grant execute on function public.set_client_fx(jsonb) to authenticated;
