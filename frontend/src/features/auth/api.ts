import { z } from 'zod';
import { apiRequest } from '@/shared/api/client';
import {
  type AuthResult,
  authResultSchema,
  type Profile,
  profileSchema,
  type RegisterResult,
  registerResultSchema,
} from './schemas';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  userName?: string;
  display_name?: string;
  /** Token de la sesión de invitado cuyo avance se transfiere a la cuenta nueva. */
  guest_token?: string;
}

export function startGuestSession(): Promise<AuthResult> {
  return apiRequest('/auth/anonymous', authResultSchema, { method: 'POST', auth: false });
}

export function login(payload: LoginPayload): Promise<AuthResult> {
  return apiRequest('/auth/login', authResultSchema, {
    method: 'POST',
    json: payload,
    auth: false,
  });
}

export function register(payload: RegisterPayload): Promise<RegisterResult> {
  // El token de invitado viaja en el cuerpo (`guest_token`), nunca en la cabecera.
  return apiRequest('/auth/register', registerResultSchema, {
    method: 'POST',
    json: payload,
    auth: false,
  });
}

export function fetchProfile(
  options: { authToken?: string; signal?: AbortSignal | undefined } = {},
): Promise<Profile> {
  return apiRequest('/user/profile', profileSchema, options);
}

export async function deleteAccount(): Promise<void> {
  await apiRequest('/auth/account', z.unknown(), { method: 'DELETE' });
}
