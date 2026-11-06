import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { HIDDEN_FROM_READER } from '@/shared/a11y/hidden';
import { confidencePercent, formatConfidence } from '@/shared/lib/format';
import { space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { ProgressMeter } from '@/shared/ui/ProgressMeter';

interface ConfidenceLineProps {
  /** Confianza de 0 a 1. */
  value: number | null | undefined;
  label?: string;
}

/**
 * Confianza del modelo como número y como barra (la barra nunca va sola). El lector de pantalla
 * la lee en una sola parada; la barra repetiría el número.
 */
export function ConfidenceLine({
  value,
  label = 'Confianza del reconocimiento',
}: ConfidenceLineProps): ReactElement {
  const percent = confidencePercent(value) ?? 0;
  const shown = formatConfidence(value);
  return (
    <View style={styles.box} accessible accessibilityLabel={`${label}: ${shown}`}>
      <View style={styles.row}>
        <AppText variant="small" tone="textMuted" style={styles.flex}>
          {label}
        </AppText>
        <AppText variant="bodyStrong">{shown}</AppText>
      </View>
      <View {...HIDDEN_FROM_READER}>
        <ProgressMeter label={label} value={percent} max={100} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.xxs },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
