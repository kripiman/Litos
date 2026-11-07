/**
 * Oculta un elemento visible, con todo su contenido, al lector de pantalla. Sirve para textos que
 * ya forman parte del nombre de otro elemento y para adornos. `aria-hidden` cubre la versión web;
 * las otras dos props, iOS y Android.
 */
export const HIDDEN_FROM_READER = {
  'aria-hidden': true,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const;
