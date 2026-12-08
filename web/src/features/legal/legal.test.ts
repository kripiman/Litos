import { describe, expect, it } from 'vitest';
import credits from '@/data/image-credits.json';
import { seedRocks } from '@/features/catalog/seed';
import { creditRows, joinCreditsWithRocks } from './credits';
import { privacySections } from './privacy';
import { termsSections } from './terms';
import { sectionText } from './types';

describe('privacy policy', () => {
  it('has exactly 10 sections with unique ids', () => {
    expect(privacySections).toHaveLength(10);
    expect(new Set(privacySections.map((section) => section.id)).size).toBe(10);
  });
});

describe('terms', () => {
  it('uses unique section ids and leaves "creditos" for the photo credits', () => {
    const ids = termsSections.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain('creditos');
  });
});

describe('image credits', () => {
  it('resolves a rock name for every credit row', () => {
    expect(creditRows).toHaveLength(credits.length);
    for (const row of creditRows) {
      expect(row.rockName, row.rockId).toBeTruthy();
    }
  });

  it('rejects a credit whose rock is not in the catalog', () => {
    const orphan = { ...credits[0], rockId: 'roca-inexistente' };
    expect(() => joinCreditsWithRocks([orphan], seedRocks)).toThrow('roca-inexistente');
  });
});

describe('legal copy', () => {
  it('contains no em or en dashes', () => {
    for (const section of [...privacySections, ...termsSections]) {
      expect(sectionText(section), section.id).not.toMatch(/[\u2013\u2014]/);
    }
  });
});
