import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactElement, ReactNode } from 'react';
import { Screen } from './Screen';
import { ErrorState, LoadingState } from './StateViews';

interface QueryBoundaryProps<Data> {
  query: UseQueryResult<Data>;
  /** Qué se está cargando ("Cargando la ficha de la roca"). */
  loading: string;
  /** Qué no se pudo cargar ("No pudimos abrir esta ficha"). */
  errorTitle: string;
  children: (data: Data) => ReactNode;
}

/** Muestra la carga o el error de una consulta y, con datos, entrega `data` ya resuelto. */
export function QueryBoundary<Data>({
  query,
  loading,
  errorTitle,
  children,
}: QueryBoundaryProps<Data>): ReactElement {
  if (query.isPending) return <LoadingState label={loading} />;
  if (query.isError) {
    return (
      <ErrorState
        title={errorTitle}
        error={query.error}
        onRetry={() => void query.refetch()}
        retrying={query.isRefetching}
      />
    );
  }
  return <>{children(query.data)}</>;
}

/** Igual que `QueryBoundary`, pero la carga y el error ocupan una pantalla completa. */
export function QueryScreen<Data>(props: QueryBoundaryProps<Data>): ReactElement {
  if (props.query.isSuccess) return <>{props.children(props.query.data)}</>;
  return (
    <Screen>
      <QueryBoundary {...props} />
    </Screen>
  );
}
