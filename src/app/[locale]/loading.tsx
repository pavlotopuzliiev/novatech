'use client';

import { useTranslations } from 'next-intl';

/**
 * Client component on purpose — this is W-PRERENDER's root cause, and the directive is the fix.
 *
 * `loading.tsx` is the Suspense fallback for the whole `[locale]` segment, and React renders a
 * fallback element without waiting for the layout body to resolve. As a server component it
 * therefore ran *before* `[locale]/layout.tsx` reached `setRequestLocale(locale)`, so next-intl
 * had no request locale in its cache and fell back to reading the `X-NEXT-INTL-LOCALE` header.
 * `headers()` is a dynamic API, so Next discarded the prerender for `/en` and `/uk` — silently:
 * the build summary still printed `●  (SSG)` while `.next/server/app/*.html` and the
 * prerender-manifest came out empty. `scripts/check-prerender.mjs` now fails the build on that
 * mismatch rather than letting it pass unnoticed again.
 *
 * As a client component the messages arrive through `NextIntlClientProvider` instead, no header
 * is read, and the fallback still streams translated text in both locales (verified against
 * `next start`: "Loading…" on `/en`, "Завантаження…" on `/uk`).
 */
export default function LocaleLoading() {
  const t = useTranslations('common');

  // role="status" announces the wait without stealing focus.
  return (
    <div>
      <p role="status">{t('loading')}</p>
    </div>
  );
}
