import { priorities, type Priority } from '@recto/contracts';
import { Chip, Text } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useNotePriority } from '../hooks/use-note-priority';

/**
 * Priority rule 2: one tap makes the note Important (and a second tap undoes it); a long press
 * shows all three levels.
 */
export function PriorityChip({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const note = useNotePriority(noteId);
  const [isChoosing, setIsChoosing] = useState(false);
  const label = (priority: Priority) => t(`priority.${priority}`);
  const pick = (priority: Priority) => {
    setIsChoosing(false);
    void note.set(priority);
  };

  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('priority.title')}
      </Text>
      {isChoosing ? (
        <View style={styles.row}>
          {priorities.map((priority) => (
            <Chip
              key={priority}
              testID={`priority-${priority}`}
              label={label(priority)}
              selected={priority === note.priority}
              onPress={() => {
                pick(priority);
              }}
            />
          ))}
        </View>
      ) : (
        <View style={styles.row}>
          <Chip
            testID="priority-chip"
            label={label(note.priority)}
            selected={note.priority === 'high'}
            accessibilityHint={t('priority.hint')}
            onPress={() => {
              pick(note.priority === 'high' ? 'normal' : 'high');
            }}
            onLongPress={() => {
              setIsChoosing(true);
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
