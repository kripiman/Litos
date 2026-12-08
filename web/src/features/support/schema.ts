import { z } from 'zod';

export const LIMITS = {
  name: { min: 2, max: 80 },
  email: { max: 254 },
  subject: { min: 4, max: 120 },
  message: { min: 20, max: 2000 },
} as const;

export const supportRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Escribe tu nombre.')
    .min(LIMITS.name.min, `El nombre debe tener al menos ${LIMITS.name.min} caracteres.`)
    .max(LIMITS.name.max, `El nombre puede tener hasta ${LIMITS.name.max} caracteres.`),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Escribe tu correo.')
    .max(LIMITS.email.max, `El correo puede tener hasta ${LIMITS.email.max} caracteres.`)
    .pipe(z.email('Escribe un correo válido, por ejemplo tu@correo.cl.')),
  subject: z
    .string()
    .trim()
    .min(1, 'Escribe el asunto.')
    .min(LIMITS.subject.min, `El asunto debe tener al menos ${LIMITS.subject.min} caracteres.`)
    .max(LIMITS.subject.max, `El asunto puede tener hasta ${LIMITS.subject.max} caracteres.`),
  message: z
    .string()
    .trim()
    .min(1, 'Describe tu consulta.')
    .min(LIMITS.message.min, `La descripción debe tener al menos ${LIMITS.message.min} caracteres.`)
    .max(LIMITS.message.max, `La descripción puede tener hasta ${LIMITS.message.max} caracteres.`),
});

export type SupportRequestInput = z.input<typeof supportRequestSchema>;
export type SupportRequest = z.output<typeof supportRequestSchema>;
