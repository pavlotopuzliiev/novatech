import type { ButtonHTMLAttributes, ReactNode } from 'react';

/**
 * `gold` is the single "spend the gold" moment — reserved for the checkout CTA, at most once
 * per view (docs/claude/design/DESIGN_IMPLEMENTATION_BRIEF.md §1, §9.4). `primary` is ivory
 * and is the workhorse CTA everywhere else.
 */
export type ButtonVariant = 'primary' | 'gold' | 'secondary' | 'ghost';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Renders a spinner and marks the button busy. Implies non-interactive. */
  loading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}
