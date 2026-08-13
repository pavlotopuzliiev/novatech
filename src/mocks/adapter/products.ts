import { createApiError } from '@/api/apiError';
import type { Locale } from '@/i18n/routing';
import type { Paginated, Product, ProductListParams, ProductSummary } from '@/models';
import { DEFAULT_PAGE_SIZE, SEARCH_SUGGESTION_LIMIT } from '@/shared/constants';

import { guard } from './failure';
import { products, productsBySlug } from './fixtures';
import { toProduct, toProductSummary } from './mappers';

import type { ProductFixture } from './fixtures.types';

/**
 * Product reads over the fixtures — real filtering, sorting and pagination rather than a canned
 * response, so the listing screen in Phase 9 exercises the same edge cases it will meet against a
 * live API: empty result sets, a last page shorter than `pageSize`, an out-of-range page.
 */

function matches(fixture: ProductFixture, params: ProductListParams): boolean {
  if (params.categories?.length && !params.categories.includes(fixture.categoryId)) return false;
  if (params.brands?.length && !params.brands.includes(fixture.brandId)) return false;
  if (params.priceMax !== undefined && fixture.price > params.priceMax) return false;
  if (params.rating !== undefined && fixture.rating.average < params.rating) return false;
  if (params.inStock === true && !fixture.inStock) return false;

  if (params.q) {
    // Matches title and brand id. Case-insensitive; the fixtures carry no locale-specific titles,
    // so this behaves identically on /en and /uk.
    const needle = params.q.trim().toLowerCase();
    const haystack = `${fixture.title} ${fixture.brandId} ${fixture.categoryId}`.toLowerCase();
    if (needle !== '' && !haystack.includes(needle)) return false;
  }

  return true;
}

/**
 * Sorting is applied to a copy — `Array.prototype.sort` mutates, and the fixture array is a
 * module-level singleton shared by every request in the process.
 */
function sorted(list: ProductFixture[], sort: ProductListParams['sort']): ProductFixture[] {
  const copy = [...list];

  switch (sort) {
    case 'price_asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'price_desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'rating':
      return copy.sort((a, b) => b.rating.average - a.rating.average);
    case 'newest':
      return copy.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt));
    case 'featured':
    case undefined:
    default:
      return copy.sort((a, b) => a.featuredRank - b.featuredRank);
  }
}

/** Stable key for the latency simulator, so the same query always takes the same time. */
function paramsKey(params: ProductListParams): string {
  return JSON.stringify(params, Object.keys(params).sort());
}

export const productsAdapter = {
  async getList(params: ProductListParams, locale: Locale): Promise<Paginated<ProductSummary>> {
    await guard('products.getList', paramsKey(params));

    const matched = sorted(
      products.filter((fixture) => matches(fixture, params)),
      params.sort,
    );

    const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
    const total = matched.length;
    // At least 1, so an empty result set reports "page 1 of 1" rather than "page 1 of 0".
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(Math.max(params.page ?? 1, 1), totalPages);
    const start = (page - 1) * pageSize;

    return {
      items: matched.slice(start, start + pageSize).map((f) => toProductSummary(f, locale)),
      page,
      pageSize,
      total,
      totalPages,
    };
  },

  async getBySlug(slug: string, locale: Locale): Promise<Product> {
    await guard('products.getBySlug', slug);

    const fixture = productsBySlug.get(slug);

    if (!fixture) {
      // The PDP turns this into `notFound()`; the status has to be a real 404 for that to work.
      throw createApiError({
        status: 404,
        code: 'NOT_FOUND',
        message: `No product with slug "${slug}".`,
      });
    }

    return toProduct(fixture, locale);
  },

  /**
   * Same category, same price bracket first, never the product itself. Deterministic ordering so
   * the "related" rail does not reshuffle between the server render and a revalidation.
   */
  async getRelated(id: string, locale: Locale, limit = 4): Promise<ProductSummary[]> {
    await guard('products.getRelated', id);

    const source = products.find((fixture) => fixture.id === id);
    if (!source) return [];

    return products
      .filter((f) => f.id !== id && f.categoryId === source.categoryId)
      .sort((a, b) => Math.abs(a.price - source.price) - Math.abs(b.price - source.price))
      .slice(0, limit)
      .map((f) => toProductSummary(f, locale));
  },

  /** Header typeahead — capped at 5 matches by `PROJECT_SPEC.md` §6.3. */
  async search(
    query: string,
    locale: Locale,
    limit = SEARCH_SUGGESTION_LIMIT,
  ): Promise<ProductSummary[]> {
    await guard('products.search', query);

    if (query.trim() === '') return [];

    return sorted(
      products.filter((fixture) => matches(fixture, { q: query })),
      'featured',
    )
      .slice(0, limit)
      .map((f) => toProductSummary(f, locale));
  },

  /** Home page rails: the manually ranked shortlist, which is what `featuredRank` is for. */
  async getFeatured(locale: Locale, limit = 8): Promise<ProductSummary[]> {
    await guard('products.getFeatured', String(limit));

    return sorted(products, 'featured')
      .slice(0, limit)
      .map((f) => toProductSummary(f, locale));
  },
};
