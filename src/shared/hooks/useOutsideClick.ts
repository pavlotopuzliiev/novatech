'use client';

import { useEffect, useRef } from 'react';

import type { RefObject } from 'react';

/**
 * Calls `onOutside` when a pointer goes down outside `ref`, while `active` is true.
 *
 * `pointerdown` rather than `click`: the menu closes before the subsequent click lands, so a
 * click that dismisses a dropdown does not also activate whatever sits underneath it.
 */
export function useOutsideClick(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onOutside: () => void,
): void {
  // Kept in a ref so a caller passing an inline arrow does not re-subscribe every render.
  // Assigned in an effect rather than during render — a ref write while rendering is unsafe
  // under concurrent rendering, since a render can be discarded.
  const savedCallback = useRef(onOutside);
  useEffect(() => {
    savedCallback.current = onOutside;
  }, [onOutside]);

  useEffect(() => {
    if (!active) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        savedCallback.current();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [active, ref]);
}
