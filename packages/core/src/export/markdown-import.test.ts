import { describe, expect, it } from 'vitest';
import { buildMarkdownExport, type ExportCollection, type ExportNote } from './markdown-export.js';
import { parseMarkdownImport, splitFrontmatter } from './markdown-import.js';

const settings = {
  systemKey: null,
  model: 'notes',
  emoji: null,
  color: null,
  fields: {},
  defaultPriority: null,
  pinned: false,
  comfort: false,
  resurfacing: false,
  offlineAttachments: false,
  locked: false,
};

const collections: ExportCollection[] = [
  { ...settings, id: 'inbox', parentId: null, name: 'Inbox', systemKey: 'inbox' },
  { ...settings, id: 'work', parentId: null, name: 'Work', pinned: true },
  { ...settings, id: 'projects', parentId: 'work', name: 'Projects', emoji: '🚀' },
];

const note = (overrides: Partial<ExportNote> & { id: string }): ExportNote => ({
  kind: 'note',
  title: null,
  content: '',
  priority: 'normal',
  fields: {},
  createdAt: '2026-11-24T12:00:00.000Z',
  updatedAt: '2026-11-24T12:30:00.000Z',
  archivedAt: null,
  collectionIds: [],
  linkedNoteIds: [],
  attachmentIds: [],
  ...overrides,
});

describe('parseMarkdownImport', () => {
  it('round trips notes, collections, links and attachments (acceptance criterion)', () => {
    const files = buildMarkdownExport({
      collections,
      notes: [
        note({
          id: 'a',
          title: 'Plan',
          content: 'Ship it',
          priority: 'high',
          collectionIds: ['projects', 'work'],
          linkedNoteIds: ['b'],
          attachmentIds: ['img'],
        }),
        note({ id: 'b', content: 'buy milk', collectionIds: ['inbox'] }),
      ],
      exportedAt: '2026-11-24T13:00:00.000Z',
    });
    const imported = parseMarkdownImport(files);

    expect(
      imported.collections.map(({ path, name, parentPath }) => [path, name, parentPath]),
    ).toEqual([
      ['Work', 'Work', null],
      ['Work/Projects', 'Projects', 'Work'],
    ]);
    expect(imported.collections[0]?.settings?.pinned).toBe(true);
    expect(imported.collections[1]?.settings?.emoji).toBe('🚀');

    const plan = imported.notes.find((n) => n.title === 'Plan');
    expect(plan).toMatchObject({
      content: 'Ship it',
      priority: 'high',
      createdAt: '2026-11-24T12:00:00.000Z',
      collectionPaths: ['Work', 'Work/Projects'],
      linkPaths: ['Inbox/buy milk.md'],
      attachmentPaths: ['attachments/img.jpg'],
    });
    const milk = imported.notes.find((n) => n.path === 'Inbox/buy milk.md');
    expect(milk).toMatchObject({ title: null, content: 'buy milk', collectionPaths: [] });
  });

  it('reads a plain Obsidian vault: folders become collections, file names titles', () => {
    const imported = parseMarkdownImport([
      { path: 'Recipes/Soup.md', text: '---\ntags: [food, easy]\n---\nBoil water. See [[Bread]].' },
      { path: 'Bread.md', text: 'Flour and water.' },
    ]);
    expect(imported.collections.map((c) => c.path)).toEqual(['Recipes']);
    expect(imported.notes.map((n) => [n.title, n.collectionPaths])).toEqual([
      ['Soup', ['Recipes']],
      ['Bread', []],
    ]);
  });
});

describe('splitFrontmatter', () => {
  it('reads JSON values, plain scalars and dash lists', () => {
    const { properties, body } = splitFrontmatter(
      '---\ntitle: "A: b"\npriority: high\nlinks:\n  - "[[X]]"\n  - "[[Y]]"\n---\nText',
    );
    expect(properties).toEqual({ title: 'A: b', priority: 'high', links: ['[[X]]', '[[Y]]'] });
    expect(body).toBe('Text');
  });

  it('leaves text without frontmatter alone', () => {
    expect(splitFrontmatter('Just text')).toEqual({ properties: {}, body: 'Just text' });
  });
});
