import { HomeScreen } from '../../src/features/home/components/home-screen';
import { MoodPicker } from '../../src/features/mood/components/mood-picker';
import { RecentNotes } from '../../src/features/notes/components/recent-notes';
import { EchoesTodayLink } from '../../src/features/scheduling/components/echoes-today-link';

export default function HomeTab() {
  return <HomeScreen mood={<MoodPicker />} echoes={<EchoesTodayLink />} recent={<RecentNotes />} />;
}
