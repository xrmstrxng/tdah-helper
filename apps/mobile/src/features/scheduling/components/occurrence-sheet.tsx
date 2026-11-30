import { Button, Text } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { tapSuccess } from '../../../shared/motion/haptics';
import { ActionSheet } from '../../../shared/sheet/action-sheet';
import { DateLine } from '../../../shared/time/date-line';
import { formatDateParts } from '../../../shared/time/format-date-parts';
import type { DueActions } from '../due-context';
import type { TodayItem } from '../hooks/use-today';
import type { When } from '../repository';
import { PostponePicker, type PostponeMessage } from './postpone-picker';

type Mode = 'menu' | 'postpone' | 'reschedule';

interface OccurrenceSheetProps {
  visible: boolean;
  item: TodayItem;
  due: DueActions;
  onClose: () => void;
}

/**
 * The sheet a due flag opens (rule 29) or holding a Recaps row opens (rule 30): the note's
 * date, then Done, Postpone (rule 20) and Change date (the event itself moves; not for repeating events, whose series would move).
 * Done is outlined like the others: a filled button read as "already done" (maintainer).
 */
export function OccurrenceSheet({ visible, item, due, onClose }: OccurrenceSheetProps) {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState<Mode>('menu');
  const [message, setMessage] = useState<PostponeMessage | undefined>(undefined);
  const parts = formatDateParts(item.startsAt, {
    locale: i18n.language,
    timeZone: due.timeZone,
    withTime: !item.allDay,
  });
  const backToMenu = () => {
    setMode('menu');
    setMessage(undefined);
  };
  const close = () => {
    backToMenu();
    onClose();
  };
  const pick = async (when: When) => {
    const outcome =
      mode === 'reschedule' ? await due.reschedule(item, when) : await due.postpone(item, when);
    if (outcome === 'in-the-past') setMessage('occurrence.postponePast');
    else close();
  };
  const isAhead = item.showsOn > due.todayKey;
  const done = async () => {
    tapSuccess();
    await due.markDone(item);
    close();
  };
  return (
    <ActionSheet visible={visible} title={item.title} onClose={close} testID="occurrence-sheet">
      <DateLine
        parts={parts}
        prefix={isAhead ? undefined : item.isOverdue ? t('priority.overdue') : t('today.today')}
        lead={isAhead ? t('home.dueOn') : undefined}
        tone={isAhead ? 'text' : item.isOverdue ? 'late' : 'accent'}
      />
      {mode === 'menu' ? (
        <View style={styles.actions}>
          <Button
            testID="sheet-done"
            label={t('occurrence.done')}
            variant="secondary"
            onPress={() => void done()}
          />
          <Button
            testID="sheet-postpone"
            label={t('occurrence.postpone')}
            variant="secondary"
            onPress={() => {
              setMode('postpone');
            }}
          />
          {item.isRepeating ? null : (
            <Button
              testID="sheet-reschedule"
              label={t('occurrence.reschedule')}
              variant="secondary"
              onPress={() => {
                setMode('reschedule');
              }}
            />
          )}
        </View>
      ) : (
        <>
          <PostponePicker
            title={t(mode === 'postpone' ? 'occurrence.postponeTo' : 'occurrence.rescheduleTo')}
            message={message}
            onPick={(when) => void pick(when)}
            onCancel={backToMenu}
          />
          <Text tone="muted" variant="caption">
            {t(mode === 'postpone' ? 'occurrence.postponeHint' : 'occurrence.rescheduleHint')}
          </Text>
        </>
      )}
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
