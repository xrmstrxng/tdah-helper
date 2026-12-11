import { Text } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { tapLight } from '../../../shared/motion/haptics';
import { useLastSave } from '../../../shared/motion/save-echo';
import { formatDateParts } from '../../../shared/time/format-date-parts';
import type { FilterableNoteRow } from '../queries';
import { useNoteSwipeActions } from '../hooks/use-note-swipe-actions';
import { NoteListItem } from './note-list-item';
import { NoteMoveSheet } from './note-move-sheet';

interface InboxListProps {
  notes: readonly FilterableNoteRow[];
  isLoading: boolean;
  /** True while words or a filter narrow the list: the empty text says so. */
  isNarrowed: boolean;
  /** What goes at the right of a note's row, such as the due flag the route composes. */
  renderTrailing?: ((noteId: string) => ReactNode) | undefined;
  /** The sheet for the dated note held down (scheduling rule 30), closed with `onClose`. */
  renderHoldSheet?: ((noteId: string | undefined, onClose: () => void) => ReactNode) | undefined;
}

/**
 * The inbox rows on Recaps (ADR 0040): a dated note shows "For" and its date, the others
 * "Written" and when (scheduling rule 28); a due one carries its flag (rule 29).
 */
export function InboxList({
  notes,
  isLoading,
  isNarrowed,
  renderTrailing,
  renderHoldSheet,
}: InboxListProps) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const lastSave = useLastSave();
  const actions = useNoteSwipeActions();
  const [movingId, setMovingId] = useState<string | undefined>(undefined);
  const [heldId, setHeldId] = useState<string | undefined>(undefined);
  const holdFor = (note: FilterableNoteRow) =>
    renderHoldSheet && note.starts_at && !note.done_at
      ? () => {
          tapLight();
          setHeldId(note.id);
        }
      : undefined;
  const datePartsOf = (note: FilterableNoteRow) =>
    note.starts_at
      ? formatDateParts(new Date(note.starts_at), {
          locale: i18n.language,
          withTime: note.all_day !== 1,
        })
      : undefined;
  const time = new Intl.DateTimeFormat(i18n.language, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  if (notes.length === 0) {
    return isLoading ? null : (
      <Text tone="muted" style={styles.empty} testID="inbox-empty">
        {isNarrowed ? t('search.noResults') : t('search.empty')}
      </Text>
    );
  }
  return (
    <View style={styles.list} testID="inbox-list">
      {notes.map((note) => (
        <NoteListItem
          key={note.id}
          note={note}
          meta={t('home.writtenAt', { when: time.format(new Date(note.last_touched_at)) })}
          dateParts={datePartsOf(note)}
          dateLead={t('home.dueOn')}
          trailing={renderTrailing?.(note.id)}
          isFavorite={note.favorite === 1}
          isDone={note.done_at !== null}
          isFresh={note.id === lastSave.noteId}
          swipe={{
            onMove: () => {
              setMovingId(note.id);
            },
            onDelete: () => void actions.trash(note.id),
          }}
          onOpen={() => {
            router.push({ pathname: '/notes/[id]', params: { id: note.id } });
          }}
          onHold={holdFor(note)}
        />
      ))}
      {renderHoldSheet?.(heldId, () => {
        setHeldId(undefined);
      })}
      <NoteMoveSheet
        noteId={movingId}
        onPick={(noteId, collectionId) => {
          void actions.move(noteId, collectionId);
          setMovingId(undefined);
        }}
        onClose={() => {
          setMovingId(undefined);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 2 },
  empty: { paddingVertical: 24, textAlign: 'center' },
});
