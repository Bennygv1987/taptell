-- TapTell – Startseiten-Variante öffentlich lesbar machen
-- Der Admin wählt im Dashboard (Einstellungen → Startseite taptell.de) Variante Neu, A oder B.
-- Gespeichert wird in app_settings.data->landing; app_settings selbst bleibt nur für angemeldete Nutzer lesbar.
-- Diese Funktion gibt nach außen nur die Startseiten-Variante (für api/home.js) und die Ansicht des Logins heraus.
create or replace function public.site_settings()
returns jsonb language sql stable security definer set search_path = public as $$
  -- login = Ansicht des Login-Bildschirms (Einstellungen → Login-Bildschirm), vor dem Anmelden gebraucht
  -- dazu die eigene Headline/Subheadline (app_settings.data->landingHero), gekürzt; leer = Text der Seite
  -- Variante Neu hat eigene Texte (h1n/leadn), damit die von A und B beim Zurückwechseln erhalten bleiben
  select jsonb_build_object('landing', case when data->>'landing' in ('neu', 'b') then data->>'landing' else 'a' end,
    'login', case when data->'design'->>'login' in ('meldungen', 'karte') then data->'design'->>'login' else 'seide' end,
    'hero', jsonb_strip_nulls(jsonb_build_object(
      'h1', nullif(left(btrim(data->'landingHero'->>(case when data->>'landing' = 'neu' then 'h1n' else 'h1' end)), 90), ''),
      'lead', nullif(left(btrim(data->'landingHero'->>(case when data->>'landing' = 'neu' then 'leadn' else 'lead' end)), 320), ''))))
  from app_settings where id = 1;
$$;
revoke all on function public.site_settings() from public;
grant execute on function public.site_settings() to anon, authenticated;
