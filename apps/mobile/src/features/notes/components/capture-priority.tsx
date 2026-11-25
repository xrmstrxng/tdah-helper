import { priorities, type Priority } from '@recto/contracts';
import { Chip, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

interface CapturePriorityProps {
  /** Undefined until a tap: the collection default decides (priority rules 3 and 4). */
  value: Priority | undefined;
  onChange: (priority: Priority | undefined) => void;
}

/**
 * Priority at capture (priority rule 13): the three levels, none picked until a tap, so a
 * note can be Important without a date. Tapping the picked one gives the choice back to the
 * collection default.
 */
export function CapturePriority({ value, onChange }: CapturePriorityProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('priority.title')}
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup">
        {priorities.map((priority) => (
          <Chip
            key={priority}
            testID={`capture-priority-${priority}`}
            label={t(`priority.${priority}`)}
            selected={priority === value}
            accessibilityRole="radio"
            accessibilityState={{ checked: priority === value }}
            onPress={() => {
              onChange(priority === value ? undefined : priority);
            }}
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
