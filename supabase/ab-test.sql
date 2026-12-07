-- A/B-Test einer Seite: Auswertung pro Version (nur lesend, respektiert RLS: Kunden sehen nur ihre eigenen Funnels).
-- Der Funnel hängt ab dem Erreichen der getesteten Seite an jedes Ereignis die Version: meta = {"ab":{"<Test-ID>":"a|b"}, …}.
-- Einmal im Supabase SQL-Editor ausführen (oder per CLI). Ändert keine Tabelle und keine bestehende Funktion.
--
-- Ergebnis pro Version: n = Besucher, die die Seite gesehen haben; lead = davon mit Anfrage;
-- next = davon auf einer anderen Seite weiter; click = davon mit Klick auf der getesteten Seite.

create or replace function public.funnel_ab(p_funnel text, p_test text, p_page text, p_days int default 365)
returns jsonb language sql stable security invoker set search_path = public as $$
with ev as (
  select type, page_id, sid,
         -- Version per Muster lesen statt per JSON-Cast: eine gekürzte Zusatzangabe darf die Auswertung nie abbrechen
         substring(meta from '"ab":\{[^}]*"' || p_test || '":"([ab])"') as v
  from events
  where funnel_id = p_funnel and sid is not null and meta like '{"ab":%'
    and p_test ~ '^[a-z0-9]{4,16}$'
    and created_at > now() - make_interval(days => greatest(1, least(coalesce(p_days, 365), 730)))
), x as (select * from ev where v is not null)
select coalesce(jsonb_object_agg(t.v, t.o), '{}'::jsonb) from (
  select g.v, jsonb_build_object(
    'n',     (select count(distinct sid) from x where x.v = g.v and x.type = 'page' and x.page_id = p_page),
    'lead',  (select count(distinct sid) from x where x.v = g.v and x.type = 'lead'),
    'next',  (select count(distinct sid) from x where x.v = g.v and x.type = 'page' and x.page_id <> p_page),
    'click', (select count(distinct sid) from x where x.v = g.v and x.type = 'click' and x.page_id = p_page)
  ) as o
  from (select distinct v from x) g
) t;
$$;
revoke all on function public.funnel_ab(text, text, text, int) from public;
grant execute on function public.funnel_ab(text, text, text, int) to authenticated;
