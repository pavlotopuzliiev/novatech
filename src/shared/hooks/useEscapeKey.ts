'use client';

import { useEffect } from 'react';

/**
 * Calls `onEscape` when Escape is pressed, while `active` is true.
 *
 * Listens in the capture phase so a nested overlay (a dropdown inside a drawer) can stop
 * propagation and close itself without also closing its parent — the innermost handler wins,
 * which is what a user expects from Escape.
 */
export function useEscapeKey(active: boolean, onEscape: () => void): void {
  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      onEscape();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [active, onEscape]);
}
