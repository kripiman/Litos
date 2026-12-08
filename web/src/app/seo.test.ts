import { describe, expect, it } from 'vitest';
import { OG_IMAGE, publicPageMetadata } from '@/lib/seo';
import robots from './robots';
import sitemap from './sitemap';

describe('sitemap', () => {
  it('lista las cinco rutas públicas y ninguna del panel', () => {
    const urls = sitemap().map((entry) => new URL(entry.url).pathname);
    expect(urls).toEqual(['/', '/soporte', '/privacidad', '/terminos', '/eliminar-cuenta']);
    expect(urls.some((path) => path.startsWith('/admin'))).toBe(false);
  });
});

describe('robots', () => {
  it('bloquea el panel y apunta al sitemap', () => {
    const result = robots();
    expect(result.rules).toMatchObject({ userAgent: '*', disallow: '/admin' });
    expect(result.sitemap).toMatch(/\/sitemap\.xml$/);
  });
});

describe('publicPageMetadata', () => {
  it('conserva la imagen Open Graph y arma título, URL y canonical de la página', () => {
    const metadata = publicPageMetadata({
      title: 'Soporte',
      description: 'Ayuda',
      path: '/soporte',
    });
    expect(metadata.alternates?.canonical).toBe('/soporte');
    expect(metadata.openGraph).toMatchObject({
      title: 'Soporte · Litos',
      url: '/soporte',
      images: [OG_IMAGE],
    });
  });
});
