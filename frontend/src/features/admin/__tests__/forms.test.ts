import { describe, expect, it } from '@jest/globals';
import { achievementFormFrom, validateAchievementForm } from '../achievementForm';
import { rockFormFrom, validateRockForm } from '../rockForm';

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
});
