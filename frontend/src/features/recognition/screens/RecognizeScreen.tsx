import { Image } from 'expo-image';
import { type ComponentRef, type ReactElement, useEffect, useRef } from 'react';
import { ActivityIndicator, Linking, Platform, StyleSheet, View } from 'react-native';
import type { TabScreenProps } from '@/app/navigation/types';
import { GuestUpgradeBanner } from '@/features/auth';
import { focusElement } from '@/shared/a11y/announce';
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
  'Sostén el teléfono a unos 20 cm, justo encima de la roca.',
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
  const preview = useRef<ComponentRef<typeof View>>(null);

  // Al volver de la cámara o la galería, el botón que se tocó ya no existe: el foco del lector de
  // pantalla pasa a la foto, y el siguiente gesto llega a "Analizar foto".
  useEffect(() => {
    if (flow.step === 'ready') focusElement(preview.current);
  }, [flow.step]);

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
        <>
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
            <View
              ref={preview}
              style={styles.photo}
              accessible
              accessibilityRole="image"
              accessibilityLabel={
                flow.step === 'analyzing' ? 'Foto en análisis' : 'Foto elegida, lista para analizar'
              }
            >
              <Image
                source={{ uri: flow.image.uri }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
              {flow.step === 'analyzing' ? (
                <View style={styles.overlay}>
                  <ActivityIndicator color={palette.amber} size="large" />
                </View>
              ) : null}
            </View>
          )}
          {/* Bajo la foto y no encima: con texto grande no queda recortado. */}
          {flow.step === 'analyzing' ? (
            <View style={styles.status}>
              <AppText variant="bodyStrong" align="center">
                Analizando la roca
              </AppText>
              <AppText variant="small" tone="textMuted" align="center">
                Puede tardar hasta 30 segundos.
              </AppText>
            </View>
          ) : null}
        </>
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

// El recuadro vacío crece con el texto; la foto conserva su 4:3.
const vitrine = {
  width: '100%',
  borderRadius: radius.md,
  backgroundColor: palette.vitrine,
  borderWidth: 1,
  borderColor: palette.line,
} as const;

const styles = StyleSheet.create({
  placeholder: {
    ...vitrine,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    padding: space.lg,
  },
  photo: { ...vitrine, aspectRatio: 4 / 3, overflow: 'hidden' },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: palette.scrim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  status: { gap: space.xxs },
  tips: { gap: space.xs },
  tip: { flexDirection: 'row', gap: space.xs, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
