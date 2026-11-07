import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MIN_TOUCH, palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';
import { useFocusRing } from './useFocusRing';

interface Segment<Value extends string> {
  value: Value;
  label: string;
}

interface SegmentedTabsProps<Value extends string> {
  label: string;
  segments: readonly Segment<Value>[];
  value: Value;
  onChange: (value: Value) => void;
}

interface SegmentTabProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

function SegmentTab({ label, active, onPress }: SegmentTabProps): ReactElement {
  const { focusProps, ringStyle } = useFocusRing();
  return (
    <Pressable
      {...focusProps}
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      style={[styles.segment, active && styles.active, ringStyle]}
    >
      <AppText variant="small" tone={active ? 'text' : 'textMuted'} align="center">
        {label}
      </AppText>
      {active ? <View style={styles.underline} /> : null}
    </Pressable>
  );
}

export function SegmentedTabs<Value extends string>({
  label,
  segments,
  value,
  onChange,
}: SegmentedTabsProps<Value>): ReactElement {
  return (
    <View style={styles.track} accessibilityRole="tablist" accessibilityLabel={label}>
      {segments.map((segment) => (
        <SegmentTab
          key={segment.value}
          label={segment.label}
          active={segment.value === value}
          onPress={() => onChange(segment.value)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: palette.vitrine,
    borderRadius: radius.md,
    padding: space.xxs,
    gap: space.xxs,
  },
  segment: {
    flex: 1,
    minHeight: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  active: { backgroundColor: palette.vitrineRaised },
  underline: {
    position: 'absolute',
    bottom: 4,
    width: 24,
    height: 3,
    borderRadius: 2,
    backgroundColor: palette.amber,
  },
});
