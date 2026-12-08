import { afterEach, beforeEach, expect, it, jest } from '@jest/globals';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import type { User } from '@/shared/model/user';
import { fetchProfile } from '../api';
import { useProfile, useSyncSessionWithProfile } from '../queries';
import type { Profile } from '../schemas';
import { useSessionStore } from '../session.store';

jest.mock('../api', () => ({
  startGuestSession: jest.fn(),
  login: jest.fn(),
  register: jest.fn(),
  fetchProfile: jest.fn(),
  deleteAccount: jest.fn(),
}));

jest.mock('../sessionLifecycle', () => ({
  beginSession: jest.fn(),
  endSession: jest.fn(),
}));

const fetchProfileMock = jest.mocked(fetchProfile);

const baseUser: User = {
  id: 'u1',
  is_anonymous: false,
  role: 'user',
  status: 'active',
  current_level: 1,
  experience_points: 0,
};

const updatedProfile: Profile = {
  ...baseUser,
  role: 'admin',
  current_level: 3,
  experience_points: 250,
  collection_count: 5,
  guest_quota: null,
};

const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, gcTime: Number.POSITIVE_INFINITY },
    mutations: { retry: false, gcTime: Number.POSITIVE_INFINITY },
  },
});

function wrapper({ children }: { children: ReactNode }): ReactElement {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  jest.clearAllMocks();
  useSessionStore.getState().signIn('token-1', baseUser);
});

afterEach(() => {
  client.clear();
  useSessionStore.getState().signOut(null);
});

it('actualiza el usuario de sesión al resolver useSyncSessionWithProfile', async () => {
  fetchProfileMock.mockResolvedValue(updatedProfile);
  await renderHook(() => useSyncSessionWithProfile(), { wrapper });

  await waitFor(() => {
    expect(useSessionStore.getState().session).toEqual({
      status: 'signedIn',
      token: 'token-1',
      user: updatedProfile,
    });
  });
});

it('useProfile devuelve el perfil sin modificar el store de sesión', async () => {
  fetchProfileMock.mockResolvedValue(updatedProfile);
  const { result } = await renderHook(() => useProfile(), { wrapper });

  await waitFor(() => expect(result.current.data).toEqual(updatedProfile));
  expect(useSessionStore.getState().session).toEqual({
    status: 'signedIn',
    token: 'token-1',
    user: baseUser,
  });
});
