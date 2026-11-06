import { memo, type ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatDate } from '@/shared/lib/format';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';
import { ProgressMeter } from '@/shared/ui/ProgressMeter';
import { conditionIcon, conditionSentence } from '../achievementText';
import type { Achievement } from '../schemas';

function AchievementRowBase({ achievement }: { achievement: Achievement }): ReactElement {
  const unlocked = achievement.is_unlocked;
  const progress = Math.min(achievement.current_progress, achievement.required_count);
  const status = unlocked
    ? `Desbloqueado el ${formatDate(achievement.unlocked_at)}`
    : `Bloqueado. Avance: ${progress} de ${achievement.required_count}`;
  const condition = conditionSentence(achievement.condition_type, achievement.required_count);
  // Una sola parada para el lector de pantalla, en el orden en que se ve.
  const spoken = [
    achievement.title,
    `${achievement.xp_reward} XP`,
    achievement.description,
    condition,
    status,
  ]
    .filter(Boolean)
    .join('. ');

  return (
    <View style={[styles.row, unlocked && styles.unlocked]} accessible accessibilityLabel={spoken}>
      <View style={[styles.badge, unlocked && styles.badgeUnlocked]}>
        <Icon
          name={unlocked ? conditionIcon(achievement.condition_type) : 'lock-outline'}
          size={24}
          color={unlocked ? palette.onAmber : palette.textMuted}
        />
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="placard" style={styles.flex}>
            {achievement.title}
          </AppText>
          <AppText
            variant="small"
            tone={unlocked ? 'amber' : 'textMuted'}
          >{`+${achievement.xp_reward} XP`}</AppText>
        </View>
        {achievement.description ? (
          <AppText variant="small">{achievement.description}</AppText>
        ) : null}
        <AppText variant="caption" tone="textMuted">
          {condition}
        </AppText>
        <View style={styles.status}>
          <Icon
            name={unlocked ? 'check-circle-outline' : 'progress-clock'}
            size={16}
            color={unlocked ? palette.success : palette.textMuted}
          />
          <AppText variant="caption" tone={unlocked ? 'success' : 'textMuted'}>
            {status}
          </AppText>
        </View>
        {unlocked ? null : (
          <ProgressMeter
            label={`Avance del logro ${achievement.title}`}
            value={progress}
            max={achievement.required_count}
            tone="muted"
          />
        )}
      </View>
    </View>
  );
}

export const AchievementRow = memo(AchievementRowBase);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: palette.vitrine,
    borderWidth: 1,
    borderColor: palette.line,
  },
  unlocked: { borderColor: palette.amber },
  badge: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.vitrineRaised,
  },
  badgeUnlocked: { backgroundColor: palette.amber },
  body: { flex: 1, gap: space.xxs },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xs },
  status: { flexDirection: 'row', alignItems: 'center', gap: space.xxs, marginTop: space.xxs },
  flex: { flex: 1 },
});
