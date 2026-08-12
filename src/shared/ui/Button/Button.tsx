'use client';

import { forwardRef } from 'react';

import { Spinner, StyledButton } from './Button.styles';

import type { ButtonProps } from './Button.types';
import type { MouseEvent } from 'react';

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    disabled = false,
    type = 'button',
    onClick,
    children,
    ...rest
  },
  ref,
) {
  const inert = disabled || loading;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (inert) {
      // aria-disabled elements stay natively clickable, so the action — and any form
      // submission — has to be blocked here.
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

  return (
    <StyledButton
      ref={ref}
      type={type}
      $variant={variant}
      $size={size}
      $fullWidth={fullWidth}
      /*
       * `loading` deliberately avoids the native `disabled` attribute. Disabling a focused
       * button mid-submit drops focus to <body>, throwing a keyboard user back to the top of
       * the document exactly when the result is about to be announced. aria-disabled keeps the
       * button focusable and announced while handleClick blocks the action.
       */
      disabled={disabled && !loading}
      aria-disabled={inert || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...rest}
    >
      {/* Decorative — the busy state is announced via aria-busy. */}
      {loading && <Spinner aria-hidden="true" />}
      {children}
    </StyledButton>
  );
});
