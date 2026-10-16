import { useLocalSearchParams } from 'expo-router';
import { NoteScreen } from '../../src/features/notes/components/note-screen';
import { NoteEventSection } from '../../src/features/scheduling/components/note-event-section';

export default function NoteRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <NoteScreen key={id} noteId={id} extra={<NoteEventSection noteId={id} />} />;
}
