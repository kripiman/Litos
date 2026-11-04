/** Tokens de diseño. Las razones de cada valor están en DESIGN.md. */
export const palette = {
  wall: '#111B1C',
  vitrine: '#192626',
  vitrineRaised: '#223131',
  line: '#2E403F',
  controlBorder: '#7E9994',
  text: '#EFE8DC',
  textMuted: '#A9B7B2',
  amber: '#E9A93E',
  onAmber: '#1A1206',
  success: '#8BD3A0',
  danger: '#FF9A8F',
  info: '#A8CBEF',
  scrim: 'rgba(6, 10, 10, 0.78)',
} as const;

export type PaletteColor = keyof typeof palette;

export const space = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  pill: 999,
} as const;

/** Tamaño mínimo de cualquier objetivo táctil (Material recomienda 48 dp). */
export const MIN_TOUCH = 48;

export const fontFamily = {
  display: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_400Regular_Italic',
} as const;

export const typeScale = {
  display: { fontSize: 36, lineHeight: 42 },
  title: { fontSize: 24, lineHeight: 31 },
  heading: { fontSize: 18, lineHeight: 24 },
  body: { fontSize: 16, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 20 },
  caption: { fontSize: 13, lineHeight: 18 },
} as const;
