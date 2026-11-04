import {
  type UseMutationResult,
  type UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { queryRoots } from '@/shared/api/queryKeys';
import {
  type CollectionItemChanges,
  fetchAchievements,
  fetchCatalogWithStatus,
  fetchCollection,
  fetchCollectionItem,
  fetchProgress,
  updateCollectionItem,
} from './api';
import type {
  Achievement,
  AchievementFilter,
  CatalogEntry,
  CollectionItem,
  CollectionItemDetail,
  Progress,
} from './schemas';

export const progressKeys = {
  summary: queryRoots.progress,
  collection: [...queryRoots.collection, 'discovered'] as const,
  catalogStatus: [...queryRoots.collection, 'with-locked'] as const,
  item: (specimenId: string) => [...queryRoots.collection, 'item', specimenId] as const,
  achievements: (filter: AchievementFilter) => [...queryRoots.achievements, filter] as const,
};

export function useProgress(): UseQueryResult<Progress> {
  return useQuery({
    queryKey: progressKeys.summary,
    queryFn: ({ signal }) => fetchProgress(signal),
  });
}

export function useCollection(): UseQueryResult<CollectionItem[]> {
  return useQuery({
    queryKey: progressKeys.collection,
    queryFn: ({ signal }) => fetchCollection(signal),
  });
}

export function useCatalogStatus(enabled: boolean): UseQueryResult<CatalogEntry[]> {
  return useQuery({
    queryKey: progressKeys.catalogStatus,
    queryFn: ({ signal }) => fetchCatalogWithStatus(signal),
    enabled,
  });
}

export function useCollectionItem(specimenId: string): UseQueryResult<CollectionItemDetail> {
  return useQuery({
    queryKey: progressKeys.item(specimenId),
    queryFn: ({ signal }) => fetchCollectionItem(specimenId, signal),
  });
}

export function useUpdateCollectionItem(
  specimenId: string,
): UseMutationResult<CollectionItem, Error, CollectionItemChanges> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes) => updateCollectionItem(specimenId, changes),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryRoots.collection }),
  });
}

export function useAchievements(filter: AchievementFilter): UseQueryResult<Achievement[]> {
  return useQuery({
    queryKey: progressKeys.achievements(filter),
    queryFn: ({ signal }) => fetchAchievements(filter, signal),
  });
}
