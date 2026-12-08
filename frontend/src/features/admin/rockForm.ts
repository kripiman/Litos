import { z } from 'zod';
import { collectFieldErrors, type FieldErrors, type Validation } from '@/shared/lib/formErrors';
import { isRarity, type Rarity, rarityValues } from '@/shared/lib/labels';
import type { Specimen } from '@/shared/model/specimen';
import type { RockPayload } from './api';

export interface RockFormState {
  name: string;
  scientificName: string;
  description: string;
  categoryId: number | null;
  typeId: number | null;
  rarity: Rarity | null;
  hardnessMin: string;
  hardnessMax: string;
  luster: string;
  color: string;
  streak: string;
  formula: string;
  magnetism: boolean;
  isActive: boolean;
}

export type RockFormField = keyof RockFormState | 'image';

/** Campos de texto libre que se pueden vaciar (al editar se envían como `null`). */
const OPTIONAL_TEXT_FIELDS = [
  ['luster', 'luster'],
  ['color', 'color_description'],
  ['streak', 'streak_color'],
  ['formula', 'chemical_formula'],
] as const satisfies readonly (readonly [keyof RockFormState, keyof RockPayload])[];

const MOHS = /^\d+(\.\d+)?$/;
const mohsMessage = 'Usa un número entre 1 y 10.';
const isMohs = (value: string): boolean =>
  MOHS.test(value) && Number(value) >= 1 && Number(value) <= 10;

function formSchema(isNew: boolean) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, 'Escribe el nombre de la roca.')
        .max(150, 'Máximo 150 caracteres.'),
      scientificName: z
        .string()
        .trim()
        .max(150, 'Máximo 150 caracteres.')
        .refine(
          (value) => isNew || value !== '',
          'El nombre científico no se puede dejar vacío al editar.',
        ),
      description: z
        .string()
        .trim()
        .min(1, 'Escribe una descripción.')
        .max(5000, 'Máximo 5000 caracteres.'),
      categoryId: z.number({ message: 'Elige una categoría.' }),
      typeId: z.number({ message: 'Elige un tipo.' }),
      rarity: z.enum(rarityValues, 'Elige una rareza.'),
      // La dureza es obligatoria: sin ella el backend guardaría 1 en la escala de Mohs.
      hardnessMin: z
        .string()
        .trim()
        .refine(isMohs, 'Escribe la dureza mínima: un número entre 1 y 10.'),
      hardnessMax: z
        .string()
        .trim()
        .refine((value) => value === '' || isMohs(value), mohsMessage),
    })
    .refine(
      (form) => form.hardnessMax === '' || Number(form.hardnessMin) <= Number(form.hardnessMax),
      {
        path: ['hardnessMax'],
        message: 'La dureza máxima no puede ser menor que la mínima.',
      },
    );
}

export function rockFormFrom(rock: Specimen | undefined): RockFormState {
  return {
    name: rock?.name_es ?? '',
    scientificName: rock?.scientific_name ?? '',
    description: rock?.description ?? '',
    categoryId: rock?.category_id ?? null,
    typeId: rock?.type_id ?? null,
    rarity: rock === undefined ? 'common' : isRarity(rock.rarity) ? rock.rarity : null,
    hardnessMin: rock?.mohs_hardness_min == null ? '' : String(rock.mohs_hardness_min),
    hardnessMax: rock?.mohs_hardness_max == null ? '' : String(rock.mohs_hardness_max),
    luster: rock?.luster ?? '',
    color: rock?.color_description ?? '',
    streak: rock?.streak_color ?? '',
    formula: rock?.chemical_formula ?? '',
    magnetism: rock?.magnetism ?? false,
    isActive: rock?.is_active ?? true,
  };
}

/**
 * Valida el formulario y arma el cuerpo de `/rock`. Una roca nueva exige foto. Al editar, un
 * texto opcional vacío se envía como `null` para que el servidor lo borre de verdad.
 */
export function validateRockForm(
  form: RockFormState,
  options: { isNew: boolean; hasImage: boolean },
): Validation<RockPayload, RockFormField> {
  const parsed = formSchema(options.isNew).safeParse(form);
  const errors: FieldErrors<RockFormField> = parsed.success ? {} : collectFieldErrors(parsed.error);
  if (options.isNew && !options.hasImage) errors.image = 'Agrega una foto de la roca.';
  if (!parsed.success || Object.keys(errors).length > 0) return { ok: false, errors };

  const data = parsed.data;
  const min = Number(data.hardnessMin);
  const payload: RockPayload = {
    name_es: data.name,
    description: data.description,
    category_id: data.categoryId,
    type_id: data.typeId,
    rarity: data.rarity,
    mohs_hardness_min: min,
    mohs_hardness_max: data.hardnessMax === '' ? min : Number(data.hardnessMax),
    magnetism: form.magnetism,
  };
  if (data.scientificName !== '') payload.scientific_name = data.scientificName;
  for (const [field, key] of OPTIONAL_TEXT_FIELDS) {
    const value = form[field].trim();
    if (value !== '') payload[key] = value;
    else if (!options.isNew) payload[key] = null;
  }
  if (!options.isNew) payload.is_active = form.isActive;
  return { ok: true, payload };
}
