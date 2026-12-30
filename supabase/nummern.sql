-- Kurze Nummer je Eingang, z. B. G1538A: Kürzel des Kunden, vier Ziffern, A = Anfrage, B = Bewerbung, F = Feedback.
-- Mehrfach ausführbar, nach schema.sql, sicherheit.sql und lead-link.sql ausführen (lead_link_kind).
-- Einmal vergeben bleibt sie, auch wenn sich Kunde, Kürzel oder Funnel ändern. Wird es eng, kommen von selbst fünf Ziffern.
alter table public.leads add column if not exists nr text;
create unique index if not exists leads_nr_key on public.leads (nr);

-- Kürzel: im Kundenfenster eingetragen (clients.data.code, 1 bis 2 Buchstaben), sonst der erste Buchstabe des Namens.
-- Allgemeine Wörter vorne zählen nicht („Holz Gehlen“ = G). Ohne Kunde: T. Gleich wie nrCode in src/app/48-meldung.js.
create or replace function public.nr_code(p_name text, p_code text) returns text language sql immutable set search_path = public as $$
  select case when coalesce(p_code, '') ~ '^[A-Za-z]{1,2}$' then upper(p_code) else coalesce(nullif(left(regexp_replace(
    translate(upper(regexp_replace(coalesce(p_name, ''), '^\s*(holz|elektro|solar|tischlerei|schreinerei|restaurant|hotel|autohaus|praxis|firma|die|der|das)\s+(?=[[:alpha:]])', '', 'i')), 'ÄÖÜäöü', 'AOUAOU'), '[^A-Z]', '', 'g'), 1), ''), 'T') end;
$$;

create or replace function public.lead_nr_new(p_funnel text, p_name text) returns text
language plpgsql security definer set search_path = public as $$
declare f funnels; c clients; pre text; suf text; n text; d int := 4;
begin
  select * into f from funnels where id = p_funnel;
  if f.id is null then f.name := p_name; end if;
  select * into c from clients where id = f.client_id;
  pre := nr_code(c.name, c.data->>'code');
  suf := case lead_link_kind(f) when 'feedback' then 'F' when 'bewerbung' then 'B' else 'A' end;
  perform pg_advisory_xact_lock(hashtext('lead_nr')); -- zwei Eingänge im selben Moment bekommen nie dieselbe Nummer
  for i in 1..60 loop
    if i in (21, 41) then d := d + 1; end if;
    n := pre || (10 ^ (d - 1) + floor(random() * 9 * 10 ^ (d - 1)))::bigint || suf;
    if not exists (select 1 from leads where nr = n) and not exists (select 1 from lead_trash where lead->>'nr' = n) then return n; end if;
  end loop;
  return null;
end $$;
revoke all on function public.lead_nr_new(text, text) from public, anon, authenticated;

create or replace function public.lead_nr_set() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then new.nr := old.nr; return new; end if;
  new.nr := null;
  begin
    if not exists (select 1 from leads where id = new.id) then new.nr := lead_nr_new(new.funnel_id, new.funnel_name); end if;
  exception when others then new.nr := null; raise warning 'Keine Nummer vergeben: %', sqlerrm; -- ein Eingang geht nie an der Nummer verloren
  end;
  return new;
end $$;
drop trigger if exists leads_nr on public.leads;
create trigger leads_nr before insert or update on public.leads for each row execute function public.lead_nr_set();

-- Bestehende Eingänge nachtragen, ohne Verlauf, Mitteilungen oder Mails auszulösen
do $$
declare r record;
begin
  if not exists (select 1 from leads where nr is null) and not exists (select 1 from lead_trash where lead->>'nr' is null) then return; end if;
  alter table leads disable trigger user;
  for r in select id, funnel_id, funnel_name from leads where nr is null order by created_at loop
    update leads set nr = lead_nr_new(r.funnel_id, r.funnel_name) where id = r.id;
  end loop;
  alter table leads enable trigger user;
  for r in select id, lead from lead_trash where lead->>'nr' is null loop
    update lead_trash set lead = lead || jsonb_build_object('nr', lead_nr_new(r.lead->>'funnel_id', r.lead->>'funnel_name')) where id = r.id;
  end loop;
end $$;
