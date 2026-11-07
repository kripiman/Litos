import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { GuestUpgradeBanner, useCurrentUser } from '@/features/auth';
import { SpecimenPlacard } from '@/features/catalog';
import { FeedbackForm } from '@/features/feedback';
import { formatDateTime } from '@/shared/lib/format';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { QueryScreen } from '@/shared/ui/QueryBoundary';
import { Screen } from '@/shared/ui/Screen';
import { Section } from '@/shared/ui/Section';
import { AnalysisPhoto } from '../components/AnalysisPhoto';
import { CandidateList } from '../components/CandidateList';
import { ConfidenceLine } from '../components/ConfidenceLine';
import { useAnalysis } from '../queries';

export function AnalysisDetailScreen({
  navigation,
  route,
}: RootScreenProps<'AnalysisDetail'>): ReactElement {
  const { analysisId } = route.params;
  const analysis = useAnalysis(analysisId);
  const user = useCurrentUser();

  return (
    <QueryScreen
      query={analysis}
      loading="Cargando el reconocimiento"
      errorTitle="No pudimos abrir este reconocimiento"
    >
      {(data) => {
        const specimen = data.primary_specimen;
        // Solo quien hizo el reconocimiento puede evaluarlo, y solo con una cuenta registrada.
        const isOwner = user?.id === data.user_id;
        const ownerIsGuest = user?.role === 'guest';
        return (
          <Screen refreshing={analysis.isRefetching} onRefresh={() => void analysis.refetch()}>
            <AnalysisPhoto analysisId={analysisId} height={220} />
            <AppText
              variant="small"
              tone="textMuted"
            >{`Reconocida el ${formatDateTime(data.createdAt)}`}</AppText>

            {specimen ? (
              <View style={styles.card}>
                <SpecimenPlacard specimen={specimen} />
                <ConfidenceLine value={data.ai_confidence} />
                <Button
                  label={`Ver ficha de ${specimen.name_es}`}
                  variant="secondary"
                  icon="book-open-variant"
                  onPress={() =>
                    navigation.navigate('RockDetail', {
                      specimenId: specimen.id,
                      name: specimen.name_es,
                    })
                  }
                />
              </View>
            ) : (
              <Banner
                tone="info"
                title="Sin identificación"
                message="Esta foto no coincidió con ninguna roca del catálogo."
              />
            )}

            {data.educational_explanation ? (
              <Section title="Por qué este resultado">
                <AppText>{data.educational_explanation}</AppText>
              </Section>
            ) : null}

            {data.candidates.length > 1 ? (
              <Section title="Todas las posibilidades">
                <CandidateList
                  rows={data.candidates.map((candidate) => ({
                    key: candidate.id,
                    name: candidate.specimen?.name_es ?? candidate.specimen_id ?? 'Roca sin nombre',
                    confidence: candidate.confidence_score,
                  }))}
                />
              </Section>
            ) : null}

            {isOwner && !ownerIsGuest ? (
              <FeedbackForm analysisId={analysisId} identifiedSpecimenId={specimen?.id ?? null} />
            ) : null}
            {isOwner && ownerIsGuest ? (
              <GuestUpgradeBanner
                tone="info"
                title="Evaluar resultados requiere una cuenta"
                message="Crea una cuenta para decir si la app acertó. Tu avance de invitado pasa a la cuenta."
                actionLabel="Crear cuenta"
              />
            ) : null}
          </Screen>
        );
      }}
    </QueryScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: palette.vitrine,
  },
});
