/**
 * Typed route constants. Paths here are **locale-agnostic** — the locale prefix is applied by
 * the navigation helpers in `src/i18n/navigation.ts`, so never hand-write `/en/...`.
 *
 * Routes for features that do not exist yet are declared once here so links never drift into
 * string literals scattered across modules.
 */
export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT: (slug: string) => `/products/${slug}`,
  SEARCH: '/search',
  CART: '/cart',
  CHECKOUT: '/checkout',
  CHECKOUT_SUCCESS: (orderId: string) => `/checkout/success/${orderId}`,
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
  ORDERS: '/profile/orders',
  ORDER: (id: string) => `/profile/orders/${id}`,
} as const;

export type StaticRoute = {
  [K in keyof typeof ROUTES]: (typeof ROUTES)[K] extends string ? (typeof ROUTES)[K] : never;
}[keyof typeof ROUTES];
