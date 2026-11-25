import { TodayScreen } from '../../src/features/scheduling/components/today-screen';
import { TabScreen } from '../../src/shared/layout/tab-screen';
import { BrandHeader } from '../../src/shared/navigation/brand-header';

/** Home is the agenda (ADR 0038): what is late, what is today, what comes back later. */
export default function HomeTab() {
  return (
    <TabScreen>
      <TodayScreen heading={<BrandHeader />} />
    </TabScreen>
  );
}
