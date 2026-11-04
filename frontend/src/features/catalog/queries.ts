import { type UseInfiniteQueryResult, type UseQueryResult, useQuery } from '@tanstack/react-query';
import { queryRoots } from '@/shared/api/queryKeys';
import { type PagedList, usePagedQuery } from '@/shared/api/usePagedQuery';
import type { Specimen } from '@/shared/model/specimen';
import { fetchSpecimen, fetchSpecimens, fetchTaxonomy } from './api';
import type { CatalogFilters, Taxonomy, TaxonomyKind } from './schemas';

export const catalogKeys = {
  list: (filters: CatalogFilters) => [...queryRoots.catalog, 'list', filters] as const,
  detail: (id: string) => [...queryRoots.catalog, 'detail', id] as const,
  taxonomy: (kind: TaxonomyKind) => [...queryRoots.catalog, 'taxonomy', kind] as const,
  options: [...queryRoots.catalog, 'options'] as const,
};

const specimenKey = (specimen: Specimen): string => specimen.id;

export function useSpecimenList(
  filters: CatalogFilters,
): UseInfiniteQueryResult<PagedList<Specimen>> {
  return usePagedQuery({
    queryKey: catalogKeys.list(filters),
    fetchPage: (page, signal) => fetchSpecimens(filters, page, signal),
    keyOf: specimenKey,
    keepPrevious: true,
  });
}

export function useSpecimen(id: string): UseQueryResult<Specimen> {
  return useQuery({
    queryKey: catalogKeys.detail(id),
    queryFn: ({ signal }) => fetchSpecimen(id, signal),
  });
}

// Los tipos y las categorías cambian poco: se reutilizan durante 5 minutos.
const TAXONOMY_STALE_MS = 5 * 60_000;

/** Lista de categorías o de tipos con su cantidad de rocas activas. */
export function useTaxonomy(kind: TaxonomyKind): UseQueryResult<Taxonomy[]> {
  return useQuery({
    queryKey: catalogKeys.taxonomy(kind),
    queryFn: ({ signal }) => fetchTaxonomy(kind, signal),
    staleTime: TAXONOMY_STALE_MS,
  });
}

export interface SpecimenOption {
  id: string;
  name: string;
}

/** Lista corta de rocas (id y nombre) para elegir una en formularios. */
export function useSpecimenOptions(): UseQueryResult<SpecimenOption[]> {
  return useQuery({
    queryKey: catalogKeys.options,
    queryFn: async ({ signal }) => {
      const page = await fetchSpecimens({ q: '', categoryId: null, typeId: null }, 1, signal, 100);
      return page.items.map((specimen) => ({ id: specimen.id, name: specimen.name_es }));
    },
    staleTime: TAXONOMY_STALE_MS,
  });
}
