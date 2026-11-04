import { create } from 'zustand';
import type { Role, User } from '@/shared/model/user';

/** Motivo por el que la sesión terminó sin que la persona la cerrara. */
export type SessionNotice = 'expired' | 'accountDeleted';

export type SessionState =
  | { status: 'restoring' }
  | { status: 'restoreFailed'; token: string }
  | { status: 'signedOut'; notice: SessionNotice | null }
  | { status: 'signedIn'; token: string; user: User };

interface SessionStore {
  session: SessionState;
  signIn: (token: string, user: User) => void;
  updateUser: (user: User) => void;
  signOut: (notice?: SessionNotice | null) => void;
  markRestoreFailed: (token: string) => void;
  markRestoring: () => void;
}

/**
 * Estado global de la sesión: es lo único que necesitan pantallas sin relación entre sí.
 * Los datos del servidor (perfil, colección, catálogo) viven en la caché de TanStack Query.
 */
export const useSessionStore = create<SessionStore>()((set) => ({
  session: { status: 'restoring' },
  signIn: (token, user) => set({ session: { status: 'signedIn', token, user } }),
  updateUser: (user) =>
    set((state) =>
      state.session.status === 'signedIn' ? { session: { ...state.session, user } } : state,
    ),
  signOut: (notice = null) => set({ session: { status: 'signedOut', notice } }),
  markRestoreFailed: (token) => set({ session: { status: 'restoreFailed', token } }),
  markRestoring: () => set({ session: { status: 'restoring' } }),
}));

export function getSessionToken(): string | null {
  const { session } = useSessionStore.getState();
  return session.status === 'signedIn' ? session.token : null;
}

/** Usuario activo, o `null` sin sesión. */
export function useCurrentUser(): User | null {
  return useSessionStore((state) =>
    state.session.status === 'signedIn' ? state.session.user : null,
  );
}

export function useCurrentRole(): Role | null {
  return useSessionStore((state) =>
    state.session.status === 'signedIn' ? state.session.user.role : null,
  );
}

export function useIsGuest(): boolean {
  return useCurrentRole() === 'guest';
}
