import { describe, expect, it } from 'vitest';
import { buildMarkdownExport, type ExportCollection, type ExportNote } from './markdown-export.js';
import { toSafeName } from './markdown-format.js';

const collection = (overrides: Partial<ExportCollection> & { id: string; name: string }) => ({
  parentId: null,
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
  ...overrides,
});

const note = (overrides: Partial<ExportNote> & { id: string }): ExportNote => ({
  kind: 'note',
  title: null,
  content: '',
  priority: 'normal',
  fields: {},
  createdAt: '2026-11-24T12:00:00.000Z',
  updatedAt: '2026-11-24T12:00:00.000Z',
  archivedAt: null,
  collectionIds: [],
  linkedNoteIds: [],
  attachmentIds: [],
  ...overrides,
});

const collections = [
  collection({ id: 'inbox', name: 'Caixa de entrada', systemKey: 'inbox' }),
  collection({ id: 'work', name: 'Work' }),
  collection({ id: 'projects', name: 'Projects', parentId: 'work' }),
];

function exportOf(notes: ExportNote[]) {
  const files = buildMarkdownExport({ collections, notes, exportedAt: '2026-11-24T13:00:00Z' });
  return new Map(files.map((file) => [file.path, file.text]));
}

describe('buildMarkdownExport', () => {
  it('puts a note in its collection folder, Inbox notes in "Inbox" (rule 1)', () => {
    const files = exportOf([
      note({ id: 'a', title: 'Plan', collectionIds: ['projects'] }),
      note({ id: 'b', content: 'buy milk\nand bread', collectionIds: ['inbox'] }),
    ]);
    expect([...files.keys()].sort()).toEqual([
      'Inbox/buy milk.md',
      'Work/Projects/Plan.md',
      'recto.json',
    ]);
  });

  it('writes properties as frontmatter and links as Obsidian links (rules 2 and 3)', () => {
    const files = exportOf([
      note({
        id: 'a',
        title: 'Plan',
        content: 'Ship it',
        priority: 'high',
        collectionIds: ['projects'],
        linkedNoteIds: ['b'],
        attachmentIds: ['img'],
      }),
      note({ id: 'b', title: 'Notes' }),
    ]);
    expect(files.get('Work/Projects/Plan.md')).toBe(
      [
        '---',
        'id: "a"',
        'title: "Plan"',
        'priority: "high"',
        'created: "2026-11-24T12:00:00.000Z"',
        'updated: "2026-11-24T12:00:00.000Z"',
        'collections: ["Work/Projects"]',
        'links: ["[[Inbox/Notes]]"]',
        '---',
        'Ship it',
        '',
        '![[attachments/img.jpg]]',
        '',
      ].join('\n'),
    );
  });

  it('never gives two notes the same file', () => {
    const files = exportOf([note({ id: 'a', title: 'Same' }), note({ id: 'b', title: 'same' })]);
    expect(files.has('Inbox/Same.md')).toBe(true);
    expect(files.has('Inbox/same 2.md')).toBe(true);
  });

  it('lists every collection with its folder in the manifest (rule 4)', () => {
    const manifest = JSON.parse(exportOf([]).get('recto.json') ?? '{}') as {
      collections: { id: string; path: string }[];
    };
    expect(manifest.collections.map(({ id, path }) => [id, path])).toEqual([
      ['inbox', 'Inbox'],
      ['work', 'Work'],
      ['projects', 'Work/Projects'],
    ]);
  });
});

describe('toSafeName', () => {
  it('removes characters that break file names or links', () => {
    expect(toSafeName('a/b: c? [x] #tag.', 'x')).toBe('a b c x tag');
    expect(toSafeName('  ', 'Untitled')).toBe('Untitled');
  });
});
