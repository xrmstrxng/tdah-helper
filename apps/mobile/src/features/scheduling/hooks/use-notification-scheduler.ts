import { usePowerSync } from '@powersync/react';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState } from 'react-native';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { notificationAdapter } from '../../../shared/notifications/notification-adapter';
import { applyNotificationAction, refreshNotifications } from '../refresh-notifications';

/**
 * Keeps local reminders scheduled while someone is signed in, recomputed on open and on
 * background (reminders rule 13), and answers taps and action buttons. Signing out clears them.
 */
export function useNotificationScheduler(isSignedIn: boolean) {
  const db = usePowerSync();
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const timeZone = useUserTimeZone();
  const locale = i18n.language;

  useEffect(() => {
    if (!notificationAdapter.isSupported) return;
    if (!isSignedIn) {
      void notificationAdapter.replaceScheduled([]);
      return;
    }
    const context = { t, locale, timeZone };
    const refresh = () => void refreshNotifications(db, context);
    void notificationAdapter
      .registerActions({ done: t('occurrence.done'), snooze: t('occurrence.snooze') })
      .then(refresh);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active' || state === 'background') refresh();
    });
    const stopListening = notificationAdapter.onResponse((response) => {
      if (response.action === 'open') {
        const { noteId, collectionId } = response.data;
        if (noteId) router.push({ pathname: '/notes/[id]', params: { id: noteId } });
        else if (collectionId)
          router.push({ pathname: '/people/[id]', params: { id: collectionId } });
        return;
      }
      void applyNotificationAction(db, response, timeZone).then(refresh);
    });
    return () => {
      appState.remove();
      stopListening();
    };
  }, [db, isSignedIn, locale, router, t, timeZone]);
}
