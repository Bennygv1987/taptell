-- „Problem melden“ an einer Anfrage, Bewerbung oder einem Feedback. Mehrfach ausführbar, nach sicherheit.sql, lead-link.sql und nummern.sql ausführen.
-- Eine Meldung ist ein Eintrag in admin_alerts (key „meldung:<Eingang>:<Zufall>“): Mail und Push über „waechter“, Karte auf der Startseite, „Erledigt“ wie bei Störungen.
-- reply_to = Adresse des Logins, damit der Admin einfach auf die Mail antworten kann.
alter table public.admin_alerts add column if not exists reply_to text;

create or replace function public.lead_report_add(p_lead text, p_reason text, p_note text, p_from text, p_reply text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare l leads; f funnels; c text; w text; k text;
  r text := left(btrim(regexp_replace(coalesce(p_reason, ''), '\s+', ' ', 'g')), 60);
  n text := btrim(regexp_replace(left(coalesce(p_note, ''), 600), '\s*[\r\n]+\s*', ' / ', 'g'));
begin
  if r = '' and n = '' then raise exception 'Bitte kurz beschreiben, was nicht stimmt'; end if;
  select * into l from leads where id = p_lead for update; -- nacheinander, damit die Grenzen auch bei gleichzeitigen Aufrufen gelten
  select * into f from funnels where id = l.funnel_id;
  if l.id is null or f.id is null then raise exception 'Eingang nicht gefunden'; end if;
  if (select count(*) from admin_alerts a where a.lead_id = l.id and a.key like 'meldung:%' and a.first_at > now() - interval '1 day') >= 5
    or (select count(*) from admin_alerts a join leads x on x.id = a.lead_id join funnels y on y.id = x.funnel_id where a.key like 'meldung:%' and a.first_at > now() - interval '1 day' and y.client_id is not distinct from f.client_id) >= 40
    then raise exception 'Heute sind schon viele Meldungen eingegangen. Wir melden uns.'; end if;
  select name into c from clients where id = f.client_id;
  w := case lead_link_kind(f) when 'feedback' then 'einem Feedback' when 'bewerbung' then 'einer Bewerbung' else 'einer Anfrage' end;
  k := 'meldung:' || l.id || ':' || replace(gen_random_uuid()::text, '-', '');
  perform raise_alert(k, 'Problem mit ' || w || ' gemeldet', concat_ws(E'\n', 'Kunde: ' || c, 'Eingang: ' || coalesce(nullif(l.name, ''), l.email, l.phone, 'Ohne Namen'),
    'Grund: ' || nullif(r, ''), 'Nachricht: ' || nullif(n, ''), 'Nummer: ' || l.nr, 'Funnel: ' || left(coalesce(l.funnel_name, f.name), 80), 'Von: ' || p_from), l.id);
  update admin_alerts set reply_to = p_reply where key = k;
  return jsonb_build_object('ok', true, 'no', l.nr);
end $$;

-- Aus dem Dashboard: Kunde für seine freigeschalteten Funnels, Admin für alle
create or replace function public.lead_report(p_lead text, p_reason text, p_note text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p profiles;
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet'; end if;
  if not exists (select 1 from leads l join funnels f on f.id = l.funnel_id where l.id = p_lead and (is_admin() or (f.shared and f.client_id = my_client()))) then raise exception 'Eingang nicht gefunden'; end if;
  select * into p from profiles where id = auth.uid();
  return lead_report_add(p_lead, p_reason, p_note, concat_ws(', ', nullif(p.name, ''), p.email), p.email);
end $$;

-- Von der Lead-Seite ohne Login: Es zählt nur der gültige Schlüssel
create or replace function public.lead_link_report(p_token text, p_reason text, p_note text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v text := lead_link_find(p_token);
begin
  if v is null then return jsonb_build_object('gone', true); end if;
  return lead_report_add(v, p_reason, p_note, 'Link ohne Login', null);
end $$;

revoke all on function public.lead_report_add(text, text, text, text, text), public.lead_report(text, text, text), public.lead_link_report(text, text, text) from public, anon, authenticated;
grant execute on function public.lead_report(text, text, text) to authenticated;
grant execute on function public.lead_link_report(text, text, text) to anon, authenticated;
