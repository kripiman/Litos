import { type ReactElement, useState } from 'react';
import type { RootScreenProps } from '@/app/navigation/types';
import { useTaxonomy } from '@/features/catalog';
import { CONDITION_LABELS, conditionTypeValues } from '@/features/progress';
import { describeError } from '@/shared/api/errorMessages';
import { useFieldFocus } from '@/shared/hooks/useFieldFocus';
import { conflictFieldErrors, type FieldErrors } from '@/shared/lib/formErrors';
import { taxonomyOptions } from '@/shared/lib/labels';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { ChoiceChips } from '@/shared/ui/ChoiceChips';
import { DangerAction } from '@/shared/ui/DangerAction';
import { QueryBoundary, QueryScreen } from '@/shared/ui/QueryBoundary';
import { Screen } from '@/shared/ui/Screen';
import { Section } from '@/shared/ui/Section';
import { SwitchRow } from '@/shared/ui/SwitchRow';
import { TextField } from '@/shared/ui/TextField';
import {
  type AchievementFormField,
  type AchievementFormState,
  achievementFormFrom,
  validateAchievementForm,
} from '../achievementForm';
import { AdminNotice } from '../components/AdminNotice';
import { useAdminAchievement, useDeactivateAchievement, useSaveAchievement } from '../queries';
import type { AdminAchievement } from '../schemas';

const CONDITION_OPTIONS = conditionTypeValues.map((value) => ({
  value,
  label: CONDITION_LABELS[value],
}));
const CONFLICT_FIELDS = { code: 'code' } as const satisfies Partial<
  Record<string, AchievementFormField>
>;

/** Campos en el orden de la pantalla, para llevar el foco al primero con error. */
const FIELD_ORDER = [
  'code',
  'title',
  'description',
  'conditionType',
  'categoryId',
  'minScore',
  'requiredCount',
  'xpReward',
] as const satisfies readonly AchievementFormField[];

interface EditorProps {
  achievement: AdminAchievement | undefined;
  onDone: () => void;
}

function AchievementEditor({ achievement, onDone }: EditorProps): ReactElement {
  const [form, setForm] = useState<AchievementFormState>(() => achievementFormFrom(achievement));
  const [errors, setErrors] = useState<FieldErrors<AchievementFormField>>({});
  const fields = useFieldFocus<AchievementFormField>(FIELD_ORDER);
  const categories = useTaxonomy('category');
  const save = useSaveAchievement();
  const deactivate = useDeactivateAchievement();

  const set = <Field extends AchievementFormField>(
    field: Field,
    value: AchievementFormState[Field],
  ): void => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = (): void => {
    const validation = validateAchievementForm(form, achievement === undefined);
    if (!validation.ok) {
      setErrors(validation.errors);
      fields.focusFirstError(validation.errors);
      return;
    }
    const { code, payload } = validation.payload;
    save.mutate(
      { target: achievement ? { id: achievement.id } : { code }, payload },
      {
        onSuccess: onDone,
        onError: (error) => {
          const conflicts = conflictFieldErrors(error, CONFLICT_FIELDS);
          setErrors((current) => ({ ...current, ...conflicts }));
          fields.focusFirstError(conflicts);
        },
      },
    );
  };

  return (
    <Screen
      footer={
        <>
          <Button
            label={achievement ? 'Guardar cambios' : 'Crear logro'}
            onPress={submit}
            loading={save.isPending}
          />
          <Button label="Cancelar" variant="quiet" onPress={onDone} />
        </>
      }
    >
      <AdminNotice text={achievement ? `Editando ${achievement.title}` : 'Nuevo logro'} />
      {save.isError ? (
        <Banner tone="danger" title="No se guardó el logro" message={describeError(save.error)} />
      ) : null}

      <Section title="Texto">
        {achievement ? (
          <AppText variant="small" tone="textMuted">{`Código: ${achievement.code}`}</AppText>
        ) : (
          <TextField
            ref={fields.refFor('code')}
            label="Código"
            value={form.code}
            onChangeText={(value) => set('code', value.toUpperCase())}
            error={errors.code}
            hint="Identificador fijo. No se puede cambiar después."
            autoCapitalize="characters"
            maxLength={40}
          />
        )}
        <TextField
          ref={fields.refFor('title')}
          label="Título"
          value={form.title}
          onChangeText={(value) => set('title', value)}
          error={errors.title}
          maxLength={100}
        />
        <TextField
          ref={fields.refFor('description')}
          label="Descripción"
          value={form.description}
          onChangeText={(value) => set('description', value)}
          error={errors.description}
          multiline
          maxLength={500}
          showCounter
        />
      </Section>

      <Section title="Regla de desbloqueo">
        {achievement && form.conditionType === null ? (
          <Banner
            tone="notice"
            title="Tipo de condición no reconocido"
            message="Esta versión de la app no reconoce el tipo guardado. Elige uno antes de guardar."
          />
        ) : null}
        <ChoiceChips
          label="Qué se cuenta"
          options={CONDITION_OPTIONS}
          selected={form.conditionType}
          onChange={(value) => set('conditionType', value)}
          error={errors.conditionType}
        />
        {form.conditionType === 'CATEGORY_SPECIMENS' ? (
          <QueryBoundary
            query={categories}
            loading="Cargando categorías"
            errorTitle="No pudimos cargar las categorías"
          >
            {(items) => (
              <ChoiceChips
                label="Categoría que cuenta"
                options={taxonomyOptions(items)}
                selected={form.categoryId}
                onChange={(value) => set('categoryId', value)}
                error={errors.categoryId}
              />
            )}
          </QueryBoundary>
        ) : null}
        {form.conditionType === 'QUIZ_SCORE' ? (
          <TextField
            ref={fields.refFor('minScore')}
            label="Puntaje mínimo (0 a 100)"
            value={form.minScore}
            onChangeText={(value) => set('minScore', value)}
            error={errors.minScore}
            keyboardType="number-pad"
          />
        ) : null}
        <TextField
          ref={fields.refFor('requiredCount')}
          label="Cantidad necesaria"
          value={form.requiredCount}
          onChangeText={(value) => set('requiredCount', value)}
          error={errors.requiredCount}
          keyboardType="number-pad"
        />
        <TextField
          ref={fields.refFor('xpReward')}
          label="Experiencia que otorga (XP)"
          value={form.xpReward}
          onChangeText={(value) => set('xpReward', value)}
          error={errors.xpReward}
          keyboardType="number-pad"
        />
        <SwitchRow
          label="Activo"
          description="Solo los logros activos se pueden desbloquear."
          value={form.isActive}
          onValueChange={(value) => set('isActive', value)}
        />
      </Section>

      {achievement?.is_active ? (
        <DangerAction
          label="Desactivar logro"
          icon="eye-off-outline"
          dialog={{
            title: `¿Desactivar ${achievement.title}?`,
            message: 'Deja de otorgarse. Quienes ya lo obtuvieron lo conservan.',
            confirmLabel: 'Desactivar',
          }}
          action={deactivate}
          variables={achievement.id}
          onDone={onDone}
        />
      ) : null}
    </Screen>
  );
}

export function AdminAchievementFormScreen({
  navigation,
  route,
}: RootScreenProps<'AdminAchievementForm'>): ReactElement {
  const { achievementId } = route.params;
  const achievement = useAdminAchievement(achievementId);
  const done = (): void => navigation.goBack();

  if (achievementId === undefined)
    return <AchievementEditor achievement={undefined} onDone={done} />;
  return (
    <QueryScreen
      query={achievement}
      loading="Cargando el logro"
      errorTitle="No pudimos abrir el logro"
    >
      {(data) => <AchievementEditor achievement={data} onDone={done} />}
    </QueryScreen>
  );
}
