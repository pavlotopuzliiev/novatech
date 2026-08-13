'use client';

import styled from 'styled-components';

import { Link } from '@/i18n/navigation';

export const Scrim = styled.div`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.z.scrim};
  background: ${({ theme }) => theme.colors.overlay};
  backdrop-filter: ${({ theme }) => theme.colors.blur.overlay};
  animation: ${({ theme }) => theme.motion.keyframes.fade}
    ${({ theme }) => theme.motion.duration.fadeSm} ${({ theme }) => theme.motion.ease.smooth};
`;

export const Panel = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: ${({ theme }) => theme.z.drawer};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space(6)};
  width: ${({ theme }) => theme.sizes.drawerWidth};
  max-width: ${({ theme }) => theme.sizes.drawerMaxWidth}px;
  padding: ${({ theme }) => theme.space(5)};
  background: ${({ theme }) => theme.colors.drawer};
  border-right: 1px solid ${({ theme }) => theme.colors.line.control};
  box-shadow: ${({ theme }) => theme.shadows.drawerLeft};
  overflow-y: auto;
  /* Stops a scroll gesture inside the drawer from chaining to the locked body on iOS. */
  overscroll-behavior: contain;
  animation: ${({ theme }) => theme.motion.keyframes.slideIn}
    ${({ theme }) => theme.motion.duration.drawer} ${({ theme }) => theme.motion.ease.lux};

  /*
   * Under reduced motion the drawer appears without sliding — the state change is kept, the
   * animation dropped (DESIGN_TOKENS.md §8.4).
   */
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space(3)};
`;

export const Title = styled.h2`
  font-family: ${({ theme }) => theme.typography.fontFamily.display};
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

export const NavList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const NavLink = styled(Link)`
  display: flex;
  align-items: center;
  min-height: ${({ theme }) => theme.sizes.touchMin}px;
  padding: ${({ theme }) => theme.space(3, 0)};
  border-bottom: 1px solid ${({ theme }) => theme.colors.line.soft};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.xl}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-decoration: none;

  &:hover {
    color: ${({ theme }) => theme.colors.gold[400]};
  }
`;

export const LocaleSection = styled.nav`
  margin-top: auto;
`;

export const LocaleLabel = styled.p`
  margin-bottom: ${({ theme }) => theme.space(2)};
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm}px;
`;

export const LocalePills = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space(2)};
`;

export const LocalePill = styled(Link)`
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: ${({ theme }) => theme.sizes.touchMin}px;
  padding: ${({ theme }) => theme.space(2, 3)};
  background: ${({ theme }) => theme.colors.raised};
  border: 1px solid ${({ theme }) => theme.colors.line.control};
  border-radius: ${({ theme }) => theme.radii.md}px;
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.md}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  text-decoration: none;

  /* Active state is carried by aria-current, not colour alone. */
  &[aria-current='true'] {
    background: ${({ theme }) => theme.colors.ivory};
    border-color: transparent;
    color: ${({ theme }) => theme.colors.text.onGold};
  }
`;
