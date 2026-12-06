# AGENTS.md — Permanent Repository Instructions

This file defines mandatory engineering standards, architecture conventions, and the GitHub workflow for all AI coding agents working in this repository.

---

## 1. Project Overview

- **Framework:** Next.js 15 (App Router) with React 19
- **Language:** TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss` + `@theme inline` in `src/app/globals.css`)
- **Animations:** GSAP + ScrollTrigger, Lenis smooth scroll, Motion (`motion/react`)
- **Architecture:** Feature-based modular architecture with data-driven templates:
  - `src/app/` — Next.js App Router pages, layouts, loading/error/not-found boundaries
  - `src/features/template/` — `<WebsiteTemplate data={websiteData} />`, typed sections, static demo data, and template service
  - `src/features/audio/` — Audio player hook and Web Audio melody synthesizer service
  - `src/features/dates/` — Relationship elapsed-time & days-together utilities and hydration-safe hooks
  - `src/components/ui/` — Shared UI components (`JournalImage`, `GoldenDustCanvas`, `ClickLoveBurst`)
  - `src/lib/` — Font configuration (`next/font/google`) and environment config

---

## 2. Coding Standards

1. **Read before editing:** Always inspect relevant files, types, and design tokens before making changes.
2. **Server-first rendering:** Use Server Components by default (`src/app/layout.tsx`, `src/app/(public)/page.tsx`). Only add `'use client'` when browser APIs, GSAP/Lenis/Motion, or interactive state require it.
3. **Data-driven UI:** Never hardcode customer names, dates, photos, or copy inside UI components. All template content must flow from `WebsiteTemplateData` (`src/features/template/types/template.types.ts`) via props.
4. **Separation of concerns:** Keep date math in `src/features/dates/`, audio logic in `src/features/audio/`, and data resolution in `src/features/template/services/`.
5. **Strict TypeScript:** Never use `any`. Avoid non-null assertions where safe guards suffice. Remove all unused imports, variables, and dead code.
6. **Preservation:** Preserve the existing vintage scrapbook / midnight romance visual identity, Arabic RTL layout, and existing demo content unless explicitly asked to change them.
7. **Security honesty:** Never claim a frontend-only password gate provides production security. Real authentication, authorization, and private media protection belong to future backend phases.

---

## 3. Agent Workflow

### Before Every Task
1. Read `AGENTS.md` and `DESIGN_SYSTEM.md`.
2. Inspect `git status`, current branch, remote branches, and open Pull Requests (`gh pr list --state open`).
3. Understand the exact scope of the requested task and avoid unrelated changes.
4. Use an appropriate feature branch (continue on the matching open PR branch if one exists, otherwise branch off `main`). Never commit directly to `main`.

### After Every Task
1. Review all modified files and remove unused imports/dead code.
2. Run verification commands and confirm all pass:
   - `npm run typecheck` (`tsc --noEmit`)
   - `npm run lint` (`eslint .`)
   - `npm run build` (`next build`)
3. Update `DESIGN_SYSTEM.md` if visual tokens/components changed, and `AGENTS.md` if architecture/workflow changed.
4. Commit logical groups of changes using conventional prefixes (`feat:`, `fix:`, `refactor:`, `docs:`, `style:`, `chore:`).
5. Push the branch to `origin` and open or update a Pull Request against `main`.
6. **Never merge a Pull Request automatically.** Human review and approval are mandatory.
