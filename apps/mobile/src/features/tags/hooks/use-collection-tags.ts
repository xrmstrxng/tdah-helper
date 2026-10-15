import { usePowerSync, useQuery } from '@powersync/react';
import { useState } from 'react';
import { getErrorTranslationKey, type ErrorTranslationKey } from '../../../shared/api/api-error';
import { COLLECTION_TAGS_SQL, TAGS_SQL, type TagRow } from '../queries';
import { createTag, tagCollection, untagCollection } from '../repository';

export interface TagChoice extends TagRow {
  isOn: boolean;
}

/** Tags on a person or collection, every tag to toggle, and inline creation (rule 17). */
export function useCollectionTags(collectionId: string) {
  const db = usePowerSync();
  const current = useQuery<TagRow>(COLLECTION_TAGS_SQL, [collectionId]);
  const all = useQuery<TagRow>(TAGS_SQL);
  const [error, setError] = useState<ErrorTranslationKey | undefined>(undefined);
  const onIds = new Set(current.data.map((tag) => tag.id));

  return {
    tags: current.data,
    choices: all.data.map((tag): TagChoice => ({ ...tag, isOn: onIds.has(tag.id) })),
    error,
    toggle: (choice: TagChoice) =>
      choice.isOn
        ? untagCollection(db, collectionId, choice.id, new Date())
        : tagCollection(db, collectionId, choice.id, new Date()),
    /** Creates the tag and puts it on right away. Returns false when the name is taken. */
    createAndTag: async (name: string): Promise<boolean> => {
      try {
        const tagId = await createTag(db, name, new Date());
        await tagCollection(db, collectionId, tagId, new Date());
        setError(undefined);
        return true;
      } catch (caught) {
        setError(getErrorTranslationKey(caught));
        return false;
      }
    },
  };
}
