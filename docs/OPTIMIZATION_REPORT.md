# OPTIMIZATION_REPORT.md — Pre-Phase-1 Reconciliation Pass

**Date:** 2026-07-06
**Scope:** documentation, planning, workflow, and repo setup only. No production code, no Next.js scaffold, no Phase 1 work.
**Reviewable as a git diff:** the repo was initialized with a baseline commit of the docs *before* this pass, so `git diff <baseline>..HEAD` shows every reconciliation change.

---

## 1. What was optimized

| # | Change | Why |
| - | ------ | --- |
| 1 | **`src/pages/` → `src/views/`** across all docs | `src/pages/` would be interpreted as the Pages Router alongside `src/app/`, exposing provider-less routes (e.g. `/Cart`) and breaking `next build` on barrel files. ESLint rule added to Phase 2/T-003 to forbid the path forever. |
| 2 | **PROJECT_SPEC.md reconciled with RELEASE_ROADMAP.md** | The spec still required V1 features the roadmap had descoped (promo code, multi-address CRUD, guest checkout, attribute facets). The roadmap is now named as scope authority in the spec's header; §6 and §13 list the V1-removed set explicitly. |
| 3 | **Agent required-reading fixed + context optimized** | `AGENTS_PLAN.md` Universal Rule 1 previously omitted the roadmap and design docs — agents following the rules verbatim would have implemented descoped features from the stale spec. Now: read `CLAUDE.md` first (condensed one-pager), then the docs relevant to the work. |
| 4 | **Root `CLAUDE.md` created** | One-page operational summary: scope, 11 hard rules, validation gates, two-track process, doc map. Cuts per-agent context cost from ~190KB of docs to one page + targeted deep-dives. |
| 5 | **Ant Design removed from V1** | The design needs fully custom NovaTech primitives, native `<select>`s, and custom Toast/Modal/Drawer — AntD had no remaining use case and threatened the 200KB initial-JS budget. Removed from TECHNICAL_ARCHITECTURE (§1, §10.3), IMPLEMENTATION_PLAN (Phase 3), TASK_BREAKDOWN (T-018 struck), AGENTS_PLAN (Design System Agent), roadmap deps. Reconsider only in V2/V3 for admin/data-table/date-picker surfaces, with Architect approval. |
| 6 | **Axios replaced with a typed fetch wrapper (`apiFetch`)** | Final recommendation: **replace — applied.** Next.js instruments only native `fetch` for server-side caching/ISR/tag invalidation; Axios would have silently voided the "RSC + ISR" strategy the spec promises. MSW v2 intercepts fetch natively; one less dependency. Docs updated consistently: TECHNICAL_ARCHITECTURE §5 (full rewrite with wrapper sketch), AGENTS_PLAN (API/Data Layer Agent), TASK_BREAKDOWN (T-030), roadmap §1.4/§3.2, IMPLEMENTATION_PLAN Phase 6. ESLint forbids `axios` imports. No half-Axios references remain. |
| 7 | **MSW strategy made App-Router-practical** | Runtime mocking is now a **mock data adapter** (`src/mocks/adapter/`) behind the API layer, reading fixtures directly — works in server components, `generateMetadata`, `sitemap.ts`, and builds, where browser MSW cannot reach. **MSW v2 is the test tool** (Vitest node server + browser worker), reusing the same fixtures so responses never drift. Mock auth goes through a `/api/session` route handler that sets the session cookie server-side, so `requireAuth()` works identically in mock and real modes. Roadmap risk #7 (MSW bootstrap timing) is thereby resolved. |
| 8 | **Redux trimmed to `auth` + `cart` + `ui`** | Removed planned `productsFilters` (URL is the source of truth — no mirror), `dataLists` (RSC props/fetch), and `profile` (server/API data via hooks) slices. Documented as "deliberately not Redux" in TECHNICAL_ARCHITECTURE §6.1 with a reintroduction gate (written justification + Devil's Advocate review). |
| 9 | **Tooling modernized** | Next.js 15+ (pinned major); ESLint 9 flat config (`eslint.config.mjs`); `next lint` removed everywhere; scripts use the ESLint CLI (`eslint . --max-warnings=0`) and the full test-script set (`test:coverage`, `test:e2e`, `test:e2e:ui`). |
| 10 | **i18n inconsistencies resolved** | One strategy everywhere: **`localePrefix: 'always'`** (`/en/...`, `/uk/...`; `/` redirects to `/en`), pathname + query preserved on switch, modern APIs only (`defineRouting` + `createNavigation`; deprecated `create*PathnamesNavigation` banned). Money: **integer minor units (cents)**, integer math, `Intl.NumberFormat(locale)` at the display edge. Currency: EUR only in V1 — `en` → `€1,199`, `uk` → `1 199 €`. |
| 11 | **TASK_BREAKDOWN gaps filled** | New: T-007 (CI), T-008 (CLAUDE.md upkeep), T-045 (Vitest/RTL/jest-dom), T-046 (MSW for tests), T-047 (Playwright), T-122 (search typeahead). Rewritten: T-003 (flat config), T-005 (scripts), T-018 (struck — AntD), T-021 (next-intl modern APIs), T-030 (fetch wrapper), T-031 (integer money), T-033 (adapter + fixtures + session route), T-061 (+FilterDrawer, ActiveFilterChips), T-074 (+ColorSwatch, ProductTabs, toast-not-drawer), T-080/T-081 (no promo, CartDrawer, integer totals), T-090 (session route), T-100 (hooks, default-address-only), T-102 (no Reorder). Dependencies summary updated. IMPLEMENTATION_PLAN gained **Phase 7.5 — Testing Infrastructure**. |
| 12 | **Workflow simplified — two tracks** | **Track A (default):** implement + co-located tests in one pass → one combined review (Code Review + Devil's Advocate + i18n checklists, single report) → QA at phase boundary. **Track B (full ceremony, mandatory):** design-system foundation, i18n/routing, auth/session, cart, checkout. Kept intact on both tracks: blocker rules, 3-attempt escalation cap, i18n hard blockers, Testing Agent ownership of E2E + conventions, Devil's Advocate review, QA final approval, identical validation gates. Any reviewer can escalate A→B; downgrading B needs Architect + QA sign-off. |
| 13 | **Git + CI** | `git init` (branch `main`), `.gitignore` (.DS_Store, .idea, node_modules, .next, coverage, playwright-report, test-results, .env*.local, …), baseline commit before edits, `.github/workflows/ci.yml` (lint/typecheck/format:check/build/test; self-skips until `package.json` exists so docs-only pushes stay green; no deployment). |
| 14 | **Scope decision: `/categories/[slug]` dropped from V1** | The design has seven screens and no category landing page; the roadmap's V1 catalog scoping is the `?cat=` filter on `/products`. The route was in the spec's page table but had no task, no design, and no test coverage — moved to V2 explicitly. |

## 2. Files changed

- `PROJECT_SPEC.md` — scope-authority header; pages table (categories route removed; always-prefix locales); flows (guest checkout removed, typeahead now V1); §6 catalog/PDP/cart/checkout/auth/profile aligned to roadmap; §6.9/§12.2 AntD→custom Toast; §9 i18n (always-prefix, EUR-only, integer money); §13 rewritten as full V1-exclusion list.
- `TECHNICAL_ARCHITECTURE.md` — §1 Next 15+/no-AntD trade-offs + styled-components maintenance-mode note; §2/§3 `src/views/` + tree updates (adapter, test dirs, CI, CLAUDE.md, eslint.config.mjs); §5 rewritten (fetch wrapper + adapter delegation); §6 three slices + "deliberately not Redux" list; §7 state-ownership rules; §8 integer `Money`, `Product.colors/inBox`, `CartItem.color`, design-aligned `ProductListParams`; §10.3 no-AntD; §11 theme synced to NovaTech tokens; §12 `defineRouting`/`createNavigation`, always-prefix; §13 error table; §15 rewritten mock strategy; §16 session-cookie contract; §17 tooling baseline + scripts.
- `IMPLEMENTATION_PLAN.md` — Phases 1–3, 5–7 updated per the above; new **Phase 7.5 Testing Infrastructure**; Phases 8–15 `src/views/`, swatches/tabs, cart drawer + integer money, session cookie, default-address-only, typeahead.
- `TASK_BREAKDOWN.md` — see change #11 above.
- `AGENTS_PLAN.md` — Universal Rule 1 (reading list + CLAUDE.md); Architect file list (flat config, CLAUDE.md, ci.yml); Design System (no AntD, gold-once-per-view); API/Data (fetch wrapper, adapter, session route); Store (three slices); Feature Module (`src/views/`, Track A/B test ownership + handoffs, V1-removed DOM check); Testing + Product/BA track roles; Devil's Advocate checklist; Orchestration rewritten around the two tracks.
- `docs/RELEASE_ROADMAP.md` — deps (fetch wrapper, adapter, no AntD, Next 15+); §7.1 marked done; risk #7 resolved; MSW wording precise where it was mechanism-specific.
- `docs/process/FEATURE_DELIVERY_WORKFLOW.md` — two-track banner in §1 (doc now defines Track B; Track A defined in AGENTS_PLAN).
- `docs/design/DESIGN_IMPLEMENTATION_BRIEF.md` — §8 open questions resolved (wishlist→V2, social sign-in + Buy Now removed from V1 DOM).
- `docs/design/INTERACTION_SPEC.md` — V1-scope banner; §17/§22 marked V2; §21 social buttons absent from V1 DOM; §27 coverage table adjusted.
- `docs/design/DESIGN_TOKENS.md` — §10 currency decision recorded (locale-based Intl, minor-units at display edge).

## 3. Files created

- `CLAUDE.md` — condensed operational one-pager (read-first for every agent/session).
- `.gitignore`
- `.github/workflows/ci.yml` — lint/typecheck/format/build/test on push+PR; self-skipping until Phase 1.
- `docs/OPTIMIZATION_REPORT.md` — this report.
- Git repository itself (`git init`, branch `main`, baseline commit + reconciliation commit).

## 4. Decisions made

1. **Replace Axios with `apiFetch`** (recommendation applied; rationale in §1.6 above; docs fully consistent).
2. **Runtime mock = data adapter; MSW = tests only**, with `/api/session` route handler for mock auth cookies.
3. **Redux = `auth` + `cart` + `ui` exactly.**
4. **`localePrefix: 'always'`** for both locales.
5. **Money = integer minor units (cents), EUR-only V1**; `en` `€1,199` / `uk` `1 199 €`.
6. **No Ant Design in V1.**
7. **`src/views/` is the composition layer; `src/pages/` is banned by lint.**
8. **`/categories/[slug]` deferred to V2**; V1 categories via `?cat=` on `/products`.
9. **Two-track review process** with the five high-risk phases locked to full ceremony.
10. **Next.js 15+ / ESLint 9 flat config / ESLint CLI scripts.**

## 5. Stack changes — recommended but NOT applied

- **styled-components** is in maintenance mode and client-only (every styled component forces `'use client'`), which is in tension with the RSC-first performance strategy. ✅ **Decision closed 2026-07-06 (see Addendum): styled-components is LOCKED for V1.** It will not be replaced with CSS Modules, Tailwind, vanilla-extract, Emotion, or anything else, and the question is not reopened unless styled-components becomes a real implementation blocker (escalation per `FEATURE_DELIVERY_WORKFLOW.md` §10). The RSC/perf trade-off is accepted and controlled via careful server/client boundaries, small client islands, no Ant Design, no unnecessary client state, and the strict bundle/perf budgets in `PROJECT_SPEC.md` §7.
- **Redux Toolkit itself** was left in place (vs. a lighter Zustand or React context) — with only three slices the difference is small, and RTK is the documented team standard. No action needed.

## 6. Remaining risks

1. **styled-components / RSC tension** — decision now locked (Addendum); the residual risk is bundle/hydration weight, mitigated by client-island discipline and the perf budgets enforced at Phase 16. No longer an open decision.
2. **`eslint-config-next` flat-config integration** — Phase 2 should verify the exact import shape against the pinned Next version; the ecosystem shifted between ESLint 8 and 9.
3. **Adapter/MSW fixture drift** — mitigated by sharing fixtures (`src/api/__mocks__/`), but tests should assert parity for at least one endpoint.
4. **Ukrainian string length (15–30% longer)** — unchanged risk; responsive QA in both locales at Phase 16.
5. **Design prototype still shows V2 affordances** — module agents must build from the roadmap-filtered scope, not the prototype verbatim; the combined review's V1-removed DOM check is the guard.
6. **CI is untested until Phase 1** — the workflow self-skips today; T-007 verifies it goes green once `package.json` lands.

## 7. Ready for Phase 1?

**Yes.** All contradictions found in the review are resolved; scope, stack, folder structure, mock strategy, state strategy, i18n strategy, money model, tooling, process tracks, git, and CI are internally consistent across all ten documents plus CLAUDE.md. No open decisions block scaffolding.

**Exact next prompt to start Phase 1** (after your explicit approval):

```
Start Phase 1 of IMPLEMENTATION_PLAN.md: scaffold the Next.js 15 + TypeScript app
per T-001 and T-002 in TASK_BREAKDOWN.md. Follow CLAUDE.md rules. Do not start
Phase 2 until Phase 1 validation commands pass (npm run dev boots, npm run build
succeeds, strict tsconfig with @/* alias verified).
```

---

## Addendum — final decisions applied 2026-07-06 (post-report)

### A. styled-components locked for V1

- styled-components is the **mandatory** styling solution for all of V1. It is not to be replaced or supplemented with CSS Modules, Tailwind, vanilla-extract, Emotion, or any other solution.
- The decision is reopened **only** if styled-components becomes a real implementation blocker, via the escalation process (`FEATURE_DELIVERY_WORKFLOW.md` §10) — not via preference or drive-by proposals. The Architect's dependency gate rejects alternative styling libraries outright.
- The RSC/performance trade-off is accepted and controlled through: careful server/client boundaries, small client islands, no Ant Design, no unnecessary client state, and the strict bundle/perf budgets in `PROJECT_SPEC.md` §7.
- Recorded in: `CLAUDE.md` (hard rule 2), `TECHNICAL_ARCHITECTURE.md` §1 + §10 banner, `AGENTS_PLAN.md` (Architect approval gates + Design System Agent hard rules).

### B. Accessibility is a hard V1 requirement — WCAG 2.2 AA

- Target upgraded from WCAG 2.1 AA to **WCAG 2.2 AA**. Accessibility is not optional and cannot be deferred from V1.
- QA / Review and Devil's Advocate treat serious accessibility issues as **blockers**. No phase can be approved if: core flows are not keyboard accessible; screen-reader basics are broken; or focus management is broken in any drawer, modal, menu, filter, cart, or checkout surface.
- Full requirement set (semantics, keyboard/focus, forms, feedback, contrast, reduced motion, `lang`, touch targets, disabled states, alt behavior) rewritten in `PROJECT_SPEC.md` §11.
- Testing strategy extended: `@axe-core/playwright` in the E2E rig from Phase 7.5/T-047 (shared zero-serious/critical helper), keyboard-only E2E for critical flows, and a mandatory manual keyboard-only QA pass over header nav, search/typeahead, filters, mobile menu, cart drawer, checkout forms, auth forms, and profile navigation (T-140, Phase 16).
- Recorded in: `PROJECT_SPEC.md` §11, `CLAUDE.md` (hard rule 12), `AGENTS_PLAN.md` (QA hard rules + checklist, Devil's Advocate severity + checks, Testing Agent scope + checklist, Blocker Rules a11y floor), `IMPLEMENTATION_PLAN.md` (Phase 7.5 + Phase 16), `TASK_BREAKDOWN.md` (T-047 + T-140), `docs/RELEASE_ROADMAP.md` (§1.2 + feature #66), `docs/process/FEATURE_DELIVERY_WORKFLOW.md` (Definition of Done).
