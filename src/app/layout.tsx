import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: {
    default: 'NovaTech Store',
    template: '%s · NovaTech Store',
  },
  description: 'NovaTech — premium electronics. Project scaffold placeholder (Phase 1).',
};

// Placeholder root layout (Phase 1). The StyledComponentsRegistry + ThemeProvider +
// GlobalStyle are mounted here in Phase 3 (T-013); locale-aware routing moves the app
// under `[locale]` with a dynamic `<html lang>` in Phase 5 (T-022). Until then this
// hardcoded `lang="en"` is intentional.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
