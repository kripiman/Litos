import { pluralize } from '@/shared/lib/format';
import type { IconName } from '@/shared/ui/Icon';
import type { ConditionType } from './schemas';

export const CONDITION_ICONS = {
  FIRST_SCAN: 'camera-outline',
  TOTAL_SCANS: 'counter',
  UNIQUE_SPECIMENS: 'terrain',
  CATEGORY_SPECIMENS: 'shape-outline',
  REFINEMENTS: 'magnify-plus-outline',
  QUIZ_SCORE: 'school-outline',
} as const satisfies Record<ConditionType, IconName>;

export const CONDITION_LABELS = {
  FIRST_SCAN: 'Primer reconocimiento',
  TOTAL_SCANS: 'Cantidad de reconocimientos',
  UNIQUE_SPECIMENS: 'Rocas distintas descubiertas',
  CATEGORY_SPECIMENS: 'Rocas de una categoría',
  REFINEMENTS: 'Reconocimientos refinados',
  QUIZ_SCORE: 'Cuestionarios aprobados',
} as const satisfies Record<ConditionType, string>;

export function conditionIcon(type: ConditionType | null): IconName {
  return type ? CONDITION_ICONS[type] : 'trophy-outline';
}

/** Condición del logro en una frase ("Reconoce 10 rocas"). */
export function conditionSentence(type: ConditionType | null, required: number): string {
  switch (type) {
    case null:
      return `Meta: ${required}`;
    case 'FIRST_SCAN':
      return 'Haz tu primer reconocimiento.';
    case 'TOTAL_SCANS':
      return `Completa ${pluralize(required, 'reconocimiento', 'reconocimientos')}.`;
    case 'UNIQUE_SPECIMENS':
      return `Descubre ${pluralize(required, 'roca distinta', 'rocas distintas')}.`;
    case 'CATEGORY_SPECIMENS':
      return `Descubre ${pluralize(required, 'roca', 'rocas')} de la misma categoría.`;
    case 'REFINEMENTS':
      return `Refina ${pluralize(required, 'reconocimiento', 'reconocimientos')}.`;
    case 'QUIZ_SCORE':
      return `Aprueba ${pluralize(required, 'cuestionario', 'cuestionarios')}.`;
  }
}
