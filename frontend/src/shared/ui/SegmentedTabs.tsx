import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MIN_TOUCH, palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from './AppText';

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

export function SegmentedTabs<Value extends string>({
  label,
  segments,
  value,
  onChange,
}: SegmentedTabsProps<Value>): ReactElement {
  return (
    <View style={styles.track} accessibilityRole="tablist" accessibilityLabel={label}>
      {segments.map((segment) => {
        const active = segment.value === value;
        return (
          <Pressable
            key={segment.value}
            onPress={() => onChange(segment.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.segment, active && styles.active]}
          >
            <AppText variant="small" tone={active ? 'text' : 'textMuted'} align="center">
              {segment.label}
            </AppText>
            {active ? <View style={styles.underline} /> : null}
          </Pressable>
        );
      })}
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
    minHeight: MIN_TOUCH - 4,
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
