import { useLocalSearchParams } from 'expo-router';
import { NoteScreen } from '../../src/features/notes/components/note-screen';

export default function NoteRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <NoteScreen key={id} noteId={id} />;
}
