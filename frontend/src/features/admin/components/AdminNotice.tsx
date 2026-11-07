import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { palette, radius, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';

/** Franja que marca toda pantalla de administración, para no confundirla con la app general. */
export function AdminNotice({ text }: { text: string }): ReactElement {
  return (
    <View style={styles.strip}>
      <Icon name="shield-account-outline" size={18} color={palette.info} />
      <AppText variant="small" style={styles.flex}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: palette.info,
  },
  flex: { flex: 1 },
});
