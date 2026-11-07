import { z } from 'zod';
import { paginationSchema, toPage } from '@/shared/model/pagination';
import { specimenSchema, taxonomyRefSchema } from '@/shared/model/specimen';

/** Las dos clasificaciones de una roca. Coincide con la ruta del backend (`/category`, `/type`). */
export type TaxonomyKind = 'category' | 'type';

export const taxonomySchema = taxonomyRefSchema.extend({ rock_count: z.number() });
export type Taxonomy = z.infer<typeof taxonomySchema>;

/** `/specimen` trae la paginación junto a la lista; aquí se normaliza a `Page`. */
export const specimenPageSchema = paginationSchema
  .extend({ specimens: z.array(specimenSchema) })
  .transform(({ specimens, ...pagination }) => toPage(specimens, pagination));

export interface CatalogFilters {
  q: string;
  categoryId: number | null;
  typeId: number | null;
}
