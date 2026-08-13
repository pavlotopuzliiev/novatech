'use client';

import styled from 'styled-components';

import { Link } from '@/i18n/navigation';

export const Wrapper = styled.div`
  position: relative;
`;

/** A disclosure, not an ARIA menu — see the note in LanguageSwitcher.styles.ts. */
export const Menu = styled.ul`
  list-style: none;
  margin: 0;

  position: absolute;
  top: calc(100% + ${({ theme }) => theme.space(2)});
  right: 0;
  z-index: ${({ theme }) => theme.z.dropdown};
  min-width: ${({ theme }) => theme.sizes.dropdownWide}px;
  padding: ${({ theme }) => theme.space(2)};
  background: ${({ theme }) => theme.colors.dropdown};
  border: 1px solid ${({ theme }) => theme.colors.line.controlOn};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  box-shadow: ${({ theme }) => theme.shadows.dropdownSm};
  animation: ${({ theme }) => theme.motion.keyframes.fade}
    ${({ theme }) => theme.motion.duration.fadeSm} ${({ theme }) => theme.motion.ease.out};
`;

export const MenuLink = styled(Link)`
  display: flex;
  align-items: center;
  min-height: ${({ theme }) => theme.sizes.touchMin}px;
  padding: ${({ theme }) => theme.space(2, 3)};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.base}px;
  text-decoration: none;

  &:hover {
    background: ${({ theme }) => theme.colors.raised};
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;
