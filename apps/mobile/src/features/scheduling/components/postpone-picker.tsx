import { Button, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { When } from '../repository';
import { DateChips } from './date-chips';

export type PostponeMessage = 'occurrence.postponePast';

interface PostponePickerProps {
  onPick: (when: When) => void;
  onCancel: () => void;
  /** Why the last pick was refused, if it was. */
  message?: PostponeMessage | undefined;
  /** "Postpone to" unless the sheet asks something else, such as "Change to". */
  title?: string | undefined;
}

/** "Postpone to": Today, Tomorrow or typed words, the same chips capture uses (rule 20). */
export function PostponePicker({ onPick, onCancel, message, title }: PostponePickerProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.section} testID="postpone-picker">
      <Text variant="label" tone="muted" accessibilityRole="header">
        {title ?? t('occurrence.postponeTo')}
      </Text>
      <DateChips when={undefined} onPick={onPick} onClear={onCancel} />
      {message ? (
        <Text tone="late" variant="caption" accessibilityRole="alert">
          {t(message)}
        </Text>
      ) : null}
      <Button
        testID="postpone-cancel"
        label={t('capture.cancel')}
        variant="quiet"
        style={styles.cancel}
        onPress={onCancel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  cancel: { alignSelf: 'flex-start' },
});
