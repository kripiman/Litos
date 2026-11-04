import { type ReactElement, useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { useIsGuest } from '@/features/auth';
import { SpecimenPlacard } from '@/features/catalog';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { pluralize } from '@/shared/lib/format';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Screen } from '@/shared/ui/Screen';
import { Section } from '@/shared/ui/Section';
import { EmptyState } from '@/shared/ui/StateViews';
import { AnalysisPhoto } from '../components/AnalysisPhoto';
import { CandidateList } from '../components/CandidateList';
import { ConfidenceLine } from '../components/ConfidenceLine';
import { QuotaMeter } from '../components/QuotaMeter';
import { useRecognitionResult } from '../queries';
import type { RecognitionResult } from '../schemas';

/** La ficha de la roca identificada aparece iluminada: el único movimiento no pedido de la app. */
function useReveal(): {
  opacity: Animated.Value;
  translateY: Animated.AnimatedInterpolation<number>;
} {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reducedMotion) {
      progress.setValue(1);
      return;
    }
    Animated.timing(progress, {
      toValue: 1,
      duration: 520,
      delay: 120,
      // El controlador nativo de animaciones no existe en la versión web.
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [progress, reducedMotion]);
  return {
    opacity: progress,
    translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }),
  };
}

function DiscoveryBanner({
  discovery,
}: {
  discovery: NonNullable<RecognitionResult['discovery']>;
}): ReactElement {
  if (discovery.is_new_discovery) {
    return (
      <Banner
        tone="success"
        title="Nueva en tu colección"
        message="Es la primera vez que la reconoces. Ya aparece en tu colección."
      />
    );
  }
  return (
    <Banner
      tone="info"
      title="Ya estaba en tu colección"
      message={`La has reconocido ${pluralize(discovery.occurrences_count, 'vez', 'veces')}.`}
    />
  );
}

export function RecognitionResultScreen({
  navigation,
  route,
}: RootScreenProps<'RecognitionResult'>): ReactElement {
  const { analysisId } = route.params;
  const result = useRecognitionResult(analysisId);
  const isGuest = useIsGuest();
  const reveal = useReveal();

  if (!result.data) {
    return (
      <Screen>
        <EmptyState
          icon="history"
          title="Este resultado ya no está abierto"
          message="El reconocimiento quedó guardado en tu historial con todos sus datos."
          actionLabel="Ver el reconocimiento"
          onAction={() => navigation.replace('AnalysisDetail', { analysisId })}
        />
      </Screen>
    );
  }

  const data = result.data;
  const specimen = data.primary_specimen;
  const others = data.candidates
    .filter((candidate) => candidate.rank > 1 && candidate.specimen_name)
    .sort((a, b) => a.rank - b.rank)
    .map((candidate) => ({
      key: `${candidate.rank}-${candidate.specimen_id ?? ''}`,
      name: candidate.specimen_name ?? '',
      confidence: candidate.confidence_score,
    }));
  const recognizeAnother = (): void => navigation.popTo('Tabs', { screen: 'Recognize' });

  return (
    <Screen
      footer={
        <>
          {specimen ? (
            <Button
              label={`Ver ficha de ${specimen.name_es}`}
              icon="book-open-variant"
              onPress={() =>
                navigation.navigate('RockDetail', {
                  specimenId: specimen.id,
                  name: specimen.name_es,
                })
              }
            />
          ) : null}
          <Button
            label="Reconocer otra roca"
            variant="secondary"
            icon="camera-outline"
            onPress={recognizeAnother}
          />
        </>
      }
    >
      <AnalysisPhoto analysisId={analysisId} height={220} />

      {specimen ? (
        <Animated.View
          style={[
            styles.reveal,
            { opacity: reveal.opacity, transform: [{ translateY: reveal.translateY }] },
          ]}
          accessibilityLiveRegion="polite"
        >
          <AppText variant="small" tone="amber">
            Identificamos esta roca
          </AppText>
          <SpecimenPlacard specimen={specimen} />
          <ConfidenceLine value={data.confidence} />
        </Animated.View>
      ) : (
        <EmptyState
          icon="help-rhombus-outline"
          title="No pudimos identificar la roca"
          message="La foto se analizó, pero no coincide con ninguna roca del catálogo. Prueba con otra foto más cercana y con mejor luz."
          actionLabel="Intentar con otra foto"
          onAction={recognizeAnother}
        />
      )}

      {data.discovery ? <DiscoveryBanner discovery={data.discovery} /> : null}

      {data.unlocked_achievements.length > 0 ? (
        <Section title="Logros desbloqueados">
          {data.unlocked_achievements.map((achievement) => (
            <View key={achievement.id} style={styles.achievement}>
              <Icon name="trophy-outline" size={22} color={palette.amber} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{achievement.title}</AppText>
                {achievement.description ? (
                  <AppText variant="small" tone="textMuted">
                    {achievement.description}
                  </AppText>
                ) : null}
              </View>
              <AppText variant="small" tone="amber">{`+${achievement.xp_reward} XP`}</AppText>
            </View>
          ))}
        </Section>
      ) : null}

      {data.educational_explanation ? (
        <Section title="Por qué este resultado">
          <AppText>{data.educational_explanation}</AppText>
        </Section>
      ) : null}

      {others.length > 0 ? (
        <Section
          title="Otras posibilidades"
          description="Rocas que también se parecen a tu foto, con menos confianza."
        >
          <CandidateList rows={others} />
        </Section>
      ) : null}

      {isGuest ? (
        <>
          {data.guest_quota ? <QuotaMeter quota={data.guest_quota} /> : null}
          <AppText variant="small" tone="textMuted">
            Con una cuenta puedes indicar si cada resultado fue correcto y así mejorar el
            reconocimiento.
          </AppText>
        </>
      ) : (
        <Button
          label="Evaluar este resultado"
          variant="secondary"
          icon="message-draw"
          onPress={() => navigation.navigate('AnalysisDetail', { analysisId })}
          hint="Indica si la identificación fue correcta"
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  reveal: {
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: palette.vitrine,
    borderWidth: 1,
    borderColor: palette.amber,
  },
  achievement: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: palette.vitrine,
  },
  flex: { flex: 1 },
});
