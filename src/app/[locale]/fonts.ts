import { Inter, Manrope } from 'next/font/google';

/**
 * Cyrillic subsets are mandatory — the store ships Ukrainian at parity with English
 * (docs/claude/design/DESIGN_TOKENS.md §9). Weights are limited to those the design uses.
 *
 * Carried warning W-C asked for per-locale subsets so `/en` would stop preloading Cyrillic.
 * Two approaches were tried and both reverted, so W-C stays open with the evidence:
 *
 *  1. Separate Latin and Cyrillic declarations — still 6 preloads. next/font emits a preload
 *     per declaration in the module graph, not per rendered `.variable`, so splitting inside
 *     one module cannot reduce them; it only doubled the declarations.
 *  2. `preload: false` — drops to 0 preloads on both locales, i.e. it removes preloading
 *     altogether rather than making it locale-aware. With `display: 'swap'` that trades a
 *     measured 207KB for an unmeasured CLS/FOUT risk against the PROJECT_SPEC.md §7 budget,
 *     which is a worse deal than the problem.
 *
 * A real fix needs per-locale route groups with separate layouts, so each locale's module
 * graph contains only its own fonts.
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

/**
 * Takes no locale argument: an API that claims to vary by locale but does not is worse than a
 * constant. It regains a parameter when W-C is properly solved with per-locale route groups.
 */
export function fontClassNames(): string {
  return `${manrope.variable} ${inter.variable}`;
}
