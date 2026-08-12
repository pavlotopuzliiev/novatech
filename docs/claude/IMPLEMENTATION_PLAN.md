# IMPLEMENTATION_PLAN.md — Electronics Store

A phased, sequenced plan. Each phase has a clear goal, the files it touches, acceptance criteria, and risks to mitigate. Phases must be completed in order — later phases assume the foundations laid by earlier ones.

A phase is considered done when all acceptance criteria pass **and** `npm run lint`, `npm run typecheck`, `npm run format:check`, and `npm run build` (if applicable) all succeed.

---

## Phase 1 — Project Setup

**Goal:** Bootstrap a Next.js 15+ (latest stable major) + TypeScript project with strict configuration and path aliases.

**Files / folders to create or modify**
- `package.json`
- `tsconfig.json` (strict, `@/*` path alias)
- `next.config.mjs` (compiler.styledComponents, image domains)
- `.gitignore`
- `.editorconfig`
- `.env.example`
- `README.md`
- `src/app/layout.tsx` (placeholder root layout)
- `src/app/page.tsx` (placeholder home)

**Acceptance criteria**
- `npm run dev` starts and a placeholder page renders at `/`.
- TypeScript strict mode is enabled (`strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`).
- `@/*` resolves to `src/*` in both ts and webpack.
- Project builds: `npm run build`.

**Risks / things to verify**
- Use Node 20 LTS or higher.
- `next` major version pinned in `package.json` (avoid breaking minor jumps).
- `compiler.styledComponents` flag enabled now to avoid retro-fitting later.

---

## Phase 2 — Tooling Setup (ESLint, Prettier, EditorConfig)

**Goal:** Enforce consistent style and catch issues early. ESLint 9 **flat config** — no `next lint`, no `.eslintrc.*`.

**Files**
- `eslint.config.mjs` — flat config composing: `@next/eslint-plugin-next` (`configs.recommended` + `configs['core-web-vitals']`), `typescript-eslint` recommended, `eslint-plugin-react` + `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y` recommended, import rules, `eslint-config-prettier` (last). See the 2026-08-12 decision in `docs/claude/TECHNICAL_ARCHITECTURE.md` §17 for why the `eslint-config-next` wrapper is not used.
- ESLint custom rules:
  - `import/no-restricted-paths` zones — forbid imports into `src/modules/*/components|feature|hooks|helpers|store|validation/*` from outside the module (only via `index.ts`), and forbid modules importing `src/views/`. Zones match on **resolved paths**, so both `@/modules/Cart/components/X` and `../../Cart/components/X` are caught; `no-restricted-imports` patterns match literal specifiers and miss the relative spelling, so they are not an equivalent alternative here (resolved 2026-08-12).
  - `no-restricted-imports` — forbid `lodash` (native alternatives), `axios` (the API layer wraps native `fetch`), and `antd` (no Ant Design in V1); forbid `src/pages/**` entirely (the composition layer is `src/views/`); forbid imports from `docs/design/novatech/_ds/**`.
- `package.json` scripts: `"lint": "eslint . --max-warnings=0"`, `"lint:fix": "eslint . --fix"`.
- `.prettierrc`, `.prettierignore`
- `.vscode/settings.json`, `.vscode/extensions.json` (recommended extensions)
- (optional) `lint-staged` + `husky` pre-commit running `lint --fix` + `format`.
- `.github/workflows/ci.yml` already exists at the repo root — verify it goes green once `package.json` lands.

**Acceptance criteria**
- `npm run lint` passes on the empty project (via ESLint CLI, not `next lint`).
- `npm run format:check` passes.
- CI workflow runs the full gate set on push and passes.
- Saving a file in VS Code auto-formats it with Prettier.

**Risks**
- Next.js rules must come from a native flat-config export; do not mix legacy `extends` / `FlatCompat` syntax into `eslint.config.mjs`. (Resolved 2026-08-12: `@next/eslint-plugin-next` provides one, the `eslint-config-next` wrapper does not.)
- Keep `eslint-config-prettier` last so formatting rules never fight Prettier.

---

## Phase 3 — Theme, Global Styles, styled-components SSR

**Goal:** Make the styling foundation production-ready with SSR support and a typed theme.

**Files**
- `src/styles/theme.ts`
- `src/styles/GlobalStyle.ts`
- `src/styles/registry.tsx` (StyledComponentsRegistry)
- `src/shared/theme/typed.ts` (module augmentation)
- `src/app/layout.tsx` (wrap children in registry + ThemeProvider + GlobalStyle)
- `src/shared/ui/Button/`, `Input/`, `Card/`, `Badge/`, `Skeleton/`, `Tooltip/` (primitive design-system components)
- `src/lib/env.ts` (Zod-validated env reading)

**Acceptance criteria**
- A demo page using a styled `Button` renders without FOUC on hard refresh.
- Theme values are accessible and typed inside `styled.div`/`styled.button` callbacks.
- `theme.ts` values match `docs/claude/design/DESIGN_TOKENS.md` (NovaTech), not the stale casinoshka DS.

**Risks**
- SSR mismatch warning if the registry is misconfigured.
- Forgetting transient props (`$variant`) causes invalid DOM attribute warnings.
- Accidentally porting casino-tinted DS values instead of the prototype's NovaTech values.

---

## Phase 4 — Layout (Shell, Header, Footer, Drawer)

> **Execution order changed 2026-08-12 — Phase 5 (i18n) runs BEFORE Phase 4 (Layout).**
> Phase 4's file list mounts `src/app/[locale]/layout.tsx` and an `IntlProvider`, both of which
> Phase 5 creates, and its Header/Footer/Drawer are dense with user-facing text that
> `CLAUDE.md` rule 3 forbids hardcoding. Building Layout first would mean knowingly writing
> rule-3 violations and reworking them a phase later. `TASK_BREAKDOWN.md`'s dependency graph
> already encodes the correct order (`T-021 → T-022 → T-023`); this block was the stale one.
> Phase numbers are retained so existing references keep resolving.
>
> Also decided for this phase (2026-08-12): the shared overlay a11y machinery
> (`useFocusTrap`, `useScrollLock`, `useEscapeKey`) lives in `src/shared/hooks/` so Layout's
> Drawer, Products' FilterDrawer and Cart's CartDrawer can each use it without importing one
> another. **Drawer only** — `Toast` moves to Phase 7 where the `ui.toast` slice that owns its
> state exists, and `Modal` is deferred until a named V1 consumer appears.

**Goal:** Build the global app shell that wraps every page.

**Files**
- `src/modules/Layout/components/Header/{Header.tsx, Header.styles.ts, index.ts}`
- `src/modules/Layout/components/Footer/`
- `src/modules/Layout/components/Drawer/`
- `src/modules/Layout/components/LanguageSwitcher/` (built complete here — the i18n foundation already exists, since Phase 5 runs first)
- `src/modules/Layout/components/UserMenu/`
- `src/modules/Layout/feature/AppShell/`
- `src/shared/components/Container.tsx`
- `src/shared/hooks/useMediaQuery.ts`, `useScrollDirection.ts`
- `src/app/[locale]/layout.tsx` (mounts AppShell + StoreProvider + IntlProvider)
- `src/router/routes.ts` (route constants used in Header nav)

**Acceptance criteria**
- Layout renders on all routes.
- Mobile drawer opens/closes; focus is trapped inside; ESC closes; scroll is locked.
- Header is responsive; nav collapses to drawer at < 1024px.
- Sticky header behaves correctly when scrolling.

**Risks**
- Hydration mismatches when `useMediaQuery` returns different values server/client → use a stable initial value and update on mount.
- Avoid `position: fixed` z-index conflicts with future modals.

---

## Phase 5 — i18n (next-intl wiring)

> **Runs BEFORE Phase 4 (decided 2026-08-12)** — see the annotation on the Phase 4 block for
> why. Consequently the two Layout bullets below (*"Replace static strings in Layout
> components"*, *"Hook `LanguageSwitcher` to the `createNavigation` router"*) and the
> acceptance criterion *"All Layout strings are translation-driven"* **move to Phase 4**: no
> Layout component exists during this phase, so they cannot be satisfied here. Phase 4 builds
> those components against the i18n foundation this phase lands, with no wiring step deferred
> back.

**Goal:** Locale-prefixed routing, middleware, and translation files.

**Files**
- `src/i18n/routing.ts` — `defineRouting({ locales: ['en', 'uk'], defaultLocale: 'en', localePrefix: 'always' })`
- `src/i18n/navigation.ts` — `createNavigation(routing)`
- `src/i18n/request.ts`
- `src/middleware.ts` (createMiddleware(routing))
- `src/i18n/messages/en.json`, `uk.json`
- Wire `<NextIntlClientProvider>` into `src/app/[locale]/layout.tsx`
- Replace static strings in Layout components with `useTranslations()` keys
- Hook `LanguageSwitcher` to the `createNavigation` router

**Acceptance criteria**
- `/en/...` and `/uk/...` both work; `/` redirects to `/en` (`localePrefix: 'always'`).
- Switching languages preserves the current pathname **and query params**.
- All Layout strings are translation-driven.
- `NEXT_LOCALE` cookie is set when switching.
- No deprecated next-intl APIs (`create*PathnamesNavigation`).

**Risks**
- Middleware matcher includes static assets accidentally — exclude `_next`, `api`, files with `.` in name.
- Hydration mismatch if the server and client resolve different locales — never read browser language client-side as the source of truth.

---

## Phase 6 — API Layer & Mock Data Adapter

**Goal:** A single, typed entry point for all backend interactions, with a mock mode that works in server components, `generateMetadata`, sitemap generation, and builds.

**Files**
- `src/api/http.ts` (`apiFetch` — typed wrapper over native `fetch`; auth attachment + `ApiError` normalization inside; supports `next: { revalidate, tags }`)
- `src/api/apiError.ts` (`toApiError`, `isApiError`)
- `src/api/AuthAPI.ts`
- `src/api/ProductsAPI.ts`
- `src/api/ProfileAPI.ts`
- `src/api/DataListsAPI.ts`
- `src/api/CartAPI.ts`
- `src/api/OrdersAPI.ts`
- `src/api/index.ts`
- `src/models/*` (all model files; `Money.amount` = integer minor units)
- `src/api/__mocks__/*.json` (fixtures: ~20 products across categories, brands, ~3 orders, 1 user)
- `src/mocks/adapter/*` (mock data adapter reading fixtures directly; latency simulation + failure toggles; used by API classes when `NEXT_PUBLIC_USE_MOCK_API=true`)
- `src/app/api/session/route.ts` (route handler that sets/clears the mock session cookie — see `docs/claude/TECHNICAL_ARCHITECTURE.md` §15.3/§16)

**Acceptance criteria**
- API classes return typed promises and throw normalized `ApiError`.
- A demo call from a **server component** succeeds and returns fixture data (via the adapter — no network, no MSW).
- A demo call from a client component succeeds and returns fixture data.
- Adapter failure toggle makes an endpoint fail deterministically (exercises error states).
- Token from the session cookie is attached to outgoing requests in real mode.

**Risks**
- Fixture/adapter drift vs future MSW handlers — MSW handlers (Phase 7.5) must reuse the same fixtures.
- Cookies in server components must be read via `next/headers`, not `document.cookie`.
- Do not import the adapter into client bundles when mock mode is off — gate with the env flag so tree-shaking removes it.

---

## Phase 7 — Redux Store Setup

**Goal:** Per-request store, typed hooks, persisted slices.

**Files**
- `src/store/store.ts` (makeStore factory)
- `src/store/rootReducer.ts`
- `src/store/hooks.ts`
- `src/store/middleware/persistence.ts` (cart only, SSR-guarded)
- `src/store/middleware/logger.ts` (dev only)
- `src/store/providers/StoreProvider.tsx` ('use client')
- Mount `<StoreProvider>` in `src/app/[locale]/layout.tsx`
- Stub slices (`uiSlice` minimal) — V1 ships exactly three slices: `auth`, `cart`, `ui` (see `docs/claude/TECHNICAL_ARCHITECTURE.md` §6.1)

**Acceptance criteria**
- Store available throughout the app; typed `useAppSelector`/`useAppDispatch` work.
- HMR doesn't reset state in dev.
- A simple `ui.drawerOpen` toggle through Redux works end-to-end.

**Risks**
- Using a singleton store breaks SSR isolation. Always use a per-request factory.
- Persistence middleware running on the server — guard with `typeof window !== 'undefined'`.

---

## Phase 7.5 — Testing Infrastructure

**Goal:** Stand up the full test rig **before** any feature module begins, so every feature phase ships its tests alongside (per `docs/claude/AGENTS_PLAN.md` orchestration).

**Files**
- `vitest.config.ts` (jsdom environment, path alias, setup file)
- `src/test/setup.ts` (`@testing-library/jest-dom`, MSW server lifecycle)
- `src/test/render.tsx` (render helper wrapping ThemeProvider + StoreProvider + NextIntlClientProvider)
- `src/test/factories.ts` (typed fixture factories reusing `src/api/__mocks__/`)
- `src/mocks/handlers/*` (MSW v2 handlers per endpoint, reusing the Phase 6 fixtures)
- `src/mocks/server.ts` (msw/node for Vitest), `src/mocks/browser.ts` (worker for browser-side test flows)
- `playwright.config.ts` (chromium project, dev-server integration, `tests/e2e/` folder)
- `@axe-core/playwright` wired in with a shared `expectNoA11yViolations(page)` helper (a11y is a hard V1 requirement — `docs/claude/PROJECT_SPEC.md` §11)
- `tests/e2e/smoke.spec.ts` (boots the app, asserts `/en` renders + passes the axe check)
- `package.json` test scripts (`test`, `test:watch`, `test:coverage`, `test:e2e`, `test:e2e:ui`)

**Acceptance criteria**
- `npm run test` runs a passing example unit + component test.
- MSW handlers intercept `apiFetch` calls in a Vitest test (happy + 4xx + network failure).
- `npm run test:e2e` boots the dev server and passes the smoke spec.
- CI runs unit tests on push.

**Risks**
- MSW v2 + Vitest setup order (server.listen in setup, reset between tests).
- Playwright needs the dev server with `NEXT_PUBLIC_USE_MOCK_API=true`.

---

## Phase 8 — Home Page

**Goal:** Land an impressive, fast home page.

**Files**
- `src/app/[locale]/page.tsx` (server component, fetches data, renders `<HomePage/>`)
- `src/views/Home/index.tsx` (composition)
- `src/modules/Home/components/Hero/`
- `src/modules/Home/components/FeaturedCategories/`
- `src/modules/Home/components/NewArrivals/`
- `src/modules/Home/components/PromoBanner/`
- `src/modules/Home/feature/HomeFeature.tsx`
- `src/modules/Products/components/ProductCard/`
- Translation keys for home in `en.json` / `uk.json`

**Acceptance criteria**
- All home sections render with mock data.
- Above-the-fold hero LCP is ≤ 2.5s on simulated 4G.
- Responsive across mobile/tablet/desktop/wide.
- All images use `next/image` with sizes and width/height set.

**Risks**
- Hero video/large image LCP — prefer optimized poster + lazy video, mark hero image `priority`.
- Mixing client and server components — keep interactive bits (carousels, hover effects) in small client islands.

---

## Phase 9 — Product Listing

**Goal:** Catalog with filters, sorting, and pagination — URL-driven.

**Files**
- `src/app/[locale]/products/page.tsx` (server, reads searchParams)
- `src/app/[locale]/products/loading.tsx`, `error.tsx`
- `src/views/ProductsList/index.tsx`
- `src/modules/Products/feature/ProductsListFeature.tsx`
- `src/modules/Products/feature/FiltersFeature/`
- `src/modules/Products/components/FilterPanel/`, `SortDropdown/`, `Pagination/`
- `src/modules/Products/hooks/useProductFilters.ts` (URL is the single source of truth — no Redux slice/mirror)
- `src/modules/Products/helpers/parseSearchParams.ts`
- `src/modules/Products/components/FilterDrawer/` (mobile bottom sheet), `ActiveFilterChips/`
- `src/modules/PagesCommon/components/EmptyState/`

**Acceptance criteria**
- Changing filters updates the URL; URL is the source of truth.
- Reload preserves filter state.
- Empty/loading/error states all render correctly.
- Skeletons appear during route transitions.
- Pagination keyboard-accessible.
- Mobile filter drawer (bottom sheet): focus trap, Escape closes, scroll lock, live results count.

**Risks**
- Filter changes triggering full page reload — use `router.replace({ search })` with `scroll: false`.
- Page number must reset to 1 on any filter change.

---

## Phase 10 — Product Details (PDP)

**Goal:** Rich product detail with gallery, specs, and add-to-cart.

**Files**
- `src/app/[locale]/products/[slug]/page.tsx` (server)
- `src/views/Product/index.tsx`
- `src/modules/Products/feature/ProductDetailsFeature.tsx`
- `src/modules/Products/components/ProductGallery/`
- `src/modules/Products/components/SpecsTable/`
- `src/modules/Products/components/PriceTag/`
- `src/modules/Products/components/AddToCartBar/` (mobile sticky)
- `src/modules/Products/components/ColorSwatch/` (local state; selection carries onto the cart line)
- `src/modules/Products/components/ProductTabs/` (Overview / Specifications / In the box — ARIA tabs pattern)
- `src/modules/Products/components/RelatedProducts/`
- `src/modules/PagesCommon/components/Breadcrumbs/`
- `src/lib/seo.ts` (Product JSON-LD helpers)
- `generateMetadata` on PDP route for title, description, OG image
- `notFound()` when product missing

**Acceptance criteria**
- PDP renders with all sections (gallery, price, swatches, quantity, tabs, related).
- Color swatch selection updates the label and the add-to-cart payload; row hidden when only one color.
- Add-to-cart updates Redux cart + shows toast confirmation.
- Gallery is keyboard-accessible; thumbnails switch main image.
- JSON-LD validates against schema.org Product.
- 404 returned for unknown slug.

**Risks**
- SSR vs client interactivity boundary — keep gallery (client) inside a small island; specs (server) stay static.
- Skeleton sizes must match final layout to avoid CLS.

---

## Phase 11 — Cart

**Goal:** Cart UI plus persistence and totals.

**Files**
- `src/app/[locale]/cart/page.tsx`
- `src/views/Cart/index.tsx`
- `src/modules/Cart/feature/CartFeature.tsx`
- `src/modules/Cart/components/CartLine/`, `CartSummary/`, `CartDrawer/` (right slide-in overlay)
- `src/modules/Cart/store/cart.slice.ts`
- `src/modules/Cart/hooks/useCart.ts`, `useCartTotals.ts`
- `src/modules/Cart/helpers/totals.ts` (integer minor-unit math; shipping: 900 cents when subtotal < 50000, else 0)
- `src/modules/PagesCommon/components/EmptyState` reused for empty cart

**Acceptance criteria**
- Add/update/remove flows work; lines keyed by `{productId, color}`.
- Totals recompute correctly (line totals + shipping threshold) — pure integer math, unit-tested.
- Cart persists across full page reload (SSR-safe rehydration).
- Empty state renders with CTA.
- Cart drawer: opens from header cart button (add-to-cart shows a toast, not auto-open); focus trap, Escape closes, scroll lock, focus returns to trigger.

**Risks**
- Hydration mismatch when reading from localStorage on first render — render an empty cart on the server and rehydrate on mount (badge renders only after client mount).
- Money is integer minor units everywhere (`docs/claude/TECHNICAL_ARCHITECTURE.md` §8) — never divide before the display edge.

---

## Phase 12 — Auth (Login + Register)

**Goal:** Authentication forms wired to API and Redux.

**Files**
- `src/app/[locale]/login/page.tsx`, `register/page.tsx`
- `src/views/Login/`, `Register/`
- `src/modules/Auth/feature/LoginFeature.tsx`, `RegisterFeature.tsx`
- `src/modules/Auth/validation/login.schema.ts`, `register.schema.ts`
- `src/modules/Auth/store/auth.slice.ts`
- `src/modules/Auth/hooks/useAuth.ts`
- `src/router/guards.ts` (server-side `requireAuth()`)
- Header user menu wired to login/logout

**Acceptance criteria**
- Login + register forms validate via Zod with translated messages.
- Submitting calls API and updates Redux on success.
- Failed login surfaces both field-level and banner errors.
- Logout clears the store and the session cookie.
- `next` query param after login redirects back to the original page.

**Risks**
- Session cookie is set by the `/api/session` route handler (HttpOnly, SameSite=Lax) — see `docs/claude/TECHNICAL_ARCHITECTURE.md` §15.3/§16. No localStorage token storage.
- Race condition: in-flight requests after logout should be cancelled or ignored.

---

## Phase 13 — Profile

**Goal:** Authenticated profile, addresses, orders.

**Files**
- `src/app/[locale]/profile/layout.tsx` (server guard via `requireAuth()`)
- `src/app/[locale]/profile/page.tsx`
- `src/app/[locale]/profile/orders/page.tsx`
- `src/app/[locale]/profile/orders/[id]/page.tsx`
- `src/views/Profile/`, `ProfileOrders/`, `ProfileOrderDetail/`
- `src/modules/Profile/feature/ProfileFeature.tsx`, `OrdersListFeature.tsx`, `OrderDetailFeature.tsx`
- `src/modules/Profile/validation/profile.schema.ts`, `address.schema.ts`
- `src/modules/Profile/hooks/useProfile.ts`, `useOrders.ts` (server/API data — no Redux slice, see `docs/claude/TECHNICAL_ARCHITECTURE.md` §6.1)

**Acceptance criteria**
- Unauthenticated users redirected to `/login?next=/profile`.
- Editing profile saves and shows success toast.
- View + edit the **default address only** (no add/delete, no "add address" tile — multi-address is V2).
- Orders list shows status badges and links to detail; no Reorder/"Buy again" button (V2).
- Order detail shows items, totals, status, mock tracking.
- No Wishlist tab in the account nav (V2).

**Risks**
- Server-side auth check must use the same cookie name/strategy as the API expects.
- Optimistic updates on address edits may drift if server returns a different shape — keep server response authoritative.

---

## Phase 14 — Checkout

**Goal:** Multi-step checkout that places an order.

**Files**
- `src/app/[locale]/checkout/page.tsx` (server guard)
- `src/app/[locale]/checkout/success/[orderId]/page.tsx`
- `src/views/Checkout/`
- `src/modules/Cart/feature/CheckoutFeature/` (Stepper, ShippingStep, PaymentStep, ReviewStep)
- `src/modules/Cart/validation/shipping.schema.ts`, `payment.schema.ts`
- `src/api/OrdersAPI.ts` usage

**Acceptance criteria**
- All checkout steps render and validate; back/next preserves data.
- Placing an order calls `OrdersAPI.create()` and redirects to success.
- Server validation errors are surfaced at the correct step.
- Order persists in mock store for the order-history flow.
- Cart is cleared after successful placement.

**Risks**
- Step state location: a local reducer in the feature (or a `checkoutSlice`) — prefer local for V1 to keep state ephemeral.
- Browser back during checkout must keep step state — derive step from a route segment or `?step=` search param if needed.

---

## Phase 15 — Search

**Goal:** Search results page driven by `?q=`.

**Files**
- `src/app/[locale]/search/page.tsx`
- `src/views/SearchProducts/`
- Reuse `ProductsListFeature` with `q` parameter
- Header search input wired to navigate to `/search?q=...` on Enter
- `src/modules/Layout/components/SearchSuggestions/` — client-side typeahead: up to 5 matches, 300 ms debounce, IME-safe (`compositionend`), mousedown-selection navigates to the PDP (see `docs/claude/design/INTERACTION_SPEC.md` §5)

**Acceptance criteria**
- Typing + submitting in header opens results page.
- Typeahead shows ≤ 5 suggestions after 300 ms idle; Escape clears and closes; blur closes; selecting a row navigates to the PDP.
- Empty results show empty state with suggestions.
- Server-rendered results are crawlable.

**Risks**
- Keystrokes must stay local state — only the submitted query enters the URL.
- IME composition (Ukrainian input): don't fire the debounced fetch until `compositionend`.

---

## Phase 16 — QA, Accessibility, Polishing

**Goal:** Tighten and verify against the spec.

Accessibility here is verification of a **hard V1 requirement (WCAG 2.2 AA — `docs/claude/PROJECT_SPEC.md` §11)**, not polish: serious a11y issues found in this phase are blockers.

**Activities**
- Run `axe-core` (via `@axe-core/playwright`) over all routes; fix violations.
- Manually keyboard-test every route — explicitly covering keyboard-only operation of: header navigation, search/typeahead, product filters (desktop sidebar + mobile drawer), mobile menu, cart drawer, checkout forms, auth forms, profile/account navigation. Verify focus trap / Escape / focus-return / scroll lock in every overlay; no keyboard traps anywhere.
- Screen-reader smoke pass (VoiceOver): landmarks, headings, form errors announced, toasts announced, cart badge labelled.
- Run Lighthouse CI on Home, PDP, Listing, Cart; target ≥ 90 on perf/a11y/SEO/best-practices.
- Cross-browser sanity in Chrome, Safari, Firefox, Edge; iOS Safari mobile; Chrome Android.
- Verify all empty / loading / error states by toggling MSW failure flags.
- Verify both locales for layout drift (Ukrainian strings are typically longer).
- Audit bundle size (`next build` + `--analyze`); split large vendor chunks.
- Verify `sitemap.xml` and `robots.txt`.
- Verify Product and BreadcrumbList JSON-LD validate at schema.org.

**Acceptance criteria**
- Zero `axe` violations at "serious" or "critical" level.
- Lighthouse scores ≥ 90 on the four metrics for the targeted pages.
- No console errors/warnings in production build.

---

## Phase 17 — Final Build Validation

**Goal:** Confirm the project is shippable.

**Checklist**
- `npm install` from a fresh checkout succeeds.
- `npm run lint` — clean.
- `npm run typecheck` — clean.
- `npm run format:check` — clean.
- `npm run build` — succeeds.
- `npm run start` — serves the production build; manual smoke test of all flows.
- `.env.example` documents every environment variable used.
- `README.md` documents install, scripts, env vars, project layout.

**Acceptance criteria**
- All validation commands pass on a clean clone.
- `next build` outputs zero warnings (or each warning is documented).
- Bundle sizes within budgets stated in docs/claude/PROJECT_SPEC.md §7.
