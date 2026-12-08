import { z } from 'zod';

export const EMAIL_MAX = 254;
export const COMMENT_MAX = 500;

export const DELETION_REASONS = [
  'Ya no uso la app',
  'Me preocupa mi privacidad',
  'Encontré otra app',
  'Problemas con el reconocimiento',
  'Otro',
] as const;

export const deletionRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Escribe el correo de tu cuenta.')
    .max(EMAIL_MAX, `El correo puede tener hasta ${EMAIL_MAX} caracteres.`)
    .pipe(z.email('Escribe un correo válido, por ejemplo tu@correo.cl.')),
  reason: z.enum(DELETION_REASONS, 'Elige un motivo de la lista.').optional(),
  comment: z
    .string()
    .trim()
    .max(COMMENT_MAX, `El comentario puede tener hasta ${COMMENT_MAX} caracteres.`),
  confirmed: z.literal(true, 'Marca la casilla para confirmar que entiendes las consecuencias.'),
});

export type DeletionRequestInput = z.input<typeof deletionRequestSchema>;
export type DeletionRequest = z.output<typeof deletionRequestSchema>;
