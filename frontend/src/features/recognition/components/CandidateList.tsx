import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatConfidence } from '@/shared/lib/format';
import { palette, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';

export interface CandidateRow {
  key: string;
  name: string;
  confidence: number | null | undefined;
}

/** Rocas candidatas de un reconocimiento con su confianza. */
export function CandidateList({ rows }: { rows: readonly CandidateRow[] }): ReactElement {
  return (
    <View>
      {rows.map((row) => (
        <View
          key={row.key}
          style={styles.row}
          accessible
          accessibilityLabel={`${row.name}, confianza ${formatConfidence(row.confidence)}`}
        >
          <AppText style={styles.name}>{row.name}</AppText>
          <AppText tone="textMuted">{formatConfidence(row.confidence)}</AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.line,
  },
  name: { flex: 1 },
});
