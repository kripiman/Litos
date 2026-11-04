import type { ReactElement } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';
import { Button } from './Button';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** Las acciones destructivas usan el botón rojo y nunca son la opción por defecto. */
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Diálogo propio en vez de `Alert.alert`: funciona igual en Android, iOS y web y se cierra con "atrás" o Escape. */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancelar',
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps): ReactElement {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View style={styles.scrim}>
        <View style={styles.dialog} accessibilityViewIsModal accessibilityRole="alert">
          <AppText variant="title" header>
            {title}
          </AppText>
          <AppText tone="textMuted">{message}</AppText>
          <View style={styles.actions}>
            <Button label={cancelLabel} onPress={onCancel} variant="secondary" disabled={busy} />
            <Button
              label={confirmLabel}
              onPress={onConfirm}
              variant={destructive ? 'danger' : 'primary'}
              loading={busy}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: palette.scrim,
    justifyContent: 'center',
    padding: space.lg,
  },
  dialog: {
    backgroundColor: palette.vitrineRaised,
    borderRadius: radius.md,
    padding: space.lg,
    gap: space.sm,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  actions: { gap: space.xs, marginTop: space.xs },
});
