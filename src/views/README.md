# `src/views/` — page-level composition

This directory holds **page-level composition components** (e.g. `Home/index.tsx` exporting `<HomeView/>`), which compose feature modules from `src/modules/*` into a full screen. Each `src/app/<segment>/page.tsx` is a thin wrapper that renders the matching composition from here.

It is intentionally empty at Phase 1 — view compositions are added by their feature phases (see `docs/claude/IMPLEMENTATION_PLAN.md`).

## Why not `src/pages/`?

The name `src/pages/` is **forbidden**. Next.js would treat it as a **Pages Router** directory alongside the App Router (`src/app/`), silently exposing provider-less routes (e.g. `/Cart`) and breaking the build on barrel files. An ESLint rule that forbids the path lands in T-003 (Phase 2).

## Rules

- `src/views/*` may import from multiple modules' `index.ts` barrels.
- Modules must **not** import from `src/views/`.

See `docs/claude/TECHNICAL_ARCHITECTURE.md` §2–§4.
