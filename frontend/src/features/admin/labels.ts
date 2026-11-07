import type { TaxonomyKind } from '@/features/catalog';
import { ROLE_LABELS, STATUS_LABELS, userStatusValues } from '@/shared/model/user';
import { assignableRoles, type RecognitionStatus } from './schemas';

export const ROLE_OPTIONS = assignableRoles.map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));
export const STATUS_OPTIONS = userStatusValues.map((status) => ({
  value: status,
  label: STATUS_LABELS[status],
}));

export const RECOGNITION_STATUS_LABELS = {
  completed: 'Completado',
  rejected_non_specimen: 'Rechazado: no era una roca',
  failed: 'Con error',
  processing: 'En proceso',
} as const satisfies Record<RecognitionStatus, string>;

/**
 * Textos de la gestión de tipos y categorías. Son frases completas por clasificación porque
 * "categoría" es femenino y "tipo" masculino: armarlas con un sustantivo rompe la concordancia.
 */
export const TAXONOMY_TEXT = {
  category: {
    title: 'Categorías',
    loading: 'Cargando categorías',
    loadError: 'No pudimos cargar las categorías',
    empty: 'No hay categorías',
    add: 'Agregar categoría',
    create: 'Crear categoría',
    newTitle: 'Nueva categoría',
    editTitle: 'Editar categoría',
    deleteLabel: 'Eliminar categoría',
    deleteRule: 'Solo se puede eliminar una categoría que no tenga rocas asociadas.',
    duplicate: 'Ya existe una categoría con ese nombre.',
  },
  type: {
    title: 'Tipos',
    loading: 'Cargando tipos',
    loadError: 'No pudimos cargar los tipos',
    empty: 'No hay tipos',
    add: 'Agregar tipo',
    create: 'Crear tipo',
    newTitle: 'Nuevo tipo',
    editTitle: 'Editar tipo',
    deleteLabel: 'Eliminar tipo',
    deleteRule: 'Solo se puede eliminar un tipo que no tenga rocas asociadas.',
    duplicate: 'Ya existe un tipo con ese nombre.',
  },
} as const satisfies Record<TaxonomyKind, Record<string, string>>;
