import {
  type UseMutationResult,
  type UseQueryResult,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import { useEffect } from 'react';
import { queryRoots } from '@/shared/api/queryKeys';
import {
  deleteAccount,
  fetchProfile,
  type LoginPayload,
  login,
  type RegisterPayload,
  register,
  startGuestSession,
} from './api';
import type { AuthResult, Profile } from './schemas';
import { useSessionStore } from './session.store';
import { beginSession, endSession } from './sessionLifecycle';

/** Perfil del usuario activo, incluida la cuota restante de un invitado. */
export function useProfile(): UseQueryResult<Profile> {
  const enabled = useSessionStore((state) => state.session.status === 'signedIn');
  return useQuery({
    queryKey: queryRoots.profile,
    queryFn: ({ signal }) => fetchProfile({ signal }),
    enabled,
  });
}

/** Sincroniza el rol y estado vigentes de la sesión global cuando llega el perfil del servidor. */
export function useSyncSessionWithProfile(): void {
  const { data } = useProfile();
  useEffect(() => {
    if (data) useSessionStore.getState().updateUser(data);
  }, [data]);
}

export function useStartGuest(): UseMutationResult<AuthResult, Error, void> {
  return useMutation({
    mutationFn: startGuestSession,
    onSuccess: ({ token, user }) => beginSession(token, user),
  });
}

export function useLogin(): UseMutationResult<AuthResult, Error, LoginPayload> {
  return useMutation({
    mutationFn: login,
    onSuccess: ({ token, user }) => beginSession(token, user),
  });
}

/** Resultado del registro: si partió de una sesión de invitado, si el backend migró su avance. */
export type RegisterOutcome = { fromGuest: false } | { fromGuest: true; migrated: boolean };

type RegisterInput = Omit<RegisterPayload, 'guest_token'>;

/** Registro. Si la sesión actual es de invitado, pide al backend que migre su avance. */
export function useRegister(): UseMutationResult<RegisterOutcome, Error, RegisterInput> {
  return useMutation({
    mutationFn: async (input) => {
      const { session } = useSessionStore.getState();
      const guestToken =
        session.status === 'signedIn' && session.user.role === 'guest' ? session.token : undefined;
      const result = await register(guestToken ? { ...input, guest_token: guestToken } : input);
      await beginSession(result.token, result.user);
      return guestToken === undefined
        ? { fromGuest: false }
        : { fromGuest: true, migrated: result.guest_migrated };
    },
  });
}

export function useSignOut(): UseMutationResult<void, Error, void> {
  return useMutation({ mutationFn: () => endSession(null) });
}

export function useDeleteAccount(): UseMutationResult<void, Error, void> {
  return useMutation({
    mutationFn: async () => {
      await deleteAccount();
      await endSession('accountDeleted');
    },
  });
}
