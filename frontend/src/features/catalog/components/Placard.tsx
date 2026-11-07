import type { ReactElement, Ref } from 'react';
import { type HostInstance, StyleSheet, View } from 'react-native';
import { useLargeText } from '@/shared/hooks/useLargeText';
import { palette, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';

interface PlacardProps {
  name: string;
  scientificName?: string | null | undefined;
  /** Categoría y tipo ya traducidos para mostrar. */
  category?: string | null | undefined;
  type?: string | null | undefined;
  size?: 'card' | 'feature';
  /** Para llevar el foco del lector de pantalla al nombre. */
  nameRef?: Ref<HostInstance> | undefined;
}

/** Ficha de exhibición: el motivo que identifica a cada roca en toda la app. */
export function Placard({
  name,
  scientificName,
  category,
  type,
  size = 'card',
  nameRef,
}: PlacardProps): ReactElement {
  const feature = size === 'feature';
  // Con texto grande la tarjeta ocupa todo el ancho y muestra el nombre completo.
  const largeText = useLargeText();
  const clamp = !feature && !largeText;
  return (
    <View style={feature ? styles.feature : styles.card}>
      {feature ? (
        <AppText variant="display" header ref={nameRef}>
          {name}
        </AppText>
      ) : (
        <AppText variant="placard" {...(clamp ? { numberOfLines: 2 } : {})}>
          {name}
        </AppText>
      )}
      {scientificName ? (
        <AppText variant="scientific" tone="textMuted" {...(clamp ? { numberOfLines: 1 } : {})}>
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
