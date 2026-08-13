import { setRequestLocale } from 'next-intl/server';

import { DataListsAPI, ProductsAPI } from '@/api';
import type { Locale } from '@/i18n/routing';
import { LocaleProbe } from '@/views/LocaleProbe';

/**
 * Temporary Phase 5/6 surface. Phase 5 proved locale routing; Phase 6 adds the server-component
 * half of the API acceptance criteria — these two calls reach the fixture adapter with no network
 * and no MSW, during `next build`, which is precisely what §15 designed the adapter for.
 *
 * Data is loaded here and passed down as props, per CLAUDE.md rule 6. Replaced by the composed
 * Home view in Phase 8 (T-055).
 */
export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Concurrent rather than sequential — two independent reads should cost one round trip's time.
  const [categories, featured] = await Promise.all([
    DataListsAPI.getCategories(locale),
    ProductsAPI.getFeatured(locale, 3),
  ]);

  return <LocaleProbe categories={categories} featured={featured} />;
}
