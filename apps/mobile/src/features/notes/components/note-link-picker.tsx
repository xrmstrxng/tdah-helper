import { Text, TextField } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { NoteListRow } from '../queries';
import { NoteListItem } from './note-list-item';

interface NoteLinkPickerProps {
  query: string;
  onQueryChange: (query: string) => void;
  candidates: readonly NoteListRow[];
  onPick: (noteId: string) => void;
}

/** Finds a note to link to, with the same typo tolerant search as the search screen. */
export function NoteLinkPicker({ query, onQueryChange, candidates, onPick }: NoteLinkPickerProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.picker}>
      <TextField
        label={t('note.searchNotes')}
        value={query}
        onChangeText={onQueryChange}
        autoFocus
      />
      {candidates.length === 0 ? (
        <Text tone="muted" variant="caption">
          {t('note.noLinkMatches')}
        </Text>
      ) : null}
      {candidates.map((note) => (
        <NoteListItem
          key={note.id}
          note={note}
          action={{
            label: t('note.link'),
            onPress: () => {
              onPick(note.id);
            },
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  picker: { gap: 8 },
});
