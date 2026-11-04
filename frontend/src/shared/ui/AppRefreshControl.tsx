import type { ReactElement } from 'react';
import { RefreshControl } from 'react-native';
import { palette } from '@/shared/theme/tokens';

/**
 * "Desliza para actualizar" con los colores de la app. Es una función y no un componente:
 * `ScrollView` clona el `RefreshControl` y en Android y web le entrega la lista como hijo, así
 * que el elemento tiene que ser el `RefreshControl` mismo.
 */
export function appRefreshControl(refreshing: boolean, onRefresh: () => void): ReactElement {
  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={palette.amber}
      colors={[palette.amber]}
      progressBackgroundColor={palette.vitrine}
    />
  );
}
