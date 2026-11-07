import {
  Fraunces_400Regular_Italic,
  Fraunces_600SemiBold,
  useFonts,
} from '@expo-google-fonts/fraunces';
import { NavigationContainer } from '@react-navigation/native';
import { focusManager, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { type ReactElement, useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { connectApiClientToSession, restoreSession } from '@/features/auth';
import { SplashScreen } from '@/features/auth/screens/SplashScreen';
import { queryClient } from '@/shared/api/queryClient';
import { RootNavigator } from './navigation/RootNavigator';
import { navigationTheme } from './navigation/theme';

// Se configura una sola vez al cargar la app, antes de cualquier llamada al backend.
connectApiClientToSession();

// En el teléfono, volver a la app cuenta como "foco": las consultas desactualizadas se refrescan.
if (Platform.OS !== 'web') {
  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener('change', (state) =>
      handleFocus(state === 'active'),
    );
    return () => subscription.remove();
  });
}

export default function App(): ReactElement {
  const [fontsLoaded, fontError] = useFonts({ Fraunces_600SemiBold, Fraunces_400Regular_Italic });

  useEffect(() => {
    void restoreSession();
  }, []);

  // Si la fuente no carga se sigue con la del sistema en vez de bloquear la app.
  const ready = fontsLoaded || fontError !== null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer theme={navigationTheme}>
          <StatusBar style="light" />
          {ready ? <RootNavigator /> : <SplashScreen />}
        </NavigationContainer>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
