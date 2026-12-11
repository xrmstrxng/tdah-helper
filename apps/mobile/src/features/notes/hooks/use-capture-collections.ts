import { profileModels } from '@recto/contracts';
import { useQuery } from '@powersync/react';
import { useTranslation } from 'react-i18next';
import { getCollectionName } from '../../../shared/collections/collection-name';
import { CAPTURE_COLLECTIONS_SQL, type CaptureCollectionRow } from '../queries';

export interface CaptureCollection {
  id: string;
  name: string;
}

const isProfile = (row: CaptureCollectionRow) =>
  (profileModels as readonly string[]).includes(row.model);

/** The choices on capture: profiles ("About") and the other collections ("Spaces"). */
export function useCaptureCollections() {
  const { t } = useTranslation();
  const rows = useQuery<CaptureCollectionRow>(CAPTURE_COLLECTIONS_SQL);
  const toChoice = (row: CaptureCollectionRow): CaptureCollection => ({
    id: row.id,
    name: getCollectionName(row, t),
  });
  return {
    /** For the "@" suggestions while typing (rule 46). */
    people: rows.data.filter((row) => row.model === 'person').map(toChoice),
    about: rows.data.filter(isProfile).map(toChoice),
    spaces: rows.data.filter((row) => !isProfile(row)).map(toChoice),
  };
}
