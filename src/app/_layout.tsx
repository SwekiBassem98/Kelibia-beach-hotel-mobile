import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import {
  PlayfairDisplay_500Medium,
  PlayfairDisplay_500Medium_Italic,
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
} from '@expo-google-fonts/playfair-display';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AnimatedSplash } from '@/components/AnimatedSplash';
import { RequestFlowProvider } from '@/components/requests/RequestFlowProvider';
import { NotificationBannerHost } from '@/components/requests/NotificationBannerHost';
import { ToastProvider } from '@/components/Toast';
import { useRequestEngine } from '@/hooks/useRequestEngine';
import { i18n } from '@/i18n';
import { setHapticsEnabled } from '@/lib/haptics';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useRequestStore } from '@/store/useRequestStore';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_500Medium,
    PlayfairDisplay_500Medium_Italic,
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });

  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const language = useAppStore((state) => state.language);
  const hapticsEnabled = useAppStore((state) => state.hapticsEnabled);
  const authHydrated = useAuthStore((state) => state.hydrated);
  const requestHydrated = useRequestStore((state) => state.hydrated);

  useRequestEngine();

  const [splashFinished, setSplashFinished] = useState(false);
  const handleSplashFinish = useCallback(() => setSplashFinished(true), []);

  // Keep the haptics helper and i18next in sync with persisted preferences.
  useEffect(() => {
    setHapticsEnabled(hapticsEnabled);
  }, [hapticsEnabled]);

  useEffect(() => {
    if (!hasHydrated) return;
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
  }, [hasHydrated, language]);

  const ready = (fontsLoaded || Boolean(fontError)) && hasHydrated && authHydrated && requestHydrated;

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ToastProvider>
          <RequestFlowProvider>
            <StatusBar style="dark" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'fade',
              }}
            >
              <Stack.Screen name="index" options={{ animation: 'none' }} />
              <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
              <Stack.Screen name="auth" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
              <Stack.Screen name="requests" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="staff" options={{ animation: 'slide_from_bottom' }} />
              <Stack.Screen name="+not-found" options={{ presentation: 'modal' }} />
            </Stack>
            <NotificationBannerHost />
            {!splashFinished ? <AnimatedSplash onFinish={handleSplashFinish} /> : null}
          </RequestFlowProvider>
        </ToastProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
