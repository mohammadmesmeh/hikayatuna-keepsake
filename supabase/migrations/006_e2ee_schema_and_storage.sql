-- Hikayatuna Keepsake — Zero-Knowledge E2EE & Owner Password Rotation
-- Adds owner_password_hash, E2EE key-wrapping metadata, encrypted_payload,
-- and allows encrypted binary uploads ('application/octet-stream') in private buckets.

alter table public.site_settings
  add column if not exists owner_password_hash text,
  add column if not exists e2ee_enabled boolean not null default false,
  add column if not exists kdf_salt text,
  add column if not exists wrapped_dek_owner text,
  add column if not exists wrapped_dek_visitor text,
  add column if not exists encrypted_payload text;

-- Recreate safe public view exposing ONLY non-secret public metadata
drop view if exists public.public_site_settings;
create view public.public_site_settings as
select
  id,
  template_id,
  site_title,
  site_description,
  locale,
  direction,
  groom_name_ar,
  groom_name_en,
  bride_name_ar,
  bride_name_en,
  story_start_date,
  love_gate_question,
  love_gate_accept_label,
  love_gate_decline_label,
  love_gate_hints,
  password_gate_eyebrow,
  password_gate_title,
  password_gate_subtitle,
  password_gate_placeholder,
  password_gate_submit_label,
  password_gate_error_message,
  romantic_intro_eyebrow,
  romantic_intro_title,
  romantic_intro_paragraphs,
  romantic_intro_cta_label,
  e2ee_enabled,
  kdf_salt,
  (owner_password_hash is not null) as owner_password_configured,
  created_at,
  updated_at
from public.site_settings;

grant select on public.public_site_settings to anon, authenticated, service_role;

-- Verify owner password (or E2EE owner authKey) server-side
create or replace function public.verify_owner_password(attempt text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  stored_hash text;
  is_e2ee boolean;
  normalized text;
begin
  select owner_password_hash, e2ee_enabled
  into stored_hash, is_e2ee
  from public.site_settings
  limit 1;

  if stored_hash is null or trim(coalesce(attempt, '')) = '' then
    return false;
  end if;

  -- E2EE authKeys are base64url strings (case-sensitive); legacy passwords are normalized
  normalized := case when is_e2ee then trim(attempt) else trim(attempt) end;
  return stored_hash = crypt(normalized, stored_hash);
end;
$$;

grant execute on function public.verify_owner_password(text) to anon, authenticated;

-- Update verify_site_password so E2EE authKeys are compared case-sensitively
create or replace function public.verify_site_password(attempt text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  stored_hash text;
  is_e2ee boolean;
  normalized text;
begin
  select password_hash, e2ee_enabled
  into stored_hash, is_e2ee
  from public.site_settings
  limit 1;

  if stored_hash is null or trim(coalesce(attempt, '')) = '' then
    return false;
  end if;

  normalized := case when is_e2ee then trim(attempt) else lower(trim(attempt)) end;
  return stored_hash = crypt(normalized, stored_hash);
end;
$$;

grant execute on function public.verify_site_password(text) to anon, authenticated;

-- Server-only RPC to set owner password hash (service_role only)
create or replace function public.set_owner_password(new_password text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if trim(coalesce(new_password, '')) = '' then
    raise exception 'Owner password cannot be empty';
  end if;

  update public.site_settings
  set owner_password_hash = crypt(trim(new_password), gen_salt('bf'))
  where id is not null;
end;
$$;

revoke all on function public.set_owner_password(text) from public, anon, authenticated;
grant execute on function public.set_owner_password(text) to service_role;

-- Update set_site_password to respect case-sensitive E2EE authKeys
create or replace function public.set_site_password(new_password text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  is_e2ee boolean;
  normalized text;
begin
  if trim(coalesce(new_password, '')) = '' then
    raise exception 'Password cannot be empty';
  end if;

  select e2ee_enabled into is_e2ee from public.site_settings limit 1;
  normalized := case when coalesce(is_e2ee, false) then trim(new_password) else lower(trim(new_password)) end;

  update public.site_settings
  set password_hash = crypt(normalized, gen_salt('bf'))
  where id is not null;
end;
$$;

revoke all on function public.set_site_password(text) from public, anon, authenticated;
grant execute on function public.set_site_password(text) to service_role;

-- Allow encrypted binary blobs ('application/octet-stream') in private buckets
update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/octet-stream']
where id = 'memories';

update storage.buckets
set allowed_mime_types = array['audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/webm', 'application/octet-stream']
where id = 'audio';
