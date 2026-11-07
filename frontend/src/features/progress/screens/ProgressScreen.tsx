import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { TabScreenProps } from '@/app/navigation/types';
import { useIsGuest } from '@/features/auth';
import { useRefreshOnFocus } from '@/shared/hooks/useRefreshOnFocus';
import { pluralize } from '@/shared/lib/format';
import { categoryLabel } from '@/shared/lib/labels';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Ledger } from '@/shared/ui/Ledger';
import { ListRow } from '@/shared/ui/ListRow';
import { ProgressMeter } from '@/shared/ui/ProgressMeter';
import { QueryScreen } from '@/shared/ui/QueryBoundary';
import { Screen } from '@/shared/ui/Screen';
import { Section } from '@/shared/ui/Section';
import { ActivityList } from '../components/ActivityList';
import { GuestProgressNotice } from '../components/GuestProgressNotice';
import { useProgress } from '../queries';

export function ProgressScreen({ navigation }: TabScreenProps<'Progress'>): ReactElement {
  const progress = useProgress();
  const isGuest = useIsGuest();
  useRefreshOnFocus(progress.refetch);

  return (
    <QueryScreen
      query={progress}
      loading="Cargando tu progreso"
      errorTitle="No pudimos cargar tu progreso"
    >
      {(data) => {
        const categories = Object.entries(data.categories).sort(([a], [b]) => a.localeCompare(b));
        const achievements = `${data.total_achievements_unlocked} de ${data.total_achievements_available}`;
        return (
          <Screen refreshing={progress.isRefetching} onRefresh={() => void progress.refetch()}>
            {isGuest ? <GuestProgressNotice /> : null}

            <View style={styles.hero}>
              <AppText variant="title" header>
                {`${data.total_discovered} de ${data.total_specimens} rocas del catálogo en ${isGuest ? 'esta sesión' : 'tu colección'}`}
              </AppText>
              <ProgressMeter
                label="Porcentaje del catálogo descubierto"
                value={data.total_discovered}
                max={data.total_specimens}
              />
              <AppText
                variant="small"
                tone="textMuted"
              >{`${data.overall_percentage} % del catálogo descubierto`}</AppText>
            </View>

            <Ledger
              entries={[
                { label: 'Reconocimientos', value: String(data.total_recognitions) },
                { label: 'Rocas distintas', value: String(data.total_discovered) },
                { label: 'Logros obtenidos', value: achievements },
                {
                  label: 'Nivel',
                  value: `${data.experience.level} (${data.experience.experience_points} XP)`,
                },
              ]}
            />

            <Section grouped>
              <ListRow
                icon="terrain"
                title="Colección"
                subtitle={pluralize(
                  data.total_discovered,
                  'roca descubierta',
                  'rocas descubiertas',
                )}
                onPress={() => navigation.navigate('Collection')}
              />
              <ListRow
                icon="trophy-outline"
                title="Logros"
                subtitle={`${achievements} desbloqueados`}
                onPress={() => navigation.navigate('Achievements')}
              />
              <ListRow
                icon="history"
                title="Reconocimientos"
                subtitle={pluralize(data.total_recognitions, 'foto analizada', 'fotos analizadas')}
                onPress={() => navigation.navigate('AnalysisHistory')}
              />
            </Section>

            {categories.length > 0 ? (
              <Section title="Por categoría">
                {categories.map(([name, item]) => (
                  <View key={name} style={styles.category}>
                    <View style={styles.categoryHeader}>
                      <AppText variant="small" style={styles.flex}>
                        {categoryLabel(name)}
                      </AppText>
                      <AppText
                        variant="small"
                        tone="textMuted"
                      >{`${item.discovered} de ${item.total}`}</AppText>
                    </View>
                    <ProgressMeter
                      label={`Rocas de ${categoryLabel(name)} descubiertas`}
                      value={item.discovered}
                      max={item.total}
                      tone="muted"
                    />
                  </View>
                ))}
              </Section>
            ) : null}

            <Section title="Actividad reciente">
              <ActivityList events={data.activity_history} />
            </Section>
          </Screen>
        );
      }}
    </QueryScreen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: space.sm },
  category: {
    gap: space.xxs,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: palette.vitrine,
  },
  categoryHeader: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
