import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { HIDDEN_FROM_READER } from '@/shared/a11y/hidden';
import { describeError } from '@/shared/api/errorMessages';
import { GUEST_RECOGNITION_LIMIT } from '@/shared/model/user';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Screen } from '@/shared/ui/Screen';
import { useStartGuest } from '../queries';
import { type SessionNotice, useSessionStore } from '../session.store';

const TAGLINE = 'Fotografía una roca, descubre qué es y guárdala en tu colección.';

const NOTICES = {
  expired: {
    tone: 'info',
    message: 'Tu sesión terminó. Inicia sesión otra vez o empieza una sesión nueva como invitado.',
  },
  accountDeleted: {
    tone: 'success',
    message: 'Eliminamos tu cuenta y sus datos personales.',
  },
} as const satisfies Record<SessionNotice, { tone: 'info' | 'success'; message: string }>;

export function WelcomeScreen({ navigation }: RootScreenProps<'Welcome'>): ReactElement {
  const notice = useSessionStore((state) =>
    state.session.status === 'signedOut' ? state.session.notice : null,
  );
  const startGuest = useStartGuest();

  return (
    <Screen
      edges={['top', 'left', 'right', 'bottom']}
      footer={
        <>
          <Button
            label="Probar sin cuenta"
            icon="camera-outline"
            onPress={() => startGuest.mutate()}
            loading={startGuest.isPending}
            hint={`Abre una sesión de invitado con ${GUEST_RECOGNITION_LIMIT} reconocimientos`}
          />
          <AppText variant="caption" tone="textMuted" align="center">
            {`Como invitado tienes ${GUEST_RECOGNITION_LIMIT} reconocimientos y tu avance dura mientras la sesión siga activa.`}
          </AppText>
          <View style={styles.accountRow}>
            <View style={styles.flex}>
              <Button
                label="Crear cuenta"
                variant="secondary"
                onPress={() => navigation.navigate('Register')}
              />
            </View>
            <View style={styles.flex}>
              <Button
                label="Iniciar sesión"
                variant="secondary"
                onPress={() => navigation.navigate('Login')}
              />
            </View>
          </View>
        </>
      }
    >
      <View style={styles.vitrine}>
        <View style={styles.spotlight}>
          <Icon name="pickaxe" size={72} color={palette.amber} />
        </View>
        <View style={styles.placard}>
          {/* El primer encabezado de la pantalla: quien salta entre títulos empieza aquí. */}
          <AppText variant="display" header accessibilityLabel="Litos, del griego lithos, piedra">
            Litos
          </AppText>
          <AppText variant="scientific" tone="textMuted" {...HIDDEN_FROM_READER}>
            del griego lithos, piedra
          </AppText>
          <View style={styles.rule} />
          <AppText tone="text">{TAGLINE}</AppText>
        </View>
      </View>

      {notice ? (
        <Banner tone={NOTICES[notice].tone} message={NOTICES[notice].message} live />
      ) : null}
      {startGuest.isError ? (
        <Banner
          tone="danger"
          title="No pudimos abrir la sesión de invitado"
          message={describeError(startGuest.error)}
        />
      ) : null}

      <View style={styles.paths}>
        <AppText variant="heading" header>
          Con una cuenta
        </AppText>
        <AppText tone="textMuted">
          Reconoces rocas sin límite, tu colección y tus logros quedan guardados y puedes evaluar
          cada resultado.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  vitrine: {
    borderRadius: radius.md,
    backgroundColor: palette.vitrine,
    borderWidth: 1,
    borderColor: palette.line,
    overflow: 'hidden',
    marginTop: space.lg,
  },
  spotlight: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: space.xxl,
    backgroundColor: palette.vitrineRaised,
  },
  placard: { padding: space.lg, gap: space.xs },
  rule: { height: 1, backgroundColor: palette.line, marginVertical: space.xs },
  paths: { gap: space.xs },
  accountRow: { flexDirection: 'row', gap: space.xs },
  flex: { flex: 1 },
});
