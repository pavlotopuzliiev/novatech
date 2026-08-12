'use client';

import styled, { css } from 'styled-components';

import type { ReactNode } from 'react';

export type BadgeVariant = 'new' | 'sale' | 'sold-out' | 'in-stock';

const variantStyles = {
  new: css`
    background: ${({ theme }) => theme.colors.gold.badgeBg};
    border-color: ${({ theme }) => theme.colors.gold.badgeBd};
    color: ${({ theme }) => theme.colors.gold[300]};
  `,
  sale: css`
    background: ${({ theme }) => theme.colors.state.dangerBg};
    border-color: ${({ theme }) => theme.colors.state.dangerBd};
    color: ${({ theme }) => theme.colors.state.dangerMuted};
  `,
  'sold-out': css`
    background: ${({ theme }) => theme.colors.raised};
    border-color: ${({ theme }) => theme.colors.line.control};
    color: ${({ theme }) => theme.colors.text.muted};
  `,
  'in-stock': css`
    background: ${({ theme }) => theme.colors.state.successBg};
    border-color: ${({ theme }) => theme.colors.state.successBd};
    color: ${({ theme }) => theme.colors.state.success};
  `,
} as const;

const StyledBadge = styled.span<{ $variant: BadgeVariant }>`
  display: inline-flex;
  align-items: center;
  padding: ${({ theme }) => theme.space(1, 2)};
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  /* 12px is the production floor for user-facing text (DESIGN_TOKENS.md §2.3). */
  font-size: ${({ theme }) => theme.typography.fontSize.sm}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.pill};
  text-transform: uppercase;

  ${({ $variant }) => variantStyles[$variant]}
`;

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

/**
 * Pill label. Each variant always carries its own text, so meaning never rests on colour
 * alone (CLAUDE.md rule 12).
 */
export function Badge({ variant = 'new', children, className }: BadgeProps) {
  return (
    <StyledBadge $variant={variant} className={className}>
      {children}
    </StyledBadge>
  );
}
