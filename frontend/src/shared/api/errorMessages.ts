import { pluralize } from '@/shared/lib/format';
import { GUEST_RECOGNITION_LIMIT } from '@/shared/model/user';
import {
  getBlockingRockCount,
  getConflictField,
  getRetryAfterSeconds,
  isApiError,
} from './ApiError';

/** Texto de cada campo repetido que informa un 409 (`details.field`). */
export const CONFLICT_MESSAGES: Readonly<Record<string, string>> = {
  email: 'Ese correo ya tiene una cuenta. Inicia sesión o usa otro correo.',
  userName: 'Ese nombre de usuario ya está en uso. Prueba con otro.',
  phone: 'Ese teléfono ya está asociado a otra cuenta.',
  scientific_name: 'Ya existe una roca con ese nombre científico.',
  name: 'Ya existe un registro con ese nombre.',
  code: 'Ya existe un logro con ese código.',
  analysis_id: 'Este reconocimiento ya tiene tu evaluación. Puedes editarla.',
};

export function minutesFromSeconds(seconds: number): number {
  return Math.max(1, Math.ceil(seconds / 60));
}

function waitMessage(seconds: number | null, prefix: string): string {
  if (seconds === null) return `${prefix} Intenta de nuevo en unos minutos.`;
  return `${prefix} Intenta de nuevo en ${pluralize(minutesFromSeconds(seconds), 'minuto', 'minutos')}.`;
}

/**
 * Traduce cualquier error a un mensaje en español que dice qué pasó y cómo seguir.
 * El backend responde en inglés, por eso la app no muestra su texto tal cual.
 */
export function describeError(error: unknown): string {
  if (!isApiError(error)) {
    return 'Ocurrió un error inesperado. Intenta de nuevo.';
  }

  switch (error.kind) {
    case 'network':
      return 'No hay conexión con el servidor. Revisa tu red o la dirección del backend e intenta de nuevo.';
    case 'timeout':
      return 'El servidor tardó demasiado en responder. Intenta de nuevo.';
    case 'aborted':
      return 'Cancelaste la operación.';
    case 'invalid_response':
      return 'El servidor respondió con datos que la app no reconoce. Intenta de nuevo más tarde.';
    case 'http':
      break;
  }

  switch (error.code) {
    case 'GUEST_LIMIT_REACHED':
      return `Usaste los ${GUEST_RECOGNITION_LIMIT} reconocimientos de la sesión de invitado. Crea una cuenta para seguir reconociendo rocas sin límite.`;
    case '422_NON_SPECIMEN_IMAGE':
      return 'La imagen no parece una roca ni un mineral. Prueba con una foto más cercana y bien iluminada de la muestra.';
    case 'TOO_MANY_LOGIN_ATTEMPTS':
      return waitMessage(
        getRetryAfterSeconds(error),
        'Demasiados intentos fallidos de inicio de sesión.',
      );
    case 'TOO_MANY_DUPLICATE_ATTEMPTS':
      return waitMessage(
        getRetryAfterSeconds(error),
        'Demasiados intentos con datos que ya están en uso.',
      );
    default:
      break;
  }

  switch (error.status) {
    case 400: {
      const rocks = getBlockingRockCount(error);
      if (rocks !== null) {
        return `No se puede eliminar: todavía hay ${pluralize(rocks, 'roca asociada', 'rocas asociadas')}. Reasigna esas rocas primero.`;
      }
      return 'Hay datos que no cumplen el formato esperado. Revisa el formulario.';
    }
    case 401:
      return 'Tu sesión ya no es válida. Inicia sesión de nuevo.';
    case 403:
      return 'Tu cuenta no tiene permiso para esta acción.';
    case 404:
      return 'No encontramos lo que buscas. Puede que se haya eliminado.';
    case 409: {
      const field = getConflictField(error);
      const known = field ? CONFLICT_MESSAGES[field] : undefined;
      return (
        known ??
        'La acción entra en conflicto con otros datos. Revisa la información e intenta de nuevo.'
      );
    }
    case 413:
      return 'La imagen supera los 8 MB permitidos. Elige una foto más liviana.';
    default:
      return 'El servidor no pudo completar la acción. Intenta de nuevo en un momento.';
  }
}

/** Indica si vale la pena reintentar automáticamente una consulta fallida. */
export function isTransientError(error: unknown): boolean {
  if (!isApiError(error)) return false;
  if (error.kind === 'network' || error.kind === 'timeout') return true;
  return error.kind === 'http' && error.status !== null && error.status >= 500;
}
