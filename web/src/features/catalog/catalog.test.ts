import { describe, expect, it } from 'vitest';
import {
  addRock,
  nextRockId,
  removeRock,
  setRockStatus,
  slugify,
  toIsoDate,
  updateRock,
} from './catalog';
import type { Rock, RockDraft } from './rock';
import { seedRocks } from './seed';

const draft: RockDraft = {
  name: 'Piedra Pómez',
  classification: 'ignea',
  description: 'Vidrio volcánico con tantas vesículas que puede flotar en el agua.',
  composition: 'vidrio silíceo',
  color: 'Blanco',
  texture: 'Vesicular',
  formation: 'Descompresión súbita de un magma rico en gases durante una erupción.',
  image: '/rocks/piedra-pomez.webp',
  status: 'activa',
};

describe('slugify', () => {
  it('drops accents and symbols', () => {
    expect(slugify('  Toba Volcánica (soldada) ')).toBe('toba-volcanica-soldada');
  });
});

describe('nextRockId', () => {
  it('adds a numeric suffix when the slug is taken', () => {
    expect(nextRockId(seedRocks, 'Piedra pómez')).toBe('piedra-pomez-2');
  });

  it('falls back to a generic id for names without letters', () => {
    expect(nextRockId([], '¿?')).toBe('roca');
  });
});

describe('catalog operations', () => {
  const today = new Date('2026-12-08T15:00:00Z');

  it('adds a rock with a unique id and today as registration date', () => {
    const rocks = addRock(seedRocks, draft, today);
    const added = rocks.at(-1) as Rock;
    expect(rocks).toHaveLength(seedRocks.length + 1);
    expect(added.id).toBe('piedra-pomez-2');
    expect(added.registeredAt).toBe('2026-12-08');
  });

  it('updates fields but keeps id and registration date', () => {
    const rocks = updateRock(seedRocks, 'granito', { ...draft, name: 'Granito rosado' });
    const granite = rocks.find((rock) => rock.id === 'granito');
    expect(granite?.name).toBe('Granito rosado');
    expect(granite?.registeredAt).toBe('2026-01-12');
  });

  it('removes a rock without mutating the input', () => {
    const rocks = removeRock(seedRocks, 'basalto');
    expect(rocks.some((rock) => rock.id === 'basalto')).toBe(false);
    expect(seedRocks.some((rock) => rock.id === 'basalto')).toBe(true);
  });

  it('changes the status of one rock', () => {
    const rocks = setRockStatus(seedRocks, 'granito', 'inactiva');
    expect(rocks.find((rock) => rock.id === 'granito')?.status).toBe('inactiva');
  });

  it('throws on an unknown id', () => {
    expect(() => removeRock(seedRocks, 'kryptonita')).toThrow(
      'No existe una roca con ID kryptonita.',
    );
  });
});

describe('toIsoDate', () => {
  it('usa el día del calendario local, no el de UTC', () => {
    const lateEvening = new Date(2026, 11, 8, 23, 30);
    expect(toIsoDate(lateEvening)).toBe('2026-12-08');
  });
});
