/** Envelope for every paged collection — `docs/claude/TECHNICAL_ARCHITECTURE.md` §8. */
export interface Paginated<T> {
  items: T[];
  /** 1-based, matching the `?page=` URL parameter. */
  page: number;
  pageSize: number;
  /** Total matching records, not the length of `items`. */
  total: number;
  totalPages: number;
}
