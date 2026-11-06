import { type ReactElement, useState } from 'react';
import type { RootScreenProps } from '@/app/navigation/types';
import { isApiError } from '@/shared/api/ApiError';
import { describeError } from '@/shared/api/errorMessages';
import { useFieldFocus } from '@/shared/hooks/useFieldFocus';
import { collectFieldErrors, type FieldErrors } from '@/shared/lib/formErrors';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';
import { TextField } from '@/shared/ui/TextField';
import { GuestUpgradeBanner } from '../components/GuestUpgradeBanner';
import { useLogin } from '../queries';
import { useIsGuest } from '../session.store';
import { type LoginForm, type LoginFormField, loginFormSchema } from '../validation';

const FIELD_ORDER = ['email', 'password'] as const satisfies readonly LoginFormField[];

export function LoginScreen({ navigation }: RootScreenProps<'Login'>): ReactElement {
  const [form, setForm] = useState<LoginForm>({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<LoginFormField>>({});
  const fields = useFieldFocus<LoginFormField>(FIELD_ORDER);
  const isGuest = useIsGuest();
  const login = useLogin();

  const update = (field: LoginFormField) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = (): void => {
    const parsed = loginFormSchema.safeParse(form);
    if (!parsed.success) {
      const found = collectFieldErrors<LoginFormField>(parsed.error);
      setErrors(found);
      fields.focusFirstError(found);
      return;
    }
    // Al entrar con otra cuenta la navegación se reinicia y esta pantalla desaparece sola. Si
    // sigue montada es porque la cuenta es la misma que ya estaba abierta: se cierra a mano.
    login.mutate(parsed.data, {
      onSuccess: () => {
        if (navigation.canGoBack()) navigation.goBack();
      },
    });
  };

  return (
    <Screen
      footer={
        <>
          <Button label="Iniciar sesión" onPress={submit} loading={login.isPending} />
          <Button
            label="No tengo cuenta: crear una"
            variant="quiet"
            onPress={() => navigation.replace('Register')}
          />
        </>
      }
    >
      <AppText variant="title" header>
        Entra a tu colección
      </AppText>

      {isGuest ? (
        <GuestUpgradeBanner
          title="El avance de invitado no se transfiere al iniciar sesión"
          message="Si entras con una cuenta que ya existe, los reconocimientos de esta sesión de invitado no pasan a ella. Para conservarlos, crea una cuenta nueva."
          replace
        />
      ) : null}

      {login.isError ? (
        <Banner
          tone="danger"
          title="No pudiste iniciar sesión"
          message={loginErrorMessage(login.error)}
        />
      ) : null}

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
        onSubmitEditing={() => fields.focusField('password')}
        submitBehavior="submit"
        placeholder="nombre@dominio.cl"
      />
      <TextField
        ref={fields.refFor('password')}
        label="Contraseña"
        value={form.password}
        onChangeText={update('password')}
        error={errors.password}
        secret
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
    </Screen>
  );
}

function loginErrorMessage(error: unknown): string {
  // En el login, 401 y 403 hablan de las credenciales y de la cuenta, no de una sesión vencida.
  if (isApiError(error) && error.kind === 'http') {
    if (error.status === 401)
      return 'El correo o la contraseña no coinciden. Revísalos e intenta de nuevo.';
    if (error.status === 403) return 'Esta cuenta está suspendida. Contacta a un administrador.';
  }
  return describeError(error);
}
