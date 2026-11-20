import { appendListMarker, type ListKind } from '@recto/core';
import { Chip, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

interface ListButtonsProps {
  text: string;
  onChange: (text: string) => void;
}

/** "• List" and "1. List": start a list without knowing the typing shortcuts (rule 42). */
export function ListButtons({ text, onChange }: ListButtonsProps) {
  const { t } = useTranslation();
  const start = (kind: ListKind) => {
    onChange(appendListMarker(text, kind));
  };
  return (
    <View style={styles.row}>
      <Chip
        testID="capture-list-bullet"
        label={t('capture.bulletList')}
        onPress={() => {
          start('bullet');
        }}
      />
      <Chip
        testID="capture-list-numbered"
        label={t('capture.numberedList')}
        onPress={() => {
          start('numbered');
        }}
      />
      <Text variant="caption" tone="muted" style={styles.hint}>
        {t('capture.listHint')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  hint: { flexShrink: 1 },
});
