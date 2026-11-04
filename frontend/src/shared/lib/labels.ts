import type { Specimen, TaxonomyRef } from '@/shared/model/specimen';

const CATEGORY_LABELS: Readonly<Record<string, string>> = {
  mineral: 'Mineral',
  igneous_rock: 'Roca ígnea',
  sedimentary_rock: 'Roca sedimentaria',
  metamorphic_rock: 'Roca metamórfica',
};

export const rarityValues = ['common', 'uncommon', 'rare', 'very_rare', 'legendary'] as const;
export type Rarity = (typeof rarityValues)[number];

export const RARITY_LABELS = {
  common: 'Común',
  uncommon: 'Poco común',
  rare: 'Rara',
  very_rare: 'Muy rara',
  legendary: 'Excepcional',
} as const satisfies Record<Rarity, string>;

export function isRarity(value: string | null | undefined): value is Rarity {
  return rarityValues.some((rarity) => rarity === value);
}

/** `igneous_rock` → `Igneous rock`, para nombres que el catálogo aún no traduce. */
export function humanizeKey(key: string): string {
  const spaced = key.replace(/[_-]+/g, ' ').trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/** Nombre visible de una categoría a partir de su nombre interno. */
export function categoryLabel(name: string | null | undefined): string {
  if (!name) return 'Sin categoría';
  return CATEGORY_LABELS[name] ?? humanizeKey(name);
}

/** Nombre visible de un tipo o categoría: su descripción si existe, si no el nombre legible. */
export function taxonomyLabel(
  ref: Pick<TaxonomyRef, 'name' | 'description'> | null | undefined,
): string {
  if (!ref) return 'Sin clasificar';
  const description = ref.description?.trim();
  if (description) return description;
  return CATEGORY_LABELS[ref.name] ?? humanizeKey(ref.name);
}

/** Categoría de una roca: la relación completa si vino en la respuesta, si no su nombre interno. */
export function specimenCategoryLabel(
  specimen: Pick<Specimen, 'category' | 'category_rel'>,
): string {
  return specimen.category_rel
    ? taxonomyLabel(specimen.category_rel)
    : categoryLabel(specimen.category);
}

/** Opciones de chips para elegir un tipo o una categoría. */
export function taxonomyOptions(
  items: readonly Pick<TaxonomyRef, 'id' | 'name' | 'description'>[] | undefined,
): { value: number; label: string }[] {
  return (items ?? []).map((item) => ({ value: item.id, label: taxonomyLabel(item) }));
}

export function rarityLabel(rarity: string | null | undefined): string | null {
  if (!rarity) return null;
  return isRarity(rarity) ? RARITY_LABELS[rarity] : humanizeKey(rarity);
}
