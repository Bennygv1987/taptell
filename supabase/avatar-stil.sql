-- Avatar-Stil je Kunde (clients.data.avatar). Der Admin setzt ihn im Kundenfenster, ein Kunden-Login über diese Funktion
-- für den eigenen Betrieb (Kunden dürfen ihre Zeile in „clients“ sonst nur lesen). Mehrfach ausführbar.
create or replace function public.set_client_avatar(p_style text) returns void
language plpgsql security definer set search_path = public as $$
declare cid text := public.my_client();
begin
  if cid is null then raise exception 'Kein Kunde'; end if;
  if p_style is not null and p_style not in ('comic', 'initials', 'nebel', 'nebelAnim', 'geo', 'silhouette', 'glass', 'glassColor', 'people', 'fotos') then raise exception 'Unbekannter Stil'; end if;
  update clients set data = case when p_style is null then coalesce(data, '{}'::jsonb) - 'avatar' else jsonb_set(coalesce(data, '{}'::jsonb), '{avatar}', to_jsonb(p_style)) end where id = cid;
end $$;
revoke all on function public.set_client_avatar(text) from public, anon;
grant execute on function public.set_client_avatar(text) to authenticated;
