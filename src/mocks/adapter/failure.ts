import { createApiError } from '@/api/apiError';

import { simulateLatency } from './latency';

/**
 * Per-endpoint failure toggles (`docs/claude/TECHNICAL_ARCHITECTURE.md` §15.1), so every screen's
 * error state can be seen without editing code or unplugging the network.
 *
 * Driven by an environment variable rather than the `?__fail=` query parameter the architecture
 * sketch suggests: the adapter is called from server components and `generateMetadata`, which
 * have no access to the request URL. An env var is the one channel that reaches every caller
 * identically, and it keeps the failure deterministic — the same build always fails the same way.
 *
 *   NEXT_PUBLIC_MOCK_FAIL=products.getList,orders.getById npm run dev
 *   NEXT_PUBLIC_MOCK_FAIL=* npm run dev     # everything fails
 *
 * Unset in `.env.example`, so the default is a store that works.
 */
const WILDCARD = '*';

const failingEndpoints = new Set(
  (process.env.NEXT_PUBLIC_MOCK_FAIL ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean),
);

export function isFailing(endpoint: string): boolean {
  return failingEndpoints.has(WILDCARD) || failingEndpoints.has(endpoint);
}

/**
 * Throws the same `ApiFailure` shape a real 500 would produce, so error states are exercised
 * through the identical code path rather than a special mock-only branch.
 */
export function failIfToggled(endpoint: string): void {
  if (!isFailing(endpoint)) return;

  throw createApiError({
    status: 500,
    code: 'MOCK_FAILURE',
    message: `Mock failure toggled for "${endpoint}" via NEXT_PUBLIC_MOCK_FAIL.`,
  });
}

/** Every adapter method funnels through here: fail first if toggled, then simulate latency. */
export async function guard(endpoint: string, key: string): Promise<void> {
  failIfToggled(endpoint);
  await simulateLatency(`${endpoint}:${key}`);
}
