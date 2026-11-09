import { useIsFocused } from '@react-navigation/native';
import { Image } from 'expo-image';
import { type ComponentRef, type ReactElement, useEffect, useRef } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import type { TabScreenProps } from '@/app/navigation/types';
import { GuestUpgradeBanner } from '@/features/auth';
import { announce, focusElement } from '@/shared/a11y/announce';
import { HIDDEN_FROM_READER } from '@/shared/a11y/hidden';
import { describeError } from '@/shared/api/errorMessages';
import { useRepeatedAnnouncement } from '@/shared/hooks/useRepeatedAnnouncement';
import { PickProblemBanner } from '@/shared/media/PickProblemBanner';
import { GUEST_RECOGNITION_LIMIT } from '@/shared/model/user';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Screen } from '@/shared/ui/Screen';
import { QuotaMeter } from '../components/QuotaMeter';
import { type RecognitionController, useRecognitionFlow } from '../useRecognitionFlow';

// Se pueden seguir sin mirar la pantalla: nada depende de ver el encuadre.
const TIPS = [
  'Pon la roca sola sobre una mesa o una hoja lisa.',
  'Apoya los codos en la mesa y sostén el teléfono a unos 20 cm, justo encima de la roca.',
  'Toma la foto de día, cerca de una ventana y sin flash.',
  'Si el resultado avisa que la confianza es baja, vuelve a tomar la foto un poco más cerca.',
] as const;

const FAILURE_TITLE = 'No pudimos reconocer la roca';
const GUEST_LIMIT_TITLE = `Usaste los ${GUEST_RECOGNITION_LIMIT} reconocimientos de invitado`;
const GUEST_LIMIT_MESSAGE =
  'Crea una cuenta para seguir reconociendo sin límite. Tus reconocimientos, tu colección y tus logros de esta sesión pasan a la cuenta.';
const STILL_ANALYZING_EVERY_MS = 10_000;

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
  // Al cambiar de pestaña esta sigue montada: sin esto, sus avisos sonarían en la otra.
  const focused = useIsFocused();
  return <RecognizeView recognition={recognition} focused={focused} />;
}

interface RecognizeViewProps {
  recognition: RecognitionController;
  /** La pestaña está a la vista; si no, la vista no mueve el foco ni habla. */
  focused: boolean;
}

/** La pantalla sin la navegación: recibe el flujo ya armado, así se prueba con cualquier paso. */
export function RecognizeView({ recognition, focused }: RecognizeViewProps): ReactElement {
  const { flow, quota, limitReached, pickProblem } = recognition;
  const previewRef = useRef<ComponentRef<typeof View>>(null);
  const failureRef = useRef<ComponentRef<typeof View>>(null);
  const failure = flow.step === 'failed' && !limitReached ? describeError(flow.error) : null;

  // Con GeoDex la espera puede pasar los 30 s.
  useRepeatedAnnouncement(
    'Seguimos analizando la roca.',
    focused && flow.step === 'analyzing',
    STILL_ANALYZING_EVERY_MS,
  );

  // Al cambiar de paso cambian los botones del pie, y el foco pasa a la foto o al error. Se mueve
  // el foco y no se anuncia: en Android, si coinciden, uno corta al otro.
  useEffect(() => {
    if (!focused) return;
    if (flow.step === 'ready' || flow.step === 'analyzing') {
      focusElement(previewRef.current);
    } else if (flow.step === 'failed' && limitReached) {
      // Sin cuota no quedan foto ni error que enfocar: se lee el aviso para crear la cuenta.
      announce(`${GUEST_LIMIT_TITLE}. ${GUEST_LIMIT_MESSAGE}`);
    } else if (flow.step === 'failed') {
      focusElement(failureRef.current);
    }
  }, [flow.step, focused, limitReached]);

  return (
    <Screen footer={limitReached ? null : <FlowActions recognition={recognition} />}>
      {quota ? <QuotaMeter quota={quota} /> : null}

      {limitReached ? (
        <GuestUpgradeBanner title={GUEST_LIMIT_TITLE} message={GUEST_LIMIT_MESSAGE} withLogin />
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
              ref={previewRef}
              style={styles.photo}
              accessible
              accessibilityRole="image"
              accessibilityLabel={
                flow.step === 'analyzing'
                  ? 'Analizando la roca. Suele tardar menos de 30 segundos.'
                  : 'Foto elegida, lista para analizar'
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
          {/* Bajo la foto y no encima: con texto grande no queda recortado. El lector ya lo lee
              en la etiqueta de la foto. */}
          {flow.step === 'analyzing' ? (
            <View style={styles.status} {...HIDDEN_FROM_READER}>
              <AppText variant="bodyStrong" align="center">
                Analizando la roca
              </AppText>
              <AppText variant="small" tone="textMuted" align="center">
                Suele tardar menos de 30 segundos.
              </AppText>
            </View>
          ) : null}
        </>
      )}

      {pickProblem ? <PickProblemBanner problem={pickProblem} /> : null}

      {failure !== null ? (
        <View ref={failureRef} accessible accessibilityLabel={`${FAILURE_TITLE}. ${failure}`}>
          <Banner tone="danger" title={FAILURE_TITLE} message={failure} live={false} />
        </View>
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
