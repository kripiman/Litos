import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { RATING_ICONS, RATING_LABELS, type Rating, ratingValues } from '@/features/feedback';
import { formatDateTime } from '@/shared/lib/format';
import { displayNameOf } from '@/shared/model/user';
import { space } from '@/shared/theme/tokens';
import { ChoiceChips } from '@/shared/ui/ChoiceChips';
import { ListRow } from '@/shared/ui/ListRow';
import { QueryList } from '@/shared/ui/QueryList';
import { AdminNotice } from '../components/AdminNotice';
import { useAdminFeedback } from '../queries';
import type { AdminFeedback } from '../schemas';

const RATING_OPTIONS = ratingValues.map((value) => ({ value, label: RATING_LABELS[value] }));

function summaryOf(item: AdminFeedback): string {
  const author = item.user ? displayNameOf(item.user) : 'Cuenta eliminada';
  const suggested = item.suggested_specimen ? `. Sugiere ${item.suggested_specimen.name_es}` : '';
  const comment = item.comments ? `. "${item.comments}"` : '';
  return `${author}, ${formatDateTime(item.updatedAt)}${suggested}${comment}`;
}

export function AdminFeedbackScreen({
  navigation,
}: RootScreenProps<'AdminFeedback'>): ReactElement {
  const [rating, setRating] = useState<Rating | null>(null);
  const feedback = useAdminFeedback(rating);

  return (
    <QueryList
      source={feedback}
      items={feedback.data?.items ?? []}
      keyExtractor={(item) => item.id}
      separated
      ListHeaderComponent={
        <View style={styles.header}>
          <AdminNotice text="Evaluaciones que las personas dejaron sobre los resultados del reconocimiento." />
          <ChoiceChips
            label="Calificación"
            options={RATING_OPTIONS}
            selected={rating}
            onChange={setRating}
            allowDeselect
          />
        </View>
      }
      renderItem={({ item }) => (
        <ListRow
          icon={RATING_ICONS[item.rating]}
          title={`${RATING_LABELS[item.rating]}: ${item.analysis?.primary_specimen?.name_es ?? 'sin identificar'}`}
          subtitle={summaryOf(item)}
          onPress={() => navigation.navigate('AnalysisDetail', { analysisId: item.analysis_id })}
        />
      )}
      loadingLabel="Cargando evaluaciones"
      errorTitle="No pudimos cargar las evaluaciones"
      empty={{
        icon: 'message-draw',
        title: 'No hay evaluaciones',
        message: rating ? 'Ninguna con esa calificación.' : 'Aún nadie evalúa resultados.',
      }}
    />
  );
}

const styles = StyleSheet.create({
  header: { gap: space.sm, marginBottom: space.md },
});
