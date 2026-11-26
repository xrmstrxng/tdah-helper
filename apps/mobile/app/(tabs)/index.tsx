import { HardDayLink } from '../../src/features/comfort/components/hard-day-link';
import { MoodPicker } from '../../src/features/mood/components/mood-picker';
import { FavRecap } from '../../src/features/notes/components/fav-recap';
import { ImportantUndated } from '../../src/features/notes/components/important-undated';
import { ProfileFact } from '../../src/features/people/components/profile-fact';
import { RememberThis } from '../../src/features/resurfacing/components/remember-this';
import { DueToday } from '../../src/features/scheduling/components/due-today';
import { HomeSummary } from '../../src/features/scheduling/components/home-summary';
import { PeopleDates } from '../../src/features/scheduling/components/people-dates';
import { StreamScreen } from '../../src/features/stream/components/stream-screen';
import { TabScreen } from '../../src/shared/layout/tab-screen';

/**
 * Home (ADR 0039): the mood of the day, "Remember this?", the dump bar, today's recaps and the
 * blocks of rule 48 under them.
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
        extras={
          // Notes and collections rule 48: each block hides itself when it has nothing to show.
          <>
            <ImportantUndated />
            <FavRecap />
            <PeopleDates />
            <ProfileFact />
          </>
        }
      />
    </TabScreen>
  );
}
