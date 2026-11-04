import { DarkTheme, type Theme } from '@react-navigation/native';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { fontFamily, palette } from '@/shared/theme/tokens';

export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: palette.amber,
    background: palette.wall,
    card: palette.wall,
    text: palette.text,
    border: palette.line,
    notification: palette.amber,
  },
};

/** Encabezado común de las pestañas y del stack. */
export const headerOptions = {
  headerStyle: { backgroundColor: palette.wall },
  headerTintColor: palette.text,
  headerTitleStyle: { fontFamily: fontFamily.display, fontSize: 20 },
  headerShadowVisible: false,
} as const;

export const stackScreenOptions: NativeStackNavigationOptions = {
  ...headerOptions,
  headerBackButtonDisplayMode: 'minimal',
  contentStyle: { backgroundColor: palette.wall },
};
