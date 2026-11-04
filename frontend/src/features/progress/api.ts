import { z } from 'zod';
import { apiRequest } from '@/shared/api/client';
import {
  type Achievement,
  type AchievementFilter,
  achievementSchema,
  type CatalogEntry,
  type CollectionItem,
  type CollectionItemDetail,
  catalogEntrySchema,
  collectionItemDetailSchema,
  collectionItemSchema,
  type Progress,
  progressSchema,
} from './schemas';

export function fetchProgress(signal?: AbortSignal): Promise<Progress> {
  return apiRequest('/collection/progress', progressSchema, {
    query: { activity_limit: 15 },
    signal,
  });
}

export function fetchCollection(signal?: AbortSignal): Promise<CollectionItem[]> {
  return apiRequest('/collection', z.array(collectionItemSchema), { signal });
}

export function fetchCatalogWithStatus(signal?: AbortSignal): Promise<CatalogEntry[]> {
  return apiRequest('/collection', z.array(catalogEntrySchema), {
    query: { include_locked: true },
    signal,
  });
}

const itemPath = (specimenId: string): string => `/collection/${encodeURIComponent(specimenId)}`;

export function fetchCollectionItem(
  specimenId: string,
  signal?: AbortSignal,
): Promise<CollectionItemDetail> {
  return apiRequest(itemPath(specimenId), collectionItemDetailSchema, { signal });
}

export interface CollectionItemChanges {
  notes?: string | null;
  is_favorite?: boolean;
}

export function updateCollectionItem(
  specimenId: string,
  changes: CollectionItemChanges,
): Promise<CollectionItem> {
  return apiRequest(itemPath(specimenId), collectionItemSchema, { method: 'PATCH', json: changes });
}

export function fetchAchievements(
  filter: AchievementFilter,
  signal?: AbortSignal,
): Promise<Achievement[]> {
  return apiRequest('/achievement', z.array(achievementSchema), {
    query: { status: filter },
    signal,
  });
}
