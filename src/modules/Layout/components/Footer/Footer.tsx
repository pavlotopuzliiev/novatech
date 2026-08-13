'use client';

import { useTranslations } from 'next-intl';

import { ROUTES } from '@/router/routes';

import { categoryHref, NAV_CATEGORIES } from '../../helpers/navItems';

import * as S from './Footer.styles';

/**
 * Site footer.
 *
 * Ships the brand column, a Shop column of real category links, and the legal row. The
 * design's Support and Company columns are deliberately absent: eleven of their fourteen links
 * point at routes that do not exist in V1, and putting affordances in the DOM that lead
 * nowhere is the same mistake the V1-removed list exists to prevent (decision 2026-08-13).
 */
export function Footer() {
  const t = useTranslations();
  /*
   * Read at render rather than hardcoded. On a statically prerendered page this is the build
   * year until the next deploy — acceptable for a copyright line, and preferable to a literal
   * that is silently wrong from January.
   */
  const year = new Date().getFullYear();

  return (
    <S.Bar>
      <S.Inner>
        <S.Columns>
          <S.BrandColumn>
            <S.Brand href={ROUTES.HOME}>
              <S.Mark aria-hidden="true">N</S.Mark>
              <S.Wordmark>NovaTech</S.Wordmark>
            </S.Brand>
            <S.Tagline>{t('footer.tagline')}</S.Tagline>
          </S.BrandColumn>

          <nav aria-labelledby="footer-shop">
            <S.ColumnTitle id="footer-shop">{t('footer.shop')}</S.ColumnTitle>
            <S.LinkList>
              {NAV_CATEGORIES.map((category) => (
                <li key={category}>
                  <S.FooterLink href={categoryHref(category)}>{t(`nav.${category}`)}</S.FooterLink>
                </li>
              ))}
            </S.LinkList>
          </nav>
        </S.Columns>

        <S.Legal>
          {/* text.muted, not text.subtle: the 2026-08-12 token amendment removed subtle from
              text roles precisely because this legal row was its first consumer.
              One ICU message rather than a sentence assembled in JSX, so word order is
              translatable. */}
          <S.LegalText>{t('footer.copyright', { year })}</S.LegalText>
          <S.LegalText>
            {t('footer.currency')} · {t('footer.payments')}
          </S.LegalText>
        </S.Legal>
      </S.Inner>
    </S.Bar>
  );
}
