import { StackActions, useNavigation } from '@react-navigation/native';
import type { ReactElement } from 'react';
import { Banner, type BannerTone } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';

interface GuestUpgradeBannerProps {
  title: string;
  message: string;
  tone?: BannerTone;
  /** Texto del botón para crear la cuenta. */
  actionLabel?: string;
  /** Agrega "Ya tengo cuenta" para iniciar sesión. */
  withLogin?: boolean;
  /** Reemplaza la pantalla actual en vez de abrir otra encima (desde el inicio de sesión). */
  replace?: boolean;
}

/** Invita a un invitado a crear su cuenta, que conserva su avance. */
export function GuestUpgradeBanner({
  title,
  message,
  tone = 'notice',
  actionLabel = 'Crear cuenta y conservar avance',
  withLogin = false,
  replace = false,
}: GuestUpgradeBannerProps): ReactElement {
  const navigation = useNavigation();
  const openRegister = (): void => {
    if (replace) navigation.dispatch(StackActions.replace('Register'));
    else navigation.navigate('Register');
  };
  return (
    <Banner tone={tone} title={title} message={message}>
      <Button
        label={actionLabel}
        variant={withLogin ? 'primary' : 'secondary'}
        onPress={openRegister}
      />
      {withLogin ? (
        <Button
          label="Ya tengo cuenta"
          variant="secondary"
          onPress={() => navigation.navigate('Login')}
        />
      ) : null}
    </Banner>
  );
}
