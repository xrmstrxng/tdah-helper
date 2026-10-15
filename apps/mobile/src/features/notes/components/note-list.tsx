import { Text, useTheme } from '@echodump/ui';
import type { ReactNode } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { SyncStatus } from '../../../shared/sync/sync-status';
import type { NoteListRow } from '../queries';
import { NoteListItem } from './note-list-item';

interface NoteListProps {
  notes: readonly NoteListRow[];
  emptyMessage: string;
  actionLabel: string;
  onAction: (id: string) => void;
  onOpen?: (id: string) => void;
  footer?: ReactNode;
}

export function NoteList({
  notes,
  emptyMessage,
  actionLabel,
  onAction,
  onOpen,
  footer,
}: NoteListProps) {
  const { colors } = useTheme();
  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={styles.content}
      data={notes}
      keyExtractor={(note) => note.id}
      ListHeaderComponent={<SyncStatus />}
      ListEmptyComponent={
        <Text tone="muted" style={styles.empty}>
          {emptyMessage}
        </Text>
      }
      ListFooterComponent={footer ? <>{footer}</> : null}
      renderItem={({ item }) => (
        <NoteListItem
          note={item}
          onOpen={
            onOpen &&
            (() => {
              onOpen(item.id);
            })
          }
          action={{
            label: actionLabel,
            onPress: () => {
              onAction(item.id);
            },
          }}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10, maxWidth: 640, width: '100%', alignSelf: 'center' },
  empty: { paddingVertical: 24, textAlign: 'center' },
});
