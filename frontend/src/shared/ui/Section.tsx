import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';

interface SectionProps {
  title?: string;
  description?: string;
  children: ReactNode;
  /** Agrupa las filas en una vitrina con divisores, como una lista de ajustes. */
  grouped?: boolean;
}

export function Section({
  title,
  description,
  children,
  grouped = false,
}: SectionProps): ReactElement {
  return (
    <View style={styles.section}>
      {title ? (
        <AppText variant="heading" header>
          {title}
        </AppText>
      ) : null}
      {description ? (
        <AppText variant="small" tone="textMuted">
          {description}
        </AppText>
      ) : null}
      {grouped ? <View style={styles.group}>{children}</View> : children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.sm },
  group: {
    borderRadius: radius.md,
    overflow: 'hidden',
    gap: StyleSheet.hairlineWidth,
    backgroundColor: palette.line,
  },
});
