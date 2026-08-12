'use client';

import styled from 'styled-components';

import type { HTMLAttributes, ReactNode } from 'react';

const StyledCard = styled.div<{ $interactive: boolean }>`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.line.card};
  border-radius: ${({ theme }) => theme.radii.xl}px;
  box-shadow: ${({ theme }) => theme.shadows.md};
  padding: ${({ theme }) => theme.space(5)};
  transition:
    transform ${({ theme }) => theme.motion.duration.card} ${({ theme }) => theme.motion.ease.lux},
    border-color ${({ theme }) => theme.motion.duration.card}
      ${({ theme }) => theme.motion.ease.lux},
    box-shadow ${({ theme }) => theme.motion.duration.card} ${({ theme }) => theme.motion.ease.lux};

  ${({ $interactive, theme }) =>
    $interactive &&
    `
      &:hover {
        transform: translateY(-${theme.spacing[1]}px);
        border-color: ${theme.colors.line.brightHover};
        box-shadow: ${theme.shadows.lg};
      }
    `}

  /*
   * Under reduced motion the lift is dropped but the border and shadow still change, so hover
   * remains perceivable without movement (DESIGN_TOKENS.md §8.4).
   */
  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }
  }
`;

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds the hover lift. Use only when the whole card is a link or control. */
  interactive?: boolean;
  children: ReactNode;
}

/**
 * Surface container. No design document specifies `Card` directly, so its values are derived
 * from the `ProductCard` spec in docs/claude/design/DESIGN_IMPLEMENTATION_BRIEF.md §3
 * (recorded in docs/requirements/phase-3-design-system.md §9).
 *
 * There is deliberately no gold variant — gold is spent once per view, on the checkout CTA.
 */
export function Card({ interactive = false, children, ...rest }: CardProps) {
  return (
    <StyledCard $interactive={interactive} {...rest}>
      {children}
    </StyledCard>
  );
}
