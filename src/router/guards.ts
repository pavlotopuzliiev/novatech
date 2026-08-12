import { cookies } from 'next/headers';

import { redirect } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

import { ROUTES } from './routes';

/**
 * Session cookie name — the mock auth route handler (`/api/session`, Phase 12) sets it.
 * Kept here so the guard and the route handler cannot drift apart.
 */
export const SESSION_COOKIE = 'novatech_session';

/**
 * Server-side auth gate for protected segments.
 *
 * Gating is per-segment rather than in middleware, deliberately — middleware handles locale
 * only, which avoids double-redirect complexity (docs/claude/TECHNICAL_ARCHITECTURE.md §16).
 * Call this from a protected layout's server component.
 *
 * Unused until Phase 12; declared now so route constants and the session contract land together.
 */
export async function requireAuth(locale: Locale, returnTo?: string): Promise<void> {
  const store = await cookies();

  if (store.get(SESSION_COOKIE)?.value) return;

  /*
   * Carries the return path so a deep link into /checkout resumes after sign-in rather than
   * stranding the user on /login (docs/claude/TECHNICAL_ARCHITECTURE.md §16).
   */
  redirect({
    href: returnTo ? { pathname: ROUTES.LOGIN, query: { next: returnTo } } : ROUTES.LOGIN,
    locale,
  });
}
