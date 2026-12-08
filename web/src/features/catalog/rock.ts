import { z } from 'zod';

export const CLASSIFICATIONS = ['ignea', 'sedimentaria', 'metamorfica'] as const;
export type Classification = (typeof CLASSIFICATIONS)[number];

export const CLASSIFICATION_LABELS: Record<Classification, string> = {
  ignea: 'Ígnea',
  sedimentaria: 'Sedimentaria',
  metamorfica: 'Metamórfica',
};

export const ROCK_STATUSES = ['activa', 'inactiva'] as const;
export type RockStatus = (typeof ROCK_STATUSES)[number];

export const STATUS_LABELS: Record<RockStatus, string> = {
  activa: 'Activa',
  inactiva: 'Inactiva',
};

function text(field: string, min: number, max: number) {
  return z
    .string({ error: `Ingresa ${field}.` })
    .trim()
    .min(min, `${capitalize(field)} debe tener al menos ${min} caracteres.`)
    .max(max, `${capitalize(field)} admite hasta ${max} caracteres.`);
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const LOCAL_IMAGE = /^\/rocks\/[a-z0-9-]+\.(webp|png|jpe?g|avif)$/;

const imageRef = z
  .string({ error: 'Ingresa la imagen.' })
  .trim()
  .refine(
    (value) => LOCAL_IMAGE.test(value) || isHttpsUrl(value),
    'Usa una URL https o una imagen del sitio como /rocks/granito.webp.',
  );

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export const rockDraftSchema = z.object({
  name: text('el nombre', 2, 60),
  classification: z.enum(CLASSIFICATIONS, { error: 'Elige una clasificación.' }),
  description: text('la descripción', 20, 600),
  composition: text('la composición', 3, 200),
  color: text('el color', 3, 100),
  texture: text('la textura', 3, 200),
  formation: text('la formación', 20, 600),
  image: imageRef,
  status: z.enum(ROCK_STATUSES, { error: 'Elige un estado.' }),
});

export type RockDraft = z.infer<typeof rockDraftSchema>;

export const rockSchema = rockDraftSchema.extend({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  registeredAt: z.iso.date(),
});

export type Rock = z.infer<typeof rockSchema>;

export const rockListSchema = z.array(rockSchema).superRefine((rocks, ctx) => {
  const seen = new Set<string>();
  for (const [index, rock] of rocks.entries()) {
    if (seen.has(rock.id)) {
      ctx.addIssue({ code: 'custom', message: `ID repetido: ${rock.id}`, path: [index, 'id'] });
    }
    seen.add(rock.id);
  }
});
