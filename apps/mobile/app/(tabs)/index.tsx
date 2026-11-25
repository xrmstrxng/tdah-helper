import { HardDayLink } from '../../src/features/comfort/components/hard-day-link';
import { MoodPicker } from '../../src/features/mood/components/mood-picker';
import { RememberThis } from '../../src/features/resurfacing/components/remember-this';
import { DueToday } from '../../src/features/scheduling/components/due-today';
import { HomeSummary } from '../../src/features/scheduling/components/home-summary';
import { StreamScreen } from '../../src/features/stream/components/stream-screen';
import { TabScreen } from '../../src/shared/layout/tab-screen';

/**
 * Home (ADR 0039): the mood of the day, "Remember this?", the dump bar and today's recaps.
 * The header with the search is the tabs layout's, shared by every tab.
 */
export default function HomeTab() {
  return (
    <TabScreen>
      <StreamScreen
        mood={
          <>
            <MoodPicker />
            <HardDayLink />
          </>
        }
        highlight={<RememberThis />}
        summary={<HomeSummary />}
        recent={<DueToday />}
      />
    </TabScreen>
  );
}
