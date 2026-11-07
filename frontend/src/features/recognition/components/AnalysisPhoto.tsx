import { Image } from 'expo-image';
import { type ReactElement, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';
import { analysisImagePath } from '../api';
import { useProtectedImage } from '../useProtectedImage';

interface AnalysisPhotoProps {
  analysisId: string;
  height: number;
}

/** Foto privada de un reconocimiento: se pide con el token de la sesión. */
export function AnalysisPhoto({ analysisId, height }: AnalysisPhotoProps): ReactElement {
  const state = useProtectedImage(analysisImagePath(analysisId));
  const [failed, setFailed] = useState(false);

  return (
    <View style={[styles.frame, { height }]}>
      {state.status === 'loading' ? (
        <ActivityIndicator color={palette.amber} accessibilityLabel="Cargando tu foto" />
      ) : state.status === 'error' || failed ? (
        <View style={styles.missing} accessible accessibilityLabel="Tu foto ya no está disponible">
          <Icon name="image-off-outline" size={28} color={palette.textMuted} />
          <AppText variant="caption" tone="textMuted">
            Foto no disponible
          </AppText>
        </View>
      ) : (
        <Image
          source={state.source}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          // Foto privada: solo en memoria, para que no quede en el disco al cerrar la sesión.
          cachePolicy="memory"
          accessible
          accessibilityLabel="Tu foto de la roca"
          onError={() => setFailed(true)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: palette.vitrineRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missing: { alignItems: 'center', gap: space.xxs },
});
