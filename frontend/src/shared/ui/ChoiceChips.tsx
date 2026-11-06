import type { ReactElement } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { MIN_TOUCH, palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { useFocusRing } from './useFocusRing';

export interface ChipOption<Value extends string | number> {
  value: Value;
  label: string;
  icon?: IconName;
}

type Selection<Value extends string | number> =
  | {
      /** Tocar la opción activa la quita (filtros). */
      allowDeselect: true;
      selected: Value | null;
      onChange: (value: Value | null) => void;
    }
  | {
      allowDeselect?: false;
      selected: Value | null;
      onChange: (value: Value) => void;
    };

type ChoiceChipsProps<Value extends string | number> = Selection<Value> & {
  /** Nombre del grupo. Se muestra sobre las opciones y lo leen los lectores de pantalla. */
  label: string;
  /** `false` cuando un título cercano ya nombra el grupo. */
  showLabel?: boolean;
  options: readonly ChipOption<Value>[];
  /** `scroll`: una fila deslizable; `wrap`: varias líneas; `stack`: una opción por línea. */
  layout?: 'wrap' | 'scroll' | 'stack';
  error?: string | undefined;
};

interface ChipProps {
  label: string;
  icon: IconName | undefined;
  active: boolean;
  stacked: boolean;
  onPress: () => void;
}

function Chip({ label, icon, active, stacked, onPress }: ChipProps): ReactElement {
  const { focusProps, ringStyle } = useFocusRing();
  return (
    <Pressable
      {...focusProps}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: active }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        stacked ? styles.row : styles.chip,
        active && styles.active,
        pressed && styles.pressed,
        ringStyle,
      ]}
    >
      {icon ? (
        <Icon
          name={icon}
          size={stacked ? 22 : 16}
          color={active ? palette.onAmber : palette.text}
        />
      ) : null}
      <AppText variant={stacked ? 'bodyStrong' : 'small'} tone={active ? 'onAmber' : 'text'}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** Selección única. La opción activa se marca con un check o su ícono, no solo con color. */
export function ChoiceChips<Value extends string | number>(
  props: ChoiceChipsProps<Value>,
): ReactElement {
  const { label, showLabel = true, options, selected, layout = 'wrap', error } = props;
  const stacked = layout === 'stack';

  const choose = (value: Value): void => {
    if (props.allowDeselect) props.onChange(value === selected ? null : value);
    else props.onChange(value);
  };

  const chips = options.map((option) => {
    const active = option.value === selected;
    return (
      <Chip
        key={String(option.value)}
        label={option.label}
        icon={option.icon ?? (active ? 'check' : undefined)}
        active={active}
        stacked={stacked}
        onPress={() => choose(option.value)}
      />
    );
  });

  return (
    <View style={styles.group}>
      {showLabel ? (
        <AppText variant="small" tone="textMuted">
          {label}
        </AppText>
      ) : null}
      <View accessibilityRole="radiogroup" accessibilityLabel={label}>
        {layout === 'scroll' ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.line}
          >
            {chips}
          </ScrollView>
        ) : (
          <View style={stacked ? styles.stack : [styles.line, styles.wrap]}>{chips}</View>
        )}
      </View>
      {error ? (
        <View style={styles.error}>
          <Icon name="alert-circle-outline" size={16} color={palette.danger} />
          <AppText variant="caption" tone="danger" style={styles.errorText}>
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.xxs },
  line: { flexDirection: 'row', gap: space.xs, paddingVertical: space.xxs },
  wrap: { flexWrap: 'wrap' },
  stack: { gap: space.xs },
  chip: {
    minHeight: MIN_TOUCH,
    paddingHorizontal: space.sm,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: palette.controlBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xxs,
  },
  row: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    borderWidth: 1.5,
    borderColor: palette.controlBorder,
    borderRadius: radius.md,
  },
  active: { backgroundColor: palette.amber, borderColor: palette.amber },
  pressed: { opacity: 0.8 },
  error: { flexDirection: 'row', gap: space.xxs, alignItems: 'flex-start' },
  errorText: { flex: 1 },
});
