import { HardDayLink } from '../../src/features/comfort/components/hard-day-link';
import { HomeScreen } from '../../src/features/home/components/home-screen';
import { MoodPicker } from '../../src/features/mood/components/mood-picker';
import { RecentNotes } from '../../src/features/notes/components/recent-notes';
import { RememberThis } from '../../src/features/resurfacing/components/remember-this';
import { DueFlagForNote } from '../../src/features/scheduling/components/due-flag';
import { EchoesTodayLink } from '../../src/features/scheduling/components/echoes-today-link';
import { HomeSummary } from '../../src/features/scheduling/components/home-summary';
import { DueProvider } from '../../src/features/scheduling/due-context';

export default function HomeTab() {
  return (
    <HomeScreen
      mood={
        <>
          <MoodPicker />
          <HardDayLink />
        </>
      }
      highlight={<RememberThis />}
      summary={<HomeSummary />}
      echoes={<EchoesTodayLink />}
      recent={
        // Scheduling rule 29: a due note carries a flag that opens Done, Postpone, Change date.
        <DueProvider>
          <RecentNotes renderTrailing={(noteId) => <DueFlagForNote noteId={noteId} />} />
        </DueProvider>
      }
    />
  );
}
