import { ApiError } from '@/shared/api/ApiError';
import { apiRequest } from '@/shared/api/client';
import { RECOGNITION_TIMEOUT_MS } from '@/shared/config/env';
import { appendImage } from '@/shared/media/imageUpload';
import { prepareImage } from '@/shared/media/prepareImage';
import type { PickedImage } from '@/shared/media/useImageSelection';
import type { Page } from '@/shared/model/pagination';
import {
  type AnalysisDetail,
  type AnalysisSummary,
  analysisDetailSchema,
  analysisPageSchema,
  type RecognitionResult,
  recognitionResultSchema,
} from './schemas';

/**
 * Prepara la foto y la envía a reconocer. La cancelación se respeta en cualquier momento:
 * también mientras la foto se reduce, antes de que empiece la subida.
 */
export async function recognizeRock(
  image: PickedImage,
  signal: AbortSignal,
): Promise<RecognitionResult> {
  const prepared = await prepareImage(image);
  if (signal.aborted) throw new ApiError({ kind: 'aborted', message: 'Request cancelled' });
  const form = new FormData();
  await appendImage(form, prepared);
  return apiRequest('/analysis', recognitionResultSchema, {
    method: 'POST',
    form,
    signal,
    timeoutMs: RECOGNITION_TIMEOUT_MS,
  });
}

export function fetchAnalyses(page: number, signal?: AbortSignal): Promise<Page<AnalysisSummary>> {
  return apiRequest('/analysis', analysisPageSchema, { query: { page, limit: 20 }, signal });
}

export function fetchAnalysis(id: string, signal?: AbortSignal): Promise<AnalysisDetail> {
  return apiRequest(`/analysis/${encodeURIComponent(id)}`, analysisDetailSchema, { signal });
}

/** Ruta de la foto privada de un reconocimiento (solo su dueño o un administrador). */
export function analysisImagePath(id: string): string {
  return `/analysis/${encodeURIComponent(id)}/image`;
}
