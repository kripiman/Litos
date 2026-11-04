import type { ReactElement } from 'react';
import type { RootScreenProps } from '@/app/navigation/types';
import { formatDate } from '@/shared/lib/format';
import { ListRow } from '@/shared/ui/ListRow';
import { QueryList } from '@/shared/ui/QueryList';
import { useMyFeedback } from '../queries';
import { RATING_ICONS, RATING_LABELS } from '../schemas';

export function MyFeedbackScreen({ navigation }: RootScreenProps<'MyFeedback'>): ReactElement {
  const feedback = useMyFeedback();
  return (
    <QueryList
      source={feedback}
      items={feedback.data?.items ?? []}
      keyExtractor={(item) => item.id}
      separated
      renderItem={({ item }) => (
        <ListRow
          icon={RATING_ICONS[item.rating]}
          title={RATING_LABELS[item.rating]}
          subtitle={[formatDate(item.updatedAt), item.comments].filter(Boolean).join('. ')}
          onPress={() => navigation.navigate('AnalysisDetail', { analysisId: item.analysis_id })}
          hint="Abre el reconocimiento para ver o cambiar la evaluación"
        />
      )}
      loadingLabel="Cargando tus evaluaciones"
      errorTitle="No pudimos cargar tus evaluaciones"
      empty={{
        icon: 'message-draw',
        title: 'Aún no evalúas ningún resultado',
        message:
          'Después de un reconocimiento, toca Evaluar este resultado para decir si la app acertó.',
      }}
    />
  );
}
