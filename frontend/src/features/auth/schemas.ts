import { z } from 'zod';
import { guestQuotaSchema, userSchema } from '@/shared/model/user';

export const authResultSchema = z.object({
  token: z.string().min(1),
  user: userSchema,
});

export const registerResultSchema = authResultSchema.extend({
  guest_migrated: z.boolean(),
});

export const profileSchema = userSchema.extend({
  collection_count: z.number(),
  guest_quota: guestQuotaSchema.nullable(),
  createdAt: z.string().optional(),
});

export type AuthResult = z.infer<typeof authResultSchema>;
export type RegisterResult = z.infer<typeof registerResultSchema>;
export type Profile = z.infer<typeof profileSchema>;
