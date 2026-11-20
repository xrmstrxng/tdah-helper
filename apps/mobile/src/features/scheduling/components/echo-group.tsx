import { Text } from '@recto/ui';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { TodayItem } from '../hooks/use-today';

interface EchoGroupProps {
  label: string;
  items: readonly TodayItem[];
  renderRow: (item: TodayItem) => ReactNode;
}

/** A mono label with its count, then the rows. Empty groups are not shown. */
export function EchoGroup({ label, items, renderRow }: EchoGroupProps) {
  if (items.length === 0) return null;
  return (
    <View style={styles.group}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {`${label} · ${String(items.length)}`}
      </Text>
      {items.map(renderRow)}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 2 },
});
