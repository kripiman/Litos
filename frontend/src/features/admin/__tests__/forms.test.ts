import { describe, expect, it } from '@jest/globals';
import type { Specimen } from '@/shared/model/specimen';
import { achievementFormFrom, validateAchievementForm } from '../achievementForm';
import { rockFormFrom, validateRockForm } from '../rockForm';
import type { AdminAchievement } from '../schemas';

describe('validateRockForm', () => {
  const base = {
    ...rockFormFrom(undefined),
    name: 'Cuarzo',
    description: 'Mineral común',
    categoryId: 1,
    typeId: 1,
    hardnessMin: '7',
  };

  it('exige foto para una roca nueva', () => {
    const result = validateRockForm(base, { isNew: true, hasImage: false });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.image).toBeDefined();
  });

  it('exige la dureza mínima, para que el backend no guarde 1 por omisión', () => {
    const result = validateRockForm({ ...base, hardnessMin: '' }, { isNew: true, hasImage: true });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.hardnessMin).toBeDefined();
  });

  it('usa la dureza mínima como máxima si esta queda vacía', () => {
    const result = validateRockForm(base, { isNew: true, hasImage: true });
    expect(result.ok && result.payload.mohs_hardness_max).toBe(7);
  });

  it('rechaza una dureza máxima menor que la mínima', () => {
    const result = validateRockForm({ ...base, hardnessMax: '5' }, { isNew: true, hasImage: true });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.hardnessMax).toBeDefined();
  });

  it('al crear, omite los textos opcionales vacíos', () => {
    const result = validateRockForm(
      { ...base, luster: ' Vítreo ' },
      { isNew: true, hasImage: true },
    );
    expect(result).toEqual({
      ok: true,
      payload: {
        name_es: 'Cuarzo',
        description: 'Mineral común',
        category_id: 1,
        type_id: 1,
        rarity: 'common',
        mohs_hardness_min: 7,
        mohs_hardness_max: 7,
        magnetism: false,
        luster: 'Vítreo',
      },
    });
  });

  it('al editar, un texto opcional vaciado se envía como null para borrarlo', () => {
    const editing = { ...base, scientificName: 'Silicon Dioxide', luster: '', color: 'Blanco' };
    const result = validateRockForm(editing, { isNew: false, hasImage: false });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.payload).toMatchObject({
        luster: null,
        color_description: 'Blanco',
        streak_color: null,
        is_active: true,
      });
    }
  });

  it('al editar, no permite dejar vacío el nombre científico', () => {
    const result = validateRockForm(
      { ...base, scientificName: '' },
      { isNew: false, hasImage: false },
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.scientificName).toBeDefined();
  });

  it('mantiene rarity en null al editar una roca con rareza desconocida o ausente', () => {
    const unknownRarity: Specimen = { id: 'r1', name_es: 'Cuarzo', rarity: 'mythic' };
    const nullRarity: Specimen = { id: 'r2', name_es: 'Cuarzo', rarity: null };
    expect(rockFormFrom(undefined).rarity).toBe('common');
    expect(rockFormFrom(unknownRarity).rarity).toBeNull();
    expect(rockFormFrom(nullRarity).rarity).toBeNull();
  });

  it('exige elegir una rareza cuando rarity es null', () => {
    const result = validateRockForm(
      { ...base, scientificName: 'Quartz', rarity: null },
      { isNew: false, hasImage: false },
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.rarity).toBeDefined();
  });
});

describe('validateAchievementForm', () => {
  const base = {
    ...achievementFormFrom(undefined),
    code: 'diez_rocas',
    title: 'Diez rocas',
    description: 'Reconoce diez rocas',
  };

  it('normaliza el código a mayúsculas y no envía valor de condición para conteos', () => {
    const result = validateAchievementForm(base, true);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.payload.code).toBe('DIEZ_ROCAS');
      expect(result.payload.payload.condition_value).toBeNull();
    }
  });

  it('exige la categoría en los logros por categoría', () => {
    const result = validateAchievementForm({ ...base, conditionType: 'CATEGORY_SPECIMENS' }, true);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.categoryId).toBeDefined();
  });

  it('al editar no valida el código, que ya no se puede cambiar', () => {
    expect(validateAchievementForm({ ...base, code: '' }, false).ok).toBe(true);
  });

  it('mantiene conditionType en null al editar un logro con tipo desconocido', () => {
    const existing: AdminAchievement = {
      id: 'a1',
      code: 'FUTURO',
      title: 'Logro futuro',
      description: 'Regla agregada por el servidor',
      condition_type: null,
      condition_value: null,
      required_count: 5,
      xp_reward: 100,
      is_active: true,
    };
    expect(achievementFormFrom(undefined).conditionType).toBe('TOTAL_SCANS');
    expect(achievementFormFrom(existing).conditionType).toBeNull();
  });

  it('exige elegir un tipo de condición cuando conditionType es null', () => {
    const result = validateAchievementForm({ ...base, conditionType: null }, false);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.conditionType).toBeDefined();
  });
});
