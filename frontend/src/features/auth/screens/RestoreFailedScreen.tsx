import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { palette, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Screen } from '@/shared/ui/Screen';
import { endSession, restoreSession } from '../sessionLifecycle';

/** Hay una sesión guardada pero el servidor no pudo validarla: se ofrece reintentar sin perderla. */
export function RestoreFailedScreen(): ReactElement {
  const [retrying, setRetrying] = useState(false);

  const retry = (): void => {
    setRetrying(true);
    void restoreSession().finally(() => setRetrying(false));
  };

  return (
    <Screen
      edges={['top', 'left', 'right', 'bottom']}
      footer={
        <>
          <Button label="Reintentar" icon="refresh" onPress={retry} loading={retrying} />
          <Button
            label="Salir de esta sesión"
            variant="quiet"
            onPress={() => {
              void endSession(null);
            }}
            hint="Borra la sesión guardada en este teléfono y vuelve a la pantalla de inicio"
          />
        </>
      }
    >
      <View style={styles.body} accessibilityLiveRegion="polite">
        <Icon name="cloud-alert-outline" size={48} color={palette.danger} />
        <AppText variant="title" header align="center">
          No pudimos verificar tu sesión
        </AppText>
        <AppText tone="textMuted" align="center">
          El servidor no respondió o respondió con un error. Tu sesión sigue guardada en este
          teléfono: revisa la conexión y que el backend esté encendido, y vuelve a intentar.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { alignItems: 'center', gap: space.sm, marginTop: space.xxl },
});
