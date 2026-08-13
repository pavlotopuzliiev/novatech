import { isApiError } from '@/models';
import type { ApiError, ApiErrorCode } from '@/models';

/**
 * Error normalization — `docs/claude/TECHNICAL_ARCHITECTURE.md` §5.3.
 *
 * Everything thrown out of `apiFetch` is an `ApiFailure`. It is a real `Error` subclass rather
 * than the bare object literal the architecture sketch shows, because a plain object thrown
 * across an App Router boundary loses its stack, reads as `{}` in a logger, and is not what
 * React's error boundaries expect. The `ApiError` *shape* is preserved exactly, so the documented
 * `isApiError(e)` narrowing still works — and still works on a value that lost its prototype
 * somewhere, which is why the guard is duck-typed rather than an `instanceof` check.
 */
export class ApiFailure extends Error implements ApiError {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly fields?: Record<string, string>;
  override readonly cause?: unknown;

  constructor(init: ApiError) {
    super(init.message, { cause: init.cause });
    this.name = 'ApiFailure';
    this.status = init.status;
    this.code = init.code;
    this.fields = init.fields;
    this.cause = init.cause;
  }
}

/** Default code per status, used when the server sends no machine-readable one. */
function codeForStatus(status: number): ApiErrorCode {
  if (status === 401) return 'AUTH_REQUIRED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 422 || status === 400) return 'VALIDATION_FAILED';
  if (status === 429) return 'RATE_LIMITED';
  return 'SERVER_ERROR';
}

/** The subset of an error envelope we read. Anything else the server sends is ignored. */
interface ErrorEnvelope {
  code?: unknown;
  message?: unknown;
  error?: unknown;
  fields?: unknown;
}

function readEnvelope(body: unknown): ErrorEnvelope {
  return typeof body === 'object' && body !== null ? (body as ErrorEnvelope) : {};
}

function readFields(value: unknown): Record<string, string> | undefined {
  if (typeof value !== 'object' || value === null) return undefined;

  const entries = Object.entries(value).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string',
  );

  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

/**
 * Turns a non-OK `Response` into an `ApiFailure`.
 *
 * The body is read defensively: an error response is exactly the case most likely to be HTML from
 * a proxy, or empty. A parse failure must not replace the real status with a confusing one, so it
 * degrades to the status text rather than throwing.
 */
export async function toApiError(response: Response): Promise<ApiFailure> {
  let body: unknown;

  try {
    body = await response.clone().json();
  } catch {
    body = undefined;
  }

  const envelope = readEnvelope(body);
  const message =
    (typeof envelope.message === 'string' && envelope.message) ||
    (typeof envelope.error === 'string' && envelope.error) ||
    response.statusText ||
    `Request failed with status ${response.status}`;

  return new ApiFailure({
    status: response.status,
    code: typeof envelope.code === 'string' ? envelope.code : codeForStatus(response.status),
    message,
    fields: readFields(envelope.fields),
    cause: body,
  });
}

/**
 * Wraps a transport-level failure — offline, DNS, CORS, abort. `status: 0` distinguishes "never
 * reached a server" from any real HTTP status, so retry logic and error copy can tell them apart.
 */
export function toNetworkError(cause: unknown): ApiFailure {
  const aborted = cause instanceof Error && cause.name === 'AbortError';

  return new ApiFailure({
    status: 0,
    code: aborted ? 'TIMEOUT' : 'NETWORK_ERROR',
    message: aborted ? 'The request timed out.' : 'The request could not be completed.',
    cause,
  });
}

/** Constructs a failure that did not come from a `Response` — used by the mock adapter. */
export function createApiError(init: ApiError): ApiFailure {
  return new ApiFailure(init);
}

export { isApiError };
