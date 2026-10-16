import { Chip } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { getWeekdayName } from '../describe-repetition';
import type { useRepetition } from '../hooks/use-repetition';

interface MonthlyModeChipsProps {
  repetition: ReturnType<typeof useRepetition>;
  byWeekday: boolean;
  onChange: (byWeekday: boolean) => void;
}

/** Monthly on the start's day number, or on its weekday position (the last Friday...). */
export function MonthlyModeChips({ repetition, byWeekday, onChange }: MonthlyModeChipsProps) {
  const { t, i18n } = useTranslation();
  const weekday = getWeekdayName(repetition.weekday, i18n.language, 'long');
  const position = repetition.weekdayPosition;
  return (
    <View style={styles.row}>
      <Chip
        label={t('repeat.onDay', { day: repetition.monthDay })}
        selected={!byWeekday}
        onPress={() => {
          onChange(false);
        }}
      />
      <Chip
        label={
          position === -1
            ? t('repeat.onLastWeekday', { weekday })
            : t('repeat.onNthWeekday', { position, weekday })
        }
        selected={byWeekday}
        onPress={() => {
          onChange(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
