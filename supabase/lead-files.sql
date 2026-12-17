-- Dateien aus Funnels (z. B. Lebensläufe): privater Speicher „lead-files“.
-- Hochladen nur über die Edge Function lead-file (prüft Funnel, Größe, Art und Tagesgrenze).
-- Lesen nur angemeldet: Admins und Kunden, die den Funnel sehen dürfen (erster Ordner = Funnel-ID).
-- Öffnen im Dashboard über kurzlebige signierte Links.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lead-files', 'lead-files', false, 10485760, array[
  'application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "lead files read" on storage.objects;
create policy "lead files read" on storage.objects for select to authenticated
  using (bucket_id = 'lead-files' and (public.is_admin() or public.can_see_funnel((storage.foldername(name))[1])));

drop policy if exists "lead files admin delete" on storage.objects;
create policy "lead files admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'lead-files' and public.is_admin());

-- Tagesgrenze je Funnel (gegen Missbrauch), nur für die Edge Function
create or replace function public.lead_file_count(p_fid text) returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from storage.objects
  where bucket_id = 'lead-files' and name like p_fid || '/%' and created_at > now() - interval '1 day';
$$;
revoke all on function public.lead_file_count(text) from public, anon, authenticated;
grant execute on function public.lead_file_count(text) to service_role;
