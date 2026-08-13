'use client';

import { forwardRef } from 'react';
import styled from 'styled-components';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type IconButtonSize = 'sm' | 'md' | 'lg';

const StyledIconButton = styled.button<{ $size: IconButtonSize }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: ${({ theme, $size }) => theme.sizes.iconButton[$size]}px;
  height: ${({ theme, $size }) => theme.sizes.iconButton[$size]}px;
  background: transparent;
  color: ${({ theme }) => theme.colors.text.primary};
  border: 1px solid ${({ theme }) => theme.colors.line.control};
  border-radius: ${({ theme }) => theme.radii.pill}px;
  cursor: pointer;
  transition:
    border-color ${({ theme }) => theme.motion.duration.base}
      ${({ theme }) => theme.motion.ease.lux},
    background ${({ theme }) => theme.motion.duration.base} ${({ theme }) => theme.motion.ease.lux};

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.line.avatarOn};
    background: ${({ theme }) => theme.colors.raised};
  }

  /*
   * The design's icon buttons are 32–38px, below the 44px touch minimum. Rather than resize
   * them and break the header's proportions, the tap area is extended past the visual bounds
   * on coarse pointers — the same trade-off Button made for size="sm".
   */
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

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required — the button has no text, so this is its only accessible name. */
  label: string;
  size?: IconButtonSize;
  children: ReactNode;
}

/**
 * Round icon-only button. `label` is mandatory rather than optional because an icon-only
 * control with no accessible name is a blocker-level a11y defect (`CLAUDE.md` rule 12), and
 * making it required means the compiler catches it instead of a reviewer.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, size = 'lg', type = 'button', children, ...rest },
  ref,
) {
  return (
    <StyledIconButton ref={ref} type={type} $size={size} aria-label={label} {...rest}>
      {children}
    </StyledIconButton>
  );
});
