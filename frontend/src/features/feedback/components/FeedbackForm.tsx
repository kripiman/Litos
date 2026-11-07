import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSpecimenOptions } from '@/features/catalog';
import { describeError } from '@/shared/api/errorMessages';
import { useFieldFocus } from '@/shared/hooks/useFieldFocus';
import { formatDateTime } from '@/shared/lib/format';
import type { FieldErrors } from '@/shared/lib/formErrors';
import { space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { ChoiceChips } from '@/shared/ui/ChoiceChips';
import { QueryBoundary } from '@/shared/ui/QueryBoundary';
import { Section } from '@/shared/ui/Section';
import { TextField } from '@/shared/ui/TextField';
import {
  COMMENTS_MAX_LENGTH,
  draftFrom,
  type FeedbackDraft,
  type FeedbackField,
  hasChanges,
  validateFeedback,
} from '../feedbackRules';
import { useFeedback, useSaveFeedback } from '../queries';
import { type Feedback, RATING_ICONS, RATING_LABELS, ratingValues } from '../schemas';

const RATING_OPTIONS = ratingValues.map((value) => ({
  value,
  label: RATING_LABELS[value],
  icon: RATING_ICONS[value],
}));

const FIELD_ORDER = [
  'rating',
  'suggestion',
  'comments',
] as const satisfies readonly FeedbackField[];

interface FeedbackEditorProps {
  analysisId: string;
  identifiedSpecimenId: string | null;
  saved: Feedback | null;
}

/**
 * El borrador parte de la evaluación guardada. El editor no se vuelve a montar al guardar: así
 * siguen vivos los callbacks de la mutación y, tras crearla, pasa solo al modo de edición.
 */
function FeedbackEditor({
  analysisId,
  identifiedSpecimenId,
  saved,
}: FeedbackEditorProps): ReactElement {
  const [draft, setDraft] = useState<FeedbackDraft>(() => draftFrom(saved));
  const [errors, setErrors] = useState<FieldErrors<FeedbackField>>({});
  const fields = useFieldFocus<FeedbackField>(FIELD_ORDER);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const save = useSaveFeedback(analysisId);
  const options = useSpecimenOptions();
  const exists = saved !== null;
  const dirty = hasChanges(draft, saved);

  const change = (next: Partial<FeedbackDraft>): void => {
    setDraft((current) => {
      const merged = { ...current, ...next };
      // Al dejar de marcar "Incorrecto", la sugerencia deja de tener sentido y se descarta.
      return merged.rating === 'incorrect' ? merged : { ...merged, suggestedSpecimenId: null };
    });
    setConfirmation(null);
    setErrors({});
  };

  const submit = (): void => {
    const validation = validateFeedback(draft, identifiedSpecimenId);
    if (!validation.ok) {
      setErrors(validation.errors);
      fields.focusFirstError(validation.errors);
      return;
    }
    save.mutate(
      { payload: validation.payload, exists },
      {
        onSuccess: () => {
          const message = exists
            ? 'Actualizamos tu evaluación.'
            : 'Guardamos tu evaluación. Gracias por ayudar a mejorar el reconocimiento.';
          // El aviso de éxito se lee solo al aparecer.
          setConfirmation(message);
        },
      },
    );
  };

  // La roca que identificó la app no se ofrece como sugerencia: sería contradictorio.
  const suggestionOptions = (options.data ?? [])
    .filter((option) => option.id !== identifiedSpecimenId)
    .map((option) => ({ value: option.id, label: option.name }));

  return (
    <View style={styles.form}>
      {saved ? (
        <AppText variant="small" tone="textMuted">
          {`Puedes cambiar tu evaluación cuando quieras (última versión: ${formatDateTime(saved.updatedAt)}).`}
        </AppText>
      ) : null}

      <ChoiceChips
        label="¿El resultado fue correcto?"
        showLabel={false}
        options={RATING_OPTIONS}
        selected={draft.rating}
        onChange={(rating) => change({ rating })}
        layout="stack"
        error={errors.rating}
      />

      {draft.rating === 'incorrect' ? (
        <QueryBoundary
          query={options}
          loading="Cargando rocas del catálogo"
          errorTitle="No pudimos cargar las rocas"
        >
          {() => (
            <ChoiceChips
              label="¿Qué roca crees que es? (opcional)"
              options={suggestionOptions}
              selected={draft.suggestedSpecimenId}
              onChange={(value) => change({ suggestedSpecimenId: value })}
              allowDeselect
              error={errors.suggestion}
            />
          )}
        </QueryBoundary>
      ) : null}

      <TextField
        ref={fields.refFor('comments')}
        label="Comentario (opcional)"
        value={draft.comments}
        onChangeText={(comments) => change({ comments })}
        error={errors.comments}
        multiline
        maxLength={COMMENTS_MAX_LENGTH}
        showCounter
        placeholder="Por ejemplo: la muestra tiene bandas que no se ven en la foto."
      />

      {save.isError ? (
        <Banner
          tone="danger"
          title="No se guardó la evaluación"
          message={describeError(save.error)}
        />
      ) : null}

      <Button
        label={exists ? 'Guardar cambios' : 'Enviar evaluación'}
        onPress={submit}
        loading={save.isPending}
        disabled={exists && !dirty}
        hint={
          exists && !dirty ? 'Cambia la calificación o el comentario para poder guardar' : undefined
        }
      />
      {confirmation ? <Banner tone="success" message={confirmation} /> : null}
    </View>
  );
}

interface FeedbackFormProps {
  analysisId: string;
  identifiedSpecimenId: string | null;
}

export function FeedbackForm({
  analysisId,
  identifiedSpecimenId,
}: FeedbackFormProps): ReactElement {
  const feedback = useFeedback(analysisId);
  return (
    <Section title="Tu evaluación" description="¿La app identificó bien la roca?">
      <QueryBoundary
        query={feedback}
        loading="Buscando tu evaluación"
        errorTitle="No pudimos cargar tu evaluación"
      >
        {(saved) => (
          <FeedbackEditor
            analysisId={analysisId}
            identifiedSpecimenId={identifiedSpecimenId}
            saved={saved}
          />
        )}
      </QueryBoundary>
    </Section>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.md },
});
