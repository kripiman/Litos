import { describe, expect, it } from 'vitest';
import { addRock, removeRock, setRockStatus } from '@/features/catalog/catalog';
import type { RockDraft } from '@/features/catalog/rock';
import { seedRocks } from '@/features/catalog/seed';
import { discoveriesByRock, monthlyUsers } from './demo-data';
import {
  catalogTotals,
  countByClassification,
  monthLabel,
  topDiscovered,
  totalDiscoveries,
  totalUsers,
} from './stats';

const metamorphic: RockDraft = {
  name: 'Milonita',
  classification: 'metamorfica',
  description: 'Roca de falla con granos reducidos por deformación dúctil intensa.',
  composition: 'cuarzo, feldespato, mica',
  color: 'Gris bandeado',
  texture: 'Foliada muy fina',
  formation: 'Cizalla dúctil en zonas de falla profundas que trituran y recristalizan el grano.',
  image: '/rocks/milonita.webp',
  status: 'activa',
};

describe('catalog stats', () => {
  it('counts the seed catalog', () => {
    expect(catalogTotals(seedRocks)).toEqual({ total: 33, active: 30, inactive: 3 });
    expect(countByClassification(seedRocks).map((slice) => slice.count)).toEqual([11, 11, 11]);
  });

  it('follows every catalog change', () => {
    let rocks = addRock(seedRocks, metamorphic, new Date('2026-12-08'));
    expect(countByClassification(rocks)[2]?.count).toBe(12);

    rocks = setRockStatus(rocks, 'granito', 'inactiva');
    expect(catalogTotals(rocks)).toEqual({ total: 34, active: 30, inactive: 4 });

    rocks = removeRock(rocks, 'basalto');
    expect(countByClassification(rocks)[0]?.count).toBe(10);
  });

  it('ranks discoveries only among rocks still in the catalog', () => {
    expect(topDiscovered(seedRocks, discoveriesByRock, 3).map((rock) => rock.id)).toEqual([
      'granito',
      'basalto',
      'obsidiana',
    ]);
    const withoutGranite = removeRock(seedRocks, 'granito');
    expect(topDiscovered(withoutGranite, discoveriesByRock, 1)[0]?.id).toBe('basalto');
    expect(totalDiscoveries(withoutGranite, discoveriesByRock)).toBe(
      totalDiscoveries(seedRocks, discoveriesByRock) - 412,
    );
  });
});

describe('demo user stats', () => {
  it('covers twelve consecutive months', () => {
    expect(monthlyUsers).toHaveLength(12);
    expect(totalUsers(monthlyUsers)).toBe(1235);
  });

  it('formats month labels in Spanish', () => {
    expect(monthLabel('2026-03')).toBe('mar 26');
  });
});
