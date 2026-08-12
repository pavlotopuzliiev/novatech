# TECHNICAL_ARCHITECTURE.md — Electronics Store

## 1. Recommended Next.js Routing Approach — App Router

**Decision: Next.js App Router (Next.js 15+, latest stable major, pinned in `package.json`).**

### Why App Router
- **SEO-first** — Native Metadata API, streaming SSR, and React Server Components produce fully rendered HTML. Critical for product pages where crawlable content + structured data drive discovery.
- **Built-in special files** — `loading.tsx`, `error.tsx`, `not-found.tsx`, `layout.tsx` directly map to the spec's required loading / error / empty / layout patterns. No bespoke wrapper components needed.
- **i18n routing** — Middleware-driven locale routing pairs cleanly with `next-intl` and works on both server and client components.
- **Performance** — RSC reduces JS shipped to the client. Redux and styled-components are isolated to client-component boundaries where interactivity is actually needed.
- **Modern data fetching** — native `fetch` with built-in caching, revalidation, and tag-based invalidation removes the SWR/RTKQ boilerplate for read paths (and is why the API layer wraps `fetch`, not Axios — see §5). RTK still used for client-side mutations + global UI state.
- **Future-proof** — All new Next.js features (Partial Pre-Rendering, Server Actions) ship to App Router first.

### Trade-offs and how we handle them
- **styled-components — LOCKED for V1 (decision 2026-07-06).** styled-components is the mandatory, approved styling solution for V1. It is **not** to be replaced with CSS Modules, Tailwind, vanilla-extract, Emotion, or anything else, and the decision is not reopened unless styled-components becomes a real implementation blocker (escalate via `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` §10 if so). We accept the RSC/performance trade-off (maintenance mode; client-only — every styled component forces `'use client'`) and control it through: careful server/client boundaries, small client islands, no Ant Design, no unnecessary client state, and strict bundle/performance budgets (`docs/claude/PROJECT_SPEC.md` §7). SSR needs the `StyledComponentsRegistry` server component to flush styles during streaming — documented in §10.
- **Redux + RSC** — Store provider must live in a `'use client'` component mounted under the root layout. Documented in §6.
- **No Ant Design in V1** — the design requires fully custom NovaTech primitives (`src/shared/ui/`), native `<select>`s, and a custom Toast/Modal/Drawer; AntD would add bundle weight, an SSR registry, and token-mapping for no remaining use case. Reconsider only in V2/V3 if admin/dashboard/data-table/date-picker/upload surfaces appear (Architect approval required).

### Pages Router considered and rejected
- Pages Router still works but has weaker built-in support for the loading/error/not-found patterns the spec requires.
- It lacks RSC, which is the single largest performance lever for a content-heavy e-commerce site.
- It would force us into `getServerSideProps`/`getStaticProps` ceremony rather than colocated data fetching.

---

## 2. Adapting the Provided Folder Structure to Next.js

The provided structure is a React/Vite-style layout with `App.tsx`, `index.tsx`, `router/`, and `pages/` as folders of view components. We preserve every top-level folder and the modular architecture, and make these minimal adaptations:

| Provided      | Adapted to App Router                                                                                                        |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `App.tsx`     | Removed. `src/app/layout.tsx` is the root layout; providers live there.                                                       |
| `index.tsx`   | Removed. Next.js handles bootstrap and hydration.                                                                             |
| `router/`     | Kept as **route constants and helpers** (`src/router/routes.ts`). Actual routing is the `src/app/` file-system tree.          |
| `pages/`      | **Renamed to `src/views/`** — page-level composition components (not Next.js routing). Each `src/app/<segment>/page.tsx` is a thin wrapper that imports the matching composition from `src/views/`. ⚠️ The name `src/pages/` is forbidden: Next.js would treat it as a **Pages Router** directory alongside `src/app/`, silently exposing provider-less routes (e.g. `/Cart`) and breaking the build on barrel files. |
| New: `src/app/`      | Next.js App Router routing tree (created).                                                                            |
| New: `src/i18n/`     | next-intl configuration, messages.                                                                                    |
| New: `src/styles/`   | GlobalStyle, theme, styled-components SSR registry.                                                                   |
| New: `src/middleware.ts` | Locale + auth middleware.                                                                                          |

---

## 3. Final Folder Structure

```
electronics-store/
├── public/
│   ├── icons/
│   ├── images/
│   └── og/
├── src/
│   ├── app/                                # ROUTING ONLY (App Router)
│   │   ├── layout.tsx                      # root layout (locale → children)
│   │   ├── not-found.tsx
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   └── [locale]/
│   │       ├── layout.tsx                  # locale-aware layout (providers, header, footer)
│   │       ├── loading.tsx
│   │       ├── error.tsx
│   │       ├── not-found.tsx
│   │       ├── page.tsx                    # Home (renders <HomePage/>)
│   │       ├── products/
│   │       │   ├── page.tsx                # Listing  (<ProductsListPage/>)
│   │       │   ├── loading.tsx
│   │       │   ├── error.tsx
│   │       │   └── [slug]/page.tsx         # PDP     (<ProductPage/>)
│   │       ├── search/page.tsx
│   │       ├── cart/page.tsx
│   │       ├── checkout/
│   │       │   ├── page.tsx
│   │       │   └── success/[orderId]/page.tsx
│   │       ├── login/page.tsx
│   │       ├── register/page.tsx
│   │       └── profile/
│   │           ├── layout.tsx              # auth-guarded layout
│   │           ├── page.tsx
│   │           └── orders/
│   │               ├── page.tsx
│   │               └── [id]/page.tsx
│   │
│   ├── api/                                # API LAYER (typed fetch wrapper)
│   │   ├── http.ts                         # apiFetch — thin typed wrapper over native fetch
│   │   ├── AuthAPI.ts
│   │   ├── ProductsAPI.ts
│   │   ├── ProfileAPI.ts
│   │   ├── DataListsAPI.ts
│   │   ├── CartAPI.ts
│   │   ├── OrdersAPI.ts
│   │   ├── __mocks__/                      # JSON fixtures for MSW
│   │   └── index.ts
│   │
│   ├── models/                             # DOMAIN TYPES
│   │   ├── apiError.model.ts
│   │   ├── auth.model.ts
│   │   ├── cart.model.ts
│   │   ├── dataLists.model.ts
│   │   ├── orders.model.ts
│   │   ├── pagination.model.ts
│   │   ├── products.model.ts
│   │   ├── profile.model.ts
│   │   └── index.ts
│   │
│   ├── modules/                            # FEATURE MODULES
│   │   ├── Auth/
│   │   │   ├── components/                 # presentational pieces (LoginForm.styles.ts, etc.)
│   │   │   ├── feature/                    # composed feature views (LoginFeature, RegisterFeature)
│   │   │   ├── helpers/
│   │   │   ├── hooks/
│   │   │   ├── store/                      # auth slice + selectors + thunks
│   │   │   ├── validation/                 # zod schemas
│   │   │   └── index.ts
│   │   ├── Cart/
│   │   │   ├── components/                 # CartLine, CartSummary, MiniCart
│   │   │   ├── feature/                    # CartFeature, MiniCartFeature, CheckoutFeature
│   │   │   ├── helpers/                    # totals math, currency helpers
│   │   │   ├── hooks/                      # useCart, useCartTotals
│   │   │   ├── store/
│   │   │   ├── validation/                 # address / payment schemas
│   │   │   └── index.ts
│   │   ├── DataLists/
│   │   │   ├── components/
│   │   │   ├── feature/                    # CategoriesNav, BrandsFilter
│   │   │   ├── helpers/
│   │   │   ├── hooks/                      # useCategories, useBrands (no Redux slice — RSC props/fetch)
│   │   │   └── index.ts
│   │   ├── Home/
│   │   │   ├── components/                 # Hero, FeaturedCategories, PromoBanner
│   │   │   ├── feature/                    # HomeFeature
│   │   │   ├── helpers/
│   │   │   ├── hooks/
│   │   │   └── index.ts
│   │   ├── Layout/
│   │   │   ├── components/                 # Header, Footer, Drawer, LanguageSwitcher, UserMenu
│   │   │   ├── feature/                    # AppShell
│   │   │   ├── helpers/
│   │   │   ├── hooks/                      # useScrollDirection, useDrawer
│   │   │   ├── store/                      # ui slice (drawers, toast)
│   │   │   └── index.ts
│   │   ├── PagesCommon/
│   │   │   ├── components/                 # Breadcrumbs, PageHeader, EmptyState, ErrorState
│   │   │   ├── feature/
│   │   │   ├── helpers/
│   │   │   ├── hooks/
│   │   │   └── index.ts
│   │   ├── Products/
│   │   │   ├── components/                 # ProductCard, ProductGallery, SpecsTable, PriceTag
│   │   │   ├── feature/                    # ProductsListFeature, ProductDetailsFeature, FiltersFeature
│   │   │   ├── helpers/
│   │   │   ├── hooks/                      # useProductFilters (URL is the source of truth — no slice)
│   │   │   └── index.ts
│   │   └── Profile/
│   │       ├── components/
│   │       ├── feature/                    # ProfileFeature, OrdersListFeature, OrderDetailFeature
│   │       ├── helpers/
│   │       ├── hooks/                      # server/API data via hooks — no Redux slice
│   │       ├── validation/
│   │       └── index.ts
│   │
│   ├── views/                              # PAGE-LEVEL COMPOSITION COMPONENTS
│   │   │                                   # (NOT src/pages/ — that would activate the Pages Router)
│   │   ├── Cart/
│   │   │   └── index.tsx                   # <CartView/> — composes Cart module pieces
│   │   ├── Checkout/
│   │   ├── Home/
│   │   ├── Login/
│   │   ├── Register/
│   │   ├── Product/                        # PDP
│   │   ├── ProductsList/
│   │   ├── Profile/
│   │   ├── ProfileOrders/
│   │   ├── ProfileOrderDetail/
│   │   ├── SearchProducts/
│   │   └── index.ts
│   │
│   ├── router/
│   │   ├── routes.ts                       # route path constants (typed builders)
│   │   ├── guards.ts                       # server-side auth check helpers
│   │   └── index.ts
│   │
│   ├── shared/
│   │   ├── components/                     # generic shared (Logo, Container, Section)
│   │   ├── constants/
│   │   ├── hooks/                          # useMediaQuery, useDebounce, useLocalStorage
│   │   ├── icons/                          # SVG icon components
│   │   ├── theme/                          # styled-components typed module declaration
│   │   ├── types/                          # global type utilities
│   │   ├── ui/                             # design system primitives: Button, Input, Select, Card, Badge, Skeleton, Tooltip
│   │   └── utils/                          # formatPrice, formatDate, classNames helpers
│   │
│   ├── store/
│   │   ├── hooks.ts                        # typed useAppDispatch / useAppSelector
│   │   ├── index.ts
│   │   ├── rootReducer.ts
│   │   ├── store.ts
│   │   ├── middleware/                     # logger (dev), persistence
│   │   └── providers/
│   │       └── StoreProvider.tsx           # 'use client' wrapper used in layout
│   │
│   ├── i18n/
│   │   ├── config.ts                       # locales, defaultLocale
│   │   ├── routing.ts                      # next-intl shared pathnames
│   │   ├── request.ts                      # getRequestConfig
│   │   └── messages/
│   │       ├── en.json
│   │       └── uk.json
│   │
│   ├── styles/
│   │   ├── GlobalStyle.ts
│   │   ├── theme.ts
│   │   └── registry.tsx                    # StyledComponentsRegistry
│   │
│   ├── lib/
│   │   ├── env.ts                          # validated env access (Zod)
│   │   ├── logger.ts
│   │   └── seo.ts                          # metadata helpers
│   │
│   ├── mocks/                              # MOCK LAYER (see §15)
│   │   ├── adapter/                        # mock data adapter — direct fixture reads (works in RSC/build)
│   │   ├── handlers/                       # MSW request handlers (tests + browser flows)
│   │   ├── browser.ts                      # MSW browser worker (tests / optional dev)
│   │   └── server.ts                       # MSW node server (Vitest)
│   │
│   ├── test/                               # test utilities (render helpers, factories, setup)
│   │
│   └── middleware.ts                       # next-intl locale middleware
│
├── tests/
│   └── e2e/                                # Playwright E2E specs
├── .github/
│   └── workflows/ci.yml                    # CI: lint, typecheck, format:check, build, test
├── .editorconfig
├── .env.example
├── .gitignore
├── .prettierrc
├── .prettierignore
├── CLAUDE.md                               # condensed operational rules for agents (read first)
├── eslint.config.mjs                       # ESLint 9 flat config
├── next.config.mjs
├── package.json
├── playwright.config.ts
├── vitest.config.ts
├── README.md
├── tsconfig.json
└── docs/
    ├── claude/                             # Claude/planning docs (read CLAUDE.md at repo root first)
    │   ├── RELEASE_ROADMAP.md              # V1 scope authority
    │   ├── PROJECT_SPEC.md
    │   ├── TECHNICAL_ARCHITECTURE.md       # (this document)
    │   ├── IMPLEMENTATION_PLAN.md
    │   ├── TASK_BREAKDOWN.md
    │   ├── AGENTS_PLAN.md
    │   ├── OPTIMIZATION_REPORT.md
    │   ├── process/FEATURE_DELIVERY_WORKFLOW.md
    │   └── design/                         # DESIGN_TOKENS.md, DESIGN_IMPLEMENTATION_BRIEF.md, INTERACTION_SPEC.md
    └── design/novatech/                    # design prototype assets (incl. stale casinoshka _ds — never import)
```

---

## 4. Module Responsibilities

| Module        | Responsibility                                                                            | Exports via `index.ts`                                      |
| ------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `Auth`        | Sign in, register, session lifecycle, route guards                                        | `LoginFeature`, `RegisterFeature`, `authSlice`, `useAuth`   |
| `Cart`        | Cart state, add/remove/update items, totals, persistence, checkout                        | `CartFeature`, `MiniCart`, `CheckoutFeature`, `cartSlice`   |
| `DataLists`   | Categories, brands, lookup data (server-fetched; no Redux slice)                          | `useCategories`, `useBrands`                                |
| `Home`        | Hero, featured categories, promotions, new arrivals                                       | `HomeFeature`                                               |
| `Layout`      | Header, footer, drawer, language switcher, user menu, AppShell                            | `AppShell`, `Header`, `Footer`                              |
| `PagesCommon` | Breadcrumbs, PageHeader, EmptyState, ErrorState — UI shared across page templates          | `Breadcrumbs`, `EmptyState`, `ErrorState`                   |
| `Products`    | Listing, filters, sorting, PDP gallery, specs, related products                            | `ProductsListFeature`, `ProductDetailsFeature`, `FiltersFeature` |
| `Profile`     | Profile info, addresses, orders list, order detail                                        | `ProfileFeature`, `OrdersListFeature`, `OrderDetailFeature` |

**Rules:**
- A module's `index.ts` is the only allowed import surface for the rest of the app.
- Cross-module reach-arounds (e.g. `modules/Cart/components/...` from `modules/Products`) are forbidden by ESLint rules.
- Page composition components in `src/views/` may import from multiple modules' barrels. Modules must not import from `src/views/`.

---

## 5. API Layer Architecture

**Decision: a thin typed wrapper over native `fetch` — no Axios.**

Why not Axios in an App Router project:
- Next.js instruments only native `fetch` for its server-side caching, ISR revalidation, and tag-based invalidation. Axios calls bypass all of it, which would silently void the "RSC + ISR" rendering strategy in `docs/claude/PROJECT_SPEC.md` §4.
- MSW v2 intercepts `fetch` natively in both browser and Node.
- One less runtime dependency (~30KB) against a 200KB initial-JS budget.
- Interceptor behavior (auth header, error normalization) is ~40 lines of plain code inside the wrapper.

### 5.1 Typed fetch wrapper — `src/api/http.ts`
```ts
import { env } from '@/lib/env';
import { toApiError } from './apiError';

interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  params?: Record<string, string | number | boolean | string[] | undefined>;
  body?: unknown;                    // JSON-serialized automatically
  next?: NextFetchRequestConfig;     // revalidate / tags — passed straight to fetch
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const url = buildUrl(env.NEXT_PUBLIC_API_URL, path, options.params);
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  await attachAuth(headers); // reads cookie: next/headers on server, document.cookie on client

  const res = await fetch(url, {
    ...options,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) throw await toApiError(res); // normalized ApiError (§5.3)
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}
```
- Server components pass `next: { revalidate, tags }` through for ISR/tag invalidation.
- Timeouts via `AbortSignal.timeout(15_000)` where needed.
- Auth attachment and error normalization live inside the wrapper — the "interceptor" concept survives, just without Axios.

### 5.2 API classes
Each domain owns a static class. Methods return typed promises. No fetch logic anywhere outside `src/api/`. When `NEXT_PUBLIC_USE_MOCK_API=true`, API classes delegate to the mock data adapter instead of the network (see §15) — call sites never know the difference.

```ts
// src/api/ProductsAPI.ts
import { apiFetch } from './http';
import { mockAdapter } from '@/mocks/adapter';

const useMock = env.NEXT_PUBLIC_USE_MOCK_API;

export class ProductsAPI {
  static getList(params: ProductListParams) {
    if (useMock) return mockAdapter.products.getList(params);
    return apiFetch<Paginated<Product>>('/products', { params, next: { revalidate: 60 } });
  }
  static getBySlug(slug: string) {
    if (useMock) return mockAdapter.products.getBySlug(slug);
    return apiFetch<Product>(`/products/${slug}`, { next: { revalidate: 60 } });
  }
  static getRelated(id: string) {
    if (useMock) return mockAdapter.products.getRelated(id);
    return apiFetch<Product[]>(`/products/${id}/related`);
  }
}
```

### 5.3 Error normalization
All API errors become a typed `ApiError`:
```ts
export interface ApiError {
  status: number;
  code: string;          // 'AUTH_REQUIRED', 'VALIDATION_FAILED', etc.
  message: string;       // user-facing message (localized key if available)
  fields?: Record<string, string>; // field-level errors for forms
  cause?: unknown;
}
```
Consumers can do `try { await ProductsAPI.getList(...) } catch (e) { if (isApiError(e)) ... }`.

### 5.4 Server vs Client usage
- **Server components**: call API classes directly inside `page.tsx` / route handlers. Auth token is read from cookies via `next/headers`.
- **Client components**: call via Redux thunks or feature hooks — never directly from visual components.

### 5.5 Caching
- Server-side: Next.js `fetch` cache primitives (`revalidate`, `tags`) passed through `apiFetch` — this works because the wrapper uses native `fetch`.
- Client-side: no client-side request cache in V1; add RTK Query later only if a real need appears.

---

## 6. Redux Store Structure

### 6.1 Slices — V1 has exactly three

| Slice         | Owner module     | Contents                                                                                          |
| ------------- | ---------------- | ------------------------------------------------------------------------------------------------- |
| `auth`        | `Auth`           | `{ user, status, error }` — session cookie is the token carrier (§16)                             |
| `cart`        | `Cart`           | `{ items, status }` — totals are **derived** via memoized selectors, not stored                   |
| `ui`          | `Layout`         | `{ mobileMenuOpen, cartDrawerOpen, filterDrawerOpen, toast: ToastState }`                         |

**Deliberately not Redux slices** (removed in the 2026-07-06 reconciliation — do not reintroduce without a Devil's Advocate-reviewed justification):
- ~~`productsFilters`~~ — filters/sort/search/pagination live in the **URL** (§7); components read them via `useProductFilters()`. No Redux mirror in V1.
- ~~`dataLists`~~ — categories/brands are server-fetched reference data, passed as RSC props (or fetched in a feature hook where a client component needs them).
- ~~`profile`~~ — profile info, addresses, and orders are server/API data: fetched by the route's server component or a feature hook, mutated via API calls, refetched on change. They are not cross-page client state.

### 6.2 Store wiring
```
src/store/
├── store.ts                  # configureStore + middleware
├── rootReducer.ts            # combineReducers — slices imported from modules
├── hooks.ts                  # typed useAppDispatch, useAppSelector
├── middleware/
│   ├── persistence.ts        # localStorage persistence for cart (SSR-guarded)
│   └── logger.ts             # dev-only
└── providers/
    └── StoreProvider.tsx     # 'use client' — used in src/app/[locale]/layout.tsx
```

### 6.3 RSC-compatible provider
```tsx
// src/store/providers/StoreProvider.tsx
'use client';
import { Provider } from 'react-redux';
import { makeStore } from '../store';
import { useRef } from 'react';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const ref = useRef<ReturnType<typeof makeStore> | null>(null);
  if (!ref.current) ref.current = makeStore();
  return <Provider store={ref.current}>{children}</Provider>;
}
```
A `makeStore()` factory is preferred over a singleton so the store is per-request on the server.

---

## 7. When to Use Redux vs Local State vs URL State vs RSC props

### Use Redux for (V1 — exhaustive list):
- Auth/session state (`auth`).
- Cart (cross-page, persisted) (`cart`).
- Global UI state shared across distant components (drawers open, toast) (`ui`).

### Use **URL search params** for:
- Filters, sorting, pagination, search query.
- These belong in the URL because they must be shareable, bookmarkable, and survive reload.
- A small client hook (`useProductFilters`) wraps `useSearchParams` + a typed Zod schema and is the single read/write path. There is **no** Redux mirror in V1.

### Use **server/API data + feature hooks** for:
- User profile, addresses, order history, order detail — fetched server-side (or via a hook), mutated through API calls, refetched after mutation.
- Reference data (categories, brands) — fetched in server components and passed down as props.

### Use **local component state** for:
- Form field values before submit (with `react-hook-form`).
- Modal/popover open state confined to one screen.
- Hover/focus state.
- Image carousel index, accordion open state.
- Quantity stepper before "add to cart".

### Use **server-fetched RSC props** for:
- Initial data on PDPs, listings, home — fetched on the server and passed into client components as props or initial state.
- Reference data dehydrated and rehydrated into Redux on the client.

---

## 8. Data Models

`src/models/products.model.ts`:
```ts
export type Currency = 'EUR'; // V1 is EUR-only; widened to 'EUR' | 'UAH' in V2 (multi-currency)

export interface Money {
  /**
   * Integer MINOR units (euro cents): €1,199.00 → 119900.
   * Never floats — all math (line totals, subtotals, shipping threshold) is integer math.
   * Formatting divides by 100 at the display edge only: formatPrice(money, locale).
   */
  amount: number;
  currency: Currency;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProductSummary {
  id: string;
  slug: string;
  title: string;
  brand: { id: string; name: string };
  price: Money;
  originalPrice?: Money;
  image: ProductImage;
  rating: { average: number; count: number };
  inStock: boolean;
  badges?: ('new' | 'sale' | 'featured')[];
}

export interface Product extends ProductSummary {
  description: string;
  images: ProductImage[];
  colors?: string[];     // PDP color swatches; selected color carries onto the cart line
  inBox?: string[];      // "In the box" tab contents
  attributes: Record<string, string | number>;
  category: { id: string; slug: string; name: string };
  specs: Array<{ group: string; entries: Array<{ label: string; value: string }> }>;
}

export interface ProductListParams {
  categories?: string[];
  brands?: string[];
  priceMax?: number;     // minor units, matches the design's single "up to" range slider
  rating?: number;       // minimum rating (radio: 4 | 3 | undefined)
  inStock?: boolean;
  sort?: 'featured' | 'price_asc' | 'price_desc' | 'rating' | 'newest'; // 'featured' is default, omitted from URL
  page?: number;
  pageSize?: number;
  q?: string;
}
```

`src/models/cart.model.ts`:
```ts
export interface CartItem {
  productId: string;
  product: ProductSummary;
  color?: string;        // selected PDP color; lines are keyed by {productId, color}
  quantity: number;
  unitPrice: Money;      // lineTotal is derived (unitPrice.amount × quantity) — integer math
}

export interface Cart {
  items: CartItem[];
  subtotal: Money;
  shipping: Money;
  tax: Money;
  discount?: Money;
  total: Money;
  promoCode?: string;
}
```

`src/models/auth.model.ts`:
```ts
export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface Session {
  user: AuthUser;
  accessToken: string;
  refreshToken?: string;
  expiresAt: string; // ISO
}
```

`src/models/orders.model.ts`:
```ts
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  number: string;
  status: OrderStatus;
  placedAt: string;
  items: CartItem[];
  totals: Pick<Cart, 'subtotal' | 'shipping' | 'tax' | 'discount' | 'total'>;
  shippingAddress: Address;
  trackingNumber?: string;
}
```

`src/models/profile.model.ts`:
```ts
export interface Address {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  country: string;
  city: string;
  street: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface ProfileInfo extends AuthUser {
  phone?: string;
  addresses: Address[];
}
```

`src/models/apiError.model.ts`:
```ts
export interface ApiError {
  status: number;
  code: string;
  message: string;
  fields?: Record<string, string>;
  cause?: unknown;
}
export const isApiError = (e: unknown): e is ApiError =>
  typeof e === 'object' && e !== null && 'status' in e && 'code' in e;
```

`src/models/pagination.model.ts`:
```ts
export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
```

---

## 9. Validation Approach with Zod

- All forms with > 2 fields use Zod + `react-hook-form` + `@hookform/resolvers/zod`.
- Schemas live in `src/modules/<Module>/validation/`.
- Custom validation is acceptable for trivial forms (single-field search bar, qty stepper).
- Server validation errors mapped from `ApiError.fields` into `setError` on the form.

Example:
```ts
// src/modules/Auth/validation/login.schema.ts
import { z } from 'zod';
export const loginSchema = z.object({
  email: z.string().email('errors.invalidEmail'),
  password: z.string().min(8, 'errors.passwordMin'),
});
export type LoginInput = z.infer<typeof loginSchema>;
```
Translation keys are used as messages; the form layer resolves them via `useTranslations`.

---

## 10. Styling Architecture (styled-components)

> **Locked decision (2026-07-06):** styled-components is mandatory for V1. Do not propose or introduce an alternative styling solution (CSS Modules, Tailwind, vanilla-extract, Emotion, …). Reopening requires a real implementation blocker escalated per `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` §10.

### 10.1 SSR setup
- Enable `compiler.styledComponents` in `next.config.mjs`:
  ```js
  module.exports = { compiler: { styledComponents: { displayName: true, ssr: true } } };
  ```
- Provide a `StyledComponentsRegistry` component at `src/styles/registry.tsx` and mount it inside `src/app/layout.tsx`.

### 10.2 Conventions
- Each component owns a sibling `.styles.ts` file when styles are non-trivial:
  ```
  ProductCard/
    ProductCard.tsx
    ProductCard.styles.ts
    index.ts
  ```
- Only theme tokens — never hardcoded colors, spacing, or typography.
- Variants via prop discrimination (`$variant`, `$size`); transient props (`$`) prevent leaking to the DOM.
- Avoid global selectors except in `GlobalStyle.ts`.
- No `!important`.
- No inline `style` props for theming.

### 10.3 No Ant Design in V1
V1 does **not** install or use Ant Design — no `antd` dependency, no `AntdRegistry`, no `ConfigProvider`, no token mapping. Rationale:
- The NovaTech design requires fully custom primitives (`src/shared/ui/`) built with styled-components + theme tokens.
- The design explicitly uses **native `<select>`** for sort/country pickers, and custom Toast/Modal/Drawer — none of AntD's remaining strengths apply.
- AntD would consume a large share of the 200KB initial-JS budget and add SSR ceremony.

AntD may be reconsidered in V2/V3 **only** if admin/dashboard/data-table/date-picker/upload surfaces appear, and only with Frontend Architect approval (dependency gate).

---

## 11. Theme Structure

**The single source of truth for token values is `docs/claude/design/DESIGN_TOKENS.md` (NovaTech).** The sketch below shows the shape of `theme.ts` with the real NovaTech values — the Design System Agent must transcribe the full token set from docs/claude/design/DESIGN_TOKENS.md in Phase 3, collapsing near-neighbor values into the canonical scales that document proposes.

`src/styles/theme.ts` (shape + representative NovaTech values):
```ts
export const theme = {
  colors: {
    pageBase: '#08080A',            // body background
    background: '#0D0D0F',          // app frame charcoal
    surface: '#141317',             // cards, panels
    surfaceAlt: '#17161A',
    raised: '#1c1b20',
    drawer: '#101013',
    inputBg: '#0f0e12',
    overlay: 'rgba(4,4,6,.6)',
    text: {
      primary: '#F6F1E4',           // warm ivory
      secondary: '#C7BFA8',
      muted: '#9a9ea4',
      subtle: '#5b5f66',
      onGold: '#15140f',
      inverse: '#0D0D0F',
    },
    gold: {                          // used ONCE per view — checkout CTA, eyebrows, accents
      300: '#F1DA8C',
      400: '#E4C45C',                // focus ring, eyebrow text
      500: '#D4AF37',                // chip active fill, cart badge
      foil: 'linear-gradient(135deg, #F1DA8C 0%, #D4AF37 60%, #A8801F 100%)',
    },
    ivory: '#F6F1E4',               // the workhorse primary-CTA background
    state: {
      success: '#5FD79E',
      danger: '#E5484D',
    },
    line: {                          // hairline scale — full set in docs/claude/design/DESIGN_TOKENS.md §1.5
      default: 'rgba(255,255,255,.08)',
      control: 'rgba(255,255,255,.12)',
      strong: 'rgba(255,255,255,.16)',
      gold: 'rgba(212,175,55,.16)',
    },
  },
  typography: {
    fontFamily: {
      display: 'var(--font-display)',  // Manrope via next/font (Cyrillic subset mandatory)
      ui: 'var(--font-ui)',            // Inter via next/font (Cyrillic subset mandatory)
      mono: 'ui-monospace, Menlo, monospace',
    },
    // canonical size scale per docs/claude/design/DESIGN_TOKENS.md §2.3 note; display sizes via clamp()
    fontSize: { xxs: 10, xs: 11, sm: 12, md: 13, base: 14, lg: 15, xl: 17, '2xl': 20, '3xl': 24 },
    fontWeight: { regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800 },
    lineHeight: { tight: 1.0, snug: 1.05, tightUI: 1.1, normal: 1.5, relaxed: 1.6, loose: 1.7 },
    letterSpacing: { tight: '-0.03em', heading: '-0.02em', normal: '0', eyebrow: '0.22em', pill: '0.12em' },
  },
  spacing: { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32, 10: 40, 12: 48, 16: 64, 20: 80, 24: 96 },
  radii: { none: 0, sm: 6, md: 10, lg: 12, xl: 16, '2xl': 20, pill: 9999 },
  shadows: {
    md: '0 10px 28px rgba(0,0,0,.45)',   // card default
    lg: '0 20px 44px rgba(0,0,0,.4)',    // card hover
    xl: '0 22px 56px rgba(0,0,0,.6)',    // dropdowns
    drawerRight: '-30px 0 70px rgba(0,0,0,.6)',
    goldGlow: '0 0 0 1px rgba(212,175,55,.4), 0 10px 26px rgba(212,175,55,.16)',
  },
  breakpoints: { mobile: 0, tablet: 768, desktop: 1024, wide: 1440 },
  z: { base: 0, header: 60, dropdown: 70, scrim: 100, drawer: 101, toast: 110, modal: 1100 },
  motion: {
    ease: { lux: 'cubic-bezier(.2,.7,.2,1)', out: 'cubic-bezier(.16,1,.3,1)' },
    duration: { instant: '120ms', base: '220ms', drawer: '300ms', rise: '300ms', route: '350ms' },
  },
} as const;

export type AppTheme = typeof theme;
```

⚠️ Do **not** import anything from `docs/design/novatech/_ds/` (the stale casinoshka scaffold) at runtime — snapshot NovaTech values only. Where the DS token and the prototype disagree, the prototype wins (see docs/claude/design/DESIGN_TOKENS.md §14).

`src/shared/theme/typed.ts`:
```ts
import 'styled-components';
import { AppTheme } from '@/styles/theme';
declare module 'styled-components' {
  export interface DefaultTheme extends AppTheme {}
}
```

Light/dark theme support is reserved — V1 ships one theme as defined by the design.

---

## 12. i18n Architecture — next-intl

`next-intl` chosen over `next-i18next`:
- Native App Router support; works in server and client components.
- Locale-aware navigation helpers (`Link`, `useRouter`, `redirect`).
- ICU message format and rich text formatting.
- Smaller runtime when combined with RSC.

### Setup (next-intl modern APIs — `defineRouting` + `createNavigation`)
```
src/i18n/
├── routing.ts             # defineRouting({ locales, defaultLocale, localePrefix: 'always' })
├── navigation.ts          # createNavigation(routing) → Link, useRouter, usePathname, redirect
├── request.ts             # getRequestConfig — loads messages per request
└── messages/
    ├── en.json
    └── uk.json

src/middleware.ts          # createMiddleware(routing)
```

- URL pattern: `/<locale>/<path>` with **`localePrefix: 'always'`** — both locales are always prefixed; `/` redirects to `/en`. (Decision made 2026-07-06: unambiguous canonicals/hreflang, simpler middleware and tests; matches `docs/claude/PROJECT_SPEC.md` §4/§9.)
- Locale switching preserves pathname **and** search params (`usePathname` + `router.replace` from `createNavigation`).
- Cookie: `NEXT_LOCALE` set on switch for return-visit detection.
- Default locale: `en`.
- Server components: `getTranslations`; client components: `useTranslations`.
- Translation key convention: dot-namespaced (`cart.empty.title`, `auth.login.cta`) — namespaces catalogued in `docs/claude/design/INTERACTION_SPEC.md` §25.
- Missing keys log a dev warning and fall back to the default locale key.
- Deprecated APIs (`createSharedPathnamesNavigation`, `createLocalizedPathnamesNavigation`) must not be used.

---

## 13. Error Handling Strategy

| Layer            | Mechanism                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| HTTP             | `apiFetch` normalizes non-OK responses to `ApiError`; 401 triggers session refresh-or-logout flow      |
| UI segment       | `error.tsx` per route segment; renders ErrorState with "Try again" calling `reset()`                   |
| Forms            | Zod field errors → inline; non-field errors → banner above form                                         |
| Network/global   | Custom `Toast` primitive (`src/shared/ui/Toast`, driven by `ui.toast`) — system-wide issues only, not form errors |
| Not found        | `not-found.tsx` per segment + global; uses `notFound()` from `next/navigation` when data missing       |
| Runtime          | React error boundary auto-installed by App Router; explicit boundaries for risky third-party widgets   |
| Telemetry        | A `logger` surface in `src/lib/logger.ts` ready to be backed by Sentry/Logflare later                  |

---

## 14. Environment Variables

`.env.example`:
```
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_DEFAULT_LOCALE=en
NEXT_PUBLIC_SUPPORTED_LOCALES=en,uk
NEXT_PUBLIC_SITE_URL=https://shop.example.com
NEXT_PUBLIC_USE_MOCK_API=true
NEXT_PUBLIC_IMAGE_CDN=https://images.example.com
```

Rules:
- Only `NEXT_PUBLIC_*` vars are exposed to the client.
- Validated at startup with Zod in `src/lib/env.ts`; the app fails to boot on missing/invalid values.
- Secrets stay server-side and are accessed only from server code (`page.tsx`, route handlers, server actions).

---

## 15. Mock API Strategy

**Principle: the runtime mock is a data adapter behind the API layer, not a network interceptor.** Browser MSW cannot intercept what React Server Components, `generateMetadata`, `sitemap.ts`, or `next build` fetch on the server, and Node-side MSW inside the Next dev server is fragile. So:

### 15.1 Runtime mocks (dev / demo) — mock data adapter
- `src/mocks/adapter/` exports the same method surface as the real API classes, reading **JSON fixtures** from `src/api/__mocks__/` directly (no network at all).
- `NEXT_PUBLIC_USE_MOCK_API=true` makes each API class delegate to the adapter (see §5.2). This works identically in server components, client components, `generateMetadata`, sitemap generation, and production builds.
- The adapter provides:
  - Latency simulation (200–800ms, dev only) to exercise loading skeletons.
  - Failure toggles per endpoint (e.g. `?__fail=products`, or an env/localStorage flag) to exercise error states — including the checkout declined-payment path.
  - Real pagination, filtering, and sorting over the fixtures.
  - Deterministic data — no `Date.now()`/`Math.random()` in response bodies.

### 15.2 Test mocks — MSW v2
- **Vitest**: `src/mocks/server.ts` (`msw/node`) with handlers under `src/mocks/handlers/*` — used to test the `apiFetch` wrapper, `ApiError` normalization, and HTTP-level failure paths (4xx/5xx/network).
- **Playwright**: MSW handlers or route interception exercise browser-side failure flows where the adapter's failure toggles aren't sufficient.
- Handlers reuse the same fixtures from `src/api/__mocks__/` so adapter and MSW responses never drift.

### 15.3 Auth in mock mode
Login/register call a small Next.js **route handler** (`src/app/api/session/route.ts`) that validates against fixture users and sets the session cookie server-side. This keeps `requireAuth()` (which reads cookies via `next/headers`) working identically in mock and real modes. See §16.

When a real backend arrives (V3), set `NEXT_PUBLIC_USE_MOCK_API=false`; the adapter and fixtures remain for tests.

---

## 16. Authentication & Route Protection

- Authenticated routes: `/profile`, `/profile/orders`, `/profile/orders/[id]`, `/checkout`.
- **Session cookie contract (mock mode):** browser-side mocks cannot set HttpOnly cookies, so login/register go through a Next.js route handler (`/api/session`) that validates credentials against fixtures and sets the session cookie (`HttpOnly`, `SameSite=Lax`) on the response. Logout deletes it. This makes the server guard work identically in mock and real modes.
- Server guard: `src/router/guards.ts` exports `requireAuth()` used in protected `layout.tsx`/`page.tsx`; reads the session cookie via `next/headers` and calls `redirect('/login?next=...')` when absent.
- Client guard: `useAuth()` hook surfaces auth state; client-only screens can re-check.
- Middleware does *not* perform auth gating (kept for locale only) to avoid double-redirect complexity; gating is per-segment.

---

## 17. Build, Linting, Formatting, and Type Checking

### Tooling baseline (2026)
- **Next.js 15+** (latest stable major, pinned).
- **ESLint 9 with flat config** — `eslint.config.mjs` at the root. `next lint` and `.eslintrc.*` are **not** used; the `lint` script calls the ESLint CLI directly with `@next/eslint-plugin-next` (`configs.recommended` + `configs['core-web-vitals']`) + `typescript-eslint` + `eslint-plugin-react` + `eslint-plugin-react-hooks` + `eslint-plugin-jsx-a11y` + import rules + `eslint-config-prettier` last.
  - **Decision 2026-08-12 (Phase 2):** the wrapper package `eslint-config-next` is deliberately **not** used. At the pinned version (15.5.x) it ships only a legacy eslintrc config plus `@rushstack/eslint-patch`, with no native flat export — consuming it would require the `FlatCompat`/`extends` bridge this section forbids. Its underlying plugin `@next/eslint-plugin-next` does export native flat configs, so the composition above is assembled directly and the remaining plugins the wrapper used to bundle (react, react-hooks, jsx-a11y, import) are declared explicitly. Same rule coverage, no legacy bridge.
- **Module boundaries are enforced on resolved paths**, via `import/no-restricted-paths` zones generated from the module list in §4 — so `@/modules/Cart/components/X` and `../../Cart/components/X` are both caught. A specifier-pattern rule sees only the literal text and misses the relative spelling. `no-restricted-imports` is reserved for banned packages (`axios`, `lodash`, `antd`), the `src/pages/` path, and the stale `_ds` design system.
- **Prettier** for formatting; **Vitest + RTL** for unit/component tests; **Playwright** for E2E.

### Package scripts
```json
{
  "scripts": {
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
}
```

### Validation commands
| Command              | What it does                                |
| -------------------- | ------------------------------------------- |
| `npm install`        | Install dependencies                        |
| `npm run lint`       | ESLint (flat config), zero warnings allowed |
| `npm run typecheck`  | TypeScript strict check, no emit            |
| `npm run format:check` | Verify Prettier formatting                |
| `npm run build`      | Production build                            |
| `npm run test`       | Unit + component tests (Vitest)             |
| `npm run test:e2e`   | Playwright E2E (UI-flow changes only)       |

The first five must pass before any change is considered done; `test:e2e` additionally for UI-flow changes. CI (`.github/workflows/ci.yml`) runs the same gates on every push.
