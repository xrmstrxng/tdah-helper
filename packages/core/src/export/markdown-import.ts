import { noteKindSchema, prioritySchema, type NoteKind, type Priority } from '@recto/contracts';
import type { ExportManifest, ExportManifestCollection } from './markdown-export.js';
import { EXPORT_FORMAT, EXPORT_INBOX_DIR, EXPORT_MANIFEST_PATH } from './markdown-format.js';

export interface ImportFile {
  path: string;
  text: string;
}

/** A collection to find or create, by its folder ("Work/Projects"). */
export interface ImportCollection {
  path: string;
  name: string;
  /** Folder of the parent, or null at the top level. */
  parentPath: string | null;
  /** Settings from the manifest; absent for a folder found only in note paths. */
  settings: Omit<ExportManifestCollection, 'id' | 'parentId' | 'name' | 'path'> | null;
}

export interface ImportNote {
  /** The file it came from, which links point at. */
  path: string;
  kind: NoteKind;
  title: string | null;
  content: string;
  priority: Priority;
  fields: Record<string, unknown>;
  createdAt: string | null;
  updatedAt: string | null;
  archivedAt: string | null;
  /** Collection folders; the Inbox is never listed. */
  collectionPaths: string[];
  /** Paths of other imported notes this one links to. */
  linkPaths: string[];
  /** Archive paths of the images it embeds. */
  attachmentPaths: string[];
}

type FrontmatterValue = string | string[] | Record<string, unknown> | null;

function parseScalar(raw: string): FrontmatterValue {
  const value = raw.trim();
  if (value === '' || value === 'null' || value === '~') return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed === 'string') return parsed;
    if (Array.isArray(parsed)) return parsed.map(String);
    if (parsed && typeof parsed === 'object') return parsed as Record<string, unknown>;
    return String(parsed);
  } catch {
    // Plain YAML: `title: Plan`, `tags: [a, b]` or 'quoted'.
    if (value.startsWith('[') && value.endsWith(']')) {
      return value
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
        .filter((item) => item !== '');
    }
    return value.replace(/^'(.*)'$/, '$1');
  }
}

/**
 * Reads the frontmatter rec.to writes (JSON values) and the simple YAML other tools write
 * (plain scalars, flow lists and `- item` lists). Anything else is ignored.
 */
export function splitFrontmatter(text: string): {
  properties: Record<string, FrontmatterValue>;
  body: string;
} {
  const normalized = text.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) return { properties: {}, body: normalized };
  const end = normalized.indexOf('\n---', 4);
  if (end === -1) return { properties: {}, body: normalized };
  const properties: Record<string, FrontmatterValue> = {};
  let listKey: string | null = null;
  for (const line of normalized.slice(4, end).split('\n')) {
    const item = /^\s+-\s+(.*)$/.exec(line);
    if (item && listKey) {
      const current = properties[listKey];
      const list = Array.isArray(current) ? current : [];
      const value = parseScalar(item[1] ?? '');
      properties[listKey] = [...list, typeof value === 'string' ? value : JSON.stringify(value)];
      continue;
    }
    const pair = /^([A-Za-z_][\w-]*):(.*)$/.exec(line);
    if (!pair) continue;
    const [, key = '', raw = ''] = pair;
    properties[key] = parseScalar(raw);
    listKey = raw.trim() === '' ? key : null;
  }
  const body = normalized.slice(end + 4).replace(/^\n/, '');
  return { properties, body };
}

const asString = (value: FrontmatterValue | undefined) =>
  typeof value === 'string' ? value : null;
const asList = (value: FrontmatterValue | undefined) =>
  Array.isArray(value) ? value : typeof value === 'string' ? [value] : [];
const withoutMd = (path: string) => path.replace(/\.md$/i, '');
const folderOf = (path: string) =>
  path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : null;
const baseName = (path: string) => path.slice(path.lastIndexOf('/') + 1);
const linkTarget = (link: string) => /^\[\[([^\]|#]+)/.exec(link.trim())?.[1]?.trim() ?? null;
const isInbox = (path: string) => path.toLowerCase() === EXPORT_INBOX_DIR.toLowerCase();

const IMAGE_EMBED = /!\[\[([^\]|]+\.(?:jpe?g|png|webp|heic))(?:\|[^\]]*)?\]\]\n?/gi;

function readManifest(files: readonly ImportFile[]): ExportManifest | null {
  const file = files.find((candidate) => candidate.path === EXPORT_MANIFEST_PATH);
  if (!file) return null;
  try {
    const manifest = JSON.parse(file.text) as Partial<ExportManifest>;
    return manifest.format === EXPORT_FORMAT && Array.isArray(manifest.collections)
      ? (manifest as ExportManifest)
      : null;
  } catch {
    return null;
  }
}

function collectionsFor(
  manifest: ExportManifest | null,
  notePaths: readonly string[],
): ImportCollection[] {
  const byPath = new Map<string, ImportCollection>();
  const add = (path: string, settings: ImportCollection['settings']) => {
    if (isInbox(path) || byPath.has(path.toLowerCase())) return;
    const parentPath = folderOf(path);
    if (parentPath !== null) add(parentPath, null);
    byPath.set(path.toLowerCase(), { path, name: baseName(path), parentPath, settings });
  };
  for (const collection of manifest?.collections ?? []) {
    if (collection.systemKey === 'inbox') continue;
    add(collection.path, {
      systemKey: collection.systemKey,
      model: collection.model,
      emoji: collection.emoji,
      color: collection.color,
      fields: collection.fields,
      defaultPriority: collection.defaultPriority,
      pinned: collection.pinned,
      comfort: collection.comfort,
      resurfacing: collection.resurfacing,
      offlineAttachments: collection.offlineAttachments,
      locked: collection.locked,
    });
    const added = byPath.get(collection.path.toLowerCase());
    // The manifest keeps the real name; the folder may have lost characters.
    if (added) added.name = collection.name;
  }
  for (const path of notePaths) add(path, null);
  // Parents before children.
  return [...byPath.values()].sort((a, b) => a.path.split('/').length - b.path.split('/').length);
}

/**
 * Reads a Markdown export back (export and import rules 7 to 10): a rec.to zip, or any folder
 * of Markdown files such as an Obsidian vault. Folders become collections; frontmatter gives
 * title, priority, dates and links; embedded images become attachments.
 */
export function parseMarkdownImport(files: readonly ImportFile[]): {
  collections: ImportCollection[];
  notes: ImportNote[];
} {
  const manifest = readManifest(files);
  const markdown = files.filter((file) => /\.md$/i.test(file.path));
  const byPath = new Map(markdown.map((file) => [withoutMd(file.path).toLowerCase(), file.path]));
  const byName = new Map<string, string>();
  for (const file of markdown) byName.set(baseName(withoutMd(file.path)).toLowerCase(), file.path);
  const resolveLink = (target: string) =>
    byPath.get(target.toLowerCase()) ?? byName.get(baseName(target).toLowerCase()) ?? null;

  const notes = markdown.map((file): ImportNote => {
    const { properties, body } = splitFrontmatter(file.text);
    const folder = folderOf(file.path);
    const listed = asList(properties.collections);
    const collectionPaths = (listed.length > 0 ? listed : folder ? [folder] : []).filter(
      (path) => !isInbox(path),
    );
    const attachmentPaths = [...body.matchAll(IMAGE_EMBED)].flatMap((match) =>
      match[1] ? [match[1]] : [],
    );
    const linkPaths = asList(properties.links).flatMap((link) => {
      const target = linkTarget(link);
      const resolved = target ? resolveLink(target) : null;
      return resolved && resolved !== file.path ? [resolved] : [];
    });
    const title = asString(properties.title);
    return {
      path: file.path,
      kind: noteKindSchema.catch('note').parse(asString(properties.kind) ?? 'note'),
      // A file without a title property is named after its note (Obsidian's convention).
      title: title ?? (manifest ? null : baseName(withoutMd(file.path))),
      content: body.replace(IMAGE_EMBED, '').trimEnd(),
      priority: prioritySchema.catch('normal').parse(asString(properties.priority) ?? 'normal'),
      fields:
        properties.fields &&
        typeof properties.fields === 'object' &&
        !Array.isArray(properties.fields)
          ? properties.fields
          : {},
      createdAt: asString(properties.created),
      updatedAt: asString(properties.updated),
      archivedAt: asString(properties.archived),
      collectionPaths,
      linkPaths,
      attachmentPaths,
    };
  });

  return {
    collections: collectionsFor(
      manifest,
      notes.flatMap((note) => note.collectionPaths),
    ),
    notes,
  };
}
