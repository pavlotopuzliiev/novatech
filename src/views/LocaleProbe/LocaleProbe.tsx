'use client';

import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Suspense } from 'react';
import styled from 'styled-components';

import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { Card } from '@/shared/ui';

/**
 * Temporary Phase 5 surface. It exists to prove three things end-to-end: messages load per
 * locale, `<html lang>` follows the route, and switching locale preserves pathname *and* query.
 *
 * The designed `LanguageSwitcher` (a header dropdown with the full menu a11y pattern) lands
 * with the Layout phase; these are plain links so the phase can be verified without
 * pre-building that component. Replaced by the composed Home view in Phase 8.
 */
const Page = styled.main`
  max-width: ${({ theme }) => theme.sizes.containerMax}px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.space(12, 4)};
  display: grid;
  gap: ${({ theme }) => theme.space(6)};
`;

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.display.h2};
  font-weight: ${({ theme }) => theme.typography.fontWeight.extrabold};
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.tight};
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space(3)};
`;

const Label = styled.p`
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.md}px;
`;

const LocaleLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  min-height: ${({ theme }) => theme.sizes.touchMin}px;
  padding: ${({ theme }) => theme.space(2, 4)};
  border: 1px solid ${({ theme }) => theme.colors.line.controlContrast};
  border-radius: ${({ theme }) => theme.radii.pill}px;
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.base}px;
  text-decoration: none;

  &[aria-current='true'] {
    background: ${({ theme }) => theme.colors.raised};
    border-color: ${({ theme }) => theme.colors.line.controlContrastOn};
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.line.controlContrastOn};
  }
`;

function LocaleLinks() {
  const t = useTranslations();
  const activeLocale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /*
   * `usePathname` deliberately excludes the query string, so passing it alone would silently
   * drop filters on every locale switch. PROJECT_SPEC.md §9 requires pathname *and* query to
   * survive, so the query is threaded through explicitly.
   *
   * Repeated keys are collected into arrays rather than collapsed: `Object.fromEntries` keeps
   * only the last value, which would silently drop filters like `?tag=a&tag=b` — exactly the
   * shape the URL-driven product filters use.
   */
  const query: Record<string, string | string[]> = {};
  for (const key of new Set(searchParams.keys())) {
    const values = searchParams.getAll(key);
    query[key] = values.length > 1 ? values : (values[0] ?? '');
  }

  return (
    <Row>
      {routing.locales.map((locale) => (
        <LocaleLink
          key={locale}
          href={{ pathname, query }}
          locale={locale}
          hrefLang={locale}
          /*
           * Endonyms per INTERACTION_SPEC.md §9 — each language is named in itself, so a
           * speaker can find their own from any locale. `lang` is required because the label
           * is not in the page language; without it a screen reader reads "Українська" with
           * English phonetics (WCAG 3.1.2).
           */
          lang={locale}
          aria-current={locale === activeLocale ? 'true' : undefined}
        >
          {t(`locale.${locale}`)}
        </LocaleLink>
      ))}
    </Row>
  );
}

export function LocaleProbe() {
  const t = useTranslations();

  return (
    <Page>
      <Title>{t('app.title')}</Title>
      <Label>{t('app.description')}</Label>

      <Card>
        {/*
          A nav landmark with an accessible name, so the group is identifiable to a screen
          reader. aria-current marks the active locale non-visually as well as visually.
        */}
        <nav aria-label={t('common.language')}>
          <Label>{t('common.switchLanguage')}</Label>
          {/* useSearchParams needs a Suspense boundary to keep the page statically rendered. */}
          <Suspense fallback={<Row />}>
            <LocaleLinks />
          </Suspense>
        </nav>
      </Card>
    </Page>
  );
}
