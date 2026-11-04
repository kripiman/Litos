import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';

/**
 * Vuelve a consultar los datos cuando la pantalla recupera el foco (por ejemplo, al volver
 * de un reconocimiento). La primera vez no hace nada porque la consulta acaba de montarse.
 */
export function useRefreshOnFocus(refetch: () => Promise<unknown>): void {
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      refetch().catch(() => undefined);
    }, [refetch]),
  );
}
