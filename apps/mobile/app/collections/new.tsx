import { useLocalSearchParams } from 'expo-router';
import { NewCollectionScreen } from '../../src/features/collections/components/new-collection-screen';

export default function NewCollectionRoute() {
  const { parentId } = useLocalSearchParams<{ parentId?: string }>();
  return <NewCollectionScreen parentId={parentId ?? null} />;
}
