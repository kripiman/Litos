import { memo, type ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SpecimenImage } from '@/features/catalog';
import { formatDate, pluralize } from '@/shared/lib/format';
import { categoryLabel } from '@/shared/lib/labels';
import { MIN_TOUCH, palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';
import { useFocusRing } from '@/shared/ui/useFocusRing';
import type { CollectionRow } from '../collectionRows';

function CollectionRowItemBase({
  row,
  onOpen,
}: {
  row: CollectionRow;
  onOpen: (row: CollectionRow) => void;
}): ReactElement {
  const discovered = row.discoveredAt !== null;
  const detail = discovered
    ? `Primer hallazgo: ${formatDate(row.discoveredAt)}. Reconocida ${pluralize(row.occurrences, 'vez', 'veces')}.`
    : 'Por descubrir';
  const { focusProps, ringStyle } = useFocusRing();
  return (
    <Pressable
      {...focusProps}
      onPress={() => onOpen(row)}
      accessibilityRole="button"
      accessibilityLabel={`${row.name}. ${detail}${row.favorite ? ' Favorita.' : ''}`}
      accessibilityHint={
        discovered ? 'Abre tu registro de esta roca' : 'Abre la ficha del catálogo'
      }
      style={({ pressed }) => [
        styles.row,
        !discovered && styles.locked,
        pressed && styles.pressed,
        ringStyle,
      ]}
    >
      <View style={styles.thumb}>
        {discovered ? (
          <SpecimenImage path={row.thumbnail} name={row.name} height={64} decorative />
        ) : (
          <View style={styles.lockedThumb}>
            <Icon name="lock-outline" size={22} color={palette.textMuted} />
          </View>
        )}
      </View>
      <View style={styles.body}>
        <AppText variant="placard">{row.name}</AppText>
        <AppText variant="caption" tone="textMuted">
          {categoryLabel(row.category)}
        </AppText>
        <AppText variant="small" tone={discovered ? 'text' : 'textMuted'}>
          {detail}
        </AppText>
      </View>
      {row.favorite ? (
        <View style={styles.favorite}>
          <Icon name="star" size={18} color={palette.amber} />
          <AppText variant="caption" tone="amber">
            Favorita
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

/** Memorizada: la lista se vuelve a pintar al alternar entre lo descubierto y el catálogo. */
export const CollectionRowItem = memo(CollectionRowItemBase);

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH + 32,
    flexDirection: 'row',
    gap: space.sm,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: palette.vitrine,
    alignItems: 'center',
  },
  locked: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: palette.line,
    borderStyle: 'dashed',
  },
  pressed: { opacity: 0.85 },
  thumb: { width: 64 },
  lockedThumb: {
    height: 64,
    borderRadius: radius.md,
    backgroundColor: palette.vitrine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
  favorite: { alignItems: 'center', gap: 2 },
});
