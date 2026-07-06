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

**Goal:** Create a new Next.js 14/15 project with TypeScript, App Router, `src/` directory, and ESLint disabled at scaffold (we'll configure manually).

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
- `.env.example` with the variables from `TECHNICAL_ARCHITECTURE.md` §14
- `README.md` (install, scripts, env vars, structure overview)

**Expected result**
- Editors auto-pick up `.editorconfig`.
- `.env.example` is the authoritative env reference.

**Validation**
- Files exist; content matches `TECHNICAL_ARCHITECTURE.md`.

**Dependencies:** T-001.

---

### T-003. Configure ESLint

**Goal:** Lint with Next.js + TS + accessibility + import-order + module-boundary rules.

**Files**
- `.eslintrc.cjs` extending `next/core-web-vitals`, `plugin:@typescript-eslint/recommended`, `plugin:import/recommended`, `plugin:import/typescript`, `plugin:jsx-a11y/recommended`, `plugin:react/recommended`, `plugin:react-hooks/recommended`, `prettier`.
- Add `import/no-restricted-paths` rule enforcing module boundaries.
- Add `no-restricted-imports` blocking `lodash` unless justified.
- Devdeps: `eslint`, `@typescript-eslint/*`, `eslint-plugin-import`, `eslint-import-resolver-typescript`, `eslint-plugin-jsx-a11y`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-config-prettier`.

**Expected result**
- `npm run lint` runs and passes on the scaffold.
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
    "lint": "next lint",
    "lint:fix": "next lint --fix",
    "typecheck": "tsc --noEmit",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest run",
    "test:watch": "vitest"
  }
  ```

**Validation**
- Each script runs (test can no-op until tests exist).

**Dependencies:** T-001, T-003, T-004.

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

### T-018. Integrate Ant Design SSR registry and ConfigProvider

**Goal:** AntD ready for use, with theme tokens aligned to design.

**Files**
- Dependencies: `antd`, `@ant-design/nextjs-registry`.
- `src/styles/AntdProvider.tsx` (or inline in layout) — `<AntdRegistry><ConfigProvider theme={antdToken}>{children}</ConfigProvider></AntdRegistry>`.
- `src/styles/antdToken.ts` — token mapping from theme.

**Validation**
- Place an AntD `Select` in a sandbox page; no FOUC.

**Dependencies:** T-013.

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

**Goal:** Locale-prefixed routing with default-as-needed and middleware.

**Files**
- Dependency: `next-intl`.
- `src/i18n/config.ts` — locales list, defaultLocale.
- `src/i18n/routing.ts` — `createSharedPathnamesNavigation`.
- `src/i18n/request.ts` — `getRequestConfig`.
- `src/middleware.ts` — `createMiddleware(routing)`; matcher excludes `_next`, `api`, assets.
- `src/i18n/messages/en.json`, `uk.json` (start with `app.title`).
- `next.config.mjs` plugin `createNextIntlPlugin`.

**Expected result**
- `/`, `/en`, `/uk` all resolve.
- Locale cookie set on switch.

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

### T-030. Add Axios + http instance + interceptors

**Goal:** Centralized HTTP client with normalized errors.

**Files**
- Dependency: `axios`.
- `src/api/http.ts`
- `src/api/interceptors/auth.interceptor.ts`
- `src/api/interceptors/error.interceptor.ts`
- `src/models/apiError.model.ts`

**Validation**
- A trivial request to a mock endpoint returns typed data; a 4xx returns a typed `ApiError`.

**Dependencies:** T-006.

---

### T-031. Create domain models

**Goal:** Type system for the app.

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

**Goal:** One class per domain.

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

### T-033. Add MSW + handlers + fixtures

**Goal:** Run UI against deterministic mock backend.

**Files**
- Dev dependency: `msw`.
- `src/mocks/handlers/*.ts` (products, auth, profile, cart, orders, dataLists)
- `src/mocks/browser.ts` + `src/mocks/server.ts`
- `src/api/__mocks__/*.json` (~20 products across 4 categories, 6 brands)
- Bootstrap MSW in a small client provider mounted in `src/app/[locale]/layout.tsx` and gated on `NEXT_PUBLIC_USE_MOCK_API`.

**Validation**
- Manual: hitting `ProductsAPI.getList()` from a sandbox page returns mocked products.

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

**Goal:** Persist selected slices to localStorage.

**Files**
- `src/store/middleware/persistence.ts` (cart + ui.theme initially)
- Wire into `makeStore`.

**Validation**
- Toggling `ui.theme` persists across reload.

**Dependencies:** T-040.

---

### T-042. Add `uiSlice`

**Goal:** Global UI state (drawer, theme placeholder, toast).

**Files**
- `src/modules/Layout/store/ui.slice.ts`
- Register in `rootReducer.ts`.
- Wire `useDrawer` to read/write `ui.drawerOpen`.

**Validation**
- Drawer behavior driven by Redux.

**Dependencies:** T-040, T-024.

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
- `src/pages/Home/index.tsx`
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

### T-061. Build FilterPanel and SortDropdown components

**Files**
- `src/modules/Products/components/FilterPanel/`
- `src/modules/Products/components/SortDropdown/`

**Validation**
- Updating filters updates URL with `router.replace`.

**Dependencies:** T-015, T-060.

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
- `src/pages/ProductsList/index.tsx`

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
- Add-to-cart dispatches to `cartSlice` (T-080) and opens MiniCart.

**Validation**
- Adding to cart updates counter in header.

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
- `src/modules/Cart/store/cart.slice.ts` (add, update, remove, clear, applyPromo)
- `src/modules/Cart/hooks/useCart.ts`, `useCartTotals.ts`
- `src/modules/Cart/helpers/totals.ts`

**Validation**
- Unit test totals math.

**Dependencies:** T-040, T-041.

---

### T-081. Build CartLine, CartSummary, MiniCart

**Files**
- `src/modules/Cart/components/CartLine/`
- `src/modules/Cart/components/CartSummary/`
- `src/modules/Cart/components/MiniCart/`

**Validation**
- Qty stepper accessible; remove button keyboard reachable.

**Dependencies:** T-014, T-016, T-080.

---

### T-082. Build CartFeature and `/cart` route

**Files**
- `src/modules/Cart/feature/CartFeature.tsx`
- `src/pages/Cart/index.tsx`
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
- Async thunks: `login`, `register`, `logout`, `loadSession`.

**Validation**
- 401 from API logs the user out automatically.

**Dependencies:** T-032, T-040.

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
- `src/pages/Login/`, `Register/`
- `UserMenu` shows login or user name + logout.

**Validation**
- Login → redirect to `next` param if present, otherwise `/`.

**Dependencies:** T-091.

---

## Phase K — Profile

### T-100. Build profileSlice and address management

**Files**
- `src/modules/Profile/store/profile.slice.ts`
- `src/modules/Profile/validation/profile.schema.ts`, `address.schema.ts`
- `src/modules/Profile/feature/ProfileFeature.tsx`

**Validation**
- Edit + save flows; optimistic UI corrected by server response.

**Dependencies:** T-090, T-032.

---

### T-101. Wire `/profile` route with server-side auth guard

**Files**
- `src/app/[locale]/profile/layout.tsx` calls `requireAuth()`.
- `src/app/[locale]/profile/page.tsx`
- `src/pages/Profile/index.tsx`

**Validation**
- Unauthenticated visits redirect to `/login?next=/profile`.

**Dependencies:** T-100, T-020.

---

### T-102. Build OrdersListFeature and `/profile/orders` route

**Files**
- `src/modules/Profile/feature/OrdersListFeature.tsx`
- `src/app/[locale]/profile/orders/page.tsx`
- `src/pages/ProfileOrders/index.tsx`

**Validation**
- Status badges localized; empty state with CTA.

**Dependencies:** T-101.

---

### T-103. Build OrderDetailFeature and `/profile/orders/[id]` route

**Files**
- `src/modules/Profile/feature/OrderDetailFeature.tsx`
- `src/app/[locale]/profile/orders/[id]/page.tsx`
- `src/pages/ProfileOrderDetail/index.tsx`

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
- `src/pages/Checkout/index.tsx`

**Validation**
- Place order → success route → order appears in `/profile/orders`.

**Dependencies:** T-110.

---

## Phase M — Search

### T-120. Build Search results page (reuses ProductsListFeature with `q`)

**Files**
- `src/app/[locale]/search/page.tsx`
- `src/pages/SearchProducts/index.tsx`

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
- Embed `<script type="application/ld+json">` in PDP and category pages.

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

### T-140. A11y audit

**Activities**
- Run `axe` on every route (manual or scripted).
- Fix any violations.

**Validation**
- Zero serious/critical issues.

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

## Dependencies summary (Mermaid)

```
T-001 → T-002, T-003, T-004, T-005, T-010, T-020, T-031
T-010 → T-011 → T-012 → T-013 → T-014 → {T-015, T-016, T-017, T-018}
T-013 → T-021 → T-022 → T-040 → T-041 → T-042
T-006 → T-030 → T-032; T-031 → T-032; T-032 → T-033
T-016/T-014/T-021 → T-023 → T-024, T-025 → T-026
T-026 → Home tasks (T-050..T-055)
T-050 → Listing (T-060..T-064) → Search (T-120, T-121)
T-050 → PDP (T-070..T-075)
T-080 → Cart (T-081, T-082) → Checkout (T-110, T-111)
T-090 → Profile (T-100..T-103)
All UI complete → QA (T-140..T-144)
```
