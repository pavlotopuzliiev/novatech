import { ROUTES } from '@/router/routes';

/**
 * Primary navigation.
 *
 * Category ids double as translation keys under `nav.*`. They link to `/products?cat=<id>`,
 * **not** `/categories/<slug>` — dedicated category pages are V2 and V1 scopes the catalog by
 * the `?cat=` filter (`PROJECT_SPEC.md` §4).
 *
 * Imports `@/router/routes` directly rather than the `@/router` barrel: the barrel re-exports
 * the auth guard, which imports `next/headers` and would break these client components
 * (carried warning W-M).
 */
export const NAV_CATEGORIES = ['phones', 'laptops', 'audio', 'watches', 'smarthome'] as const;

export type NavCategory = (typeof NAV_CATEGORIES)[number];

export function categoryHref(category: NavCategory): string {
  return `${ROUTES.PRODUCTS}?cat=${category}`;
}
