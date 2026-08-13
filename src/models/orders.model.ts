import type { Cart, CartItem, CartLineInput } from './cart.model';
import type { Address } from './profile.model';

/** Order domain types — `docs/claude/TECHNICAL_ARCHITECTURE.md` §8. */
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  /** Human-facing reference shown in the UI, e.g. `NT-2026-0031`. `id` is what URLs carry. */
  number: string;
  status: OrderStatus;
  /** ISO 8601. */
  placedAt: string;
  items: CartItem[];
  totals: Pick<Cart, 'subtotal' | 'shipping' | 'tax' | 'discount' | 'total'>;
  shippingAddress: Address;
  trackingNumber?: string;
}

/**
 * What checkout submits. The server prices the lines itself rather than trusting client totals —
 * the mock adapter does the same, so the declined-payment path in Phase 14 exercises a realistic
 * shape.
 */
export interface PlaceOrderInput {
  lines: CartLineInput[];
  shippingAddress: Address;
  /** Mock payment only. No card data is stored, logged, or echoed back in the order. */
  payment: {
    /** Last four digits, for the confirmation screen. Never the full number. */
    cardLast4: string;
  };
}
