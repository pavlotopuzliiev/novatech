# PROJECT_SPEC.md — Electronics Store

## 1. Project Overview

A premium e-commerce web application for an electronics retailer. The site showcases consumer electronics (smartphones, laptops, audio, cameras, accessories, etc.) and supports the full purchase funnel from browsing to order placement and account management.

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
| Product Listing   | `/products`                        | RSC + URL   | Catalog with filters, sorting, pagination                |
| Category Listing  | `/categories/[slug]`               | RSC + ISR   | Catalog scoped to a category                             |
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

All routes are locale-prefixed: `/<locale>/...` (e.g. `/en/products`, `/uk/cart`).

---

## 5. Main User Flows

### 5.1 Anonymous browse → purchase
1. User lands on Home.
2. Picks a category from the navigation or a featured tile.
3. Filters/sorts the listing.
4. Opens a product, browses gallery, reads specs.
5. Adds to cart → cart drawer / mini-cart shows confirmation.
6. Proceeds to checkout.
7. Registers or logs in (or checks out as guest if enabled in V1.1).
8. Fills shipping → fills payment → reviews → places order.
9. Sees confirmation screen with order number.

### 5.2 Returning customer
1. Logs in → resumes any persisted cart.
2. Proceeds straight to checkout with saved address.

### 5.3 Search
1. Uses the header search bar.
2. Sees recent searches + typeahead suggestions (V1.1; V1 may be plain).
3. Submits → lands on results → opens product.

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
- Filter by: category, brand, price range, rating, in-stock, attribute facets (e.g. RAM, color).
- Sort by: price asc/desc, newest, popularity, rating.
- Out-of-stock products shown with disabled add-to-cart and "out of stock" badge.
- Filter and sort state is reflected in the URL (shareable, bookmarkable).

### 6.2 Product Details (PDP)
- Image gallery with thumbnails + zoom (or lightbox).
- Title, short description, full description, structured specs table.
- Price (with original price + discount % when on sale).
- Currency formatting per locale.
- Quantity selector + Add to Cart.
- Stock indicator (in stock / low stock / out of stock).
- Reviews block (read-only summary in V1; user-submitted reviews in V1.1).
- Related/similar products (4–6 cards).
- Breadcrumbs.
- Shareable URL + OG image.
- JSON-LD Product structured data.

### 6.3 Cart
- Add, update quantity, remove item.
- Persist across reloads (localStorage); sync with server when logged in.
- Show line items, subtotal, estimated shipping, tax, total.
- Apply promo code field (server-validated; UI present even if mocked).
- Empty cart state with CTA to "Browse products".

### 6.4 Checkout
- Stepper: Shipping → Payment → Review → Confirm.
- Address form with Zod validation.
- Payment form placeholder (Stripe-style UI; integration is mockable).
- Editable order summary on the side.
- Place order → server returns order ID → redirect to success page.
- Server errors are surfaced inline, not just as a toast.

### 6.5 Auth
- Register with email + password (Zod-validated).
- Login with email + password.
- "Forgot password" link (placeholder route).
- Logout from header user menu.
- Session via JWT (mocked) — stored in HttpOnly cookie if a server is present; otherwise localStorage with explicit caveats.
- Profile pages are route-guarded; unauthenticated users are redirected to `/login?next=...`.

### 6.6 Profile
- View and edit personal info (first name, last name, email, phone).
- Manage shipping addresses (add, edit default, delete).
- View order history with status badges.
- View individual order details.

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
- Code-split modules — vendor chunks separated; AntD imports tree-shaken.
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
- URL strategy: prefix path with locale (`/en/...`, `/uk/...`).
- Cookie persistence of selected locale (`NEXT_LOCALE`).
- All user-facing strings live in `src/i18n/messages/<locale>.json`.
- Numbers, dates, and currencies are formatted with `Intl.NumberFormat` / `Intl.DateTimeFormat` based on the active locale.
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

## 11. Accessibility Requirements

- Target: WCAG 2.1 AA.
- Semantic HTML — landmarks (`header`, `nav`, `main`, `footer`), headings in order.
- Keyboard navigation across all interactive elements; visible focus states (never `outline: none` without replacement).
- ARIA roles/labels for icon-only buttons, dialogs, modals.
- Color contrast ≥ 4.5:1 for body text, ≥ 3:1 for large text and UI components.
- "Skip to main content" link as the first focusable element.
- Form labels programmatically associated; required fields marked.
- Inline errors associated to inputs via `aria-describedby`; announced via `aria-live="polite"`.
- `prefers-reduced-motion: reduce` disables non-essential motion.
- Dialogs/drawers trap focus, restore focus on close.
- Color is never the sole carrier of meaning.
- Images have `alt`; decorative images use `alt=""`.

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
- Network error toasts (`react-hot-toast` or AntD `notification`) include a retry action where safe.
- 404 via `not-found.tsx` with a search bar + popular categories.

### 12.3 Empty
- Empty cart: illustration + "Browse products" CTA.
- Empty search: "No results for «X» — try Y or Z" + reset.
- Empty orders: "You haven't placed any orders yet" + CTA to home.
- Empty filtered list: "No products match these filters" + "Clear filters".

---

## 13. Out of Scope (V1)

- Real payment processing (Stripe/PayPal). UI present; integration stubbed.
- User-submitted reviews and ratings (V1 is read-only summary).
- Wishlist / Compare.
- Live chat / support widget.
- Admin / CMS interfaces.
- Push notifications.
- A/B testing infrastructure.
