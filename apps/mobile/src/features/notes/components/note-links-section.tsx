import { Button, Text } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useNoteLinks } from '../hooks/use-note-links';
import { NoteLinkPicker } from './note-link-picker';
import { NoteListItem } from './note-list-item';

/** Links from this note, a search to add one, and the notes linking here (rule 18). */
export function NoteLinksSection({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const links = useNoteLinks(noteId);
  const [isPicking, setIsPicking] = useState(false);
  const open = (id: string) => {
    router.push({ pathname: '/notes/[id]', params: { id } });
  };

  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('note.links')}
      </Text>
      {links.links.length === 0 && !isPicking ? (
        <Text tone="muted" variant="caption">
          {t('note.noLinks')}
        </Text>
      ) : null}
      {links.links.map((note) => (
        <NoteListItem
          key={note.id}
          note={note}
          onOpen={() => {
            open(note.id);
          }}
          action={{ label: t('note.unlink'), onPress: () => void links.unlink(note.id) }}
        />
      ))}
      {isPicking ? (
        <NoteLinkPicker
          query={links.query}
          onQueryChange={links.setQuery}
          candidates={links.candidates}
          onPick={(id) => {
            void links.link(id);
            links.setQuery('');
            setIsPicking(false);
          }}
        />
      ) : null}
      <Button
        testID="note-add-link"
        label={isPicking ? t('note.cancel') : t('note.addLink')}
        variant="quiet"
        style={styles.toggle}
        onPress={() => {
          setIsPicking(!isPicking);
        }}
      />
      {links.backlinks.length > 0 ? (
        <>
          <Text variant="label" tone="muted" accessibilityRole="header">
            {t('note.backlinks')}
          </Text>
          {links.backlinks.map((note) => (
            <NoteListItem
              key={note.id}
              note={note}
              onOpen={() => {
                open(note.id);
              }}
            />
          ))}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  toggle: { alignSelf: 'flex-start' },
});
