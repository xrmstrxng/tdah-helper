import { ThemeProvider, minimalFontAssets, useTheme } from '@echodump/ui';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { initI18n } from '../src/i18n/i18n';
import { useAppearance } from '../src/shared/theme/use-appearance';

initI18n();
void SplashScreen.preventAutoHideAsync();

function ThemedStack() {
  const { t } = useTranslation();
  const { colors, fonts, appearance } = useTheme();
  return (
    <>
      <StatusBar style={appearance === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.bg },
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerTitleStyle: { fontFamily: fonts.bodyStrong },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="notes/new" options={{ title: t('createNote.title') }} />
        <Stack.Screen name="browse" options={{ title: t('browse.title') }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const appearance = useAppearance();
  // A font that fails to load falls back to the system font instead of blocking the app.
  const [fontsLoaded, fontError] = useFonts(minimalFontAssets);
  const isReady = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (isReady) void SplashScreen.hideAsync();
  }, [isReady]);

  if (!isReady) return null;

  return (
    <ThemeProvider appearance={appearance}>
      <ThemedStack />
    </ThemeProvider>
  );
}
