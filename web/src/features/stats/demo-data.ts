import { z } from 'zod';
import discoveriesJson from '@/data/discoveries.json';
import usersMonthlyJson from '@/data/users-monthly.json';

// Usuarios y descubrimientos son datos de demostración: el enunciado permite
// trabajarlos aparte del catálogo, que sí es editable.

const monthlyUsersSchema = z.array(
  z.object({
    month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
    newUsers: z.int().nonnegative(),
  }),
);

export type MonthlyUsers = z.infer<typeof monthlyUsersSchema>[number];

export const monthlyUsers: readonly MonthlyUsers[] = monthlyUsersSchema.parse(usersMonthlyJson);

export const discoveriesByRock: Readonly<Record<string, number>> = z
  .record(z.string(), z.int().nonnegative())
  .parse(discoveriesJson);
