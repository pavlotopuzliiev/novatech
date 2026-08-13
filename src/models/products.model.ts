/**
 * Product domain types — `docs/claude/TECHNICAL_ARCHITECTURE.md` §8.
 *
 * Every string here is already resolved to one locale. Localization is a *fixture* concern:
 * `src/mocks/adapter/` stores `{ en, uk }` and collapses it on the way out, exactly as a real
 * backend would resolve `Accept-Language` before responding. Nothing downstream of the API layer
 * ever sees a multi-locale value.
 */

/** V1 is EUR-only; widened to `'EUR' | 'UAH'` in V2 (multi-currency). */
export type Currency = 'EUR';

export interface Money {
  /**
   * Integer MINOR units (euro cents): €1,199.00 → 119900.
   *
   * Never floats — every total, line sum and threshold comparison is integer math (CLAUDE.md
   * rule 8). Division by 100 happens once, in the formatter at the display edge.
   */
  amount: number;
  currency: Currency;
}

export interface ProductImage {
  id: string;
  url: string;
  /** Localized by the adapter. Decorative images carry `''`, which is meaningful to screen readers. */
  alt: string;
  width: number;
  height: number;
}

export interface ProductBrandRef {
  id: string;
  name: string;
}

export interface ProductCategoryRef {
  id: string;
  slug: string;
  name: string;
}

export interface ProductRating {
  /** 0–5, one decimal. Presentation rounds; the value is not pre-rounded here. */
  average: number;
  count: number;
}

export type ProductBadge = 'new' | 'sale' | 'featured';

/** The card-sized projection: everything a grid tile or cart line needs, and nothing more. */
export interface ProductSummary {
  id: string;
  slug: string;
  title: string;
  brand: ProductBrandRef;
  price: Money;
  /** Present only when discounted; the strikethrough price on cards and the PDP. */
  originalPrice?: Money;
  image: ProductImage;
  rating: ProductRating;
  inStock: boolean;
  badges?: ProductBadge[];
}

export interface ProductSpecGroup {
  group: string;
  entries: Array<{ label: string; value: string }>;
}

/** The full record, returned only by `getBySlug` — listings never pay for specs and galleries. */
export interface Product extends ProductSummary {
  description: string;
  images: ProductImage[];
  /** PDP colour swatches; the selected colour carries onto the cart line. */
  colors?: ProductColor[];
  /** "In the box" tab contents. */
  inBox?: string[];
  attributes: Record<string, string | number>;
  category: ProductCategoryRef;
  specs: ProductSpecGroup[];
}

export interface ProductColor {
  /** Stable across locales — this is what a cart line stores and what the URL would carry. */
  id: string;
  /** Localized display name, e.g. "Midnight" / "Опівнічний". */
  name: string;
  /** Swatch fill. A hex literal is data, not a design token — it describes the physical product. */
  hex: string;
}

export type ProductSort = 'featured' | 'price_asc' | 'price_desc' | 'rating' | 'newest';

/**
 * Listing query. Mirrors the URL contract in `useProductFilters` (Phase 9) — filters live in the
 * URL, never in Redux (CLAUDE.md rule 7), so this interface is what the URL parses *into*.
 */
export interface ProductListParams {
  categories?: string[];
  brands?: string[];
  /** Minor units. Matches the design's single "up to" range slider. */
  priceMax?: number;
  /** Minimum average rating (radio: 4 | 3 | undefined). */
  rating?: number;
  inStock?: boolean;
  /** `'featured'` is the default and is omitted from the URL. */
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
  q?: string;
}
