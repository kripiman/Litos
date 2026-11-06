import type { ReactElement, ReactNode, Ref } from 'react';
import { type HostInstance, StyleSheet, Text, type TextProps } from 'react-native';
import { fontFamily, type PaletteColor, palette, typeScale } from '@/shared/theme/tokens';

export type TextVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'placard'
  | 'body'
  | 'bodyStrong'
  | 'small'
  | 'caption'
  | 'scientific';

type TextTone = Extract<
  PaletteColor,
  'text' | 'textMuted' | 'amber' | 'onAmber' | 'success' | 'danger' | 'info'
>;

interface AppTextProps extends Omit<TextProps, 'children'> {
  children: ReactNode;
  variant?: TextVariant;
  tone?: TextTone;
  /** Marca el texto como encabezado para lectores de pantalla. */
  header?: boolean;
  align?: 'left' | 'center';
  ref?: Ref<HostInstance> | undefined;
}

export function AppText({
  children,
  variant = 'body',
  tone = 'text',
  header = false,
  align = 'left',
  style,
  ref,
  ...rest
}: AppTextProps): ReactElement {
  return (
    <Text
      {...rest}
      ref={ref}
      accessibilityRole={header ? 'header' : rest.accessibilityRole}
      style={[styles[variant], { color: palette[tone], textAlign: align }, style]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  display: { ...typeScale.display, fontFamily: fontFamily.display },
  title: { ...typeScale.title, fontFamily: fontFamily.display },
  heading: { ...typeScale.heading, fontWeight: '600' },
  placard: { ...typeScale.heading, fontFamily: fontFamily.display },
  body: { ...typeScale.body },
  bodyStrong: { ...typeScale.body, fontWeight: '600' },
  small: { ...typeScale.small },
  caption: { ...typeScale.caption },
  scientific: { ...typeScale.body, fontFamily: fontFamily.displayItalic },
});
