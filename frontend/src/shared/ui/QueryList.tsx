import type { UseInfiniteQueryResult, UseQueryResult } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { ActivityIndicator, FlatList, type FlatListProps, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette, space } from '@/shared/theme/tokens';
import { appRefreshControl } from './AppRefreshControl';
import { EmptyState, type EmptyStateProps, ErrorState, LoadingState } from './StateViews';

/** Lo que la lista necesita de una consulta, simple o paginada. */
type ListSource = Pick<
  UseQueryResult<unknown>,
  'isPending' | 'isError' | 'error' | 'isRefetching' | 'refetch'
> &
  Partial<
    Pick<UseInfiniteQueryResult<unknown>, 'hasNextPage' | 'isFetchingNextPage' | 'fetchNextPage'>
  >;

interface QueryListProps<Item>
  extends Omit<
    FlatListProps<Item>,
    'data' | 'ListEmptyComponent' | 'refreshControl' | 'onEndReached'
  > {
  source: ListSource;
  items: readonly Item[];
  /** Qué se está cargando ("Cargando tus reconocimientos"). */
  loadingLabel: string;
  /** Qué no se pudo cargar ("No pudimos cargar tus reconocimientos"). */
  errorTitle: string;
  empty: EmptyStateProps;
  /** Filas separadas por una línea fina, como una lista de ajustes. */
  separated?: boolean;
}

function Separator(): ReactElement {
  return <View style={styles.separator} />;
}

/**
 * Lista de datos del servidor con sus estados de carga, vacío y error, "desliza para
 * actualizar" y carga de la página siguiente al llegar al final.
 */
export function QueryList<Item>({
  source,
  items,
  loadingLabel,
  errorTitle,
  empty,
  separated = false,
  contentContainerStyle,
  ...list
}: QueryListProps<Item>): ReactElement {
  const fetchingMore = source.isFetchingNextPage ?? false;

  let emptyContent: ReactElement;
  if (source.isPending) {
    emptyContent = <LoadingState label={loadingLabel} />;
  } else if (source.isError) {
    emptyContent = (
      <ErrorState
        title={errorTitle}
        error={source.error}
        onRetry={() => void source.refetch()}
        retrying={source.isRefetching}
      />
    );
  } else {
    emptyContent = <EmptyState {...empty} />;
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.safe}>
      <FlatList
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        {...list}
        data={source.isError ? [] : items}
        contentContainerStyle={[styles.content, contentContainerStyle]}
        ItemSeparatorComponent={separated ? Separator : undefined}
        ListEmptyComponent={emptyContent}
        ListFooterComponent={
          fetchingMore ? (
            <ActivityIndicator
              color={palette.amber}
              style={styles.footer}
              accessibilityLabel="Cargando más"
            />
          ) : undefined
        }
        onEndReached={() => {
          if (source.hasNextPage && !fetchingMore) void source.fetchNextPage?.();
        }}
        onEndReachedThreshold={0.4}
        refreshControl={appRefreshControl(
          source.isRefetching && !fetchingMore,
          () => void source.refetch(),
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.wall },
  content: {
    padding: space.md,
    paddingBottom: space.xxl,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: palette.line },
  footer: { marginVertical: space.lg },
});
