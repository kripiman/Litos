import { z } from 'zod';
import { pluralize } from '@/shared/lib/format';
import { specimenSchema } from '@/shared/model/specimen';
import { guestQuotaSchema } from '@/shared/model/user';

const text = z.string().nullish();

const breakdownSchema = z.record(
  z.string(),
  z.object({ id: z.number(), total: z.number(), discovered: z.number(), percentage: z.number() }),
);

const specimenRefSchema = z.object({ id: z.string(), name_es: z.string() });

export const activitySchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('recognition'),
    occurred_at: z.string(),
    analysis_id: z.string(),
    specimen: specimenRefSchema.nullish(),
    confidence: z.number().nullish(),
  }),
  z.object({ type: z.literal('discovery'), occurred_at: z.string(), specimen: specimenRefSchema }),
  z.object({
    type: z.literal('achievement_unlocked'),
    occurred_at: z.string(),
    achievement: z.object({ code: z.string(), title: z.string() }),
  }),
  z.object({
    type: z.literal('quiz_completed'),
    occurred_at: z.string(),
    quiz: z.object({ title: z.string() }),
    passed: z.boolean(),
  }),
  z.object({
    type: z.literal('feedback_sent'),
    occurred_at: z.string(),
    analysis_id: z.string(),
    rating: z.string(),
  }),
]);

export type ActivityEvent = z.infer<typeof activitySchema>;

/** Los eventos de un tipo que la app no conoce se omiten en vez de invalidar todo el progreso. */
const activityListSchema = z.array(z.unknown()).transform((items) => {
  const valid: ActivityEvent[] = [];
  for (const item of items) {
    const parsed = activitySchema.safeParse(item);
    if (parsed.success) valid.push(parsed.data);
  }
  const dropped = items.length - valid.length;
  if (dropped > 0 && __DEV__) {
    const verb = dropped === 1 ? 'Se omitió' : 'Se omitieron';
    const detail = pluralize(
      dropped,
      'evento de actividad no reconocido',
      'eventos de actividad no reconocidos',
    );
    console.warn(`[progress] ${verb} ${detail}.`);
  }
  return valid;
});

export const progressSchema = z.object({
  total_specimens: z.number(),
  total_discovered: z.number(),
  overall_percentage: z.number(),
  categories: breakdownSchema,
  types: breakdownSchema,
  total_recognitions: z.number(),
  total_achievements_unlocked: z.number(),
  total_achievements_available: z.number(),
  experience: z.object({ level: z.number(), experience_points: z.number() }),
  guest_quota: guestQuotaSchema.nullish(),
  activity_history: activityListSchema,
});

export type Progress = z.infer<typeof progressSchema>;

export const collectionItemSchema = z.object({
  id: z.string(),
  specimen_id: z.string(),
  discovered_at: z.string(),
  occurrences_count: z.number(),
  additional_recognitions: z.number(),
  notes: text,
  is_favorite: z.boolean(),
  specimen: specimenSchema,
});

export type CollectionItem = z.infer<typeof collectionItemSchema>;

/** Entrada de `GET /collection?include_locked=true`: todo el catálogo con su estado. */
export const catalogEntrySchema = z.object({
  specimen_id: z.string(),
  name_es: z.string(),
  category: text,
  thumbnail_url: text,
  is_discovered: z.boolean(),
  discovered_at: text,
  occurrences_count: z.number(),
  is_favorite: z.boolean().nullish(),
});

export type CatalogEntry = z.infer<typeof catalogEntrySchema>;

export const collectionItemDetailSchema = collectionItemSchema.extend({
  recognitions: z.array(
    z.object({ id: z.string(), ai_confidence: z.number().nullish(), createdAt: z.string() }),
  ),
});

export type CollectionItemDetail = z.infer<typeof collectionItemDetailSchema>;

export const conditionTypeValues = [
  'FIRST_SCAN',
  'TOTAL_SCANS',
  'UNIQUE_SPECIMENS',
  'CATEGORY_SPECIMENS',
  'REFINEMENTS',
  'QUIZ_SCORE',
] as const;

export type ConditionType = (typeof conditionTypeValues)[number];

export function isConditionType(value: string): value is ConditionType {
  return conditionTypeValues.some((candidate) => candidate === value);
}

/**
 * Regla de un logro tal como la define un administrador. El tipo de condición se valida aquí,
 * una vez: si el backend agrega un tipo que la app no conoce, queda como `null`.
 */
export const achievementRuleSchema = z.object({
  id: z.string(),
  code: z.string(),
  title: z.string(),
  description: text,
  condition_type: z.string().transform((value) => (isConditionType(value) ? value : null)),
  condition_value: z.union([z.string(), z.number()]).nullish(),
  required_count: z.number(),
  xp_reward: z.number(),
});

export const achievementSchema = achievementRuleSchema.extend({
  current_progress: z.number(),
  is_unlocked: z.boolean(),
  unlocked_at: text,
});

export type Achievement = z.infer<typeof achievementSchema>;
export type AchievementFilter = 'all' | 'unlocked' | 'locked';
