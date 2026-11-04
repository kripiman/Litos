import {
  type InfiniteData,
  keepPreviousData,
  type QueryKey,
  type UseInfiniteQueryResult,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { useCallback } from 'react';
import type { Page } from '@/shared/model/pagination';

export interface PagedList<Item> {
  items: Item[];
  total: number;
}

interface PagedQueryOptions<Item> {
  queryKey: QueryKey;
  fetchPage: (page: number, signal: AbortSignal) => Promise<Page<Item>>;
  /** Identificador estable de cada fila (debe definirse fuera del componente). */
  keyOf: (item: Item) => string;
  /** Mantiene la lista anterior mientras carga la de otros filtros. */
  keepPrevious?: boolean;
}

/**
 * Lista paginada con desplazamiento infinito, ya aplanada. La paginación del backend es por
 * desplazamiento y ordena lo más nuevo primero: si llegan filas nuevas entre una página y la
 * siguiente, algunas se repiten, por eso se descartan los duplicados.
 */
export function usePagedQuery<Item>({
  queryKey,
  fetchPage,
  keyOf,
  keepPrevious = false,
}: PagedQueryOptions<Item>): UseInfiniteQueryResult<PagedList<Item>> {
  const select = useCallback(
    (data: InfiniteData<Page<Item>, number>): PagedList<Item> => {
      const seen = new Set<string>();
      const items = data.pages
        .flatMap((page) => page.items)
        .filter((item) => {
          const key = keyOf(item);
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      return { items, total: data.pages[0]?.total ?? 0 };
    },
    [keyOf],
  );

  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => fetchPage(pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    select,
    ...(keepPrevious ? { placeholderData: keepPreviousData } : {}),
  });
}
