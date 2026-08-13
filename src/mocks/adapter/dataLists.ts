import type { Locale } from '@/i18n/routing';
import type { Brand, Category } from '@/models';

import { guard } from './failure';
import { brands, categories, products } from './fixtures';
import { localize } from './localize';

/**
 * Reference data. Counts are derived from the product fixtures rather than stored alongside them,
 * so a filter chip can never advertise "Phones (4)" while the listing returns three.
 */

function countBy(key: 'categoryId' | 'brandId'): Map<string, number> {
  const counts = new Map<string, number>();

  for (const product of products) {
    counts.set(product[key], (counts.get(product[key]) ?? 0) + 1);
  }

  return counts;
}

export const dataListsAdapter = {
  async getCategories(locale: Locale): Promise<Category[]> {
    await guard('dataLists.getCategories', locale);

    const counts = countBy('categoryId');

    return categories.map((category) => ({
      id: category.id,
      slug: category.slug,
      name: localize(category.name, locale),
      productCount: counts.get(category.id) ?? 0,
    }));
  },

  /** Brand names are proper nouns, so this takes no locale — the list is identical everywhere. */
  async getBrands(): Promise<Brand[]> {
    await guard('dataLists.getBrands', 'all');

    const counts = countBy('brandId');

    return brands.map((brand) => ({
      id: brand.id,
      name: brand.name,
      productCount: counts.get(brand.id) ?? 0,
    }));
  },
};
