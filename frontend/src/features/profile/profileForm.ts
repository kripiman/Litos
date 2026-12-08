import type { Profile } from '@/features/auth';
import type { ProfileChanges } from './api';
import type { ProfileForm } from './validation';

export type { ProfileForm } from './validation';

export function formFrom(profile: Profile): ProfileForm {
  return {
    displayName: profile.display_name ?? '',
    userName: profile.userName ?? '',
    phone: profile.phone ?? '',
  };
}

/** Envía solo los campos que cambiaron; el teléfono admite `null` para borrarlo. */
export function changesBetween(form: ProfileForm, profile: Profile): ProfileChanges {
  const original = formFrom(profile);
  const changes: ProfileChanges = {};
  const displayName = form.displayName.trim();
  const userName = form.userName.trim();
  const phone = form.phone.trim();
  if (displayName !== '' && displayName !== original.displayName)
    changes.display_name = displayName;
  if (userName !== '' && userName !== original.userName) changes.userName = userName;
  if (phone === '') {
    if (original.phone.trim() !== '') changes.phone = null;
  } else if (phone !== original.phone) {
    changes.phone = phone;
  }
  return changes;
}
