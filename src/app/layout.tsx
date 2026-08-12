import { Inter, Manrope } from 'next/font/google';

import { StyleProvider } from '@/styles/registry';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

/**
 * Cyrillic subsets are mandatory — the store ships Ukrainian at parity with English
 * (docs/claude/design/DESIGN_TOKENS.md §9). Weights are limited to those the design uses.
 */
const manrope = Manrope({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ui',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'NovaTech Store',
    template: '%s · NovaTech Store',
  },
  description: 'NovaTech — premium electronics.',
};

// Locale-aware routing moves the app under `[locale]` with a dynamic `<html lang>` in
// Phase 5 (T-022). Until then this hardcoded `lang="en"` is intentional.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body>
        <StyleProvider>{children}</StyleProvider>
      </body>
    </html>
  );
}
