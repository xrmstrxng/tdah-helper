import * as Notifications from 'expo-notifications';
import type {
  NotificationActionId,
  NotificationAdapter,
  OccurrenceNotificationData,
} from './notification-adapter-types';

const CATEGORY = 'occurrence';

// Show reminders even while the app is open: a reminder hidden by the app is a missed one.
Notifications.setNotificationHandler({
  handleNotification: () =>
    Promise.resolve({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
});

function toAction(identifier: string): NotificationActionId {
  if (identifier === 'done' || identifier === 'snooze') return identifier;
  return 'open';
}

function toResponse(response: Notifications.NotificationResponse) {
  const data = response.notification.request.content.data as unknown as OccurrenceNotificationData;
  return { action: toAction(response.actionIdentifier), data };
}

/** Local notifications through expo-notifications (iOS and Android). */
export const notificationAdapter: NotificationAdapter = {
  isSupported: true,

  async requestPermission() {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    return (await Notifications.requestPermissionsAsync()).granted;
  },

  async registerActions(labels) {
    // Done and Snooze work from the notification without opening the app (reminders rule 6).
    await Notifications.setNotificationCategoryAsync(CATEGORY, [
      { identifier: 'done', buttonTitle: labels.done, options: { opensAppToForeground: false } },
      {
        identifier: 'snooze',
        buttonTitle: labels.snooze,
        options: { opensAppToForeground: false },
      },
    ]);
  },

  async replaceScheduled(notifications) {
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const notification of notifications) {
      await Notifications.scheduleNotificationAsync({
        identifier: notification.id,
        content: {
          title: notification.title,
          body: notification.body,
          data: { ...notification.data },
          ...(notification.category === 'occurrence' ? { categoryIdentifier: CATEGORY } : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: notification.fireAt,
        },
      });
    }
  },

  onResponse(listener) {
    const last = Notifications.getLastNotificationResponse();
    if (last) listener(toResponse(last));
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      listener(toResponse(response));
    });
    return () => {
      subscription.remove();
    };
  },
};
