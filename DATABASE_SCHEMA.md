# Database Schema & RLS Architecture

Single-site PostgreSQL schema defined in [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) and [`supabase/migrations/002_storage_buckets.sql`](supabase/migrations/002_storage_buckets.sql).

---

## Tables & Views

### 1. `public.site_settings`
Stores global couple metadata, relationship start date, opening-flow copy, and `password_hash` (bcrypt via `pgcrypto`).
- **RLS:** Direct `SELECT` for `anon` is **denied** (`using (false)`).
- **Safe Public Access:**
  - `public.public_site_settings` view exposes all non-secret columns (excluding `password_hash`).
  - `public.verify_site_password(attempt text)` (`SECURITY DEFINER`) verifies password attempts server-side without ever returning `password_hash`.

### 2. `public.website_sections`
Controls `enabled` state, `sort_order`, and JSONB `content` overrides per section (`section_key` unique).
- **RLS:** `anon` / `authenticated` can `SELECT` only rows where `enabled = true`. No public writes.

### 3. `public.memories`
Stores vertical gallery memories (`id`, `sort_order`, `memory_number`, `title`, `date_label`, `note`, `romantic_message`, `image_path`, `image_alt`, `is_published`).
- **Index:** `idx_memories_published_order (is_published, sort_order asc)`.
- **RLS:** `anon` / `authenticated` can `SELECT` only rows where `is_published = true`. No public writes.

### 4. `public.audio_messages`
Stores personal voice recording metadata (`id`, `title`, `description`, `storage_path`, `mime_type`, `file_size_bytes`, `duration_seconds`, `is_enabled`).
- **MIME Constraint:** Restricts `mime_type` to `audio/mpeg`, `audio/mp4`, `audio/ogg`, `audio/wav`, `audio/webm`.
- **RLS:** `anon` / `authenticated` can `SELECT` only rows where `is_enabled = true`. No public writes.

---

## Storage Buckets

| Bucket | Max Size | Allowed MIME Types | Public Access |
| --- | --- | --- | --- |
| `memories` | 10 MB | `image/jpeg`, `image/png`, `image/webp` | Read-only (`SELECT`), no public upload/delete |
| `audio` | 25 MB | `audio/mpeg`, `audio/mp4`, `audio/ogg`, `audio/wav`, `audio/webm` | Read-only (`SELECT`), no public upload/delete |

Admin content updates should be performed directly via the Supabase Dashboard or a future authenticated server-side workflow using `service_role` on the server only.
