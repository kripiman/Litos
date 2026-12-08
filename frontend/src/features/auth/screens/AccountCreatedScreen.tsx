import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import type { Progress } from '@/features/progress';
import { pluralize } from '@/shared/lib/format';
import { palette, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Screen } from '@/shared/ui/Screen';
import { useCurrentUser } from '../session.store';

export type AccountCreatedProgress = Pick<
  Progress,
  'total_recognitions' | 'total_discovered' | 'total_achievements_unlocked'
>;

interface AccountCreatedScreenProps extends RootScreenProps<'AccountCreated'> {
  progress: AccountCreatedProgress | undefined;
}

/** Detalle del avance transferido; mientras carga el progreso, un resumen general. */
function migratedMessage(progress: AccountCreatedProgress | undefined): string {
  if (!progress) return 'Tus reconocimientos, tu colección y tus logros pasaron a la cuenta.';
  return `La cuenta conserva ${pluralize(progress.total_recognitions, 'reconocimiento', 'reconocimientos')}, ${pluralize(progress.total_discovered, 'roca', 'rocas')} en tu colección y ${pluralize(progress.total_achievements_unlocked, 'logro', 'logros')}.`;
}

/** Resultado de crear la cuenta desde una sesión de invitado: si el avance se transfirió o no. */
export function AccountCreatedScreen({
  navigation,
  route,
  progress,
}: AccountCreatedScreenProps): ReactElement {
  const { migrated } = route.params;
  const email = useCurrentUser()?.email;

  const goToProgress = (): void => navigation.popTo('Tabs', { screen: 'Progress' });

  return (
    <Screen footer={<Button label="Ver mi progreso" onPress={goToProgress} />}>
      <View style={styles.header}>
        <Icon name="account-check-outline" size={48} color={palette.amber} />
        <AppText variant="title" header align="center">
          Tu cuenta está lista
        </AppText>
        {email ? <AppText align="center">{`Ya entraste como ${email}.`}</AppText> : null}
        <AppText tone="textMuted" align="center">
          Desde ahora reconoces rocas sin límite y puedes evaluar cada resultado.
        </AppText>
      </View>

      {migrated ? (
        <Banner
          tone="success"
          title="Tu avance de invitado se transfirió"
          message={migratedMessage(progress)}
        />
      ) : (
        <Banner
          tone="danger"
          title="El avance de invitado no se pudo transferir"
          message="Esa sesión de invitado ya no era válida, así que la cuenta empieza vacía. Tus próximos reconocimientos quedarán guardados en ella."
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', gap: space.sm, marginTop: space.lg },
});
