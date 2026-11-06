import { type ReactElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { TabScreenProps } from '@/app/navigation/types';
import { announce } from '@/shared/a11y/announce';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useLargeText } from '@/shared/hooks/useLargeText';
import { pluralize } from '@/shared/lib/format';
import { taxonomyOptions } from '@/shared/lib/labels';
import { space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { ChoiceChips } from '@/shared/ui/ChoiceChips';
import { QueryList } from '@/shared/ui/QueryList';
import { TextField } from '@/shared/ui/TextField';
import { SpecimenCard } from '../components/SpecimenCard';
import { useSpecimenList, useTaxonomy } from '../queries';
import type { CatalogFilters } from '../schemas';

interface FilterBarProps {
  search: string;
  onSearch: (value: string) => void;
  categoryId: number | null;
  onCategory: (id: number | null) => void;
  typeId: number | null;
  onType: (id: number | null) => void;
  /** "12 rocas encontradas", o `null` mientras no hay resultado. */
  count: string | null;
}

/** Búsqueda y filtros. Vive fuera de la pantalla para que el campo no pierda el foco al escribir. */
function FilterBar({
  search,
  onSearch,
  categoryId,
  onCategory,
  typeId,
  onType,
  count,
}: FilterBarProps): ReactElement {
  const categories = useTaxonomy('category');
  const types = useTaxonomy('type');

  return (
    <View style={styles.filters}>
      <TextField
        label="Buscar en el catálogo"
        value={search}
        onChangeText={onSearch}
        placeholder="Nombre, nombre científico o fórmula"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {categories.isError || types.isError ? (
        <Banner tone="danger" message="No pudimos cargar los filtros de categoría y tipo.">
          <Button
            label="Reintentar filtros"
            variant="secondary"
            onPress={() => {
              void categories.refetch();
              void types.refetch();
            }}
          />
        </Banner>
      ) : (
        <>
          <ChoiceChips
            label="Categoría"
            options={taxonomyOptions(categories.data)}
            selected={categoryId}
            onChange={onCategory}
            allowDeselect
            layout="scroll"
          />
          <ChoiceChips
            label="Tipo"
            options={taxonomyOptions(types.data)}
            selected={typeId}
            onChange={onType}
            allowDeselect
            layout="scroll"
          />
        </>
      )}
      {count !== null ? (
        <AppText variant="small" tone="textMuted">
          {count}
        </AppText>
      ) : null}
    </View>
  );
}

export function CatalogScreen({ navigation }: TabScreenProps<'Catalog'>): ReactElement {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [typeId, setTypeId] = useState<number | null>(null);
  const q = useDebouncedValue(search, 350);
  const filters = useMemo<CatalogFilters>(
    () => ({ q, categoryId, typeId }),
    [q, categoryId, typeId],
  );
  const list = useSpecimenList(filters);
  const hasFilters = search.trim() !== '' || categoryId !== null || typeId !== null;
  // Con texto grande, una tarjeta por fila: dos columnas cortarían los nombres.
  const columns = useLargeText() ? 1 : 2;
  const count = list.isSuccess
    ? pluralize(list.data.total, 'roca encontrada', 'rocas encontradas')
    : null;
  // Mientras llega la búsqueda nueva se muestra el conteo anterior, pero no se lee.
  const freshCount = list.isPlaceholderData ? null : count;

  // Tras cambiar la búsqueda o un filtro se lee cuántas rocas quedaron; al abrir el catálogo, no.
  const announcedFor = useRef(filters);
  useEffect(() => {
    if (freshCount === null || announcedFor.current === filters) return;
    announcedFor.current = filters;
    announce(freshCount);
  }, [freshCount, filters]);

  const openSpecimen = useCallback(
    (specimenId: string, name: string) => navigation.navigate('RockDetail', { specimenId, name }),
    [navigation],
  );

  const clearFilters = (): void => {
    setSearch('');
    setCategoryId(null);
    setTypeId(null);
  };

  return (
    <QueryList
      source={list}
      items={list.data?.items ?? []}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <SpecimenCard specimen={item} onOpen={openSpecimen} />}
      key={`columns-${columns}`}
      numColumns={columns}
      {...(columns > 1 ? { columnWrapperStyle: styles.columns } : {})}
      contentContainerStyle={styles.grid}
      keyboardDismissMode="on-drag"
      ListHeaderComponent={
        <FilterBar
          search={search}
          onSearch={setSearch}
          categoryId={categoryId}
          onCategory={setCategoryId}
          typeId={typeId}
          onType={setTypeId}
          count={count}
        />
      }
      loadingLabel="Cargando el catálogo"
      errorTitle="No pudimos cargar el catálogo"
      empty={
        hasFilters
          ? {
              icon: 'magnify-close',
              title: 'Ninguna roca coincide',
              message: 'Prueba con otro nombre o quita alguno de los filtros.',
              actionLabel: 'Quitar filtros',
              onAction: clearFilters,
            }
          : {
              icon: 'cube-off-outline',
              title: 'El catálogo está vacío',
              message: 'Cuando un administrador agregue rocas, aparecerán aquí.',
            }
      }
    />
  );
}

const styles = StyleSheet.create({
  grid: { gap: space.sm, maxWidth: 720 },
  columns: { gap: space.sm },
  filters: { gap: space.md, marginBottom: space.xs },
});
