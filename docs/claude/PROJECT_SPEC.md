# PROJECT_SPEC.md — Electronics Store

> **Scope authority:** V1 / V2 / V3 scope is governed by `docs/claude/RELEASE_ROADMAP.md`. If this spec and the roadmap ever disagree on *what ships in which version*, the roadmap wins and this spec must be corrected. This document was reconciled with the roadmap on 2026-07-06.

## 1. Project Overview

A premium e-commerce web application for an electronics retailer (**NovaTech**). The site showcases consumer electronics (smartphones, laptops, audio, cameras, accessories, etc.) and supports the full purchase funnel from browsing to order placement and account management. V1 runs entirely against mock data (fixtures + MSW); payments and auth are mocked.

Built on Next.js + TypeScript, the application prioritizes performance, SEO, accessibility, internationalization, and a polished, brand-forward visual design. The codebase is modular so feature teams can extend it without entangling unrelated concerns.

The implementation is performed in two stages: (1) a separately prepared design (in Claude Design) is the visual source of truth; (2) this codebase implements that design with production-grade engineering practices.

---

## 2. Goals

- Showcase products with high-fidelity visuals and rich, scannable detail.
- Convert browsers into buyers via a frictionless cart and checkout funnel.
- Deliver a fast, accessible, mobile-first experience across all surfaces.
- Be SEO-ready so individual products are discoverable via search engines.
- Support multiple languages with locale-prefixed URLs for international reach.
- Provide a clean, modular codebase that is easy to extend, test, and onboard onto.
- Stay framework-idiomatic — use Next.js App Router conventions, not workarounds.

---

## 3. Target Users

- **Shoppers (anonymous)** — comparing and buying electronics. Need filters, sort, gallery, specs, trust signals.
- **Returning customers** — track orders, manage addresses, repeat purchase.
- **Mobile-first users** — significant traffic on phones; UX must be touch-friendly and fast on 4G.
- **International visitors** — at least two locales (English + Ukrainian) at launch; structure must allow more.
- **Search-engine crawlers** — pages must be server-rendered with rich metadata and structured data.

---

## 4. Main Pages

| Page              | Route                              | Rendering   | Purpose                                                  |
| ----------------- | ---------------------------------- | ----------- | -------------------------------------------------------- |
| Home              | `/`                                | RSC + ISR   | Hero, featured categories, promotions, new arrivals      |
| Product Listing   | `/products`                        | RSC + URL   | Catalog with filters, sorting, pagination; category scoping via `?cat=` filter |
| Product Details   | `/products/[slug]`                 | RSC + ISR   | Gallery, specs, price, add-to-cart, related              |
| Search Results    | `/search?q=...`                    | RSC         | Query-based product results                              |
| Cart              | `/cart`                            | Client      | Review and edit cart                                     |
| Checkout          | `/checkout`                        | Client      | Stepper: shipping → payment → review → confirm           |
| Order Success     | `/checkout/success/[orderId]`      | RSC         | Confirmation screen                                      |
| Login             | `/login`                           | Client      | Sign in                                                  |
| Register          | `/register`                        | Client      | Create account                                           |
| Profile           | `/profile`                         | Mixed       | User info and addresses                                  |
| Order History     | `/profile/orders`                  | Mixed       | List of past orders                                      |
| Order Detail      | `/profile/orders/[id]`             | Mixed       | Detail and tracking (mock)                               |
| 404 Not Found     | `not-found.tsx`                    | Server      | Friendly not-found state                                 |
| Runtime Error     | `error.tsx`                        | Client      | Per-segment error boundary                               |

All routes are locale-prefixed for **both** locales: `/<locale>/...` (e.g. `/en/products`, `/uk/cart`). There is no bare (un-prefixed) variant; `/` redirects to the default locale (`localePrefix: 'always'`). Dedicated category landing pages (`/categories/[slug]`) are **V2** — V1 scopes the catalog by the `?cat=` filter on `/products`.

---

## 5. Main User Flows

### 5.1 Anonymous browse → purchase
1. User lands on Home.
2. Picks a category from the navigation or a featured tile.
3. Filters/sorts the listing.
4. Opens a product, browses gallery, reads specs.
5. Adds to cart → cart drawer / mini-cart shows confirmation.
6. Proceeds to checkout.
7. Registers or logs in (checkout requires an account in V1; guest checkout is not planned).
8. Fills shipping → fills payment → reviews → places order.
9. Sees confirmation screen with order number.

### 5.2 Returning customer
1. Logs in → resumes any persisted cart.
2. Proceeds straight to checkout with saved address.

### 5.3 Search
1. Uses the header search bar.
2. Sees client-side typeahead suggestions — up to 5 matches, 300 ms debounce, IME-safe (V1).
3. Submits (Enter) → lands on `/search?q=...` → opens product. Selecting a suggestion navigates straight to the PDP.

### 5.4 Profile management
1. Logs in → opens profile.
2. Edits name/email/phone or adds/removes addresses.
3. Saves → toast confirmation.

### 5.5 Order history
1. Logs in → profile → orders.
2. Opens an order → sees items, totals, status, tracking (mocked).

### 5.6 Language switch
1. Clicks language control in header.
2. Selects locale.
3. URL updates to new locale prefix; content re-renders; selection persisted via cookie.

---

## 6. Functional Requirements

### 6.1 Catalog
- Browse all products with pagination (desktop) and infinite-scroll affordance (mobile, optional).
- Filter by: category, brand, price range, rating, in-stock. (Attribute facets such as RAM/color are V2.)
- Sort by: featured (default), price asc/desc, top rated, newest.
- Out-of-stock products shown with disabled add-to-cart and "out of stock" badge.
- Filter and sort state is reflected in the URL (shareable, bookmarkable).

### 6.2 Product Details (PDP)
- Image gallery with thumbnails (placeholder SVG art in V1; zoom/lightbox optional).
- Title, short description, and Overview / Specifications / In-the-box tabs (structured specs table).
- Price (with original price + discount % when on sale).
- EUR-only pricing, formatted per active locale via `Intl.NumberFormat`.
- Color swatch selection (local state; carried onto the cart line).
- Quantity selector + Add to Cart.
- Stock indicator (in stock / low stock / out of stock).
- Rating aggregate display from fixture data (user-submitted reviews are V2).
- Related/similar products (4–6 cards).
- Breadcrumbs.
- Shareable URL + OG image.
- JSON-LD Product structured data.

### 6.3 Cart
- Cart drawer (right slide-in overlay: focus trap, scroll lock, Escape closes) plus a full cart page.
- Add, update quantity, remove item.
- Persist across reloads (localStorage, SSR-safe: render empty on server, rehydrate on client).
- Show line items, subtotal, shipping, total (VAT-included caption).
- Shipping logic (mock): €9 when cart subtotal < €500, otherwise free.
- Empty cart state with CTA to "Start shopping".
- Promo code is **V2** — no promo input is rendered in V1.

### 6.4 Checkout
- Stepper: Shipping → Payment → Review, then the Order Confirmed screen.
- Address form with Zod validation.
- Payment form is a mock card form (validated with Zod; no real payment integration in V1).
- Declined-payment error path (MSW failure toggle) surfaces a banner inline, not just a toast.
- Editable order summary on the side.
- Place order → mock server returns order ID (`NV-YYYY-NNNN`) → redirect to success page.
- Cart is cleared after successful placement.

### 6.5 Auth
- Register with email + password + terms acceptance (Zod-validated).
- Login with email + password (against mock API).
- "Forgot password" link (placeholder — no flow behind it in V1).
- Logout from header user menu; clears the session.
- Session via mocked JWT stored in a cookie set by a small Next.js route handler, so server-side guards can read it via `next/headers` (see `docs/claude/TECHNICAL_ARCHITECTURE.md` §16).
- Social sign-in (Apple/Google) is **V2** — no social buttons are rendered in V1.
- Profile and checkout pages are route-guarded; unauthenticated users are redirected to `/login?next=...`.

### 6.6 Profile
- View and edit personal info (first name, last name, email, phone).
- View + edit the **default shipping address only** (multi-address add/delete CRUD is V2; no "add address" tile in V1).
- View order history with status badges.
- View individual order details (items, totals, status, mock tracking).
- Wishlist and Reorder/"Buy again" are **V2** — no wishlist tab, heart icons, or reorder buttons are rendered in V1.

### 6.7 i18n
- Locales at launch: `en`, `uk` (extendable: `ru`, `pl`).
- URL strategy: prefix path with locale.
- Language switcher in header (and footer for redundancy on mobile).
- All user-facing strings sourced from translation files; no hardcoded strings.
- Numbers, dates, currencies formatted via the `Intl` API.

### 6.8 SEO
- Per-page metadata (title, description, canonical).
- Open Graph + Twitter Card per page.
- Product JSON-LD on PDP, BreadcrumbList JSON-LD on listings.
- `sitemap.xml` (auto-generated) and `robots.txt`.
- Locale alternate links (`<link rel="alternate" hreflang>`).
- Stable URL slugs; no trailing slashes.

### 6.9 Performance
- LCP ≤ 2.5s on simulated 4G mobile.
- TTI ≤ 3.5s.
- CLS ≤ 0.1.
- Image optimization via `next/image` with explicit width/height.
- Code-split modules — vendor chunks separated. No Ant Design in V1 (see `docs/claude/TECHNICAL_ARCHITECTURE.md` §10).
- RSC for non-interactive content; `'use client'` only where needed.

### 6.10 States
- Loading skeletons for catalog cards, PDP, cart lines.
- Empty states for cart, search, orders, filtered lists.
- Error states for failed network requests with retry CTA.
- Per-route `loading.tsx` and `error.tsx`.

---

## 7. Non-Functional Requirements

- **Browser support**: latest 2 stable versions of Chrome, Safari, Firefox, Edge; iOS Safari 16+; Chrome Android 110+.
- **Performance budgets**: see 6.9.
- **Security**: HTTPS only; XSS-safe rendering (no `dangerouslySetInnerHTML` on user data); validated user input; no secrets in client bundle; CSP headers configured at deploy; SameSite cookies.
- **Reliability**: graceful error boundaries; retry-on-fail (single retry) for safe GET requests; never lose cart state on a transient failure.
- **Maintainability**: TypeScript strict mode; ESLint + Prettier enforced; modular architecture; barrel exports; no cross-module reach-arounds.
- **Observability hooks**: console errors must be zero in production build; logger surface is in place for future Sentry/Logflare wiring.
- **Bundle size**: initial JS ≤ 200KB gzip on the home route; PDP ≤ 250KB gzip.

---

## 8. SEO Requirements

- Server-rendered pages by default (App Router RSC + SSR).
- `<title>` and `<meta name="description">` per page via the Next.js Metadata API.
- Canonical URLs per page.
- Open Graph (`og:title`, `og:description`, `og:image`, `og:type=website|product`).
- Twitter Card (`summary_large_image`).
- Product JSON-LD on PDP including price, availability, currency, brand, rating.
- BreadcrumbList JSON-LD on category/product pages.
- `sitemap.xml` generated from product + static page data.
- `robots.txt` allowing crawlers in production, disallowing in preview.
- Locale alternates per page (`alternates.languages` in metadata).
- Lazy-loaded images use `loading="lazy"`; hero/above-the-fold use `priority`.

---

## 9. i18n Requirements

- Default locale: `en`.
- Supported initially: `en`, `uk`.
- URL strategy: **always** prefix path with locale (`/en/...`, `/uk/...`; `localePrefix: 'always'`). No bare URLs; `/` redirects to `/en`.
- Locale switch preserves pathname **and** query params.
- Cookie persistence of selected locale (`NEXT_LOCALE`).
- All user-facing strings live in `src/i18n/messages/<locale>.json`.
- Numbers, dates, and currencies are formatted with `Intl.NumberFormat` / `Intl.DateTimeFormat` based on the active locale.
- Currency is **EUR only** in V1: `en` → `€1,199`; `uk` → `1 199 €`. Multi-currency (UAH) is V2.
- Money amounts are stored as **integer minor units (cents)** — see `docs/claude/TECHNICAL_ARCHITECTURE.md` §8.
- Translation keys use dot-namespaced paths (e.g. `cart.empty.title`).
- Missing keys fall back to the default locale and log a dev warning.
- RTL not required for V1 (English/Ukrainian are both LTR).

---

## 10. Responsive Design Requirements

- **Breakpoints**:
  - Mobile: 320–767px
  - Tablet: 768–1023px
  - Desktop: 1024–1439px
  - Wide: 1440px+
- Mobile-first CSS via styled-components `@media (min-width: ...)`.
- Touch targets ≥ 44×44px.
- Navigation collapses to a drawer on ≤ 1023px.
- Sticky add-to-cart bar on mobile PDP.
- Tables collapse into stacked layouts on mobile.
- Images served at appropriate sizes via `next/image` `sizes`.

---

## 11. Accessibility Requirements — HARD V1 REQUIREMENT (decision 2026-07-06)

**Target: WCAG 2.2 AA.** Accessibility is not optional and cannot be deferred from V1. Serious accessibility issues are **blockers** (QA / Review and Devil's Advocate treat them as such — see `docs/claude/AGENTS_PLAN.md` Blocker Rules). **No phase can be approved if:** core user flows are not keyboard accessible, screen-reader basics are broken, or focus management is broken in any drawer, modal, menu, filter, cart, or checkout surface.

### Structure & semantics
- Semantic HTML first — landmarks (`header`, `nav`, `main`, `footer`), correct heading structure (one `h1`, no skipped levels).
- "Skip to main content" link as the first focusable element.
- `<html lang>` correct per locale (`en` / `uk` routes).

### Keyboard & focus
- Keyboard navigation across **all** interactive elements; no keyboard traps.
- Visible focus states for all focusable elements (never `outline: none` without a replacement ring; inverse ring on gold/ivory surfaces).
- Drawers, modals, menus — including the cart drawer, mobile menu, and filter drawer — must have: focus trap while open, Escape closes, focus returns to the trigger on close, and body scroll lock.

### Controls & forms
- Icon-only buttons (cart, hamburger, close ×, avatar, search) have accessible names (`aria-label`); the cart button's label includes the count.
- Inputs have programmatically associated labels; required fields marked.
- Inline errors associated via `aria-describedby` + `aria-invalid`; announced via `aria-live="polite"`.
- Disabled states are perceivable and understandable (not conveyed by dimming alone).
- Touch targets ≥ 44×44px on mobile (see §10).

### Content & feedback
- Color contrast ≥ 4.5:1 for body text, ≥ 3:1 for large text and UI components (WCAG AA).
- Color is never the sole carrier of meaning (e.g. rating stars carry `aria-label="Rated 4.8 of 5"`; status pills carry text).
- Toasts and important async feedback are announced (`aria-live="polite"`); loading, empty, and error states are accessible (perceivable by screen readers, retry CTAs focusable).
- Product images have meaningful `alt`; decorative images use `alt=""`.
- `prefers-reduced-motion: reduce` disables non-essential motion (drawer slides, card lifts, skeleton shimmer, toast rise).

### Verification (see also `docs/claude/IMPLEMENTATION_PLAN.md` Phase 16, `docs/claude/TASK_BREAKDOWN.md` T-140)
- Automated axe checks (zero serious/critical violations) on every route; axe assertions in Playwright where practical.
- Playwright E2E covers keyboard navigation for critical flows.
- QA manually verifies **keyboard-only** operation of: header navigation, search/typeahead, product filters (desktop + mobile drawer), mobile menu, cart drawer, checkout forms, auth forms, and profile/account navigation.

---

## 12. Error / Loading / Empty State Requirements

### 12.1 Loading
- Per-route `loading.tsx` for first paint placeholders.
- Skeleton cards for product lists.
- Skeleton blocks for PDP (image, title, price, specs).
- Spinner on submit buttons; button disabled to prevent double submission.
- Suspense boundaries around async client components.

### 12.2 Error
- App-level error boundary via App Router `error.tsx` with a "Try again" CTA.
- Inline form errors via Zod messages, surfaced under each field.
- Non-field form errors shown in a banner above the form.
- Network error toasts (custom `Toast` primitive from `src/shared/ui/`) include a retry action where safe.
- 404 via `not-found.tsx` with a search bar + popular categories.

### 12.3 Empty
- Empty cart: illustration + "Browse products" CTA.
- Empty search: "No results for «X» — try Y or Z" + reset.
- Empty orders: "You haven't placed any orders yet" + CTA to home.
- Empty filtered list: "No products match these filters" + "Clear filters".

---

## 13. Out of Scope (V1)

Full classification lives in `docs/claude/RELEASE_ROADMAP.md` §5. Summary of what V1 does **not** include:

**Deferred to V2** (must be absent from the V1 DOM, not merely disabled):
- Promo code input + `NOVA10` mock behavior.
- Wishlist (heart icons on cards/PDP, wishlist account tab).
- Social sign-in buttons (Apple/Google) and real OAuth.
- Buy Now shortcut on PDP (V2 optional, after UX validation).
- Multi-address CRUD ("add address" tile, delete; V1 shows/edits the default address only).
- Reorder / "Buy again" buttons.
- Multi-currency (UAH under `uk`); V1 is EUR-only.
- User-submitted reviews (V1 shows read-only rating aggregates from fixtures).
- Real product photography (V1 ships placeholder SVG glyphs).
- Cookie consent + analytics.
- Forgot-password flow (link renders; no flow behind it).
- Dedicated category landing pages (`/categories/[slug]`).

**Deferred to V3:**
- Real payment processing (Stripe/PayPal).
- Real backend API (V1/V2 run on mocks).
- Observability (Sentry, Web Vitals reporting).

**Backlog / not planned:**
- Compare, live chat, admin/CMS, push notifications, A/B testing infrastructure, PWA, RTL, loyalty, gift cards.
