import { TrashedCollections } from '../src/features/collections/components/trashed-collections';
import { TrashScreen } from '../src/features/notes/components/trash-screen';

export default function TrashRoute() {
  return <TrashScreen more={<TrashedCollections />} />;
}
