import { z } from 'zod';

export const paginationSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  total_pages: z.number(),
});

export type Pagination = z.infer<typeof paginationSchema>;

/**
 * Página ya normalizada. El backend pagina con dos formatos (`/specimen` trae los campos de
 * paginación junto a la lista; el resto los anida en `pagination`); los esquemas convierten
 * ambos a esta forma para que las consultas y las listas no los distingan.
 */
export interface Page<Item> {
  items: Item[];
  total: number;
  nextPage: number | undefined;
}

export function toPage<Item>(items: Item[], pagination: Pagination): Page<Item> {
  return {
    items,
    total: pagination.total,
    nextPage: pagination.page < pagination.total_pages ? pagination.page + 1 : undefined,
  };
}
