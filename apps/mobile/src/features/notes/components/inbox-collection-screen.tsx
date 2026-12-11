import { Button, Text } from '@recto/ui';
import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { useInbox } from '../hooks/use-inbox';
import { NoteList } from './note-list';

/**
 * The Inbox collection, from Spaces > More: its notes, Trash on swipe and the optional review
 * (auto-archive rule 9). Not the Recaps tab, which is the inbox of every note (ADR 0040) and
 * took the `InboxScreen` name.
 */
export function InboxCollectionScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const inbox = useInbox();
  return (
    <>
      <Stack.Screen options={{ title: inbox.title }} />
      <NoteList
        notes={inbox.notes}
        emptyMessage={inbox.isLoading ? '' : t('inbox.empty')}
        actionLabel={t('notes.moveToTrash')}
        onAction={(id) => void inbox.moveToTrash(id)}
        onOpen={(id) => {
          router.push({ pathname: '/notes/[id]', params: { id } });
        }}
        footer={
          // Optional and never prompted: just a quiet way in (auto-archive rule 9).
          inbox.notes.length > 0 ? (
            <>
              <Button
                testID="inbox-review"
                label={t('review.start')}
                variant="quiet"
                onPress={() => {
                  router.push('/review');
                }}
              />
              <Text tone="muted" variant="caption" style={styles.hint}>
                {t('inbox.archivedHint')}
              </Text>
            </>
          ) : null
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  hint: { textAlign: 'center', paddingTop: 8 },
});
