'use client';

import { useCallback, useSyncExternalStore } from 'react';

/**
 * Tracks a media query, returning `false` on the server and during hydration.
 *
 * Built on `useSyncExternalStore` rather than `useState` + `useEffect`: matchMedia is an
 * external store, and subscribing to it properly avoids the extra render pass (and the
 * `set-state-in-effect` smell) that the naive version causes.
 *
 * The `false` server snapshot is deliberate — `IMPLEMENTATION_PLAN.md` Phase 4 names hydration
 * mismatch as this hook's headline risk, and it happens when the server guesses a viewport.
 * Callers must treat `false` as "not yet known" and render something valid either way; never
 * branch DOM structure on it during first paint. Prefer a CSS media query when the difference
 * is purely visual — use this only when behaviour must change.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const mediaQueryList = window.matchMedia(query);
      mediaQueryList.addEventListener('change', onStoreChange);
      return () => mediaQueryList.removeEventListener('change', onStoreChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
