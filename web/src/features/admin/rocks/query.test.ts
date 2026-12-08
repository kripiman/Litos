import { describe, expect, it } from 'vitest';
import { seedRocks } from '@/features/catalog/seed';
import {
  filterRocks,
  PAGE_SIZE,
  paginate,
  parseRocksUrlState,
  type RocksFilters,
  sortRocks,
  toRocksSearchParams,
} from './query';

const ALL: RocksFilters = { search: '', classification: 'todas', status: 'todos' };

function names(filters: Partial<RocksFilters>): string[] {
  return filterRocks(seedRocks, { ...ALL, ...filters }).map((rock) => rock.name);
}

describe('filterRocks', () => {
  it('ignora tildes al buscar', () => {
    expect(names({ search: 'marmol' })).toContain('Mármol');
  });

  it('ignora mayúsculas y espacios sobrantes', () => {
    expect(names({ search: '  BASALTO ' })).toEqual(['Basalto']);
  });

  it('también encuentra por ID', () => {
    const rock = { ...seedRocks[0], id: 'muestra-x9', name: 'Piedra sin nombre' };
    expect(filterRocks([rock], { ...ALL, search: 'x9' })).toEqual([rock]);
  });

  it('combina búsqueda, clasificación y estado', () => {
    const rocks = [
      { ...seedRocks[0], id: 'a', name: 'Granito rosa', status: 'activa' as const },
      { ...seedRocks[0], id: 'b', name: 'Granito gris', status: 'inactiva' as const },
      {
        ...seedRocks[0],
        id: 'c',
        name: 'Granito falso',
        classification: 'metamorfica' as const,
        status: 'inactiva' as const,
      },
    ];
    const result = filterRocks(rocks, {
      search: 'granito',
      classification: 'ignea',
      status: 'inactiva',
    });
    expect(result.map((rock) => rock.id)).toEqual(['b']);
  });

  it('sin filtros devuelve todo el catálogo', () => {
    expect(names({})).toHaveLength(33);
  });
});

describe('sortRocks', () => {
  it('ordena por nombre con reglas del español', () => {
    const sorted = sortRocks([
      { ...seedRocks[0], id: 'z', name: 'Zeolita' },
      { ...seedRocks[0], id: 'o', name: 'Ópalo' },
      { ...seedRocks[0], id: 'a', name: 'arcilla' },
    ]);
    expect(sorted.map((rock) => rock.name)).toEqual(['arcilla', 'Ópalo', 'Zeolita']);
  });
});

describe('paginate', () => {
  const items = Array.from({ length: 33 }, (_, index) => index);

  it('calcula páginas y corta la página pedida', () => {
    const result = paginate(items, 5, PAGE_SIZE);
    expect(result).toEqual({ items: [32], page: 5, pageCount: 5, total: 33 });
  });

  it('acota la página al rango válido', () => {
    expect(paginate(items, 99, PAGE_SIZE).page).toBe(5);
    expect(paginate(items, 0, PAGE_SIZE).page).toBe(1);
    expect(paginate(items, Number.NaN, PAGE_SIZE).page).toBe(1);
  });

  it('una lista vacía tiene una sola página', () => {
    expect(paginate([], 3, PAGE_SIZE)).toEqual({ items: [], page: 1, pageCount: 1, total: 0 });
  });
});

describe('estado en la URL', () => {
  it('descarta valores desconocidos', () => {
    const state = parseRocksUrlState(
      new URLSearchParams('clasificacion=lunar&estado=borrada&pagina=-2'),
    );
    expect(state).toEqual({ ...ALL, page: 1 });
  });

  it('omite los valores por defecto al serializar', () => {
    const params = toRocksSearchParams({ ...ALL, classification: 'ignea', page: 1 });
    expect(params.toString()).toBe('clasificacion=ignea');
  });
});
