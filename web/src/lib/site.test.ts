import { afterEach, describe, expect, it, vi } from 'vitest';

async function loadSite() {
  vi.resetModules();
  return (await import('./site')).site;
}

describe('site.url', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('prefers the explicit public URL', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://litos.example');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'litos.vercel.app');
    expect((await loadSite()).url.href).toBe('https://litos.example/');
  });

  it('falls back to the Vercel production domain', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'litos.vercel.app');
    expect((await loadSite()).url.href).toBe('https://litos.vercel.app/');
  });

  it('uses localhost when no deployment URL exists', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', '');
    expect((await loadSite()).url.href).toBe('http://localhost:3000/');
  });
});
