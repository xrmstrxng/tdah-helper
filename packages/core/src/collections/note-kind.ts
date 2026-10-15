import type { CollectionModel, NoteKind, SystemCollectionKey } from '@echodump/contracts';

export interface KindSource {
  model: CollectionModel;
  systemKey: SystemCollectionKey | null;
}

/**
 * Notes and collections rules 4 and 16: a note created in a collection takes the kind its
 * model implies. Ideas get statuses, checklists get checkboxes, Art gets type and status.
 */
export function getNoteKindForCollection({ model, systemKey }: KindSource): NoteKind {
  if (model === 'checklist') return 'shopping_item';
  if (systemKey === 'ideas') return 'idea';
  if (systemKey === 'art') return 'artwork';
  return 'note';
}
