export interface NotePreviewSource {
  title: string | null;
  content: string | null;
}

export interface NotePreview {
  heading: string;
  /** The rest of the content, or null when the heading already says everything. */
  body: string | null;
}

/** A list shows the title, or the first line when the note has no title (rule 1). */
export function getNotePreview({ title, content }: NotePreviewSource): NotePreview {
  const text = (content ?? '').trim();
  const trimmedTitle = title?.trim();
  if (trimmedTitle) return { heading: trimmedTitle, body: text === '' ? null : text };
  const [firstLine = '', ...rest] = text.split('\n');
  const body = rest.join('\n').trim();
  return { heading: firstLine.trim(), body: body === '' ? null : body };
}
