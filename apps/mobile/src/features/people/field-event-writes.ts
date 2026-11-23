import { FIELD_EVENT_RRULE, planFieldEvents } from '@recto/core';
import { loadDefaultOffsets } from '../../shared/preferences/plan-options';
import type { LockContext } from '@powersync/common';
import { generateId } from '../../shared/ids/generate-id';
import { insertReminders } from '../../shared/scheduling/insert-reminders';

export interface FieldEventContext {
  /** Keys whose suggestion creates an event (people and tags rule 13), such as birthday. */
  eventFieldKeys: readonly string[];
  timeZone: string;
}

interface StoredFieldEvent {
  id: string;
  source_field: string;
  starts_at: string;
  deleted_at: string | null;
}

/** Keeps a person's yearly events in step with their date fields (scheduling rules 13 and 14). */
export async function syncFieldEvents(
  tx: LockContext,
  personId: string,
  fields: Readonly<Record<string, unknown>>,
  { context, now }: { context: FieldEventContext; now: Date },
): Promise<void> {
  const at = now.toISOString();
  const existing = await tx.getAll<StoredFieldEvent>(
    `SELECT id, source_field, starts_at, deleted_at FROM events
     WHERE collection_id = ? AND source = 'person_field'`,
    [personId],
  );
  const changes = planFieldEvents(
    fields,
    context.eventFieldKeys,
    existing.map((row) => ({
      id: row.id,
      sourceField: row.source_field,
      startsAt: row.starts_at,
      deletedAt: row.deleted_at,
    })),
    context.timeZone,
  );
  for (const change of changes) {
    if (change.kind === 'create') {
      const id = generateId();
      await tx.execute(
        `INSERT INTO events (id, collection_id, source, source_field, starts_at, all_day, rrule,
           nag_until_done, created_at, updated_at)
         VALUES (?, ?, 'person_field', ?, ?, 1, ?, 0, ?, ?)`,
        [
          id,
          personId,
          change.sourceField,
          change.startsAt.toISOString(),
          FIELD_EVENT_RRULE,
          at,
          at,
        ],
      );
      await insertReminders(tx, id, await loadDefaultOffsets(tx, 'birthday'), now);
    } else if (change.kind === 'update') {
      await tx.execute(
        'UPDATE events SET starts_at = ?, deleted_at = NULL, updated_at = ? WHERE id = ?',
        [change.startsAt.toISOString(), at, change.id],
      );
    } else {
      await tx.execute('UPDATE events SET deleted_at = ?, updated_at = ? WHERE id = ?', [
        at,
        at,
        change.id,
      ]);
    }
  }
}
