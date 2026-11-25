import { noteOrders, type NoteOrder } from '@recto/core';
import { Chip, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

interface SortChipsProps {
  order: NoteOrder;
  onChange: (order: NoteOrder) => void;
}

/** Recent, Upcoming or Priority (notes and collections rule 44): one picked at a time. */
export function SortChips({ order, onChange }: SortChipsProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      <Text variant="caption" tone="muted">
        {t('search.orderBy')}
      </Text>
      {noteOrders.map((value) => (
        <Chip
          key={value}
          testID={`order-${value}`}
          label={t(`search.order.${value}`)}
          selected={value === order}
          accessibilityRole="radio"
          accessibilityState={{ checked: value === order }}
          onPress={() => {
            onChange(value);
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
});
