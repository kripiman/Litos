import { type ReactElement, useState } from 'react';
import type { RootScreenProps } from '@/app/navigation/types';
import { type Taxonomy, type TaxonomyKind, useTaxonomy } from '@/features/catalog';
import { describeError } from '@/shared/api/errorMessages';
import { useFieldFocus } from '@/shared/hooks/useFieldFocus';
import { pluralize } from '@/shared/lib/format';
import { conflictFieldErrors } from '@/shared/lib/formErrors';
import { taxonomyLabel } from '@/shared/lib/labels';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { DangerAction } from '@/shared/ui/DangerAction';
import { QueryScreen } from '@/shared/ui/QueryBoundary';
import { Screen } from '@/shared/ui/Screen';
import { TextField } from '@/shared/ui/TextField';
import { AdminNotice } from '../components/AdminNotice';
import { TAXONOMY_TEXT } from '../labels';
import { useDeleteTaxonomy, useSaveTaxonomy } from '../queries';

interface EditorProps {
  kind: TaxonomyKind;
  item: Taxonomy | undefined;
  onDone: () => void;
}

const FIELD_ORDER = ['name'] as const;

function TaxonomyEditor({ kind, item, onDone }: EditorProps): ReactElement {
  const text = TAXONOMY_TEXT[kind];
  const [name, setName] = useState(item?.name ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const save = useSaveTaxonomy(kind);
  const remove = useDeleteTaxonomy(kind);
  const fields = useFieldFocus<'name'>(FIELD_ORDER);

  const markName = (message: string): void => {
    setNameError(message);
    fields.focusFirstError({ name: message });
  };

  const submit = (): void => {
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 60) {
      markName('El nombre debe tener entre 2 y 60 caracteres.');
      return;
    }
    const visible = description.trim();
    save.mutate(
      { payload: { name: trimmed, description: visible === '' ? null : visible }, id: item?.id },
      {
        onSuccess: onDone,
        onError: (error) => {
          if (conflictFieldErrors(error, { name: 'name' }).name) markName(text.duplicate);
        },
      },
    );
  };

  const blocked = (item?.rock_count ?? 0) > 0;

  return (
    <Screen
      footer={
        <>
          <Button
            label={item ? 'Guardar cambios' : text.create}
            onPress={submit}
            loading={save.isPending}
          />
          <Button label="Cancelar" variant="quiet" onPress={onDone} />
        </>
      }
    >
      <AdminNotice text={item ? text.editTitle : text.newTitle} />
      {save.isError ? (
        <Banner
          tone="danger"
          title="No se guardaron los cambios"
          message={describeError(save.error)}
        />
      ) : null}
      <TextField
        ref={fields.refFor('name')}
        label="Nombre interno"
        value={name}
        onChangeText={(value) => {
          setName(value);
          setNameError(undefined);
        }}
        error={nameError}
        hint="Se guarda en minúsculas. Ejemplo: silicato."
        autoCapitalize="none"
        maxLength={60}
      />
      <TextField
        label="Nombre visible (opcional)"
        value={description}
        onChangeText={setDescription}
        hint="Así aparece en la app. Ejemplo: Silicatos."
        maxLength={500}
      />

      {item ? (
        <>
          <AppText variant="small" tone="textMuted">
            {pluralize(
              item.rock_count,
              'roca activa usa este registro.',
              'rocas activas usan este registro.',
            )}
          </AppText>
          <DangerAction
            label={text.deleteLabel}
            icon="delete-outline"
            dialog={{
              title: `¿Eliminar ${taxonomyLabel(item)}?`,
              message: 'Esta acción no se puede deshacer desde la app.',
              confirmLabel: text.deleteLabel,
            }}
            action={remove}
            variables={item.id}
            onDone={onDone}
            disabled={blocked}
            hint={blocked ? 'No se puede eliminar mientras tenga rocas asociadas' : undefined}
          />
          {blocked ? (
            <AppText variant="small" tone="textMuted">
              Para eliminar este registro, primero cambia la clasificación de las rocas que lo usan.
            </AppText>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

export function AdminTaxonomyFormScreen({
  navigation,
  route,
}: RootScreenProps<'AdminTaxonomyForm'>): ReactElement {
  const { kind, id } = route.params;
  const list = useTaxonomy(kind);
  const done = (): void => navigation.goBack();

  if (id === undefined) return <TaxonomyEditor kind={kind} item={undefined} onDone={done} />;
  return (
    <QueryScreen
      query={list}
      loading="Cargando el registro"
      errorTitle="No pudimos cargar el registro"
    >
      {(items) => {
        const item = items.find((entry) => entry.id === id);
        return item ? (
          <TaxonomyEditor kind={kind} item={item} onDone={done} />
        ) : (
          <Screen>
            <Banner
              tone="info"
              message="Este registro ya no existe. Puede que otra persona lo haya eliminado."
            />
          </Screen>
        );
      }}
    </QueryScreen>
  );
}
