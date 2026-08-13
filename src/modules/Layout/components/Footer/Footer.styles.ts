'use client';

import styled from 'styled-components';

import { Link } from '@/i18n/navigation';

export const Bar = styled.footer`
  margin-top: ${({ theme }) => theme.space(16)};
  border-top: 1px solid ${({ theme }) => theme.colors.line.card};
`;

export const Inner = styled.div`
  max-width: ${({ theme }) => theme.sizes.containerMax}px;
  margin-inline: auto;
  padding: ${({ theme }) => theme.space(12)} ${({ theme }) => theme.gutter.mobile}
    ${({ theme }) => theme.space(7)};

  ${({ theme }) => theme.mq.up('desktop')} {
    padding-inline: ${({ theme }) => theme.gutter.desktop};
  }
`;

export const Columns = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space(8)};
  grid-template-columns: 1fr;
  padding-bottom: ${({ theme }) => theme.space(7)};
  border-bottom: 1px solid ${({ theme }) => theme.colors.line.card};

  ${({ theme }) => theme.mq.up('tablet')} {
    grid-template-columns: 1.4fr 1fr;
  }
`;

export const BrandColumn = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space(3)};
  max-width: ${({ theme }) => theme.sizes.footerBrandMax}px;
`;

export const Brand = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(2)};
  color: ${({ theme }) => theme.colors.text.primary};
  text-decoration: none;
`;

export const Mark = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.sizes.brandMark.md}px;
  height: ${({ theme }) => theme.sizes.brandMark.md}px;
  background: ${({ theme }) => theme.colors.ivory};
  color: ${({ theme }) => theme.colors.text.inverse};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  font-family: ${({ theme }) => theme.typography.fontFamily.display};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
`;

export const Wordmark = styled.span`
  font-family: ${({ theme }) => theme.typography.fontFamily.display};
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

export const Tagline = styled.p`
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.md}px;
  line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
`;

export const ColumnTitle = styled.h2`
  margin-bottom: ${({ theme }) => theme.space(3)};
  color: ${({ theme }) => theme.colors.text.muted};
  font-family: ${({ theme }) => theme.typography.fontFamily.ui};
  font-size: ${({ theme }) => theme.typography.fontSize.sm}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.tag};
  text-transform: uppercase;
`;

export const LinkList = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space(1)};
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const FooterLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  min-height: ${({ theme }) => theme.sizes.control.sm}px;
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.md}px;
  text-decoration: none;

  &:hover {
    color: ${({ theme }) => theme.colors.text.primary};
  }

  @media (pointer: coarse) {
    min-height: ${({ theme }) => theme.sizes.touchMin}px;
  }
`;

export const Legal = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space(2)};
  padding-top: ${({ theme }) => theme.space(6)};
`;

export const LegalText = styled.p`
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm}px;
`;
