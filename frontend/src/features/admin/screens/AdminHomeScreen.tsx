import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { TabScreenProps } from '@/app/navigation/types';
import { useRefreshOnFocus } from '@/shared/hooks/useRefreshOnFocus';
import { formatPercent, pluralize } from '@/shared/lib/format';
import { space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Ledger } from '@/shared/ui/Ledger';
import { ListRow } from '@/shared/ui/ListRow';
import { ProgressMeter } from '@/shared/ui/ProgressMeter';
import { QueryBoundary } from '@/shared/ui/QueryBoundary';
import { Screen } from '@/shared/ui/Screen';
import { Section } from '@/shared/ui/Section';
import { AdminNotice } from '../components/AdminNotice';
import { useStats } from '../queries';
import type { Stats } from '../schemas';

function statsEntries(stats: Stats): { label: string; value: string }[] {
  const { feedback } = stats;
  return [
    { label: 'Cuentas registradas', value: String(stats.total_registered_users) },
    {
      label: 'Activas / suspendidas / bloqueadas',
      value: `${stats.active_registered_users} / ${stats.suspended_users} / ${stats.banned_users}`,
    },
    { label: 'Sesiones de invitado', value: String(stats.guest_sessions) },
    { label: 'Reconocimientos', value: String(stats.total_recognitions) },
    { label: 'Rocas en el catálogo', value: String(stats.catalog_size) },
    {
      label: 'Logros activos',
      value: `${stats.achievements.active} de ${stats.achievements.defined}`,
    },
    {
      label: 'Aciertos según el feedback',
      value:
        feedback.accuracy_rate === null
          ? 'Sin evaluaciones'
          : `${formatPercent(feedback.accuracy_rate)} de ${pluralize(feedback.total, 'evaluación', 'evaluaciones')}`,
    },
  ];
}

export function AdminHomeScreen({ navigation }: TabScreenProps<'Admin'>): ReactElement {
  const stats = useStats();
  useRefreshOnFocus(stats.refetch);

  return (
    <Screen refreshing={stats.isRefetching} onRefresh={() => void stats.refetch()}>
      <AdminNotice text="Administración. Los cambios aquí afectan a todas las personas que usan Litos." />

      <Section title="Gestionar" grouped>
        <ListRow
          icon="account-multiple-outline"
          title="Usuarios"
          subtitle="Roles y estado de las cuentas"
          onPress={() => navigation.navigate('AdminUsers')}
        />
        <ListRow
          icon="terrain"
          title="Rocas"
          subtitle="Crear, editar y desactivar"
          onPress={() => navigation.navigate('AdminRocks')}
        />
        <ListRow
          icon="shape-outline"
          title="Categorías"
          onPress={() => navigation.navigate('AdminTaxonomy', { kind: 'category' })}
        />
        <ListRow
          icon="flask-outline"
          title="Tipos"
          onPress={() => navigation.navigate('AdminTaxonomy', { kind: 'type' })}
        />
        <ListRow
          icon="trophy-outline"
          title="Logros"
          subtitle="Reglas de desbloqueo"
          onPress={() => navigation.navigate('AdminAchievements')}
        />
      </Section>

      <Section title="Supervisar" grouped>
        <ListRow
          icon="magnify-scan"
          title="Reconocimientos"
          subtitle="Historial de todas las cuentas"
          onPress={() => navigation.navigate('AdminRecognitions')}
        />
        <ListRow
          icon="message-draw"
          title="Retroalimentación"
          subtitle="Evaluaciones de los resultados"
          onPress={() => navigation.navigate('AdminFeedback')}
        />
      </Section>

      <QueryBoundary
        query={stats}
        loading="Cargando estadísticas"
        errorTitle="No pudimos cargar las estadísticas"
      >
        {(data) => (
          <>
            <Section title="Estado de la plataforma">
              <Ledger entries={statsEntries(data)} />
            </Section>
            {data.most_recognized_rocks.length > 0 ? (
              <Section title="Rocas más reconocidas">
                {data.most_recognized_rocks.map((rock) => (
                  <View key={rock.specimen_id} style={styles.top}>
                    <View style={styles.line}>
                      <AppText style={styles.flex}>{rock.name_es}</AppText>
                      <AppText tone="textMuted">
                        {pluralize(rock.recognitions, 'vez', 'veces')}
                      </AppText>
                    </View>
                    <ProgressMeter
                      label={`Porcentaje de reconocimientos de ${rock.name_es}`}
                      value={rock.percentage}
                      max={100}
                      tone="muted"
                    />
                  </View>
                ))}
              </Section>
            ) : null}
          </>
        )}
      </QueryBoundary>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { gap: space.xxs },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
});
