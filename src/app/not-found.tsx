import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';

import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { ROUTES } from '@/router';
import { StyleProvider } from '@/styles/registry';

import { fontClassNames } from './[locale]/fonts';

/**
 * Root not-found — reached when a path matches no route at all, including an unknown locale
 * segment (`/de` is rewritten to `/en/de`, which matches nothing).
 *
 * It renders its own `<html>`/`<body>` because the root layout is a pass-through: `<html lang>`
 * normally comes from `[locale]/layout.tsx`, which is not in the tree for an unmatched path.
 *
 * The locale is pinned to the default rather than resolved with `getLocale()`, and that is a
 * deliberate trade — the second half of W-PRERENDER. Next renders the root not-found boundary as
 * part of the RSC payload of *every* route beneath it, so a dynamic API here is a dynamic API
 * everywhere: `getLocale()` reads the `X-NEXT-INTL-LOCALE` header, and that alone took `/en` and
 * `/uk` out of static rendering entirely. Phase 8 needs Home prerendered for ISR, which outranks
 * a localized error page.
 *
 * The cost is real and recorded as W-404-LOCALE: `/uk/nonexistent` now answers in English. It
 * still answers correctly — `lang` matches the text, so there is no WCAG 3.1.1 mismatch — but it
 * is not at parity. Two exits were tried and rejected, see docs/reviews/REVIEW_LOG.md:
 * a `[locale]/[...rest]` catch-all (next-intl's documented shape) produces a broken
 * `__next_error__` document here, because Next builds `notFound()` documents from the *root*
 * layout and this one deliberately renders no `<html>`; and reading the locale on the client
 * would leave `<html lang>` disagreeing with the text it labels. The structural fix is per-locale
 * route groups, which `src/app/[locale]/fonts.ts` independently needs for W-C.
 */
export default async function RootNotFound() {
  const locale = routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: 'errors.notFound' });
  const messages = await getMessages({ locale });

  return (
    <html lang={locale} className={fontClassNames()}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <StyleProvider>
            <main>
              <h1>{t('title')}</h1>
              <p>{t('body')}</p>
              <Link href={ROUTES.HOME} locale={locale}>
                {t('cta')}
              </Link>
            </main>
          </StyleProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
