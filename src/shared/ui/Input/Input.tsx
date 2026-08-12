'use client';

import { forwardRef, useId } from 'react';

import { ErrorText, Field, HelpText, Label, StyledInput } from './Input.styles';

import type { InputHTMLAttributes, ReactNode } from 'react';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: ReactNode;
  /** Presence of an error puts the field in the invalid state — no separate `invalid` flag. */
  error?: ReactNode;
  help?: ReactNode;
  id?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, help, id, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const helpId = `${inputId}-help`;

  // Point at whichever descriptions actually exist; an id referencing a missing element is
  // itself an a11y defect, so this must stay conditional.
  const describedBy =
    [error ? errorId : null, help ? helpId : null].filter(Boolean).join(' ') || undefined;

  return (
    <Field>
      <Label htmlFor={inputId}>{label}</Label>
      <StyledInput
        ref={ref}
        id={inputId}
        $invalid={Boolean(error)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...rest}
      />
      {/*
        The error is conveyed as text, never colour alone (CLAUDE.md rule 12), and is a live
        region so it is announced when validation fails after the field already has focus.
      */}
      {error && (
        <ErrorText id={errorId} role="alert">
          {error}
        </ErrorText>
      )}
      {help && <HelpText id={helpId}>{help}</HelpText>}
    </Field>
  );
});
