import { priorities } from '@recto/contracts';
import { Chip, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useNotePriority } from '../hooks/use-note-priority';

/** Priority rule 2: the three levels side by side; the picked one is filled. */
export function PriorityChip({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const note = useNotePriority(noteId);

  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('priority.title')}
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup">
        {priorities.map((priority) => (
          <Chip
            key={priority}
            testID={`priority-${priority}`}
            label={t(`priority.${priority}`)}
            selected={priority === note.priority}
            accessibilityRole="radio"
            onPress={() => void note.set(priority)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
