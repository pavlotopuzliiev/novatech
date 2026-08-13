'use client';

import styled from 'styled-components';

import { Link } from '@/i18n/navigation';

export const Wrapper = styled.div`
  position: relative;
`;

export const Trigger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(1)};
  min-height: ${({ theme }) => theme.sizes.control.sm}px;
  padding: ${({ theme }) => theme.space(2, 2)};
  background: transparent;
  color: ${({ theme }) => theme.colors.text.muted};
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radii.md}px;
  font-size: ${({ theme }) => theme.typography.fontSize.md}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: color ${({ theme }) => theme.motion.duration.base}
    ${({ theme }) => theme.motion.ease.lux};

  &:hover {
    color: ${({ theme }) => theme.colors.text.primary};
  }

  @media (pointer: coarse) {
    min-height: ${({ theme }) => theme.sizes.touchMin}px;
  }
`;

export const TriggerLabel = styled.span`
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.button};
`;

/**
 * A disclosure, not an ARIA menu.
 *
 * `role="menu"` promises the APG menu keyboard model — focus moved into the menu, Arrow/Home/
 * End navigation, roving tabindex — and screen readers switch interaction mode on entering
 * one. None of that is implemented or required: `INTERACTION_SPEC.md` §9 only asks for
 * open/close on Escape and outside click. A plain list of links behind an `aria-expanded`
 * trigger is honest about what this is, and keeps the items announced as links.
 */
export const Menu = styled.ul`
  list-style: none;
  margin: 0;

  position: absolute;
  top: calc(100% + ${({ theme }) => theme.space(2)});
  right: 0;
  z-index: ${({ theme }) => theme.z.dropdown};
  min-width: ${({ theme }) => theme.sizes.dropdownMin}px;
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

  /* Marks the active locale for assistive tech as well as visually — never colour alone. */
  &[aria-current='true'] {
    color: ${({ theme }) => theme.colors.text.primary};
    background: ${({ theme }) => theme.colors.raised};
  }
`;
