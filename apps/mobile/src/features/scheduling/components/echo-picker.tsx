import { Chip } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { EchoMode } from '../hooks/use-capture-date';
import type { When } from '../repository';
import { DateChips } from './date-chips';

interface EchoPickerProps {
  mode: EchoMode | undefined;
  when: When | undefined;
  isPrefilled: boolean;
  onPick: (when: When) => void;
  onPickLater: () => void;
  onClear: () => void;
}

/**
 * "Recap" behind the clock on the capture toolbar (rule 25): one row of chips. Today,
 * Tomorrow, another date or "Later" (the app picks the day); once set, the pick and a way to
 * take it off. The "at a place" and "with someone" tiles are gone since 2026-11-26: nothing
 * that says "coming soon" earns a place on the sheet.
 */
export function EchoPicker({
  mode,
  when,
  isPrefilled,
  onPick,
  onPickLater,
  onClear,
}: EchoPickerProps) {
  const { t } = useTranslation();
  if (mode === 'later') {
    return (
      <View style={styles.row} testID="echo-picker">
        <Chip testID="echo-later" label={t('echo.later')} selected onPress={onClear} />
        <Chip testID="date-clear" label={t('when.remove')} onPress={onClear} />
      </View>
    );
  }
  return (
    <View style={styles.row} testID="echo-picker">
      <DateChips when={when} isPrefilled={isPrefilled} onPick={onPick} onClear={onClear} />
      {when ? null : <Chip testID="echo-later" label={t('echo.later')} onPress={onPickLater} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 8 },
});
