import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { AppState, useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { BarlowSemiCondensed_600SemiBold, BarlowSemiCondensed_700Bold, useFonts } from '@expo-google-fonts/barlow-semi-condensed';
import { useAppStore, selectActiveMotorcycle } from '@/src/store/app.store';
import { getAppTheme } from '@/src/theme/theme';
import { useReducedMotion } from 'react-native-reanimated';
import { NotificationObserver } from '@/src/components/NotificationObserver';
import { RemotePushRegistration } from '@/src/components/RemotePushRegistration';
import { AuthProvider } from '@/src/auth/AuthProvider';
import '@/src/services/ride-tracking';
import { resumeAutoTrack } from '@/src/services/auto-trip';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const reducedMotion = useReducedMotion();
  const systemIsDark = useColorScheme() === 'dark';
  const preferences = useAppStore((state) => state.preferences);
  const motorcycle = useAppStore(selectActiveMotorcycle);
  const [fontsLoaded, fontError] = useFonts({ BarlowSemiCondensed_600SemiBold, BarlowSemiCondensed_700Bold });
  const theme = getAppTheme(preferences.themeMode, systemIsDark, preferences.useMotorcycleAccent ? motorcycle?.themeColor : undefined);
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  useEffect(() => {
    const resume = () => { void resumeAutoTrack().catch(() => undefined); };
    resume();
    const listener = AppState.addEventListener('change', (state) => { if (state === 'active') resume(); });
    return () => listener.remove();
  }, []);

  if (!ready) return null;

  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
        <StatusBar style={theme.dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, animation: reducedMotion ? 'none' : 'slide_from_right', contentStyle: { backgroundColor: theme.colors.background } }} />
        <NotificationObserver />
        <RemotePushRegistration />
      </AuthProvider>
    </PaperProvider>
  );
}
