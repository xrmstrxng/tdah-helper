import { Text, useTheme } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';
import { useDue } from '../due-context';
import type { TodayItem } from '../hooks/use-today';
import { OccurrenceSheet } from './occurrence-sheet';

/**
 * The flag at the right of a note that is due (rule 29): "!" in wine when overdue, a navy dot
 * when due today. Different glyphs, so color is never the only signal (priority rule 10).
 */
export function DueFlag({ item, onPress }: { item: TodayItem; onPress: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const isLate = item.isOverdue;
  return (
    <Pressable
      testID={isLate ? 'due-flag-late' : 'due-flag-today'}
      accessibilityRole="button"
      accessibilityLabel={isLate ? t('priority.overdue') : t('today.today')}
      accessibilityHint={t('occurrence.flagHint')}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.flag,
        { backgroundColor: isLate ? colors.lateBg : colors.attBg },
        pressed && styles.pressed,
      ]}
    >
      <Text variant="caption" font="bodyStrong" tone={isLate ? 'late' : 'accent'}>
        {isLate ? '!' : '●'}
      </Text>
    </Pressable>
  );
}

/** The flag and its sheet for one note, when the note has something due. */
export function DueFlagForNote({ noteId }: { noteId: string }) {
  const due = useDue();
  const [isOpen, setIsOpen] = useState(false);
  const item = due?.itemFor(noteId);
  if (!due || !item || item.showsOn > due.todayKey) return null;
  return (
    <>
      <DueFlag
        item={item}
        onPress={() => {
          setIsOpen(true);
        }}
      />
      <OccurrenceSheet
        visible={isOpen}
        item={item}
        due={due}
        onClose={() => {
          setIsOpen(false);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flag: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.8 },
});
