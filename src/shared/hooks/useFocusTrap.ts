'use client';

import { useEffect, useRef } from 'react';

import type { RefObject } from 'react';

/**
 * Elements that can hold focus. `:not([disabled])` and the negative-tabindex exclusion matter:
 * a trap that counts disabled or programmatically-focusable-only elements as boundaries sends
 * Tab to something the user cannot reach, which reads as a broken trap.
 */
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Whether an element can actually receive focus right now.
 *
 * `checkVisibility` covers `display:none`, `visibility:hidden` and `content-visibility`, which
 * `offsetParent` alone misses — and `offsetParent` is also null for `position:fixed`
 * descendants, which would wrongly exclude them.
 */
function isFocusable(element: HTMLElement): boolean {
  if (element.getAttribute('tabindex') === '-1') return false;
  if (element.closest('[inert], [aria-hidden="true"]')) return false;
  return element.checkVisibility
    ? element.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true })
    : element.getClientRects().length > 0;
}

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => isFocusable(element) || element === document.activeElement,
  );
}

/**
 * Traps keyboard focus inside `containerRef` while `active` is true, and returns focus to
 * whatever was focused before on deactivation.
 *
 * Required by WCAG 2.2 for every overlay (`PROJECT_SPEC.md` §11): focus moves in on open,
 * cannot escape while open, and returns to the trigger on close. Shared from `src/shared/`
 * because Layout's Drawer, Products' FilterDrawer and Cart's CartDrawer all need it and may
 * not import one another.
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  active: boolean,
  /** Receives focus if the trigger has become unrenderable by the time the trap releases. */
  fallbackRef?: RefObject<HTMLElement | null>,
): void {
  // Captured at activation so the trigger is restored even if the DOM around it changed.
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const container = containerRef.current;
    if (!container) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    // Captured now rather than read in cleanup: the ref may point elsewhere by teardown.
    const fallback = fallbackRef?.current ?? null;

    // Move focus inside. Falling back to the container itself (made programmatically focusable
    // by the caller via tabIndex={-1}) keeps focus from being stranded on the page behind.
    const initial = getFocusable(container);
    (initial[0] ?? container).focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;

      // Re-queried on every Tab: overlay contents change (a dropdown opens, a button enables),
      // and a boundary captured once at mount would drift out of date.
      const focusable = getFocusable(container);

      if (focusable.length === 0) {
        // Nothing to move between — keep focus in the container rather than letting it escape.
        event.preventDefault();
        container.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      const activeElement = document.activeElement;

      // With a single focusable element both branches land on it, which is correct: Tab and
      // Shift+Tab both keep focus where it is.
      if (event.shiftKey && (activeElement === first || activeElement === container)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (!container.contains(activeElement)) {
        // Focus escaped some other way (a click outside, a programmatic focus) — pull it back.
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);

      /*
       * Restore focus only to a trigger that is still *rendered*. `document.contains` is not
       * enough: when the drawer auto-closes past the desktop breakpoint its hamburger is still
       * in the document but `display:none`, so `.focus()` silently no-ops and focus falls to
       * <body>. Falling back to the container's own fallback keeps the user somewhere real.
       */
      const trigger = previouslyFocused.current;
      if (trigger && document.contains(trigger) && isFocusable(trigger)) {
        trigger.focus();
        return;
      }
      fallback?.focus();
    };
  }, [active, containerRef, fallbackRef]);
}
