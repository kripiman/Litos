import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { palette } from '@/shared/theme/tokens';

interface FocusRing {
  focusProps: { onFocus: () => void; onBlur: () => void };
  /** Contorno visible mientras el control tiene el foco; no cambia el tamaño del control. */
  ringStyle: typeof styles.ring | null;
}

/** Foco visible para quien navega con teclado externo o acceso por interruptor. */
export function useFocusRing(): FocusRing {
  const [focused, setFocused] = useState(false);
  return {
    focusProps: { onFocus: () => setFocused(true), onBlur: () => setFocused(false) },
    ringStyle: focused ? styles.ring : null,
  };
}

const styles = StyleSheet.create({
  ring: { outlineColor: palette.text, outlineWidth: 2, outlineStyle: 'solid', outlineOffset: 2 },
});
