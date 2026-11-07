import type { ImageSource } from 'expo-image';

/** Estado de una foto privada mientras se obtiene con el token de la sesión. */
export type ProtectedImageState =
  | { status: 'loading' }
  | { status: 'ready'; source: ImageSource }
  | { status: 'error' };
