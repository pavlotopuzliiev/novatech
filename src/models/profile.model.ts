import type { AuthUser } from './auth.model';

/** Profile domain types — `docs/claude/TECHNICAL_ARCHITECTURE.md` §8. */
export interface Address {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  /** ISO 3166-1 alpha-2, e.g. `'UA'`. The display name is resolved at the UI edge. */
  country: string;
  city: string;
  street: string;
  postalCode: string;
  isDefault?: boolean;
}

/**
 * `addresses` stays a list because that is the shape a real backend returns, but V1 renders and
 * edits **only the default address** — no add/delete tile, no multi-address CRUD
 * (`RELEASE_ROADMAP.md`; CLAUDE.md "Absent from the V1 DOM").
 */
export interface ProfileInfo extends AuthUser {
  phone?: string;
  addresses: Address[];
}

/** Everything the profile form can change. Email is immutable in V1. */
export interface ProfileUpdateInput {
  firstName: string;
  lastName: string;
  phone?: string;
}

export type AddressInput = Omit<Address, 'id' | 'isDefault'>;
