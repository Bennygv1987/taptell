-- Ordner der Funnel-Übersicht, je Admin im eigenen Profil: [{id, n, f:[Funnel-IDs]}].
-- Nicht in app_settings, weil die auch Kunden lesen können.
alter table public.profiles add column if not exists funnel_folders jsonb;
