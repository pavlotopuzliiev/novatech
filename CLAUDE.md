# CLAUDE.md — NovaTech Store (operational one-pager)

Read this first, every session. Detailed rules live in the linked docs; if anything here seems to conflict with them, raise it — scope disputes resolve to `docs/RELEASE_ROADMAP.md`, architecture disputes to `TECHNICAL_ARCHITECTURE.md`.

## What this project is

A premium dark-first e-commerce demo store ("NovaTech", electronics) — Next.js 15+ App Router, TypeScript strict, styled-components, Redux Toolkit, next-intl (`en`/`uk`), running entirely on mock data in V1. No code exists yet; implementation follows `IMPLEMENTATION_PLAN.md` phases and `TASK_BREAKDOWN.md` tasks.

## V1 scope (roadmap is the authority — `docs/RELEASE_ROADMAP.md`)

**In:** Home · product listing with URL-driven filters/sort/pagination · search page + header typeahead (5 matches, 300ms debounce) · PDP (gallery, color swatches, tabs, related) · cart drawer + cart page (localStorage persistence, €9 shipping under €500) · checkout stepper with mocked payment + declined path · email/password mock auth (session cookie via `/api/session` route handler) · profile (view/edit info, **default address only**) · order history + detail · EN/UK at parity · EUR only · all loading/empty/error states · mock data adapter + fixtures · tests for critical flows.

**Absent from the V1 DOM (do not render, even disabled):** wishlist hearts/tab · promo code input · social sign-in buttons · Buy Now · add-address tile / multi-address CRUD · Reorder/"Buy again". Also out: real payments/backend/OAuth, multi-currency, `/categories/[slug]` pages.

## Hard rules

1. **Routing vs composition:** `src/app/` is routing only; page compositions live in **`src/views/`**. Never create `src/pages/` — Next.js would treat it as the Pages Router.
2. **Theme tokens only** — no hardcoded colors/spacing/typography/shadows/radii/breakpoints. Tokens come from `docs/design/DESIGN_TOKENS.md` (NovaTech values, **not** the stale casinoshka DS in `docs/design/novatech/_ds/` — never import from there). Gold appears once per view (checkout CTA).
3. **i18n only** for user-facing text — `useTranslations`/`getTranslations`; every key added to **every** locale file (`__TODO__` placeholder allowed temporarily, never at QA). Locale routing: `localePrefix: 'always'` via next-intl `defineRouting` + `createNavigation`.
4. **No Ant Design in V1.** Custom primitives in `src/shared/ui/` only; native `<select>`s.
5. **No Axios.** The API layer is a typed `fetch` wrapper (`src/api/http.ts` → `apiFetch`); errors normalize to `ApiError`.
6. **No direct API calls in visual components** — server components load data in `page.tsx`; client components go through feature hooks or Redux thunks.
7. **Redux is exactly three slices:** `auth`, `cart`, `ui`. Filters/search/sort/pagination live in the **URL** (`useProductFilters`). Profile/orders/reference data are server/API state via hooks — no new slices without written justification + Devil's Advocate review.
8. **Money is integer minor units (cents)** — integer math everywhere; `Intl.NumberFormat(locale)` divides by 100 at the display edge. EUR only.
9. **Mocking:** runtime mock mode (`NEXT_PUBLIC_USE_MOCK_API=true`) uses the fixture-reading **adapter** in `src/mocks/adapter/` (works in RSC/build); **MSW is for tests**.
10. Module boundaries: import other modules only via their `index.ts` barrel; no cross-module reach-arounds; modules never import from `src/views/`.
11. No `any` / `@ts-ignore` / eslint-disable without a `// reason:` comment. Every data-fetching screen has loading + empty + error states. WCAG 2.1 AA.

## Validation gates (all must pass before any change is "done")

```bash
npm run lint          # eslint . --max-warnings=0  (ESLint 9 flat config — never `next lint`)
npm run typecheck     # tsc --noEmit
npm run format:check  # prettier --check .
npm run build         # next build
npm run test          # vitest run
npm run test:e2e      # playwright test — additionally, when a UI flow changed
```

## Process

- Normal phases: **Track A** — implement + co-located tests in one pass → one combined review (code-review + devil's-advocate + i18n checklists) → QA at phase boundary.
- High-risk phases (**Track B**, full ceremony per `docs/process/FEATURE_DELIVERY_WORKFLOW.md`): design-system foundation, i18n/routing, auth/session, cart, checkout.
- **Escalation cap: 3 genuine fix attempts** per blocker, then stop and file an Escalation Report (`FEATURE_DELIVERY_WORKFLOW.md` §10) instead of a 4th try.
- User-visible defects are blockers and can never be downgraded or carried forward.
- New dependencies need Frontend Architect approval (reason + alternatives).
- Handoffs/approvals are recorded in `docs/reviews/REVIEW_LOG.md`.

## Detailed docs

| Doc | What it answers |
| --- | --- |
| `docs/RELEASE_ROADMAP.md` | **Scope authority** — what's V1/V2/V3/backlog |
| `PROJECT_SPEC.md` | Product requirements, NFRs, SEO/a11y/perf budgets |
| `TECHNICAL_ARCHITECTURE.md` | Folder structure, API layer, store, i18n, mocks, theme shape |
| `IMPLEMENTATION_PLAN.md` | Phase order, acceptance criteria per phase |
| `TASK_BREAKDOWN.md` | Atomic tasks with validation + dependencies |
| `AGENTS_PLAN.md` | Agent roles, allowed files, blocker rules, review tracks |
| `docs/design/DESIGN_TOKENS.md` | Exact NovaTech token values |
| `docs/design/DESIGN_IMPLEMENTATION_BRIEF.md` | Screens, components, design risks |
| `docs/design/INTERACTION_SPEC.md` | Behavior contract per interaction + test matrix |
| `docs/process/FEATURE_DELIVERY_WORKFLOW.md` | Track B full ceremony, statuses, DoR/DoD, escalation format |
