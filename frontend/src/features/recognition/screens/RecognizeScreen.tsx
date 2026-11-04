import { Image } from 'expo-image';
import type { ReactElement } from 'react';
import { ActivityIndicator, Linking, Platform, StyleSheet, View } from 'react-native';
import type { TabScreenProps } from '@/app/navigation/types';
import { GuestUpgradeBanner } from '@/features/auth';
import { describeError } from '@/shared/api/errorMessages';
import { GUEST_RECOGNITION_LIMIT } from '@/shared/model/user';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Screen } from '@/shared/ui/Screen';
import { QuotaMeter } from '../components/QuotaMeter';
import { type RecognitionController, useRecognitionFlow } from '../useRecognitionFlow';

const TIPS = [
  'Acerca la cámara hasta que la roca ocupe casi toda la foto.',
  'Usa luz natural y evita sombras fuertes o el flash directo.',
  'Pon la muestra sobre un fondo liso y de un solo color.',
] as const;

const HAS_CAMERA = Platform.OS !== 'web';

/** Acciones al pie según el paso: siempre una sola acción principal, al alcance del pulgar. */
function FlowActions({ recognition }: { recognition: RecognitionController }): ReactElement | null {
  const { flow, picking, choose, analyze, cancel, clear } = recognition;
  switch (flow.step) {
    case 'empty':
      return (
        <>
          {HAS_CAMERA ? (
            <Button
              label="Tomar foto"
              icon="camera-outline"
              onPress={() => void choose('camera')}
              loading={picking}
            />
          ) : null}
          <Button
            label="Elegir de la galería"
            icon="image-outline"
            variant={HAS_CAMERA ? 'secondary' : 'primary'}
            onPress={() => void choose('library')}
            disabled={picking}
          />
        </>
      );
    case 'ready':
      return (
        <>
          <Button label="Analizar foto" icon="magnify-scan" onPress={() => void analyze()} />
          <Button label="Cambiar foto" variant="secondary" onPress={clear} />
        </>
      );
    case 'analyzing':
      return (
        <Button
          label="Cancelar análisis"
          variant="secondary"
          onPress={cancel}
          hint="Detiene el envío. La foto queda lista para intentarlo de nuevo."
        />
      );
    case 'failed':
      return (
        <>
          <Button label="Reintentar con esta foto" icon="refresh" onPress={() => void analyze()} />
          <Button label="Cambiar foto" variant="secondary" onPress={clear} />
        </>
      );
  }
}

export function RecognizeScreen({ navigation }: TabScreenProps<'Recognize'>): ReactElement {
  const recognition = useRecognitionFlow((analysisId) =>
    navigation.navigate('RecognitionResult', { analysisId }),
  );
  const { flow, quota, limitReached, deniedSource } = recognition;

  return (
    <Screen footer={limitReached ? null : <FlowActions recognition={recognition} />}>
      {quota ? <QuotaMeter quota={quota} /> : null}

      {limitReached ? (
        <GuestUpgradeBanner
          title={`Usaste los ${GUEST_RECOGNITION_LIMIT} reconocimientos de invitado`}
          message="Crea una cuenta para seguir reconociendo sin límite. Tus reconocimientos, tu colección y tus logros de esta sesión pasan a la cuenta."
          withLogin
        />
      ) : (
        <View style={styles.vitrine}>
          {flow.step === 'empty' ? (
            <View style={styles.placeholder}>
              <Icon name="camera-iris" size={56} color={palette.amber} />
              <AppText variant="placard" align="center">
                Fotografía la roca que quieres reconocer
              </AppText>
              <AppText variant="small" tone="textMuted" align="center">
                Antes de enviarla verás la foto y podrás cambiarla.
              </AppText>
            </View>
          ) : (
            <Image
              source={{ uri: flow.image.uri }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              accessible
              accessibilityLabel="Vista previa de la foto elegida"
            />
          )}
          {flow.step === 'analyzing' ? (
            <View style={styles.overlay} accessibilityLiveRegion="polite">
              <ActivityIndicator color={palette.amber} size="large" />
              <AppText variant="bodyStrong" align="center">
                Analizando la roca
              </AppText>
              <AppText variant="small" align="center">
                Puede tardar hasta 30 segundos.
              </AppText>
            </View>
          ) : null}
        </View>
      )}

      {deniedSource ? (
        <Banner
          tone="danger"
          title={
            deniedSource === 'camera'
              ? 'Sin permiso para usar la cámara'
              : 'Sin permiso para abrir tus fotos'
          }
          message="Litos necesita ese permiso para obtener la foto. Puedes darlo en los ajustes del teléfono."
        >
          <Button
            label="Abrir ajustes"
            variant="secondary"
            onPress={() => void Linking.openSettings()}
          />
        </Banner>
      ) : null}

      {flow.step === 'failed' && !limitReached ? (
        <Banner
          tone="danger"
          title="No pudimos reconocer la roca"
          message={describeError(flow.error)}
        />
      ) : null}

      {flow.step === 'empty' && !limitReached ? (
        <View style={styles.tips}>
          <AppText variant="heading" header>
            Para un mejor resultado
          </AppText>
          {TIPS.map((tip) => (
            <View key={tip} style={styles.tip}>
              <Icon name="check" size={18} color={palette.amber} />
              <AppText variant="small" style={styles.flex}>
                {tip}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  vitrine: {
    aspectRatio: 4 / 3,
    width: '100%',
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: palette.vitrine,
    borderWidth: 1,
    borderColor: palette.line,
    justifyContent: 'center',
  },
  placeholder: { alignItems: 'center', gap: space.xs, paddingHorizontal: space.lg },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: palette.scrim,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    padding: space.lg,
  },
  tips: { gap: space.xs },
  tip: { flexDirection: 'row', gap: space.xs, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
