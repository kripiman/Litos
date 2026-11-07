import { type ReactElement, useState } from 'react';
import type { RootScreenProps } from '@/app/navigation/types';
import { describeError } from '@/shared/api/errorMessages';
import { useFieldFocus } from '@/shared/hooks/useFieldFocus';
import { pluralize } from '@/shared/lib/format';
import { collectFieldErrors, conflictFieldErrors, type FieldErrors } from '@/shared/lib/formErrors';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';
import { TextField } from '@/shared/ui/TextField';
import { useProfile, useRegister } from '../queries';
import { useIsGuest } from '../session.store';
import { type RegisterForm, type RegisterFormField, registerFormSchema } from '../validation';

const EMPTY_FORM: RegisterForm = {
  displayName: '',
  userName: '',
  email: '',
  password: '',
  passwordConfirm: '',
};

/** Campo del backend que informa un 409 → campo del formulario. */
const CONFLICT_FIELDS = { email: 'email', userName: 'userName' } as const satisfies Partial<
  Record<string, RegisterFormField>
>;

const FIELD_ORDER = [
  'displayName',
  'userName',
  'email',
  'password',
  'passwordConfirm',
] as const satisfies readonly RegisterFormField[];

export function RegisterScreen({ navigation }: RootScreenProps<'Register'>): ReactElement {
  const [form, setForm] = useState<RegisterForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors<RegisterFormField>>({});
  const fields = useFieldFocus<RegisterFormField>(FIELD_ORDER);
  const isGuest = useIsGuest();
  const profile = useProfile();
  const registerAccount = useRegister();

  const update = (field: RegisterFormField) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = (): void => {
    const parsed = registerFormSchema.safeParse(form);
    if (!parsed.success) {
      const found = collectFieldErrors<RegisterFormField>(parsed.error);
      setErrors(found);
      fields.focusFirstError(found);
      return;
    }
    const { email, password, userName, displayName } = parsed.data;
    registerAccount.mutate(
      {
        email,
        password,
        ...(userName ? { userName } : {}),
        ...(displayName ? { display_name: displayName } : {}),
      },
      {
        onSuccess: (outcome) => {
          if (outcome.fromGuest)
            navigation.replace('AccountCreated', { migrated: outcome.migrated });
        },
        onError: (error) => {
          const conflicts = conflictFieldErrors(error, CONFLICT_FIELDS);
          setErrors((current) => ({ ...current, ...conflicts }));
          fields.focusFirstError(conflicts);
        },
      },
    );
  };

  const guestRecognitions = profile.data?.guest_quota?.used ?? 0;
  const guestRocks = profile.data?.collection_count ?? 0;

  return (
    <Screen
      footer={
        <>
          <Button label="Crear cuenta" onPress={submit} loading={registerAccount.isPending} />
          <Button
            label="Ya tengo cuenta: iniciar sesión"
            variant="quiet"
            onPress={() => navigation.replace('Login')}
          />
        </>
      }
    >
      <AppText variant="title" header>
        Crea tu cuenta
      </AppText>

      {isGuest ? (
        <Banner
          tone="info"
          title="Tu avance de invitado pasa a la cuenta"
          message={
            guestRecognitions > 0
              ? `Llevas ${pluralize(guestRecognitions, 'reconocimiento', 'reconocimientos')} y ${pluralize(guestRocks, 'roca', 'rocas')} en tu colección. Al crear la cuenta se conservan junto con tus logros.`
              : 'Lo que reconozcas desde ahora queda guardado en tu cuenta, sin límite.'
          }
        />
      ) : null}

      {registerAccount.isError ? (
        <Banner
          tone="danger"
          title="No pudimos crear la cuenta"
          message={describeError(registerAccount.error)}
        />
      ) : null}

      <TextField
        ref={fields.refFor('displayName')}
        label="Nombre visible (opcional)"
        value={form.displayName}
        onChangeText={update('displayName')}
        error={errors.displayName}
        hint="Así te verán en la app. Si lo dejas vacío usamos tu nombre de usuario."
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => fields.focusField('userName')}
        maxLength={60}
      />
      <TextField
        ref={fields.refFor('userName')}
        label="Nombre de usuario (opcional)"
        value={form.userName}
        onChangeText={update('userName')}
        error={errors.userName}
        autoCapitalize="none"
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => fields.focusField('email')}
        maxLength={30}
      />
      <TextField
        ref={fields.refFor('email')}
        label="Correo"
        value={form.email}
        onChangeText={update('email')}
        error={errors.email}
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        keyboardType="email-address"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => fields.focusField('password')}
        placeholder="nombre@dominio.cl"
      />
      <TextField
        ref={fields.refFor('password')}
        label="Contraseña"
        value={form.password}
        onChangeText={update('password')}
        error={errors.password}
        hint="Entre 6 y 72 caracteres."
        secret
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => fields.focusField('passwordConfirm')}
      />
      <TextField
        ref={fields.refFor('passwordConfirm')}
        label="Repite la contraseña"
        value={form.passwordConfirm}
        onChangeText={update('passwordConfirm')}
        error={errors.passwordConfirm}
        secret
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
    </Screen>
  );
}
