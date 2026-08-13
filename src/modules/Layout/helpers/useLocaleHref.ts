'use client';

import { useSearchParams } from 'next/navigation';

import { usePathname } from '@/i18n/navigation';

/**
 * Builds the href for switching locale while staying on the current page.
 *
 * Two things this must not get wrong, both learned in Phase 5:
 * - `usePathname` excludes the query string, so passing it alone silently drops filters.
 * - `Object.fromEntries(searchParams)` keeps only the last value of a repeated key, which
 *   would drop `?tag=a&tag=b` down to `tag=b` — the exact shape the product filters use.
 */
export function useLocaleHref(): { pathname: string; query: Record<string, string | string[]> } {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query: Record<string, string | string[]> = {};
  for (const key of new Set(searchParams.keys())) {
    const values = searchParams.getAll(key);
    query[key] = values.length > 1 ? values : (values[0] ?? '');
  }

  return { pathname, query };
}
