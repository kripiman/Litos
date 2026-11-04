import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { useIsGuest } from '@/features/auth';
import { space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { QueryList } from '@/shared/ui/QueryList';
import { SegmentedTabs } from '@/shared/ui/SegmentedTabs';
import { AchievementRow } from '../components/AchievementRow';
import { GuestProgressNotice } from '../components/GuestProgressNotice';
import { useAchievements, useProgress } from '../queries';
import type { AchievementFilter } from '../schemas';

const SEGMENTS = [
  { value: 'all', label: 'Todos' },
  { value: 'unlocked', label: 'Desbloqueados' },
  { value: 'locked', label: 'Bloqueados' },
] as const satisfies readonly { value: AchievementFilter; label: string }[];

const EMPTY_TEXT = {
  all: {
    title: 'No hay logros activos',
    message: 'Cuando un administrador active logros, aparecerán aquí.',
  },
  unlocked: {
    title: 'Aún no desbloqueas logros',
    message:
      'Tu primer reconocimiento ya desbloquea uno. Revisa la pestaña Bloqueados para ver qué falta.',
  },
  locked: { title: 'Desbloqueaste todos los logros', message: 'No queda ninguno pendiente.' },
} as const satisfies Record<AchievementFilter, { title: string; message: string }>;

export function AchievementsScreen(_props: RootScreenProps<'Achievements'>): ReactElement {
  const [filter, setFilter] = useState<AchievementFilter>('all');
  const achievements = useAchievements(filter);
  const progress = useProgress();
  const isGuest = useIsGuest();

  return (
    <QueryList
      source={achievements}
      items={achievements.data ?? []}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <AchievementRow achievement={item} />}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.header}>
          {isGuest ? <GuestProgressNotice /> : null}
          {progress.data ? (
            <AppText variant="title" header>
              {`${progress.data.total_achievements_unlocked} de ${progress.data.total_achievements_available} logros obtenidos`}
            </AppText>
          ) : null}
          <SegmentedTabs
            label="Filtrar logros"
            segments={SEGMENTS}
            value={filter}
            onChange={setFilter}
          />
        </View>
      }
      loadingLabel="Cargando logros"
      errorTitle="No pudimos cargar los logros"
      empty={{ icon: 'trophy-outline', ...EMPTY_TEXT[filter] }}
    />
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  header: { gap: space.md, marginBottom: space.xs },
});
