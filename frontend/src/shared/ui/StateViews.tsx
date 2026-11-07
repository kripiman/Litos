import { type ReactElement, type Ref, useEffect } from 'react';
import { ActivityIndicator, type HostInstance, StyleSheet, View } from 'react-native';
import { announce } from '@/shared/a11y/announce';
import { describeError } from '@/shared/api/errorMessages';
import { palette, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

interface LoadingStateProps {
  /** Qué se está cargando, en palabras de la persona ("Cargando el catálogo"). */
  label: string;
}

export function LoadingState({ label }: LoadingStateProps): ReactElement {
  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
    >
      <ActivityIndicator color={palette.amber} size="large" />
      <AppText tone="textMuted" align="center">
        {label}
      </AppText>
    </View>
  );
}

export interface EmptyStateProps {
  icon: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Para llevar el foco del lector de pantalla al título. */
  titleRef?: Ref<HostInstance> | undefined;
}

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  titleRef,
}: EmptyStateProps): ReactElement {
  return (
    <View style={styles.container}>
      <Icon name={icon} size={40} color={palette.textMuted} />
      <AppText variant="heading" align="center" header ref={titleRef}>
        {title}
      </AppText>
      <AppText tone="textMuted" align="center" style={styles.message}>
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" />
      ) : null}
    </View>
  );
}

interface ErrorStateProps {
  error: unknown;
  /** Qué no se pudo cargar ("No pudimos cargar tu colección"). */
  title: string;
  onRetry: () => void;
  retrying?: boolean;
}

export function ErrorState({
  error,
  title,
  onRetry,
  retrying = false,
}: ErrorStateProps): ReactElement {
  const message = describeError(error);

  useEffect(() => {
    announce(`${title}. ${message}`);
  }, [title, message]);

  return (
    <View style={styles.container}>
      <Icon name="alert-circle-outline" size={40} color={palette.danger} />
      <AppText variant="heading" align="center" header>
        {title}
      </AppText>
      <AppText tone="textMuted" align="center" style={styles.message}>
        {message}
      </AppText>
      <Button
        label="Reintentar"
        icon="refresh"
        onPress={onRetry}
        loading={retrying}
        variant="secondary"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingVertical: space.xl,
    paddingHorizontal: space.lg,
  },
  message: { maxWidth: 420 },
});
