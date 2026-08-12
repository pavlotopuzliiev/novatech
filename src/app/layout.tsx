import type { Metadata } from 'next';
import type { ReactNode } from 'react';

/**
 * Fallback metadata for routes rendered outside `[locale]` — in practice the global 404, which
 * would otherwise ship with no `<title>` at all and fail WCAG 2.2 SC 2.4.2 (Page Titled).
 * `[locale]/layout.tsx` overrides this with translated metadata for every real route.
 */
export const metadata: Metadata = {
  title: 'NovaTech Store',
  description: 'NovaTech — premium electronics.',
};

/**
 * Pass-through root layout.
 *
 * `<html lang>` has to vary per locale, and only the element that renders `<html>` can set it —
 * so `src/app/[locale]/layout.tsx` owns the document shell (html, body, fonts, providers) and
 * this layout only forwards children. This is next-intl's documented structure for
 * `localePrefix: 'always'`, where every real route lives under `[locale]`.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
