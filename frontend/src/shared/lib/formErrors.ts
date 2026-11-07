import type { z } from 'zod';
import { getConflictField, isApiError } from '@/shared/api/ApiError';
import { CONFLICT_MESSAGES } from '@/shared/api/errorMessages';

export type FieldErrors<Field extends string> = Partial<Record<Field, string | undefined>>;

/** Resultado de validar un formulario: el cuerpo listo para la API o los errores por campo. */
export type Validation<Payload, Field extends string> =
  | { ok: true; payload: Payload }
  | { ok: false; errors: FieldErrors<Field> };

/** Primer mensaje de cada campo de un resultado de Zod, listo para mostrar bajo el campo. */
export function collectFieldErrors<Field extends string>(error: z.ZodError): FieldErrors<Field> {
  const errors: Partial<Record<string, string>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && errors[field] === undefined) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

/** Valida un formulario con su esquema; el esquema puede transformar los valores en el cuerpo. */
export function parseForm<Schema extends z.ZodType, Field extends string>(
  schema: Schema,
  values: z.input<Schema>,
): Validation<z.output<Schema>, Field> {
  const parsed = schema.safeParse(values);
  return parsed.success
    ? { ok: true, payload: parsed.data }
    : { ok: false, errors: collectFieldErrors<Field>(parsed.error) };
}

/**
 * Traduce un 409 del backend (`details.field`) al campo del formulario que lo causó, con el
 * mismo texto que usa el resto de la app. `fieldFor` asocia el campo del backend al del form.
 */
export function conflictFieldErrors<Field extends string>(
  error: unknown,
  fieldFor: Partial<Record<string, Field>>,
): FieldErrors<Field> {
  if (!isApiError(error) || error.status !== 409) return {};
  const conflict = getConflictField(error);
  const field = conflict ? fieldFor[conflict] : undefined;
  const message = conflict ? CONFLICT_MESSAGES[conflict] : undefined;
  if (!field || !message) return {};
  const errors: FieldErrors<Field> = {};
  errors[field] = message;
  return errors;
}
