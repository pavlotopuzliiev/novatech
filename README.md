# NovaTech Store

A premium, dark-first e-commerce demo store (**NovaTech**, electronics) built with **Next.js 15 (App Router)**, **TypeScript (strict)**, **styled-components**, **Redux Toolkit**, and **next-intl** (`en` / `uk`). V1 runs entirely on mock data.

> **Status: Phase 5 — i18n & locale routing.** The app serves `/en` and `/uk` with translation-driven content on the Phase 3 design system, with CI gates including message-file parity. The app shell (header, footer, drawer), the API/mocks layer, the Redux store, and feature screens land in later phases — see `docs/claude/IMPLEMENTATION_PLAN.md`. Note that Phase 5 runs **before** Phase 4; the reason is recorded at the top of `docs/reviews/REVIEW_LOG.md`.

New to the codebase? Read **`CLAUDE.md`** first (the operational one-pager), then the detailed docs it links.

## Requirements

- **Node.js ≥ 20.9** (the project pins Next.js `15.5.23`; CI runs Node 20).
- **npm** (the repo commits `package-lock.json` for reproducible installs).

## Getting started

```bash
npm install
cp .env.example .env.local   # mock mode is on by default; adjust if needed
npm run dev                  # http://localhost:3000
```

## Scripts

| Script                  | What it does                                       |
| ----------------------- | -------------------------------------------------- |
| `npm run dev`           | Start the Next.js dev server on port 3000          |
| `npm run build`         | Production build (`next build`)                    |
| `npm run start`         | Serve the production build on port 3000            |
| `npm run lint`          | ESLint 9 flat config, zero warnings tolerated      |
| `npm run lint:fix`      | ESLint with `--fix`                                |
| `npm run typecheck`     | TypeScript strict check (`tsc --noEmit`)           |
| `npm run format`        | Prettier write                                     |
| `npm run format:check`  | Prettier check (CI gate)                           |
| `npm run check:i18n`    | Locale message parity + no `__TODO__` (CI gate)    |
| `npm run test`          | Unit/component tests — **placeholder until T-045** |
| `npm run test:e2e`      | E2E tests — **placeholder until T-047**            |
| `npm run test:watch`    | Vitest watch mode (available once T-045 lands)     |
| `npm run test:coverage` | Vitest coverage (available once T-045 lands)       |
| `npm run test:e2e:ui`   | Playwright UI mode (available once T-047 lands)    |

`test` and `test:e2e` are currently no-op placeholders that print a pointer and exit 0, so CI has a stable gate before the test stack exists. **T-045 must replace `test` with `vitest run` and T-047 must replace `test:e2e` with `playwright test`** — until then CI reports success while running no tests. Sanctioned by T-005's validation note. The full script set is specified in `docs/claude/TECHNICAL_ARCHITECTURE.md` §17.

## Dependency decisions

Every dependency needs a recorded reason and a considered alternative (`docs/claude/AGENTS_PLAN.md` → Universal Rules #5). Versions are pinned exactly — no carets — so installs are reproducible.

| Package                                                     | Added | Reason                                                                                                                                                                                                                                                                                                                        | Alternative considered                                                                                                                                                                                                    |
| ----------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next` `15.5.20` → `15.5.23`                                | P2    | Security patch: clears 8 high-severity advisories (App Router/Server Actions SSRF, cache confusion, DoS, endpoint disclosure). Patch-level, no API change.                                                                                                                                                                    | Staying on 15.5.20 — rejected, known exploitable advisories. Next 16 — rejected, breaking major outside V1 scope.                                                                                                         |
| `eslint`, `@eslint/js`                                      | P2    | The lint gate. `@eslint/js` is declared explicitly rather than relied on as a transitive of `eslint` (no phantom dependencies).                                                                                                                                                                                               | `next lint` — rejected by `CLAUDE.md` (deprecated, and it wraps ESLint anyway).                                                                                                                                           |
| `typescript-eslint`                                         | P2    | TS-aware parsing + rules; provides the `config()` helper used to compose the flat config.                                                                                                                                                                                                                                     | Hand-wiring `@typescript-eslint/parser` + plugin — rejected, more moving parts for the same result.                                                                                                                       |
| `@next/eslint-plugin-next`                                  | P2    | Next.js rules (`recommended` + `core-web-vitals`) via a **native flat-config export**.                                                                                                                                                                                                                                        | `eslint-config-next` — rejected: at 15.5.x it is legacy-eslintrc only (`@rushstack/eslint-patch`), so it would force the `FlatCompat`/`extends` bridge the plan forbids. See `docs/claude/TECHNICAL_ARCHITECTURE.md` §17. |
| `eslint-plugin-react`, `eslint-plugin-react-hooks`          | P2    | Rules of Hooks + React correctness. Declared explicitly because the `eslint-config-next` wrapper that used to bundle them is not used.                                                                                                                                                                                        | Relying on the wrapper — rejected, see above.                                                                                                                                                                             |
| `eslint-plugin-jsx-a11y`                                    | P2    | WCAG 2.2 AA is a hard V1 requirement (`CLAUDE.md` rule 12); this catches a class of violations at lint time.                                                                                                                                                                                                                  | Leaving a11y entirely to axe at QA — rejected, too late in the loop.                                                                                                                                                      |
| `eslint-plugin-import`, `eslint-import-resolver-typescript` | P2    | `import/no-restricted-paths` enforces module boundaries on resolved paths; the resolver teaches it the `@/*` alias.                                                                                                                                                                                                           | `no-restricted-imports` patterns alone — rejected, they match literal specifiers and miss relative reach-arounds (`../../Cart/components/X`).                                                                             |
| `eslint-config-prettier`                                    | P2    | Disables stylistic ESLint rules so they never fight Prettier. Loaded last.                                                                                                                                                                                                                                                    | Manually disabling rules — rejected, unmaintainable.                                                                                                                                                                      |
| `prettier`                                                  | P2    | The formatting gate (`format:check` in CI).                                                                                                                                                                                                                                                                                   | ESLint stylistic rules — rejected, `CLAUDE.md` specifies Prettier.                                                                                                                                                        |
| `next-intl`                                                 | P5    | Locale routing + translations. Native App Router support (works in both server and client components), locale-aware navigation helpers that preserve pathname and query, and ICU message formatting. Named as the choice in `CLAUDE.md`, `PROJECT_SPEC.md` §9 and `TECHNICAL_ARCHITECTURE.md` §12.                            | `next-i18next` — rejected, built for the Pages Router. Hand-rolled routing + a message map — rejected: it would reimplement locale-aware `Link`/`redirect`, middleware negotiation and ICU formatting with no upside.     |
| `styled-components`                                         | P3    | The locked V1 styling solution (`CLAUDE.md` rule 2, decision 2026-07-06). v6 ships its own TypeScript types, so `@types/styled-components` — named in T-010 — is deliberately **not** installed: it targets v5 and its `DefaultTheme` declaration would conflict with the module augmentation in `src/shared/theme/typed.ts`. | CSS Modules / Tailwind / vanilla-extract / Emotion — all rejected outright; the decision is locked and reopening it requires an escalation, not a swap.                                                                   |
| `zod`                                                       | P2    | Runtime env validation in `src/lib/env.ts`; already mandated by `CLAUDE.md` for complex form validation, so no new concept is introduced.                                                                                                                                                                                     | Hand-written env guards — rejected, no type inference and duplicated shape.                                                                                                                                               |

**Known accepted risk.** `npm audit` reports 3 remaining high-severity advisories — `postcss` and `sharp`, both transitive dependencies pinned inside Next.js itself and fixable only by upgrading to Next 16 (a breaking major, out of V1 scope). Assessed as low practical risk here: postcss processes only first-party CSS at build time, and sharp's libvips CVEs require untrusted image input, while V1 ships inline SVG placeholders with `images.remotePatterns: []`. To be re-evaluated at Phase 17.

## Environment variables

All client-exposed vars are prefixed `NEXT_PUBLIC_*`. Copy `.env.example` → `.env.local`. Authoritative reference: `docs/claude/TECHNICAL_ARCHITECTURE.md` §14. They will be validated at startup with Zod (`src/lib/env.ts`, T-006).

| Variable                        | Purpose                                               |
| ------------------------------- | ----------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`           | Backend API base URL (ignored while mock mode is on)  |
| `NEXT_PUBLIC_DEFAULT_LOCALE`    | Default locale (`en`)                                 |
| `NEXT_PUBLIC_SUPPORTED_LOCALES` | Comma-separated supported locales (`en,uk`)           |
| `NEXT_PUBLIC_SITE_URL`          | Canonical public site URL (SEO / sitemap / robots)    |
| `NEXT_PUBLIC_USE_MOCK_API`      | `true` → use the fixture data adapter (default in V1) |
| `NEXT_PUBLIC_IMAGE_CDN`         | Image CDN host (V2 photography; unused in V1)         |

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

| Doc                                     | Answers                                     |
| --------------------------------------- | ------------------------------------------- |
| `CLAUDE.md`                             | Operational one-pager (read first)          |
| `docs/claude/RELEASE_ROADMAP.md`        | Scope authority (V1 / V2 / V3 / backlog)    |
| `docs/claude/PROJECT_SPEC.md`           | Product requirements, NFRs, budgets         |
| `docs/claude/TECHNICAL_ARCHITECTURE.md` | Folder structure, API, store, i18n, theme   |
| `docs/claude/IMPLEMENTATION_PLAN.md`    | Phase order + acceptance criteria           |
| `docs/claude/TASK_BREAKDOWN.md`         | Atomic tasks with validation + dependencies |
