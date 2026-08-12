'use client';

import { useServerInsertedHTML } from 'next/navigation';
import { useState } from 'react';
import { ServerStyleSheet, StyleSheetManager, ThemeProvider } from 'styled-components';

import { GlobalStyle } from './GlobalStyle';
import { theme } from './theme';

/**
 * Collects styled-components rules generated during the server render and injects them into
 * the streamed HTML, so the first paint is already styled (no flash of unstyled content).
 *
 * On the client `StyleSheetManager` is bypassed entirely — styled-components manages the
 * document stylesheet itself there, and wrapping it would break its runtime insertion.
 */
export function StyledComponentsRegistry({ children }: { children: React.ReactNode }) {
  const [styledComponentsStyleSheet] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const styles = styledComponentsStyleSheet.getStyleElement();
    // Frees the sheet for the next pass; without this, styles accumulate across renders.
    styledComponentsStyleSheet.instance.clearTag();
    return <>{styles}</>;
  });

  if (typeof window !== 'undefined') return <>{children}</>;

  return (
    <StyleSheetManager sheet={styledComponentsStyleSheet.instance}>{children}</StyleSheetManager>
  );
}

/**
 * The app's single styling boundary: SSR registry + theme + global styles.
 *
 * styled-components does not ship a `'use client'` directive, so `ThemeProvider` and
 * `GlobalStyle` cannot be mounted from a server component directly — this module is that
 * boundary, which is why the root layout mounts one component instead of three.
 */
export function StyleProvider({ children }: { children: React.ReactNode }) {
  return (
    <StyledComponentsRegistry>
      <ThemeProvider theme={theme}>
        <GlobalStyle />
        {children}
      </ThemeProvider>
    </StyledComponentsRegistry>
  );
}
