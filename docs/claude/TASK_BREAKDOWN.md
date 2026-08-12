# TASK_BREAKDOWN.md — Electronics Store

A flat list of atomic tasks small enough for one Claude Code session each. Tasks are numbered. Dependencies are listed by task number. A task is considered done only when its **Validation** command(s) pass.

**Universal validation commands** — run these whenever a task changes runnable code:

```bash
npm install               # only when package.json changed
npm run lint              # eslint
npm run typecheck         # tsc --noEmit
npm run format:check      # prettier --check
npm run build             # next build (when build-affecting)
npm run test              # vitest run (when tests exist for the area)
```

For tasks that only touch documentation, validation is "renders correctly in a markdown preview".

---

## Phase A — Project Setup & Tooling

### T-001. Initialize Next.js TypeScript app

**Goal:** Create a new Next.js 15+ (latest stable major, pinned) project with TypeScript, App Router, `src/` directory, and ESLint disabled at scaffold (we'll configure manually with flat config in T-003).

**Files to touch**
- `package.json`, `tsconfig.json`, `next.config.mjs`, `next-env.d.ts`, `.gitignore`
- `src/app/layout.tsx`, `src/app/page.tsx` (placeholders)

**Expected result**
- `npm run dev` serves a placeholder page on `localhost:3000`.
- `tsconfig.json` has `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `paths: { "@/*": ["src/*"] }`.

**Validation**
- `npm install && npm run dev` boots without error.
- `npm run build` succeeds on the placeholder.

**Dependencies:** none.

---

### T-002. Add `.editorconfig`, `.env.example`, `README.md`

**Goal:** Establish project conventions and entry-point documentation.

**Files**
- `.editorconfig` (2-space, LF, trim trailing whitespace, final newline)
- `.env.example` with the variables from `docs/claude/TECHNICAL_ARCHITECTURE.md` §14
- `README.md` (install, scripts, env vars, structure overview)

**Expected result**
- Editors auto-pick up `.editorconfig`.
- `.env.example` is the authoritative env reference.

**Validation**
- Files exist; content matches `docs/claude/TECHNICAL_ARCHITECTURE.md`.

**Dependencies:** T-001.

---

### T-003. Configure ESLint 9 (flat config)

**Goal:** Lint with Next.js + TS + accessibility + import-order + module-boundary rules via **ESLint 9 flat config**. No `next lint`, no `.eslintrc.*`.

**Files**
- `eslint.config.mjs` composing: `@next/eslint-plugin-next` (`configs.recommended` + `configs['core-web-vitals']`), `typescript-eslint` recommended, `eslint-plugin-react` + `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y` recommended, import rules, `eslint-config-prettier` (last).
- Add `import/no-restricted-paths` zones enforcing module boundaries. Zones match on **resolved paths**, so both `@/modules/Cart/components/X` and `../../Cart/components/X` are caught; `no-restricted-imports` patterns alone miss the relative spelling.
- Forbid: imports from `lodash`, `axios`, and `antd`; any `src/pages/**` path (composition layer is `src/views/`); imports from `docs/design/novatech/_ds/**`.
- Devdeps: `eslint`, `@eslint/js`, `typescript-eslint`, `@next/eslint-plugin-next`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-import`, `eslint-import-resolver-typescript`, `eslint-plugin-jsx-a11y`, `eslint-config-prettier`.

> **Decision 2026-08-12 (Phase 2):** the `eslint-config-next` wrapper is deliberately not used — at 15.5.x it ships only a legacy eslintrc config + `@rushstack/eslint-patch` with no native flat export, so using it would require the `FlatCompat`/`extends` bridge this task forbids. Rationale in `docs/claude/TECHNICAL_ARCHITECTURE.md` §17.

**Expected result**
- `npm run lint` (ESLint CLI) runs and passes on the scaffold.
- Module-boundary rule fires when a test import violates it.

**Validation**
- `npm run lint` (clean).

**Dependencies:** T-001.

---

### T-004. Configure Prettier

**Goal:** Consistent formatting.

**Files**
- `.prettierrc` (`{ "semi": true, "singleQuote": true, "trailingComma": "all", "printWidth": 100, "arrowParens": "always" }`)
- `.prettierignore` (`.next`, `node_modules`, `public`, build outputs)

**Expected result**
- Prettier formats consistently across editors.

**Validation**
- `npm run format:check` (clean).

**Dependencies:** T-001.

---

### T-005. Add npm scripts

**Goal:** Standardize how the project is built, linted, type-checked, and formatted.

**Files**
- `package.json` `scripts`:
  ```json
  {
    "dev": "next dev",
    "build": "next build",
    "start": "next start -p 3000",
    "lint": "eslint . --max-warnings=0",
    "lint:fix": "eslint . --fix",
    "typecheck": "tsc --noEmit",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui"
  }
  ```

**Validation**
- Each script runs (test/e2e can no-op until T-045/T-046 land).

**Dependencies:** T-001, T-003, T-004.

---

### T-007. Activate CI pipeline

**Goal:** CI runs the full validation gate on every push. `.github/workflows/ci.yml` already exists at the repo root (created 2026-07-06, self-skipping until `package.json` exists) — this task verifies it goes green once the app scaffold lands.

**Files**
- `.github/workflows/ci.yml` — jobs: install (npm ci), lint, typecheck, format:check, build, test. No deployment.

**Expected result**
- Every push runs lint / typecheck / format:check / build / test.
- CI fails when any gate fails.

**Validation**
- A push with a deliberate lint error fails CI; reverting it passes.

**Dependencies:** T-005.

---

### T-008. Keep CLAUDE.md in sync

**Goal:** `CLAUDE.md` (created 2026-07-06) is the condensed operational one-pager agents read first. Whenever a rule in the planning docs changes (module boundaries, scripts, scope, stack), update CLAUDE.md in the same change.

**Files**
- `CLAUDE.md`

**Validation**
- CLAUDE.md matches the current rules in the detailed docs (spot-check on each phase sign-off).

**Dependencies:** none (maintenance task, ongoing).

---

### T-006. Add Zod env validation

**Goal:** Fail-fast on missing/invalid env vars.

**Files**
- `src/lib/env.ts` — Zod schema reading `process.env`; export typed `env`.
- `next.config.mjs` — import `env` at startup so build fails when env is invalid.

**Expected result**
- Importing `env` anywhere returns typed values.
- Boot fails clearly when a required var is missing.

**Validation**
- `npm run build` succeeds with `.env.local` provided; fails without it (manual check).

**Dependencies:** T-002.

---

## Phase B — Styling & Theming Foundation

### T-010. Add styled-components, SWC config, and SSR registry

**Goal:** Enable styled-components with SSR streaming.

**Files**
- Dependencies: `styled-components`, `@types/styled-components`.
- `next.config.mjs`: `compiler: { styledComponents: { displayName: true, ssr: true } }`.
- `src/styles/registry.tsx` — `StyledComponentsRegistry`.

**Expected result**
- A page using styled-components SSRs without FOUC.

**Validation**
- `npm run build && npm run start`; hard reload `/` shows no FOUC.

**Dependencies:** T-001.

---

### T-011. Create theme file

**Goal:** Centralize design tokens.

**Files**
- `src/styles/theme.ts` (colors, typography, spacing, radii, shadows, breakpoints, z, transitions).
- `src/shared/theme/typed.ts` augments `DefaultTheme`.

**Expected result**
- Theme tokens autocomplete inside styled components.

**Validation**
- `npm run typecheck`.

**Dependencies:** T-010.

---

### T-012. Create GlobalStyle and base reset

**Goal:** Base reset + body styles, focus-visible, scrollbar polish.

**Files**
- `src/styles/GlobalStyle.ts`.

**Expected result**
- Reset applied site-wide; default body font-family from theme; visible focus on tab.

**Validation**
- `npm run lint`, `typecheck`.

**Dependencies:** T-011.

---

### T-013. Mount ThemeProvider + GlobalStyle + Registry in root layout

**Goal:** Wire SSR styling into the App Router root.

**Files**
- `src/app/layout.tsx`.

**Expected result**
- The placeholder page renders themed.

**Validation**
- `npm run build`.

**Dependencies:** T-010, T-011, T-012.

---

### T-014. Build design-system primitives — Button

**Goal:** Production-grade Button with variants, sizes, states.

**Files**
- `src/shared/ui/Button/{Button.tsx, Button.styles.ts, Button.types.ts, index.ts}`.

**Expected result**
- Variants: `primary | secondary | ghost | danger`.
- Sizes: `sm | md | lg`.
- States: default/hover/focus-visible/active/disabled/loading.
- A11y: `aria-busy` when loading; `aria-disabled` when disabled.

**Validation**
- `npm run lint`, `typecheck`, `build`.

**Dependencies:** T-013.

---

### T-015. Build design-system primitives — Input, Select, Textarea

**Goal:** Form primitives with consistent error/help states.

**Files**
- `src/shared/ui/Input/`, `Select/`, `Textarea/`.

**Expected result**
- Labelled inputs with associated `htmlFor`; error message under field; `aria-invalid` and `aria-describedby` wiring.

**Validation**
- `npm run lint`, `typecheck`, `build`.

**Dependencies:** T-014.

---

### T-016. Build design-system primitives — Card, Badge, Skeleton, Tag, Avatar

**Goal:** Visual primitives for catalog cards and badges.

**Files**
- `src/shared/ui/Card/`, `Badge/`, `Skeleton/`, `Tag/`, `Avatar/`.

**Validation**
- `npm run lint`, `typecheck`, `build`.

**Dependencies:** T-014.

---

### T-017. Build design-system primitives — Toast, Modal, Tooltip

**Goal:** Layered/overlayed primitives with proper focus handling.

**Files**
- `src/shared/ui/Toast/`, `Modal/`, `Tooltip/`.

**Expected result**
- Modal traps focus; ESC closes; portal-rendered.
- Tooltip uses ARIA `tooltip` role; appears on focus and hover.

**Validation**
- `npm run lint`, `typecheck`, `build`; manual keyboard test.

**Dependencies:** T-014.

---

### T-018. ~~Integrate Ant Design~~ — REMOVED (2026-07-06 reconciliation)

**Ant Design is not part of V1.** No `antd` dependency, no `AntdRegistry`, no `ConfigProvider`, no token mapping. The design uses fully custom primitives (T-014..T-017), native `<select>`s, and a custom Toast/Modal/Drawer. See `docs/claude/TECHNICAL_ARCHITECTURE.md` §10.3. AntD may be reconsidered in V2/V3 only for admin/dashboard/data-table/date-picker/upload surfaces, with Frontend Architect approval. The task number is retained so existing references stay resolvable; there is no work here.

---

## Phase C — Routing, Layout, i18n

### T-020. Create route constants and guards

**Goal:** Centralized typed routes; server-side auth guard.

**Files**
- `src/router/routes.ts` (`HOME`, `PRODUCTS`, `PRODUCT(slug)`, `CART`, `LOGIN`, etc.)
- `src/router/guards.ts` (`requireAuth()` using cookies via `next/headers`)
- `src/router/index.ts` (barrel)

**Validation**
- `npm run lint`, `typecheck`.

**Dependencies:** T-001.

---

### T-021. Install and configure next-intl

**Goal:** Locale-prefixed routing (`localePrefix: 'always'`) with the modern next-intl APIs.

**Files**
- Dependency: `next-intl`.
- `src/i18n/routing.ts` — `defineRouting({ locales: ['en', 'uk'], defaultLocale: 'en', localePrefix: 'always' })`.
- `src/i18n/navigation.ts` — `createNavigation(routing)` → `Link`, `useRouter`, `usePathname`, `redirect`.
- `src/i18n/request.ts` — `getRequestConfig`.
- `src/middleware.ts` — `createMiddleware(routing)`; matcher excludes `_next`, `api`, assets.
- `src/i18n/messages/en.json`, `uk.json` (start with `app.title`).
- `next.config.mjs` plugin `createNextIntlPlugin`.

**Expected result**
- `/en` and `/uk` resolve; `/` redirects to `/en`.
- Locale cookie set on switch; pathname + query params preserved.
- No deprecated APIs (`createSharedPathnamesNavigation` / `createLocalizedPathnamesNavigation`).

**Validation**
- `npm run build`; manual visit of `/uk`.

**Dependencies:** T-013.

---

### T-022. Move root content under `[locale]` segment

**Goal:** All app pages live under `/<locale>/...`.

**Files**
- `src/app/[locale]/layout.tsx` — server component; reads locale; sets `<html lang>`.
- `src/app/[locale]/page.tsx` (Home placeholder moved here)
- Remove the old `src/app/page.tsx` placeholder.
- `src/app/[locale]/loading.tsx`, `error.tsx`, `not-found.tsx` placeholders.

**Validation**
- Visiting `/en` renders Home; `/uk` renders Home in Ukrainian (placeholder strings).

**Dependencies:** T-021.

---

### T-023. Build Layout module shell — Header

**Goal:** Header with logo, primary nav, search input, language switcher, cart icon, user menu.

**Files**
- `src/modules/Layout/components/Header/{Header.tsx, Header.styles.ts, index.ts}`
- `src/modules/Layout/components/LanguageSwitcher/`
- `src/modules/Layout/components/UserMenu/`
- Translation keys: `layout.header.*`.

**Expected result**
- Responsive header; collapses to hamburger at < 1024px.
- Language switcher changes locale and persists cookie.

**Validation**
- `npm run lint`, `typecheck`, `build`; manual keyboard + responsive test.

**Dependencies:** T-014, T-017, T-021.

---

### T-024. Build Layout module shell — Drawer + mobile nav

**Goal:** Mobile drawer with primary nav, search, language switcher.

**Files**
- `src/modules/Layout/components/Drawer/`
- `src/modules/Layout/hooks/useDrawer.ts`

**Expected result**
- Drawer opens/closes; focus trapped; ESC closes; scroll locked.

**Validation**
- Manual keyboard + axe scan.

**Dependencies:** T-023.

---

### T-025. Build Layout module shell — Footer

**Goal:** Footer with sitemap links, locale switcher, social, legal.

**Files**
- `src/modules/Layout/components/Footer/`.

**Validation**
- `npm run lint`, `typecheck`, `build`.

**Dependencies:** T-023.

---

### T-026. Compose AppShell

**Goal:** Single component wiring Header + main + Footer.

**Files**
- `src/modules/Layout/feature/AppShell/{AppShell.tsx, AppShell.styles.ts, index.ts}`
- Mount in `src/app/[locale]/layout.tsx`.

**Validation**
- All routes show shell.

**Dependencies:** T-023, T-024, T-025.

---

## Phase D — API Layer & Mocks

### T-030. Add typed fetch wrapper (`apiFetch`)

**Goal:** Centralized HTTP client over **native `fetch`** with normalized errors. No Axios — native fetch keeps Next.js server-side caching/ISR/tags working and MSW v2 intercepts it natively (see `docs/claude/TECHNICAL_ARCHITECTURE.md` §5).

**Files**
- `src/api/http.ts` — `apiFetch<T>(path, options)`: base URL from validated env, query-param serialization, JSON body handling, auth-cookie attachment (server: `next/headers`; client: `document.cookie`), `next: { revalidate, tags }` pass-through, non-OK → `ApiError`.
- `src/api/apiError.ts` — `toApiError(res)`, `isApiError(e)`.
- `src/models/apiError.model.ts`

**Validation**
- A trivial request to a mock endpoint returns typed data; a 4xx returns a typed `ApiError`; unit tests cover happy + 4xx + network failure (via MSW once T-045 lands).

**Dependencies:** T-006.

---

### T-031. Create domain models

**Goal:** Type system for the app. `Money.amount` is **integer minor units (euro cents)** — all money math is integer math; formatting divides by 100 only at the display edge (`formatPrice(money, locale)`). `Currency = 'EUR'` in V1.

**Files**
- `src/models/products.model.ts`
- `src/models/cart.model.ts`
- `src/models/auth.model.ts`
- `src/models/profile.model.ts`
- `src/models/orders.model.ts`
- `src/models/dataLists.model.ts`
- `src/models/pagination.model.ts`
- `src/models/index.ts`

**Validation**
- `npm run typecheck`.

**Dependencies:** T-001.

---

### T-032. Create API classes

**Goal:** One class per domain. When `NEXT_PUBLIC_USE_MOCK_API=true`, each class delegates to the mock data adapter (T-033) instead of the network — call sites never know the difference.

**Files**
- `src/api/ProductsAPI.ts`
- `src/api/AuthAPI.ts`
- `src/api/ProfileAPI.ts`
- `src/api/DataListsAPI.ts`
- `src/api/CartAPI.ts`
- `src/api/OrdersAPI.ts`
- `src/api/index.ts`

**Validation**
- All methods are typed end-to-end; `npm run typecheck`.

**Dependencies:** T-030, T-031.

---

### T-033. Add fixtures + mock data adapter + mock session route

**Goal:** Deterministic mock backend that works in **server components, `generateMetadata`, sitemap generation, and builds** — a data adapter behind the API layer, not a network interceptor (see `docs/claude/TECHNICAL_ARCHITECTURE.md` §15).

**Files**
- `src/api/__mocks__/*.json` (~20 products across 4 categories, 6 brands, ~3 orders, 1 user)
- `src/mocks/adapter/*` — same method surface as the API classes; reads fixtures directly; latency simulation (200–800ms, dev only); per-endpoint failure toggles (incl. checkout declined-payment); real pagination/filter/sort over fixtures; deterministic (no `Date.now()`/`Math.random()` in bodies).
- `src/app/api/session/route.ts` — validates credentials against the fixture user and sets/clears the session cookie (HttpOnly, SameSite=Lax), so `requireAuth()` works in mock mode.

**Validation**
- `ProductsAPI.getList()` from a **server component** returns fixture products with `NEXT_PUBLIC_USE_MOCK_API=true`.
- Failure toggle makes the same call fail deterministically.
- Mock login sets a cookie the server guard can read.

**Dependencies:** T-032.

---

## Phase E — Store Setup

### T-040. Set up Redux Toolkit store

**Goal:** Typed, per-request store with provider.

**Files**
- Dependencies: `@reduxjs/toolkit`, `react-redux`.
- `src/store/store.ts` (makeStore factory)
- `src/store/rootReducer.ts`
- `src/store/hooks.ts`
- `src/store/providers/StoreProvider.tsx` (`'use client'`)
- Mount provider in `src/app/[locale]/layout.tsx`.

**Validation**
- A trivial slice toggles via dispatch and reads via selector.

**Dependencies:** T-022.

---

### T-041. Add persistence middleware

**Goal:** Persist the cart slice to localStorage (SSR-guarded). V1 persists **cart only**.

**Files**
- `src/store/middleware/persistence.ts` (cart)
- Wire into `makeStore`.

**Validation**
- Cart contents persist across reload; no SSR errors (guarded with `typeof window !== 'undefined'`).

**Dependencies:** T-040.

---

### T-042. Add `uiSlice`

**Goal:** Global UI state: `mobileMenuOpen`, `cartDrawerOpen`, `filterDrawerOpen`, `toast`. (V1 Redux is exactly `auth` + `cart` + `ui` — see `docs/claude/TECHNICAL_ARCHITECTURE.md` §6.1.)

**Files**
- `src/modules/Layout/store/ui.slice.ts`
- Register in `rootReducer.ts`.
- Wire `useDrawer` to read/write the drawer flags.

**Validation**
- Drawer behavior driven by Redux.

**Dependencies:** T-040, T-024.

---

## Phase E2 — Testing Infrastructure

Stood up **before** any feature module begins (per `docs/claude/AGENTS_PLAN.md` orchestration), so every feature phase ships tests alongside.

### T-045. Set up Vitest + RTL + jest-dom

**Goal:** Unit/component test rig.

**Files**
- Dev dependencies: `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`.
- `vitest.config.ts` (jsdom, `@/*` alias, setup file, coverage config)
- `src/test/setup.ts` (jest-dom matchers, MSW server lifecycle)
- `src/test/render.tsx` (render helper wrapping ThemeProvider + StoreProvider + NextIntlClientProvider)
- `src/test/factories.ts` (typed factories reusing `src/api/__mocks__/` fixtures)

**Validation**
- `npm run test` runs a passing example unit + component test.

**Dependencies:** T-040, T-033.

---

### T-046. Set up MSW v2 for tests

**Goal:** HTTP-level mocking for Vitest (and browser flows where needed). Runtime dev mocking is the adapter (T-033); MSW is the **test** tool.

**Files**
- Dev dependency: `msw`.
- `src/mocks/handlers/*.ts` (products, auth, profile, cart, orders, dataLists — reusing the same fixtures as the adapter so responses never drift)
- `src/mocks/server.ts` (msw/node for Vitest), `src/mocks/browser.ts` (worker, for browser-side test flows)

**Validation**
- A Vitest test exercises `apiFetch` happy + 4xx + network-failure paths through MSW.

**Dependencies:** T-045, T-030.

---

### T-047. Set up Playwright E2E

**Goal:** E2E rig against the dev server in mock mode.

**Files**
- Dev dependencies: `@playwright/test`, `@axe-core/playwright`.
- `playwright.config.ts` (chromium project, `webServer` booting `next dev` with `NEXT_PUBLIC_USE_MOCK_API=true`, `tests/e2e/` folder)
- `tests/e2e/a11y.ts` — shared `expectNoA11yViolations(page)` helper (zero serious/critical axe violations; a11y is a hard V1 requirement per `docs/claude/PROJECT_SPEC.md` §11)
- `tests/e2e/smoke.spec.ts` (asserts `/en` renders without console errors and passes the axe check)

**Validation**
- `npm run test:e2e` passes the smoke spec locally, including the axe assertion.

**Dependencies:** T-045.

---

## Phase F — Home Page

### T-050. Add product card primitive

**Goal:** Reusable card used on Home and Listing.

**Files**
- `src/modules/Products/components/ProductCard/{ProductCard.tsx, ProductCard.styles.ts, index.ts}`

**Expected result**
- Image, title, brand, price, original-price strike-through, badges, rating.
- `next/image` with `sizes`.
- Hover/focus styles; whole card is a link with proper a11y.

**Validation**
- Renders correctly in all themes/breakpoints.

**Dependencies:** T-016.

---

### T-051. Build Home — Hero

**Files**
- `src/modules/Home/components/Hero/`
- Translation keys `home.hero.*`.

**Expected result**
- Hero image marked `priority`; CTA navigates to listing.

**Validation**
- LCP not regressed.

**Dependencies:** T-026.

---

### T-052. Build Home — FeaturedCategories

**Files**
- `src/modules/Home/components/FeaturedCategories/`
- Uses `DataListsAPI.getCategories()`.

**Validation**
- Loading skeleton + empty + error states.

**Dependencies:** T-033, T-050.

---

### T-053. Build Home — NewArrivals

**Files**
- `src/modules/Home/components/NewArrivals/`
- Uses `ProductsAPI.getList({ sort: 'newest', pageSize: 8 })`.

**Validation**
- Same as T-052.

**Dependencies:** T-033, T-050.

---

### T-054. Build Home — PromoBanner

**Files**
- `src/modules/Home/components/PromoBanner/`.

**Validation**
- Responsive; no CLS.

**Dependencies:** T-026.

---

### T-055. Compose HomeFeature + HomePage + route

**Files**
- `src/modules/Home/feature/HomeFeature.tsx`
- `src/views/Home/index.tsx`
- `src/app/[locale]/page.tsx` (thin wrapper)

**Validation**
- `npm run build`; manual lighthouse run on `/en` ≥ 90 perf.

**Dependencies:** T-051..T-054.

---

## Phase G — Product Listing

### T-060. Add filters + sorting URL hook

**Files**
- `src/modules/Products/hooks/useProductFilters.ts`
- `src/modules/Products/helpers/parseSearchParams.ts`
- Zod schema for filter params.

**Validation**
- Round-trip URL → state → URL preserves all fields.

**Dependencies:** T-031.

---

### T-061. Build FilterPanel, FilterDrawer, ActiveFilterChips, SortDropdown

**Files**
- `src/modules/Products/components/FilterPanel/` (desktop sticky sidebar)
- `src/modules/Products/components/FilterDrawer/` (mobile bottom sheet: 82% max-height, chip toggles, sticky Clear/Show-results footer with live count, focus trap + Escape + scroll lock)
- `src/modules/Products/components/ActiveFilterChips/` (dismissible pills + "Clear all")
- `src/modules/Products/components/SortDropdown/` (native `<select>` — do not replace with a custom listbox)

**Validation**
- Updating filters updates URL with `router.replace` (`scroll: false`); page resets to 1 on filter change.
- Drawer chips rehydrate from the URL on open.

**Dependencies:** T-015, T-017, T-060.

---

### T-062. Build Pagination component

**Files**
- `src/modules/Products/components/Pagination/`

**Validation**
- Keyboard accessible; aria-current on active page.

**Dependencies:** T-014.

---

### T-063. Build ProductsListFeature and FiltersFeature

**Files**
- `src/modules/Products/feature/ProductsListFeature.tsx`
- `src/modules/Products/feature/FiltersFeature/`

**Validation**
- Empty, loading, error states all render.

**Dependencies:** T-050, T-061, T-062.

---

### T-064. Wire `/products` route

**Files**
- `src/app/[locale]/products/page.tsx`, `loading.tsx`, `error.tsx`
- `src/views/ProductsList/index.tsx`

**Validation**
- Filter changes don't reload page; URL stays canonical.

**Dependencies:** T-063.

---

## Phase H — Product Details

### T-070. Build ProductGallery

**Files**
- `src/modules/Products/components/ProductGallery/`

**Validation**
- Keyboard arrows switch images; thumbnails clickable; zoom optional.

**Dependencies:** T-016.

---

### T-071. Build SpecsTable, PriceTag, AddToCartBar

**Files**
- `src/modules/Products/components/SpecsTable/`
- `src/modules/Products/components/PriceTag/`
- `src/modules/Products/components/AddToCartBar/` (sticky mobile)

**Validation**
- AddToCartBar sticky on mobile; respects safe area.

**Dependencies:** T-014, T-016.

---

### T-072. Build Breadcrumbs in PagesCommon

**Files**
- `src/modules/PagesCommon/components/Breadcrumbs/`

**Validation**
- BreadcrumbList JSON-LD validated.

**Dependencies:** T-016.

---

### T-073. Build RelatedProducts

**Files**
- `src/modules/Products/components/RelatedProducts/`

**Validation**
- Uses `ProductsAPI.getRelated(id)`; loading/error states.

**Dependencies:** T-050.

---

### T-074. Build ProductDetailsFeature

**Files**
- `src/modules/Products/feature/ProductDetailsFeature.tsx`
- `src/modules/Products/components/ColorSwatch/` — swatch row (gold ring on selected; hidden when the product has one color); selection is local state and carries onto the cart line.
- `src/modules/Products/components/ProductTabs/` — Overview / Specifications / In the box (WAI-ARIA tabs pattern, keyboard arrows).
- Add-to-cart dispatches to `cartSlice` (T-080) and shows the toast confirmation (the drawer does **not** auto-open — see `docs/claude/design/INTERACTION_SPEC.md` §1/§20).

**Validation**
- Adding to cart updates counter in header; selected color appears in the cart line payload.
- Tabs keyboard-navigable with correct ARIA roles.

**Dependencies:** T-070..T-073, T-080.

---

### T-075. Wire `/products/[slug]` route + metadata + JSON-LD

**Files**
- `src/app/[locale]/products/[slug]/page.tsx`
- `generateMetadata` builds title/description/OG.
- `src/lib/seo.ts` `productJsonLd()`.

**Validation**
- 404 for unknown slug; metadata correct in view-source.

**Dependencies:** T-074.

---

## Phase I — Cart

### T-080. Build cartSlice and cart hooks

**Files**
- `src/modules/Cart/store/cart.slice.ts` (add, update, remove, clear — lines keyed by `{productId, color}`; **no promo code in V1**)
- `src/modules/Cart/hooks/useCart.ts`, `useCartTotals.ts` (memoized selectors — totals derived, never stored)
- `src/modules/Cart/helpers/totals.ts` — pure **integer minor-unit** math; shipping: 900 cents when subtotal < 50000 cents, else free.

**Validation**
- Unit test totals math (line totals, subtotal, shipping threshold boundary at exactly €500, decrement-to-zero removal).

**Dependencies:** T-040, T-041.

---

### T-081. Build CartLine, CartSummary, CartDrawer

**Files**
- `src/modules/Cart/components/CartLine/`
- `src/modules/Cart/components/CartSummary/` (no promo input in V1)
- `src/modules/Cart/components/CartDrawer/` — right slide-in overlay (400px desktop / full-width mobile): focus trap, Escape closes, scroll lock, focus returns to trigger; empty-state variant.

**Validation**
- Qty stepper accessible; remove button keyboard reachable; drawer a11y (dialog role, focus trap) passes axe.

**Dependencies:** T-014, T-016, T-017, T-080.

---

### T-082. Build CartFeature and `/cart` route

**Files**
- `src/modules/Cart/feature/CartFeature.tsx`
- `src/views/Cart/index.tsx`
- `src/app/[locale]/cart/page.tsx`
- Empty/loading/error states.

**Validation**
- Reload preserves cart; empty state CTA navigates to listing.

**Dependencies:** T-081.

---

## Phase J — Auth

### T-090. Build authSlice + thunks

**Files**
- `src/modules/Auth/store/auth.slice.ts`
- Async thunks: `login`, `register`, `logout`, `loadSession` — login/register/logout go through the `/api/session` route handler (T-033) so the session cookie is set/cleared server-side.

**Validation**
- 401 from API logs the user out automatically.
- After mock login, `requireAuth()` (server-side) sees the session cookie.

**Dependencies:** T-032, T-033, T-040.

---

### T-091. Build LoginForm + RegisterForm with Zod

**Files**
- `src/modules/Auth/validation/login.schema.ts`, `register.schema.ts`
- `src/modules/Auth/feature/LoginFeature.tsx`, `RegisterFeature.tsx`
- Dependencies: `react-hook-form`, `@hookform/resolvers`, `zod`.

**Validation**
- Field + non-field errors surface correctly.

**Dependencies:** T-015, T-090.

---

### T-092. Wire `/login`, `/register` routes + UserMenu

**Files**
- `src/app/[locale]/login/page.tsx`, `register/page.tsx`
- `src/views/Login/`, `Register/`
- `UserMenu` shows login or user name + logout.

**Validation**
- Login → redirect to `next` param if present, otherwise `/`.

**Dependencies:** T-091.

---

## Phase K — Profile

### T-100. Build profile feature (hooks-based — no Redux slice)

**Files**
- `src/modules/Profile/hooks/useProfile.ts` — fetches via `ProfileAPI`, mutates, refetches; profile data is server/API state, not Redux (see `docs/claude/TECHNICAL_ARCHITECTURE.md` §6.1).
- `src/modules/Profile/validation/profile.schema.ts`, `address.schema.ts`
- `src/modules/Profile/feature/ProfileFeature.tsx`

**Scope guard (V1):** view + edit the **default address only**. No add/delete, no "add address" tile, no Wishlist tab (all V2 — `docs/claude/RELEASE_ROADMAP.md` §6.5).

**Validation**
- Edit + save flows; server response is authoritative after save.

**Dependencies:** T-090, T-032.

---

### T-101. Wire `/profile` route with server-side auth guard

**Files**
- `src/app/[locale]/profile/layout.tsx` calls `requireAuth()`.
- `src/app/[locale]/profile/page.tsx`
- `src/views/Profile/index.tsx`

**Validation**
- Unauthenticated visits redirect to `/login?next=/profile`.

**Dependencies:** T-100, T-020.

---

### T-102. Build OrdersListFeature and `/profile/orders` route

**Files**
- `src/modules/Profile/feature/OrdersListFeature.tsx`
- `src/app/[locale]/profile/orders/page.tsx`
- `src/views/ProfileOrders/index.tsx`

**Validation**
- Status badges localized; empty state with CTA; **no Reorder/"Buy again" button** (V2).

**Dependencies:** T-101.

---

### T-103. Build OrderDetailFeature and `/profile/orders/[id]` route

**Files**
- `src/modules/Profile/feature/OrderDetailFeature.tsx`
- `src/app/[locale]/profile/orders/[id]/page.tsx`
- `src/views/ProfileOrderDetail/index.tsx`

**Validation**
- 404 for unknown order id; tracking number rendered if present.

**Dependencies:** T-102.

---

## Phase L — Checkout

### T-110. Build Stepper + ShippingStep + PaymentStep + ReviewStep

**Files**
- `src/modules/Cart/feature/CheckoutFeature/{CheckoutFeature.tsx, Stepper.tsx, ShippingStep.tsx, PaymentStep.tsx, ReviewStep.tsx}`
- `src/modules/Cart/validation/shipping.schema.ts`, `payment.schema.ts`

**Validation**
- Back/next preserves data; can't advance with invalid step.

**Dependencies:** T-080, T-091.

---

### T-111. Wire `/checkout` + success route

**Files**
- `src/app/[locale]/checkout/page.tsx` (auth-guarded)
- `src/app/[locale]/checkout/success/[orderId]/page.tsx`
- `src/views/Checkout/index.tsx`

**Validation**
- Place order → success route → order appears in `/profile/orders`.

**Dependencies:** T-110.

---

## Phase M — Search

### T-120. Build Search results page (reuses ProductsListFeature with `q`)

**Files**
- `src/app/[locale]/search/page.tsx`
- `src/views/SearchProducts/index.tsx`

**Validation**
- Empty results state shows suggestions; URL canonical.

**Dependencies:** T-063.

---

### T-121. Wire header search input → `/search?q=...`

**Files**
- Update `Header` search to submit on Enter and navigate.

**Validation**
- Manual keyboard test.

**Dependencies:** T-120.

---

### T-122. Build search typeahead suggestions

**Goal:** Client-side typeahead in the header search (V1 scope — `docs/claude/RELEASE_ROADMAP.md` §1.2, `docs/claude/design/INTERACTION_SPEC.md` §5).

**Files**
- `src/modules/Layout/components/SearchSuggestions/` — dropdown of up to 5 matches (product tile, name, category, price).
- Debounce 300 ms idle before matching; IME-safe (wait for `compositionend`).
- Keystrokes stay in local state — never in URL or Redux.
- `onMouseDown` selection navigates to the PDP and clears the query; blur closes; Escape clears + closes.

**Validation**
- Component test: suggestions appear after debounce, not per keystroke; blur hides; mousedown navigates.
- E2E: type → suggestions → click → PDP.

**Dependencies:** T-121, T-033.

---

## Phase N — SEO & Public Pages

### T-130. Implement `sitemap.ts` and `robots.ts`

**Files**
- `src/app/sitemap.ts` (locales × static routes + product slugs from API)
- `src/app/robots.ts` (allow in prod, disallow in preview)

**Validation**
- `/sitemap.xml` and `/robots.txt` serve correctly.

**Dependencies:** T-032, T-022.

---

### T-131. Add JSON-LD helpers and integrate on PDP + Listing

**Files**
- `src/lib/seo.ts` — `productJsonLd()`, `breadcrumbJsonLd()`.
- Embed `<script type="application/ld+json">` in PDP and listing pages.

**Validation**
- Validate at https://search.google.com/test/rich-results.

**Dependencies:** T-075.

---

### T-132. Per-page metadata (title, description, OG, alternates)

**Files**
- `generateMetadata` per route.

**Validation**
- View-source on each public route shows expected tags.

**Dependencies:** T-022.

---

## Phase O — QA & Final Validation

### T-140. A11y audit — verifies a HARD V1 requirement (WCAG 2.2 AA)

Accessibility cannot be deferred from V1 (`docs/claude/PROJECT_SPEC.md` §11, decision 2026-07-06). Serious issues found here are blockers, never carried forward.

**Activities**
- Run `axe` (via `@axe-core/playwright`) on every route.
- Manual **keyboard-only** walkthrough of: header navigation, search/typeahead, product filters (desktop sidebar + mobile drawer), mobile menu, cart drawer, checkout forms, auth forms, profile/account navigation.
- Verify every overlay (cart drawer, mobile menu, filter drawer, modals, dropdown menus): focus trap, Escape closes, focus returns to trigger, scroll lock; no keyboard traps anywhere.
- Screen-reader smoke pass (VoiceOver): landmarks/headings, form errors announced via `aria-describedby`/`aria-live`, toasts announced, icon-only buttons named, cart badge labelled with count.
- Contrast sweep (AA: ≥4.5:1 body, ≥3:1 large/UI) — pay attention to the lightest muted greys flagged in `docs/claude/design/DESIGN_IMPLEMENTATION_BRIEF.md` §6.
- Verify `prefers-reduced-motion`, `<html lang>` per locale, and color-never-alone (status pills, rating stars).
- Fix all violations.

**Validation**
- Zero serious/critical axe issues; every keyboard flow above completable without a mouse.

**Dependencies:** all UI tasks complete.

---

### T-141. Performance audit

**Activities**
- Lighthouse CI on Home, Listing, PDP, Cart on mobile preset.
- Fix LCP, CLS, TBT regressions.

**Validation**
- ≥ 90 on perf/a11y/SEO/best-practices.

**Dependencies:** T-140.

---

### T-142. Responsive QA across breakpoints

**Activities**
- Walk the app at 360, 768, 1024, 1440 widths in Chrome devtools.
- Check both locales for length-driven layout drift.

**Validation**
- No overflow, clipping, or unreadable text.

**Dependencies:** T-140.

---

### T-143. Cross-browser smoke test

**Activities**
- Chrome, Safari, Firefox, Edge desktop.
- iOS Safari, Chrome Android emulated.

**Validation**
- No console errors; flows complete.

**Dependencies:** T-141, T-142.

---

### T-144. Final build validation

**Activities**
- Fresh clone → `npm install` → `lint` → `typecheck` → `format:check` → `build` → `start`.
- Manual smoke test all main flows.

**Validation**
- All commands clean; production server serves all routes.

**Dependencies:** all prior phases.

---

## Dependencies summary

```
T-001 → T-002, T-003, T-004, T-005, T-010, T-020, T-031
T-005 → T-007 (CI)
T-010 → T-011 → T-012 → T-013 → T-014 → {T-015, T-016, T-017}   (T-018 removed — no AntD in V1)
T-013 → T-021 → T-022 → T-040 → T-041 → T-042
T-006 → T-030 → T-032; T-031 → T-032; T-032 → T-033 (adapter + fixtures + session route)
T-033/T-040 → T-045 (Vitest/RTL) → T-046 (MSW for tests), T-047 (Playwright)
T-016/T-014/T-021 → T-023 → T-024, T-025 → T-026
T-026 → Home tasks (T-050..T-055)
T-050 → Listing (T-060..T-064) → Search (T-120, T-121, T-122)
T-050 → PDP (T-070..T-075)
T-080 → Cart (T-081, T-082) → Checkout (T-110, T-111)
T-090 → Profile (T-100..T-103)
All UI complete → QA (T-140..T-144)
```
