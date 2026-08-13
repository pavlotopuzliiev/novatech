import type { Locale } from '@/i18n/routing';
import { mockAdapter } from '@/mocks/adapter';
import type { Order, PlaceOrderInput } from '@/models';

import { apiFetch } from './http';
import { USE_MOCK_API } from './mockMode';

/**
 * Order history and placement. Every method is per-user, so nothing here is ever cached —
 * `revalidate` on an authenticated read is how one customer ends up seeing another's orders.
 */
export class OrdersAPI {
  static getList(locale: Locale): Promise<Order[]> {
    if (USE_MOCK_API) return mockAdapter.orders.getList(locale);

    return apiFetch<Order[]>('/orders', { params: { locale }, cache: 'no-store' });
  }

  static getById(id: string, locale: Locale): Promise<Order> {
    if (USE_MOCK_API) return mockAdapter.orders.getById(id, locale);

    return apiFetch<Order>(`/orders/${id}`, { params: { locale }, cache: 'no-store' });
  }

  /**
   * `placedAt` is supplied by the caller rather than read from the clock inside the adapter, so
   * the mock stays a pure function of its inputs and a test can pin the timestamp. Checkout
   * passes `new Date().toISOString()`.
   */
  static create(input: PlaceOrderInput, locale: Locale, placedAt: string): Promise<Order> {
    if (USE_MOCK_API) return mockAdapter.orders.create(input, locale, placedAt);

    return apiFetch<Order>('/orders', {
      method: 'POST',
      body: input,
      params: { locale },
      cache: 'no-store',
    });
  }
}
