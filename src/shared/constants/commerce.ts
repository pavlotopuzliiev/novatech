/**
 * Commercial rules, in integer minor units (euro cents) — CLAUDE.md rule 8.
 *
 * These are product decisions, not implementation details, so they live where both the mock
 * backend and the eventual real one can cite the same numbers rather than each carrying a copy.
 */

/** Free shipping at or above €500 (`PROJECT_SPEC.md` §6.5). */
export const FREE_SHIPPING_THRESHOLD = 50_000;

/** Flat €9 below the threshold. */
export const FLAT_SHIPPING_RATE = 900;

/**
 * VAT is *included* in every displayed price, so this exists only to break the contained portion
 * out for the "incl. VAT" caption — it is never added on top. 20% inclusive means the tax
 * component of a gross amount is `gross × 20 / 120`.
 */
export const VAT_RATE_PERCENT = 20;

/** Listing page size — 12 fills the design's 3-column desktop grid exactly four rows deep. */
export const DEFAULT_PAGE_SIZE = 12;

/** Header typeahead cap (`PROJECT_SPEC.md` §6.3 — 5 matches, 300ms debounce). */
export const SEARCH_SUGGESTION_LIMIT = 5;
