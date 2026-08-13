import type { LoginCredentials, RegisterInput, Session } from '@/models';

import { createApiError, toApiError, toNetworkError } from './apiError';
import { apiFetch } from './http';
import { USE_MOCK_API } from './mockMode';

/**
 * Authentication — `docs/claude/TECHNICAL_ARCHITECTURE.md` §15.3 and §16.
 *
 * The odd one out among the API classes: it does **not** delegate to the mock adapter. The
 * session cookie is `HttpOnly`, so only a server response can set it, which means even in mock
 * mode login has to be a real request — to the local route handler at `/api/session` rather than
 * to the remote API. Calling the adapter directly from here would authenticate the client without
 * ever setting the cookie `requireAuth()` reads, and would ship the fixture password to the
 * browser besides.
 *
 * So mock mode changes the *endpoint*, not the mechanism. That is what keeps the guard identical
 * in both modes.
 */
const SESSION_ENDPOINT = '/api/session';

/**
 * Same-origin route handler, so the base URL `apiFetch` prepends must not be.
 *
 * Browser-only, and it says so out loud: a relative URL has no meaning to server-side `fetch`,
 * and a server component that wants the session should read the cookie directly rather than make
 * an HTTP request to itself. `getServerSession()` in `./session.server` is that path.
 */
async function sessionRequest<T>(init: RequestInit & { body?: string }): Promise<T> {
  if (typeof window === 'undefined') {
    throw createApiError({
      status: 500,
      code: 'SERVER_ERROR',
      message:
        'AuthAPI is browser-only — it talks to the /api/session route handler over a relative ' +
        'URL. Use getServerSession() from @/api/session.server in server components.',
    });
  }

  let response: Response;

  try {
    response = await fetch(SESSION_ENDPOINT, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init.headers },
      credentials: 'same-origin',
    });
  } catch (cause) {
    throw toNetworkError(cause);
  }

  if (!response.ok) throw await toApiError(response);
  if (response.status === 204) return undefined as T;

  return (await response.json()) as T;
}

export class AuthAPI {
  static login(credentials: LoginCredentials): Promise<Session> {
    if (USE_MOCK_API) {
      return sessionRequest<Session>({
        method: 'POST',
        body: JSON.stringify({ intent: 'login', ...credentials }),
      });
    }

    return apiFetch<Session>('/auth/login', { method: 'POST', body: credentials });
  }

  static register(input: RegisterInput): Promise<Session> {
    if (USE_MOCK_API) {
      return sessionRequest<Session>({
        method: 'POST',
        body: JSON.stringify({ intent: 'register', ...input }),
      });
    }

    return apiFetch<Session>('/auth/register', { method: 'POST', body: input });
  }

  /** Clears the cookie server-side. A client cannot delete an `HttpOnly` cookie itself. */
  static logout(): Promise<void> {
    if (USE_MOCK_API) return sessionRequest<void>({ method: 'DELETE' });

    return apiFetch<void>('/auth/logout', { method: 'POST' });
  }

  /**
   * Current session, or `null` when the cookie is absent or stale.
   *
   * The mock branch never throws — `/api/session` answers `null` with a 200, because "signed out"
   * is an answer rather than a failure. The real branch does throw on a 401, since that is what
   * `apiFetch` does with any non-OK status; a real backend would need the same `null`-on-401
   * contract for callers to treat the two identically.
   */
  static getSession(): Promise<Session | null> {
    if (USE_MOCK_API) return sessionRequest<Session | null>({ method: 'GET' });

    return apiFetch<Session | null>('/auth/session', { cache: 'no-store' });
  }
}
