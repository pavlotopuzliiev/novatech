'use client';

import { createGlobalStyle } from 'styled-components';

/**
 * Reset + base styles. This is the one place global selectors are allowed
 * (docs/claude/TECHNICAL_ARCHITECTURE.md §10.2).
 */
export const GlobalStyle = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html {
    -webkit-text-size-adjust: 100%;
  }

  body,
  h1, h2, h3, h4, h5, h6,
  p, figure, blockquote, dl, dd {
    margin: 0;
  }

  ul[role='list'],
  ol[role='list'] {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  html {
    /*
     * Clears the sticky header when the browser scrolls a focused element into view. Without
     * it the header covers the element that just received focus — WCAG 2.2 SC 2.4.11 Focus Not
     * Obscured (AA), which axe cannot detect.
     */
    scroll-padding-top: ${({ theme }) => theme.sizes.stickyOffset}px;
  }

  html:focus-within {
    scroll-behavior: smooth;
  }

  body {
    min-height: 100dvh;
    background: ${({ theme }) => theme.colors.pageBase};
    color: ${({ theme }) => theme.colors.text.primary};
    font-family: ${({ theme }) => theme.typography.fontFamily.ui};
    font-size: ${({ theme }) => theme.typography.fontSize.base}px;
    line-height: ${({ theme }) => theme.typography.lineHeight.normal};
    text-rendering: optimizeSpeed;
    -webkit-font-smoothing: antialiased;
  }

  h1, h2, h3, h4 {
    font-family: ${({ theme }) => theme.typography.fontFamily.display};
    letter-spacing: ${({ theme }) => theme.typography.letterSpacing.heading};
    line-height: ${({ theme }) => theme.typography.lineHeight.snug};
  }

  img, picture, svg, video, canvas {
    max-width: 100%;
    display: block;
  }

  input, button, textarea, select {
    font: inherit;
    color: inherit;
  }

  a {
    color: inherit;
    text-decoration-skip-ink: auto;
  }

  /*
   * Every interactive element must show a focus ring (DESIGN_TOKENS.md §12).
   * :focus-visible keeps it off for mouse users without ever removing keyboard affordance.
   */
  :focus-visible {
    outline: ${({ theme }) => theme.focus.ring};
    outline-offset: ${({ theme }) => theme.focus.offset};
  }

  ::selection {
    background: ${({ theme }) => theme.colors.selection.bg};
    color: ${({ theme }) => theme.colors.selection.text};
  }

  /* Firefox */
  * {
    scrollbar-width: thin;
    scrollbar-color: ${({ theme }) => theme.colors.raised} transparent;
  }

  /* WebKit */
  ::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }

  ::-webkit-scrollbar-track {
    background: transparent;
  }

  ::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colors.raised};
    border-radius: ${({ theme }) => theme.radii.pill}px;
  }

  /*
   * Accessibility override (DESIGN_TOKENS.md §13). The rule of thumb: keep the state change,
   * drop the animation — elements still appear and become active, they just don't move.
   *
   * reason: !important is required here to defeat component-level animation declarations;
   * this is the documented exception to the "no !important" rule in
   * docs/claude/TECHNICAL_ARCHITECTURE.md §10.2.
   */
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
