import { z } from 'zod';
import { feedbackSchema } from '@/features/feedback';
import { achievementRuleSchema } from '@/features/progress';
import { analysisSummarySchema } from '@/features/recognition';
import { paginationSchema, toPage } from '@/shared/model/pagination';
import { specimenSchema } from '@/shared/model/specimen';
import { roleValues, type UserStatus, userSchema, userSummarySchema } from '@/shared/model/user';

export const adminUserSchema = userSchema.extend({ createdAt: z.string(), updatedAt: z.string() });
export type AdminUser = z.infer<typeof adminUserSchema>;

export const usersPageSchema = z
  .object({ users: z.array(adminUserSchema), pagination: paginationSchema })
  .transform(({ users, pagination }) => toPage(users, pagination));

/** Del detalle de usuario solo se usa el resumen de progreso; el resto de campos se ignora. */
export const userDetailSchema = z.object({
  user: adminUserSchema,
  progress: z.object({
    total_recognitions: z.number(),
    total_discovered: z.number(),
    total_specimens: z.number(),
    total_achievements_unlocked: z.number(),
    total_achievements_available: z.number(),
  }),
});
export type UserDetail = z.infer<typeof userDetailSchema>;

/** Un administrador puede asignar estos roles; el de invitado solo lo crea el backend. */
export const assignableRoles = roleValues.filter(
  (role): role is Exclude<typeof role, 'guest'> => role !== 'guest',
);
export type AssignableRole = (typeof assignableRoles)[number];

/** Cambio sobre una cuenta: de rol o de estado. */
export type UserChange =
  | { kind: 'role'; role: AssignableRole }
  | { kind: 'status'; status: UserStatus };

export const statsSchema = z.object({
  total_registered_users: z.number(),
  active_registered_users: z.number(),
  suspended_users: z.number(),
  banned_users: z.number(),
  guest_sessions: z.number(),
  total_recognitions: z.number(),
  most_recognized_rocks: z.array(
    z.object({
      specimen_id: z.string(),
      name_es: z.string(),
      recognitions: z.number(),
      percentage: z.number(),
    }),
  ),
  catalog_size: z.number(),
  total_discoveries: z.number(),
  feedback: z.object({
    total: z.number(),
    correct: z.number(),
    incorrect: z.number(),
    uncertain: z.number(),
    accuracy_rate: z.number().nullable(),
  }),
  achievements: z.object({ defined: z.number(), active: z.number(), unlocked_total: z.number() }),
});
export type Stats = z.infer<typeof statsSchema>;

export const rocksPageSchema = z
  .object({ rocks: z.array(specimenSchema), pagination: paginationSchema })
  .transform(({ rocks, pagination }) => toPage(rocks, pagination));

export const rockEnvelopeSchema = z.object({ rock: specimenSchema });

export const adminAchievementSchema = achievementRuleSchema.extend({
  is_active: z.boolean(),
  times_unlocked: z.number().optional(),
});
export type AdminAchievement = z.infer<typeof adminAchievementSchema>;

export const recognitionStatusValues = [
  'completed',
  'rejected_non_specimen',
  'failed',
  'processing',
] as const;
export type RecognitionStatus = (typeof recognitionStatusValues)[number];

export const historyItemSchema = analysisSummarySchema.extend({
  user: userSummarySchema.nullish(),
});
export type HistoryItem = z.infer<typeof historyItemSchema>;

export const historyPageSchema = z
  .object({ recognitions: z.array(historyItemSchema), pagination: paginationSchema })
  .transform(({ recognitions, pagination }) => toPage(recognitions, pagination));

const specimenNameSchema = z.object({ id: z.string(), name_es: z.string() });

export const adminFeedbackSchema = feedbackSchema.extend({
  user: userSummarySchema.nullish(),
  analysis: z
    .object({
      id: z.string(),
      ai_confidence: z.number().nullish(),
      primary_specimen: specimenNameSchema.nullish(),
    })
    .nullish(),
  suggested_specimen: specimenNameSchema.nullish(),
});
export type AdminFeedback = z.infer<typeof adminFeedbackSchema>;

export const adminFeedbackPageSchema = z
  .object({ feedback: z.array(adminFeedbackSchema), pagination: paginationSchema })
  .transform(({ feedback, pagination }) => toPage(feedback, pagination));
