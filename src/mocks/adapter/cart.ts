import type { Locale } from '@/i18n/routing';
import type { Cart, CartLineInput } from '@/models';

import { guard } from './failure';
import { productsById } from './fixtures';
import { buildCart } from './pricing';

/**
 * Cart endpoints.
 *
 * There is no `addItem`/`removeItem` here, and that is deliberate rather than unfinished: in V1
 * the cart lives in the `cart` slice and localStorage (CLAUDE.md rule 7), so a server-side mutable
 * cart would be a second source of truth that nothing reads. What the API owns is pricing and
 * stock validation — the two things a client must not be trusted to compute.
 */
export const cartAdapter = {
  /** Turns a list of `{productId, quantity, color}` into a fully priced cart. */
  async price(lines: CartLineInput[], locale: Locale): Promise<Cart> {
    await guard('cart.price', String(lines.length));
    return buildCart(lines, locale);
  },

  /**
   * Reports which lines can no longer be fulfilled, so the cart page can flag them before
   * checkout rather than failing at payment. Returns product ids, not an exception: an
   * out-of-stock line is an expected state, not an error.
   */
  async validate(lines: CartLineInput[]): Promise<{ unavailableProductIds: string[] }> {
    await guard('cart.validate', String(lines.length));

    const unavailableProductIds = lines
      .filter((line) => !productsById.get(line.productId)?.inStock)
      .map((line) => line.productId);

    return { unavailableProductIds };
  },
};
