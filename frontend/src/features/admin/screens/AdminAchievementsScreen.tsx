import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { conditionSentence } from '@/features/progress';
import { pluralize } from '@/shared/lib/format';
import { space } from '@/shared/theme/tokens';
import { Button } from '@/shared/ui/Button';
import { ListRow } from '@/shared/ui/ListRow';
import { QueryList } from '@/shared/ui/QueryList';
import { AdminNotice } from '../components/AdminNotice';
import { useAdminAchievements } from '../queries';

export function AdminAchievementsScreen({
  navigation,
}: RootScreenProps<'AdminAchievements'>): ReactElement {
  const achievements = useAdminAchievements();
  const create = (): void => navigation.navigate('AdminAchievementForm', {});

  return (
    <QueryList
      source={achievements}
      items={achievements.data ?? []}
      keyExtractor={(item) => item.id}
      separated
      ListHeaderComponent={
        <View style={styles.header}>
          <AdminNotice text="Los logros se otorgan solos cuando alguien cumple su regla. Desactivar uno conserva quién ya lo obtuvo." />
          <Button label="Crear logro" icon="plus" onPress={create} />
        </View>
      }
      renderItem={({ item }) => (
        <ListRow
          icon={item.is_active ? 'trophy-outline' : 'eye-off-outline'}
          title={item.title}
          subtitle={[
            conditionSentence(item.condition_type, item.required_count),
            item.is_active ? null : 'Desactivado.',
            `${pluralize(item.times_unlocked ?? 0, 'persona lo obtuvo', 'personas lo obtuvieron')}.`,
          ]
            .filter(Boolean)
            .join(' ')}
          onPress={() => navigation.navigate('AdminAchievementForm', { achievementId: item.id })}
        />
      )}
      loadingLabel="Cargando logros"
      errorTitle="No pudimos cargar los logros"
      empty={{
        icon: 'trophy-outline',
        title: 'No hay logros',
        message: 'Crea el primero y define la regla que lo desbloquea.',
        actionLabel: 'Crear logro',
        onAction: create,
      }}
    />
  );
}

const styles = StyleSheet.create({
  header: { gap: space.sm, marginBottom: space.md },
});
