import type { Locale } from '@/i18n/routing';
import { mockAdapter } from '@/mocks/adapter';
import type { Paginated, Product, ProductListParams, ProductSummary } from '@/models';
import { SEARCH_SUGGESTION_LIMIT } from '@/shared/constants';

import { apiFetch } from './http';
import { USE_MOCK_API } from './mockMode';

/**
 * Product reads — `docs/claude/TECHNICAL_ARCHITECTURE.md` §5.2.
 *
 * Every method takes an explicit `locale`. The API layer has no access to the request context by
 * design (it runs in server components, client components, `generateMetadata` and route handlers
 * alike), so the caller passes it — exactly as a real client would set `Accept-Language`.
 *
 * `revalidate: 60` on the catalog reads is what makes Phase 8's ISR work; it reaches Next only
 * because `apiFetch` uses native `fetch` (CLAUDE.md rule 5).
 */
export class ProductsAPI {
  static getList(params: ProductListParams, locale: Locale): Promise<Paginated<ProductSummary>> {
    if (USE_MOCK_API) return mockAdapter.products.getList(params, locale);

    return apiFetch<Paginated<ProductSummary>>('/products', {
      params: { ...params, locale },
      next: { revalidate: 60, tags: ['products'] },
    });
  }

  static getBySlug(slug: string, locale: Locale): Promise<Product> {
    if (USE_MOCK_API) return mockAdapter.products.getBySlug(slug, locale);

    return apiFetch<Product>(`/products/${slug}`, {
      params: { locale },
      next: { revalidate: 60, tags: ['products', `product:${slug}`] },
    });
  }

  static getRelated(id: string, locale: Locale, limit = 4): Promise<ProductSummary[]> {
    if (USE_MOCK_API) return mockAdapter.products.getRelated(id, locale, limit);

    return apiFetch<ProductSummary[]>(`/products/${id}/related`, {
      params: { locale, limit },
      next: { revalidate: 60, tags: ['products'] },
    });
  }

  static getFeatured(locale: Locale, limit = 8): Promise<ProductSummary[]> {
    if (USE_MOCK_API) return mockAdapter.products.getFeatured(locale, limit);

    return apiFetch<ProductSummary[]>('/products/featured', {
      params: { locale, limit },
      next: { revalidate: 60, tags: ['products'] },
    });
  }

  /**
   * Header typeahead. Uncached deliberately — a per-keystroke query has no reuse, and caching it
   * would fill the data cache with one entry per prefix a user ever typed.
   */
  static search(
    query: string,
    locale: Locale,
    limit = SEARCH_SUGGESTION_LIMIT,
  ): Promise<ProductSummary[]> {
    if (USE_MOCK_API) return mockAdapter.products.search(query, locale, limit);

    return apiFetch<ProductSummary[]>('/products/search', {
      params: { q: query, locale, limit },
      cache: 'no-store',
    });
  }
}
