import { Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { Database } from '../../shared/db/database.js';
import { noteCollections, noteLinks, notes } from '../../shared/db/schema/index.js';
import type { SyncedRowRepository } from '../../shared/sync/apply-row-operation.js';
import {
  createSyncedTableRepository,
  purgeDeletedBefore,
} from '../../shared/sync/synced-table-repository.js';

/** The notes module owns `notes`, `note_collections` and `note_links`. */
@Injectable()
export class NotesRepository {
  readonly notes: SyncedRowRepository;
  readonly memberships: SyncedRowRepository;
  readonly links: SyncedRowRepository;

  constructor(private readonly database: Database) {
    this.notes = createSyncedTableRepository(database.db, notes);
    this.memberships = createSyncedTableRepository(database.db, noteCollections);
    this.links = createSyncedTableRepository(database.db, noteLinks);
  }

  /** The row already joining this note and collection, live or in Trash. */
  async findMembershipId(noteId: string, collectionId: string): Promise<string | undefined> {
    const [row] = await this.database.db
      .select({ id: noteCollections.id })
      .from(noteCollections)
      .where(
        and(eq(noteCollections.noteId, noteId), eq(noteCollections.collectionId, collectionId)),
      );
    return row?.id;
  }

  /** The row already linking these two notes, live or in Trash. */
  async findLinkId(fromNoteId: string, toNoteId: string): Promise<string | undefined> {
    const [row] = await this.database.db
      .select({ id: noteLinks.id })
      .from(noteLinks)
      .where(and(eq(noteLinks.fromNoteId, fromNoteId), eq(noteLinks.toNoteId, toNoteId)));
    return row?.id;
  }

  /** Memberships and links first; purging a note also removes them (cascade). */
  async purgeTrashedBefore(cutoff: Date): Promise<number> {
    const { db } = this.database;
    const memberships = await purgeDeletedBefore(db, noteCollections, cutoff);
    const links = await purgeDeletedBefore(db, noteLinks, cutoff);
    return memberships + links + (await purgeDeletedBefore(db, notes, cutoff));
  }
}
