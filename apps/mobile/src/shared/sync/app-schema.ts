import { column, Schema, Table } from '@powersync/common';

// The device's SQLite tables (docs/architecture/data-model.md). PowerSync adds the `id`
// column. Booleans are integers (0 or 1), JSON and timestamps are text, as in contracts.

const syncedColumns = {
  created_at: column.text,
  updated_at: column.text,
  deleted_at: column.text,
};

const collections = new Table(
  {
    parent_id: column.text,
    system_key: column.text,
    model: column.text,
    name: column.text,
    emoji: column.text,
    color: column.text,
    fields: column.text,
    default_priority: column.text,
    sort_order: column.real,
    pinned: column.integer,
    comfort: column.integer,
    resurfacing: column.integer,
    offline_attachments: column.integer,
    locked: column.integer,
    ...syncedColumns,
  },
  { indexes: { system_key: ['system_key'] } },
);

const notes = new Table(
  {
    kind: column.text,
    title: column.text,
    content: column.text,
    fields: column.text,
    priority: column.text,
    sort_order: column.real,
    locked: column.integer,
    archived_at: column.text,
    last_touched_at: column.text,
    rating: column.integer,
    favorite: column.integer,
    ...syncedColumns,
  },
  { indexes: { last_touched: ['last_touched_at'] } },
);

const note_collections = new Table(
  { note_id: column.text, collection_id: column.text, ...syncedColumns },
  { indexes: { note: ['note_id'] } },
);

const note_links = new Table(
  { from_note_id: column.text, to_note_id: column.text, ...syncedColumns },
  { indexes: { from_note: ['from_note_id'], to_note: ['to_note_id'] } },
);

const tags = new Table({
  name: column.text,
  color: column.text,
  emoji: column.text,
  ...syncedColumns,
});

const collection_tags = new Table(
  { collection_id: column.text, tag_id: column.text, ...syncedColumns },
  { indexes: { collection: ['collection_id'], tag: ['tag_id'] } },
);

/** App defaults have no `user_id`; the user's own rows override them by `key`. */
const field_suggestions = new Table({
  user_id: column.text,
  model: column.text,
  key: column.text,
  label_key: column.text,
  label: column.text,
  type: column.text,
  group: column.text,
  sort_order: column.real,
  active: column.integer,
  creates_event: column.integer,
  ...syncedColumns,
});

const events = new Table(
  {
    note_id: column.text,
    collection_id: column.text,
    source: column.text,
    source_field: column.text,
    title: column.text,
    starts_at: column.text,
    all_day: column.integer,
    rrule: column.text,
    location: column.text,
    travel_minutes: column.integer,
    nag_until_done: column.integer,
    done_at: column.text,
    ...syncedColumns,
  },
  { indexes: { note: ['note_id'], collection: ['collection_id'] } },
);

const event_occurrences = new Table(
  {
    event_id: column.text,
    occurs_on: column.text,
    done_at: column.text,
    snoozed_until: column.text,
    skipped: column.integer,
    ...syncedColumns,
  },
  { indexes: { event: ['event_id'] } },
);

const reminders = new Table(
  { event_id: column.text, offset_minutes: column.integer, ...syncedColumns },
  { indexes: { event: ['event_id'] } },
);

/** The note being typed. Device only: never uploaded (autosave, docs/architecture/sync.md). */
const drafts = new Table(
  { title: column.text, content: column.text, updated_at: column.text },
  { localOnly: true },
);

const mood_entries = new Table(
  { local_date: column.text, value: column.text, ...syncedColumns },
  { indexes: { day: ['local_date'] } },
);

const user_preferences = new Table({
  appearance: column.text,
  text_size: column.text,
  density: column.text,
  reduce_motion: column.integer,
  high_contrast: column.integer,
  readable_font: column.integer,
  home_summary: column.integer,
  hard_day_mode: column.integer,
  resurfacing_daily_limit: column.integer,
  auto_escalate: column.integer,
  auto_archive_days: column.integer,
  quiet_start: column.text,
  quiet_end: column.text,
  quiet_allows_important: column.integer,
  locale: column.text,
  ...syncedColumns,
});

const notification_settings = new Table({
  type: column.text,
  enabled: column.integer,
  default_offsets: column.text,
  insistence: column.text,
  repeat_every_minutes: column.integer,
  tone: column.text,
  time_of_day: column.text,
  ...syncedColumns,
});

/** An image on a note; the file is in object storage (docs/domain/attachments.md). */
const attachments = new Table(
  {
    note_id: column.text,
    storage_key: column.text,
    mime_type: column.text,
    size_bytes: column.integer,
    width: column.integer,
    height: column.integer,
    status: column.text,
    ...syncedColumns,
  },
  { indexes: { note: ['note_id'] } },
);

export const AppSchema = new Schema({
  collections,
  notes,
  note_collections,
  note_links,
  tags,
  collection_tags,
  field_suggestions,
  events,
  event_occurrences,
  reminders,
  mood_entries,
  user_preferences,
  notification_settings,
  attachments,
  drafts,
});

export type LocalDatabase = (typeof AppSchema)['types'];
export type NoteRecord = LocalDatabase['notes'];
export type DraftRecord = LocalDatabase['drafts'];
