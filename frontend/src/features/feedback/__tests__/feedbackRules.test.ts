import { describe, expect, it } from '@jest/globals';
import { draftFrom, EMPTY_DRAFT, hasChanges, validateFeedback } from '../feedbackRules';
import type { Feedback } from '../schemas';

const saved: Feedback = {
  id: 'f1',
  analysis_id: 'a1',
  user_id: 'u1',
  rating: 'incorrect',
  suggested_specimen_id: 'calcite',
  comments: 'Parece calcita',
  createdAt: '2026-11-03T18:50:36.270Z',
  updatedAt: '2026-11-03T18:50:36.270Z',
};

describe('validateFeedback', () => {
  it('exige una calificación', () => {
    const result = validateFeedback(EMPTY_DRAFT, 'quartz');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.rating).toBeDefined();
  });

  it('rechaza sugerir otra roca si el resultado se marcó como correcto', () => {
    const result = validateFeedback(
      { rating: 'correct', comments: '', suggestedSpecimenId: 'calcite' },
      'quartz',
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.suggestion).toContain('incorrecto');
  });

  it('rechaza sugerir la misma roca que identificó la app', () => {
    const result = validateFeedback(
      { rating: 'incorrect', comments: '', suggestedSpecimenId: 'quartz' },
      'quartz',
    );
    expect(result.ok).toBe(false);
  });

  it('arma el cuerpo con comentario recortado y sin sugerencia cuando no corresponde', () => {
    const result = validateFeedback(
      { rating: 'uncertain', comments: '  dudosa  ', suggestedSpecimenId: null },
      'quartz',
    );
    expect(result).toEqual({
      ok: true,
      payload: { rating: 'uncertain', comments: 'dudosa', suggested_specimen_id: null },
    });
  });

  it('limita el comentario a 1000 caracteres', () => {
    const result = validateFeedback(
      { rating: 'correct', comments: 'a'.repeat(1001), suggestedSpecimenId: null },
      null,
    );
    expect(result.ok).toBe(false);
  });
});

describe('hasChanges', () => {
  it('no hay cambios si el borrador es igual a lo guardado', () => {
    expect(hasChanges(draftFrom(saved), saved)).toBe(false);
  });

  it('detecta un cambio de calificación', () => {
    expect(hasChanges({ ...draftFrom(saved), rating: 'correct' }, saved)).toBe(true);
  });
});
