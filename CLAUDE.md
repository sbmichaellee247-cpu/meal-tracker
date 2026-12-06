# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Documentation First (IMPORTANT)

**ALWAYS refer to the relevant docs file in the `/docs` directory BEFORE generating any code.** Every time code is written or changed, first identify and read the docs file(s) that apply to the task, and follow the standards in them. Do not start coding until you have done this.

Available docs:

- `docs/ui.md` — UI coding standards (shadcn/ui components only; no custom UI components). Read before any UI work.
- `docs/data-fetching.md` — Data fetching standards (Server Components only; never route handlers; DB queries via `src/data` helpers using Drizzle, no raw SQL; users may only access their own data). Read before any data fetching work.
- `docs/auth.md` — Authentication standards (Clerk only; server-side `auth()` checks; route protection via `src/proxy.ts`). Read before any auth-related work.
- `docs/data-mutations.md` — Data mutation standards (Server Actions in co-located `actions.ts` files only; DB writes via `src/data` helpers using Drizzle, no raw SQL; explicitly typed params, no `FormData`, all args validated with Zod). Read before any data mutation work.

When new files are added to `/docs`, add them to this list.

## Commands

- `npm run dev` — start dev server at http://localhost:3000
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`)

No test framework is configured yet.

## Architecture

Freshly scaffolded Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 app; no meal-tracking features are implemented yet.

- App code lives in `src/app/` (`layout.tsx`, `page.tsx`, `globals.css`). Import alias: `@/*` → `./src/*`.
- Tailwind v4 is configured via CSS (`@import "tailwindcss"` and `@theme inline` in `globals.css`), not a `tailwind.config` file. Theme colors (`--background`, `--foreground`) switch via `prefers-color-scheme`.
- Fonts (Geist sans/mono) are loaded with `next/font` and exposed as CSS variables.
- Versions of Next/React are newer than most training data; check `node_modules/next/dist/docs` or official docs before relying on remembered APIs.
