import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import credits from '@/data/image-credits.json';
import { seedRocks } from './seed';

describe('seed catalog', () => {
  it('has at least 30 rocks spread across the three classifications', () => {
    expect(seedRocks.length).toBeGreaterThanOrEqual(30);
    for (const classification of ['ignea', 'sedimentaria', 'metamorfica']) {
      expect(
        seedRocks.filter((rock) => rock.classification === classification).length,
      ).toBeGreaterThanOrEqual(10);
    }
  });

  it('points every rock to an image that exists in public/', () => {
    for (const rock of seedRocks) {
      expect(existsSync(join(process.cwd(), 'public', rock.image)), rock.id).toBe(true);
    }
  });

  it('credits the photo of every rock', () => {
    const credited = new Set(credits.map((credit) => credit.rockId));
    expect(seedRocks.filter((rock) => !credited.has(rock.id))).toEqual([]);
  });

  it('contains no dashes used as punctuation', () => {
    expect(JSON.stringify(seedRocks)).not.toMatch(/[—–]| -- /);
  });
});
