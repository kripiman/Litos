import {
  skipToken,
  type UseInfiniteQueryResult,
  type UseMutationResult,
  type UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { queryRoots } from '@/shared/api/queryKeys';
import { type PagedList, usePagedQuery } from '@/shared/api/usePagedQuery';
import type { PickedImage } from '@/shared/media/useImageSelection';
import { fetchAnalyses, fetchAnalysis, recognizeRock } from './api';
import type { AnalysisDetail, AnalysisSummary, RecognitionResult } from './schemas';

export const recognitionKeys = {
  result: (analysisId: string) => [...queryRoots.recognitionResult, analysisId] as const,
  history: [...queryRoots.analyses, 'history'] as const,
  detail: (analysisId: string) => [...queryRoots.analyses, 'detail', analysisId] as const,
};

interface RecognizeVariables {
  image: PickedImage;
  signal: AbortSignal;
}

/** Datos que cambian con cada reconocimiento: se marcan como desactualizados al terminar. */
const AFFECTED_BY_RECOGNITION = [
  queryRoots.profile,
  queryRoots.progress,
  queryRoots.collection,
  queryRoots.achievements,
  queryRoots.analyses,
] as const;

/**
 * Envía la foto al backend y guarda el resultado para su pantalla. Las recargas de progreso,
 * colección, logros, historial y cuota no se esperan: el resultado se abre de inmediato.
 */
export function useRecognizeRock(): UseMutationResult<
  RecognitionResult,
  Error,
  RecognizeVariables
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ image, signal }) => recognizeRock(image, signal),
    onSuccess: (result) => {
      queryClient.setQueryData(recognitionKeys.result(result.analysis_id), result);
      for (const queryKey of AFFECTED_BY_RECOGNITION)
        void queryClient.invalidateQueries({ queryKey });
    },
    onError: () => {
      // Un rechazo por cuota cambia la cuota restante.
      void queryClient.invalidateQueries({ queryKey: queryRoots.profile });
    },
  });
}

/**
 * Resultado recién obtenido. Solo existe en la caché (lo entrega `POST /analysis`); si la app
 * se reinició, la pantalla ofrece el detalle guardado del reconocimiento.
 */
export function useRecognitionResult(analysisId: string): UseQueryResult<RecognitionResult> {
  return useQuery({
    queryKey: recognitionKeys.result(analysisId),
    queryFn: skipToken,
    staleTime: Number.POSITIVE_INFINITY,
  });
}

const analysisKey = (analysis: AnalysisSummary): string => analysis.id;

export function useAnalysisHistory(): UseInfiniteQueryResult<PagedList<AnalysisSummary>> {
  return usePagedQuery({
    queryKey: recognitionKeys.history,
    fetchPage: fetchAnalyses,
    keyOf: analysisKey,
  });
}

/** Detalle de un reconocimiento, con los candidatos ya ordenados por posición. */
export function useAnalysis(analysisId: string): UseQueryResult<AnalysisDetail> {
  return useQuery({
    queryKey: recognitionKeys.detail(analysisId),
    queryFn: ({ signal }) => fetchAnalysis(analysisId, signal),
    select: (analysis) => ({
      ...analysis,
      candidates: [...analysis.candidates].sort((a, b) => a.rank - b.rank),
    }),
  });
}
