# DESIGN_SYSTEM.md — Visual Identity & Design Tokens

This document records the actual implemented design system of **حكايتنا (Hikayatuna Keepsake)** based on `src/app/globals.css`, `src/lib/fonts.ts`, and `src/features/template/`.

---

## 1. Brand Identity

- **Theme:** Midnight Romance & Vintage Keepsake Scrapbook
- **Language & Direction:** Arabic primary (`lang="ar"`, `dir="rtl"`), with `dir="ltr"` reserved for English editorial eyebrows, numeric counters, and date stamps.
- **Visual Metaphors:** Candlelit espresso backdrops, warm aged parchment, ruled notebook paper with crimson margin lines, wax seals, B&W & color Polaroids, and subtle floating red hearts.

---

## 2. Color Tokens (`src/app/globals.css` `@theme inline`)

| Role | Token | Value | Usage |
| --- | --- | --- | --- |
| Dark Canvas | `--color-espresso-brown` | `#1E1410` | Primary dark background, deep shadows, text on light surfaces |
| Deep Backdrop | `--color-espresso-deep` | `#140D0A` | Deep vignette edges and outer HTML canvas |
| Dark Surface | `--color-warm-chocolate` | `#322119` | Elevated dark cards, envelope folds, audio player |
| Primary Accent (Light) | `--color-muted-burgundy` | `#5C242B` | Wax seals, editorial headings on parchment, photo-strip backdrop |
| Wax Seal Highlight / Shadow | `--color-wax-highlight` / `--color-wax-shadow` | `#8E303B` / `#3E151A` | 3D wax seal radial/linear gradient endpoints |
| Secondary Accent | `--color-dusty-terracotta` | `#A35D4B` | Subtle secondary highlights and floating heart accents |
| Primary Accent (Dark) | `--color-aged-gold` / `--color-gold-shimmer` | `#B49664` / `#E6C792` | Primary CTAs on dark surfaces, borders, eyebrows, progress thread |
| Light Surface | `--color-warm-parchment` | `#EFE6D5` | Polaroid mats, scrapbook backgrounds, counter section |
| Light Canvas / Ink | `--color-antique-cream` | `#F6F0E4` | Primary text on dark surfaces, counter cards, photo-strip paper |
| Polaroid Paper | `--color-polaroid-paper` | `#FAF6ED` | Crisp Polaroid mat paper in scrapbook and collage sections |
| Text on Gold | `--color-on-aged-gold` | `#1E1410` | Button labels on aged-gold surfaces |
| Light Outline | `--color-light-outline` | `#7D5F50` | Secondary labels, dates, unit captions |
| Light Border | `--color-light-outline-variant` | `#C9B9A2` | Paper borders, dividers, card outlines |
| Dark Border | `--color-dark-outline-variant` | `#4B362D` | Subtle dark container borders |
| Script Crimson Ink | `--color-crimson-ink` | `#8B1E2B` | Handwritten overlays (`I love you.`), torn-note quotes |
| Rose Blush / Tap Burst | `--color-rose-blush` / `--color-love-burst` | `#F2A3B8` / `#E12D48` | Password error feedback and `"بحبك ♥"` tap burst |

---

## 3. Typography (`src/lib/fonts.ts` & `src/app/globals.css`)

All fonts are self-hosted via `next/font/google` and mapped in `@theme inline`:

| Utility / Token | Font Family | Weights | Usage |
| --- | --- | --- | --- |
| `font-display` / `font-headline` | `Rakkas` | `400` | Hero titles, section headings (`بتحبيني؟`, `بدايتنا`, `إلى أجمل حكاياتي...`) |
| `font-handwritten` / `font-label` | `Aref Ruqaa` | `400`, `700` | Arabic subtitles, hints, button labels, card titles, notebook greetings |
| `font-body` | `Amiri` | `400`, `700` (normal/italic) | Long-form Arabic letters, story captions, descriptions |
| `font-editorial` | `Cormorant Garamond` | `400`, `500`, `600` (normal/italic) | English eyebrows (`CHAPTER 01`), tabular counters, signatures |
| `font-editorial-display` | `Playfair Display` | `500`, `700` (normal/italic) | Couple display names in `BurgundyPhotoStrip` & `FirstMonthScrapbook` stamp |
| `font-script` | `Caveat` | `500`, `600`, `700` | Handwritten English overlays (`I love you.`, `first`, `Nov 21st`) |
| `font-typewriter` | `Courier Prime` | `400` (normal/italic) | Photo-booth frame tags & typewriter quotes |

---

## 4. Spacing, Surfaces & Components

- **Buttons:** Rounded-full pills (`min-h-12 px-7 py-3`) with `bg-aged-gold text-on-aged-gold` for primary actions and `border border-aged-gold/45 bg-espresso-brown/85 text-warm-parchment` for secondary actions.
- **Inputs (Password Gate):** Rounded-xl warm espresso surface with `border-aged-gold/40`, centered or RTL text, `focus-visible` aged-gold ring, and rose-tint error feedback.
- **Introductory Screens (LoveGate, PasswordGate, RomanticIntroScreen):** Full-viewport overlays (`fixed inset-0`) preserving the Midnight Romance (`espresso-brown` / `warm-chocolate`) and Warm Parchment (`warm-parchment` / `antique-cream`) contrast, with wax-seal emblems and `AnimatePresence` transitions.
- **Vertical Memories Gallery (`MemoriesGalleryVertical`):** Alternating 12-column editorial layout on `md+` (Polaroid mat on left/right alternating with editorial details), stacking cleanly vertically on mobile with a blurred lightbox modal.
- **Paper Surfaces:**
  - `.notebook-paper`: `#fbf6eb` with `32px` ruled baseline grid and right-side crimson margin line (`48px–50px`) for RTL Arabic letters.
  - `.paper-lines`: subtle `32px` ruled lines for the future letter card.
  - `.art-grain`: subtle fixed radial dot-grain overlay (`z-[2]`).
- **Images (`JournalImage`):** Uses `next/image` with `fill`, responsive `sizes`, `referrerPolicy="no-referrer"`, and a themed fallback container on error.

---

## 5. Motion & Accessibility

- **Smooth Scroll:** `Lenis` (`duration: 1.25`, `smoothWheel: true`) synced with `GSAP ScrollTrigger` via `gsap.ticker`.
- **3D & Parallax:** `perspective-1200`, `perspective-1600`, `preserve-3d`, `backface-hidden`.
- **Reduced Motion:** All GSAP ScrollTrigger timelines, `Lenis`, `GoldenDustCanvas`, `ClickLoveBurst`, and dodging-button physics check `window.matchMedia('(prefers-reduced-motion: reduce)')` and CSS `@media (prefers-reduced-motion: reduce)` to disable or simplify motion safely.
