import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { rarityLabel } from '@/shared/lib/labels';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { QueryScreen } from '@/shared/ui/QueryBoundary';
import { Screen } from '@/shared/ui/Screen';
import { Section } from '@/shared/ui/Section';
import { SpecimenImage } from '../components/SpecimenImage';
import { SpecimenPlacard } from '../components/SpecimenPlacard';
import { useSpecimen } from '../queries';
import { storiesOf, type Trait, traitsOf } from '../specimenTraits';

function TraitRow({ label, value }: Trait): ReactElement {
  return (
    <View style={styles.trait} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="small" tone="textMuted" style={styles.traitLabel}>
        {label}
      </AppText>
      <AppText variant="small" style={styles.traitValue}>
        {value}
      </AppText>
    </View>
  );
}

export function RockDetailScreen({ route }: RootScreenProps<'RockDetail'>): ReactElement {
  const specimen = useSpecimen(route.params.specimenId);

  return (
    <QueryScreen
      query={specimen}
      loading="Cargando la ficha de la roca"
      errorTitle="No pudimos abrir esta ficha"
    >
      {(rock) => {
        const rarity = rarityLabel(rock.rarity);
        const traits = traitsOf(rock);
        return (
          <Screen refreshing={specimen.isRefetching} onRefresh={() => void specimen.refetch()}>
            <SpecimenImage
              path={rock.full_image_url ?? rock.thumbnail_url}
              name={rock.name_es}
              height={260}
            />
            <SpecimenPlacard specimen={rock} withType />
            {rarity ? (
              <AppText variant="small" style={styles.rarity}>{`Rareza: ${rarity}`}</AppText>
            ) : null}
            {rock.description ? <AppText>{rock.description}</AppText> : null}
            {traits.length > 0 ? (
              <Section title="Características" grouped>
                {traits.map((trait) => (
                  <TraitRow key={trait.label} {...trait} />
                ))}
              </Section>
            ) : null}
            {storiesOf(rock).map((story) => (
              <Section key={story.label} title={story.label}>
                <AppText>{story.value}</AppText>
              </Section>
            ))}
          </Screen>
        );
      }}
    </QueryScreen>
  );
}

const styles = StyleSheet.create({
  rarity: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: palette.controlBorder,
    borderRadius: radius.sm,
    paddingHorizontal: space.xs,
    paddingVertical: space.xxs,
  },
  trait: {
    flexDirection: 'row',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    backgroundColor: palette.vitrine,
  },
  traitLabel: { width: 128 },
  traitValue: { flex: 1 },
});
