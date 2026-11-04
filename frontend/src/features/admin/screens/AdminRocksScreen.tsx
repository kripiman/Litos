import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { pluralize } from '@/shared/lib/format';
import { categoryLabel } from '@/shared/lib/labels';
import { space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Button } from '@/shared/ui/Button';
import { ListRow } from '@/shared/ui/ListRow';
import { QueryList } from '@/shared/ui/QueryList';
import { AdminNotice } from '../components/AdminNotice';
import { useRocks } from '../queries';

export function AdminRocksScreen({ navigation }: RootScreenProps<'AdminRocks'>): ReactElement {
  const rocks = useRocks();
  const addRock = (): void => navigation.navigate('AdminRockForm', {});

  return (
    <QueryList
      source={rocks}
      items={rocks.data?.items ?? []}
      keyExtractor={(rock) => rock.id}
      separated
      ListHeaderComponent={
        <View style={styles.header}>
          <AdminNotice text="Catálogo de rocas. Incluye las desactivadas, que la app general no muestra." />
          <Button label="Agregar roca" icon="plus" onPress={addRock} />
          {rocks.data ? (
            <AppText variant="small" tone="textMuted">
              {pluralize(rocks.data.total, 'roca en total', 'rocas en total')}
            </AppText>
          ) : null}
        </View>
      }
      renderItem={({ item }) => (
        <ListRow
          icon={item.is_active === false ? 'eye-off-outline' : 'terrain'}
          title={item.name_es}
          subtitle={`${categoryLabel(item.category)}${item.is_active === false ? '. Desactivada' : ''}`}
          onPress={() => navigation.navigate('AdminRockForm', { rockId: item.id })}
          hint="Abre el formulario para editar la roca"
        />
      )}
      loadingLabel="Cargando rocas"
      errorTitle="No pudimos cargar las rocas"
      empty={{
        icon: 'terrain',
        title: 'No hay rocas en el catálogo',
        message: 'Agrega la primera con su foto, categoría y tipo.',
        actionLabel: 'Agregar roca',
        onAction: addRock,
      }}
    />
  );
}

const styles = StyleSheet.create({
  header: { gap: space.sm, marginBottom: space.md },
});
