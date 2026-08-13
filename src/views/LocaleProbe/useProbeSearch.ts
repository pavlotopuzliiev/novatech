'use client';

import { useEffect, useState } from 'react';

import { ProductsAPI } from '@/api';
import type { Locale } from '@/i18n/routing';
import type { ProductSummary } from '@/models';

type State =
  { status: 'loading' } | { status: 'ready'; items: ProductSummary[] } | { status: 'error' };

/**
 * Client-side data access for the Phase 6 probe.
 *
 * A hook rather than a `useEffect` inside the component, because CLAUDE.md rule 6 forbids visual
 * components from calling the API directly. It lives beside its only consumer instead of in
 * `src/modules/Products/hooks/` because both it and the probe are deleted in Phase 8 (T-055);
 * the real `useProductSearch` lands with the search module in Phase 10.
 */
export function useProbeSearch(query: string, locale: Locale): State {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    // Guards against a late response from a superseded query overwriting a newer one.
    let active = true;

    ProductsAPI.search(query, locale, 3)
      .then((items) => {
        if (active) setState({ status: 'ready', items });
      })
      .catch(() => {
        if (active) setState({ status: 'error' });
      });

    return () => {
      active = false;
    };
  }, [query, locale]);

  return state;
}
