import { useDue } from '../due-context';
import { OccurrenceSheet } from './occurrence-sheet';

interface DueSheetForNoteProps {
  /** The note held down; nothing while undefined. */
  noteId: string | undefined;
  onClose: () => void;
}

/**
 * The Done, Postpone and Change date sheet for the note held down on Recaps (rule 30). A note
 * with no open occurrence (undated, done, or past the agenda window) opens nothing.
 */
export function DueSheetForNote({ noteId, onClose }: DueSheetForNoteProps) {
  const due = useDue();
  const item = noteId && due ? due.itemFor(noteId) : undefined;
  if (!due || !item) return null;
  return <OccurrenceSheet visible item={item} due={due} onClose={onClose} />;
}
