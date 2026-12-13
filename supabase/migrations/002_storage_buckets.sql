-- Hikayatuna Keepsake — Storage Buckets & Access Policies
-- Creates `memories` (photos) and `audio` (personal voice message) buckets.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'memories',
    'memories',
    true,
    10485760, -- 10 MB max per image
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'audio',
    'audio',
    true,
    26214400, -- 25 MB max per voice recording
    array['audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/webm']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read-only access for rendering memories and voice message;
-- NO public upload, update, or delete permissions.
drop policy if exists "Public read memories bucket" on storage.objects;
create policy "Public read memories bucket"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'memories');

drop policy if exists "Public read audio bucket" on storage.objects;
create policy "Public read audio bucket"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'audio');
