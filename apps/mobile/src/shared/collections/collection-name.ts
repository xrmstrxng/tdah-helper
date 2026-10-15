import { systemCollectionKeySchema } from '@echodump/contracts';
import type { TFunction } from 'i18next';

export interface CollectionNameSource {
  name: string | null;
  system_key: string | null;
}

/** System collections show their translation until the user renames them (rule 14). */
export function getCollectionName({ name, system_key }: CollectionNameSource, t: TFunction) {
  if (name) return name;
  const key = systemCollectionKeySchema.safeParse(system_key);
  return key.success ? t(`collections.${key.data}`) : '';
}
