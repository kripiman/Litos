import { beforeEach, describe, expect, it } from 'vitest';
import type { RockDraft } from './rock';
import { seedRocks } from './seed';
import { CATALOG_STORAGE_KEY, useCatalog } from './store';

const draft: RockDraft = {
  name: 'Ignimbrita',
  classification: 'ignea',
  description: 'Depósito de flujo piroclástico soldado por su propio calor.',
  composition: 'vidrio volcánico, pómez',
  color: 'Rosado',
  texture: 'Piroclástica soldada',
  formation: 'Flujos piroclásticos densos que se depositan calientes y se sueldan.',
  image: '/rocks/ignimbrita.webp',
  status: 'activa',
};

describe('useCatalog', () => {
  beforeEach(() => {
    localStorage.clear();
    useCatalog.getState().reset();
  });

  it('starts from the seed catalog', () => {
    expect(useCatalog.getState().rocks).toHaveLength(seedRocks.length);
  });

  it('persists a created rock to localStorage', () => {
    useCatalog.getState().create(draft);
    const stored = JSON.parse(localStorage.getItem(CATALOG_STORAGE_KEY) ?? '{}');
    expect(stored.state.rocks).toHaveLength(seedRocks.length + 1);
  });

  it('restores a valid stored catalog on rehydrate', async () => {
    const withoutGranite = seedRocks.filter((rock) => rock.id !== 'granito');
    localStorage.setItem(
      CATALOG_STORAGE_KEY,
      JSON.stringify({ state: { rocks: withoutGranite }, version: 1 }),
    );
    await useCatalog.persist.rehydrate();
    expect(useCatalog.getState().rocks.some((rock) => rock.id === 'granito')).toBe(false);
  });

  it('ignores a tampered stored catalog and keeps the current one', async () => {
    localStorage.setItem(
      CATALOG_STORAGE_KEY,
      JSON.stringify({
        state: { rocks: [{ id: 'x', name: '<img onerror=alert(1)>' }] },
        version: 1,
      }),
    );
    await useCatalog.persist.rehydrate();
    expect(useCatalog.getState().rocks).toHaveLength(seedRocks.length);
  });

  it('resets to the seed catalog', () => {
    useCatalog.getState().remove('granito');
    useCatalog.getState().reset();
    expect(useCatalog.getState().rocks).toHaveLength(seedRocks.length);
  });
});
