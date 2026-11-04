import type { ReactElement } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { MIN_TOUCH, palette, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';

interface SwitchRowProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

export function SwitchRow({
  label,
  description,
  value,
  onValueChange,
  disabled = false,
}: SwitchRowProps): ReactElement {
  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <AppText variant="bodyStrong">{label}</AppText>
        {description ? (
          <AppText variant="small" tone="textMuted">
            {description}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        accessibilityLabel={label}
        accessibilityHint={description}
        trackColor={{ false: palette.line, true: palette.amber }}
        thumbColor={value ? palette.onAmber : palette.textMuted}
        ios_backgroundColor={palette.line}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.xs,
  },
  texts: { flex: 1, gap: 2 },
});
