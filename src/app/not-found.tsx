import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';

import { Link } from '@/i18n/navigation';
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
 * The locale comes from `getLocale()` rather than being pinned to the default, so
 * `/uk/nonexistent` answers in Ukrainian: the middleware sets `X-NEXT-INTL-LOCALE` on the
 * forwarded request and `getRequestConfig` falls back to the default when it is absent.
 */
export default async function RootNotFound() {
  const locale = await getLocale();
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
