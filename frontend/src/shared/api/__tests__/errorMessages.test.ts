import { describe, expect, it } from '@jest/globals';
import { GUEST_RECOGNITION_LIMIT } from '@/shared/model/user';
import { ApiError } from '../ApiError';
import { describeError, isTransientError, minutesFromSeconds } from '../errorMessages';

const httpError = (status: number, code: string, details: unknown = null): ApiError =>
  new ApiError({ kind: 'http', status, code, message: 'backend message', details });

describe('describeError', () => {
  it('explica el límite de invitado y ofrece la salida', () => {
    const message = describeError(httpError(403, 'GUEST_LIMIT_REACHED'));
    expect(message).toContain(String(GUEST_RECOGNITION_LIMIT));
    expect(message).toContain('Crea una cuenta');
  });

  it('indica cuántos minutos esperar tras demasiados intentos de login', () => {
    const message = describeError(
      httpError(429, 'TOO_MANY_LOGIN_ATTEMPTS', { retry_after_seconds: 600 }),
    );
    expect(message).toContain('10 minutos');
  });

  it('nombra el campo repetido en un 409', () => {
    expect(describeError(httpError(409, '409_CONFLICT', { field: 'email' }))).toContain('correo');
  });

  it('explica por qué no se puede borrar una categoría con rocas', () => {
    const message = describeError(httpError(400, '400_VALIDATION_ERROR', { rock_count: 3 }));
    expect(message).toContain('3 rocas asociadas');
  });

  it('nunca muestra el texto en inglés del backend', () => {
    expect(describeError(httpError(500, '500_INTERNAL_SERVER_ERROR'))).not.toContain(
      'backend message',
    );
  });

  it('da un mensaje genérico para errores desconocidos', () => {
    expect(describeError(new Error('x'))).toBe('Ocurrió un error inesperado. Intenta de nuevo.');
  });
});

describe('isTransientError', () => {
  it('reintenta errores de red y del servidor, no los 4xx', () => {
    expect(isTransientError(new ApiError({ kind: 'network', message: '' }))).toBe(true);
    expect(isTransientError(httpError(503, 'x'))).toBe(true);
    expect(isTransientError(httpError(404, 'x'))).toBe(false);
  });
});

it('redondea los segundos de espera hacia arriba, con mínimo un minuto', () => {
  expect(minutesFromSeconds(1)).toBe(1);
  expect(minutesFromSeconds(61)).toBe(2);
});
