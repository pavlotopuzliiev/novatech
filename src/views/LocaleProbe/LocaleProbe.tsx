'use client';

import { useLocale, useTranslations } from 'next-intl';
import styled from 'styled-components';

import type { Locale } from '@/i18n/routing';
import type { Category, ProductSummary } from '@/models';
import { Container } from '@/shared/components';

import { useProbeSearch } from './useProbeSearch';

/**
 * Temporary placeholder for the home route.
 *
 * Phase 5 used it to prove locale routing; Phase 6 extends it to prove the API layer end to end —
 * the two lists below are the phase's acceptance criteria made visible. `categories` and
 * `featured` arrive as RSC props from a **server component** call in `page.tsx`; the third list
 * comes from a **client component** call through `useProbeSearch`. Both hit the fixture adapter
 * with no network involved.
 *
 * All of this is replaced by the composed Home view in Phase 8 (T-055).
 */
const Wrapper = styled.div`
  padding-block: ${({ theme }) => theme.space(12)};
  display: grid;
  gap: ${({ theme }) => theme.space(4)};
`;

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.display.h2};
  font-weight: ${({ theme }) => theme.typography.fontWeight.extrabold};
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.tight};
`;

const Lede = styled.p`
  max-width: 60ch;
  color: ${({ theme }) => theme.colors.text.muted};
  line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
`;

const ProbeSection = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space(2)};
  margin-block-start: ${({ theme }) => theme.space(6)};
`;

const ProbeHeading = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize.md}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.muted};
`;

const ProbeList = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space(1)};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

export interface LocaleProbeProps {
  categories: Category[];
  featured: ProductSummary[];
}

export function LocaleProbe({ categories, featured }: LocaleProbeProps) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const search = useProbeSearch('pulse', locale);

  return (
    <Container>
      <Wrapper>
        <Title>{t('app.title')}</Title>
        <Lede>{t('app.description')}</Lede>

        <ProbeSection>
          <ProbeHeading>{t('probe.categories')}</ProbeHeading>
          <ProbeList>
            {categories.map((category) => (
              <li key={category.id}>
                {category.name} ({category.productCount})
              </li>
            ))}
          </ProbeList>
        </ProbeSection>

        <ProbeSection>
          <ProbeHeading>{t('probe.serverCall')}</ProbeHeading>
          <ProbeList>
            {featured.map((product) => (
              <li key={product.id}>
                {product.title} — {product.brand.name}
              </li>
            ))}
          </ProbeList>
        </ProbeSection>

        <ProbeSection>
          <ProbeHeading>{t('probe.clientCall')}</ProbeHeading>
          {search.status === 'loading' && <p role="status">{t('common.loading')}</p>}
          {search.status === 'error' && <p role="alert">{t('errors.generic.body')}</p>}
          {search.status === 'ready' && (
            <ProbeList>
              {search.items.map((product) => (
                <li key={product.id}>{product.title}</li>
              ))}
            </ProbeList>
          )}
        </ProbeSection>
      </Wrapper>
    </Container>
  );
}
