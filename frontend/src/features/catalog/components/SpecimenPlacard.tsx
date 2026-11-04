import type { ReactElement } from 'react';
import { specimenCategoryLabel, taxonomyLabel } from '@/shared/lib/labels';
import type { Specimen } from '@/shared/model/specimen';
import { Placard } from './Placard';

interface SpecimenPlacardProps {
  specimen: Pick<
    Specimen,
    'name_es' | 'scientific_name' | 'category' | 'category_rel' | 'type_rel'
  >;
  /** Incluye la línea "Tipo: ..." cuando la respuesta trae el tipo. */
  withType?: boolean;
}

/** Ficha de exhibición grande de una roca, igual en el detalle, el resultado y la colección. */
export function SpecimenPlacard({
  specimen,
  withType = false,
}: SpecimenPlacardProps): ReactElement {
  return (
    <Placard
      size="feature"
      name={specimen.name_es}
      scientificName={specimen.scientific_name}
      category={specimenCategoryLabel(specimen)}
      type={withType && specimen.type_rel ? `Tipo: ${taxonomyLabel(specimen.type_rel)}` : null}
    />
  );
}
