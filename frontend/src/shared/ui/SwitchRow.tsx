import type { ReactElement } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { HIDDEN_FROM_READER } from '@/shared/a11y/hidden';
import { MIN_TOUCH, palette, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';
import { useFocusRing } from './useFocusRing';

interface SwitchRowProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

/**
 * Toda la fila es el interruptor: se toca en cualquier parte y el lector de pantalla la lee una sola
 * vez, con su estado. Apagado, el riel claro y el círculo oscuro superan 3:1 contra el fondo.
 */
export function SwitchRow({
  label,
  description,
  value,
  onValueChange,
  disabled = false,
}: SwitchRowProps): ReactElement {
  const { focusProps, ringStyle } = useFocusRing();
  return (
    <Pressable
      {...focusProps}
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked: value, disabled }}
      style={[styles.row, ringStyle]}
    >
      <View style={styles.texts}>
        <AppText variant="bodyStrong">{label}</AppText>
        {description ? (
          <AppText variant="small" tone="textMuted">
            {description}
          </AppText>
        ) : null}
      </View>
      <View {...HIDDEN_FROM_READER}>
        <Switch
          value={value}
          onValueChange={onValueChange}
          disabled={disabled}
          trackColor={{ false: palette.controlBorder, true: palette.amber }}
          thumbColor={value ? palette.onAmber : palette.wall}
          ios_backgroundColor={palette.controlBorder}
        />
      </View>
    </Pressable>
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
