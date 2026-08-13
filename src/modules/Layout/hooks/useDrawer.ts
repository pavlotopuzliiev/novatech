'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Open/close state for the mobile drawer.
 *
 * Explicit boolean state, deliberately **not** derived from the route. An earlier version
 * computed `isOpen` as "the pathname still matches where the drawer was opened", which avoided
 * a `setState` in an effect but reopened the dialog by itself: navigate away with Back, return
 * to that route, and the comparison matched again — a modal appearing with no user action and
 * capturing focus.
 *
 * Every close path is therefore explicit: links inside the drawer call `close`, and browser
 * Back/Forward is caught via `popstate`. Setting state from an event listener is not the
 * cascading-render pattern the `set-state-in-effect` rule guards against.
 *
 * Local state for now. `INTERACTION_SPEC.md` §9/§10 put this in `ui.mobileMenuOpen`, but Redux
 * does not exist until Phase 7 and T-042 depends on this task; §9 already permits local state.
 */
export function useDrawer() {
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    // A drawer left open across a history navigation would cover the page the user asked for.
    const handlePopState = () => setIsOpen(false);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return { isOpen, open, close };
}
