import { NextResponse } from 'next/server';
import { hasLocale } from 'next-intl';
import createMiddleware from 'next-intl/middleware';

import { routing } from '@/i18n/routing';

import type { NextRequest } from 'next/server';

const intlMiddleware = createMiddleware(routing);

/**
 * Locale routing only — auth gating is per-segment, to avoid double-redirect complexity
 * (docs/claude/TECHNICAL_ARCHITECTURE.md §16).
 *
 * `PROJECT_SPEC.md` §9 asks for two things that pull against each other: `/` redirects to
 * `/en`, *and* the chosen locale persists via the `NEXT_LOCALE` cookie. next-intl's
 * `localeDetection` is a single switch covering both the cookie and `Accept-Language`, so
 * neither setting delivers both: `true` lets browser headers decide the entry point (which no
 * document sanctions), `false` leaves the cookie unread.
 *
 * So the bare entry path is resolved here — cookie if valid, default locale otherwise, never
 * `Accept-Language` — and everything else is delegated to next-intl unchanged.
 */
export default function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === '/') {
    const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value;
    const locale = hasLocale(routing.locales, cookieLocale) ? cookieLocale : routing.defaultLocale;

    /*
     * Clone rather than `new URL('/en', request.url)`: constructing from a path drops the
     * query, so `/?utm_source=x` would lose its params — the one place in the app where that
     * could happen, since every next-intl redirect carries `nextUrl.search` through.
     */
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}`;
    return NextResponse.redirect(url);
  }

  return intlMiddleware(request);
}

export const config = {
  /*
   * Skip Next internals, route handlers, and anything with a file extension. Without the
   * dot-exclusion the middleware would rewrite static assets into locale-prefixed paths.
   */
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
