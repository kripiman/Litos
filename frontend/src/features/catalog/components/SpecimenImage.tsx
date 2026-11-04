import { Image } from 'expo-image';
import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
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
}: SpecimenImageProps): ReactElement {
  const uri = resolveAssetUrl(path);
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const showPhoto = uri !== null && failedUri !== uri;

  return (
    <View style={[styles.frame, { height }, rounded && styles.rounded]}>
      {showPhoto ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          cachePolicy="memory-disk"
          accessible
          accessibilityLabel={`Fotografía de ${name}`}
          onError={() => setFailedUri(uri)}
        />
      ) : (
        <View
          style={styles.empty}
          accessible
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
