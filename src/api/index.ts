/**
 * API layer barrel — the only surface anything outside `src/api/` imports (CLAUDE.md rule 10).
 *
 * `session.server.ts` is deliberately absent: it pulls in `next/headers` and the auth adapter, so
 * re-exporting it here would break every client component that imports this barrel — the same
 * trap `@/router` is still carrying as W-ROUTER-BARREL. Server code imports it by path.
 */
export { AuthAPI } from './AuthAPI';
export { CartAPI } from './CartAPI';
export { DataListsAPI } from './DataListsAPI';
export { OrdersAPI } from './OrdersAPI';
export { ProductsAPI } from './ProductsAPI';
export { ProfileAPI } from './ProfileAPI';

export { apiFetch, buildUrl } from './http';
export type { ApiFetchOptions, QueryValue } from './http';

export { ApiFailure, createApiError, isApiError, toApiError, toNetworkError } from './apiError';
