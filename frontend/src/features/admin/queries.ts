import {
  type QueryClient,
  skipToken,
  type UseInfiniteQueryResult,
  type UseMutationResult,
  type UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { Taxonomy, TaxonomyKind } from '@/features/catalog';
import type { Rating } from '@/features/feedback';
import { queryRoots } from '@/shared/api/queryKeys';
import { type PagedList, usePagedQuery } from '@/shared/api/usePagedQuery';
import type { PickedImage } from '@/shared/media/useImageSelection';
import type { Specimen } from '@/shared/model/specimen';
import {
  type AchievementPayload,
  changeUser,
  deactivateAchievement,
  deleteRock,
  deleteTaxonomy,
  fetchAdminAchievement,
  fetchAdminAchievements,
  fetchAdminFeedback,
  fetchHistory,
  fetchRock,
  fetchRocks,
  fetchStats,
  fetchUser,
  fetchUsers,
  type RockPayload,
  saveAchievement,
  saveRock,
  saveTaxonomy,
  type TaxonomyPayload,
  type UserFilters,
} from './api';
import type {
  AdminAchievement,
  AdminFeedback,
  AdminUser,
  HistoryItem,
  RecognitionStatus,
  Stats,
  UserChange,
  UserDetail,
} from './schemas';

const root = queryRoots.admin;

export const adminKeys = {
  stats: [...root, 'stats'] as const,
  users: [...root, 'users'] as const,
  userList: (filters: UserFilters) => [...root, 'users', 'list', filters] as const,
  user: (id: string) => [...root, 'users', 'detail', id] as const,
  rocks: [...root, 'rocks'] as const,
  rock: (id: string) => [...root, 'rocks', 'detail', id] as const,
  achievements: [...root, 'achievements'] as const,
  achievement: (id: string) => [...root, 'achievements', 'detail', id] as const,
  history: (status: RecognitionStatus | null) => [...root, 'history', status] as const,
  feedback: (rating: Rating | null) => [...root, 'feedback', rating] as const,
};

const byId = (item: { id: string }): string => item.id;

export function useStats(): UseQueryResult<Stats> {
  return useQuery({ queryKey: adminKeys.stats, queryFn: ({ signal }) => fetchStats(signal) });
}

export function useUsers(filters: UserFilters): UseInfiniteQueryResult<PagedList<AdminUser>> {
  return usePagedQuery({
    queryKey: adminKeys.userList(filters),
    fetchPage: (page, signal) => fetchUsers(filters, page, signal),
    keyOf: byId,
    keepPrevious: true,
  });
}

export function useUser(id: string): UseQueryResult<UserDetail> {
  return useQuery({ queryKey: adminKeys.user(id), queryFn: ({ signal }) => fetchUser(id, signal) });
}

export function useChangeUser(id: string): UseMutationResult<void, Error, UserChange> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (change) => changeUser(id, change),
    onSuccess: () => {
      for (const queryKey of [adminKeys.users, adminKeys.stats, queryRoots.profile]) {
        // El perfil también: si la persona cambió su propio rol, decide qué pantallas ve.
        void queryClient.invalidateQueries({ queryKey });
      }
    },
  });
}

export function useRocks(): UseInfiniteQueryResult<PagedList<Specimen>> {
  return usePagedQuery({ queryKey: adminKeys.rocks, fetchPage: fetchRocks, keyOf: byId });
}

/** Roca a editar; sin `id` (roca nueva) no consulta nada. */
export function useRock(id: string | undefined): UseQueryResult<Specimen> {
  return useQuery({
    queryKey: adminKeys.rock(id ?? ''),
    queryFn: id === undefined ? skipToken : ({ signal }) => fetchRock(id, signal),
  });
}

/** Tras cambiar el catálogo se refrescan las listas de administración y las de la app. */
function refreshCatalog(queryClient: QueryClient): void {
  for (const queryKey of [
    adminKeys.rocks,
    queryRoots.catalog,
    queryRoots.progress,
    queryRoots.collection,
  ]) {
    void queryClient.invalidateQueries({ queryKey });
  }
}

interface SaveRockVariables {
  id: string | undefined;
  payload: RockPayload;
  image: PickedImage | null;
}

export function useSaveRock(): UseMutationResult<Specimen, Error, SaveRockVariables> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload, image }) => saveRock(id, payload, image),
    onSuccess: (rock) => {
      queryClient.setQueryData(adminKeys.rock(rock.id), rock);
      refreshCatalog(queryClient);
    },
  });
}

export function useDeleteRock(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: deleteRock, onSuccess: () => refreshCatalog(queryClient) });
}

export function useSaveTaxonomy(
  kind: TaxonomyKind,
): UseMutationResult<Taxonomy, Error, { payload: TaxonomyPayload; id: number | undefined }> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ payload, id }) => saveTaxonomy(kind, payload, id),
    onSuccess: () => refreshCatalog(queryClient),
  });
}

export function useDeleteTaxonomy(kind: TaxonomyKind): UseMutationResult<void, Error, number> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteTaxonomy(kind, id),
    onSuccess: () => refreshCatalog(queryClient),
  });
}

export function useAdminAchievements(): UseQueryResult<AdminAchievement[]> {
  return useQuery({
    queryKey: adminKeys.achievements,
    queryFn: ({ signal }) => fetchAdminAchievements(signal),
  });
}

/** Logro a editar; sin `id` (logro nuevo) no consulta nada. */
export function useAdminAchievement(id: string | undefined): UseQueryResult<AdminAchievement> {
  return useQuery({
    queryKey: adminKeys.achievement(id ?? ''),
    queryFn: id === undefined ? skipToken : ({ signal }) => fetchAdminAchievement(id, signal),
  });
}

function refreshAchievements(queryClient: QueryClient): void {
  for (const queryKey of [adminKeys.achievements, queryRoots.achievements, queryRoots.progress]) {
    void queryClient.invalidateQueries({ queryKey });
  }
}

interface SaveAchievementVariables {
  target: { code: string } | { id: string };
  payload: AchievementPayload;
}

export function useSaveAchievement(): UseMutationResult<
  AdminAchievement,
  Error,
  SaveAchievementVariables
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ target, payload }) => saveAchievement(target, payload),
    onSuccess: () => refreshAchievements(queryClient),
  });
}

export function useDeactivateAchievement(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateAchievement,
    onSuccess: () => refreshAchievements(queryClient),
  });
}

export function useHistory(
  status: RecognitionStatus | null,
): UseInfiniteQueryResult<PagedList<HistoryItem>> {
  return usePagedQuery({
    queryKey: adminKeys.history(status),
    fetchPage: (page, signal) => fetchHistory(status, page, signal),
    keyOf: byId,
    keepPrevious: true,
  });
}

export function useAdminFeedback(
  rating: Rating | null,
): UseInfiniteQueryResult<PagedList<AdminFeedback>> {
  return usePagedQuery({
    queryKey: adminKeys.feedback(rating),
    fetchPage: (page, signal) => fetchAdminFeedback(rating, page, signal),
    keyOf: byId,
    keepPrevious: true,
  });
}
