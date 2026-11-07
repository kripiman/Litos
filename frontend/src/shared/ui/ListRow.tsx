import type { ReactElement, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MIN_TOUCH, palette, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { useFocusRing } from './useFocusRing';

interface ListRowProps {
  title: string;
  subtitle?: string;
  icon?: IconName;
  /** Contenido a la derecha (un valor, una etiqueta de estado). */
  trailing?: ReactNode;
  onPress?: () => void;
  hint?: string;
}

/** Fila de lista navegable. Si tiene `onPress`, muestra el chevron y se anuncia como botón. */
export function ListRow({
  title,
  subtitle,
  icon,
  trailing,
  onPress,
  hint,
}: ListRowProps): ReactElement {
  const { focusProps, ringStyle } = useFocusRing();
  const content = (
    <>
      {icon ? <Icon name={icon} size={22} color={palette.textMuted} /> : null}
      <View style={styles.texts}>
        <AppText variant="bodyStrong">{title}</AppText>
        {subtitle ? (
          <AppText variant="small" tone="textMuted">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing}
      {onPress ? <Icon name="chevron-right" size={22} color={palette.textMuted} /> : null}
    </>
  );

  if (!onPress) return <View style={styles.row}>{content}</View>;

  return (
    <Pressable
      {...focusProps}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityHint={hint}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, ringStyle]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    backgroundColor: palette.vitrine,
  },
  texts: { flex: 1, gap: 2 },
  pressed: { backgroundColor: palette.vitrineRaised },
});
