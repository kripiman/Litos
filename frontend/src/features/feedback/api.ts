import { isApiError } from '@/shared/api/ApiError';
import { apiRequest } from '@/shared/api/client';
import type { Page } from '@/shared/model/pagination';
import { type Feedback, type FeedbackPayload, feedbackPageSchema, feedbackSchema } from './schemas';

const pathFor = (analysisId: string): string =>
  `/feedback/analysis/${encodeURIComponent(analysisId)}`;

/** Evaluación propia de un reconocimiento, o `null` si todavía no existe. */
export async function fetchFeedback(
  analysisId: string,
  signal?: AbortSignal,
): Promise<Feedback | null> {
  try {
    return await apiRequest(pathFor(analysisId), feedbackSchema, { signal });
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
}

export function createFeedback(analysisId: string, payload: FeedbackPayload): Promise<Feedback> {
  return apiRequest(pathFor(analysisId), feedbackSchema, { method: 'POST', json: payload });
}

export function updateFeedback(analysisId: string, payload: FeedbackPayload): Promise<Feedback> {
  return apiRequest(pathFor(analysisId), feedbackSchema, { method: 'PUT', json: payload });
}

export function fetchMyFeedback(page: number, signal?: AbortSignal): Promise<Page<Feedback>> {
  return apiRequest('/feedback/me', feedbackPageSchema, { query: { page, limit: 20 }, signal });
}
