import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { useCurrentUser } from '@/features/auth';
import { describeError } from '@/shared/api/errorMessages';
import { formatDate } from '@/shared/lib/format';
import { displayNameOf, ROLE_LABELS, STATUS_LABELS } from '@/shared/model/user';
import { palette, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { ChoiceChips } from '@/shared/ui/ChoiceChips';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { QueryScreen } from '@/shared/ui/QueryBoundary';
import { Screen } from '@/shared/ui/Screen';
import { Section } from '@/shared/ui/Section';
import { AdminNotice } from '../components/AdminNotice';
import { ROLE_OPTIONS, STATUS_OPTIONS } from '../labels';
import { useChangeUser, useUser } from '../queries';
import type { UserChange } from '../schemas';

interface ConfirmationCopy {
  title: string;
  message: string;
  destructive: boolean;
}

function confirmationCopy(change: UserChange, name: string, isSelf: boolean): ConfirmationCopy {
  if (change.kind === 'role') {
    if (change.role === 'admin') {
      return {
        title: `¿Dar permisos de administrador a ${name}?`,
        message: 'Podrá gestionar usuarios, el catálogo y los logros.',
        destructive: false,
      };
    }
    return {
      title: `¿Quitar los permisos de administrador a ${name}?`,
      message: isSelf
        ? 'Perderás el acceso al panel de administración en cuanto se guarde el cambio.'
        : 'Dejará de ver el panel de administración.',
      destructive: true,
    };
  }
  if (change.status === 'active') {
    return {
      title: `¿Reactivar la cuenta de ${name}?`,
      message: 'Podrá volver a iniciar sesión.',
      destructive: false,
    };
  }
  return {
    title:
      change.status === 'banned'
        ? `¿Bloquear la cuenta de ${name}?`
        : `¿Suspender la cuenta de ${name}?`,
    message:
      'Sus sesiones abiertas se cierran de inmediato y no podrá iniciar sesión mientras dure el cambio.',
    destructive: true,
  };
}

export function AdminUserDetailScreen({ route }: RootScreenProps<'AdminUserDetail'>): ReactElement {
  const { userId } = route.params;
  const detail = useUser(userId);
  const change = useChangeUser(userId);
  const me = useCurrentUser();
  const [pending, setPending] = useState<UserChange | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const propose = (next: UserChange): void => {
    setDone(null);
    setPending(next);
  };

  const apply = (): void => {
    if (!pending) return;
    change.mutate(pending, {
      onSuccess: () =>
        setDone(
          pending.kind === 'role' ? 'Actualizamos el rol.' : 'Actualizamos el estado de la cuenta.',
        ),
      onSettled: () => setPending(null),
    });
  };

  return (
    <QueryScreen
      query={detail}
      loading="Cargando la cuenta"
      errorTitle="No pudimos abrir la cuenta"
    >
      {({ user, progress }) => {
        const name = displayNameOf(user);
        const isSelf = me?.id === user.id;
        const copy = pending ? confirmationCopy(pending, name, isSelf) : null;
        return (
          <Screen refreshing={detail.isRefetching} onRefresh={() => void detail.refetch()}>
            <AdminNotice text="Gestión de una cuenta" />
            <View style={styles.header}>
              <AppText variant="title" header>
                {name}
              </AppText>
              <AppText tone="textMuted">{user.email ?? 'Sin correo'}</AppText>
              <AppText variant="small" tone="textMuted">
                {`${ROLE_LABELS[user.role]}. Cuenta ${STATUS_LABELS[user.status].toLowerCase()} desde el ${formatDate(user.createdAt)}.`}
              </AppText>
            </View>

            <Section title="Progreso">
              <AppText>
                {`${progress.total_recognitions} reconocimientos, ${progress.total_discovered} de ${progress.total_specimens} rocas descubiertas y ${progress.total_achievements_unlocked} de ${progress.total_achievements_available} logros.`}
              </AppText>
            </Section>

            {change.isError ? (
              <Banner
                tone="danger"
                title="No se aplicó el cambio"
                message={describeError(change.error)}
              />
            ) : null}
            {done ? <Banner tone="success" message={done} /> : null}

            {user.role === 'guest' ? (
              <Banner
                tone="info"
                message="Es una sesión de invitado: su rol no se puede cambiar."
              />
            ) : (
              <ChoiceChips
                label="Rol de la cuenta"
                options={ROLE_OPTIONS}
                selected={user.role}
                onChange={(role) => {
                  if (role !== user.role) propose({ kind: 'role', role });
                }}
              />
            )}

            <ChoiceChips
              label="Estado de la cuenta"
              options={STATUS_OPTIONS}
              selected={user.status}
              onChange={(status) => {
                if (status !== user.status) propose({ kind: 'status', status });
              }}
            />
            {isSelf ? (
              <AppText variant="small" tone="textMuted">
                Es tu propia cuenta. El servidor no permite dejar la plataforma sin un administrador
                activo.
              </AppText>
            ) : null}

            {copy ? (
              <ConfirmDialog
                visible
                title={copy.title}
                message={copy.message}
                confirmLabel="Confirmar cambio"
                destructive={copy.destructive}
                busy={change.isPending}
                onCancel={() => setPending(null)}
                onConfirm={apply}
              />
            ) : null}
          </Screen>
        );
      }}
    </QueryScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: space.xxs,
    paddingBottom: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
});
