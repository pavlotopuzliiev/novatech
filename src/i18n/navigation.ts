import { createNavigation } from 'next-intl/navigation';

import { routing } from './routing';

/**
 * Locale-aware navigation helpers. Always import `Link` / `useRouter` / `usePathname` /
 * `redirect` from here rather than from `next/link` or `next/navigation`, so locale prefixes
 * and query strings are preserved automatically.
 *
 * The deprecated `createSharedPathnamesNavigation` / `createLocalizedPathnamesNavigation`
 * APIs must not be used (docs/claude/TECHNICAL_ARCHITECTURE.md §12).
 */
export const { Link, useRouter, usePathname, redirect, getPathname } = createNavigation(routing);
