import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { formatConfidence, formatDateTime } from '@/shared/lib/format';
import { displayNameOf } from '@/shared/model/user';
import { space } from '@/shared/theme/tokens';
import { ChoiceChips } from '@/shared/ui/ChoiceChips';
import { ListRow } from '@/shared/ui/ListRow';
import { QueryList } from '@/shared/ui/QueryList';
import { AdminNotice } from '../components/AdminNotice';
import { RECOGNITION_STATUS_LABELS } from '../labels';
import { useHistory } from '../queries';
import { type RecognitionStatus, recognitionStatusValues } from '../schemas';

const STATUS_OPTIONS = recognitionStatusValues.map((value) => ({
  value,
  label: RECOGNITION_STATUS_LABELS[value],
}));

export function AdminRecognitionsScreen({
  navigation,
}: RootScreenProps<'AdminRecognitions'>): ReactElement {
  const [status, setStatus] = useState<RecognitionStatus | null>(null);
  const history = useHistory(status);

  return (
    <QueryList
      source={history}
      items={history.data?.items ?? []}
      keyExtractor={(item) => item.id}
      separated
      ListHeaderComponent={
        <View style={styles.header}>
          <AdminNotice text="Reconocimientos de todas las cuentas, del más reciente al más antiguo." />
          <ChoiceChips
            label="Estado"
            options={STATUS_OPTIONS}
            selected={status}
            onChange={setStatus}
            allowDeselect
          />
        </View>
      }
      renderItem={({ item }) => (
        <ListRow
          icon="magnify-scan"
          title={item.primary_specimen?.name_es ?? 'Sin identificar'}
          subtitle={`${item.user ? displayNameOf(item.user) : 'Cuenta eliminada'}. ${formatDateTime(item.createdAt)}. Confianza ${formatConfidence(item.ai_confidence)}`}
          onPress={() => navigation.navigate('AnalysisDetail', { analysisId: item.id })}
        />
      )}
      loadingLabel="Cargando reconocimientos"
      errorTitle="No pudimos cargar el historial"
      empty={{
        icon: 'magnify-scan',
        title: 'No hay reconocimientos',
        message: status
          ? 'Ninguno con ese estado. Quita el filtro para ver todos.'
          : 'Aún nadie reconoce rocas.',
      }}
    />
  );
}

const styles = StyleSheet.create({
  header: { gap: space.sm, marginBottom: space.md },
});
