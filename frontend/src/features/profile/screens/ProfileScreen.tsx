import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { TabScreenProps } from '@/app/navigation/types';
import {
  GuestUpgradeBanner,
  type Profile,
  useDeleteAccount,
  useProfile,
  useSignOut,
} from '@/features/auth';
import { HIDDEN_FROM_READER } from '@/shared/a11y/hidden';
import { describeError } from '@/shared/api/errorMessages';
import { formatDate } from '@/shared/lib/format';
import { displayNameOf, GUEST_RECOGNITION_LIMIT, ROLE_LABELS } from '@/shared/model/user';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { DangerAction } from '@/shared/ui/DangerAction';
import { Icon } from '@/shared/ui/Icon';
import { ListRow } from '@/shared/ui/ListRow';
import { QueryScreen } from '@/shared/ui/QueryBoundary';
import { Screen } from '@/shared/ui/Screen';
import { Section } from '@/shared/ui/Section';

/** Cerrar sesión significa cosas distintas para un invitado (pierde su avance) y para una cuenta. */
const SIGN_OUT_COPY = {
  guest: {
    button: 'Terminar sesión de invitado',
    title: '¿Terminar la sesión de invitado?',
    message:
      'Perderás los reconocimientos, la colección y los logros de esta sesión. Si quieres conservarlos, crea una cuenta antes.',
    confirm: 'Terminar y perder el avance',
    destructive: true,
  },
  account: {
    button: 'Cerrar sesión',
    title: '¿Cerrar sesión?',
    message:
      'Tu colección queda guardada en la cuenta. Podrás volver a entrar con tu correo y contraseña.',
    confirm: 'Cerrar sesión',
    destructive: false,
  },
} as const;

function Identity({ user }: { user: Profile }): ReactElement {
  const name = displayNameOf(user);
  return (
    <View style={styles.identity}>
      <View style={styles.avatar} {...HIDDEN_FROM_READER}>
        <AppText variant="title" tone="onAmber">
          {name.charAt(0).toUpperCase()}
        </AppText>
      </View>
      <View style={styles.flex}>
        <AppText variant="title" header>
          {name}
        </AppText>
        <AppText variant="small" tone="textMuted">
          {user.role === 'guest' ? 'Sesión de invitado' : (user.email ?? '')}
        </AppText>
        <View style={styles.role}>
          <Icon
            name={user.role === 'admin' ? 'shield-account-outline' : 'account-outline'}
            size={16}
            color={palette.textMuted}
          />
          <AppText variant="caption" tone="textMuted">
            {`${ROLE_LABELS[user.role]}. Nivel ${user.current_level}, ${user.experience_points} XP`}
          </AppText>
        </View>
      </View>
    </View>
  );
}

export function ProfileScreen({ navigation }: TabScreenProps<'Profile'>): ReactElement {
  const profile = useProfile();
  const signOut = useSignOut();
  const deleteAccount = useDeleteAccount();
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);

  return (
    <QueryScreen
      query={profile}
      loading="Cargando tu perfil"
      errorTitle="No pudimos cargar tu perfil"
    >
      {(user) => {
        const isGuest = user.role === 'guest';
        const signOutCopy = SIGN_OUT_COPY[isGuest ? 'guest' : 'account'];
        const quota = user.guest_quota;
        return (
          <Screen refreshing={profile.isRefetching} onRefresh={() => void profile.refetch()}>
            <Identity user={user} />

            {isGuest ? (
              <GuestUpgradeBanner
                title={`Te quedan ${quota?.remaining ?? 0} de ${quota?.limit ?? GUEST_RECOGNITION_LIMIT} reconocimientos`}
                message="Crea una cuenta para reconocer sin límite. Tu avance de esta sesión pasa a la cuenta."
                withLogin
              />
            ) : null}

            <Section grouped>
              <ListRow
                icon="history"
                title="Mis reconocimientos"
                onPress={() => navigation.navigate('AnalysisHistory')}
              />
              {isGuest ? null : (
                <>
                  <ListRow
                    icon="message-draw"
                    title="Mis evaluaciones"
                    subtitle="Resultados que calificaste"
                    onPress={() => navigation.navigate('MyFeedback')}
                  />
                  <ListRow
                    icon="account-edit-outline"
                    title="Editar perfil"
                    subtitle="Nombre visible, usuario y teléfono"
                    onPress={() => navigation.navigate('EditProfile')}
                  />
                </>
              )}
            </Section>

            {user.createdAt ? (
              <AppText variant="caption" tone="textMuted">
                {`${isGuest ? 'Sesión iniciada' : 'Cuenta creada'} el ${formatDate(user.createdAt)}`}
              </AppText>
            ) : null}

            <View style={styles.actions}>
              {signOut.isError ? (
                <Banner tone="danger" message={describeError(signOut.error)} />
              ) : null}
              <Button
                label={signOutCopy.button}
                variant="secondary"
                icon="logout"
                onPress={() => setConfirmingSignOut(true)}
              />
              {isGuest ? null : (
                <DangerAction
                  label="Eliminar mi cuenta"
                  icon="delete-outline"
                  dialog={{
                    title: '¿Eliminar tu cuenta?',
                    message:
                      'Se borran tus datos personales y pierdes el acceso a tu colección. Esta acción no se puede deshacer.',
                    confirmLabel: 'Eliminar cuenta',
                  }}
                  action={deleteAccount}
                  variables={undefined}
                  onDone={() => undefined}
                />
              )}
            </View>

            <ConfirmDialog
              visible={confirmingSignOut}
              title={signOutCopy.title}
              message={signOutCopy.message}
              confirmLabel={signOutCopy.confirm}
              destructive={signOutCopy.destructive}
              busy={signOut.isPending}
              onCancel={() => setConfirmingSignOut(false)}
              onConfirm={() =>
                signOut.mutate(undefined, { onSettled: () => setConfirmingSignOut(false) })
              }
            />
          </Screen>
        );
      }}
    </QueryScreen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: palette.amber,
    alignItems: 'center',
    justifyContent: 'center',
  },
  role: { flexDirection: 'row', alignItems: 'center', gap: space.xxs, marginTop: space.xxs },
  actions: { gap: space.xs },
  flex: { flex: 1 },
});
