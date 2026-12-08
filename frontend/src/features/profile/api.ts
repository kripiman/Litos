import { apiRequest } from '@/shared/api/client';
import { type User, userSchema } from '@/shared/model/user';

export interface ProfileChanges {
  display_name?: string;
  userName?: string;
  phone?: string | null;
}

export function updateProfile(changes: ProfileChanges): Promise<User> {
  return apiRequest('/user/profile', userSchema, { method: 'PATCH', json: changes });
}
