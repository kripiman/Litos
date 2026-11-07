import { Image } from 'expo-image';
import { isApiError } from '@/shared/api/ApiError';
import { configureApiClient } from '@/shared/api/client';
import { queryClient } from '@/shared/api/queryClient';
import type { User } from '@/shared/model/user';
import { clearToken, readToken, saveToken } from '@/shared/storage/tokenStorage';
import { fetchProfile } from './api';
import { getSessionToken, type SessionNotice, useSessionStore } from './session.store';

/** Activa una sesión nueva: guarda el token y descarta los datos de la sesión anterior. */
export async function beginSession(token: string, user: User): Promise<void> {
  await saveToken(token);
  await queryClient.cancelQueries();
  queryClient.getMutationCache().clear();
  useSessionStore.getState().signIn(token, user);
  // `resetQueries` y no `clear`: un invitado que crea su cuenta sigue en las mismas pantallas
  // (conserva su id), y con `clear` el perfil o el progreso ya montados seguían mostrando los
  // datos de invitado. El reinicio borra esos datos y los vuelve a pedir con el token nuevo.
  void queryClient.resetQueries();
}

/** Cierra la sesión local. Con `notice` la pantalla de bienvenida explica por qué. */
export async function endSession(notice: SessionNotice | null = null): Promise<void> {
  // Las fotos privadas de los reconocimientos solo se guardan en memoria: se descartan aquí.
  await Promise.all([
    clearToken().catch(() => undefined),
    Image.clearMemoryCache().catch(() => false),
  ]);
  queryClient.clear();
  useSessionStore.getState().signOut(notice);
}

/**
 * Restaura la sesión guardada al abrir la app. El token se valida contra `/user/profile`;
 * si el servidor ya no lo acepta se descarta, y si no hay conexión se conserva para reintentar.
 */
export async function restoreSession(): Promise<void> {
  const store = useSessionStore.getState();
  store.markRestoring();
  const token = await readToken().catch(() => null);
  if (!token) {
    store.signOut(null);
    return;
  }
  try {
    const profile = await fetchProfile({ authToken: token });
    store.signIn(token, profile);
  } catch (error) {
    if (
      isApiError(error) &&
      error.kind === 'http' &&
      (error.status === 401 || error.status === 403)
    ) {
      await endSession('expired');
      return;
    }
    store.markRestoreFailed(token);
  }
}

/** Conecta el cliente HTTP con la sesión: le entrega el token y escucha los 401. */
export function connectApiClientToSession(): void {
  configureApiClient({
    getToken: getSessionToken,
    onUnauthorized: (rejectedToken) => {
      // Un 401 de una petición hecha con un token anterior (por ejemplo, el de invitado justo
      // después de crear la cuenta) no debe cerrar la sesión nueva.
      if (getSessionToken() === rejectedToken) {
        endSession('expired').catch(() => undefined);
      }
    },
  });
}
