import { createApiError } from '@/api/apiError';
import type { AuthUser, LoginCredentials, RegisterInput, Session } from '@/models';

import { guard } from './failure';
import { user } from './fixtures';

/**
 * Mock credential checking.
 *
 * This runs **only inside the `/api/session` route handler** (§15.3) — never in the browser. The
 * session cookie is `HttpOnly` by contract, so it has to be set on a server response, and doing
 * the credential check in the same place keeps the fixture password out of the client bundle.
 * Importing this module from a client component would ship it; `src/app/api/session/route.ts` is
 * the only permitted caller.
 */

/**
 * Fixed, not `Date.now() + n` — the token must be identical across a build's prerenders.
 *
 * Exported because the route handler and `session.server.ts` both answer with a session too, and
 * three copies of one contract value is three places to forget.
 */
export const MOCK_SESSION_EXPIRES_AT = '2027-01-01T00:00:00.000Z';

function toAuthUser(): AuthUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
  };
}

/**
 * An opaque, non-secret string. It identifies the demo user to `requireAuth()` and nothing else;
 * there is no signature to verify because there is no server to verify it.
 */
function issueToken(): string {
  return `mock.${user.id}.session`;
}

export const authAdapter = {
  async login(credentials: LoginCredentials): Promise<Session> {
    await guard('auth.login', credentials.email);

    const emailMatches = credentials.email.trim().toLowerCase() === user.email.toLowerCase();

    if (!emailMatches || credentials.password !== user.password) {
      // One message for both cases on purpose — distinguishing them enumerates valid accounts.
      throw createApiError({
        status: 401,
        code: 'AUTH_REQUIRED',
        message: 'Email or password is incorrect.',
      });
    }

    return { user: toAuthUser(), accessToken: issueToken(), expiresAt: MOCK_SESSION_EXPIRES_AT };
  },

  /**
   * Registration accepts any well-formed input and signs the caller in as the fixture user. V1
   * has no user store to add to, and pretending otherwise would produce an account that vanishes
   * on the next request.
   */
  async register(input: RegisterInput): Promise<Session> {
    await guard('auth.register', input.email);

    if (input.password.length < 8) {
      throw createApiError({
        status: 422,
        code: 'VALIDATION_FAILED',
        message: 'Password is too short.',
        fields: { password: 'errors.passwordMin' },
      });
    }

    return {
      user: {
        ...toAuthUser(),
        email: input.email.trim(),
        firstName: input.firstName,
        lastName: input.lastName,
      },
      accessToken: issueToken(),
      expiresAt: MOCK_SESSION_EXPIRES_AT,
    };
  },

  /** Recognises a token this adapter issued. The route handler owns cookie lifecycle. */
  isValidToken(token: string | undefined): boolean {
    return token === issueToken();
  },

  currentUser: toAuthUser,
};
