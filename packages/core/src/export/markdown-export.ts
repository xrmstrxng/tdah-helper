import type { NoteKind, Priority } from '@recto/contracts';
import {
  attachmentExportPath,
  EXPORT_FORMAT,
  EXPORT_INBOX_DIR,
  EXPORT_MANIFEST_PATH,
  EXPORT_VERSION,
  toSafeName,
} from './markdown-format.js';

export interface ExportCollection {
  id: string;
  parentId: string | null;
  /** The name as the user sees it (system collections already translated). */
  name: string;
  systemKey: string | null;
  model: string;
  emoji: string | null;
  color: string | null;
  fields: Record<string, unknown>;
  defaultPriority: Priority | null;
  pinned: boolean;
  comfort: boolean;
  resurfacing: boolean;
  offlineAttachments: boolean;
  locked: boolean;
}

export interface ExportNote {
  id: string;
  kind: NoteKind;
  title: string | null;
  content: string;
  priority: Priority;
  fields: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
  collectionIds: readonly string[];
  linkedNoteIds: readonly string[];
  /** Only attachments whose file goes into the export. */
  attachmentIds: readonly string[];
}

export interface ExportManifestCollection extends Omit<ExportCollection, 'name'> {
  name: string;
  /** Folder of the collection inside the export, such as "Work/Projects". */
  path: string;
}

export interface ExportManifest {
  format: typeof EXPORT_FORMAT;
  version: typeof EXPORT_VERSION;
  exportedAt: string;
  collections: ExportManifestCollection[];
}

export interface ExportFile {
  path: string;
  text: string;
}

/** YAML accepts JSON strings, arrays and objects as flow scalars, so JSON keeps quoting safe. */
const yaml = (value: unknown) => JSON.stringify(value);

function collectionPaths(collections: readonly ExportCollection[]): Map<string, string> {
  const byId = new Map(collections.map((collection) => [collection.id, collection]));
  const paths = new Map<string, string>();
  const used = new Set<string>();
  const pathOf = (collection: ExportCollection, seen: Set<string>): string => {
    const known = paths.get(collection.id);
    if (known !== undefined) return known;
    const parent = collection.parentId ? byId.get(collection.parentId) : undefined;
    // A broken tree (a cycle or a missing parent) falls back to the top level.
    const prefix =
      parent && !seen.has(parent.id) ? `${pathOf(parent, new Set([...seen, collection.id]))}/` : '';
    // The Inbox is always the 'Inbox' folder, whatever the user renamed it to.
    const base =
      collection.systemKey === 'inbox'
        ? EXPORT_INBOX_DIR
        : `${prefix}${toSafeName(collection.name, 'Collection')}`;
    let path = base;
    for (let copy = 2; used.has(path.toLowerCase()); copy += 1) path = `${base} ${String(copy)}`;
    used.add(path.toLowerCase());
    paths.set(collection.id, path);
    return path;
  };
  // The Inbox first, so it keeps its folder name; parents settle before their children.
  const ordered = [...collections].sort(
    (a, b) => Number(b.systemKey === 'inbox') - Number(a.systemKey === 'inbox'),
  );
  for (const collection of ordered) pathOf(collection, new Set());
  return paths;
}

function firstLine(content: string): string {
  return content.split('\n').find((line) => line.trim() !== '') ?? '';
}

function frontmatter(note: ExportNote, collections: string[], links: string[]): string {
  const lines = ['---', `id: ${yaml(note.id)}`];
  if (note.title !== null) lines.push(`title: ${yaml(note.title)}`);
  if (note.kind !== 'note') lines.push(`kind: ${yaml(note.kind)}`);
  if (note.priority !== 'normal') lines.push(`priority: ${yaml(note.priority)}`);
  lines.push(`created: ${yaml(note.createdAt)}`, `updated: ${yaml(note.updatedAt)}`);
  if (note.archivedAt !== null) lines.push(`archived: ${yaml(note.archivedAt)}`);
  if (collections.length > 0) lines.push(`collections: ${yaml(collections)}`);
  if (links.length > 0) lines.push(`links: ${yaml(links)}`);
  if (Object.keys(note.fields).length > 0) lines.push(`fields: ${yaml(note.fields)}`);
  lines.push('---');
  return lines.join('\n');
}

/**
 * The Markdown export (export and import rules 1 to 5): one file per note in its first
 * collection's folder (Inbox notes in "Inbox"), properties in YAML frontmatter, links as
 * Obsidian links, images embedded from "attachments/", and a manifest with the collections.
 * Attachment files themselves are added by the caller at `attachmentExportPath(id)`.
 */
export function buildMarkdownExport(input: {
  collections: readonly ExportCollection[];
  notes: readonly ExportNote[];
  exportedAt: string;
}): ExportFile[] {
  const paths = collectionPaths(input.collections);
  const inboxIds = new Set(
    input.collections.filter((c) => c.systemKey === 'inbox').map((c) => c.id),
  );

  // Every note's file path first, so links can point at them.
  const notePaths = new Map<string, string>();
  const used = new Set<string>();
  for (const note of input.notes) {
    const folders = note.collectionIds
      .filter((id) => !inboxIds.has(id))
      .flatMap((id) => paths.get(id) ?? [])
      .sort((a, b) => a.localeCompare(b));
    const folder = folders[0] ?? EXPORT_INBOX_DIR;
    const base = `${folder}/${toSafeName(note.title ?? firstLine(note.content), 'Untitled')}`;
    let path = base;
    for (let copy = 2; used.has(path.toLowerCase()); copy += 1) path = `${base} ${String(copy)}`;
    used.add(path.toLowerCase());
    notePaths.set(note.id, path);
  }

  const files: ExportFile[] = input.notes.map((note) => {
    const collections = note.collectionIds
      .filter((id) => !inboxIds.has(id))
      .flatMap((id) => paths.get(id) ?? [])
      .sort((a, b) => a.localeCompare(b));
    const links = note.linkedNoteIds.flatMap((id) => {
      const target = notePaths.get(id);
      return target ? [`[[${target}]]`] : [];
    });
    const embeds = note.attachmentIds.map((id) => `![[${attachmentExportPath(id)}]]`);
    const body = [note.content.trimEnd(), ...(embeds.length > 0 ? ['', ...embeds] : [])].join('\n');
    return {
      path: `${notePaths.get(note.id) ?? note.id}.md`,
      text: `${frontmatter(note, collections, links)}\n${body}\n`,
    };
  });

  const manifest: ExportManifest = {
    format: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exportedAt: input.exportedAt,
    collections: input.collections.map((collection) => ({
      ...collection,
      path: paths.get(collection.id) ?? collection.name,
    })),
  };
  files.push({ path: EXPORT_MANIFEST_PATH, text: `${JSON.stringify(manifest, null, 2)}\n` });
  return files;
}
