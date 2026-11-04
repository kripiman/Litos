import { type ReactElement, useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { useIsGuest } from '@/features/auth';
import { pluralize } from '@/shared/lib/format';
import { space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { QueryList } from '@/shared/ui/QueryList';
import { SwitchRow } from '@/shared/ui/SwitchRow';
import { type CollectionRow, rowFromCatalogEntry, rowFromItem } from '../collectionRows';
import { CollectionRowItem } from '../components/CollectionRowItem';
import { GuestProgressNotice } from '../components/GuestProgressNotice';
import { useCatalogStatus, useCollection } from '../queries';

export function CollectionScreen({ navigation }: RootScreenProps<'Collection'>): ReactElement {
  const [showLocked, setShowLocked] = useState(false);
  const isGuest = useIsGuest();
  const collection = useCollection();
  const catalog = useCatalogStatus(showLocked);

  const rows: CollectionRow[] = showLocked
    ? (catalog.data ?? []).map(rowFromCatalogEntry)
    : (collection.data ?? []).map(rowFromItem);

  const open = useCallback(
    (row: CollectionRow): void => {
      if (row.discoveredAt !== null)
        navigation.navigate('CollectionItem', { specimenId: row.specimenId, name: row.name });
      else navigation.navigate('RockDetail', { specimenId: row.specimenId, name: row.name });
    },
    [navigation],
  );

  return (
    <QueryList
      source={showLocked ? catalog : collection}
      items={rows}
      keyExtractor={(row) => row.specimenId}
      renderItem={({ item }) => <CollectionRowItem row={item} onOpen={open} />}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.header}>
          {isGuest ? <GuestProgressNotice /> : null}
          {collection.data ? (
            <AppText variant="title" header>
              {pluralize(collection.data.length, 'especie descubierta', 'especies descubiertas')}
            </AppText>
          ) : null}
          <SwitchRow
            label="Mostrar las que faltan"
            description="Incluye las rocas del catálogo que aún no reconoces."
            value={showLocked}
            onValueChange={setShowLocked}
          />
        </View>
      }
      loadingLabel="Cargando tu colección"
      errorTitle="No pudimos cargar tu colección"
      empty={{
        icon: 'terrain',
        title: 'Tu colección está vacía',
        message: 'Cada roca que reconozcas se agrega sola, con la fecha de su primer hallazgo.',
        actionLabel: 'Reconocer una roca',
        onAction: () => navigation.popTo('Tabs', { screen: 'Recognize' }),
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  header: { gap: space.sm, marginBottom: space.xs },
});
