import { z } from 'zod';
import { displayNameField, phoneField, userNameField } from '@/shared/model/user';

export const profileFormSchema = z.object({
  displayName: displayNameField,
  userName: userNameField,
  phone: phoneField,
});

export type ProfileForm = z.input<typeof profileFormSchema>;
export type ProfileFormField = keyof ProfileForm;
