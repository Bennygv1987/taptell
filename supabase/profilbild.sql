-- TapTell – Profilbild und eigene Daten
-- Einmal im SQL-Editor ausführen (mehrfach ausführbar).
-- 1. Spalte für das Profilbild (kleines JPEG als Data-URL, ca. 10–30 KB).
-- 2. Jeder Login darf Name und Profilbild seines EIGENEN Profils ändern – nicht Rolle oder Kundenzuordnung.
--    Admins ändern Kundenlogins weiter über die bestehende Policy "admin all".

alter table public.profiles add column if not exists avatar text;

create or replace function public.update_own_profile(p_name text, p_avatar text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if p_avatar is not null and (length(p_avatar) > 200000 or p_avatar not like 'data:image/%') then
    raise exception 'avatar invalid';
  end if;
  update profiles set name = nullif(trim(coalesce(p_name, '')), ''), avatar = p_avatar where id = auth.uid();
end $$;

revoke all on function public.update_own_profile(text, text) from public;
grant execute on function public.update_own_profile(text, text) to authenticated;
