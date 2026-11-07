import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { useTaxonomy } from '@/features/catalog';
import { pluralize } from '@/shared/lib/format';
import { taxonomyLabel } from '@/shared/lib/labels';
import { space } from '@/shared/theme/tokens';
import { Button } from '@/shared/ui/Button';
import { ListRow } from '@/shared/ui/ListRow';
import { QueryList } from '@/shared/ui/QueryList';
import { AdminNotice } from '../components/AdminNotice';
import { TAXONOMY_TEXT } from '../labels';

export function AdminTaxonomyScreen({
  navigation,
  route,
}: RootScreenProps<'AdminTaxonomy'>): ReactElement {
  const { kind } = route.params;
  const list = useTaxonomy(kind);
  const text = TAXONOMY_TEXT[kind];
  const add = (): void => navigation.navigate('AdminTaxonomyForm', { kind });

  return (
    <QueryList
      source={list}
      items={list.data ?? []}
      keyExtractor={(item) => String(item.id)}
      separated
      ListHeaderComponent={
        <View style={styles.header}>
          <AdminNotice text={text.deleteRule} />
          <Button label={text.add} icon="plus" onPress={add} />
        </View>
      }
      renderItem={({ item }) => (
        <ListRow
          title={taxonomyLabel(item)}
          subtitle={`Nombre interno: ${item.name}. ${pluralize(item.rock_count, 'roca activa', 'rocas activas')}`}
          onPress={() => navigation.navigate('AdminTaxonomyForm', { kind, id: item.id })}
        />
      )}
      loadingLabel={text.loading}
      errorTitle={text.loadError}
      empty={{
        icon: 'shape-outline',
        title: text.empty,
        message: 'Toda roca necesita una categoría y un tipo. Crea el primer registro.',
        actionLabel: text.add,
        onAction: add,
      }}
    />
  );
}

const styles = StyleSheet.create({
  header: { gap: space.sm, marginBottom: space.md },
});
