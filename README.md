# NovaTech Store

A premium, dark-first e-commerce demo store (**NovaTech**, electronics) built with **Next.js 15 (App Router)**, **TypeScript (strict)**, **styled-components**, **Redux Toolkit**, and **next-intl** (`en` / `uk`). V1 runs entirely on mock data.

> **Status: Phase 1 — project scaffold.** The app currently renders a placeholder page. Styling/theming, the app shell, i18n, the API/mocks layer, the Redux store, and feature screens land in later phases — see `docs/claude/IMPLEMENTATION_PLAN.md`.

New to the codebase? Read **`CLAUDE.md`** first (the operational one-pager), then the detailed docs it links.

## Requirements

- **Node.js ≥ 20.9** (the project pins Next.js `15.5.20`; CI runs Node 20).
- **npm** (the repo commits `package-lock.json` for reproducible installs).

## Getting started

```bash
npm install
cp .env.example .env.local   # mock mode is on by default; adjust if needed
npm run dev                  # http://localhost:3000
```

## Scripts

Active in this phase:

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server on port 3000 |
| `npm run build` | Production build (`next build`) |
| `npm run start` | Serve the production build on port 3000 |
| `npm run typecheck` | TypeScript strict check (`tsc --noEmit`) |

Added by later foundation tasks (deliberately out of the Phase 1 scaffold scope): `lint` / `lint:fix` (ESLint 9 flat config — T-003), `format` / `format:check` (Prettier — T-004), `test` / `test:watch` / `test:coverage` (Vitest — T-045), `test:e2e` / `test:e2e:ui` (Playwright — T-047). The full script set is specified in `docs/claude/TECHNICAL_ARCHITECTURE.md` §17.

## Environment variables

All client-exposed vars are prefixed `NEXT_PUBLIC_*`. Copy `.env.example` → `.env.local`. Authoritative reference: `docs/claude/TECHNICAL_ARCHITECTURE.md` §14. They will be validated at startup with Zod (`src/lib/env.ts`, T-006).

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL (ignored while mock mode is on) |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | Default locale (`en`) |
| `NEXT_PUBLIC_SUPPORTED_LOCALES` | Comma-separated supported locales (`en,uk`) |
| `NEXT_PUBLIC_SITE_URL` | Canonical public site URL (SEO / sitemap / robots) |
| `NEXT_PUBLIC_USE_MOCK_API` | `true` → use the fixture data adapter (default in V1) |
| `NEXT_PUBLIC_IMAGE_CDN` | Image CDN host (V2 photography; unused in V1) |

## Project structure

`src/app/` is **routing only** (App Router). Page-level composition lives in **`src/views/`** — never create `src/pages/` (Next.js would activate the Pages Router). Full layout and rationale: `docs/claude/TECHNICAL_ARCHITECTURE.md` §2–§3.

```
src/
├── app/        # App Router routing tree (layouts, pages, route handlers)
└── views/      # page-level composition components (NOT src/pages/)
```

The remaining directories (`api/`, `models/`, `modules/`, `store/`, `i18n/`, `styles/`, `shared/`, `lib/`, `mocks/`, `router/`, `test/`) are introduced by their respective phases per `docs/claude/IMPLEMENTATION_PLAN.md`.

## Key conventions (see `CLAUDE.md` for the full set)

- **styled-components is locked for V1** — theme tokens only; no hardcoded colors/spacing/type.
- **i18n for all user-facing text** (`en` + `uk` at parity).
- **No Ant Design, no Axios** (the API layer is a typed `fetch` wrapper).
- **Money is integer minor units (cents)**; EUR only in V1.
- **Redux is exactly three slices**: `auth`, `cart`, `ui`. Filters/search/sort/pagination live in the URL.
- **Accessibility is a hard requirement** — WCAG 2.2 AA.

## Documentation map

| Doc | Answers |
| --- | --- |
| `CLAUDE.md` | Operational one-pager (read first) |
| `docs/claude/RELEASE_ROADMAP.md` | Scope authority (V1 / V2 / V3 / backlog) |
| `docs/claude/PROJECT_SPEC.md` | Product requirements, NFRs, budgets |
| `docs/claude/TECHNICAL_ARCHITECTURE.md` | Folder structure, API, store, i18n, theme |
| `docs/claude/IMPLEMENTATION_PLAN.md` | Phase order + acceptance criteria |
| `docs/claude/TASK_BREAKDOWN.md` | Atomic tasks with validation + dependencies |
