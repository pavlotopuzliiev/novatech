/**
 * Simulated network latency, so loading skeletons and Suspense boundaries are exercised in
 * development instead of only in theory (`docs/claude/TECHNICAL_ARCHITECTURE.md` §15.1).
 *
 * Off outside development, and that is load-bearing rather than an optimization: the adapter runs
 * during `next build`, where sleeping per request would slow every prerendered page, and during
 * tests, where it would make timing flaky.
 */
const MIN_DELAY_MS = 200;
const MAX_DELAY_MS = 800;

const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * Deterministic: the delay is derived from the request key, not from `Math.random()`. The same
 * endpoint always waits the same amount, so a slow screen is reproducible and a snapshot of the
 * data can never depend on timing (§15.1 — "no `Date.now()`/`Math.random()`").
 */
function delayFor(key: string): number {
  let hash = 0;
  for (let index = 0; index < key.length; index += 1) {
    hash = (hash * 31 + key.charCodeAt(index)) | 0;
  }
  return MIN_DELAY_MS + (Math.abs(hash) % (MAX_DELAY_MS - MIN_DELAY_MS + 1));
}

export async function simulateLatency(key: string): Promise<void> {
  if (!isDevelopment) return;

  await new Promise((resolve) => {
    setTimeout(resolve, delayFor(key));
  });
}
