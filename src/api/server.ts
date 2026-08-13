import { SESSION_COOKIE } from '@/router/guards';

import { apiFetch } from './http';

import type { ApiFetchOptions } from './http';

/**
 * Server-only entry points into the API layer.
 *
 * `next/headers` lives here and nowhere else in `src/api/`, because this module is never imported
 * by a client component — and it is never re-exported from `./index`, which is. Importing it from
 * client code is a build error, and that is the intended guard rail: the alternative is the
 * `@/router` barrel's situation, where the rule is enforced only by a comment (W-ROUTER-BARREL).
 *
 * `apiFetch` itself deliberately does not read cookies; see the `authToken` option for why.
 */

/** The session token for the current request, or `undefined` when signed out. */
export async function readServerSessionToken(): Promise<string | undefined> {
  const { cookies } = await import('next/headers');
  return (await cookies()).get(SESSION_COOKIE)?.value || undefined;
}

/**
 * `apiFetch` with the session token attached from the request cookies.
 *
 * Only needed once a real backend exists (V3) — in mock mode the API classes never reach the
 * network. It lands now so the seam is designed rather than retrofitted under deadline, and so
 * the "token from the session cookie is attached to outgoing requests in real mode" acceptance
 * criterion has an implementation to point at.
 */
export async function serverApiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const authToken = await readServerSessionToken();
  return apiFetch<T>(path, { ...options, ...(authToken !== undefined && { authToken }) });
}
