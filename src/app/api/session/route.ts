import { NextResponse } from 'next/server';

import { isApiError } from '@/api';
import { authAdapter, MOCK_SESSION_EXPIRES_AT } from '@/mocks/adapter/auth';
import type { Session } from '@/models';
import { SESSION_COOKIE } from '@/router/guards';

import type { NextRequest } from 'next/server';

/**
 * Mock session endpoint — `docs/claude/TECHNICAL_ARCHITECTURE.md` §15.3.
 *
 * The one piece of mock infrastructure that *has* to be a real HTTP endpoint. Browser-side mocks
 * cannot set an `HttpOnly` cookie, and the server guard reads exactly that cookie, so login has
 * to happen on a server response. Routing it through a route handler keeps `requireAuth()`
 * identical in mock and real modes — which is the whole point of §16.
 *
 * This is also the only module allowed to import `@/mocks/adapter/auth`: that module reads the
 * fixture password, and a route handler never reaches the client bundle.
 *
 * The middleware matcher excludes `/api`, so no locale rewriting happens here.
 */

/** A year, matching the locale cookie, so a demo session survives a browser restart. */
const SESSION_MAX_AGE = 60 * 60 * 24 * 365;

interface SessionRequestBody {
  intent?: unknown;
  email?: unknown;
  password?: unknown;
  firstName?: unknown;
  lastName?: unknown;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** Maps a thrown `ApiFailure` back onto the wire in the shape `toApiError` expects to read. */
function errorResponse(error: unknown): NextResponse {
  if (isApiError(error)) {
    return NextResponse.json(
      { code: error.code, message: error.message, fields: error.fields },
      { status: error.status },
    );
  }

  return NextResponse.json({ code: 'SERVER_ERROR', message: 'Unexpected error.' }, { status: 500 });
}

function withSessionCookie(session: Session, request: NextRequest): NextResponse {
  const response = NextResponse.json(session);

  response.cookies.set(SESSION_COOKIE, session.accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    /*
     * Keyed to the actual protocol, not to `NODE_ENV`. `next start` runs with
     * `NODE_ENV=production` over plain `http://localhost`, where a `Secure` cookie is silently
     * dropped by the browser — so an environment check would leave login quietly broken in
     * exactly the mode used to demo the store. Reading the request keeps the flag on for real
     * HTTPS deployments and off only where it cannot work.
     */
    secure: request.nextUrl.protocol === 'https:',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });

  return response;
}

/** Current session, or `null`. Never 401s — "signed out" is an answer, not a failure. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (token === undefined || !authAdapter.isValidToken(token)) return NextResponse.json(null);

  return NextResponse.json({
    user: authAdapter.currentUser(),
    accessToken: token,
    expiresAt: MOCK_SESSION_EXPIRES_AT,
  } satisfies Session);
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: SessionRequestBody;

  try {
    body = (await request.json()) as SessionRequestBody;
  } catch {
    return NextResponse.json(
      { code: 'VALIDATION_FAILED', message: 'Malformed request body.' },
      { status: 400 },
    );
  }

  try {
    const session =
      body.intent === 'register'
        ? await authAdapter.register({
            email: asString(body.email),
            password: asString(body.password),
            firstName: asString(body.firstName),
            lastName: asString(body.lastName),
          })
        : await authAdapter.login({
            email: asString(body.email),
            password: asString(body.password),
          });

    return withSessionCookie(session, request);
  } catch (error) {
    return errorResponse(error);
  }
}

/** Logout. Deleting the cookie is the whole operation — there is no server session to end. */
export async function DELETE(): Promise<NextResponse> {
  const response = new NextResponse(null, { status: 204 });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
