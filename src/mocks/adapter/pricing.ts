import { createApiError } from '@/api/apiError';
import type { Locale } from '@/i18n/routing';
import type { Cart, CartItem, CartLineInput } from '@/models';
import { FLAT_SHIPPING_RATE, FREE_SHIPPING_THRESHOLD, VAT_RATE_PERCENT } from '@/shared/constants';
import { addMoney, money, multiplyMoney, percentOf, sumMoney } from '@/shared/utils';

import { productsById } from './fixtures';
import { toProductSummary } from './mappers';

/**
 * Cart arithmetic, in one place.
 *
 * The cart itself is client state in V1 (Redux + localStorage), but the *rules* — what shipping
 * costs, what VAT is contained in a total — belong to the backend, and duplicating them into the
 * summary, the drawer and the checkout review is how the three end up disagreeing. Both the mock
 * cart pricing and the mock order pricing call this, so a historical order and a live cart are
 * always computed the same way.
 *
 * All integer minor units (CLAUDE.md rule 8).
 */

export function priceLines(lines: CartLineInput[], locale: Locale): CartItem[] {
  return lines.map((line) => {
    const fixture = productsById.get(line.productId);

    if (!fixture) {
      throw createApiError({
        status: 422,
        code: 'VALIDATION_FAILED',
        message: `Unknown product "${line.productId}" in cart.`,
        fields: { productId: line.productId },
      });
    }

    if (!Number.isInteger(line.quantity) || line.quantity < 1) {
      throw createApiError({
        status: 422,
        code: 'VALIDATION_FAILED',
        message: `Quantity for "${line.productId}" must be a positive integer.`,
        fields: { quantity: String(line.quantity) },
      });
    }

    return {
      productId: fixture.id,
      product: toProductSummary(fixture, locale),
      ...(line.color !== undefined && { color: line.color }),
      quantity: line.quantity,
      unitPrice: money(fixture.price),
    };
  });
}

/**
 * Totals for a set of priced lines.
 *
 * `tax` is the VAT already contained in `subtotal`, not a surcharge — prices are displayed
 * VAT-inclusive (`PROJECT_SPEC.md` §6.5), so adding it into `total` would double-charge. Hence
 * `gross × 20 / 120` rather than `× 20 / 100`.
 */
export function totalsFor(items: CartItem[]): Omit<Cart, 'items'> {
  const subtotal = sumMoney(items.map((item) => multiplyMoney(item.unitPrice, item.quantity)));

  const shipping =
    subtotal.amount >= FREE_SHIPPING_THRESHOLD || subtotal.amount === 0
      ? money(0)
      : money(FLAT_SHIPPING_RATE);

  const tax = percentOf(subtotal, VAT_RATE_PERCENT, 100 + VAT_RATE_PERCENT);

  return { subtotal, shipping, tax, total: addMoney(subtotal, shipping) };
}

export function buildCart(lines: CartLineInput[], locale: Locale): Cart {
  const items = priceLines(lines, locale);
  return { items, ...totalsFor(items) };
}
