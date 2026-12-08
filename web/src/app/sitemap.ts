import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

const LAST_REVIEW = '2026-12-08';

const PUBLIC_ROUTES: { path: string; priority: number }[] = [
  { path: '/', priority: 1 },
  { path: '/soporte', priority: 0.7 },
  { path: '/privacidad', priority: 0.5 },
  { path: '/terminos', priority: 0.5 },
  { path: '/eliminar-cuenta', priority: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.map(({ path, priority }) => ({
    url: new URL(path, site.url).toString(),
    lastModified: LAST_REVIEW,
    changeFrequency: 'monthly',
    priority,
  }));
}
