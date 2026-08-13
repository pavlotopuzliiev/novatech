import type { Locale } from '@/i18n/routing';
import { mockAdapter } from '@/mocks/adapter';
import type { Cart, CartLineInput } from '@/models';

import { apiFetch } from './http';
import { USE_MOCK_API } from './mockMode';

/**
 * Cart pricing and stock validation.
 *
 * There is no `addItem`/`removeItem`: the cart is client state in V1 — the `cart` slice owns it
 * and localStorage persists it (CLAUDE.md rule 7). What the server owns is the arithmetic and the
 * stock truth, which is exactly the pair a client must not be trusted with.
 *
 * Never cached. A priced cart depends on data that can change under it, and a stale total at
 * checkout is the worst possible thing to serve from a cache.
 */
export class CartAPI {
  static price(lines: CartLineInput[], locale: Locale): Promise<Cart> {
    if (USE_MOCK_API) return mockAdapter.cart.price(lines, locale);

    return apiFetch<Cart>('/cart/price', {
      method: 'POST',
      body: { lines, locale },
      cache: 'no-store',
    });
  }

  static validate(lines: CartLineInput[]): Promise<{ unavailableProductIds: string[] }> {
    if (USE_MOCK_API) return mockAdapter.cart.validate(lines);

    return apiFetch<{ unavailableProductIds: string[] }>('/cart/validate', {
      method: 'POST',
      body: { lines },
      cache: 'no-store',
    });
  }
}
