import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Copia en .next/standalone solo lo que el servidor necesita, para la imagen de Docker. Vercel lo ignora.
  output: 'standalone',
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
