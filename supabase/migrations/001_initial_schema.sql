-- Hikayatuna Keepsake — Initial Single-Site Database Schema & RLS Policies
-- Run this migration in Supabase SQL Editor or via Supabase CLI after connecting your project.

create extension if not exists pgcrypto with schema extensions;

-- Shared updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. Single-site settings & opening flow copy
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  template_id text not null unique default 'hikayatuna-keepsake-v1',
  site_title text not null,
  site_description text not null,
  locale text not null default 'ar' check (locale = 'ar'),
  direction text not null default 'rtl' check (direction = 'rtl'),
  groom_name_ar text not null,
  groom_name_en text not null,
  bride_name_ar text not null,
  bride_name_en text not null,
  story_start_date timestamptz not null,
  love_gate_question text not null,
  love_gate_accept_label text not null,
  love_gate_decline_label text not null,
  love_gate_hints text[] not null default '{}',
  password_gate_eyebrow text not null,
  password_gate_title text not null,
  password_gate_subtitle text not null,
  password_gate_placeholder text not null,
  password_gate_submit_label text not null,
  password_gate_error_message text not null,
  -- Always store a bcrypt hash via crypt('...', gen_salt('bf')); never plain text.
  password_hash text,
  romantic_intro_eyebrow text not null,
  romantic_intro_title text not null,
  romantic_intro_paragraphs text[] not null default '{}',
  romantic_intro_cta_label text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- Safe public view that never exposes password_hash
create or replace view public.public_site_settings as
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
  created_at,
  updated_at
from public.site_settings;

grant select on public.public_site_settings to anon, authenticated;

-- Server-side password verification RPC (never exposes password_hash)
create or replace function public.verify_site_password(attempt text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  stored_hash text;
begin
  select password_hash into stored_hash
  from public.site_settings
  limit 1;

  if stored_hash is null or trim(coalesce(attempt, '')) = '' then
    return false;
  end if;

  return stored_hash = crypt(lower(trim(attempt)), stored_hash);
end;
$$;

grant execute on function public.verify_site_password(text) to anon, authenticated;

-- 2. Configurable website sections
create table if not exists public.website_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  section_type text not null,
  enabled boolean not null default true,
  sort_order integer not null default 0,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_website_sections_order
  on public.website_sections (sort_order asc);

drop trigger if exists trg_website_sections_updated_at on public.website_sections;
create trigger trg_website_sections_updated_at
  before update on public.website_sections
  for each row execute function public.set_updated_at();

-- 3. Vertical memories gallery items
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0,
  memory_number text,
  title text,
  date_label text,
  note text,
  romantic_message text,
  image_path text,
  image_alt text,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_memories_published_order
  on public.memories (is_published, sort_order asc);

drop trigger if exists trg_memories_updated_at on public.memories;
create trigger trg_memories_updated_at
  before update on public.memories
  for each row execute function public.set_updated_at();

-- 4. Personal voice message (no background songs/music)
create table if not exists public.audio_messages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  storage_path text,
  mime_type text check (
    mime_type is null or mime_type in (
      'audio/mpeg',
      'audio/mp4',
      'audio/ogg',
      'audio/wav',
      'audio/webm'
    )
  ),
  file_size_bytes bigint check (file_size_bytes is null or file_size_bytes > 0),
  duration_seconds integer check (duration_seconds is null or duration_seconds > 0),
  is_enabled boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_audio_messages_updated_at on public.audio_messages;
create trigger trg_audio_messages_updated_at
  before update on public.audio_messages
  for each row execute function public.set_updated_at();

-- =====================================================================
-- Row Level Security (RLS)
-- Visitors can ONLY read published content. No public writes allowed.
-- =====================================================================

alter table public.site_settings enable row level security;
alter table public.website_sections enable row level security;
alter table public.memories enable row level security;
alter table public.audio_messages enable row level security;

-- site_settings is locked from direct anon SELECT (use public_site_settings view instead)
drop policy if exists "Deny direct public read on site_settings" on public.site_settings;
create policy "Deny direct public read on site_settings"
  on public.site_settings
  for select
  to anon
  using (false);

drop policy if exists "Public read enabled website_sections" on public.website_sections;
create policy "Public read enabled website_sections"
  on public.website_sections
  for select
  to anon, authenticated
  using (enabled = true);

drop policy if exists "Public read published memories" on public.memories;
create policy "Public read published memories"
  on public.memories
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Public read enabled audio_messages" on public.audio_messages;
create policy "Public read enabled audio_messages"
  on public.audio_messages
  for select
  to anon, authenticated
  using (is_enabled = true);
