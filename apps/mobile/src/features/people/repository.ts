import {
  fieldSuggestionRowSchema,
  jsonObjectTextSchema,
  type FieldType,
  type ProfileModel,
} from '@recto/contracts';
import { toFieldKey } from '@recto/core';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { insertCollection } from '../../shared/collections/insert-collection';
import { syncFieldEvents, type FieldEventContext } from './field-event-writes';
import { generateId } from '../../shared/ids/generate-id';
import type { FieldSuggestionRow } from './queries';

/** Creating a profile only needs a name (people and tags rule 3). Returns the new ID. */
export async function createPerson(
  db: CommonPowerSyncDatabase,
  name: string,
  now: Date,
  model: ProfileModel = 'person',
): Promise<string> {
  return db.writeTransaction((tx) => insertCollection(tx, { name, parentId: null, model }, now));
}

export interface PersonFieldChange {
  personId: string;
  key: string;
  value: unknown;
}

/**
 * Sets one field of a person; `undefined` removes it, so it is no longer shown (rule 5). A
 * date field that creates an event (a birthday) updates that event in the same write.
 */
export async function setPersonField(
  db: CommonPowerSyncDatabase,
  { personId, key, value }: PersonFieldChange,
  context: FieldEventContext,
  now: Date,
): Promise<void> {
  await db.writeTransaction(async (tx) => {
    const current = await tx.getOptional<{ fields: string | null }>(
      'SELECT fields FROM collections WHERE id = ?',
      [personId],
    );
    const stored = jsonObjectTextSchema.catch({}).parse(current?.fields ?? '{}');
    const others = Object.entries(stored).filter(([storedKey]) => storedKey !== key);
    const fields = Object.fromEntries(value === undefined ? others : [...others, [key, value]]);
    await tx.execute('UPDATE collections SET fields = ?, updated_at = ? WHERE id = ?', [
      JSON.stringify(fields),
      now.toISOString(),
      personId,
    ]);
    await syncFieldEvents(tx, personId, fields, { context, now });
  });
}

/**
 * "Don't ask again" (rule 12): the user's own row for the key, switched off. An app default
 * is never changed; the user's row takes precedence over it.
 */
export async function turnOffSuggestion(
  db: CommonPowerSyncDatabase,
  suggestion: FieldSuggestionRow,
  userId: string,
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  if (suggestion.user_id !== null) {
    await db.execute('UPDATE field_suggestions SET active = 0, updated_at = ? WHERE id = ?', [
      at,
      suggestion.id,
    ]);
    return;
  }
  await insertSuggestion(db, userId, {
    model: suggestion.model,
    key: suggestion.key,
    label_key: suggestion.label_key,
    label: suggestion.label,
    type: suggestion.type,
    sort_order: suggestion.sort_order ?? 0,
    active: 0,
    created_at: at,
    updated_at: at,
  });
}

/**
 * A field the user invents (rule 12): saved as their own suggestion so other people can use
 * it too. Returns its key.
 */
export async function addCustomField(
  db: CommonPowerSyncDatabase,
  input: {
    model: string;
    label: string;
    type: FieldType;
    userId: string;
    takenKeys: ReadonlySet<string>;
  },
  now: Date,
): Promise<string> {
  const at = now.toISOString();
  const key = toFieldKey(input.label, input.takenKeys);
  await insertSuggestion(db, input.userId, {
    model: input.model,
    key,
    label: input.label,
    type: input.type,
    // After the defaults, in the order they were added.
    sort_order: now.getTime(),
    created_at: at,
    updated_at: at,
  });
  return key;
}

async function insertSuggestion(
  db: CommonPowerSyncDatabase,
  userId: string,
  values: Record<string, unknown>,
): Promise<void> {
  const row = fieldSuggestionRowSchema.parse(values);
  // user_id is set by the server on upload; it is stored here too so the device can tell
  // the user's rows from the app defaults before the next sync.
  await db.execute(
    `INSERT INTO field_suggestions (id, user_id, model, key, label_key, label, type, "group",
       sort_order, active, creates_event, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      generateId(),
      userId,
      row.model,
      row.key,
      row.label_key,
      row.label,
      row.type,
      row.group,
      row.sort_order,
      row.active ? 1 : 0,
      row.creates_event ? 1 : 0,
      row.created_at,
      row.updated_at,
    ],
  );
}
