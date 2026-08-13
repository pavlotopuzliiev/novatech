/**
 * The normalized error shape every API call rejects with —
 * `docs/claude/TECHNICAL_ARCHITECTURE.md` §5.3.
 *
 * This is the *contract*; `src/api/apiError.ts` carries the thrown class that implements it.
 * Consumers should never construct one — catch and narrow with `isApiError`.
 */
export interface ApiError {
  /** HTTP status, or `0` when the request never reached a server (offline, DNS, abort). */
  status: number;
  /** Stable machine code for branching: `'AUTH_REQUIRED'`, `'VALIDATION_FAILED'`, … */
  code: ApiErrorCode;
  /** Human-readable, for logs and as a last-resort UI fallback. UI copy comes from i18n keys. */
  message: string;
  /** Field-level errors, mapped into `setError` by form layers. */
  fields?: Record<string, string>;
  cause?: unknown;
}

/**
 * Open-ended on purpose: the union names the codes the app branches on, and `(string & {})`
 * keeps an unrecognised server code assignable instead of forcing a cast at the boundary — while
 * still giving autocomplete for the known ones.
 */
export type ApiErrorCode =
  | 'AUTH_REQUIRED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_FAILED'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'PAYMENT_DECLINED'
  | 'MOCK_FAILURE'
  // reason: intentional open union — see the docblock above. `{}` here means "any other string".
  | (string & {});

/**
 * Duck-typed rather than `instanceof`, deliberately: an error crossing a module boundary, an RSC
 * serialization hop, or a test double may lose its prototype but never its shape.
 */
export const isApiError = (error: unknown): error is ApiError =>
  typeof error === 'object' &&
  error !== null &&
  'status' in error &&
  'code' in error &&
  typeof (error as ApiError).status === 'number';
