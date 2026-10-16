import { Chip } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { getWeekdayName } from '../describe-repetition';

/** Monday first, Sunday last; 0 is Sunday as in `core`. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];

interface WeekdayChipsProps {
  selected: readonly number[];
  onChange: (weekdays: number[]) => void;
}

export function WeekdayChips({ selected, onChange }: WeekdayChipsProps) {
  const { i18n } = useTranslation();
  return (
    <View style={styles.row}>
      {WEEK.map((day) => (
        <Chip
          key={day}
          label={getWeekdayName(day, i18n.language, 'short')}
          selected={selected.includes(day)}
          onPress={() => {
            onChange(
              selected.includes(day)
                ? selected.filter((other) => other !== day)
                : [...selected, day].sort((a, b) => a - b),
            );
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
