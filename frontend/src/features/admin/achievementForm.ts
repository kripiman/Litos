import type { ConditionType } from '@/features/progress';
import type { FieldErrors, Validation } from '@/shared/lib/formErrors';
import type { AchievementPayload } from './api';
import type { AdminAchievement } from './schemas';

export interface AchievementFormState {
  code: string;
  title: string;
  description: string;
  conditionType: ConditionType | null;
  categoryId: number | null;
  minScore: string;
  requiredCount: string;
  xpReward: string;
  isActive: boolean;
}

export type AchievementFormField = keyof AchievementFormState;

/** Lo que se envía: el código (solo al crear) y la regla. */
export interface AchievementDraft {
  code: string;
  payload: AchievementPayload;
}

const CODE_PATTERN = /^[A-Z0-9_]{3,40}$/;

export function achievementFormFrom(
  achievement: AdminAchievement | undefined,
): AchievementFormState {
  const type = achievement === undefined ? 'TOTAL_SCANS' : achievement.condition_type;
  const value = achievement?.condition_value;
  return {
    code: achievement?.code ?? '',
    title: achievement?.title ?? '',
    description: achievement?.description ?? '',
    conditionType: type,
    categoryId: type === 'CATEGORY_SPECIMENS' && value != null ? Number(value) : null,
    minScore: type === 'QUIZ_SCORE' && value != null ? String(value) : '60',
    requiredCount: String(achievement?.required_count ?? 1),
    xpReward: String(achievement?.xp_reward ?? 50),
    isActive: achievement?.is_active ?? true,
  };
}

function wholeNumber(value: string, min: number, max: number): number | null {
  if (!/^\d+$/.test(value.trim())) return null;
  const parsed = Number(value);
  return parsed >= min && parsed <= max ? parsed : null;
}

/** Mismas reglas que el backend: el valor de la condición solo existe para categoría y cuestionarios. */
export function validateAchievementForm(
  form: AchievementFormState,
  isNew: boolean,
): Validation<AchievementDraft, AchievementFormField> {
  const errors: FieldErrors<AchievementFormField> = {};
  const code = form.code.trim().toUpperCase();
  if (isNew && !CODE_PATTERN.test(code)) {
    errors.code = 'Usa de 3 a 40 letras mayúsculas, números o guiones bajos. Ejemplo: DIEZ_ROCAS.';
  }
  const title = form.title.trim();
  if (title.length < 3 || title.length > 100)
    errors.title = 'El título debe tener entre 3 y 100 caracteres.';
  const description = form.description.trim();
  if (description.length < 3 || description.length > 500) {
    errors.description = 'La descripción debe tener entre 3 y 500 caracteres.';
  }
  const required = wholeNumber(form.requiredCount, 1, 1_000_000);
  if (required === null) errors.requiredCount = 'Usa un número entero mayor que 0.';
  const xp = wholeNumber(form.xpReward, 0, 1_000_000);
  if (xp === null) errors.xpReward = 'Usa un número entero desde 0.';

  if (form.conditionType === null) {
    errors.conditionType = 'Elige el tipo de condición.';
  }

  let conditionValue: string | number | null = null;
  if (form.conditionType === 'CATEGORY_SPECIMENS') {
    if (form.categoryId === null)
      errors.categoryId = 'Elige la categoría que cuenta para este logro.';
    else conditionValue = String(form.categoryId);
  } else if (form.conditionType === 'QUIZ_SCORE') {
    const score = wholeNumber(form.minScore, 0, 100);
    if (score === null) errors.minScore = 'Usa un puntaje entre 0 y 100.';
    else conditionValue = score;
  }

  if (
    Object.keys(errors).length > 0 ||
    form.conditionType === null ||
    required === null ||
    xp === null
  )
    return { ok: false, errors };
  return {
    ok: true,
    payload: {
      code,
      payload: {
        title,
        description,
        condition_type: form.conditionType,
        condition_value: conditionValue,
        required_count: required,
        xp_reward: xp,
        is_active: form.isActive,
      },
    },
  };
}
