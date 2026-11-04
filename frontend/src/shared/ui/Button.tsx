import { type ReactElement, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { MIN_TOUCH, palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  /** Explica a los lectores de pantalla qué pasa al tocar, cuando la etiqueta no basta. */
  hint?: string | undefined;
  accessibilityLabel?: string | undefined;
  testID?: string | undefined;
}

const LABEL_TONE = {
  primary: 'onAmber',
  secondary: 'text',
  quiet: 'text',
  danger: 'danger',
} as const satisfies Record<ButtonVariant, string>;

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  hint,
  accessibilityLabel,
  testID,
}: ButtonProps): ReactElement {
  const [focused, setFocused] = useState(false);
  const inactive = disabled || loading;
  const tone = LABEL_TONE[variant];

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={inactive}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && !inactive && styles.pressed,
        inactive && styles.inactive,
        focused && styles.focused,
      ]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color={palette[tone]} size="small" />
        ) : icon ? (
          <Icon name={icon} size={20} color={palette[tone]} />
        ) : null}
        <AppText variant="bodyStrong" tone={tone} align="center">
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.md,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },
  primary: { backgroundColor: palette.amber, borderColor: palette.amber },
  secondary: { backgroundColor: 'transparent', borderColor: palette.controlBorder },
  quiet: { backgroundColor: 'transparent' },
  danger: { backgroundColor: 'transparent', borderColor: palette.danger },
  pressed: { opacity: 0.8 },
  inactive: { opacity: 0.5 },
  focused: { borderColor: palette.text, borderWidth: 2 },
});
