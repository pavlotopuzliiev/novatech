#!/usr/bin/env node
/**
 * Prerender guard.
 *
 * Home needs ISR in Phase 8 (docs/claude/RELEASE_ROADMAP.md), which is only possible if the
 * locale routes are statically prerenderable at all. They stopped being so in Phase 5 and
 * nobody noticed for three phases, because Next reports the *intent* rather than the result:
 * the build summary printed `●  (SSG) ... /en /uk` while writing no HTML and leaving
 * `prerender-manifest.json` empty. A single dynamic API anywhere in the segment tree — in that
 * case `headers()`, reached from a server-component `loading.tsx` — produces exactly that.
 *
 * So this checks the artifacts, not the summary: every route named here must have real
 * prerendered HTML on disk and an entry in the prerender manifest.
 *
 * Deliberately dependency-free, matching scripts/check-i18n.mjs — the test stack lands in T-045.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP_DIR = join(ROOT, '.next', 'server', 'app');
const MANIFEST = join(ROOT, '.next', 'prerender-manifest.json');

/**
 * Routes that must be statically prerendered, as `[urlPath, htmlFile]`.
 *
 * Locale roots only, for now. Add entries as prerenderable pages land — the listing routes and
 * PDPs in Phases 9–10, whose `generateStaticParams` output has the same failure mode.
 *
 * Not listed: `/_not-found`. It stays dynamic because `src/i18n/request.ts` awaits
 * `requestLocale`, which falls back to reading a header when no `setRequestLocale` call has
 * seeded the cache — and nothing seeds it for a route with no `[locale]` layout above it. An
 * error page rendered on demand costs nothing, so this is left alone rather than worked around.
 */
const REQUIRED = [
  ['/en', 'en.html'],
  ['/uk', 'uk.html'],
];

if (!existsSync(APP_DIR)) {
  console.error(`prerender: no build output at ${APP_DIR} — run \`npm run build\` first.`);
  process.exit(1);
}

const manifestRoutes = existsSync(MANIFEST)
  ? new Set(Object.keys(JSON.parse(readFileSync(MANIFEST, 'utf8')).routes))
  : new Set();

const failures = REQUIRED.flatMap(([route, htmlFile]) => {
  const problems = [];

  if (!existsSync(join(APP_DIR, htmlFile))) {
    problems.push(`no prerendered HTML at .next/server/app/${htmlFile}`);
  }
  if (!manifestRoutes.has(route)) {
    problems.push('absent from prerender-manifest.json');
  }

  return problems.map((problem) => `${route}: ${problem}`);
});

if (failures.length > 0) {
  console.error('prerender: routes that must be static were rendered on demand\n');
  for (const failure of failures) {
    console.error(`  ✗ ${failure}`);
  }
  console.error(
    '\nA dynamic API (headers/cookies/searchParams, or next-intl without a request locale)\n' +
      "reached the segment tree. Re-run with `export const dynamic = 'error'` on the page to\n" +
      'have Next name the API, then push the offending render behind a client boundary.\n' +
      'Note the build summary is not evidence here — it prints `●  (SSG)` either way.',
  );
  process.exit(1);
}

console.log(`prerender: ${REQUIRED.length} route(s) statically prerendered ✓`);
