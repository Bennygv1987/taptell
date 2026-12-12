-- Bilder als eigene Dateien statt eingebettet im Funnel (data:-URLs).
-- Öffentlich lesbar über taptell.de/m/<datei> (Vercel leitet auf diesen Speicher um),
-- hochladen dürfen nur Admins. Dateinamen = Prüfsumme des Bildes: gleiche Bilder liegen nur einmal da,
-- eine Datei ändert sich nie (darf darum ewig im Cache bleiben). SVG bleibt eingebettet (Skript-Risiko).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/png','image/jpeg','image/webp','image/gif','image/avif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media admin read" on storage.objects;
create policy "media admin read" on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());

-- Sicherung vor dem Umzug: kompletter Stand jedes geänderten Funnels (nur mit Service-Schlüssel lesbar)
create table if not exists public.funnel_backups (
  id bigserial primary key,
  funnel_id text not null,
  at timestamptz not null default now(),
  reason text,
  data jsonb not null
);
alter table public.funnel_backups enable row level security;
revoke all on public.funnel_backups from public, anon, authenticated;
