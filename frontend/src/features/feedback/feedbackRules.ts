import type { FieldErrors, Validation } from '@/shared/lib/formErrors';
import type { Feedback, FeedbackPayload, Rating } from './schemas';

export const COMMENTS_MAX_LENGTH = 1000;

export interface FeedbackDraft {
  rating: Rating | null;
  comments: string;
  suggestedSpecimenId: string | null;
}

export type FeedbackField = 'rating' | 'suggestion' | 'comments';

export type FeedbackValidation = Validation<FeedbackPayload, FeedbackField>;

export const EMPTY_DRAFT: FeedbackDraft = { rating: null, comments: '', suggestedSpecimenId: null };

export function draftFrom(saved: Feedback | null): FeedbackDraft {
  if (!saved) return EMPTY_DRAFT;
  return {
    rating: saved.rating,
    comments: saved.comments ?? '',
    suggestedSpecimenId: saved.suggested_specimen_id ?? null,
  };
}

/**
 * Impide envíos incompletos o contradictorios: sin calificación, sugerir otra roca sin marcar el
 * resultado como incorrecto, o "sugerir" justo la roca que la app ya identificó.
 */
export function validateFeedback(
  draft: FeedbackDraft,
  identifiedSpecimenId: string | null,
): FeedbackValidation {
  const errors: FieldErrors<FeedbackField> = {};
  if (draft.rating === null) {
    errors.rating = 'Elige si el resultado fue correcto, incorrecto o si no estás seguro.';
  }
  if (draft.suggestedSpecimenId !== null && draft.rating !== 'incorrect') {
    errors.suggestion = 'Solo puedes sugerir otra roca si marcas el resultado como incorrecto.';
  } else if (
    draft.suggestedSpecimenId !== null &&
    draft.suggestedSpecimenId === identifiedSpecimenId
  ) {
    errors.suggestion =
      'Sugeriste la misma roca que identificó la app. Si es la correcta, marca "Correcto".';
  }
  const comments = draft.comments.trim();
  if (comments.length > COMMENTS_MAX_LENGTH) {
    errors.comments = `El comentario puede tener hasta ${COMMENTS_MAX_LENGTH} caracteres.`;
  }
  if (draft.rating === null || Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    payload: {
      rating: draft.rating,
      comments: comments === '' ? null : comments,
      suggested_specimen_id: draft.rating === 'incorrect' ? draft.suggestedSpecimenId : null,
    },
  };
}

/** Hay algo que guardar respecto de la evaluación ya enviada. */
export function hasChanges(draft: FeedbackDraft, saved: Feedback | null): boolean {
  const base = draftFrom(saved);
  return (
    draft.rating !== base.rating ||
    draft.comments.trim() !== base.comments.trim() ||
    draft.suggestedSpecimenId !== base.suggestedSpecimenId
  );
}
