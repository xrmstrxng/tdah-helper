import { Text } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { EchoMode } from '../hooks/use-capture-date';
import type { When } from '../repository';
import { DateChips } from './date-chips';
import { EchoOption } from './echo-option';

interface EchoPickerProps {
  mode: EchoMode | undefined;
  when: When | undefined;
  isPrefilled: boolean;
  onPick: (when: When) => void;
  onPickLater: () => void;
  onClear: () => void;
}

/** "Bring it back": At a time and Later work; At a place and With someone come later (rule 25). */
export function EchoPicker({
  mode,
  when,
  isPrefilled,
  onPick,
  onPickLater,
  onClear,
}: EchoPickerProps) {
  const { t } = useTranslation();
  const [isChoosingTime, setIsChoosingTime] = useState(false);
  const showTime = mode === 'time' || (isChoosingTime && mode !== 'later');
  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('echo.title')}
      </Text>
      <View style={styles.grid} accessibilityRole="radiogroup">
        <EchoOption
          testID="echo-time"
          label={t('echo.time')}
          hint={t('echo.timeHint')}
          selected={showTime}
          onPress={() => {
            if (mode === 'later') onClear();
            setIsChoosingTime(true);
          }}
        />
        <EchoOption
          testID="echo-later"
          label={t('echo.later')}
          hint={t('echo.laterHint')}
          selected={mode === 'later'}
          onPress={() => {
            if (mode === 'later') {
              onClear();
              return;
            }
            setIsChoosingTime(false);
            onPickLater();
          }}
        />
        <EchoOption label={t('echo.place')} hint={t('echo.soon')} selected={false} disabled />
        <EchoOption label={t('echo.person')} hint={t('echo.soon')} selected={false} disabled />
      </View>
      {showTime ? (
        <DateChips when={when} isPrefilled={isPrefilled} onPick={onPick} onClear={onClear} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
