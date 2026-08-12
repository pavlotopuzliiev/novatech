import { defineRouting } from 'next-intl/routing';

/**
 * Locale routing contract — docs/claude/PROJECT_SPEC.md §9.
 *
 * `localePrefix: 'always'` means every route carries its locale (`/en/...`, `/uk/...`) and
 * there is no bare variant; `/` redirects to the default. Decision 2026-07-06: unambiguous
 * canonicals and hreflang, simpler middleware, simpler tests.
 *
 * This is the authoritative locale list for routing. `NEXT_PUBLIC_SUPPORTED_LOCALES` in
 * src/lib/env.ts asserts the same set at deployment time, but routing does not read from env:
 * middleware runs in a context where a throwing env import is a poor failure mode, and
 * next-intl needs the list statically.
 */
export const routing = defineRouting({
  locales: ['en', 'uk'],
  defaultLocale: 'en',
  localePrefix: 'always',
  /*
   * Off deliberately. next-intl would otherwise redirect `/` based on Accept-Language, but
   * PROJECT_SPEC.md §9 states flatly that `/` redirects to `/en`, and no document sanctions
   * header sniffing. Keeping it deterministic also avoids the server/client locale mismatch
   * that IMPLEMENTATION_PLAN.md Phase 5 names as a risk. The NEXT_LOCALE cookie is still
   * honoured for return visits.
   */
  localeDetection: false,
  /*
   * next-intl's default cookie carries no Max-Age, so it expires with the browser session and
   * the "persistence" PROJECT_SPEC.md §9 asks for does not survive a restart — which would
   * also defeat the reason the bare `/` path is resolved by hand in src/middleware.ts.
   */
  localeCookie: {
    maxAge: 60 * 60 * 24 * 365,
  },
});

export type Locale = (typeof routing.locales)[number];
