import { fontAssets, useTheme } from '@recto/ui';
import { PowerSyncContext } from '@powersync/react';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAttachmentUploads } from '../src/features/attachments/hooks/use-attachment-uploads';
import { useOfflineAttachments } from '../src/features/attachments/hooks/use-offline-attachments';
import { useAutoArchive } from '../src/features/notes/hooks/use-auto-archive';
import { TodayRail } from '../src/features/scheduling/components/today-rail';
import { useNotificationScheduler } from '../src/features/scheduling/hooks/use-notification-scheduler';
import { initI18n } from '../src/i18n/i18n';
import { AttachmentCountsProvider } from '../src/shared/attachments/attachment-counts';
import { useIsWide } from '../src/shared/layout/use-is-wide';
import { LockedContentProvider } from '../src/shared/lock/locked-content';
import { WebShell } from '../src/shared/navigation/web-shell';
import { useRelockInBackground } from '../src/shared/lock/unlock-session';
import { authSession } from '../src/shared/auth/auth-session-instance';
import { useAuthState } from '../src/shared/auth/use-auth-state';
import { PreferencesProvider } from '../src/shared/preferences/preferences-provider';
import { localDatabase } from '../src/shared/sync/local-database';
import { useSyncConnection } from '../src/shared/sync/use-sync-connection';

initI18n();
void SplashScreen.preventAutoHideAsync();

/** On wide web, signed in, every screen lives in the middle column of the frame. */
function Framed({ isSignedIn, children }: { isSignedIn: boolean; children: ReactNode }) {
  const isWide = useIsWide();
  if (!isWide || !isSignedIn) return children;
  return <WebShell rail={<TodayRail />}>{children}</WebShell>;
}

function ThemedStack({ isSignedIn }: { isSignedIn: boolean }) {
  const { t } = useTranslation();
  const { colors, fonts, appearance, reduceMotion } = useTheme();
  useAutoArchive(isSignedIn);
  useNotificationScheduler(isSignedIn);
  useAttachmentUploads(isSignedIn);
  useOfflineAttachments(isSignedIn);
  useRelockInBackground();
  return (
    <Framed isSignedIn={isSignedIn}>
      <StatusBar style={appearance === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.bg },
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerTitleStyle: { fontFamily: fonts.bodyStrong },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          animation: reduceMotion ? 'none' : 'default',
        }}
      >
        {/* Signing in or out swaps these groups; the router redirects to the first allowed screen. */}
        <Stack.Protected guard={isSignedIn}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="notes/new"
            options={{
              title: t('createNote.title'),
              headerShown: false,
              // A modal is still a sheet on iOS; `formSheet` laid the scroll view over the header.
              presentation: 'modal',
            }}
          />
          <Stack.Screen name="notes/[id]" options={{ title: t('note.title') }} />
          <Stack.Screen name="inbox" options={{ title: t('collections.inbox') }} />
          <Stack.Screen name="trash" options={{ title: t('trash.title') }} />
          <Stack.Screen name="collections/index" options={{ title: t('collections.title') }} />
          <Stack.Screen name="collections/new" options={{ title: t('collections.new') }} />
          <Stack.Screen name="collections/[id]" options={{ title: '' }} />
          <Stack.Screen name="people/index" options={{ title: t('people.title') }} />
          <Stack.Screen name="people/[id]" options={{ title: '' }} />
          <Stack.Screen name="review" options={{ title: t('review.title') }} />
          <Stack.Screen name="calendar" options={{ title: t('calendar.title') }} />
          <Stack.Screen name="comfort" options={{ title: t('comfort.title') }} />
          <Stack.Screen name="views/[view]" options={{ title: '' }} />
        </Stack.Protected>
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="sign-in" options={{ headerShown: false }} />
          <Stack.Screen name="sign-up" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </Framed>
  );
}

export default function RootLayout() {
  const auth = useAuthState();
  // A font that fails to load falls back to the system font instead of blocking the app.
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  useSyncConnection(auth.status);
  const isReady = (fontsLoaded || fontError !== null) && auth.status !== 'restoring';

  useEffect(() => {
    void authSession.restore();
  }, []);

  useEffect(() => {
    if (isReady) void SplashScreen.hideAsync();
  }, [isReady]);

  if (!isReady) return null;

  return (
    // Swipeable rows (notes and collections rule 49) need the gesture root above everything.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PowerSyncContext.Provider value={localDatabase}>
        <PreferencesProvider>
          <AttachmentCountsProvider>
            <LockedContentProvider>
              <ThemedStack isSignedIn={auth.status === 'signed-in'} />
            </LockedContentProvider>
          </AttachmentCountsProvider>
        </PreferencesProvider>
      </PowerSyncContext.Provider>
    </GestureHandlerRootView>
  );
}
