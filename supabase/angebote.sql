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
