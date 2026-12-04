# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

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
