import type { ReactElement } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { palette, space } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';

/** Se muestra mientras se cargan las fuentes y se valida la sesión guardada. */
export function SplashScreen(): ReactElement {
  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Abriendo Litos"
    >
      <AppText variant="display">Litos</AppText>
      <ActivityIndicator color={palette.amber} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.wall,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
  },
});
