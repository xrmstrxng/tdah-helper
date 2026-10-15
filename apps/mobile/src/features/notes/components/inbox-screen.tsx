import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useInbox } from '../hooks/use-inbox';
import { NoteList } from './note-list';

export function InboxScreen() {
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
      />
    </>
  );
}
