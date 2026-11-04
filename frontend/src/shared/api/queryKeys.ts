/**
 * Raíces de las claves de caché. Cada feature construye sus claves sobre estas, y cualquier
 * feature puede invalidar datos de otra (por ejemplo, un reconocimiento refresca el progreso)
 * sin importar su código.
 */
export const queryRoots = {
  profile: ['profile'],
  catalog: ['catalog'],
  progress: ['progress'],
  collection: ['collection'],
  achievements: ['achievements'],
  analyses: ['analyses'],
  recognitionResult: ['recognition-result'],
  feedback: ['feedback'],
  admin: ['admin'],
} as const;
