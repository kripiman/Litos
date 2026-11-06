import { type ReactElement, useState } from 'react';
import type { RootScreenProps } from '@/app/navigation/types';
import { type Profile, useProfile } from '@/features/auth';
import { announce } from '@/shared/a11y/announce';
import { describeError } from '@/shared/api/errorMessages';
import { useFieldFocus } from '@/shared/hooks/useFieldFocus';
import { collectFieldErrors, conflictFieldErrors, type FieldErrors } from '@/shared/lib/formErrors';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { QueryScreen } from '@/shared/ui/QueryBoundary';
import { Screen } from '@/shared/ui/Screen';
import { TextField } from '@/shared/ui/TextField';
import type { ProfileChanges } from '../api';
import { useUpdateProfile } from '../queries';
import { type ProfileForm, type ProfileFormField, profileFormSchema } from '../validation';

/** Campo del backend que informa un 409 → campo del formulario. */
const CONFLICT_FIELDS = { userName: 'userName', phone: 'phone' } as const satisfies Partial<
  Record<string, ProfileFormField>
>;

const FIELD_ORDER = [
  'displayName',
  'userName',
  'phone',
] as const satisfies readonly ProfileFormField[];

function formFrom(profile: Profile): ProfileForm {
  return {
    displayName: profile.display_name ?? '',
    userName: profile.userName ?? '',
    phone: profile.phone ?? '',
  };
}

/** Solo se envían los campos que cambiaron y no quedaron vacíos (el backend no admite vaciarlos). */
function changesBetween(form: ProfileForm, profile: Profile): ProfileChanges {
  const original = formFrom(profile);
  const changes: ProfileChanges = {};
  const displayName = form.displayName.trim();
  const userName = form.userName.trim();
  const phone = form.phone.trim();
  if (displayName !== '' && displayName !== original.displayName)
    changes.display_name = displayName;
  if (userName !== '' && userName !== original.userName) changes.userName = userName;
  if (phone !== '' && phone !== original.phone) changes.phone = phone;
  return changes;
}

function ProfileEditor({
  profile,
  onDone,
}: {
  profile: Profile;
  onDone: () => void;
}): ReactElement {
  const [form, setForm] = useState<ProfileForm>(() => formFrom(profile));
  const [errors, setErrors] = useState<FieldErrors<ProfileFormField>>({});
  const update = useUpdateProfile();
  const fields = useFieldFocus<ProfileFormField>(FIELD_ORDER);
  const changes = changesBetween(form, profile);
  const hasChanges = Object.keys(changes).length > 0;

  const set = (field: ProfileFormField) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = (): void => {
    const parsed = profileFormSchema.safeParse(form);
    if (!parsed.success) {
      const found = collectFieldErrors<ProfileFormField>(parsed.error);
      setErrors(found);
      fields.focusFirstError(found);
      return;
    }
    update.mutate(changes, {
      onSuccess: () => {
        announce('Guardamos tu perfil.');
        onDone();
      },
      onError: (error) => {
        const conflicts = conflictFieldErrors(error, CONFLICT_FIELDS);
        setErrors((current) => ({ ...current, ...conflicts }));
        fields.focusFirstError(conflicts);
      },
    });
  };

  return (
    <Screen
      footer={
        <>
          <Button
            label="Guardar cambios"
            onPress={submit}
            loading={update.isPending}
            disabled={!hasChanges}
          />
          <Button label="Cancelar" variant="quiet" onPress={onDone} />
        </>
      }
    >
      {update.isError ? (
        <Banner
          tone="danger"
          title="No guardamos los cambios"
          message={describeError(update.error)}
        />
      ) : null}
      <TextField
        ref={fields.refFor('displayName')}
        label="Nombre visible"
        value={form.displayName}
        onChangeText={set('displayName')}
        error={errors.displayName}
        maxLength={60}
        autoComplete="name"
      />
      <TextField
        ref={fields.refFor('userName')}
        label="Nombre de usuario"
        value={form.userName}
        onChangeText={set('userName')}
        error={errors.userName}
        maxLength={30}
        autoCapitalize="none"
        autoComplete="username"
      />
      <TextField
        ref={fields.refFor('phone')}
        label="Teléfono (opcional)"
        value={form.phone}
        onChangeText={set('phone')}
        error={errors.phone}
        maxLength={30}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
    </Screen>
  );
}

export function EditProfileScreen({ navigation }: RootScreenProps<'EditProfile'>): ReactElement {
  const profile = useProfile();
  return (
    <QueryScreen
      query={profile}
      loading="Cargando tu perfil"
      errorTitle="No pudimos cargar tu perfil"
    >
      {(data) => <ProfileEditor profile={data} onDone={() => navigation.goBack()} />}
    </QueryScreen>
  );
}
