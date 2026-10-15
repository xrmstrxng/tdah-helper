import { useLocalSearchParams } from 'expo-router';
import { CaptureScreen } from '../../src/features/notes/components/capture-screen';

export default function NewNoteRoute() {
  const { collectionId } = useLocalSearchParams<{ collectionId?: string }>();
  return <CaptureScreen collectionId={collectionId} />;
}
