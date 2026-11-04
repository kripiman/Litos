import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { confidencePercent, formatConfidence } from '@/shared/lib/format';
import { space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { ProgressMeter } from '@/shared/ui/ProgressMeter';

interface ConfidenceLineProps {
  /** Confianza de 0 a 1. */
  value: number | null | undefined;
  label?: string;
}

/** Confianza del modelo como número y como barra (la barra nunca va sola). */
export function ConfidenceLine({
  value,
  label = 'Confianza del reconocimiento',
}: ConfidenceLineProps): ReactElement {
  const percent = confidencePercent(value) ?? 0;
  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <AppText variant="small" tone="textMuted" style={styles.flex}>
          {label}
        </AppText>
        <AppText variant="bodyStrong">{formatConfidence(value)}</AppText>
      </View>
      <ProgressMeter label={label} value={percent} max={100} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.xxs },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
