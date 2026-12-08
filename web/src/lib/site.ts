function resolveSiteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL('http://localhost:3000');
}

export const site = {
  name: 'Litos',
  tagline: 'Identifica, descubre y colecciona rocas',
  description:
    'Litos reconoce rocas a partir de una fotografía, explica cómo se formaron y guarda cada hallazgo en tu colección personal.',
  url: resolveSiteUrl(),
  locale: 'es_CL',
  contactEmail: 'soporte@litos.app',
  privacyEmail: 'privacidad@litos.app',
  owner: 'Gabriel Piñones',
} as const;
