import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type BannerTone = 'info' | 'success' | 'danger' | 'notice';

interface BannerProps {
  tone: BannerTone;
  title?: string;
  message: string;
  /** Acción opcional (por ejemplo, un botón para crear la cuenta). */
  children?: ReactNode;
}

const TONES = {
  info: { icon: 'information-outline', color: palette.info },
  success: { icon: 'check-circle-outline', color: palette.success },
  danger: { icon: 'alert-circle-outline', color: palette.danger },
  notice: { icon: 'clock-outline', color: palette.amber },
} as const satisfies Record<BannerTone, { icon: IconName; color: string }>;

/** Mensaje de estado con ícono y texto: el color nunca es la única señal. */
export function Banner({ tone, title, message, children }: BannerProps): ReactElement {
  const { icon, color } = TONES[tone];
  return (
    <View
      style={[styles.banner, { borderColor: color }]}
      accessibilityLiveRegion={tone === 'danger' ? 'assertive' : 'polite'}
    >
      <View style={styles.row}>
        <Icon name={icon} size={22} color={color} />
        <View style={styles.texts}>
          {title ? <AppText variant="bodyStrong">{title}</AppText> : null}
          <AppText variant="small" tone="text">
            {message}
          </AppText>
        </View>
      </View>
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    backgroundColor: palette.vitrine,
    padding: space.sm,
    gap: space.sm,
  },
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  texts: { flex: 1, gap: space.xxs },
  actions: { gap: space.xs },
});
