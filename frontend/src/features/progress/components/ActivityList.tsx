import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatConfidence, formatDateTime } from '@/shared/lib/format';
import { palette, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon, type IconName } from '@/shared/ui/Icon';
import type { ActivityEvent } from '../schemas';

const RATING_TEXT: Readonly<Record<string, string>> = {
  correct: 'correcto',
  incorrect: 'incorrecto',
  uncertain: 'dudoso',
};

function describe(event: ActivityEvent): { icon: IconName; text: string } {
  switch (event.type) {
    case 'recognition':
      return {
        icon: 'magnify-scan',
        text: event.specimen
          ? `Reconociste ${event.specimen.name_es} (${formatConfidence(event.confidence)})`
          : 'Hiciste un reconocimiento sin coincidencia',
      };
    case 'discovery':
      return { icon: 'terrain', text: `${event.specimen.name_es} entró a tu colección` };
    case 'achievement_unlocked':
      return { icon: 'trophy-outline', text: `Desbloqueaste el logro ${event.achievement.title}` };
    case 'quiz_completed':
      return {
        icon: 'school-outline',
        text: `${event.passed ? 'Aprobaste' : 'Respondiste'} el cuestionario ${event.quiz.title}`,
      };
    case 'feedback_sent':
      return {
        icon: 'message-draw',
        text: `Evaluaste un resultado como ${RATING_TEXT[event.rating] ?? event.rating}`,
      };
  }
}

/** Clave estable de cada evento, a partir de lo que lo identifica en el servidor. */
function keyOf(event: ActivityEvent): string {
  switch (event.type) {
    case 'recognition':
      return `recognition-${event.analysis_id}`;
    case 'discovery':
      return `discovery-${event.specimen.id}`;
    case 'achievement_unlocked':
      return `achievement-${event.achievement.code}`;
    case 'quiz_completed':
      return `quiz-${event.quiz.title}-${event.occurred_at}`;
    case 'feedback_sent':
      return `feedback-${event.analysis_id}-${event.occurred_at}`;
  }
}

export function ActivityList({ events }: { events: readonly ActivityEvent[] }): ReactElement {
  if (events.length === 0) {
    return (
      <AppText tone="textMuted">
        Todavía no hay actividad. Tu primer reconocimiento aparecerá aquí.
      </AppText>
    );
  }
  return (
    <View style={styles.list}>
      {events.map((event) => {
        const { icon, text } = describe(event);
        return (
          <View key={keyOf(event)} style={styles.item} accessible>
            <Icon name={icon} size={20} color={palette.textMuted} />
            <View style={styles.flex}>
              <AppText variant="small">{text}</AppText>
              <AppText variant="caption" tone="textMuted">
                {formatDateTime(event.occurred_at)}
              </AppText>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  item: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  flex: { flex: 1, gap: 2 },
});
