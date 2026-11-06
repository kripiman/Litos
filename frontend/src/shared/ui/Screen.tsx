import type { ReactElement, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';
import { palette, space } from '@/shared/theme/tokens';
import { appRefreshControl } from './AppRefreshControl';

interface ScreenProps {
  children: ReactNode;
  /** `false` para pantallas que ya tienen su propia lista con desplazamiento. */
  scroll?: boolean;
  /** Bordes con área segura. Las pantallas con encabezado de navegación no necesitan el superior. */
  edges?: readonly Edge[];
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Contenido fijo al pie (acción principal al alcance del pulgar). */
  footer?: ReactNode;
}

const DEFAULT_EDGES: readonly Edge[] = ['left', 'right', 'bottom'];

export function Screen({
  children,
  scroll = true,
  edges = DEFAULT_EDGES,
  refreshing = false,
  onRefresh,
  footer,
}: ScreenProps): ReactElement {
  return (
    <SafeAreaView edges={edges} style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        {scroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            refreshControl={onRefresh ? appRefreshControl(refreshing, onRefresh) : undefined}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={styles.flex}>{children}</View>
        )}
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.wall },
  flex: { flex: 1 },
  content: {
    paddingHorizontal: space.md,
    paddingTop: space.md,
    paddingBottom: space.xxl,
    gap: space.lg,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  footer: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.line,
    backgroundColor: palette.wall,
    gap: space.xs,
  },
});
