import { type ReactElement, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import type { RootScreenProps } from '@/app/navigation/types';
import { SpecimenImage, SpecimenPlacard } from '@/features/catalog';
import { describeError } from '@/shared/api/errorMessages';
import { formatConfidence, formatDate, formatDateTime } from '@/shared/lib/format';
import { Banner } from '@/shared/ui/Banner';
import { Button } from '@/shared/ui/Button';
import { Ledger } from '@/shared/ui/Ledger';
import { ListRow } from '@/shared/ui/ListRow';
import { QueryScreen } from '@/shared/ui/QueryBoundary';
import { Screen } from '@/shared/ui/Screen';
import { Section } from '@/shared/ui/Section';
import { SwitchRow } from '@/shared/ui/SwitchRow';
import { TextField } from '@/shared/ui/TextField';
import { useCollectionItem, useUpdateCollectionItem } from '../queries';
import type { CollectionItemDetail } from '../schemas';

const NOTES_MAX_LENGTH = 1000;

function NotesEditor({ item }: { item: CollectionItemDetail }): ReactElement {
  const [notes, setNotes] = useState(item.notes ?? '');
  const [saved, setSaved] = useState(false);
  const update = useUpdateCollectionItem(item.specimen_id);
  const dirty = notes.trim() !== (item.notes ?? '').trim();

  const saveNotes = (): void => {
    const trimmed = notes.trim();
    update.mutate(
      { notes: trimmed === '' ? null : trimmed },
      {
        onSuccess: () => {
          setSaved(true);
          AccessibilityInfo.announceForAccessibility('Guardamos tus notas.');
        },
      },
    );
  };

  return (
    <Section title="Tus notas">
      <SwitchRow
        label="Favorita"
        description="Las favoritas se marcan con una estrella en tu colección."
        value={item.is_favorite}
        disabled={update.isPending}
        onValueChange={(value) => {
          setSaved(false);
          update.mutate({ is_favorite: value });
        }}
      />
      <TextField
        label="Notas sobre esta roca"
        value={notes}
        onChangeText={(value) => {
          setNotes(value);
          setSaved(false);
        }}
        multiline
        maxLength={NOTES_MAX_LENGTH}
        showCounter
        placeholder="Dónde la encontraste, cómo se ve en persona..."
      />
      {update.isError ? <Banner tone="danger" message={describeError(update.error)} /> : null}
      {saved ? <Banner tone="success" message="Guardamos tus notas." /> : null}
      <Button
        label="Guardar notas"
        variant="secondary"
        onPress={saveNotes}
        disabled={!dirty}
        loading={update.isPending}
      />
    </Section>
  );
}

export function CollectionItemScreen({
  navigation,
  route,
}: RootScreenProps<'CollectionItem'>): ReactElement {
  const item = useCollectionItem(route.params.specimenId);

  return (
    <QueryScreen
      query={item}
      loading="Cargando tu registro de la roca"
      errorTitle="No pudimos abrir este registro"
    >
      {(data) => {
        const specimen = data.specimen;
        return (
          <Screen refreshing={item.isRefetching} onRefresh={() => void item.refetch()}>
            <SpecimenImage
              path={specimen.full_image_url ?? specimen.thumbnail_url}
              name={specimen.name_es}
              height={220}
            />
            <SpecimenPlacard specimen={specimen} />
            <Ledger
              entries={[
                { label: 'Primer descubrimiento', value: formatDate(data.discovered_at) },
                { label: 'Veces reconocida', value: String(data.occurrences_count) },
                {
                  label: 'Después del primer hallazgo',
                  value: String(data.additional_recognitions),
                },
              ]}
            />
            <Button
              label="Ver ficha del catálogo"
              variant="secondary"
              icon="book-open-variant"
              onPress={() =>
                navigation.navigate('RockDetail', {
                  specimenId: specimen.id,
                  name: specimen.name_es,
                })
              }
            />
            <NotesEditor key={data.id} item={data} />
            {data.recognitions.length > 0 ? (
              <Section title="Tus reconocimientos de esta roca" grouped>
                {data.recognitions.map((recognition) => (
                  <ListRow
                    key={recognition.id}
                    icon="magnify-scan"
                    title={formatDateTime(recognition.createdAt)}
                    subtitle={`Confianza ${formatConfidence(recognition.ai_confidence)}`}
                    onPress={() =>
                      navigation.navigate('AnalysisDetail', { analysisId: recognition.id })
                    }
                  />
                ))}
              </Section>
            ) : null}
          </Screen>
        );
      }}
    </QueryScreen>
  );
}
