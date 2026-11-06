import { AccessibilityInfo, type HostInstance, Platform } from 'react-native';

/**
 * Lee un mensaje con el lector de pantalla. Funciona con TalkBack y con VoiceOver, a diferencia de
 * `accessibilityLiveRegion`, que solo existe en Android.
 */
export function announce(message: string): void {
  if (message) AccessibilityInfo.announceForAccessibility(message);
}

/** Lleva el foco del lector de pantalla a un elemento. La versión web no tiene esta API. */
export function focusElement(node: HostInstance | null | undefined): void {
  if (!node || Platform.OS === 'web') return;
  AccessibilityInfo.sendAccessibilityEvent(node, 'focus');
}
