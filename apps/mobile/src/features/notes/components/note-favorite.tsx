import { IconButton } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { tapLight } from '../../../shared/motion/haptics';
import { useNoteFavorite } from '../hooks/use-note-favorite';

/** The heart on the note page (rule 47), icon only: filled in wine when the note is a favorite. */
export function NoteFavorite({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const note = useNoteFavorite(noteId);
  return (
    <IconButton
      testID="note-favorite"
      name={note.isFavorite ? 'heart' : 'heart-outline'}
      label={note.isFavorite ? t('note.unfavorite') : t('note.favorite')}
      alert={note.isFavorite}
      onPress={() => {
        tapLight();
        void note.toggle();
      }}
    />
  );
}
