import { z } from 'zod';

const text = z.string().nullish();
const numeric = z.number().nullish();

export const taxonomyRefSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullish(),
});

export type TaxonomyRef = z.infer<typeof taxonomyRefSchema>;

export const specimenSchema = z.object({
  id: z.string(),
  catalog_index: numeric,
  category_id: numeric,
  type_id: numeric,
  name_es: z.string(),
  name_en: text,
  scientific_name: text,
  category: text,
  rarity: text,
  mohs_hardness_min: numeric,
  mohs_hardness_max: numeric,
  streak_color: text,
  luster: text,
  color_description: text,
  crystal_system: text,
  cleavage: text,
  fracture: text,
  magnetism: z.boolean().nullish(),
  specific_gravity: numeric,
  composition: text,
  chemical_formula: text,
  environment: text,
  common_uses: text,
  description: text,
  identification_tips: text,
  thumbnail_url: text,
  full_image_url: text,
  is_active: z.boolean().optional(),
  category_rel: taxonomyRefSchema.nullish(),
  type_rel: taxonomyRefSchema.nullish(),
});

export type Specimen = z.infer<typeof specimenSchema>;

/** Versión reducida que aparece dentro de otros registros. */
export const specimenSummarySchema = z.object({
  id: z.string(),
  name_es: z.string(),
  name_en: text,
  category: text,
  thumbnail_url: text,
});

export type SpecimenSummary = z.infer<typeof specimenSummarySchema>;
