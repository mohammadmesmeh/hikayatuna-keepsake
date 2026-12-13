# Hikayatuna Keepsake (حكايتنا)

A romantic, Arabic RTL, interactive keepsake website built with **Next.js 15 (App Router)**, **Strict TypeScript**, **Tailwind CSS v4**, **GSAP + ScrollTrigger**, **Lenis**, and **Motion**.

## Features

- **4-Step Visitor Experience:**
  1. `LoveGate`: Playful `"بتحبيني؟"` screen with a fixed `"آه، بحبك ♥"` button and a dodging `"لا"` button (desktop, touch, and reduced-motion aware).
  2. `PasswordGate`: Server-verified password gate (`/api/verify-password`) supporting Supabase bcrypt RPC and static demo fallback (`My Love`).
  3. `RomanticIntroScreen`: Emotional Arabic introduction leading into the keepsake.
  4. Main Website: Z-axis opening tunnel, live relationship counter (`BeginningCounter`), scrapbook collage (`FirstMonthScrapbook`), vertical alternating memories gallery (`MemoriesGalleryVertical`) with lightbox modal, torn-note collage, 3D wax-seal envelope (`Envelope3D`), burgundy photo strip, and personal voice message (`FutureOutro`).
- **Supabase-Ready Data Access Layer:** Reads `site_settings`, `website_sections`, `memories`, and `audio_messages` when configured, falling back gracefully to `DEFAULT_WEBSITE_DATA`.

## Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional — configure Supabase in `.env.local` (see [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md) and `.env.example`). Without `.env.local`, the site runs cleanly in static demo mode.
3. Start development server:
   ```bash
   npm run dev
   ```
4. Quality checks & production build:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```
