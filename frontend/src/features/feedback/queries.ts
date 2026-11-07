import {
  type UseInfiniteQueryResult,
  type UseMutationResult,
  type UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { queryRoots } from '@/shared/api/queryKeys';
import { type PagedList, usePagedQuery } from '@/shared/api/usePagedQuery';
import { createFeedback, fetchFeedback, fetchMyFeedback, updateFeedback } from './api';
import type { Feedback, FeedbackPayload } from './schemas';

export const feedbackKeys = {
  forAnalysis: (analysisId: string) => [...queryRoots.feedback, 'analysis', analysisId] as const,
  mine: [...queryRoots.feedback, 'mine'] as const,
};

/** Evaluación propia de un reconocimiento (`null` si todavía no existe). */
export function useFeedback(analysisId: string): UseQueryResult<Feedback | null> {
  return useQuery({
    queryKey: feedbackKeys.forAnalysis(analysisId),
    queryFn: ({ signal }) => fetchFeedback(analysisId, signal),
  });
}

interface SaveVariables {
  payload: FeedbackPayload;
  /** `true` si ya existe una evaluación y se actualiza con PUT. */
  exists: boolean;
}

export function useSaveFeedback(
  analysisId: string,
): UseMutationResult<Feedback, Error, SaveVariables> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ payload, exists }) =>
      exists ? updateFeedback(analysisId, payload) : createFeedback(analysisId, payload),
    onSuccess: (saved) => {
      queryClient.setQueryData(feedbackKeys.forAnalysis(analysisId), saved);
      void queryClient.invalidateQueries({ queryKey: feedbackKeys.mine });
      void queryClient.invalidateQueries({ queryKey: queryRoots.progress });
    },
  });
}

const feedbackKey = (feedback: Feedback): string => feedback.id;

export function useMyFeedback(): UseInfiniteQueryResult<PagedList<Feedback>> {
  return usePagedQuery({
    queryKey: feedbackKeys.mine,
    fetchPage: fetchMyFeedback,
    keyOf: feedbackKey,
  });
}
