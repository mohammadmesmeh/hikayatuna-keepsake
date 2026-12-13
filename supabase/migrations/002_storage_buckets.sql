-- Hikayatuna Keepsake — Private Storage Buckets & Access Policies
-- Creates `memories` (photos) and `audio` (personal voice message) as PRIVATE buckets.
-- Files are served only via short-lived server-generated Signed URLs after password session verification.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'memories',
    'memories',
    false,
    10485760, -- 10 MB max per image
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'audio',
    'audio',
    false,
    26214400, -- 25 MB max per voice recording
    array['audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/webm']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Remove any legacy public read policies so direct unauthenticated URLs are blocked.
drop policy if exists "Public read memories bucket" on storage.objects;
drop policy if exists "Public read audio bucket" on storage.objects;
