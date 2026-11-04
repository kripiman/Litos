import { useEffect, useState } from 'react';
import { fetchProtectedBlob } from '@/shared/api/client';
import type { ProtectedImageState } from './protectedImage';

/** El navegador no envía cabeceras en `<img>`: se descarga con el token y se muestra como `blob:`. */
export function useProtectedImage(path: string): ProtectedImageState {
  const [state, setState] = useState<ProtectedImageState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | null = null;
    setState({ status: 'loading' });
    fetchProtectedBlob(path, controller.signal)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setState({ status: 'ready', source: { uri: objectUrl } });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' });
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path]);

  return state;
}
