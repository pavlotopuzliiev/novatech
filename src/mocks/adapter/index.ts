import { cartAdapter } from './cart';
import { dataListsAdapter } from './dataLists';
import { ordersAdapter } from './orders';
import { productsAdapter } from './products';
import { profileAdapter } from './profile';

/**
 * The mock backend — `docs/claude/TECHNICAL_ARCHITECTURE.md` §15.1.
 *
 * A data adapter behind the API layer, not a network interceptor: MSW cannot intercept what a
 * server component, `generateMetadata`, `sitemap.ts` or `next build` fetches, so runtime mocking
 * has to sit at this level. MSW is for tests only (CLAUDE.md rule 9), and Phase 7.5's handlers
 * must serve the same fixtures so the two can never disagree.
 *
 * `authAdapter` is deliberately absent from this barrel. It reads the fixture password, and this
 * object is reachable from client components through the API classes — the route handler imports
 * `./auth` directly instead.
 */
export const mockAdapter = {
  products: productsAdapter,
  dataLists: dataListsAdapter,
  cart: cartAdapter,
  orders: ordersAdapter,
  profile: profileAdapter,
};

export type MockAdapter = typeof mockAdapter;
