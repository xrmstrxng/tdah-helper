import { AccountSummary } from '../../src/features/auth/components/account-summary';
import { YourDataSection } from '../../src/features/your-data/components/your-data-section';
import { NotificationSettingsSection } from '../../src/features/preferences/components/notification-settings-section';
import { PreferencesScreen } from '../../src/features/preferences/components/preferences-screen';
import { TabScreen } from '../../src/shared/layout/tab-screen';

/** Profile: the account first, then every preference, then the user's data. */
export default function ProfileTab() {
  return (
    <TabScreen>
      <PreferencesScreen
        account={<AccountSummary />}
        extra={
          <>
            <NotificationSettingsSection />
            <YourDataSection />
          </>
        }
      />
    </TabScreen>
  );
}
