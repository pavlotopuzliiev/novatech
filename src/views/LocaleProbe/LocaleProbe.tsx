'use client';

import { useTranslations } from 'next-intl';
import styled from 'styled-components';

import { Container } from '@/shared/components';

/**
 * Temporary placeholder for the home route.
 *
 * It began in Phase 5 as a locale-switching probe; the Header's `LanguageSwitcher` now provides
 * that for real, so the duplicate switcher was removed — two `nav` elements labelled "Language"
 * also collided as non-unique landmarks. What remains exists only so `/en` and `/uk` render
 * something inside the shell. Replaced by the composed Home view in Phase 8 (T-055).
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

export function LocaleProbe() {
  const t = useTranslations();

  return (
    <Container>
      <Wrapper>
        <Title>{t('app.title')}</Title>
        <Lede>{t('app.description')}</Lede>
      </Wrapper>
    </Container>
  );
}
