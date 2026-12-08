const FALLBACK_API_URL = 'http://localhost:8080';

function normalizeBaseUrl(value: string | undefined): string {
  const trimmed = value?.trim() ?? '';
  if (trimmed === '') {
    if (__DEV__) {
      console.warn(`[env] EXPO_PUBLIC_API_URL no está definido; usando ${FALLBACK_API_URL}.`);
      return FALLBACK_API_URL;
    }
    throw new Error('EXPO_PUBLIC_API_URL debe estar definido para builds de release.');
  }
  return trimmed.replace(/\/+$/, '');
}

/** Dirección del backend. Expo la reemplaza en tiempo de compilación desde `.env`. */
export const API_URL = normalizeBaseUrl(process.env.EXPO_PUBLIC_API_URL);

/** El reconocimiento puede tardar hasta 30 s en el servidor (tiempo máximo de GeoDex). */
export const RECOGNITION_TIMEOUT_MS = 45_000;
export const DEFAULT_TIMEOUT_MS = 15_000;
