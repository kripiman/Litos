import {
  CLASSIFICATION_LABELS,
  CLASSIFICATIONS,
  type Classification,
  type Rock,
} from '@/features/catalog/rock';
import type { MonthlyUsers } from './demo-data';

export type CatalogTotals = { total: number; active: number; inactive: number };

export function catalogTotals(rocks: readonly Rock[]): CatalogTotals {
  const active = rocks.filter((rock) => rock.status === 'activa').length;
  return { total: rocks.length, active, inactive: rocks.length - active };
}

export type ClassificationSlice = { classification: Classification; label: string; count: number };

export function countByClassification(rocks: readonly Rock[]): ClassificationSlice[] {
  return CLASSIFICATIONS.map((classification) => ({
    classification,
    label: CLASSIFICATION_LABELS[classification],
    count: rocks.filter((rock) => rock.classification === classification).length,
  }));
}

export type DiscoveredRock = {
  id: string;
  name: string;
  classification: Classification;
  count: number;
};

/** Solo cuenta rocas que siguen en el catálogo: al eliminar una, sale del gráfico. */
export function topDiscovered(
  rocks: readonly Rock[],
  discoveries: Readonly<Record<string, number>>,
  limit: number,
): DiscoveredRock[] {
  return rocks
    .map((rock) => ({
      id: rock.id,
      name: rock.name,
      classification: rock.classification,
      count: discoveries[rock.id] ?? 0,
    }))
    .filter((rock) => rock.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'))
    .slice(0, limit);
}

export function totalDiscoveries(
  rocks: readonly Rock[],
  discoveries: Readonly<Record<string, number>>,
): number {
  return rocks.reduce((sum, rock) => sum + (discoveries[rock.id] ?? 0), 0);
}

export function totalUsers(months: readonly MonthlyUsers[]): number {
  return months.reduce((sum, month) => sum + month.newUsers, 0);
}

const MONTH_FORMAT = new Intl.DateTimeFormat('es-CL', {
  month: 'short',
  year: '2-digit',
  timeZone: 'UTC',
});

export function monthLabel(month: string): string {
  return MONTH_FORMAT.format(new Date(`${month}-01T00:00:00Z`)).replace('.', '');
}
