import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { palette, radius } from '@/shared/theme/tokens';

interface ProgressMeterProps {
  /** Lo que mide la barra, leído por los lectores de pantalla. */
  label: string;
  value: number;
  max: number;
  tone?: 'amber' | 'muted';
}

export function ProgressMeter({
  label,
  value,
  max,
  tone = 'amber',
}: ProgressMeterProps): ReactElement {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const ratio = clamped / safeMax;
  return (
    <View
      style={styles.track}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: safeMax, now: clamped, text: `${clamped} de ${max}` }}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${ratio * 100}%`,
            backgroundColor: tone === 'amber' ? palette.amber : palette.textMuted,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: palette.line,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.pill },
});
