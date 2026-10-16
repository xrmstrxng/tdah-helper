import type { AutomaticView } from '@echodump/core';
import { Text, useTheme } from '@echodump/ui';
import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet } from 'react-native';
import { SyncStatus } from '../../../shared/sync/sync-status';
import { viewTitleKeys } from '../../../shared/views/view-title-keys';
import { useAutomaticView } from '../hooks/use-automatic-view';
import { NoteListItem } from './note-list-item';

/** A list the app builds from the notes, instead of a folder the user maintains. */
export function AutomaticViewScreen({ view }: { view: AutomaticView }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const notes = useAutomaticView(view);
  return (
    <>
      <Stack.Screen options={{ title: t(viewTitleKeys[view]) }} />
      <FlatList
        style={{ backgroundColor: colors.bg }}
        contentContainerStyle={styles.content}
        data={notes.notes}
        keyExtractor={(note) => note.id}
        ListHeaderComponent={<SyncStatus />}
        ListEmptyComponent={
          notes.isLoading ? null : (
            <Text tone="muted" style={styles.empty}>
              {t('views.empty')}
            </Text>
          )
        }
        renderItem={({ item }) => (
          <NoteListItem
            note={item}
            onOpen={() => {
              router.push({ pathname: '/notes/[id]', params: { id: item.id } });
            }}
          />
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10, maxWidth: 640, width: '100%', alignSelf: 'center' },
  empty: { paddingVertical: 24, textAlign: 'center' },
});
