# TECHNICAL_ARCHITECTURE.md — Electronics Store

## 1. Recommended Next.js Routing Approach — App Router

**Decision: Next.js App Router (Next.js 14/15).**

### Why App Router
- **SEO-first** — Native Metadata API, streaming SSR, and React Server Components produce fully rendered HTML. Critical for product pages where crawlable content + structured data drive discovery.
- **Built-in special files** — `loading.tsx`, `error.tsx`, `not-found.tsx`, `layout.tsx` directly map to the spec's required loading / error / empty / layout patterns. No bespoke wrapper components needed.
- **i18n routing** — Middleware-driven locale routing pairs cleanly with `next-intl` and works on both server and client components.
- **Performance** — RSC reduces JS shipped to the client. Redux, styled-components, and AntD are isolated to client-component boundaries where interactivity is actually needed.
- **Modern data fetching** — `fetch` with built-in caching, revalidation, and tag-based invalidation removes the SWR/RTKQ boilerplate for read paths. RTK still used for client-side mutations + global UI state.
- **Future-proof** — All new Next.js features (Partial Pre-Rendering, Server Actions) ship to App Router first.

### Trade-offs and how we handle them
- **styled-components SSR** — Needs a `StyledComponentsRegistry` server component to flush styles during streaming. Documented in §10.
- **Redux + RSC** — Store provider must live in a `'use client'` component mounted under the root layout. Documented in §6.
- **Ant Design** — Requires `AntdRegistry` from `@ant-design/nextjs-registry` to avoid FOUC on SSR. Documented in §10.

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
| `pages/`      | Kept as **page-level composition components** (not Next.js routing). Each `src/app/<segment>/page.tsx` is a thin wrapper that imports the matching composition from `src/pages/`. This preserves the requested modular separation while keeping `src/app/` as a routing-only tree. |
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
│   │       ├── categories/[slug]/page.tsx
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
│   ├── api/                                # API LAYER (Axios)
│   │   ├── http.ts                         # configured axios instance
│   │   ├── interceptors/
│   │   │   ├── auth.interceptor.ts
│   │   │   └── error.interceptor.ts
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
│   │   │   ├── hooks/                      # useCategories, useBrands
│   │   │   ├── store/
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
│   │   │   ├── hooks/                      # useProductFilters, useProductSort
│   │   │   ├── store/                      # filters slice (URL-synced)
│   │   │   └── index.ts
│   │   └── Profile/
│   │       ├── components/
│   │       ├── feature/                    # ProfileFeature, OrdersListFeature, OrderDetailFeature
│   │       ├── helpers/
│   │       ├── hooks/
│   │       ├── store/
│   │       ├── validation/
│   │       └── index.ts
│   │
│   ├── pages/                              # PAGE-LEVEL COMPOSITION COMPONENTS
│   │   ├── Cart/
│   │   │   └── index.tsx                   # <CartPage/> — composes Cart module pieces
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
│   ├── mocks/                              # MSW handlers
│   │   ├── handlers/
│   │   ├── browser.ts
│   │   └── server.ts
│   │
│   └── middleware.ts                       # next-intl + auth middleware
│
├── .editorconfig
├── .env.example
├── .eslintrc.cjs
├── .gitignore
├── .prettierrc
├── .prettierignore
├── next.config.mjs
├── package.json
├── README.md
├── tsconfig.json
└── PROJECT_SPEC.md (and other planning docs)
```

---

## 4. Module Responsibilities

| Module        | Responsibility                                                                            | Exports via `index.ts`                                      |
| ------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `Auth`        | Sign in, register, session lifecycle, route guards                                        | `LoginFeature`, `RegisterFeature`, `authSlice`, `useAuth`   |
| `Cart`        | Cart state, add/remove/update items, totals, persistence, checkout                        | `CartFeature`, `MiniCart`, `CheckoutFeature`, `cartSlice`   |
| `DataLists`   | Categories, brands, attribute facets, lookup data                                         | `useCategories`, `useBrands`, `dataListsSlice`              |
| `Home`        | Hero, featured categories, promotions, new arrivals                                       | `HomeFeature`                                               |
| `Layout`      | Header, footer, drawer, language switcher, user menu, AppShell                            | `AppShell`, `Header`, `Footer`                              |
| `PagesCommon` | Breadcrumbs, PageHeader, EmptyState, ErrorState — UI shared across page templates          | `Breadcrumbs`, `EmptyState`, `ErrorState`                   |
| `Products`    | Listing, filters, sorting, PDP gallery, specs, related products                            | `ProductsListFeature`, `ProductDetailsFeature`, `FiltersFeature` |
| `Profile`     | Profile info, addresses, orders list, order detail                                        | `ProfileFeature`, `OrdersListFeature`, `OrderDetailFeature` |

**Rules:**
- A module's `index.ts` is the only allowed import surface for the rest of the app.
- Cross-module reach-arounds (e.g. `modules/Cart/components/...` from `modules/Products`) are forbidden by ESLint rules.
- Page composition components in `src/pages/` may import from multiple modules' barrels. Modules must not import from `src/pages/`.

---

## 5. API Layer Architecture

### 5.1 Axios instance — `src/api/http.ts`
```ts
import axios from 'axios';
import { env } from '@/lib/env';
import { attachAuth } from './interceptors/auth.interceptor';
import { normalizeError } from './interceptors/error.interceptor';

export const http = axios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
  timeout: 15_000,
  withCredentials: true,
});

http.interceptors.request.use(attachAuth);
http.interceptors.response.use((res) => res, normalizeError);
```

### 5.2 API classes
Each domain owns a static class. Methods return typed promises. No fetch logic anywhere outside `src/api/`.

```ts
// src/api/ProductsAPI.ts
export class ProductsAPI {
  static getList(params: ProductListParams) {
    return http.get<Paginated<Product>>('/products', { params }).then((r) => r.data);
  }
  static getBySlug(slug: string) {
    return http.get<Product>(`/products/${slug}`).then((r) => r.data);
  }
  static getRelated(id: string) {
    return http.get<Product[]>(`/products/${id}/related`).then((r) => r.data);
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
- **Server components**: call API classes directly inside `page.tsx` / route handlers. Auth token is read from cookies via Next headers.
- **Client components**: call via Redux thunks or directly when not needing global state.

### 5.5 Caching
- Server-side: rely on Next.js `fetch` cache primitives where possible; for Axios responses, set `Cache-Control` via response headers from backend.
- Client-side: Redux holds reference data; no client-side request cache unless we add RTK Query later.

---

## 6. Redux Store Structure

### 6.1 Slices
| Slice         | Owner module     | Contents                                                                                          |
| ------------- | ---------------- | ------------------------------------------------------------------------------------------------- |
| `auth`        | `Auth`           | `{ user, token, status, error }`                                                                  |
| `cart`        | `Cart`           | `{ items, totals, status, lastSyncedAt }`                                                         |
| `ui`          | `Layout`         | `{ drawerOpen, headerSticky, theme: 'light' \| 'dark', toast: ToastState }`                       |
| `productsFilters` | `Products`   | `{ category, brands, priceMin, priceMax, attributes, sort, page }` — URL-synced                   |
| `dataLists`   | `DataLists`      | `{ categories, brands, attributes, status }`                                                      |
| `profile`     | `Profile`        | `{ profile, addresses, orders, ordersStatus }`                                                    |

### 6.2 Store wiring
```
src/store/
├── store.ts                  # configureStore + middleware
├── rootReducer.ts            # combineReducers — slices imported from modules
├── hooks.ts                  # typed useAppDispatch, useAppSelector
├── middleware/
│   ├── persistence.ts        # localStorage persistence for cart, ui.theme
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

### Use Redux for:
- Auth/session.
- Cart (cross-page, persisted).
- User profile and addresses.
- Reference data (categories, brands).
- Global UI state shared across components (drawer open, theme, toast).

### Use **URL search params** for:
- Filters, sorting, pagination, search query.
- These belong in the URL because they must be shareable, bookmarkable, and survive reload.
- A small client hook (`useProductFilters`) wraps `useSearchParams` + a typed schema and is the single read/write path. Optionally mirror into a `productsFilters` Redux slice if multiple components need to consume the parsed value.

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
export type Currency = 'USD' | 'EUR' | 'UAH';

export interface Money {
  amount: number;        // minor units? — use major units (decimal) for simplicity; document choice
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
  attributes: Record<string, string | number>;
  category: { id: string; slug: string; name: string };
  specs: Array<{ group: string; entries: Array<{ label: string; value: string }> }>;
}

export interface ProductListParams {
  category?: string;
  brands?: string[];
  priceMin?: number;
  priceMax?: number;
  attributes?: Record<string, string[]>;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating' | 'popularity';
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
  quantity: number;
  unitPrice: Money;
  lineTotal: Money;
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
- AntD overrides are scoped to wrapper components.

### 10.3 Ant Design integration
- Use `@ant-design/nextjs-registry` (`AntdRegistry`) in the root layout to avoid FOUC on SSR.
- Customize tokens with `ConfigProvider` so AntD matches the styled-components theme.
- Use AntD only where it materially saves time and looks good with our brand: complex selects, date pickers, table-like components, notification system. Avoid for everyday buttons, inputs, cards — those are in `src/shared/ui/`.

---

## 11. Theme Structure

`src/styles/theme.ts`:
```ts
export const theme = {
  colors: {
    background: '#0a0a0a',          // dark-first premium feel (final values from design)
    surface: '#141414',
    surfaceAlt: '#1c1c1c',
    border: '#2a2a2a',
    text: {
      primary: '#ffffff',
      secondary: '#a3a3a3',
      muted: '#737373',
      inverse: '#0a0a0a',
    },
    brand: {
      primary: '#0a84ff',
      primaryHover: '#3399ff',
      accent: '#ff8a3d',
    },
    state: {
      success: '#1fa971',
      warning: '#f59e0b',
      danger: '#e02424',
      info: '#0a84ff',
    },
    overlay: 'rgba(0,0,0,0.6)',
  },
  typography: {
    fontFamily: {
      sans: '"Inter", system-ui, -apple-system, sans-serif',
      display: '"Inter Display", "Inter", sans-serif',
      mono: '"JetBrains Mono", ui-monospace, monospace',
    },
    fontSize: { xs: 12, sm: 14, md: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 32, '4xl': 40, '5xl': 56 },
    fontWeight: { regular: 400, medium: 500, semibold: 600, bold: 700 },
    lineHeight: { tight: 1.15, normal: 1.5, relaxed: 1.7 },
    letterSpacing: { tight: '-0.02em', normal: '0', wide: '0.04em' },
  },
  spacing: { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64, 20: 80, 24: 96 },
  radii: { none: 0, sm: 4, md: 8, lg: 12, xl: 16, '2xl': 24, full: 9999 },
  shadows: {
    sm: '0 1px 2px rgba(0,0,0,0.30)',
    md: '0 4px 8px rgba(0,0,0,0.35)',
    lg: '0 12px 24px rgba(0,0,0,0.40)',
    glow: '0 0 0 1px rgba(10,132,255,0.40)',
  },
  breakpoints: { mobile: 0, tablet: 768, desktop: 1024, wide: 1440 },
  z: { base: 0, dropdown: 100, sticky: 200, drawer: 900, overlay: 1000, modal: 1100, toast: 1200 },
  transitions: { fast: '120ms ease', base: '200ms ease', slow: '320ms ease' },
} as const;

export type AppTheme = typeof theme;
```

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

### Setup
```
src/i18n/
├── config.ts              # locales, defaultLocale
├── routing.ts             # createLocalizedPathnamesNavigation
├── request.ts             # getRequestConfig — loads messages per request
└── messages/
    ├── en.json
    └── uk.json

src/middleware.ts          # createMiddleware(routing)
```

- URL pattern: `/<locale>/<path>` with `localePrefix: 'as-needed'` (default locale optionally bare).
- Cookie: `NEXT_LOCALE` set by middleware on first visit.
- Default locale: `en`.
- Server components: `getTranslations`; client components: `useTranslations`.
- Translation key convention: dot-namespaced (`cart.empty.title`, `auth.login.cta`).
- Missing keys log a dev warning and fall back to the default locale key.

---

## 13. Error Handling Strategy

| Layer            | Mechanism                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| HTTP             | Axios response interceptor maps to `ApiError`; 401 triggers session refresh-or-logout flow             |
| UI segment       | `error.tsx` per route segment; renders ErrorState with "Try again" calling `reset()`                   |
| Forms            | Zod field errors → inline; non-field errors → banner above form                                         |
| Network/global   | Toast (`react-hot-toast` or AntD `notification`) — used only for system-wide issues, not form errors    |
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

Two layers, controlled by `NEXT_PUBLIC_USE_MOCK_API`:

1. **MSW (Mock Service Worker)** intercepts Axios calls in dev/test.
   - Handlers under `src/mocks/handlers/*`.
   - Started in client via `src/mocks/browser.ts` and in Node test runs via `src/mocks/server.ts`.
2. **JSON fixtures** under `src/api/__mocks__/` provide deterministic data.

Mocks expose:
- Latency simulation (200–800ms) to exercise loading skeletons.
- Configurable failure rate per endpoint to exercise error states.
- Pagination, filters, and sort actually work end-to-end against the fixtures.

When a real backend is provided, set `NEXT_PUBLIC_USE_MOCK_API=false` and remove the MSW bootstrap.

---

## 16. Authentication & Route Protection

- Authenticated routes: `/profile`, `/profile/orders`, `/profile/orders/[id]`, `/checkout`.
- Server guard: `src/router/guards.ts` exports `requireAuth()` used in protected `page.tsx`; calls `redirect('/login?next=...')` when no session cookie.
- Client guard: `useAuth()` hook surfaces auth state; client-only screens can re-check.
- Middleware does *not* perform auth gating (kept for locale only) to avoid double-redirect complexity; gating is per-segment.

---

## 17. Build, Linting, Formatting, and Type Checking

### Package scripts (recommended)
```json
{
  "scripts": {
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
}
```

### Validation commands
| Command              | What it does                                |
| -------------------- | ------------------------------------------- |
| `npm install`        | Install dependencies                        |
| `npm run lint`       | Run ESLint with Next.js + project rules     |
| `npm run typecheck`  | TypeScript strict check, no emit            |
| `npm run format:check` | Verify Prettier formatting                |
| `npm run build`      | Production build                            |
| `npm run test`       | Unit tests (Vitest)                         |

These five must pass before any phase is considered done.
