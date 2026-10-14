import { Text } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { useTrash } from '../hooks/use-trash';
import { NoteList } from './note-list';

export function TrashScreen() {
  const { t } = useTranslation();
  const trash = useTrash();
  return (
    <NoteList
      notes={trash.notes}
      emptyMessage={trash.isLoading ? '' : t('trash.empty')}
      actionLabel={t('notes.restore')}
      onAction={(id) => void trash.restore(id)}
      footer={
        <Text tone="muted" variant="caption" style={styles.retention}>
          {t('trash.retention')}
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  retention: { textAlign: 'center', paddingTop: 8 },
});
