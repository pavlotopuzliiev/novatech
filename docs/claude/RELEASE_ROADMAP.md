# RELEASE_ROADMAP.md — NovaTech Store

Scope proposal derived from `docs/claude/PROJECT_SPEC.md`, `docs/claude/TECHNICAL_ARCHITECTURE.md`, `docs/claude/IMPLEMENTATION_PLAN.md`, `docs/claude/TASK_BREAKDOWN.md`, `docs/claude/AGENTS_PLAN.md`, and the design handoff docs under `docs/design/`.

**No implementation is proposed here.** This document defines *what belongs in V1 vs V2 vs V3 vs backlog* and — importantly — what is present in the design but should stay out of V1.

---

## 0. Decision framework

Applied to every feature below:

1. **V1** — a complete, controlled MVP that feels like a real e-commerce store, but is allowed to run against MSW mocks and stubbed payments/auth. Its acceptance test is: "an unfamiliar visitor can browse, filter, search, add to cart, register/sign in, checkout, and see their order — end to end, in either locale, on desktop or phone."
2. **V2** — improves realism and expands account/store surface. Adds features that are visible in the design but not required to prove the purchase flow. Adds first "real" external integrations that are cheap enough to justify.
3. **V3** — production-grade integrations: real payment, real backend, multi-currency, observability, advanced perf/SEO. This is the release where the app can be pointed at real customers.
4. **Later / Backlog** — nice-to-have, high-complexity, or explicitly-descoped features.

Guardrails:
- Cutting scope in V1 has a real, measurable payoff: faster ship, less risk, better polish on the parts we keep.
- A feature that appears in the design is not automatically V1. The prototype was drawn for design completeness — it is not a scope document.
- Non-functional posture (a11y, i18n, SEO, perf) is a V1 baseline and does not scale down: it is disproportionately expensive to backfill.

---

## 1. Version V1 — Controlled MVP

### 1.1 Release goal
Ship a **complete, browsable, purchasable-on-mocks NovaTech store** in EN + UA, dark theme, mobile-first, that a stakeholder can use to demo the entire funnel end-to-end. It looks and behaves like a real premium electronics store; behind the scenes it runs on MSW.

### 1.2 Included features

**Storefront**
- Home page: hero (1a "editorial split" direction), category strip, featured product grid, trade-in **decorative** band (CTA → `/products`), trust strip, footer.
- Product listing (PLP) with URL-driven filters (category, brand, price range, rating, in-stock), sort (`Featured`, `Price ↑`, `Price ↓`, `Top rated`, `Newest`), and pagination. Desktop sidebar + mobile bottom-sheet filter drawer + active-filter chips.
- Product details (PDP) with gallery (placeholder SVG glyphs), color swatches, quantity stepper, Add-to-cart, Overview / Specifications / In the box tabs, related products, breadcrumbs, ships-in / free-returns info row.
- Search results page (`/search?q=`), server-rendered, plus header search input with a **client-side** typeahead of up to 5 matches (300 ms debounce, IME-safe).

**Cart & checkout**
- Cart drawer (right-slide, focus trap, scroll lock, Escape).
- Cart page (list, quantity, remove, order summary sticky sidebar).
- Shipping cost logic (mock): `€9` when cart < `€500`, otherwise free.
- Checkout stepper: Shipping → Payment → Review → Order Confirmed.
- All form validation via **Zod** (email regex, required fields, card number ≥ 15 digits, expiry `MM/YY`, CVC ≥ 3, name-on-card, terms).
- Payment step: card form (mock only) + declined-payment banner path (MSW toggle).
- Order-Placed screen with `NV-YYYY-NNNN` order number in gold display font + "View order" + "Continue shopping".
- Cart persists to `localStorage` across reloads (hydration-safe: render empty on server, rehydrate on client).

**Auth & account**
- Email + password sign-in (MSW).
- Register form with Zod + terms acceptance.
- Route guards on `/profile` and `/checkout` (server-side via `next/headers`).
- Sign-out clears session.
- Account: **view + edit personal info** (name, email, phone).
- Order history list (from MSW).
- Order detail page (from MSW).
- Addresses tab: **view + edit the default address only** (add/delete deferred to V2).

**Cross-cutting**
- Two locales at parity: `en` (default) + `uk`, prefixed URL routing via `next-intl`. All strings translation-driven.
- Currency: EUR everywhere via `Intl.NumberFormat`.
- Language switcher in header + mobile menu; cookie `NEXT_LOCALE`; preserves pathname + search params.
- **All UI states**: loading skeletons, empty states (cart, PLP, wishlist off, orders), error states (PLP error card, payment declined banner, route-level `error.tsx`, `not-found.tsx`), reduced-motion support.
- Header (sticky, blur, cart badge), mobile header (hamburger + drawer), footer, toast notifications.
- Design system primitives (Button, Input, Select, Checkbox, Radio, Chip, Badge, Skeleton, RangeSlider, QuantityStepper, Rating, Card, Tooltip, Modal, Drawer) — every state fully implemented.
- Placeholder product art (SVG glyphs by category, from prototype's `art()` function) — real photography deferred to V2.
- Mock API via the fixture-reading data adapter (~20 products, ~3 orders, 1 user), latency simulation, failure toggles; MSW v2 for tests (`docs/claude/TECHNICAL_ARCHITECTURE.md` §15).
- Baseline SEO: per-page metadata, canonical, Open Graph, Twitter Card, `sitemap.xml`, `robots.txt`, Product JSON-LD on PDP, BreadcrumbList JSON-LD on listing pages, locale alternates.
- Baseline performance: LCP ≤ 2.5s, TTI ≤ 3.5s, CLS ≤ 0.1 (mobile 4G simulated). Bundle budgets: initial JS ≤ 200 KB gz on Home, ≤ 250 KB gz on PDP.
- A11y — **hard V1 requirement (decision 2026-07-06): WCAG 2.2 AA**, keyboard navigation for all interactive elements (no keyboard traps), focus trap + Escape + focus-return + scroll lock in all overlays, ARIA on icon-only buttons, contrast ≥ 4.5:1, skip-to-content link, announced toasts/form errors, correct `lang` per locale, `prefers-reduced-motion` honored across drawers/toasts/skeletons. Serious a11y issues are blockers and cannot be deferred (`docs/claude/PROJECT_SPEC.md` §11).
- Testing: Vitest + RTL unit and component tests (helpers, selectors, slices, thunks, Zod schemas, cart math, filter parse/serialize); Playwright E2E covering Home, Search, Filters, PDP, Add-to-cart, Cart, Checkout happy + declined-payment path, Auth (login + register + guard redirect), Profile view/edit, Order history, Locale switch.

### 1.3 Excluded from V1
- Wishlist (heart icon, wishlist tab) → V2.
- Promo code (NOVA10 mock and real-ready behavior) → V2.
- Reorder / Buy Again → V2.
- Social sign-in buttons (UI only, removed from V1 DOM entirely) → V2.
- Multi-address CRUD (add/delete addresses) → V2.
- Buy Now shortcut on PDP → V2 optional, after UX validation; moves to backlog if UX does not validate.
- Real payment (Stripe) → V3.
- Real OAuth (Apple, Google) → V2.
- Real backend API → V3.
- Multi-currency (UAH for `uk`) → V2.
- User-submitted reviews and rating aggregation → V2/V3.
- Real product photography (kept as placeholders) → V2.
- Cookie consent + analytics → V2.
- Full trade-in flow (backend interaction) → later.
- Advanced SEO (per-product OG images, category sitemaps, video schema) → V2/V3.
- Visual regression testing → V2.
- Contract testing against a real API → V3.
- Newsletter signup, live chat, gift cards, loyalty, wishlist sharing, compare, bundles, PWA, RTL, additional locales beyond `en`/`uk`, subscription products, admin/CMS, third-party marketplaces → backlog.

### 1.4 Dependencies
- Design handoff docs finalized (`docs/design/*.md`) — done.
- Approval of the AGENTS_PLAN handoff/blocker rules — done.
- Node ≥ 20, Next.js 15+ (latest stable major, pinned) + App Router + TypeScript strict.
- next-intl for i18n (per `docs/claude/TECHNICAL_ARCHITECTURE.md`).
- styled-components with SWC + SSR registry.
- Redux Toolkit + react-redux.
- Zod + react-hook-form + `@hookform/resolvers`.
- Typed fetch wrapper (`apiFetch`) — no Axios (native fetch keeps Next.js caching/ISR working; see `docs/claude/TECHNICAL_ARCHITECTURE.md` §5).
- Mock data adapter + fixtures for runtime mocking; MSW v2 for tests (see `docs/claude/TECHNICAL_ARCHITECTURE.md` §15).
- No Ant Design in V1 (custom `shared/ui` primitives only; see `docs/claude/TECHNICAL_ARCHITECTURE.md` §10.3).
- Playwright + Vitest + RTL.
- Google Fonts CDN (Manrope + Inter with Cyrillic subsets).
- `lucide-react` for iconography.

### 1.5 Implementation complexity
- **Overall complexity**: Medium-High. Twelve modules, seven route trees, i18n at parity, plus a full testing pyramid.
- **Highest-risk items**: cart persistence + hydration; SSR of styled-components with Redux provider boundaries; locale-preserving navigation on filter/language change; a11y in the three drawer overlays; making sure gold is used *once per view* and Devil's Advocate does not have to re-open the review.
- **Effort estimate**: for a solo Feature Module Agent working through the phases in `docs/claude/IMPLEMENTATION_PLAN.md`, ~6–9 phases of substantive work after the foundation phases (1–7). Each feature phase is 0.5–1.5 days of focused implementation + tests + review cycles.

### 1.6 Testing requirements
- All acceptance criteria in `docs/claude/IMPLEMENTATION_PLAN.md` per phase.
- Coverage per `docs/claude/design/INTERACTION_SPEC.md` §27 table (24 interactions, mix of unit / component / E2E / a11y).
- E2E happy path in **both locales** for at least one full purchase.
- MSW-driven failure paths for PLP fetch, PDP fetch, payment decline, cart add on sold-out.
- Axe scan on every route with zero serious/critical issues.
- Lighthouse on Home, PLP, PDP, Cart in CI (or manually per Phase 16).

### 1.7 Risks
1. **Design/spec drift**: the design shows features (Wishlist, Buy Now, OAuth, add-address) that were not in the original `docs/claude/PROJECT_SPEC.md` V1. Without gating, module agents may implement them by default. **Mitigation**: this roadmap is the authoritative scope; module implementations that reach beyond it require the Frontend Architect Agent to sign off.
2. **Casinoshka DS leakage**: the stale design system in `docs/design/novatech/_ds/` is easy to import by accident. **Mitigation**: `theme.ts` snapshots the NovaTech values directly; do not import the DS at runtime; ESLint restrictedPatterns forbids imports from that path.
3. **Hardcoded pixel and hex values in the prototype**: if module agents port them verbatim, we lose the ability to theme. **Mitigation**: Devil's Advocate blockers on any raw color/spacing that should be a token.
4. **Locale-length drift**: Ukrainian strings are typically 15–30% longer than English. **Mitigation**: responsive QA in both locales at Phase 16; layouts must not clip.
5. **`localStorage` on SSR**: writes/reads must be guarded. **Mitigation**: covered in `docs/claude/TECHNICAL_ARCHITECTURE.md` §6.2 (persistence middleware) — enforce in code review.
6. **Redux + RSC boundary discipline**: an accidental use of a client-only hook inside a server component crashes the build. **Mitigation**: strict `'use client'` conventions per module.
7. ~~**MSW bootstrap timing** in the App Router~~ — **resolved 2026-07-06** by the mock-strategy change: runtime mocking is a data adapter behind the API layer (no service worker to bootstrap; works in RSC/build); MSW is used only in tests (`docs/claude/TECHNICAL_ARCHITECTURE.md` §15).

### 1.8 Acceptance criteria (V1 "done")
- All 17 phases in `docs/claude/IMPLEMENTATION_PLAN.md` completed and signed off by QA/Review Agent per `docs/claude/AGENTS_PLAN.md`.
- On a fresh clone: `npm install`, `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`, `npm run test`, `npm run test:e2e` all pass.
- An unfamiliar user can walk through the full purchase funnel (Home → Search → PLP → PDP → Cart → Checkout → Confirmation) in both `en` and `uk`, on mobile and desktop, without console errors.
- Lighthouse ≥ 90 for Performance, Accessibility, SEO, Best Practices on Home, PLP, PDP, Cart (mobile preset).
- Axe: zero serious/critical violations.
- All translation files at parity (no `"__TODO__"` remains).
- The following affordances are absent from the V1 DOM: social sign-in buttons, wishlist heart / wishlist tab, Buy Now button, Add-address tile, promo code input, Reorder button.

---

## 2. Version V2 — Realism upgrade

### 2.1 Release goal
Add features that make the store feel real to a returning customer, plus the first tier of external integrations (analytics, OAuth) that are cheap enough to justify.

### 2.2 Included features
- **Promo code**: promo input on the Cart page; mock code `NOVA10` = 10% off (MSW-validated); real-ready validation hook for V3 backend integration.
- **Reorder / Buy Again**: "Buy again" on Order History / Order Detail; batch add-to-cart from a past order.
- **Wishlist**: heart on card, PDP button, Account "Wishlist" tab; guest wishlist → merge on login.
- **Multi-address management**: add / edit / delete addresses; set default; postal-code validation by country.
- **OAuth**: Apple + Google sign-in wired to real providers; buttons now functional; callback route handling.
- **Real product photography**: replace SVG glyphs with `next/image` + a CDN, hero + PDP gallery + card thumbnails.
- **Cookie consent + analytics**: GA4 or Plausible; consent banner (compliance-friendly), event tracking on Add-to-Cart, Checkout Start, Order Placed.
- **User-submitted reviews (submit only)**: authenticated users can submit a rating + text; moderation queue mocked.
- **Recently viewed products**: localStorage-backed row on Home + PDP.
- **Buy Now shortcut on PDP** (optional — proceed only after UX validation): adds item to a fresh single-item cart, jumps straight to checkout. Moves to backlog if the demo shows the cart path suffices.
- **Enhanced SEO**: per-product Open Graph images (auto-generated via `next/og` or CDN), paginated sitemap, structured data extensions (Offer availability, Rating aggregate once reviews exist).
- **Multi-currency**: UAH under `uk` locale; user preference override in profile.
- **Visual regression testing**: Playwright + snapshot integration or a service like Percy — run on PRs.
- **Address book UI** on checkout: pre-fill from saved addresses, "Ship to a different address."
- **Order tracking (mock, richer)**: order-detail page shows shipment status timeline.

### 2.3 Excluded from V2
- Real payment (Stripe) — still mock. → V3.
- Real backend API — still MSW or a thin real-BFF passthrough. → V3.
- Advanced observability (Sentry, Web Vitals reporting). → V3.
- Trade-in real flow. → later.

### 2.4 Dependencies
- V1 shipped, stable.
- Product photography assets from client.
- OAuth app registrations (Apple Developer, Google Cloud Console) and redirect URI infrastructure.
- Analytics account + consent legal review.
- Backend endpoints for wishlist/addresses/reviews (or MSW extensions).

### 2.5 Implementation complexity
- **Overall**: Medium.
- **Highest-risk items**: OAuth flow correctness (session merge, error paths), review moderation UX, analytics + consent interaction (do not fire events pre-consent).
- **Effort estimate**: 3–5 additional feature phases, each smaller than V1's because the foundations are laid.

### 2.6 Testing requirements
- Extend V1 test suite; add visual regression across primary screens.
- OAuth E2E tests using provider sandbox accounts.
- Consent-gated analytics: verify no events fire before consent, all events fire after.
- Wishlist merge-on-login E2E.

### 2.7 Risks
- **OAuth misconfiguration** — invalid redirect URIs or callback handling can silently break auth. Mitigation: staging environment + a "canary" test.
- **Image asset pipeline** — wrong image sizes/quality drags LCP. Mitigation: budget checks in CI.
- **Analytics leakage** — accidentally firing events for logged-in staff / QA. Mitigation: allowlist / debug flag.

### 2.8 Acceptance criteria (V2 "done")
- V1 acceptance criteria still hold.
- New V2 features covered by tests at V1's coverage bar.
- Real product photography in place across every previously-placeholder surface.
- OAuth functional and covered by E2E with sandbox providers.
- Analytics events verified via network inspection or debug console for all defined events.

---

## 3. Version V3 — Production integrations

### 3.1 Release goal
Ship a version that can be pointed at real customers: real payment, real backend, real observability, real perf budgets, real SEO.

### 3.2 Included features
- **Real Stripe integration**: Stripe Elements or Payment Element on the Payment step; 3DS support; webhooks for order confirmation; test-mode → live-mode toggle.
- **Real backend API**: switch `NEXT_PUBLIC_USE_MOCK_API=false` so the API layer hits the production BFF/API via `apiFetch` (base URL from env); the mock adapter and MSW are retained only for tests.
- **Advanced observability**: Sentry for JS errors + performance; Web Vitals reporting via `next/web-vitals`; server-side logging pipeline.
- **Advanced performance**: PPR (Partial Pre-Rendering) where beneficial; ISR tuning for product/category pages; edge deployment; Lighthouse ≥ 95 targets.
- **Contract testing**: schemathesis / Pact against the real backend schema.
- **Full trade-in flow**: quote calculator, IMEI/serial capture, order-linkage.
- **A/B testing infrastructure**: GrowthBook / LaunchDarkly hooks for hero direction (1a vs 1b vs 1c), filter layout variants.
- **Enhanced schema.org**: `Offer`, `AggregateOffer`, `VideoObject` for product videos, `FAQPage` where applicable.
- **Advanced SEO**: hreflang audit, sitemap by category with dynamic URLs, canonical rules for filtered listings.

### 3.3 Excluded from V3
- Non-core surface (loyalty, gift cards, subscription products, bundles, compare, PWA install prompts, live chat).

### 3.4 Dependencies
- V2 shipped, stable.
- Stripe account and live keys / PCI compliance path.
- Real backend endpoints defined and versioned.
- Observability provider account (Sentry).
- CDN or edge platform for production.

### 3.5 Implementation complexity
- **Overall**: High.
- **Highest-risk items**: Stripe webhook idempotency, live-mode-vs-test-mode drift, real-backend contract mismatches, PPR gotchas with client state.
- **Effort estimate**: 4–6 focused phases; longest per-phase because of external integration ceremony.

### 3.6 Testing requirements
- Stripe test-mode E2E covering happy + 3DS + declined + timeout.
- Contract tests running on PR.
- Load / performance regression tests.
- Backend-integration tests with the real API in a staging env.

### 3.7 Risks
- **Stripe/webhook edge cases**: retries, out-of-order events. Mitigation: idempotency keys + reconciliation job.
- **Backend contract drift**: API changes break the client. Mitigation: contract tests in CI.
- **Perf regression from real photography and Stripe scripts**: watch bundle + Web Vitals.

### 3.8 Acceptance criteria (V3 "done")
- Real payment flows complete end-to-end against Stripe test mode; a defined-scope set of live-mode test transactions succeed.
- Real backend integration passes contract tests for every endpoint used.
- Lighthouse ≥ 95 across Perf/A11y/SEO/BP on primary routes.
- Sentry receives errors from staging and prod; error budget defined.

---

## 4. Later / Backlog

Features intentionally not planned for V1/V2/V3 unless business drivers change. They stay in the design docs (or here) as future scope.

- **Wishlist sharing** (public link, social share).
- **Gift cards** (purchase, redeem, balance).
- **Loyalty program** (points, tiers, member pricing).
- **Compare products** side-by-side.
- **Product bundles** ("build your setup").
- **Progressive Web App**: install prompts, offline shell, background sync.
- **Push notifications** (order updates, promotions).
- **Live chat / support widget** (Intercom or similar).
- **Additional locales** beyond `en` + `uk` (pl, de, es, fr).
- **RTL locales** (ar, he) — currently unused; adds significant styling / mirror complexity.
- **Admin / CMS surfaces** (product upload, order fulfillment).
- **Subscription products** (recurring billing).
- **Third-party marketplaces** (Amazon, eBay listing sync).
- **Advanced fraud detection**.
- **Advanced trade-in tooling** (IMEI check, condition wizard, kiosk mode).
- **Sustainability initiative pages** (repair index, recycling).
- **Deep personalization / ML recommendations** ("customers like you also bought").
- **Newsletter platform integration** (Klaviyo / Mailchimp).

---

## 5. Feature classification — full table

Legend:
- **V1** — must ship in V1.
- **V2** — V2 scope.
- **V3** — V3 scope.
- **Later** — backlog.
- **Deferred (reason)** — reason for keeping out of V1.

| # | Feature | Version | Complexity | Notes |
| -- | --- | --- | --- | --- |
| 1 | Home page (hero, categories, featured, trust strip) | **V1** | Low–Med | Ship with placeholder art. |
| 2 | Trade-in banner (decorative) | **V1** | Trivial | CTA links to `/products`. |
| 3 | Trade-in flow (real) | **Later** | High | Requires backend + valuation logic. |
| 4 | Product listing (PLP) — grid + pagination | **V1** | Med | URL-driven state. |
| 5 | Filters (category, brand, price, rating, in-stock) | **V1** | Med | URL-driven; sidebar + mobile drawer. |
| 6 | Sorting | **V1** | Low | URL param `sort`. |
| 7 | Product details (PDP) — gallery, specs, tabs | **V1** | Med | Gallery uses placeholder SVG in V1. |
| 8 | PDP color swatches | **V1** | Low | Local state; carries into cart line. |
| 9 | PDP quantity stepper | **V1** | Low | Local state. |
| 10 | PDP related products | **V1** | Low | Same-category filter. |
| 11 | Search results page | **V1** | Med | Server-rendered `?q=`. |
| 12 | Search header suggestions (typeahead) | **V1** | Med | Client-side match; 300 ms debounce. |
| 13 | Real search API | **V2/V3** | Med | With real backend. |
| 14 | Cart drawer | **V1** | Med | Focus trap + Escape + scroll lock. |
| 15 | Cart page | **V1** | Med | Full page + sticky summary. |
| 16 | Cart persistence (localStorage) | **V1** | Low | Guarded against SSR. |
| 17 | Promo code (mock NOVA10) | **V2** | Low | MSW-validated; real-ready hook for V3. |
| 18 | Shipping fee logic (mock €9 <€500) | **V1** | Trivial | Client-computed for now. |
| 19 | Checkout stepper (Shipping/Payment/Review) | **V1** | Med–High | Multi-step form, Zod. |
| 20 | Payment form UI (mock) | **V1** | Med | No real Stripe. |
| 21 | Order-Placed confirmation screen | **V1** | Low | Gold halo + order number. |
| 22 | Payment declined banner path | **V1** | Low | MSW toggle. |
| 23 | Sign-in (email/password) | **V1** | Med | Against MSW. |
| 24 | Register (email/password + terms) | **V1** | Med | Zod. |
| 25 | Forgot password | **V2** | Low | Placeholder link in V1. |
| 26 | Social sign-in buttons (UI only) | **V2** | Trivial | Absent from V1 DOM; rendered in V2 when OAuth is wired. |
| 27 | Social sign-in real (Apple + Google OAuth) | **V2** | High | Requires provider setup. |
| 28 | Account: view / edit profile | **V1** | Low | Name / email / phone. |
| 29 | Order history (list + detail) | **V1** | Low | From MSW fixtures. |
| 30 | Reorder ("Buy again") | **V2** | Low | Batch add-to-cart from order history. |
| 31 | Addresses — view + edit default | **V1** | Low | Single address. |
| 32 | Addresses — add / delete / multiple | **V2** | Med | Full CRUD. |
| 33 | Wishlist (heart, tab, add/remove) | **V2** | Med | Absent from V1 DOM; introduced end-to-end in V2. |
| 34 | Wishlist entry points | **V2** | Trivial | Absent from V1 DOM; introduced with full Wishlist feature in V2. |
| 35 | Product recommendations (related) | **V1** | Low | Simple category-based. |
| 36 | Product recommendations (personalised) | **V3** | High | Requires signal collection. |
| 37 | User-submitted reviews (submit + list) | **V2** | Med | Moderation queue mocked. |
| 38 | Rating aggregates on PDP/card | **V1** | Low | Data from fixtures. |
| 39 | Buy Now shortcut on PDP | **V2 optional** | Low | Absent from V1 DOM; introduced in V2 only after UX validation; moves to backlog if UX does not validate. |
| 40 | Language switcher (EN / UA) | **V1** | Med | next-intl, cookie, path-preserving. |
| 41 | Currency EUR + Intl formatting | **V1** | Low | `Intl.NumberFormat`. |
| 42 | Multi-currency (UAH under `uk`) | **V2** | Med | User override. |
| 43 | Loading skeletons (all screens) | **V1** | Med | Dimensions must equal final layout. |
| 44 | Empty states (cart / PLP / orders) | **V1** | Med | Design already specifies each. |
| 45 | Error states (PLP / payment banner / route error.tsx) | **V1** | Med | Non-negotiable. |
| 46 | Reduced-motion support | **V1** | Low | A11y baseline. |
| 47 | Mobile menu drawer | **V1** | Med | Focus trap + scroll lock. |
| 48 | Mobile filter drawer (bottom sheet) | **V1** | Med | Same overlay rules. |
| 49 | Cart drawer (right-slide) | **V1** | Med | See #14. |
| 50 | Placeholder product art (SVG glyphs) | **V1** | Trivial | Ship as-is until photography arrives. |
| 51 | Real product photography | **V2** | Med | Needs asset pipeline + CDN. |
| 52 | Mock API (fixture adapter; MSW for tests) | **V1** | Med | Latency + failure toggles. |
| 53 | Real backend API integration | **V3** | High | Contract tests. |
| 54 | Real Stripe integration | **V3** | High | 3DS, webhooks, PCI. |
| 55 | Cookie consent banner | **V2** | Low | Compliance. |
| 56 | Analytics (GA4 / Plausible) | **V2** | Low–Med | Consent-gated. |
| 57 | Newsletter signup | **Later** | Low | Not in design. |
| 58 | Baseline SEO (metadata, sitemap, robots, Product JSON-LD, hreflang) | **V1** | Med | See PROJECT_SPEC §8. |
| 59 | Advanced SEO (per-product OG images, paginated sitemap) | **V2** | Med | Once real photos exist. |
| 60 | Perf targets (LCP ≤ 2.5s, CLS ≤ 0.1) | **V1** | Med | Lighthouse ≥ 90. |
| 61 | Perf targets (Lighthouse ≥ 95, PPR, edge) | **V3** | Med–High | Requires infra. |
| 62 | Web Vitals reporting + Sentry | **V3** | Low | Once backend + provider exists. |
| 63 | Testing: unit + component + E2E | **V1** | Med–High | See Testing Agent scope. |
| 64 | Testing: visual regression | **V2** | Med | Once UI is stable. |
| 65 | Testing: contract tests against real API | **V3** | Med | With real backend. |
| 66 | A11y (WCAG 2.2 AA, focus trap, ARIA, skip-link) | **V1** | Med | Hard requirement — serious issues are blockers. |
| 67 | Recently viewed products | **V2** | Low | localStorage-based. |
| 68 | PWA (offline / install) | **Later** | High | Not in design. |
| 69 | Compare products | **Later** | Med | Not in design. |
| 70 | Product bundles | **Later** | Med | Not in design. |
| 71 | Loyalty program | **Later** | High | Not in design. |
| 72 | Gift cards | **Later** | Med | Not in design. |
| 73 | Live chat / support | **Later** | Low (widget) | Not in design. |
| 74 | Extra locales (pl / de / es / fr) | **Later** | Low per locale | Depends on demand. |
| 75 | RTL support | **Later** | High | No RTL locales in scope. |
| 76 | Admin / CMS | **Later** | High | Not this project. |
| 77 | A/B testing infrastructure | **V3** | Med | Once analytics + traffic exist. |

---

## 6. Recommendations

### 6.1 Recommended V1 scope
Everything in §1.2 above. In one sentence: **all seven screens, both locales, all UI states, mock everything (API + payment + auth), placeholder photography, no promo code, four affordances removed from the DOM entirely (social sign-in buttons, Buy Now, Wishlist entry points, Add-address tile), full testing pyramid.**

### 6.2 Recommended V2 scope
Promo code (NOVA10 mock / real-ready), Reorder / Buy Again, social sign-in buttons + real OAuth (Apple, Google), Wishlist end-to-end, multi-address, real product photography, cookie consent + analytics, user-submitted reviews, recently-viewed products, enhanced SEO (per-product OG), multi-currency (UAH under `uk`), visual regression tests, richer order tracking, optional Buy Now after UX validation.

### 6.3 Recommended V3 scope
Real Stripe, real backend API integration, real observability (Sentry + Web Vitals), advanced perf (PPR / edge / Lighthouse ≥ 95), contract testing, full trade-in flow, A/B testing infrastructure, advanced schema.org.

### 6.4 Features to explicitly defer
- **Promo code (V2)** — adds extra cart/checkout logic, MSW behavior, input validation, error states, total recalculation, and additional tests. Not required to prove the core purchase funnel.
- **Reorder / Buy Again (V2)** — Order History is V1, but the "Buy again" batch-add feature introduces cart mutation logic outside the primary funnel path. Deferred to keep V1 account scope minimal.
- **Wishlist (V2)** — not in original PROJECT_SPEC V1 scope; adds a slice, persistence, merge-on-login, extra tests, and a new account tab. Deferring keeps focus on the funnel.
- **Multi-address (V2)** — one address covers the demo purchase flow. Full CRUD is compound complexity (list, form, delete confirmation, default toggle).
- **Real OAuth (V2)** — the UI is the design element; the plumbing is a full external integration with provider ceremony, redirect URIs, sandbox accounts, and cross-tab session handling.
- **Real Stripe (V3)** — PCI-adjacent, requires live/test-mode discipline, webhooks, and Stripe Elements integration. Not needed to prove funnel.
- **Real backend (V3)** — MSW is faster to iterate on and lets us define the domain. Swap when a real backend exists.
- **Multi-currency (V2)** — one currency is enough for demo; multi-currency needs price rules and conversion policy.
- **Reviews (V2)** — read-only aggregates from fixtures cover PDP visuals in V1; user-submitted reviews are a separate feature.
- **Product recommendations (V3 personalised)** — V1 uses simple same-category. Anything smarter needs signal collection and modeling.
- **Trade-in real flow (Later)** — high complexity, low demo value; the banner suffices.
- **Analytics + consent (V2)** — hooking analytics in V1 without consent risks GDPR exposure; better to design consent in V2.

### 6.5 Features to remove from V1 (even though they appear in the design)
- **Buy Now shortcut on PDP** — absent from the V1 DOM. Creates a second checkout entry-path that adds testing surface and architectural complexity. The cart flow is the correct primary path in V1; re-evaluate for V2 after UX validation.
- **Wishlist heart icon on cards + wishlist button on PDP** — remove from the DOM. Reintroduce cleanly in V2 with the whole feature.
- **"Add address" empty tile in the Addresses tab** — remove from the DOM. V1 shows only the default address card.
- **Wishlist tab in Account nav** — remove from the DOM.
- **Social sign-in buttons (Apple, Google)** — remove from the DOM entirely. Previously planned as disabled-with-tooltip in V1; simplified to full DOM removal. Introduce in V2 when OAuth is wired.
- **Promo code input on Cart page** — remove from the V1 Cart page entirely. Introduce in V2 with full MSW behavior, validation, error states, and total recalculation.
- **"Reorder / Buy again" button on Order History / Order Detail** — remove from the V1 DOM. Introduce in V2.
- **Sample data in the design** (Olena Kovalenko, Khreshchatyk 12, `4242 …` card) — must not seed production or real fixtures; MSW-only.

### 6.6 Features to keep visually present but disabled in V1
- **Forgot password link** — render as a link, points to a "Coming soon" placeholder page (or an inert `<button>` with a tooltip). Zero backend work.
- **Trade-in banner** — visually present exactly as designed; the CTA links to `/products`. No dedicated trade-in flow behind it.

### 6.7 Features that should stay in the design docs only
Wishlist sharing, gift cards, loyalty, compare, bundles, PWA, push notifications, live chat, additional locales, RTL, admin/CMS, subscriptions, third-party marketplaces, ML personalization, advanced trade-in. None of these are in the current design; they surface only as future ideas here.

---

## 7. My recommendation — the best practical path forward

**Ship V1 as defined in §1 as fast as possible.** Everything V1 needs already exists in the current planning + design docs; there is no discovery work remaining. The path is:

1. **Approve this roadmap** (or amend and re-approve). ✅ **Done 2026-07-06** — `docs/claude/PROJECT_SPEC.md` has been reconciled with this roadmap (V1-removed set reflected in §6 and §13; this roadmap is named as the scope authority in the spec's header).
2. **Begin Phase 1 of `docs/claude/IMPLEMENTATION_PLAN.md`** — scaffold Next.js + TS + tooling. The Frontend Architect Agent runs Phases 1–2, then hands off to Design System Agent (Phase 3) and i18n Agent (Phase 5) working in parallel with API/Data Agent (Phase 6) and Store Agent (Phase 7).
3. **Front-load the Testing Agent's setup** so unit + RTL + Playwright rigs exist by the time the first Feature Module Agent starts on Home (Phase 8). Every feature phase should ship its own tests alongside; there is no "we'll add tests later" mode.
4. **Enforce the V1-removed list at the code level** by not rendering the removed affordances at all (`Wishlist heart`, `Wishlist tab`, `Buy Now`, `add-address tile`, `social sign-in buttons`, `promo code input`, `Reorder button`). This is a Devil's Advocate hard check — resurrecting these should require the roadmap to change, not a component tweak.
5. **Do not let translation gaps or missing empty states slip past a phase** — the i18n Agent and QA/Review Agent should hard-block on either.
6. **Schedule V2 planning after V1 acceptance**, not before. It's cheaper to plan V2 with real data on what the V1 demo taught us than to preemptively design a doc for it now.
7. **Track deferred features here.** Anytime someone reaches for a V2/V3/Later item, the answer is a link to this roadmap and a decision about whether to move the item into the current scope with the trade-off explicit.

**Why this shape and not "everything in V1":** the design is intentionally maximalist because it was built to show the client what the store *could* look like. Your product goal is a demo/portfolio-grade store that can plausibly turn into a real one — that goal is 100% served by V1 as defined here, plus baseline non-functional excellence. Everything else can wait, and waiting reduces the chance we ship a shallow-but-broad V1 with real defects in the funnel.

**Two calibration points worth reiterating:**
- **Testing coverage in V1 is not negotiable.** The Testing Agent's presence in the plan is deliberate. Cutting test coverage to save time is the highest-regret shortcut on this list.
- **Accessibility + i18n baseline in V1 is not negotiable.** They cost less inside a fresh codebase than backfilled ones.

If any of the deferrals here disagrees with a hard business requirement I don't know about, tell me now — moving one item from V2 into V1 is much cheaper before Phase 1 starts than mid-phase.
