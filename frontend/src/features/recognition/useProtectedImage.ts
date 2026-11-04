import { useSessionStore } from '@/features/auth';
import { buildUrl } from '@/shared/api/client';
import type { ProtectedImageState } from './protectedImage';

/** En el teléfono la foto se pide directamente con la cabecera `Authorization`. */
export function useProtectedImage(path: string): ProtectedImageState {
  const token = useSessionStore((state) =>
    state.session.status === 'signedIn' ? state.session.token : null,
  );
  if (!token) return { status: 'error' };
  return {
    status: 'ready',
    source: { uri: buildUrl(path), headers: { Authorization: `Bearer ${token}` }, cacheKey: path },
  };
}
