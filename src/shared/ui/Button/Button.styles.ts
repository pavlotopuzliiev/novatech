'use client';

import styled, { css } from 'styled-components';

import type { ButtonSize, ButtonVariant } from './Button.types';

/**
 * The inverted ring is drawn *inside* the fill. With the global `outline-offset: 2px` it would
 * land on the near-black page background, where #15140f measures 1.09:1 and is invisible —
 * a WCAG 2.2 SC 2.4.7 failure on the two most important CTAs. Inset, it sits on ivory (16.4:1)
 * or gold (8.8:1).
 */
const insetInverseRing = css`
  &:focus-visible {
    outline: ${({ theme }) => theme.focus.ringInverse};
    outline-offset: -4px;
  }
`;

const sizeStyles = {
  sm: css`
    min-height: ${({ theme }) => theme.sizes.control.sm}px;
    padding: ${({ theme }) => theme.space(2, 4)};
    font-size: ${({ theme }) => theme.typography.fontSize.sm}px;
  `,
  md: css`
    min-height: ${({ theme }) => theme.sizes.control.md}px;
    padding: ${({ theme }) => theme.space(3, 5)};
    font-size: ${({ theme }) => theme.typography.fontSize.base}px;
  `,
  lg: css`
    min-height: ${({ theme }) => theme.sizes.control.lg}px;
    padding: ${({ theme }) => theme.space(4, 6)};
    font-size: ${({ theme }) => theme.typography.fontSize.lg}px;
  `,
} as const;

const variantStyles = {
  primary: css`
    background: ${({ theme }) => theme.colors.ivory};
    color: ${({ theme }) => theme.colors.text.onGold};
    border-color: transparent;

    &:hover:not(:disabled):not([aria-disabled='true']) {
      background: ${({ theme }) => theme.colors.ivoryHover};
    }

    ${insetInverseRing}
  `,
  gold: css`
    background: ${({ theme }) => theme.colors.gold.foil};
    color: ${({ theme }) => theme.colors.text.onGoldDeep};
    border-color: transparent;
    box-shadow: ${({ theme }) => theme.shadows.goldGlow};

    &:hover:not(:disabled):not([aria-disabled='true']) {
      box-shadow: ${({ theme }) => theme.shadows.goldGlowStrong};
    }

    ${insetInverseRing}
  `,
  secondary: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.text.primary};
    border-color: ${({ theme }) => theme.colors.line.strong};

    &:hover:not(:disabled):not([aria-disabled='true']) {
      border-color: ${({ theme }) => theme.colors.line.brightHover};
      background: ${({ theme }) => theme.colors.raised};
    }
  `,
  ghost: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.text.muted};
    border-color: transparent;

    &:hover:not(:disabled):not([aria-disabled='true']) {
      color: ${({ theme }) => theme.colors.text.primary};
      background: ${({ theme }) => theme.colors.raised};
    }
  `,
} as const;

export const StyledButton = styled.button<{
  $variant: ButtonVariant;
  $size: ButtonSize;
  $fullWidth: boolean;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space(2)};
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};
  border: 1px solid transparent;
  /* DESIGN_TOKENS.md §4 assigns the pill radius to buttons, chips, pills and badges. */
  border-radius: ${({ theme }) => theme.radii.pill}px;
  font-family: ${({ theme }) => theme.typography.fontFamily.ui};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.button};
  cursor: pointer;
  transition:
    background ${({ theme }) => theme.motion.duration.base} ${({ theme }) => theme.motion.ease.lux},
    border-color ${({ theme }) => theme.motion.duration.base}
      ${({ theme }) => theme.motion.ease.lux},
    box-shadow ${({ theme }) => theme.motion.duration.base} ${({ theme }) => theme.motion.ease.lux};

  ${({ $size }) => sizeStyles[$size]}
  ${({ $variant }) => variantStyles[$variant]}

  /* Touch targets must be at least 44px where the pointer is imprecise (PROJECT_SPEC.md §11). */
  @media (pointer: coarse) {
    min-height: ${({ theme }) => theme.sizes.touchMin}px;
  }

  &:active:not(:disabled):not([aria-disabled='true']) {
    transform: translateY(1px);
  }

  /*
   * Dimmed but still perceivable, with the cursor communicating the state independently of
   * colour (CLAUDE.md rule 12: never colour alone).
   */
  &:disabled,
  &[aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &[aria-busy='true'] {
    cursor: progress;
  }
`;

export const Spinner = styled.span`
  width: 1em;
  height: 1em;
  flex: none;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  animation: ${({ theme }) => theme.motion.keyframes.spin}
    ${({ theme }) => theme.motion.duration.spin} linear infinite;
`;
