'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import {
  parseRocksUrlState,
  type RocksFilters,
  type RocksUrlState,
  toRocksSearchParams,
} from './query';

export function useRocksUrlState() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const searchParamsString = searchParams.toString();
  const state = useMemo(
    () => parseRocksUrlState(new URLSearchParams(searchParamsString)),
    [searchParamsString],
  );

  const replaceState = useCallback(
    (next: RocksUrlState) => {
      const qs = toRocksSearchParams(next).toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const setFilters = useCallback(
    (patch: Partial<RocksFilters>) => {
      replaceState({ ...state, ...patch, page: 1 });
    },
    [replaceState, state],
  );

  const setPage = useCallback(
    (page: number) => {
      replaceState({ ...state, page });
    },
    [replaceState, state],
  );

  const clearFilters = useCallback(() => {
    replaceState({ search: '', classification: 'todas', status: 'todos', page: 1 });
  }, [replaceState]);

  return {
    state,
    replaceState,
    setFilters,
    setPage,
    clearFilters,
  };
}
