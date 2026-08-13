import type { Money, ProductSummary } from './products.model';

/**
 * Cart domain types — `docs/claude/TECHNICAL_ARCHITECTURE.md` §8.
 *
 * The cart itself is *client* state in V1: the `cart` slice owns it and localStorage persists it
 * (CLAUDE.md rule 7). What the API owns is the arithmetic — see `CartAPI.price`, which turns a
 * list of lines into a priced `Cart` so the shipping threshold and VAT rules live in exactly one
 * place instead of being re-implemented in the summary, the drawer and the checkout review.
 */
export interface CartItem {
  productId: string;
  /** Denormalized so a cart line can render without a second fetch. */
  product: ProductSummary;
  /**
   * Selected colour **id**, not its display name — lines are keyed by `{productId, color}`, and
   * that key has to survive a locale switch.
   */
  color?: string;
  quantity: number;
  /**
   * Captured when the line was added. Line total is derived (`unitPrice.amount × quantity`) and
   * never stored, so it cannot drift out of sync with the quantity.
   */
  unitPrice: Money;
}

/** A line reduced to what pricing needs — what a client sends to `CartAPI.price`. */
export interface CartLineInput {
  productId: string;
  quantity: number;
  color?: string;
}

export interface Cart {
  items: CartItem[];
  subtotal: Money;
  /** €9 below the free-shipping threshold, €0 at or above it (`PROJECT_SPEC.md` §6.5). */
  shipping: Money;
  /**
   * The VAT *already contained* in `subtotal`, not a surcharge — prices are displayed
   * VAT-inclusive. It is broken out for the "incl. VAT" caption only, and is deliberately not
   * added into `total`.
   */
  tax: Money;
  discount?: Money;
  total: Money;
  /** Promo codes are out of V1 scope; the field exists so the model matches the eventual API. */
  promoCode?: string;
}
