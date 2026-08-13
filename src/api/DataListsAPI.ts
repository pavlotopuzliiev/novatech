import type { Locale } from '@/i18n/routing';
import { mockAdapter } from '@/mocks/adapter';
import type { Brand, Category } from '@/models';

import { apiFetch } from './http';
import { USE_MOCK_API } from './mockMode';

/**
 * Reference data — categories and brands. Server-fetched and passed as RSC props; explicitly not
 * a Redux slice (`docs/claude/TECHNICAL_ARCHITECTURE.md` §6.1).
 *
 * Cached for an hour: this is the least volatile data in the app, and the filter panel reads it
 * on every listing render.
 */
export class DataListsAPI {
  static getCategories(locale: Locale): Promise<Category[]> {
    if (USE_MOCK_API) return mockAdapter.dataLists.getCategories(locale);

    return apiFetch<Category[]>('/categories', {
      params: { locale },
      next: { revalidate: 3600, tags: ['dataLists'] },
    });
  }

  /** No locale — brand names are proper nouns and identical in every locale. */
  static getBrands(): Promise<Brand[]> {
    if (USE_MOCK_API) return mockAdapter.dataLists.getBrands();

    return apiFetch<Brand[]>('/brands', { next: { revalidate: 3600, tags: ['dataLists'] } });
  }
}
