import type { NotificationAdapter } from './notification-adapter-types';

/** Browsers have no scheduled local notifications; on web, Today shows what is due. */
export const notificationAdapter: NotificationAdapter = {
  isSupported: false,
  requestPermission: () => Promise.resolve(false),
  registerActions: () => Promise.resolve(),
  replaceScheduled: () => Promise.resolve(),
  onResponse: () => () => undefined,
};
