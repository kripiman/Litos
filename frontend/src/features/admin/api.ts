import { z } from 'zod';
import { type Taxonomy, type TaxonomyKind, taxonomySchema } from '@/features/catalog';
import type { Rating } from '@/features/feedback';
import { apiRequest } from '@/shared/api/client';
import { appendImage } from '@/shared/media/imageUpload';
import { prepareImage } from '@/shared/media/prepareImage';
import type { PickedImage } from '@/shared/media/useImageSelection';
import type { Page } from '@/shared/model/pagination';
import type { Specimen } from '@/shared/model/specimen';
import {
  type AdminAchievement,
  type AdminFeedback,
  type AdminUser,
  adminAchievementSchema,
  adminFeedbackPageSchema,
  adminUserSchema,
  type HistoryItem,
  historyPageSchema,
  type RecognitionStatus,
  rockEnvelopeSchema,
  rocksPageSchema,
  type Stats,
  statsSchema,
  type UserChange,
  type UserDetail,
  userDetailSchema,
  usersPageSchema,
} from './schemas';

const PAGE_SIZE = 20;

export function fetchStats(signal?: AbortSignal): Promise<Stats> {
  return apiRequest('/admin/stats', statsSchema, { query: { top: 5 }, signal });
}

export interface UserFilters {
  q: string;
  role: string | null;
  status: string | null;
}

export function fetchUsers(
  filters: UserFilters,
  page: number,
  signal?: AbortSignal,
): Promise<Page<AdminUser>> {
  return apiRequest('/admin/users', usersPageSchema, {
    query: {
      page,
      limit: PAGE_SIZE,
      q: filters.q.trim() || undefined,
      role: filters.role,
      status: filters.status,
    },
    signal,
  });
}

export function fetchUser(id: string, signal?: AbortSignal): Promise<UserDetail> {
  return apiRequest(`/admin/users/${encodeURIComponent(id)}`, userDetailSchema, { signal });
}

export async function changeUser(id: string, change: UserChange): Promise<void> {
  const path = `/admin/users/${encodeURIComponent(id)}/${change.kind}`;
  const json = change.kind === 'role' ? { role: change.role } : { status: change.status };
  await apiRequest(path, adminUserSchema, { method: 'PATCH', json });
}

export function fetchRocks(page: number, signal?: AbortSignal): Promise<Page<Specimen>> {
  return apiRequest('/rock', rocksPageSchema, {
    query: { page, limit: PAGE_SIZE, include_inactive: true },
    signal,
  });
}

export async function fetchRock(id: string, signal?: AbortSignal): Promise<Specimen> {
  const { rock } = await apiRequest(`/rock/${encodeURIComponent(id)}`, rockEnvelopeSchema, {
    signal,
  });
  return rock;
}

/** Campos de una roca tal como los recibe `/rock`. `null` vacía un texto opcional al editar. */
export interface RockPayload {
  name_es: string;
  scientific_name?: string;
  description: string;
  category_id: number;
  type_id: number;
  rarity: string;
  mohs_hardness_min: number;
  mohs_hardness_max: number;
  luster?: string | null;
  color_description?: string | null;
  streak_color?: string | null;
  chemical_formula?: string | null;
  magnetism: boolean;
  is_active?: boolean;
}

/** Con foto nueva se envía `multipart/form-data` (los vacíos van como texto vacío); sin ella, JSON. */
async function rockRequestBody(
  payload: RockPayload,
  image: PickedImage | null,
): Promise<{ form: FormData } | { json: RockPayload }> {
  if (!image) return { json: payload };
  const form = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value !== undefined) form.append(key, value === null ? '' : String(value));
  }
  await appendImage(form, await prepareImage(image));
  return { form };
}

/** Crea la roca (sin `id`) o la actualiza. La foto, si la hay, se prepara aquí antes de subirla. */
export async function saveRock(
  id: string | undefined,
  payload: RockPayload,
  image: PickedImage | null,
): Promise<Specimen> {
  const body = await rockRequestBody(payload, image);
  const path = id === undefined ? '/rock' : `/rock/${encodeURIComponent(id)}`;
  const { rock } = await apiRequest(path, rockEnvelopeSchema, {
    method: id === undefined ? 'POST' : 'PATCH',
    ...body,
  });
  return rock;
}

export async function deleteRock(id: string): Promise<void> {
  await apiRequest(`/rock/${encodeURIComponent(id)}`, z.unknown(), { method: 'DELETE' });
}

export interface TaxonomyPayload {
  name: string;
  description: string | null;
}

export function saveTaxonomy(
  kind: TaxonomyKind,
  payload: TaxonomyPayload,
  id?: number,
): Promise<Taxonomy> {
  const path = id === undefined ? `/${kind}` : `/${kind}/${id}`;
  return apiRequest(path, taxonomySchema, {
    method: id === undefined ? 'POST' : 'PUT',
    json: payload,
  });
}

export async function deleteTaxonomy(kind: TaxonomyKind, id: number): Promise<void> {
  await apiRequest(`/${kind}/${id}`, z.unknown(), { method: 'DELETE' });
}

export function fetchAdminAchievements(signal?: AbortSignal): Promise<AdminAchievement[]> {
  return apiRequest('/admin/achievements', z.array(adminAchievementSchema), { signal });
}

export function fetchAdminAchievement(id: string, signal?: AbortSignal): Promise<AdminAchievement> {
  return apiRequest(`/admin/achievements/${encodeURIComponent(id)}`, adminAchievementSchema, {
    signal,
  });
}

export interface AchievementPayload {
  title: string;
  description: string;
  condition_type: string;
  condition_value: string | number | null;
  required_count: number;
  xp_reward: number;
  is_active: boolean;
}

/** Crea el logro con su código o actualiza uno existente (el código no cambia después). */
export function saveAchievement(
  target: { code: string } | { id: string },
  payload: AchievementPayload,
): Promise<AdminAchievement> {
  if ('code' in target) {
    return apiRequest('/admin/achievements', adminAchievementSchema, {
      method: 'POST',
      json: { ...payload, code: target.code },
    });
  }
  return apiRequest(
    `/admin/achievements/${encodeURIComponent(target.id)}`,
    adminAchievementSchema,
    {
      method: 'PUT',
      json: payload,
    },
  );
}

export async function deactivateAchievement(id: string): Promise<void> {
  await apiRequest(`/admin/achievements/${encodeURIComponent(id)}`, z.unknown(), {
    method: 'DELETE',
  });
}

export function fetchHistory(
  status: RecognitionStatus | null,
  page: number,
  signal?: AbortSignal,
): Promise<Page<HistoryItem>> {
  return apiRequest('/admin/history', historyPageSchema, {
    query: { page, limit: PAGE_SIZE, status },
    signal,
  });
}

export function fetchAdminFeedback(
  rating: Rating | null,
  page: number,
  signal?: AbortSignal,
): Promise<Page<AdminFeedback>> {
  return apiRequest('/admin/feedback', adminFeedbackPageSchema, {
    query: { page, limit: PAGE_SIZE, rating },
    signal,
  });
}
