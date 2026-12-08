import { describe, expect, it } from 'vitest';
import { type RockDraft, rockDraftSchema, rockListSchema } from './rock';

const draft: RockDraft = {
  name: 'Ignimbrita',
  classification: 'ignea',
  description: 'Depósito volcánico de flujo piroclástico, soldado por su propio calor.',
  composition: 'vidrio volcánico, pómez, cristales de feldespato',
  color: 'Rosado a gris',
  texture: 'Piroclástica soldada',
  formation: 'Flujos piroclásticos densos que se depositan aún calientes y se sueldan.',
  image: '/rocks/ignimbrita.webp',
  status: 'activa',
};

describe('rockDraftSchema', () => {
  it('accepts a complete draft and trims text', () => {
    const parsed = rockDraftSchema.parse({ ...draft, name: '  Ignimbrita  ' });
    expect(parsed.name).toBe('Ignimbrita');
  });

  it('accepts https image URLs', () => {
    expect(
      rockDraftSchema.safeParse({ ...draft, image: 'https://example.org/a.jpg' }).success,
    ).toBe(true);
  });

  it.each([
    'http://example.org/a.jpg',
    'javascript:alert(1)',
    '//evil.example/a.jpg',
    '/rocks/../secret',
    'granito.webp',
    '/rocks/Granito.WEBP',
  ])('rejects the image reference %s', (image) => {
    expect(rockDraftSchema.safeParse({ ...draft, image }).success).toBe(false);
  });

  it('rejects an unknown classification with a Spanish message', () => {
    const result = rockDraftSchema.safeParse({ ...draft, classification: 'mineral' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('Elige una clasificación.');
  });

  it('reports a short name in Spanish', () => {
    const result = rockDraftSchema.safeParse({ ...draft, name: 'X' });
    expect(result.error?.issues[0]?.message).toBe('El nombre debe tener al menos 2 caracteres.');
  });
});

describe('rockListSchema', () => {
  it('rejects repeated IDs', () => {
    const rock = { ...draft, id: 'ignimbrita', registeredAt: '2026-12-01' };
    expect(rockListSchema.safeParse([rock, rock]).success).toBe(false);
  });
});
