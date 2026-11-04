import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { GuestQuota } from '@/shared/model/user';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';
import { ProgressMeter } from '@/shared/ui/ProgressMeter';

/** Reconocimientos que le quedan a la sesión de invitado. */
export function QuotaMeter({ quota }: { quota: GuestQuota }): ReactElement {
  const label =
    quota.remaining === 1
      ? 'Te queda 1 reconocimiento de invitado'
      : `Te quedan ${quota.remaining} de ${quota.limit} reconocimientos de invitado`;
  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <Icon name="clock-outline" size={18} color={palette.amber} />
        <AppText variant="small" style={styles.flex}>
          {label}
        </AppText>
      </View>
      <ProgressMeter
        label="Reconocimientos de invitado usados"
        value={quota.used}
        max={quota.limit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: space.xs,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: palette.vitrine,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  flex: { flex: 1 },
});
