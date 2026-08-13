/**
 * Reference data — `docs/claude/TECHNICAL_ARCHITECTURE.md` §8.
 *
 * Server-fetched and passed as RSC props (or read through a feature hook). Explicitly **not** a
 * Redux slice: §6.1 lists the three V1 slices and this is not one of them.
 */
export interface Category {
  /**
   * Doubles as the `nav.*` translation key and the `?cat=` filter value — `'phones'`,
   * `'laptops'`, `'audio'`, `'watches'`, `'smarthome'`.
   */
  id: string;
  slug: string;
  /** Localized by the adapter. */
  name: string;
  /** Drives the counts beside the listing's category checkboxes. */
  productCount: number;
}

export interface Brand {
  id: string;
  /** A proper noun — identical in every locale. */
  name: string;
  productCount: number;
}
