import { z } from 'zod';

export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'aborted' | 'invalid_response';

interface ApiErrorInit {
  kind: ApiErrorKind;
  message: string;
  status?: number;
  code?: string;
  details?: unknown;
}

/** Error normalizado de cualquier llamada al backend. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly code: string | null;
  readonly details: unknown;

  constructor({ kind, message, status, code, details }: ApiErrorInit) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status ?? null;
    this.code = code ?? null;
    this.details = details ?? null;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

const retryDetailsSchema = z.object({ retry_after_seconds: z.number() });
const conflictDetailsSchema = z.object({ field: z.string() });
const rockCountDetailsSchema = z.object({ rock_count: z.number() });

/** Segundos de espera que informa un 429. */
export function getRetryAfterSeconds(error: ApiError): number | null {
  const parsed = retryDetailsSchema.safeParse(error.details);
  return parsed.success ? parsed.data.retry_after_seconds : null;
}

/** Campo repetido que informa un 409 (`email`, `userName`, `name`, `code`...). */
export function getConflictField(error: ApiError): string | null {
  const parsed = conflictDetailsSchema.safeParse(error.details);
  return parsed.success ? parsed.data.field : null;
}

/** Rocas que impiden eliminar un tipo o una categoría. */
export function getBlockingRockCount(error: ApiError): number | null {
  const parsed = rockCountDetailsSchema.safeParse(error.details);
  return parsed.success ? parsed.data.rock_count : null;
}
