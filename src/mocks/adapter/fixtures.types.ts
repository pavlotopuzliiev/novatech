import type { OrderStatus, ProductBadge } from '@/models';

/**
 * On-disk shape of the JSON fixtures in `src/api/__mocks__/`.
 *
 * These are deliberately *not* the domain models. A fixture stores every locale and references
 * shared dictionaries; the adapter collapses both on the way out, which is what a real backend
 * does when it resolves `Accept-Language` and joins its attribute tables. Keeping the two shapes
 * apart is what stops a `{ en, uk }` object from ever leaking into a component.
 */

export interface LocalizedText {
  en: string;
  uk: string;
}

/**
 * Spec values are mostly locale-neutral ("6.7″ OLED", "5000 mAh", "USB-C"), so a bare string is
 * allowed and passes through untouched. Only prose values pay for a translation.
 */
export type LocalizedValue = string | LocalizedText;

export interface ImageFixture {
  id: string;
  url: string;
  alt: LocalizedText;
  width: number;
  height: number;
}

export interface SpecEntryFixture {
  /** Key into `specLabels.json`. */
  labelId: string;
  value: LocalizedValue;
}

export interface SpecGroupFixture {
  /** Key into `specLabels.json`. */
  groupId: string;
  entries: SpecEntryFixture[];
}

export interface ColorFixture {
  id: string;
  name: LocalizedText;
  hex: string;
}

export interface ProductFixture {
  id: string;
  slug: string;
  /** Proper noun — the same in every locale, like the brand it belongs to. */
  title: string;
  brandId: string;
  categoryId: string;
  /** Minor units. */
  price: number;
  originalPrice?: number;
  rating: { average: number; count: number };
  inStock: boolean;
  badges?: ProductBadge[];
  /** ISO date, drives the `newest` sort. Fixed values only — no `Date.now()` anywhere. */
  releasedAt: string;
  /** Ascending manual ordering for the default `featured` sort. */
  featuredRank: number;
  description: LocalizedText;
  colors?: ColorFixture[];
  inBox?: LocalizedText[];
  attributes: Record<string, string | number>;
  specs: SpecGroupFixture[];
  images: ImageFixture[];
}

export interface CategoryFixture {
  id: string;
  slug: string;
  name: LocalizedText;
}

export interface BrandFixture {
  id: string;
  name: string;
}

export interface AddressFixture {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  country: string;
  city: string;
  street: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface UserFixture {
  id: string;
  email: string;
  /**
   * Plaintext, and that is correct here: this is a fixture for a demo store with no backend. It
   * is compared against, never hashed, stored, or transmitted anywhere real.
   */
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  addresses: AddressFixture[];
}

export interface OrderLineFixture {
  productId: string;
  quantity: number;
  color?: string;
  /** Price at the time of purchase — deliberately allowed to differ from the current price. */
  unitPrice: number;
}

export interface OrderFixture {
  id: string;
  number: string;
  status: OrderStatus;
  placedAt: string;
  lines: OrderLineFixture[];
  shippingAddressId: string;
  trackingNumber?: string;
}
