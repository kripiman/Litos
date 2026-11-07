import { beforeEach, expect, it, jest } from '@jest/globals';
import { QueryObserver } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '@/shared/api/client';
import { queryClient } from '@/shared/api/queryClient';
import { getSessionToken, useSessionStore } from '../session.store';
import { beginSession, connectApiClientToSession } from '../sessionLifecycle';

jest.mock('@/shared/storage/tokenStorage', () => ({
  readToken: jest.fn(() => Promise.resolve(null)),
  saveToken: jest.fn(() => Promise.resolve()),
  clearToken: jest.fn(() => Promise.resolve()),
}));

jest.mock('expo-image', () => ({ Image: { clearMemoryCache: () => Promise.resolve(true) } }));

const user = {
  id: 'u1',
  is_anonymous: false,
  role: 'user',
  status: 'active',
  current_level: 1,
  experience_points: 0,
} as const;

function unauthorized(): Response {
  return new Response(
    JSON.stringify({
      success: false,
      errorCode: '401_UNAUTHORIZED',
      message: 'expired',
      details: null,
    }),
    { status: 401 },
  );
}

const fetchMock = jest.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
  connectApiClientToSession();
});

it('un 401 del token activo cierra la sesión con aviso de expiración', async () => {
  useSessionStore.getState().signIn('token-actual', user);
  fetchMock.mockResolvedValue(unauthorized());
  await expect(apiRequest('/collection', z.unknown())).rejects.toMatchObject({ status: 401 });
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(useSessionStore.getState().session).toEqual({ status: 'signedOut', notice: 'expired' });
});

it('un 401 de un token anterior no cierra la sesión nueva', async () => {
  useSessionStore.getState().signIn('token-invitado', { ...user, role: 'guest' });
  let release: (response: Response) => void = () => undefined;
  fetchMock.mockReturnValue(
    new Promise<Response>((resolve) => {
      release = resolve;
    }),
  );
  const pending = apiRequest('/collection', z.unknown());
  // Mientras la petición viaja, el invitado crea su cuenta y la sesión cambia de token.
  useSessionStore.getState().signIn('token-cuenta', user);
  release(unauthorized());
  await expect(pending).rejects.toMatchObject({ status: 401 });
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(useSessionStore.getState().session).toMatchObject({
    status: 'signedIn',
    token: 'token-cuenta',
  });
});

async function waitUntil(condition: () => boolean): Promise<void> {
  for (let attempt = 0; attempt < 50 && !condition(); attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

it('al crear la cuenta, una pantalla ya abierta deja de mostrar los datos del invitado', async () => {
  useSessionStore.getState().signIn('token-invitado', { ...user, role: 'guest' });
  // Hace de pantalla montada (el perfil en su pestaña): su consulta responde con el token usado.
  const observer = new QueryObserver(queryClient, {
    queryKey: ['perfil'],
    queryFn: () => Promise.resolve(getSessionToken()),
  });
  const unsubscribe = observer.subscribe(() => undefined);
  await waitUntil(() => observer.getCurrentResult().data === 'token-invitado');
  expect(observer.getCurrentResult().data).toBe('token-invitado');

  await beginSession('token-cuenta', user);
  await waitUntil(() => observer.getCurrentResult().data === 'token-cuenta');

  expect(observer.getCurrentResult().data).toBe('token-cuenta');
  unsubscribe();
  queryClient.clear();
});
