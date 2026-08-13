import type { Session } from '@/models';

import { USE_MOCK_API } from './mockMode';
import { readServerSessionToken, serverApiFetch } from './server';

/**
 * Server-side session read — the counterpart to `AuthAPI.getSession()`, which is browser-only.
 *
 * Server components must not fetch `/api/session` over HTTP: a relative URL is meaningless to
 * server-side `fetch`, and an absolute one would have the server make a round trip to itself for
 * a value already sitting in the request cookies. This reads the cookie instead.
 *
 * Server-only by construction, through both `next/headers` and the auth adapter (which holds the
 * fixture password). Never import it from a client component — the build will say so.
 */
export async function getServerSession(): Promise<Session | null> {
  const token = await readServerSessionToken();

  if (!token) return null;

  if (USE_MOCK_API) {
    const { authAdapter, MOCK_SESSION_EXPIRES_AT } = await import('@/mocks/adapter/auth');

    if (!authAdapter.isValidToken(token)) return null;

    return {
      user: authAdapter.currentUser(),
      accessToken: token,
      expiresAt: MOCK_SESSION_EXPIRES_AT,
    };
  }

  return serverApiFetch<Session | null>('/auth/session', { cache: 'no-store' });
}
