-- Social Media: geplante Beiträge für Instagram und Facebook von TapTell. Ausführen per CLI, danach social-post deployen.
-- Grundsatz: lieber ein Beitrag zu wenig als einer doppelt oder auf der falschen Seite.
--   * Hauptschalter social_settings.on steht auf „aus“. Die Seite und das Instagram-Konto müssen einmal bestätigt sein (page_id, ig_id).
--   * Jeder Beitrag wird vor dem Senden belegt (social_claim) und nie von selbst wiederholt.
--   * Älter als 6 Stunden: nicht nachholen (Status „verpasst“). Höchstens einer je Lauf.
--   * Ohne Freigabe (approved_at) geht nichts raus. Freigeben kann der Nutzer im Dashboard (social_approve); ändert sich danach Text oder Bild, ist sie weg.
create table if not exists public.social_posts (
  id         text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,80}$'),
  topic      text not null default '',
  caption    text not null check (char_length(caption) between 1 and 2200),
  images     jsonb not null check (jsonb_typeof(images) = 'array' and jsonb_array_length(images) between 1 and 10), -- [{path, alt}]
  channels   text[] not null default '{instagram,facebook}' check (channels <@ '{instagram,facebook}'::text[] and cardinality(channels) > 0),
  plan_at    timestamptz,
  -- entwurf → geplant → sendet → fertig | teilweise | fehler | unklar | verpasst
  status     text not null default 'entwurf' check (status in ('entwurf', 'geplant', 'sendet', 'fertig', 'teilweise', 'fehler', 'unklar', 'verpasst')),
  result     jsonb not null default '{}'::jsonb, -- je Kanal {state: sendet|fertig|fehler|unklar, id, error}
  claimed_at timestamptz,
  sent_at    timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'geplant' or plan_at is not null)
);
-- Reel: Pfad zum Video im Speicher „social“. images enthält dann genau ein Bild, das Titelbild.
alter table public.social_posts add column if not exists video text;
alter table public.social_posts drop constraint if exists social_posts_video;
alter table public.social_posts add constraint social_posts_video check (video is null or (video ~ '\.mp4$' and jsonb_array_length(images) = 1));
-- Anzeigen: nur zum Ansehen und Herunterladen im Dashboard, schaltet der Nutzer selbst bei Meta. Lassen sich nie einplanen.
-- images = [4:5, Story 9:16] oder Video mit Titelbild; ad = {titel, zeile, knopf, link, ziel}
alter table public.social_posts add column if not exists kind text not null default 'beitrag';
alter table public.social_posts add column if not exists ad jsonb;
alter table public.social_posts drop constraint if exists social_posts_kind;
alter table public.social_posts add constraint social_posts_kind check (kind = 'beitrag' or (kind = 'anzeige' and ad is not null and status = 'entwurf' and plan_at is null));
-- Freigabe zum Posten. asked_at: an diese Beiträge wurde schon einmal erinnert.
alter table public.social_posts add column if not exists approved_at timestamptz;
alter table public.social_posts add column if not exists asked_at timestamptz;
create index if not exists social_posts_due on public.social_posts (plan_at) where status = 'geplant';
create table if not exists public.social_settings (
  id        int primary key default 1 check (id = 1),
  "on"      boolean not null default false,
  page_id   text, page_name text, ig_id text, ig_name text, -- vom Nutzer bestätigte Konten
  updated_at timestamptz not null default now()
);
insert into public.social_settings (id) values (1) on conflict do nothing;

alter table public.social_posts enable row level security;
alter table public.social_settings enable row level security;
drop policy if exists "admin reads" on public.social_posts;
create policy "admin reads" on public.social_posts for select to authenticated using (public.is_admin());
drop policy if exists "admin reads" on public.social_settings;
create policy "admin reads" on public.social_settings for select to authenticated using (public.is_admin());
revoke all on public.social_posts, public.social_settings from anon, authenticated;
grant select on public.social_posts, public.social_settings to authenticated;
grant all on public.social_posts, public.social_settings to service_role;

-- Bilder: öffentlich abrufbar (Meta lädt sie selbst), Namen mit Prüfsumme, Hochladen nur über den Server
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('social', 'social', true, 52428800, array['image/jpeg', 'video/mp4'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Entwurf anlegen oder ändern. Was schon gesendet wird oder wurde, bleibt unberührt.
create or replace function public.social_save(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare s text;
begin
  insert into social_posts as x (id, topic, caption, images, channels, video, kind, ad)
  values (p->>'id', coalesce(p->>'topic', ''), p->>'caption', p->'images', coalesce((select array_agg(v) from jsonb_array_elements_text(p->'channels') v), '{instagram,facebook}'), p->>'video', coalesce(p->>'kind', 'beitrag'), p->'ad')
  on conflict (id) do update set topic = excluded.topic, caption = excluded.caption, images = excluded.images, channels = excluded.channels, video = excluded.video, kind = excluded.kind, ad = excluded.ad,
    approved_at = case when (x.caption, x.images, x.channels, coalesce(x.video, '')) = (excluded.caption, excluded.images, excluded.channels, coalesce(excluded.video, '')) then x.approved_at end, updated_at = now()
    where x.status in ('entwurf', 'geplant', 'verpasst')
  returning status into s;
  if s is null then raise exception 'Beitrag % ist schon gesendet oder in Arbeit und lässt sich nicht mehr ändern', p->>'id'; end if;
  return s;
end $$;

-- Einplanen. „unklar“ nur, wenn jemand auf dem Kanal nachgesehen hat, dass der Beitrag dort nicht steht (p_checked).
-- Kanäle, auf denen er schon steht, werden beim Senden immer übersprungen.
create or replace function public.social_plan(p_id text, p_at timestamptz, p_checked boolean default false) returns text
language plpgsql security definer set search_path = public as $$
declare x social_posts;
begin
  select * into x from social_posts where id = p_id for update;
  if not found then raise exception 'Beitrag % gibt es nicht', p_id; end if;
  if x.kind = 'anzeige' then raise exception '% ist eine Anzeige und wird nicht eingeplant', p_id; end if;
  if x.status in ('sendet', 'fertig') then raise exception 'Beitrag % hat den Stand „%“', p_id, x.status; end if;
  if x.status = 'unklar' and not p_checked then raise exception 'Beitrag % ist unklar: erst auf Instagram und Facebook nachsehen, ob er schon steht', p_id; end if;
  if p_at is null then
    update social_posts set status = case when exists (select 1 from jsonb_each(result) r where r.value->>'state' = 'fertig') then 'teilweise' else 'entwurf' end, plan_at = null, approved_at = null, asked_at = null, updated_at = now() where id = p_id;
    return 'Termin entfernt';
  end if;
  if p_at < now() - interval '5 minutes' then raise exception 'Der Termin liegt in der Vergangenheit'; end if;
  update social_posts set status = 'geplant', plan_at = p_at, claimed_at = null, updated_at = now(),
    result = coalesce((select jsonb_object_agg(r.key, r.value) from jsonb_each(result) r where r.value->>'state' = 'fertig'), '{}'::jsonb)
  where id = p_id;
  return 'geplant';
end $$;

-- Freigabe aus dem Dashboard, nur Admin. p = [{id, v}], v = updated_at aus der Ansicht: Freigegeben wird genau das, was zu sehen war.
-- p_do: ja = freigeben, nein = Freigabe zurücknehmen, weg = nicht posten (zurück zu den Entwürfen). Liefert die geänderten Kennungen.
create or replace function public.social_approve(p jsonb, p_do text) returns text[]
language plpgsql security definer set search_path = public as $$
declare ids text[];
begin
  if not public.is_admin() then raise exception 'Kein Zugriff'; end if;
  if p_do not in ('ja', 'nein', 'weg') then raise exception 'Unbekannt: %', p_do; end if;
  with u as (
    update social_posts x set approved_at = case when p_do = 'ja' then now() end, status = case when p_do = 'weg' then 'entwurf' else x.status end, plan_at = case when p_do = 'weg' then null else x.plan_at end,
      updated_at = case when p_do = 'weg' then now() else x.updated_at end
    from jsonb_to_recordset(p) as w(id text, v timestamptz)
    where x.id = w.id and x.updated_at = w.v and x.status = 'geplant' and x.kind = 'beitrag'
    returning x.id)
  select coalesce(array_agg(id), '{}') into ids from u;
  return ids;
end $$;

-- Belegt den nächsten fälligen Beitrag. Räumt vorher auf: Hängengebliebenes wird „unklar“, Überfälliges „verpasst“.
create or replace function public.social_claim() returns jsonb
language plpgsql security definer set search_path = public as $$
declare r social_posts;
begin
  perform pg_advisory_xact_lock(hashtext('social_claim'));
  if not coalesce((select "on" from social_settings where id = 1), false) then return null; end if;
  for r in update social_posts set status = 'unklar', updated_at = now() where status = 'sendet' and claimed_at < now() - interval '15 minutes' returning * loop
    perform raise_alert('social:' || r.id, 'Social-Media-Beitrag unklar', 'Beitrag: ' || r.id || E'\nDer Versand ist abgebrochen. Sieh auf Instagram und Facebook nach, ob er schon steht. TapTell sendet ihn nicht noch einmal.');
  end loop;
  for r in update social_posts set status = 'verpasst', updated_at = now() where status = 'geplant' and plan_at < now() - interval '6 hours' returning * loop
    perform raise_alert('social:' || r.id, 'Social-Media-Beitrag verpasst', 'Beitrag: ' || r.id || E'\nEr war für ' || to_char(r.plan_at at time zone 'Europe/Berlin', 'DD.MM. HH24:MI') || ' geplant' || case when r.approved_at is null then ', aber nicht freigegeben. Er wurde nicht gesendet.' else ' und wird nicht nachgeholt. Plane ihn neu ein.' end);
  end loop;
  if exists (select 1 from social_posts where status = 'sendet') then return null; end if;
  update social_posts set status = 'sendet', claimed_at = now(), updated_at = now()
  where id = (select id from social_posts where status = 'geplant' and approved_at is not null and plan_at <= now() order by plan_at limit 1 for update skip locked)
  returning * into r;
  return case when r.id is null then null else to_jsonb(r) end;
end $$;

-- Aufruf der Edge Function mit dem Secret aus dem Vault. Die Antwort steht danach in net._http_response.
create or replace function public.social_call(p_body jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare secret text; base text := 'https://ounjoeqznxlnnvcvyaoj.supabase.co'; n bigint;
begin
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'lead_notify_secret' limit 1;
  if secret is null then return null; end if;
  select net.http_post(url := base || '/functions/v1/social-post', headers := jsonb_build_object('Content-Type', 'application/json', 'x-taptell-secret', secret), body := p_body, timeout_milliseconds := 145000) into n;
  return n;
end $$;
create or replace function public.kick_social() returns void
language plpgsql security definer set search_path = public as $$
declare n int; d timestamptz;
begin
  if not coalesce((select "on" from social_settings where id = 1), false) then return; end if;
  -- Steht in den nächsten vier Tagen etwas ohne Freigabe an, einmal für die nächsten zwei Wochen erinnern
  if exists (select 1 from social_posts where status = 'geplant' and approved_at is null and asked_at is null and plan_at between now() and now() + interval '4 days') then
    select count(*), min(plan_at) into n, d from social_posts where status = 'geplant' and approved_at is null and plan_at between now() and now() + interval '14 days';
    update social_posts set asked_at = now() where status = 'geplant' and approved_at is null and plan_at between now() and now() + interval '14 days';
    perform raise_alert('social:freigabe', 'Social Media: ' || n || case when n = 1 then ' Beitrag wartet' else ' Beiträge warten' end || ' auf deine Freigabe', 'Der erste ist für ' || to_char(d at time zone 'Europe/Berlin', 'DD.MM. HH24:MI') || ' geplant. Ohne Freigabe geht er nicht raus.' || E'\nFreigeben im Dashboard unter „Social Media“.');
  end if;
  if exists (select 1 from social_posts where (status = 'geplant' and plan_at <= now() and (approved_at is not null or plan_at < now() - interval '6 hours')) or (status = 'sendet' and claimed_at < now() - interval '15 minutes')) then
    perform social_call('{"action":"run"}');
  end if;
end $$;

revoke all on function public.social_save(jsonb), public.social_plan(text, timestamptz, boolean), public.social_claim(), public.social_call(jsonb), public.kick_social(), public.social_approve(jsonb, text) from public, anon, authenticated;
grant execute on function public.social_claim() to service_role;
grant execute on function public.social_approve(jsonb, text) to authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'taptell-social';
select cron.schedule('taptell-social', '*/10 * * * *', $$ select public.kick_social() $$);
