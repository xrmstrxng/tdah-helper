import type { ProfileModel } from '@recto/contracts';
import { usePowerSync, useQuery } from '@powersync/react';
import { PEOPLE_SQL, type PersonListRow } from '../queries';
import { createPerson } from '../repository';

/** The profiles of one model, optionally filtered by one tag (people and tags rule 18). */
export function usePeople(tagId: string | null, model: ProfileModel = 'person') {
  const db = usePowerSync();
  const people = useQuery<PersonListRow>(PEOPLE_SQL, [tagId, model]);
  return {
    isLoading: people.isLoading,
    people: people.data,
    create: (name: string) => createPerson(db, name, new Date(), model),
  };
}
