import {
  CLASSIFICATIONS,
  type Classification,
  ROCK_STATUSES,
  type Rock,
  type RockStatus,
} from '@/features/catalog/rock';

export type RocksFilters = {
  search: string;
  classification: 'todas' | Classification;
  status: 'todos' | RockStatus;
};

export type RocksUrlState = RocksFilters & {
  page: number;
};

export type Page<T> = {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
};

export const PAGE_SIZE = 8;

const MAX_SEARCH_LENGTH = 80;
const NAME_COLLATOR = new Intl.Collator('es', { sensitivity: 'base' });
const COMBINING_MARKS = /[\u0300-\u036f]/g;

export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(COMBINING_MARKS, '').toLowerCase().trim();
}

export function filterRocks(rocks: readonly Rock[], filters: RocksFilters): Rock[] {
  const needle = normalizeSearch(filters.search);
  return rocks.filter((rock) => {
    if (filters.classification !== 'todas' && rock.classification !== filters.classification) {
      return false;
    }
    if (filters.status !== 'todos' && rock.status !== filters.status) {
      return false;
    }
    if (needle.length === 0) return true;
    return normalizeSearch(rock.name).includes(needle) || normalizeSearch(rock.id).includes(needle);
  });
}

export function sortRocks(rocks: readonly Rock[]): Rock[] {
  return [...rocks].sort((a, b) => NAME_COLLATOR.compare(a.name, b.name));
}

export function paginate<T>(items: readonly T[], page: number, pageSize: number): Page<T> {
  const safeSize = Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 1;
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / safeSize));
  const clampedPage =
    !Number.isFinite(page) || page < 1 ? 1 : Math.min(pageCount, Math.floor(page));
  const start = (clampedPage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    page: clampedPage,
    pageCount,
    total,
  };
}

export function pageOfRock(rocks: readonly Rock[], id: string, pageSize: number): number {
  const index = rocks.findIndex((rock) => rock.id === id);
  if (index === -1) return 1;
  const safeSize = Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 1;
  return Math.floor(index / safeSize) + 1;
}

function isClassification(value: string | null): value is Classification {
  return value !== null && (CLASSIFICATIONS as readonly string[]).includes(value);
}

function isRockStatus(value: string | null): value is RockStatus {
  return value !== null && (ROCK_STATUSES as readonly string[]).includes(value);
}

function parsePage(value: string | null): number {
  if (!value || !/^\d+$/.test(value)) return 1;
  const parsed = Number.parseInt(value, 10);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export function parseRocksUrlState(params: URLSearchParams): RocksUrlState {
  const rawSearch = params.get('q') ?? '';
  const rawClassification = params.get('clasificacion');
  const rawStatus = params.get('estado');
  const rawPage = params.get('pagina');

  return {
    search: rawSearch.trim().slice(0, MAX_SEARCH_LENGTH),
    classification: isClassification(rawClassification) ? rawClassification : 'todas',
    status: isRockStatus(rawStatus) ? rawStatus : 'todos',
    page: parsePage(rawPage),
  };
}

export function toRocksSearchParams(state: RocksUrlState): URLSearchParams {
  const params = new URLSearchParams();
  const trimmedSearch = state.search.trim().slice(0, MAX_SEARCH_LENGTH);
  if (trimmedSearch.length > 0) params.set('q', trimmedSearch);
  if (state.classification !== 'todas') params.set('clasificacion', state.classification);
  if (state.status !== 'todos') params.set('estado', state.status);
  const safePage = Number.isFinite(state.page) ? Math.floor(state.page) : 1;
  if (safePage > 1) params.set('pagina', String(safePage));
  return params;
}
