import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { routing } from '@/i18n/routing';
import { AppShell } from '@/modules/Layout';
import { StyleProvider } from '@/styles/registry';

import { fontClassNames } from './fonts';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

type LocaleParams = { locale: string };

/** Enables static rendering for both locales instead of forcing them dynamic. */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'app' });

  return {
    title: { default: t('title'), template: `%s · ${t('title')}` },
    description: t('description'),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<LocaleParams>;
}) {
  const { locale } = await params;

  // An unsupported segment (/de/...) is a 404, not a silent redirect to English.
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <html lang={locale} className={fontClassNames()}>
      <body>
        <NextIntlClientProvider>
          <StyleProvider>
            <AppShell>{children}</AppShell>
          </StyleProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
