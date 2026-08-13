import { env } from '@/lib/env';

import { createApiError, toApiError, toNetworkError } from './apiError';

/**
 * The typed `fetch` wrapper — `docs/claude/TECHNICAL_ARCHITECTURE.md` §5.1. No Axios
 * (CLAUDE.md rule 5): Next instruments only native `fetch` for ISR and tag invalidation, and MSW
 * v2 intercepts it natively in both Node and the browser.
 *
 * Nothing outside `src/api/` performs a fetch. Error normalization is the "interceptor" that
 * lives here; auth attachment could not (see the `authToken` option) and lives in `./server`.
 */

export type QueryValue = string | number | boolean | string[] | number[] | undefined | null;

export interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  params?: Record<string, QueryValue>;
  /** Serialized to JSON automatically. Pass `FormData` via `rawBody` if that is ever needed. */
  body?: unknown;
  /** Passed straight through to `fetch` — `{ revalidate, tags }` for ISR. */
  next?: NextFetchRequestConfig;
  /** Milliseconds before the request aborts. Defaults to 15s; pass `0` to disable. */
  timeoutMs?: number;
  /**
   * Bearer token for the `Authorization` header.
   *
   * Passed in rather than read here, and that is forced rather than preferred. §5.1 sketches the
   * wrapper reading the cookie itself — `next/headers` on the server, `document.cookie` on the
   * client — and neither half survives contact:
   *
   *  - `document.cookie` cannot see the session cookie at all. It is `HttpOnly` by contract
   *    (§16), which is the point of it. A browser call can only rely on the cookie riding along
   *    by itself, and that happens only when the API is same-origin — which the configured
   *    `NEXT_PUBLIC_API_URL` is not.
   *  - `next/headers` cannot appear in this module *even behind a dynamic import*. This file is
   *    reachable from client components through the API classes, and Next resolves the module
   *    graph before dead-code elimination, so the `typeof window` guard does not save it — the
   *    build fails outright. That is the same trap `@/router` is carrying as W-ROUTER-BARREL,
   *    and it was caught here by the Phase 6 build.
   *
   * So server callers that need auth use `serverApiFetch` from `./server`, which reads the cookie
   * in a server-only module and forwards it through this option.
   */
  authToken?: string;
}

const DEFAULT_TIMEOUT_MS = 15_000;

/**
 * Builds the request URL.
 *
 * Array params repeat the key (`?brands=a&brands=b`) rather than joining with commas, matching
 * how `URLSearchParams` and the listing's URL contract already behave. `undefined`, `null` and
 * `''` are dropped so an unset filter never appears as an empty parameter.
 */
export function buildUrl(
  baseUrl: string,
  path: string,
  params?: Record<string, QueryValue>,
): string {
  // `new URL(path, base)` would discard any base path, so join the strings instead.
  const url = new URL(`${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`);

  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === '') continue;

    if (Array.isArray(value)) {
      for (const entry of value) url.searchParams.append(key, String(entry));
    } else {
      url.searchParams.append(key, String(value));
    }
  }

  return url.toString();
}

function resolveSignal(options: ApiFetchOptions): AbortSignal | undefined {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  if (timeoutMs <= 0) return options.signal ?? undefined;
  if (!options.signal) return AbortSignal.timeout(timeoutMs);

  return AbortSignal.any([options.signal, AbortSignal.timeout(timeoutMs)]);
}

/** Reads the body as `T`, tolerating the empty-body responses that 204 and 205 mandate. */
async function readBody<T>(response: Response): Promise<T> {
  if (response.status === 204 || response.status === 205) return undefined as T;

  const text = await response.text();
  if (text === '') return undefined as T;

  try {
    return JSON.parse(text) as T;
  } catch (cause) {
    /*
     * A 2xx carrying something that is not JSON — a proxy's HTML error page, a captive portal.
     * Left unguarded this escapes as a raw `SyntaxError`, `isApiError(e)` is false, and the UI's
     * catch renders nothing. AGENTS_PLAN §3 requires every error out of this layer to be an
     * `ApiError`, and "the server answered 200 with garbage" is still an error.
     */
    throw createApiError({
      status: response.status,
      code: 'SERVER_ERROR',
      message: 'The server returned a malformed response.',
      cause,
    });
  }
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { params, body, timeoutMs: _timeoutMs, authToken, ...init } = options;

  const url = buildUrl(env.NEXT_PUBLIC_API_URL, path, params);
  const headers = new Headers(init.headers);

  if (body !== undefined) headers.set('Content-Type', 'application/json');
  headers.set('Accept', 'application/json');
  if (authToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  let response: Response;

  try {
    response = await fetch(url, {
      ...init,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: resolveSignal(options),
      /*
       * Only meaningful when the API is same-origin. `NEXT_PUBLIC_API_URL` normally is not, so a
       * browser call sends no session cookie and no `Authorization` header unless the caller
       * supplies `authToken` — see that option, and W6 in the Phase 6 review for the wiring that
       * real mode still owes.
       */
      credentials: init.credentials ?? 'same-origin',
    });
  } catch (cause) {
    // Only transport failures land here — `fetch` does not reject on a non-OK status.
    throw toNetworkError(cause);
  }

  if (!response.ok) throw await toApiError(response);

  return readBody<T>(response);
}
