import { HardDayLink } from '../../src/features/comfort/components/hard-day-link';
import { HomeScreen } from '../../src/features/home/components/home-screen';
import { MoodPicker } from '../../src/features/mood/components/mood-picker';
import { RememberThis } from '../../src/features/resurfacing/components/remember-this';
import { RecentNotes } from '../../src/features/notes/components/recent-notes';
import { EchoesTodayLink } from '../../src/features/scheduling/components/echoes-today-link';
import { HomeSummary } from '../../src/features/scheduling/components/home-summary';

export default function HomeTab() {
  return (
    <HomeScreen
      mood={
        <>
          <MoodPicker />
          <HardDayLink />
        </>
      }
      summary={<HomeSummary />}
      echoes={<EchoesTodayLink />}
      recent={
        <>
          <RememberThis />
          <RecentNotes />
        </>
      }
    />
  );
}
