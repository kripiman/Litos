import type { ReactElement } from 'react';
import type { RootScreenProps } from '@/app/navigation/types';
import { formatConfidence, formatDateTime } from '@/shared/lib/format';
import { ListRow } from '@/shared/ui/ListRow';
import { QueryList } from '@/shared/ui/QueryList';
import { useAnalysisHistory } from '../queries';

export function AnalysisHistoryScreen({
  navigation,
}: RootScreenProps<'AnalysisHistory'>): ReactElement {
  const history = useAnalysisHistory();
  return (
    <QueryList
      source={history}
      items={history.data?.items ?? []}
      keyExtractor={(item) => item.id}
      separated
      renderItem={({ item }) => (
        <ListRow
          icon="magnify-scan"
          title={item.primary_specimen?.name_es ?? 'Sin identificar'}
          subtitle={`${formatDateTime(item.createdAt)}. Confianza ${formatConfidence(item.ai_confidence)}`}
          onPress={() => navigation.navigate('AnalysisDetail', { analysisId: item.id })}
        />
      )}
      loadingLabel="Cargando tus reconocimientos"
      errorTitle="No pudimos cargar tus reconocimientos"
      empty={{
        icon: 'camera-outline',
        title: 'Todavía no reconoces ninguna roca',
        message: 'Tus reconocimientos aparecerán aquí con su fecha y resultado.',
        actionLabel: 'Reconocer una roca',
        onAction: () => navigation.popTo('Tabs', { screen: 'Recognize' }),
      }}
    />
  );
}
