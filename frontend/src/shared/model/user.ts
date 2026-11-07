import { z } from 'zod';

export const roleValues = ['guest', 'user', 'admin'] as const;
export const userStatusValues = ['active', 'suspended', 'banned'] as const;

export const roleSchema = z.enum(roleValues);
export const userStatusSchema = z.enum(userStatusValues);

export type Role = z.infer<typeof roleSchema>;
export type UserStatus = z.infer<typeof userStatusSchema>;

export const guestQuotaSchema = z.object({
  limit: z.number(),
  used: z.number(),
  remaining: z.number(),
});

export type GuestQuota = z.infer<typeof guestQuotaSchema>;

const optionalText = z.string().nullish();

export const userSchema = z.object({
  id: z.string(),
  email: optionalText,
  userName: optionalText,
  phone: optionalText,
  display_name: optionalText,
  avatar_url: optionalText,
  is_anonymous: z.boolean(),
  role: roleSchema,
  status: userStatusSchema,
  current_level: z.number(),
  experience_points: z.number(),
});

export type User = z.infer<typeof userSchema>;

/** Resumen de usuario que el backend incrusta en otros registros. */
export const userSummarySchema = userSchema.pick({
  id: true,
  email: true,
  userName: true,
  display_name: true,
  is_anonymous: true,
  role: true,
  status: true,
});

export type UserSummary = z.infer<typeof userSummarySchema>;

export function displayNameOf(user: Pick<User, 'display_name' | 'userName' | 'email'>): string {
  return user.display_name ?? user.userName ?? user.email ?? 'Sin nombre';
}

/** Reconocimientos que admite una sesión de invitado (lo impone el backend). */
export const GUEST_RECOGNITION_LIMIT = 10;

export const ROLE_LABELS = {
  guest: 'Invitado',
  user: 'Usuario',
  admin: 'Administrador',
} as const satisfies Record<Role, string>;

export const STATUS_LABELS = {
  active: 'Activa',
  suspended: 'Suspendida',
  banned: 'Bloqueada',
} as const satisfies Record<UserStatus, string>;

const boundedOptionalText = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .refine(
      (value) => value === '' || value.length >= min,
      `${label} debe tener al menos ${min} caracteres.`,
    )
    .refine((value) => value.length <= max, `${label} puede tener hasta ${max} caracteres.`);

/** Campos de perfil opcionales, con los mismos límites que valida el backend. */
export const displayNameField = boundedOptionalText(1, 60, 'El nombre visible');
export const userNameField = boundedOptionalText(2, 30, 'El nombre de usuario');
export const phoneField = boundedOptionalText(3, 30, 'El teléfono');
