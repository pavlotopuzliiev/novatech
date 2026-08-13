import { mockAdapter } from '@/mocks/adapter';
import type { Address, AddressInput, ProfileInfo, ProfileUpdateInput } from '@/models';

import { apiFetch } from './http';
import { USE_MOCK_API } from './mockMode';

/** Profile reads and edits. Per-user, so never cached. */
export class ProfileAPI {
  static get(): Promise<ProfileInfo> {
    if (USE_MOCK_API) return mockAdapter.profile.get();

    return apiFetch<ProfileInfo>('/profile', { cache: 'no-store' });
  }

  static update(input: ProfileUpdateInput): Promise<ProfileInfo> {
    if (USE_MOCK_API) return mockAdapter.profile.update(input);

    return apiFetch<ProfileInfo>('/profile', { method: 'PATCH', body: input, cache: 'no-store' });
  }

  /**
   * V1 edits the **default address only** — no add, no delete, no address list UI
   * (`RELEASE_ROADMAP.md`; CLAUDE.md "Absent from the V1 DOM"). The endpoint shape reflects that
   * rather than exposing a CRUD surface nothing is allowed to call.
   */
  static updateDefaultAddress(input: AddressInput): Promise<Address> {
    if (USE_MOCK_API) return mockAdapter.profile.updateDefaultAddress(input);

    return apiFetch<Address>('/profile/address', {
      method: 'PUT',
      body: input,
      cache: 'no-store',
    });
  }
}
