/** What a notification carries so its actions can act without opening the note. */
export interface OccurrenceNotificationData {
  eventId: string;
  noteId: string | null;
  collectionId: string | null;
  occursOn: string;
  isRepeating: boolean;
}

export interface LocalNotification {
  id: string;
  title: string;
  body: string;
  fireAt: Date;
  data: OccurrenceNotificationData;
  /** `occurrence` offers Done and Snooze; `resurfacing` only opens the note. */
  category: 'occurrence' | 'resurfacing';
}

export type NotificationActionId = 'done' | 'snooze' | 'open';

export interface NotificationResponse {
  action: NotificationActionId;
  data: OccurrenceNotificationData;
}

export interface ActionLabels {
  done: string;
  snooze: string;
}

/**
 * The platform side of reminders (reminders rules 12 and 14): it only applies the list `core`
 * planned. Native schedules local notifications; web has none, so it does nothing.
 */
export interface NotificationAdapter {
  isSupported: boolean;
  requestPermission(): Promise<boolean>;
  registerActions(labels: ActionLabels): Promise<void>;
  /** Replaces every pending notification with `notifications`. */
  replaceScheduled(notifications: readonly LocalNotification[]): Promise<void>;
  /** Taps and action buttons, including the one that opened the app. Returns an unsubscribe. */
  onResponse(listener: (response: NotificationResponse) => void): () => void;
}
