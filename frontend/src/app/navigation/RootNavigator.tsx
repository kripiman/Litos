import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  type ComponentType,
  type LazyExoticComponent,
  lazy,
  type ReactElement,
  Suspense,
} from 'react';
import { Platform } from 'react-native';
import { TAXONOMY_TEXT } from '@/features/admin/labels';
import { useSessionStore } from '@/features/auth';
import { AccountCreatedScreen } from '@/features/auth/screens/AccountCreatedScreen';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { RegisterScreen } from '@/features/auth/screens/RegisterScreen';
import { RestoreFailedScreen } from '@/features/auth/screens/RestoreFailedScreen';
import { SplashScreen } from '@/features/auth/screens/SplashScreen';
import { WelcomeScreen } from '@/features/auth/screens/WelcomeScreen';
import { RockDetailScreen } from '@/features/catalog/screens/RockDetailScreen';
import { MyFeedbackScreen } from '@/features/feedback/screens/MyFeedbackScreen';
import { EditProfileScreen } from '@/features/profile/screens/EditProfileScreen';
import { AchievementsScreen } from '@/features/progress/screens/AchievementsScreen';
import { CollectionItemScreen } from '@/features/progress/screens/CollectionItemScreen';
import { CollectionScreen } from '@/features/progress/screens/CollectionScreen';
import { AnalysisDetailScreen } from '@/features/recognition/screens/AnalysisDetailScreen';
import { AnalysisHistoryScreen } from '@/features/recognition/screens/AnalysisHistoryScreen';
import { RecognitionResultScreen } from '@/features/recognition/screens/RecognitionResultScreen';
import { Button } from '@/shared/ui/Button';
import { LoadingState } from '@/shared/ui/StateViews';
import { MainTabs } from './MainTabs';
import { tabTitle } from './tabs';
import { stackScreenOptions } from './theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Pantalla que se carga recién cuando alguien la abre (módulo diferido en web y en el teléfono). */
function lazyScreen<Props extends object>(
  load: () => Promise<ComponentType<Props>>,
): LazyExoticComponent<ComponentType<Props>> {
  return lazy(async () => ({ default: await load() }));
}

// Las pantallas de administración solo las abre un administrador.
const AdminUsersScreen = lazyScreen(() =>
  import('@/features/admin/screens/AdminUsersScreen').then((m) => m.AdminUsersScreen),
);
const AdminUserDetailScreen = lazyScreen(() =>
  import('@/features/admin/screens/AdminUserDetailScreen').then((m) => m.AdminUserDetailScreen),
);
const AdminRocksScreen = lazyScreen(() =>
  import('@/features/admin/screens/AdminRocksScreen').then((m) => m.AdminRocksScreen),
);
const AdminRockFormScreen = lazyScreen(() =>
  import('@/features/admin/screens/AdminRockFormScreen').then((m) => m.AdminRockFormScreen),
);
const AdminTaxonomyScreen = lazyScreen(() =>
  import('@/features/admin/screens/AdminTaxonomyScreen').then((m) => m.AdminTaxonomyScreen),
);
const AdminTaxonomyFormScreen = lazyScreen(() =>
  import('@/features/admin/screens/AdminTaxonomyFormScreen').then((m) => m.AdminTaxonomyFormScreen),
);
const AdminAchievementsScreen = lazyScreen(() =>
  import('@/features/admin/screens/AdminAchievementsScreen').then((m) => m.AdminAchievementsScreen),
);
const AdminAchievementFormScreen = lazyScreen(() =>
  import('@/features/admin/screens/AdminAchievementFormScreen').then(
    (m) => m.AdminAchievementFormScreen,
  ),
);
const AdminRecognitionsScreen = lazyScreen(() =>
  import('@/features/admin/screens/AdminRecognitionsScreen').then((m) => m.AdminRecognitionsScreen),
);
const AdminFeedbackScreen = lazyScreen(() =>
  import('@/features/admin/screens/AdminFeedbackScreen').then((m) => m.AdminFeedbackScreen),
);

function SuspendedScreen({ children }: { children: ReactElement }): ReactElement {
  return <Suspense fallback={<LoadingState label="Abriendo la pantalla" />}>{children}</Suspense>;
}

/**
 * Rutas según el estado de la sesión. Sin sesión solo existen las pantallas públicas; las de
 * administración solo se registran para el rol `admin`, y el backend además rechaza cualquier
 * llamada que el rol no permita.
 *
 * Cada grupo tiene su `navigationKey`: al cambiar de sesión o de cuenta, el stack se reinicia
 * en vez de dejar abiertas pantallas de la sesión anterior. Un invitado que crea su cuenta
 * conserva el mismo id, así que su recorrido sigue donde estaba.
 */
export function RootNavigator(): ReactElement {
  const session = useSessionStore((state) => state.session);

  if (session.status === 'restoring') return <SplashScreen />;
  if (session.status === 'restoreFailed') return <RestoreFailedScreen />;

  if (session.status === 'signedOut') {
    return (
      <Stack.Navigator screenOptions={stackScreenOptions}>
        <Stack.Group navigationKey="signed-out">
          <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ title: 'Iniciar sesión' }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: 'Crear cuenta' }}
          />
        </Stack.Group>
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Group navigationKey={`user-${session.user.id}`}>
        <Stack.Screen
          name="Tabs"
          component={MainTabs}
          options={({ route }) => ({
            headerShown: false,
            title: tabTitle(getFocusedRouteNameFromRoute(route)),
          })}
        />
        <Stack.Screen
          name="RockDetail"
          component={RockDetailScreen}
          options={({ route }) => ({ title: route.params.name ?? 'Ficha de la roca' })}
        />
        <Stack.Screen
          name="RecognitionResult"
          component={RecognitionResultScreen}
          options={{ title: 'Resultado' }}
        />
        <Stack.Screen
          name="AnalysisHistory"
          component={AnalysisHistoryScreen}
          options={{ title: 'Mis reconocimientos' }}
        />
        <Stack.Screen
          name="AnalysisDetail"
          component={AnalysisDetailScreen}
          options={{ title: 'Reconocimiento' }}
        />
        <Stack.Screen
          name="Collection"
          component={CollectionScreen}
          options={{ title: 'Colección' }}
        />
        <Stack.Screen
          name="CollectionItem"
          component={CollectionItemScreen}
          options={({ route }) => ({ title: route.params.name ?? 'En tu colección' })}
        />
        <Stack.Screen
          name="Achievements"
          component={AchievementsScreen}
          options={{ title: 'Logros' }}
        />
        <Stack.Screen
          name="EditProfile"
          component={EditProfileScreen}
          options={{ title: 'Editar perfil' }}
        />
        <Stack.Screen
          name="MyFeedback"
          component={MyFeedbackScreen}
          options={{ title: 'Mis evaluaciones' }}
        />

        {/* En iOS un modal no trae botón para volver: sin "Cancelar" solo se cierra deslizando. */}
        <Stack.Group
          screenOptions={({ navigation }) => ({
            presentation: 'modal',
            ...(Platform.OS === 'ios'
              ? {
                  headerLeft: () => (
                    <Button label="Cancelar" variant="quiet" onPress={() => navigation.goBack()} />
                  ),
                }
              : {}),
          })}
        >
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ title: 'Iniciar sesión' }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: 'Crear cuenta' }}
          />
          <Stack.Screen
            name="AccountCreated"
            component={AccountCreatedScreen}
            options={{
              title: 'Cuenta creada',
              headerBackVisible: false,
              headerLeft: () => null,
              gestureEnabled: false,
            }}
          />
        </Stack.Group>

        {session.user.role === 'admin' ? (
          <Stack.Group
            screenLayout={({ children }) => <SuspendedScreen>{children}</SuspendedScreen>}
          >
            <Stack.Screen
              name="AdminUsers"
              component={AdminUsersScreen}
              options={{ title: 'Usuarios' }}
            />
            <Stack.Screen
              name="AdminUserDetail"
              component={AdminUserDetailScreen}
              options={{ title: 'Cuenta' }}
            />
            <Stack.Screen
              name="AdminRocks"
              component={AdminRocksScreen}
              options={{ title: 'Rocas' }}
            />
            <Stack.Screen
              name="AdminRockForm"
              component={AdminRockFormScreen}
              options={({ route }) => ({
                title: route.params.rockId ? 'Editar roca' : 'Nueva roca',
              })}
            />
            <Stack.Screen
              name="AdminTaxonomy"
              component={AdminTaxonomyScreen}
              options={({ route }) => ({ title: TAXONOMY_TEXT[route.params.kind].title })}
            />
            <Stack.Screen
              name="AdminTaxonomyForm"
              component={AdminTaxonomyFormScreen}
              options={({ route }) => {
                const text = TAXONOMY_TEXT[route.params.kind];
                return { title: route.params.id === undefined ? text.newTitle : text.editTitle };
              }}
            />
            <Stack.Screen
              name="AdminAchievements"
              component={AdminAchievementsScreen}
              options={{ title: 'Logros' }}
            />
            <Stack.Screen
              name="AdminAchievementForm"
              component={AdminAchievementFormScreen}
              options={({ route }) => ({
                title: route.params.achievementId ? 'Editar logro' : 'Nuevo logro',
              })}
            />
            <Stack.Screen
              name="AdminRecognitions"
              component={AdminRecognitionsScreen}
              options={{ title: 'Reconocimientos' }}
            />
            <Stack.Screen
              name="AdminFeedback"
              component={AdminFeedbackScreen}
              options={{ title: 'Retroalimentación' }}
            />
          </Stack.Group>
        ) : null}
      </Stack.Group>
    </Stack.Navigator>
  );
}
