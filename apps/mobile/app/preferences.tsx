import { NotificationSettingsSection } from '../src/features/preferences/components/notification-settings-section';
import { PreferencesScreen } from '../src/features/preferences/components/preferences-screen';

export default function PreferencesRoute() {
  return <PreferencesScreen extra={<NotificationSettingsSection />} />;
}
