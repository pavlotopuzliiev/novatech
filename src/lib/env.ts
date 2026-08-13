import { z } from 'zod';

/**
 * Runtime environment contract — docs/claude/TECHNICAL_ARCHITECTURE.md §14.
 *
 * Only `NEXT_PUBLIC_*` values live here; secrets stay server-side and are read directly
 * from server code. Importing this module validates the environment and throws on the
 * first invalid value, so a misconfigured environment fails loudly instead of surfacing
 * as an undefined URL deep inside a request.
 */
const booleanFromString = z.enum(['true', 'false']).transform((value) => value === 'true');

const localeListFromString = z
  .string()
  .min(1)
  .transform((value) => value.split(',').map((locale) => locale.trim()))
  .pipe(z.array(z.enum(['en', 'uk'])).nonempty());

const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_DEFAULT_LOCALE: z.enum(['en', 'uk']),
  NEXT_PUBLIC_SUPPORTED_LOCALES: localeListFromString,
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_USE_MOCK_API: booleanFromString,
  // V2 — product photography CDN. Unused while V1 ships inline SVG placeholder art.
  // Blanking the line in .env.local yields '', normalized to undefined so consumers only ever
  // have to test for "unset" one way.
  NEXT_PUBLIC_IMAGE_CDN: z
    .literal('')
    .or(z.url())
    .optional()
    .transform((value) => value || undefined),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Next.js inlines `process.env.NEXT_PUBLIC_*` only for statically analysable property
 * access, so each variable must be named literally here — a dynamic `process.env[key]`
 * lookup would resolve to undefined in the client bundle.
 */
const rawEnv = {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_DEFAULT_LOCALE: process.env.NEXT_PUBLIC_DEFAULT_LOCALE,
  NEXT_PUBLIC_SUPPORTED_LOCALES: process.env.NEXT_PUBLIC_SUPPORTED_LOCALES,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_USE_MOCK_API: process.env.NEXT_PUBLIC_USE_MOCK_API,
  NEXT_PUBLIC_IMAGE_CDN: process.env.NEXT_PUBLIC_IMAGE_CDN,
};

const parsed = envSchema.safeParse(rawEnv);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
    .join('\n');

  throw new Error(
    `Invalid environment configuration:\n${details}\n\n` +
      'Copy .env.example to .env.local and fill in the missing values ' +
      '(docs/claude/TECHNICAL_ARCHITECTURE.md §14).',
  );
}

export const env: Env = parsed.data;

/*
 * There is deliberately no `isMockMode` re-export here. The flag the API layer branches on is
 * `USE_MOCK_API` in `src/api/mockMode.ts`, which reads `process.env` literally so the bundler can
 * see through it; a second exported spelling of the same value would eventually be imported by
 * mistake. This module stays what it is — the validator that rejects a bad value at boot.
 */
