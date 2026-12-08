import type { Classification } from '@/features/catalog/rock';

/** Separador de miles chileno también en números de cuatro cifras, igual que CountUp. */
export function formatCount(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function percentOf(part: number, total: number): string {
  return total === 0 ? '0 %' : `${Math.round((part / total) * 100)} %`;
}

export const CLASSIFICATION_PLURALS: Record<Classification, string> = {
  ignea: 'Ígneas',
  sedimentaria: 'Sedimentarias',
  metamorfica: 'Metamórficas',
};

export const CLASSIFICATION_COLORS: Record<Classification, string> = {
  ignea: 'var(--chart-1)',
  sedimentaria: 'var(--chart-2)',
  metamorfica: 'var(--chart-3)',
};
