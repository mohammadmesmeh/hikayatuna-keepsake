# Supabase Setup Guide — Hikayatuna Keepsake

This project is pre-wired for **Supabase** (`@supabase/supabase-js` + `@supabase/ssr`) with automatic fallback to `DEFAULT_WEBSITE_DATA` whenever Supabase credentials are not configured.

---

## 1. Create a Supabase Project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard) and click **New Project**.
2. Choose a project name (e.g., `hikayatuna-keepsake`), database password, and closest region.
3. Wait for the database to finish provisioning.

---

## 2. Find Your Project URL & Publishable / Anon Key

In your Supabase Dashboard:
1. Open **Project Settings → API** (or click **Connect** in the top bar).
2. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Anon / Publishable Key** (`anon public` or `sb_publishable_...`) → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

> **Security:** Never place your `service_role` or secret key in `NEXT_PUBLIC_*` variables or commit `.env.local` to Git.

---

## 3. Configure `.env.local`

Create `.env.local` at the project root (already ignored by `.gitignore`):

```env
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_ANON_OR_PUBLISHABLE_KEY"
SESSION_SECRET="REPLACE_WITH_32_PLUS_RANDOM_CHARACTERS"
# Server-only: required when using Private Storage buckets (`memories`, `audio`) for Signed URLs
SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVICE_ROLE_KEY"
```

---

## 4. Run SQL Migrations

Open **SQL Editor** in the Supabase Dashboard and run the two local migration files in order:

1. [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)
   - Creates `site_settings`, `public_site_settings` view, `verify_site_password` RPC, `website_sections`, `memories`, and `audio_messages`.
   - Enables Row Level Security (RLS) on all tables.
2. [`supabase/migrations/002_storage_buckets.sql`](supabase/migrations/002_storage_buckets.sql)
   - Creates the `memories` (max 10 MB, JPEG/PNG/WebP) and `audio` (max 25 MB, MP3/MP4/OGG/WAV/WebM) Storage buckets and read-only policies.

---

## 5. Seed Initial Password Hash & Content

In the SQL Editor, insert your `site_settings` row using `crypt(...)` so the password is never stored in plain text:

```sql
insert into public.site_settings (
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
) values (
  'حكايتنا | إلى أجمل حكاياتي',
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
);
```

*(Note: `verify_site_password` normalizes input with `lower(trim(attempt))`, so hash the lowercase password.)*

---

## 6. Test the Connection

1. Run `npm run dev`.
2. Open `http://localhost:3000`.
3. Test `PasswordGate` — `/api/verify-password` calls `verify_site_password` on Supabase when configured, or falls back to `SITE_DEMO_PASSWORD` / `'My Love'` in offline demo mode.
4. Upload photos to Storage `memories` and a voice recording to `audio`, then insert matching rows in `memories` and `audio_messages`.
