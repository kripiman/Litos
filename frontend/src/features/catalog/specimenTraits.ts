import { formatHardness } from '@/shared/lib/format';
import type { Specimen } from '@/shared/model/specimen';

export interface Trait {
  label: string;
  value: string;
}

function magnetismText(magnetism: Specimen['magnetism']): string | null {
  if (magnetism == null) return null;
  return magnetism ? 'Sí, la atrae un imán' : 'No es magnética';
}

/** Características principales de una roca que tienen dato; las vacías no se muestran. */
export function traitsOf(specimen: Specimen): Trait[] {
  const candidates: [string, string | null | undefined][] = [
    ['Dureza', formatHardness(specimen.mohs_hardness_min, specimen.mohs_hardness_max)],
    ['Brillo', specimen.luster],
    ['Color', specimen.color_description],
    ['Raya', specimen.streak_color],
    ['Sistema cristalino o textura', specimen.crystal_system],
    ['Exfoliación', specimen.cleavage],
    ['Fractura', specimen.fracture],
    ['Magnetismo', magnetismText(specimen.magnetism)],
    [
      'Densidad relativa',
      specimen.specific_gravity == null ? null : String(specimen.specific_gravity),
    ],
    ['Fórmula o composición', specimen.chemical_formula ?? specimen.composition],
  ];
  return candidates
    .filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].trim() !== '',
    )
    .map(([label, value]) => ({ label, value }));
}

/** Textos largos de la ficha, en el orden en que se leen. */
export function storiesOf(specimen: Specimen): Trait[] {
  const candidates: [string, string | null | undefined][] = [
    ['Cómo reconocerla', specimen.identification_tips],
    ['Dónde se forma', specimen.environment],
    ['Usos', specimen.common_uses],
  ];
  return candidates
    .filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].trim() !== '',
    )
    .map(([label, value]) => ({ label, value }));
}
