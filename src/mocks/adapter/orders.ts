import { createApiError } from '@/api/apiError';
import type { Locale } from '@/i18n/routing';
import type { Address, CartItem, Money, Order, PlaceOrderInput } from '@/models';

import { guard } from './failure';
import { addressesById, orders, productsById, user } from './fixtures';
import { toProductSummary } from './mappers';
import { priceLines, totalsFor } from './pricing';

import type { OrderFixture } from './fixtures.types';

/**
 * Order history and placement.
 *
 * Orders store the price paid at the time, not today's price — `unitPrice` comes from the fixture
 * line, never from the product. That is what makes an order history meaningful, and it is the
 * detail a mock usually gets wrong.
 */

/**
 * Orders placed during this process. Deliberately in-memory and deliberately not persisted: it
 * exists so `/checkout/success/[orderId]` can read back the order it just created, and it is lost
 * on restart and invisible to any other worker. A demo store needs exactly this much and no more
 * — writing to disk would make the fixtures non-deterministic between runs.
 */
const placedOrders: Order[] = [];

/** A card whose last four digits are `0002` is always declined — the Phase 14 unhappy path. */
const DECLINED_CARD_LAST4 = '0002';

function toAddress(id: string): Address {
  const fixture = addressesById.get(id);

  if (!fixture) {
    throw createApiError({
      status: 500,
      code: 'SERVER_ERROR',
      message: `Fixture integrity: unknown address "${id}".`,
    });
  }

  return { ...fixture };
}

function toOrder(fixture: OrderFixture, locale: Locale): Order {
  const items: CartItem[] = fixture.lines.map((line) => {
    const product = productsById.get(line.productId);

    if (!product) {
      throw createApiError({
        status: 500,
        code: 'SERVER_ERROR',
        message: `Fixture integrity: order "${fixture.id}" references unknown product "${line.productId}".`,
      });
    }

    return {
      productId: line.productId,
      product: toProductSummary(product, locale),
      ...(line.color !== undefined && { color: line.color }),
      quantity: line.quantity,
      // Historical price, not `product.price` — see the module docblock.
      unitPrice: { amount: line.unitPrice, currency: 'EUR' } satisfies Money,
    };
  });

  const { subtotal, shipping, tax, total } = totalsFor(items);

  return {
    id: fixture.id,
    number: fixture.number,
    status: fixture.status,
    placedAt: fixture.placedAt,
    items,
    totals: { subtotal, shipping, tax, total },
    shippingAddress: toAddress(fixture.shippingAddressId),
    ...(fixture.trackingNumber !== undefined && { trackingNumber: fixture.trackingNumber }),
  };
}

export const ordersAdapter = {
  /** Newest first — the fixture file is already in that order, but sorting makes it a guarantee. */
  async getList(locale: Locale): Promise<Order[]> {
    await guard('orders.getList', locale);

    const fromFixtures = orders.map((fixture) => toOrder(fixture, locale));

    return [...placedOrders, ...fromFixtures].sort((a, b) => b.placedAt.localeCompare(a.placedAt));
  },

  async getById(id: string, locale: Locale): Promise<Order> {
    await guard('orders.getById', id);

    const placed = placedOrders.find((order) => order.id === id);
    if (placed) return placed;

    const fixture = orders.find((order) => order.id === id);

    if (!fixture) {
      throw createApiError({
        status: 404,
        code: 'NOT_FOUND',
        message: `No order with id "${id}".`,
      });
    }

    return toOrder(fixture, locale);
  },

  /**
   * Places an order, pricing the submitted lines server-side rather than trusting the client's
   * totals — the same thing a real checkout must do.
   *
   * `placedAt` is a parameter so callers that need a reproducible result (tests, fixtures) can
   * supply one; checkout passes the real clock. This is the one adapter method that is allowed to
   * be time-dependent, because an order without a placement time is meaningless.
   */
  async create(input: PlaceOrderInput, locale: Locale, placedAt: string): Promise<Order> {
    await guard('orders.create', String(input.lines.length));

    if (input.payment.cardLast4 === DECLINED_CARD_LAST4) {
      throw createApiError({
        status: 402,
        code: 'PAYMENT_DECLINED',
        message: 'The card was declined.',
        fields: { cardNumber: 'declined' },
      });
    }

    const items = priceLines(input.lines, locale);
    const sequence = orders.length + placedOrders.length + 1;

    const order: Order = {
      id: `o-${String(sequence).padStart(3, '0')}`,
      number: `NT-2026-${String(4000 + sequence).padStart(4, '0')}`,
      status: 'paid',
      placedAt,
      items,
      totals: totalsFor(items),
      shippingAddress: input.shippingAddress,
    };

    placedOrders.unshift(order);

    return order;
  },

  /** Guards the order routes: history belongs to the fixture user and nobody else. */
  ownerId: user.id,
};
