import { Image } from 'expo-image';
import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { HIDDEN_FROM_READER } from '@/shared/a11y/hidden';
import { resolveAssetUrl } from '@/shared/lib/assetUrl';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';

interface SpecimenImageProps {
  path: string | null | undefined;
  /** Nombre de la roca, para describir la foto a los lectores de pantalla. */
  name: string;
  height: number;
  rounded?: boolean;
  /** Dentro de una tarjeta que ya nombra la roca, la foto no suma una parada al lector. */
  decorative?: boolean;
}

/**
 * Foto de una roca del catálogo. Si el servidor no tiene la imagen se muestra el pedestal
 * vacío con el texto "Sin fotografía", nunca una imagen inventada.
 */
export function SpecimenImage({
  path,
  name,
  height,
  rounded = true,
  decorative = false,
}: SpecimenImageProps): ReactElement {
  const uri = resolveAssetUrl(path);
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const showPhoto = uri !== null && failedUri !== uri;

  return (
    <View
      style={[styles.frame, { height }, rounded && styles.rounded]}
      {...(decorative ? HIDDEN_FROM_READER : {})}
    >
      {showPhoto ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          cachePolicy="memory-disk"
          accessible={!decorative}
          accessibilityLabel={`Fotografía de ${name}`}
          onError={() => setFailedUri(uri)}
        />
      ) : (
        <View
          style={styles.empty}
          accessible={!decorative}
          accessibilityLabel={`${name}: sin fotografía disponible`}
        >
          <Icon name="image-off-outline" size={28} color={palette.textMuted} />
          <AppText variant="caption" tone="textMuted">
            Sin fotografía
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    backgroundColor: palette.vitrineRaised,
    overflow: 'hidden',
  },
  rounded: { borderRadius: radius.md },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xxs },
});
