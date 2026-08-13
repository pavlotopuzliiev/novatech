'use client';

import styled from 'styled-components';

import { Link } from '@/i18n/navigation';

export const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: ${({ theme }) => theme.z.header};
  background: ${({ theme }) => theme.colors.headerFillMob};
  backdrop-filter: ${({ theme }) => theme.colors.blur.header};
  border-bottom: 1px solid ${({ theme }) => theme.colors.line.default};

  ${({ theme }) => theme.mq.up('desktop')} {
    background: ${({ theme }) => theme.colors.headerFill};
  }
`;

export const Inner = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(3)};
  height: ${({ theme }) => theme.sizes.headerHeightMobile}px;
  max-width: ${({ theme }) => theme.sizes.containerMax}px;
  margin-inline: auto;
  padding-inline: ${({ theme }) => theme.gutter.mobile};

  ${({ theme }) => theme.mq.up('desktop')} {
    height: ${({ theme }) => theme.sizes.headerHeight}px;
    gap: ${({ theme }) => theme.space(6)};
    padding-inline: ${({ theme }) => theme.gutter.desktop};
  }
`;

export const Brand = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(2)};
  color: ${({ theme }) => theme.colors.text.primary};
  text-decoration: none;
  flex: none;
`;

export const Mark = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.sizes.brandMark.sm}px;
  height: ${({ theme }) => theme.sizes.brandMark.sm}px;
  background: ${({ theme }) => theme.colors.ivory};
  color: ${({ theme }) => theme.colors.text.inverse};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  font-family: ${({ theme }) => theme.typography.fontFamily.display};
  font-size: ${({ theme }) => theme.typography.fontSize.lg}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};

  ${({ theme }) => theme.mq.up('desktop')} {
    width: ${({ theme }) => theme.sizes.brandMark.lg}px;
    height: ${({ theme }) => theme.sizes.brandMark.lg}px;
  }
`;

export const Wordmark = styled.span`
  font-family: ${({ theme }) => theme.typography.fontFamily.display};
  font-size: ${({ theme }) => theme.typography.fontSize.xl}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.subtle};

  ${({ theme }) => theme.mq.up('desktop')} {
    font-size: ${({ theme }) => theme.typography.fontSize['2xl']}px;
  }
`;

/*
 * Visibility is CSS-only, never a JS branch: rendering different DOM per viewport would need
 * the viewport during hydration, which is the mismatch this phase's plan warns about.
 */
export const DesktopNav = styled.nav`
  display: none;

  ${({ theme }) => theme.mq.up('desktop')} {
    display: block;
  }
`;

export const NavList = styled.ul`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(5)};
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const NavLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  min-height: ${({ theme }) => theme.sizes.control.sm}px;
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.base}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-decoration: none;
  white-space: nowrap;
  transition: color ${({ theme }) => theme.motion.duration.base}
    ${({ theme }) => theme.motion.ease.lux};

  &:hover {
    color: ${({ theme }) => theme.colors.text.primary};
  }

  @media (pointer: coarse) {
    min-height: ${({ theme }) => theme.sizes.touchMin}px;
  }
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(2)};
  margin-left: auto;
`;

export const DesktopOnly = styled.div`
  display: none;

  ${({ theme }) => theme.mq.up('desktop')} {
    display: block;
  }
`;

export const MobileOnly = styled.div`
  display: block;

  ${({ theme }) => theme.mq.up('desktop')} {
    display: none;
  }
`;

export const SearchField = styled.div`
  display: none;
  position: relative;
  align-items: center;

  ${({ theme }) => theme.mq.up('desktop')} {
    display: flex;
  }
`;

export const SearchIconSlot = styled.span`
  position: absolute;
  left: ${({ theme }) => theme.space(3)};
  display: inline-flex;
  color: ${({ theme }) => theme.colors.text.muted};
  pointer-events: none;
`;

export const SearchInput = styled.input`
  width: ${({ theme }) => theme.sizes.searchWidth}px;
  min-height: ${({ theme }) => theme.sizes.control.sm}px;
  padding: ${({ theme }) => theme.space(2, 3)};
  padding-left: ${({ theme }) => theme.space(8)};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  /* Control boundaries need 3:1 — the same rule that drove the Input fix in Phase 3. */
  border: 1px solid ${({ theme }) => theme.colors.line.controlContrast};
  border-radius: ${({ theme }) => theme.radii.pill}px;
  font-size: ${({ theme }) => theme.typography.fontSize.md}px;

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.muted};
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.line.controlContrastOn};
  }

  @media (pointer: coarse) {
    min-height: ${({ theme }) => theme.sizes.touchMin}px;
  }
`;

export const CartLink = styled(Link)`
  /* Outside the coarse-pointer query so Phase 11's badge anchors correctly on desktop too. */
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: ${({ theme }) => theme.sizes.iconButton.lg}px;
  height: ${({ theme }) => theme.sizes.iconButton.lg}px;
  color: ${({ theme }) => theme.colors.text.primary};
  border: 1px solid ${({ theme }) => theme.colors.line.control};
  border-radius: ${({ theme }) => theme.radii.pill}px;
  text-decoration: none;
  transition: border-color ${({ theme }) => theme.motion.duration.base}
    ${({ theme }) => theme.motion.ease.lux};

  &:hover {
    border-color: ${({ theme }) => theme.colors.line.avatarOn};
  }

  @media (pointer: coarse) {
    &::after {
      content: '';
      position: absolute;
      inset: 50%;
      width: ${({ theme }) => theme.sizes.touchMin}px;
      height: ${({ theme }) => theme.sizes.touchMin}px;
      transform: translate(-50%, -50%);
    }
  }
`;
