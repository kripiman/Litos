import type { CatalogEntry, CollectionItem } from './schemas';

/** Fila de la colección, igual para lo descubierto y para el catálogo completo. */
export interface CollectionRow {
  specimenId: string;
  name: string;
  category: string | null | undefined;
  thumbnail: string | null | undefined;
  /** `null` si la roca aún no se descubre. */
  discoveredAt: string | null;
  occurrences: number;
  favorite: boolean;
}

export function rowFromItem(item: CollectionItem): CollectionRow {
  return {
    specimenId: item.specimen_id,
    name: item.specimen.name_es,
    category: item.specimen.category,
    thumbnail: item.specimen.thumbnail_url,
    discoveredAt: item.discovered_at,
    occurrences: item.occurrences_count,
    favorite: item.is_favorite,
  };
}

export function rowFromCatalogEntry(entry: CatalogEntry): CollectionRow {
  return {
    specimenId: entry.specimen_id,
    name: entry.name_es,
    category: entry.category,
    thumbnail: entry.thumbnail_url,
    discoveredAt: entry.is_discovered ? (entry.discovered_at ?? null) : null,
    occurrences: entry.occurrences_count,
    favorite: entry.is_favorite ?? false,
  };
}
