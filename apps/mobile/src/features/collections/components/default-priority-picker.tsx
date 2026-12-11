import { priorities, type Priority } from '@recto/contracts';
import { Chip, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

interface DefaultPriorityPickerProps {
  value: Priority | null;
  onChange: (priority: Priority | null) => Promise<void>;
}

/** The priority new notes here start with (priority rule 3). Tapping the picked one clears it. */
export function DefaultPriorityPicker({ value, onChange }: DefaultPriorityPickerProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('priority.collectionDefault')}
      </Text>
      <View style={styles.row}>
        {priorities.map((priority) => (
          <Chip
            key={priority}
            testID={`default-priority-${priority}`}
            label={t(`priority.${priority}`)}
            selected={priority === value}
            onPress={() => void onChange(priority === value ? null : priority)}
          />
        ))}
      </View>
      <Text variant="caption" tone="muted">
        {t('priority.collectionDefaultHint')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
