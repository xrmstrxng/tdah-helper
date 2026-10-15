import { usePowerSync, useQuery } from '@powersync/react';
import { useTranslation } from 'react-i18next';
import { getCollectionName } from '../../../shared/collections/collection-name';
import { TRASHED_COLLECTIONS_SQL, type TrashedCollectionRow } from '../queries';
import { restoreCollection } from '../repository';

export function useTrashedCollections() {
  const { t } = useTranslation();
  const db = usePowerSync();
  const trashed = useQuery<TrashedCollectionRow>(TRASHED_COLLECTIONS_SQL);
  return {
    collections: trashed.data.map((row) => ({ id: row.id, name: getCollectionName(row, t) })),
    restore: (id: string) => restoreCollection(db, id, new Date()),
  };
}
