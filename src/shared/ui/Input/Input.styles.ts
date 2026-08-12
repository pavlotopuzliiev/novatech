'use client';

import styled from 'styled-components';

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space(2)};
`;

export const Label = styled.label`
  font-size: ${({ theme }) => theme.typography.fontSize.md}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
`;

export const StyledInput = styled.input<{ $invalid: boolean }>`
  min-height: ${({ theme }) => theme.sizes.control.md}px;
  padding: ${({ theme }) => theme.space(3, 4)};
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text.primary};
  /*
   * The boundary of an interactive control needs 3:1 (WCAG 2.2 SC 1.4.11). line.control
   * measures 1.37:1 here and the fill itself is 1.04:1 against the page, so without a
   * contrast-grade border the field is invisible to low-vision users.
   */
  border: 1px solid
    ${({ theme, $invalid }) =>
      $invalid ? theme.colors.state.danger : theme.colors.line.controlContrast};
  border-radius: ${({ theme }) => theme.radii.md}px;
  font-size: ${({ theme }) => theme.typography.fontSize.base}px;
  transition: border-color ${({ theme }) => theme.motion.duration.base}
    ${({ theme }) => theme.motion.ease.lux};

  /*
   * text.muted, not text.subtle: #5b5f66 on this background is 3.0:1, below the 4.5:1 AA
   * minimum for 14px text. text.muted measures 7.1:1. Placeholders carry real information
   * (expected format), so they are held to the normal-text threshold.
   */
  &::placeholder {
    color: ${({ theme }) => theme.colors.text.muted};
  }

  /*
   * Hover must brighten the boundary, never dim it, and must not erase the invalid colour —
   * SC 1.4.11 applies to every state, not just the resting one.
   */
  &:hover:not(:disabled) {
    border-color: ${({ theme, $invalid }) =>
      $invalid ? theme.colors.state.danger : theme.colors.line.controlContrastOn};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

/* 12px is the production floor for user-facing text (DESIGN_TOKENS.md §2.3). */
export const HelpText = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm}px;
  color: ${({ theme }) => theme.colors.text.muted};
`;

export const ErrorText = styled.p`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(1)};
  font-size: ${({ theme }) => theme.typography.fontSize.sm}px;
  color: ${({ theme }) => theme.colors.state.dangerMuted};
`;
