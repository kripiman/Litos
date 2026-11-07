import { z } from 'zod';
import { paginationSchema, toPage } from '@/shared/model/pagination';
import type { IconName } from '@/shared/ui/Icon';

export const ratingValues = ['correct', 'incorrect', 'uncertain'] as const;
export const ratingSchema = z.enum(ratingValues);
export type Rating = z.infer<typeof ratingSchema>;

export const RATING_LABELS = {
  correct: 'Correcto',
  incorrect: 'Incorrecto',
  uncertain: 'No estoy seguro',
} as const satisfies Record<Rating, string>;

export const RATING_ICONS = {
  correct: 'check-circle-outline',
  incorrect: 'close-circle-outline',
  uncertain: 'help-circle-outline',
} as const satisfies Record<Rating, IconName>;

export const feedbackSchema = z.object({
  id: z.string(),
  analysis_id: z.string(),
  user_id: z.string(),
  rating: ratingSchema,
  suggested_specimen_id: z.string().nullish(),
  comments: z.string().nullish(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Feedback = z.infer<typeof feedbackSchema>;

export const feedbackPageSchema = z
  .object({ feedback: z.array(feedbackSchema), pagination: paginationSchema })
  .transform(({ feedback, pagination }) => toPage(feedback, pagination));

/** Cuerpo de `POST`/`PUT /feedback/analysis/:id`. */
export interface FeedbackPayload {
  rating: Rating;
  comments: string | null;
  suggested_specimen_id: string | null;
}
