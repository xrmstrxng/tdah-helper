import { AccountSummary } from '../../src/features/auth/components/account-summary';
import { NotificationSettingsSection } from '../../src/features/preferences/components/notification-settings-section';
import { PreferencesScreen } from '../../src/features/preferences/components/preferences-screen';
import { TabScreen } from '../../src/shared/layout/tab-screen';

/** Profile: the account first, then every preference. */
export default function ProfileTab() {
  return (
    <TabScreen>
      <PreferencesScreen account={<AccountSummary />} extra={<NotificationSettingsSection />} />
    </TabScreen>
  );
}
