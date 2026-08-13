import { createApiError } from '@/api/apiError';
import type { Address, AddressInput, ProfileInfo, ProfileUpdateInput } from '@/models';

import { guard } from './failure';
import { user } from './fixtures';

/**
 * Profile reads and writes.
 *
 * Edits are held in a process-local overlay rather than written back to the fixture: the JSON is
 * the pristine starting state, and mutating it would make a dev session's behaviour depend on
 * what happened in the previous one. Lost on restart, which is the correct lifetime for a demo.
 */
const profileOverlay: Partial<ProfileUpdateInput> = {};
const addressOverlay: Partial<AddressInput> = {};

function currentProfile(): ProfileInfo {
  const [defaultAddress] = user.addresses;

  return {
    id: user.id,
    email: user.email,
    firstName: profileOverlay.firstName ?? user.firstName,
    lastName: profileOverlay.lastName ?? user.lastName,
    ...((profileOverlay.phone ?? user.phone)
      ? { phone: profileOverlay.phone ?? user.phone }
      : undefined),
    addresses: defaultAddress ? [{ ...defaultAddress, ...addressOverlay }] : [],
  };
}

export const profileAdapter = {
  async get(): Promise<ProfileInfo> {
    await guard('profile.get', user.id);
    return currentProfile();
  },

  async update(input: ProfileUpdateInput): Promise<ProfileInfo> {
    await guard('profile.update', user.id);

    // Mirrors what a server would reject, so the form's field-error path is real in mock mode.
    const fields: Record<string, string> = {};
    if (input.firstName.trim() === '') fields.firstName = 'required';
    if (input.lastName.trim() === '') fields.lastName = 'required';

    if (Object.keys(fields).length > 0) {
      throw createApiError({
        status: 422,
        code: 'VALIDATION_FAILED',
        message: 'Some fields need attention.',
        fields,
      });
    }

    Object.assign(profileOverlay, input);
    return currentProfile();
  },

  /**
   * V1 edits the default address only — there is no add or delete, and no tile for one
   * (`RELEASE_ROADMAP.md`; CLAUDE.md "Absent from the V1 DOM").
   */
  async updateDefaultAddress(input: AddressInput): Promise<Address> {
    await guard('profile.updateDefaultAddress', user.id);

    Object.assign(addressOverlay, input);
    const [address] = currentProfile().addresses;

    if (!address) {
      throw createApiError({
        status: 500,
        code: 'SERVER_ERROR',
        message: 'Fixture integrity: the demo user has no default address.',
      });
    }

    return address;
  },
};
