# Content images

The keepsake expects seven photographs. The original AI Studio export hotlinked
them from `lh3.googleusercontent.com`; during the December 2026 audit every one
of those URLs returned **HTTP 403**, so they can no longer be loaded.

The design reference files in `design/` point to these filenames:

| `TEMPLATE_MEDIA` key | Expected file |
| --- | --- |
| `sunsetWindowCurtain` | `sunset_window_curtain.jpg` |
| `roseBookLetter` | `rose_book_letter.jpg` |
| `polaroidAlbumDesk` | `polaroid_album_desk.jpg` |
| `handWritingLetter` | `hand_writing_letter.jpg` |
| `engagementRingLinen` | `engagement_ring_linen.jpg` |
| `candlelitLetterDesk` | `candlelit_letter_desk.jpg` |
| `goldenSunsetSky` | `golden_sunset_sky.jpg` |

The actual files are **not present in this repository**. Do not substitute
unrelated photos: `JournalImage` already renders a themed placeholder so the
experience remains usable.

## Restoring the images

1. Put the original files in this folder (`public/images/`).
2. In `src/features/template/data/defaultTemplateData.ts`, replace each
   Googleusercontent URL with the matching root-relative path, for example:

   ```ts
   src: '/images/sunset_window_curtain.jpg',
   ```

3. Run `npm run typecheck`, `npm run lint`, and `npm run build`.

No component changes are required.
