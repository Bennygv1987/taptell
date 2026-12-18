-- TapTell – Startseiten-Variante öffentlich lesbar machen
-- Der Admin wählt im Dashboard (Einstellungen → Startseite taptell.de) Variante A oder B.
-- Gespeichert wird in app_settings.data->landing; app_settings selbst bleibt nur für angemeldete Nutzer lesbar.
-- Diese Funktion gibt nach außen ausschließlich die Startseiten-Variante heraus (für api/home.js).
create or replace function public.site_settings()
returns jsonb language sql stable security definer set search_path = public as $$
  -- dazu die eigene Headline/Subheadline (app_settings.data->landingHero), gekürzt; leer = Text der Seite
  select jsonb_build_object('landing', case when data->>'landing' = 'b' then 'b' else 'a' end,
    'hero', jsonb_strip_nulls(jsonb_build_object(
      'h1', nullif(left(btrim(data->'landingHero'->>'h1'), 90), ''),
      'lead', nullif(left(btrim(data->'landingHero'->>'lead'), 320), ''))))
  from app_settings where id = 1;
$$;
revoke all on function public.site_settings() from public;
grant execute on function public.site_settings() to anon, authenticated;
