import type { ReactElement, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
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
  /**
   * Acción principal al pie, al alcance del pulgar. Con poca altura útil (teléfono en horizontal o
   * texto muy grande) va al final del contenido para no tapar la pantalla.
   */
  footer?: ReactNode;
}

const DEFAULT_EDGES: readonly Edge[] = ['left', 'right', 'bottom'];

/** Alto mínimo, medido en texto a tamaño normal, para que el pie fijo no tape el contenido. */
const MIN_HEIGHT_FOR_FIXED_FOOTER = 600;

export function Screen({
  children,
  scroll = true,
  edges = DEFAULT_EDGES,
  refreshing = false,
  onRefresh,
  footer,
}: ScreenProps): ReactElement {
  const { height, fontScale } = useWindowDimensions();
  const inlineFooter = scroll && height / fontScale < MIN_HEIGHT_FOR_FIXED_FOOTER;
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
            {footer && inlineFooter ? <View style={styles.inlineFooter}>{footer}</View> : null}
          </ScrollView>
        ) : (
          <View style={styles.flex}>{children}</View>
        )}
        {footer && !inlineFooter ? <View style={styles.footer}>{footer}</View> : null}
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
  inlineFooter: { gap: space.xs },
});
