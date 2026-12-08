import { Image } from 'expo-image';
import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { SpecimenImage, useTaxonomy } from '@/features/catalog';
import { describeError } from '@/shared/api/errorMessages';
import { useFieldFocus } from '@/shared/hooks/useFieldFocus';
import { conflictFieldErrors, type FieldErrors } from '@/shared/lib/formErrors';
import { RARITY_LABELS, rarityValues, taxonomyOptions } from '@/shared/lib/labels';
import { PickProblemBanner } from '@/shared/media/PickProblemBanner';
import {
  type PickedImage,
  type PickProblem,
  useImageSelection,
} from '@/shared/media/useImageSelection';
import type { Specimen } from '@/shared/model/specimen';
import { palette, radius, space } from '@/shared/theme/tokens';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { ChoiceChips } from '@/shared/ui/ChoiceChips';
import { DangerAction } from '@/shared/ui/DangerAction';
import { QueryBoundary, QueryScreen } from '@/shared/ui/QueryBoundary';
import { Screen } from '@/shared/ui/Screen';
import { Section } from '@/shared/ui/Section';
import { SwitchRow } from '@/shared/ui/SwitchRow';
import { TextField } from '@/shared/ui/TextField';
import { AdminNotice } from '../components/AdminNotice';
import { useDeleteRock, useRock, useSaveRock } from '../queries';
import {
  type RockFormField,
  type RockFormState,
  rockFormFrom,
  validateRockForm,
} from '../rockForm';

const RARITY_OPTIONS = rarityValues.map((value) => ({ value, label: RARITY_LABELS[value] }));
const CONFLICT_FIELDS = { scientific_name: 'scientificName' } as const satisfies Partial<
  Record<string, RockFormField>
>;

/** Campos en el orden de la pantalla, para llevar el foco al primero con error. */
const FIELD_ORDER = [
  'image',
  'name',
  'scientificName',
  'description',
  'categoryId',
  'typeId',
  'rarity',
  'hardnessMin',
  'hardnessMax',
  'luster',
  'color',
  'streak',
  'formula',
] as const satisfies readonly RockFormField[];

type TextFieldName = {
  [Field in keyof RockFormState]: RockFormState[Field] extends string ? Field : never;
}[keyof RockFormState];

interface EditorProps {
  rock: Specimen | undefined;
  onDone: () => void;
}

function RockEditor({ rock, onDone }: EditorProps): ReactElement {
  const isNew = rock === undefined;
  const [form, setForm] = useState<RockFormState>(() => rockFormFrom(rock));
  const [image, setImage] = useState<PickedImage | null>(null);
  const [pickProblem, setPickProblem] = useState<PickProblem | null>(null);
  const [errors, setErrors] = useState<FieldErrors<RockFormField>>({});
  const categories = useTaxonomy('category');
  const types = useTaxonomy('type');
  const save = useSaveRock();
  const remove = useDeleteRock();
  const { pick, picking } = useImageSelection();
  const fields = useFieldFocus<RockFormField>(FIELD_ORDER);

  const set = <Field extends keyof RockFormState>(
    field: Field,
    value: RockFormState[Field],
  ): void => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };
  const text = (field: TextFieldName) => (value: string) => set(field, value);

  const choosePhoto = async (): Promise<void> => {
    setPickProblem(null);
    const outcome = await pick('library');
    if (outcome.kind === 'picked') {
      setImage(outcome.image);
      setErrors((current) => ({ ...current, image: undefined }));
    } else if (outcome.kind !== 'cancelled') {
      setPickProblem(outcome);
    }
  };

  const submit = (): void => {
    const validation = validateRockForm(form, { isNew, hasImage: image !== null });
    if (!validation.ok) {
      setErrors(validation.errors);
      fields.focusFirstError(validation.errors);
      return;
    }
    save.mutate(
      { id: rock?.id, payload: validation.payload, image },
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
            label={isNew ? 'Crear roca' : 'Guardar cambios'}
            onPress={submit}
            loading={save.isPending}
          />
          <Button label="Cancelar" variant="quiet" onPress={onDone} />
        </>
      }
    >
      <AdminNotice text={rock ? `Editando ${rock.name_es}` : 'Nueva roca del catálogo'} />
      {save.isError ? (
        <Banner tone="danger" title="No se guardó la roca" message={describeError(save.error)} />
      ) : null}

      <Section
        title="Foto"
        description={
          isNew
            ? 'Obligatoria. Se muestra en el catálogo.'
            : 'Elige una nueva solo si quieres reemplazar la actual.'
        }
      >
        {image ? (
          <View style={styles.preview}>
            <Image
              source={{ uri: image.uri }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              accessible
              accessibilityLabel="Foto nueva elegida"
            />
          </View>
        ) : rock ? (
          <SpecimenImage
            path={rock.full_image_url ?? rock.thumbnail_url}
            name={rock.name_es}
            height={180}
          />
        ) : null}
        <Button
          label={image || rock ? 'Cambiar foto' : 'Elegir foto'}
          icon="image-outline"
          variant="secondary"
          onPress={() => void choosePhoto()}
          loading={picking}
        />
        {pickProblem ? <PickProblemBanner problem={pickProblem} /> : null}
        {errors.image ? <Banner tone="danger" message={errors.image} live={false} /> : null}
      </Section>

      <Section title="Identificación">
        <TextField
          ref={fields.refFor('name')}
          label="Nombre"
          value={form.name}
          onChangeText={text('name')}
          error={errors.name}
          maxLength={150}
        />
        <TextField
          ref={fields.refFor('scientificName')}
          label={isNew ? 'Nombre científico (opcional)' : 'Nombre científico'}
          value={form.scientificName}
          onChangeText={text('scientificName')}
          error={errors.scientificName}
          hint={isNew ? 'Debe ser único. Si lo dejas vacío se usa el nombre.' : 'Debe ser único.'}
          maxLength={150}
        />
        <TextField
          ref={fields.refFor('description')}
          label="Descripción"
          value={form.description}
          onChangeText={text('description')}
          error={errors.description}
          multiline
          maxLength={5000}
          showCounter
        />
      </Section>

      <Section title="Clasificación">
        <QueryBoundary
          query={categories}
          loading="Cargando categorías"
          errorTitle="No pudimos cargar las categorías"
        >
          {(items) => (
            <ChoiceChips
              label="Categoría"
              options={taxonomyOptions(items)}
              selected={form.categoryId}
              onChange={(value) => set('categoryId', value)}
              error={errors.categoryId}
            />
          )}
        </QueryBoundary>
        <QueryBoundary
          query={types}
          loading="Cargando tipos"
          errorTitle="No pudimos cargar los tipos"
        >
          {(items) => (
            <ChoiceChips
              label="Tipo"
              options={taxonomyOptions(items)}
              selected={form.typeId}
              onChange={(value) => set('typeId', value)}
              error={errors.typeId}
            />
          )}
        </QueryBoundary>
        {rock && form.rarity === null ? (
          <Banner
            tone="notice"
            title="Rareza no reconocida"
            message="Esta versión de la app no reconoce la rareza guardada. Elige una antes de guardar."
          />
        ) : null}
        <ChoiceChips
          label="Rareza"
          options={RARITY_OPTIONS}
          selected={form.rarity}
          onChange={(value) => set('rarity', value)}
          error={errors.rarity}
        />
      </Section>

      <Section title="Características">
        <View style={styles.pair}>
          <View style={styles.flex}>
            <TextField
              ref={fields.refFor('hardnessMin')}
              label="Dureza mínima"
              value={form.hardnessMin}
              onChangeText={text('hardnessMin')}
              error={errors.hardnessMin}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.flex}>
            <TextField
              ref={fields.refFor('hardnessMax')}
              label="Dureza máxima"
              value={form.hardnessMax}
              onChangeText={text('hardnessMax')}
              error={errors.hardnessMax}
              hint="Si la dejas vacía, igual a la mínima."
              keyboardType="decimal-pad"
            />
          </View>
        </View>
        <TextField
          ref={fields.refFor('luster')}
          label="Brillo (opcional)"
          value={form.luster}
          onChangeText={text('luster')}
          maxLength={500}
        />
        <TextField
          ref={fields.refFor('color')}
          label="Color (opcional)"
          value={form.color}
          onChangeText={text('color')}
          maxLength={500}
        />
        <TextField
          ref={fields.refFor('streak')}
          label="Raya (opcional)"
          value={form.streak}
          onChangeText={text('streak')}
          maxLength={500}
        />
        <TextField
          ref={fields.refFor('formula')}
          label="Fórmula química (opcional)"
          value={form.formula}
          onChangeText={text('formula')}
          maxLength={500}
          autoCapitalize="none"
        />
        <SwitchRow
          label="Magnética"
          description="La atrae un imán."
          value={form.magnetism}
          onValueChange={(value) => set('magnetism', value)}
        />
      </Section>

      {rock ? (
        <Section title="Visibilidad">
          <SwitchRow
            label="Activa en el catálogo"
            description="Si la desactivas, deja de aparecer en la app pero conserva su historial."
            value={form.isActive}
            onValueChange={(value) => set('isActive', value)}
          />
          <DangerAction
            label="Eliminar roca"
            icon="delete-outline"
            dialog={{
              title: `¿Eliminar ${rock.name_es}?`,
              message:
                'Deja de aparecer en el catálogo y en los reconocimientos nuevos. Las colecciones conservan su registro.',
              confirmLabel: 'Eliminar roca',
            }}
            action={remove}
            variables={rock.id}
            onDone={onDone}
          />
        </Section>
      ) : null}
    </Screen>
  );
}

export function AdminRockFormScreen({
  navigation,
  route,
}: RootScreenProps<'AdminRockForm'>): ReactElement {
  const { rockId } = route.params;
  const rock = useRock(rockId);
  const done = (): void => navigation.goBack();

  if (rockId === undefined) return <RockEditor rock={undefined} onDone={done} />;
  return (
    <QueryScreen query={rock} loading="Cargando la roca" errorTitle="No pudimos abrir la roca">
      {(data) => <RockEditor rock={data} onDone={done} />}
    </QueryScreen>
  );
}

const styles = StyleSheet.create({
  preview: {
    height: 180,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: palette.vitrineRaised,
  },
  pair: { flexDirection: 'row', gap: space.sm },
  flex: { flex: 1 },
});
