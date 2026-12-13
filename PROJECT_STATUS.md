# Project Status — Hikayatuna Keepsake

## Completed
- Next.js 15 App Router + Strict TypeScript architecture (`src/app/`, `src/features/`, `src/components/ui/`, `src/lib/`).
- 4-step visitor flow (`LoveGate` → `PasswordGate` → `RomanticIntroScreen` → Main Website).
- Server-side password verification endpoint (`POST /api/verify-password`) supporting Supabase `verify_site_password` RPC and static demo fallback (`My Love`).
- Vertical alternating data-driven memories gallery (`MemoriesGalleryVertical`) with lightbox modal, body scroll lock, and keyboard focus management.
- Live relationship counter (`BeginningCounter`) near the top with hydration-safe `useElapsedTime` hook.
- Unified Design System tokens in `src/app/globals.css` (`@theme inline`) and `DESIGN_SYSTEM.md`.
- Removed synthetic music-box audio and wired a single shared `<audio>` personal voice-message controller (`useAudioPlayer`).
- Removed broken `lh3.googleusercontent.com` (HTTP 403) URLs; `JournalImage` renders clean themed fallbacks.
- Prepared Supabase client/server helpers (`src/lib/supabase/`), Data Access Layer (`templateService.ts`), SQL schema + RLS (`001_initial_schema.sql`), and Storage buckets (`002_storage_buckets.sql`).

## Pending / Needs Project Owner Input
1. **Supabase Credentials:** Provide `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or Publishable Key), then run the two SQL migrations in Supabase Dashboard.
2. **Real Photographs:** Upload the couple's photos to the `memories` Storage bucket (or `public/images/`) and link them in `memories` / `defaultTemplateData.ts`.
3. **Personal Voice Recording:** Record and upload the personal voice note (`.mp3` / `.m4a` / `.ogg` / `.wav` / `.webm`) to the `audio` Storage bucket and enable it in `audio_messages`.
