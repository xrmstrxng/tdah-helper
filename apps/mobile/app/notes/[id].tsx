import { useLocalSearchParams } from 'expo-router';
import { useIsNoteHidden } from '../../src/shared/lock/locked-content';
import { LockGate } from '../../src/shared/lock/lock-gate';
import { NoteAttachmentImages } from '../../src/features/attachments/components/note-attachment-images';
import { NoteAttachmentsSection } from '../../src/features/attachments/components/note-attachments-section';
import { NoteScreen } from '../../src/features/notes/components/note-screen';
import { NoteEventSection } from '../../src/features/scheduling/components/note-event-section';
import { NoteWhenLine } from '../../src/features/scheduling/components/note-when-line';

export default function NoteRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isHidden = useIsNoteHidden(id);
  return (
    <LockGate hidden={isHidden}>
      <NoteScreen
        key={id}
        noteId={id}
        summary={
          <>
            <NoteWhenLine noteId={id} />
            <NoteAttachmentImages noteId={id} />
          </>
        }
        extra={
          <>
            <NoteEventSection noteId={id} />
            <NoteAttachmentsSection noteId={id} />
          </>
        }
      />
    </LockGate>
  );
}
