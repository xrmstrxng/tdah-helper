import type { CollectionModel } from '@echodump/contracts';
import { usePowerSync } from '@powersync/react';
import { useState } from 'react';
import { getErrorTranslationKey, type ErrorTranslationKey } from '../../../shared/api/api-error';
import { createCollection } from '../repository';

type NewCollectionError = ErrorTranslationKey | 'collections.nameRequired';

/** The new collection form. `parentId` makes it a sub-collection. */
export function useNewCollection(parentId: string | null) {
  const db = usePowerSync();
  const [name, setName] = useState('');
  const [model, setModel] = useState<CollectionModel>('notes');
  const [error, setError] = useState<NewCollectionError | undefined>(undefined);

  /** Returns the new collection's ID, or undefined when it could not be created. */
  async function submit(): Promise<string | undefined> {
    if (name.trim() === '') {
      setError('collections.nameRequired');
      return undefined;
    }
    try {
      return await createCollection(db, { name, parentId, model }, new Date());
    } catch (caught) {
      setError(getErrorTranslationKey(caught));
      return undefined;
    }
  }

  return {
    name,
    setName: (value: string) => {
      setName(value);
      setError(undefined);
    },
    model,
    setModel,
    error,
    submit,
  };
}
