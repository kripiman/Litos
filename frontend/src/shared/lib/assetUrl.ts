import { buildUrl } from '@/shared/api/client';

/** Convierte una ruta del backend (`/uploads/...`) en una URL completa; deja intactas las absolutas. */
export function resolveAssetUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return /^https?:\/\//i.test(path) ? path : buildUrl(path);
}
