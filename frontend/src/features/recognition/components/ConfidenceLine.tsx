import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { HIDDEN_FROM_READER } from '@/shared/a11y/hidden';
import { confidencePercent, formatConfidence } from '@/shared/lib/format';
import { palette, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';
import { ProgressMeter } from '@/shared/ui/ProgressMeter';

/** Donde empieza el rango intermedio del backend (`ADJUDICATION_MIN_CONFIDENCE`, 0.4). */
const LOW_CONFIDENCE_PERCENT = 40;

const LOW_CONFIDENCE_TEXT = 'Confianza baja: el resultado podría estar equivocado.';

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
  const rounded = confidencePercent(value);
  const percent = rounded ?? 0;
  const shown = formatConfidence(value);
  // Con el número redondeado, como se muestra: un 0.396 se ve como 40 % y no lleva aviso.
  const low = rounded !== null && rounded < LOW_CONFIDENCE_PERCENT;
  const spoken = low ? `${label}: ${shown}. ${LOW_CONFIDENCE_TEXT}` : `${label}: ${shown}`;
  return (
    <View style={styles.box} accessible accessibilityLabel={spoken}>
      <View style={styles.row}>
        <AppText variant="small" tone="textMuted" style={styles.flex}>
          {label}
        </AppText>
        <AppText variant="bodyStrong">{shown}</AppText>
      </View>
      <View {...HIDDEN_FROM_READER}>
        <ProgressMeter label={label} value={percent} max={100} />
      </View>
      {low ? (
        <View style={styles.warning}>
          <Icon name="alert-outline" size={16} color={palette.amber} />
          <AppText variant="caption" style={styles.flex}>
            {LOW_CONFIDENCE_TEXT}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.xxs },
  row: { flexDirection: 'row', alignItems: 'center' },
  warning: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xxs },
  flex: { flex: 1 },
});
