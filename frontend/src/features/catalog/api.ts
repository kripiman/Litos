import { z } from 'zod';
import { apiRequest } from '@/shared/api/client';
import type { Page } from '@/shared/model/pagination';
import { type Specimen, specimenSchema } from '@/shared/model/specimen';
import {
  type CatalogFilters,
  specimenPageSchema,
  type Taxonomy,
  type TaxonomyKind,
  taxonomySchema,
} from './schemas';

export const CATALOG_PAGE_SIZE = 20;

export function fetchSpecimens(
  filters: CatalogFilters,
  page: number,
  signal?: AbortSignal,
  limit: number = CATALOG_PAGE_SIZE,
): Promise<Page<Specimen>> {
  return apiRequest('/specimen', specimenPageSchema, {
    query: {
      page,
      limit,
      q: filters.q.trim() || undefined,
      category_id: filters.categoryId,
      type_id: filters.typeId,
    },
    signal,
  });
}

export function fetchSpecimen(id: string, signal?: AbortSignal): Promise<Specimen> {
  return apiRequest(`/specimen/${encodeURIComponent(id)}`, specimenSchema, { signal });
}

export function fetchTaxonomy(kind: TaxonomyKind, signal?: AbortSignal): Promise<Taxonomy[]> {
  return apiRequest(`/${kind}`, z.array(taxonomySchema), { signal });
}
