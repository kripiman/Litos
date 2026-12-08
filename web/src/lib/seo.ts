import type { Metadata } from 'next';
import { site } from './site';

/**
 * Next reemplaza el objeto openGraph completo del layout cuando una página define el suyo,
 * así que la imagen se repite aquí en vez de vivir como opengraph-image en app/.
 */
export const OG_IMAGE = {
  url: '/og/litos.png',
  width: 1200,
  height: 630,
  alt: 'Litos: fotografía una roca y la app te dice cuál es. Junto al texto, la pantalla de resultado identificando un cuarzo con 94 % de confianza.',
};

type PublicPage = { title: string; description: string; path: string };

export function publicPageMetadata({ title, description, path }: PublicPage): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: site.locale,
      title: `${title} · ${site.name}`,
      description,
      url: path,
      images: [OG_IMAGE],
    },
  };
}
