-- Hikayatuna Keepsake — 5 Isolated Site Instances (1 Primary + 4 Validation Demos)
-- Preserves existing `hikayatuna-keepsake-v1` row untouched and seeds `demo-1` .. `demo-4`.

-- Update RPCs to accept target_site_id (with default 'hikayatuna-keepsake-v1' for compatibility)
create or replace function public.verify_owner_password(
  attempt text,
  target_site_id text default 'hikayatuna-keepsake-v1'
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  stored_hash text;
begin
  select owner_password_hash
  into stored_hash
  from public.site_settings
  where template_id = target_site_id
  limit 1;

  if stored_hash is null or trim(coalesce(attempt, '')) = '' then
    return false;
  end if;

  return stored_hash = crypt(trim(attempt), stored_hash);
end;
$$;

grant execute on function public.verify_owner_password(text, text) to anon, authenticated;

create or replace function public.verify_site_password(
  attempt text,
  target_site_id text default 'hikayatuna-keepsake-v1'
)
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
  where template_id = target_site_id
  limit 1;

  if stored_hash is null or trim(coalesce(attempt, '')) = '' then
    return false;
  end if;

  normalized := case when coalesce(is_e2ee, false) then trim(attempt) else lower(trim(attempt)) end;
  return stored_hash = crypt(normalized, stored_hash);
end;
$$;

grant execute on function public.verify_site_password(text, text) to anon, authenticated;

create or replace function public.set_owner_password(
  new_password text,
  target_site_id text default 'hikayatuna-keepsake-v1'
)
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
  where template_id = target_site_id;
end;
$$;

revoke all on function public.set_owner_password(text, text) from public, anon, authenticated;
grant execute on function public.set_owner_password(text, text) to service_role;

create or replace function public.set_site_password(
  new_password text,
  target_site_id text default 'hikayatuna-keepsake-v1'
)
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

  select e2ee_enabled into is_e2ee
  from public.site_settings
  where template_id = target_site_id
  limit 1;

  normalized := case when coalesce(is_e2ee, false) then trim(new_password) else lower(trim(new_password)) end;

  update public.site_settings
  set password_hash = crypt(normalized, gen_salt('bf'))
  where template_id = target_site_id;
end;
$$;

revoke all on function public.set_site_password(text, text) from public, anon, authenticated;
grant execute on function public.set_site_password(text, text) to service_role;

-- Seed 4 independent demo/validation instances (never overwrites existing rows)
insert into public.site_settings (
  template_id,
  site_title,
  site_description,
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
  password_hash,
  romantic_intro_eyebrow,
  romantic_intro_title,
  romantic_intro_paragraphs,
  romantic_intro_cta_label
)
select
  d.template_id,
  'حكايتنا | نسخة التجربة ' || d.num,
  'ألبوم ذكريات ورسائل تفاعلية من قلب حكايتنا',
  'مؤمن',
  'Moamen',
  'حبيبتي',
  'My Forever',
  '2024-11-21T00:00:00Z',
  'بتحبيني؟',
  'آه، بحبك ♥',
  'لا',
  array['اختاري بصراحة...', 'الزر هاد خجول شوي، ما بينضغط بسهولة 😉'],
  'PRIVATE KEEPSAKE',
  'كلمة السر بينا',
  'اكتبي كلمة السر الخاصة فينا حتى نفتح ألبوم حكايتنا.',
  'اكتبي كلمة السر...',
  'افتحي الحكاية',
  'كلمة السر غير صحيحة، جربي مرة تانية ♥',
  extensions.crypt('my love', extensions.gen_salt('bf')),
  'BEFORE WE BEGIN',
  'حكاية بتستاهل تنحفظ',
  array['مش كل اللحظات الحلوة بتضل عالذاكرة لحالها...'],
  'يلا نرجع لذكرياتنا ♥'
from (
  values
    ('demo-1', '1'),
    ('demo-2', '2'),
    ('demo-3', '3'),
    ('demo-4', '4')
) as d(template_id, num)
on conflict (template_id) do nothing;
