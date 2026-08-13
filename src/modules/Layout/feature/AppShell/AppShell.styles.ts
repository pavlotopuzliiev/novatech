'use client';

import styled from 'styled-components';

export const SkipLink = styled.a`
  position: absolute;
  left: ${({ theme }) => theme.space(2)};
  top: ${({ theme }) => theme.space(2)};
  z-index: ${({ theme }) => theme.z.modal};
  display: inline-flex;
  align-items: center;
  min-height: ${({ theme }) => theme.sizes.touchMin}px;
  padding: ${({ theme }) => theme.space(2, 4)};
  background: ${({ theme }) => theme.colors.ivory};
  color: ${({ theme }) => theme.colors.text.onGold};
  border-radius: ${({ theme }) => theme.radii.pill}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-decoration: none;

  /*
   * Moved off-screen rather than display:none — a hidden element is not focusable, and the
   * whole point is that it is reachable by Tab. It returns on focus.
   */
  transform: translateY(calc(-100% - ${({ theme }) => theme.space(4)}));
  transition: transform ${({ theme }) => theme.motion.duration.instant}
    ${({ theme }) => theme.motion.ease.out};

  /* :focus as well as :focus-visible — Safari/VoiceOver can move focus without matching
     :focus-visible, which would leave the link focused but off-screen. */
  &:focus,
  &:focus-visible {
    transform: translateY(0);
    /* The gold ring would not meet contrast on ivory — invert, as Button does. */
    outline: ${({ theme }) => theme.focus.ringInverse};
    outline-offset: -4px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Main = styled.main`
  /* The skip link focuses this element; it must not paint a ring around the whole page. */
  &:focus {
    outline: none;
  }
`;
