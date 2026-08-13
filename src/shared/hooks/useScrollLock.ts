'use client';

import { useEffect } from 'react';

/**
 * Locks body scroll while `active` is true.
 *
 * Compensates for the scrollbar's width so locking does not shift the page sideways — the
 * classic overlay jank. Restores whatever `overflow`/`padding-right` were set before, rather
 * than assuming they were empty, so nesting or a competing style does not get clobbered.
 */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;

    const { body, documentElement } = document;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;

    // Zero on overlay-scrollbar platforms (macOS trackpad, mobile), so this is usually a no-op.
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      const currentPadding = Number.parseFloat(getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    }

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    };
  }, [active]);
}
