import { memo, type ReactElement } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { categoryLabel } from '@/shared/lib/labels';
import type { Specimen } from '@/shared/model/specimen';
import { palette, radius } from '@/shared/theme/tokens';
import { useFocusRing } from '@/shared/ui/useFocusRing';
import { Placard } from './Placard';
import { SpecimenImage } from './SpecimenImage';

interface SpecimenCardProps {
  specimen: Pick<Specimen, 'id' | 'name_es' | 'scientific_name' | 'category' | 'thumbnail_url'>;
  onOpen: (id: string, name: string) => void;
}

function SpecimenCardBase({ specimen, onOpen }: SpecimenCardProps): ReactElement {
  const category = categoryLabel(specimen.category);
  const { focusProps, ringStyle } = useFocusRing();
  return (
    <Pressable
      {...focusProps}
      onPress={() => onOpen(specimen.id, specimen.name_es)}
      accessibilityRole="button"
      accessibilityLabel={`${specimen.name_es}, ${category}`}
      accessibilityHint="Abre la ficha de la roca"
      style={({ pressed }) => [styles.card, pressed && styles.pressed, ringStyle]}
    >
      <SpecimenImage
        path={specimen.thumbnail_url}
        name={specimen.name_es}
        height={128}
        rounded={false}
        decorative
      />
      <Placard
        name={specimen.name_es}
        scientificName={specimen.scientific_name}
        category={category}
      />
    </Pressable>
  );
}

/** Memorizada: la lista del catálogo la vuelve a pintar al cargar cada página. */
export const SpecimenCard = memo(SpecimenCardBase);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    // Con un número impar de rocas, la última no se estira a todo el ancho.
    maxWidth: '50%',
    backgroundColor: palette.vitrine,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.line,
  },
  pressed: { borderColor: palette.amber },
});
