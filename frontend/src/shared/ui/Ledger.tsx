import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { palette, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';

export interface LedgerEntry {
  label: string;
  value: string;
}

/** Datos en dos columnas (etiqueta y valor), entre dos líneas finas, como un libro de registro. */
export function Ledger({ entries }: { entries: readonly LedgerEntry[] }): ReactElement {
  return (
    <View style={styles.ledger}>
      {entries.map(({ label, value }) => (
        <View key={label} style={styles.line} accessible accessibilityLabel={`${label}: ${value}`}>
          <AppText tone="textMuted" style={styles.label}>
            {label}
          </AppText>
          <AppText variant="bodyStrong" style={styles.value}>
            {value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ledger: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: palette.line,
    paddingVertical: space.xs,
  },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.xs },
  label: { flex: 1 },
  value: { flexShrink: 1, textAlign: 'right' },
});
