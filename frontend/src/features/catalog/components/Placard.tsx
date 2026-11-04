import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { palette, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';

interface PlacardProps {
  name: string;
  scientificName?: string | null | undefined;
  /** Categoría y tipo ya traducidos para mostrar. */
  category?: string | null | undefined;
  type?: string | null | undefined;
  size?: 'card' | 'feature';
}

/** Ficha de exhibición: el motivo que identifica a cada roca en toda la app. */
export function Placard({
  name,
  scientificName,
  category,
  type,
  size = 'card',
}: PlacardProps): ReactElement {
  const feature = size === 'feature';
  return (
    <View style={feature ? styles.feature : styles.card}>
      {feature ? (
        <AppText variant="display">{name}</AppText>
      ) : (
        <AppText variant="placard" numberOfLines={2}>
          {name}
        </AppText>
      )}
      {scientificName ? (
        <AppText variant="scientific" tone="textMuted" {...(feature ? {} : { numberOfLines: 1 })}>
          {scientificName}
        </AppText>
      ) : null}
      {category || type ? (
        <>
          <View style={styles.rule} />
          {category ? (
            <AppText variant={feature ? 'bodyStrong' : 'caption'} tone="text">
              {category}
            </AppText>
          ) : null}
          {type && feature ? (
            <AppText variant="small" tone="textMuted">
              {type}
            </AppText>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 2, paddingHorizontal: space.sm, paddingVertical: space.sm },
  feature: { gap: space.xxs },
  rule: { height: 1, backgroundColor: palette.line, marginVertical: space.xs, width: 48 },
});
