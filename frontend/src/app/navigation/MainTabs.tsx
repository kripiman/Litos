import {
  type BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { type ReactElement, useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AdminHomeScreen } from '@/features/admin/screens/AdminHomeScreen';
import { useCurrentRole, useProfile } from '@/features/auth';
import { CatalogScreen } from '@/features/catalog/screens/CatalogScreen';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { ProgressScreen } from '@/features/progress/screens/ProgressScreen';
import { RecognizeScreen } from '@/features/recognition/screens/RecognizeScreen';
import { palette } from '@/shared/theme/tokens';
import { Icon } from '@/shared/ui/Icon';
import { TAB_CONFIG } from './tabs';
import { headerOptions } from './theme';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function tabOptions(name: keyof MainTabParamList): BottomTabNavigationOptions {
  const tab = TAB_CONFIG[name];
  return {
    title: tab.title,
    headerTitle: tab.headerTitle,
    tabBarIcon: ({ color, size }) => <Icon name={tab.icon} color={color} size={size} />,
  };
}

/** Pestañas de la app con sesión. La de administración solo existe para el rol `admin`. */
export function MainTabs(): ReactElement {
  // Mantiene fresco el rol y la cuota de invitado mientras la app está abierta.
  useProfile();
  const role = useCurrentRole();
  const insets = useSafeAreaInsets();

  // Alto fijo con espacio para ícono y etiqueta, más el área segura inferior del teléfono.
  const screenOptions = useMemo<BottomTabNavigationOptions>(
    () => ({
      ...headerOptions,
      tabBarActiveTintColor: palette.amber,
      tabBarInactiveTintColor: palette.textMuted,
      tabBarLabelStyle: { fontSize: 12, lineHeight: 16 },
      tabBarAllowFontScaling: true,
      sceneStyle: { backgroundColor: palette.wall },
      tabBarStyle: {
        backgroundColor: palette.vitrine,
        borderTopColor: palette.line,
        height: 72 + insets.bottom,
        paddingTop: 6,
        paddingBottom: 10 + insets.bottom,
      },
    }),
    [insets.bottom],
  );

  return (
    <Tab.Navigator screenOptions={screenOptions}>
      <Tab.Screen name="Catalog" component={CatalogScreen} options={tabOptions('Catalog')} />
      <Tab.Screen name="Recognize" component={RecognizeScreen} options={tabOptions('Recognize')} />
      <Tab.Screen name="Progress" component={ProgressScreen} options={tabOptions('Progress')} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={tabOptions('Profile')} />
      {role === 'admin' ? (
        <Tab.Screen name="Admin" component={AdminHomeScreen} options={tabOptions('Admin')} />
      ) : null}
    </Tab.Navigator>
  );
}
