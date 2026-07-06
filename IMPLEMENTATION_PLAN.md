# IMPLEMENTATION_PLAN.md — Electronics Store

A phased, sequenced plan. Each phase has a clear goal, the files it touches, acceptance criteria, and risks to mitigate. Phases must be completed in order — later phases assume the foundations laid by earlier ones.

A phase is considered done when all acceptance criteria pass **and** `npm run lint`, `npm run typecheck`, `npm run format:check`, and `npm run build` (if applicable) all succeed.

---

## Phase 1 — Project Setup

**Goal:** Bootstrap a Next.js 14/15 + TypeScript project with strict configuration and path aliases.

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

**Goal:** Enforce consistent style and catch issues early.

**Files**
- `.eslintrc.cjs` — extends `next/core-web-vitals`, `plugin:@typescript-eslint/recommended`, `plugin:import/recommended`, `plugin:import/typescript`, `plugin:jsx-a11y/recommended`, `plugin:react/recommended`, `plugin:react-hooks/recommended`, `prettier` (last).
- ESLint custom rules:
  - `import/no-restricted-paths` — forbid imports into `src/modules/*/components|feature|hooks|helpers|store|validation/*` from outside the module (only via `index.ts`).
  - `no-restricted-imports` — forbid imports from `lodash` unless project explicitly needs them; suggest native alternatives.
- `.prettierrc`, `.prettierignore`
- `.vscode/settings.json`, `.vscode/extensions.json` (recommended extensions)
- (optional) `lint-staged` + `husky` pre-commit running `lint --fix` + `format`.

**Acceptance criteria**
- `npm run lint` passes on the empty project.
- `npm run format:check` passes.
- Saving a file in VS Code auto-formats it with Prettier.

**Risks**
- Conflicts between `eslint-plugin-prettier` and Next's defaults — keep `prettier` last in the extends list.
- `eslint-plugin-import` resolver needs `@typescript-eslint/parser`.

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
- AntD's `AntdRegistry` is mounted so AntD components SSR correctly (even if none used yet).

**Risks**
- SSR mismatch warning if the registry is misconfigured.
- Forgetting transient props (`$variant`) causes invalid DOM attribute warnings.

---

## Phase 4 — Layout (Shell, Header, Footer, Drawer)

**Goal:** Build the global app shell that wraps every page.

**Files**
- `src/modules/Layout/components/Header/{Header.tsx, Header.styles.ts, index.ts}`
- `src/modules/Layout/components/Footer/`
- `src/modules/Layout/components/Drawer/`
- `src/modules/Layout/components/LanguageSwitcher/` (UI only at this phase — wires up in Phase 5)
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

**Goal:** Locale-prefixed routing, middleware, and translation files.

**Files**
- `src/i18n/config.ts`
- `src/i18n/routing.ts`
- `src/i18n/request.ts`
- `src/middleware.ts` (createMiddleware(routing))
- `src/i18n/messages/en.json`, `uk.json`
- Wire `<NextIntlClientProvider>` into `src/app/[locale]/layout.tsx`
- Replace static strings in Layout components with `useTranslations()` keys
- Hook `LanguageSwitcher` to next-intl router

**Acceptance criteria**
- `/en` and `/uk` both work; default-locale-as-needed strategy chosen.
- Switching languages preserves the current pathname.
- All Layout strings are translation-driven.
- `NEXT_LOCALE` cookie is set when switching.

**Risks**
- Middleware matcher includes static assets accidentally — exclude `_next`, `api`, files with `.` in name.
- Hydration mismatch if the server and client resolve different locales — never read browser language client-side as the source of truth.

---

## Phase 6 — API Layer

**Goal:** A single, typed entry point for all backend interactions.

**Files**
- `src/api/http.ts` (Axios instance)
- `src/api/interceptors/auth.interceptor.ts`
- `src/api/interceptors/error.interceptor.ts`
- `src/api/AuthAPI.ts`
- `src/api/ProductsAPI.ts`
- `src/api/ProfileAPI.ts`
- `src/api/DataListsAPI.ts`
- `src/api/CartAPI.ts`
- `src/api/OrdersAPI.ts`
- `src/api/index.ts`
- `src/models/*` (all model files)
- `src/mocks/handlers/*` (MSW handlers per endpoint)
- `src/mocks/browser.ts`, `src/mocks/server.ts`
- `src/api/__mocks__/*.json` (fixtures: products, categories, brands, orders)
- MSW bootstrap in `src/app/[locale]/layout.tsx` (client) gated on `NEXT_PUBLIC_USE_MOCK_API`

**Acceptance criteria**
- API classes return typed promises and throw normalized `ApiError`.
- A demo call from a server component succeeds and returns mocked data.
- A demo call from a client component succeeds and returns mocked data.
- Token from cookies is attached to outgoing requests.

**Risks**
- MSW in App Router needs careful bootstrap — start the service worker before any client API call (use a small `MswProvider` that delays render until ready).
- Cookies in server components must be read via `next/headers`, not `document.cookie`.

---

## Phase 7 — Redux Store Setup

**Goal:** Per-request store, typed hooks, persisted slices.

**Files**
- `src/store/store.ts` (makeStore factory)
- `src/store/rootReducer.ts`
- `src/store/hooks.ts`
- `src/store/middleware/persistence.ts`
- `src/store/middleware/logger.ts` (dev only)
- `src/store/providers/StoreProvider.tsx` ('use client')
- Mount `<StoreProvider>` in `src/app/[locale]/layout.tsx`
- Stub slices (`uiSlice` minimal) — module slices added in later phases

**Acceptance criteria**
- Store available throughout the app; typed `useAppSelector`/`useAppDispatch` work.
- HMR doesn't reset state in dev.
- A simple `ui.drawerOpen` toggle through Redux works end-to-end.

**Risks**
- Using a singleton store breaks SSR isolation. Always use a per-request factory.
- Persistence middleware running on the server — guard with `typeof window !== 'undefined'`.

---

## Phase 8 — Home Page

**Goal:** Land an impressive, fast home page.

**Files**
- `src/app/[locale]/page.tsx` (server component, fetches data, renders `<HomePage/>`)
- `src/pages/Home/index.tsx` (composition)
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
- `src/pages/ProductsList/index.tsx`
- `src/modules/Products/feature/ProductsListFeature.tsx`
- `src/modules/Products/feature/FiltersFeature/`
- `src/modules/Products/components/FilterPanel/`, `SortDropdown/`, `Pagination/`
- `src/modules/Products/hooks/useProductFilters.ts`
- `src/modules/Products/store/productsFilters.slice.ts` (optional mirror)
- `src/modules/Products/helpers/parseSearchParams.ts`
- `src/modules/PagesCommon/components/EmptyState/`

**Acceptance criteria**
- Changing filters updates the URL; URL is the source of truth.
- Reload preserves filter state.
- Empty/loading/error states all render correctly.
- Skeletons appear during route transitions.
- Pagination keyboard-accessible.

**Risks**
- Filter state desync between Redux mirror and URL — keep URL authoritative; Redux is read-only mirror.
- Filter changes triggering full page reload — use `router.replace({ search })` with `scroll: false`.

---

## Phase 10 — Product Details (PDP)

**Goal:** Rich product detail with gallery, specs, and add-to-cart.

**Files**
- `src/app/[locale]/products/[slug]/page.tsx` (server)
- `src/pages/Product/index.tsx`
- `src/modules/Products/feature/ProductDetailsFeature.tsx`
- `src/modules/Products/components/ProductGallery/`
- `src/modules/Products/components/SpecsTable/`
- `src/modules/Products/components/PriceTag/`
- `src/modules/Products/components/AddToCartBar/` (mobile sticky)
- `src/modules/Products/components/RelatedProducts/`
- `src/modules/PagesCommon/components/Breadcrumbs/`
- `src/lib/seo.ts` (Product JSON-LD helpers)
- `generateMetadata` on PDP route for title, description, OG image
- `notFound()` when product missing

**Acceptance criteria**
- PDP renders with all sections.
- Add-to-cart updates Redux cart + shows mini-cart confirmation.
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
- `src/pages/Cart/index.tsx`
- `src/modules/Cart/feature/CartFeature.tsx`
- `src/modules/Cart/components/CartLine/`, `CartSummary/`, `MiniCart/`
- `src/modules/Cart/store/cart.slice.ts`
- `src/modules/Cart/hooks/useCart.ts`, `useCartTotals.ts`
- `src/modules/Cart/helpers/totals.ts`
- `src/modules/PagesCommon/components/EmptyState` reused for empty cart

**Acceptance criteria**
- Add/update/remove flows work.
- Totals recompute correctly with line subtotals + shipping + tax.
- Cart persists across full page reload.
- Empty state renders with CTA.
- Mini-cart drawer opens after add-to-cart.

**Risks**
- Hydration mismatch when reading from localStorage on first render — render an empty cart on the server and rehydrate on mount.
- Floating-point math on money — keep amounts as decimals with fixed precision; consider minor units if precision becomes an issue.

---

## Phase 12 — Auth (Login + Register)

**Goal:** Authentication forms wired to API and Redux.

**Files**
- `src/app/[locale]/login/page.tsx`, `register/page.tsx`
- `src/pages/Login/`, `Register/`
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
- Token storage: HttpOnly cookie preferred. If using localStorage as fallback, document the XSS trade-off.
- Race condition: in-flight requests after logout should be cancelled or ignored.

---

## Phase 13 — Profile

**Goal:** Authenticated profile, addresses, orders.

**Files**
- `src/app/[locale]/profile/layout.tsx` (server guard via `requireAuth()`)
- `src/app/[locale]/profile/page.tsx`
- `src/app/[locale]/profile/orders/page.tsx`
- `src/app/[locale]/profile/orders/[id]/page.tsx`
- `src/pages/Profile/`, `ProfileOrders/`, `ProfileOrderDetail/`
- `src/modules/Profile/feature/ProfileFeature.tsx`, `OrdersListFeature.tsx`, `OrderDetailFeature.tsx`
- `src/modules/Profile/validation/profile.schema.ts`, `address.schema.ts`
- `src/modules/Profile/store/profile.slice.ts`

**Acceptance criteria**
- Unauthenticated users redirected to `/login?next=/profile`.
- Editing profile saves and shows success toast.
- Add/edit/delete addresses works.
- Orders list shows status badges and links to detail.
- Order detail shows items, totals, tracking.

**Risks**
- Server-side auth check must use the same cookie name/strategy as the API expects.
- Optimistic updates on address edits may drift if server returns a different shape — keep server response authoritative.

---

## Phase 14 — Checkout

**Goal:** Multi-step checkout that places an order.

**Files**
- `src/app/[locale]/checkout/page.tsx` (server guard)
- `src/app/[locale]/checkout/success/[orderId]/page.tsx`
- `src/pages/Checkout/`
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
- `src/pages/SearchProducts/`
- Reuse `ProductsListFeature` with `q` parameter
- Header search input wired to navigate to `/search?q=...`

**Acceptance criteria**
- Typing + submitting in header opens results page.
- Empty results show empty state with suggestions.
- Server-rendered results are crawlable.

**Risks**
- Debouncing search input requires care so that the URL doesn't update on every keystroke — submit on enter or after 300ms idle.

---

## Phase 16 — QA, Accessibility, Polishing

**Goal:** Tighten and verify against the spec.

**Activities**
- Run `axe-core` (or `@axe-core/playwright`) over all routes; fix violations.
- Manually keyboard-test every route.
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
- Bundle sizes within budgets stated in PROJECT_SPEC.md §7.
