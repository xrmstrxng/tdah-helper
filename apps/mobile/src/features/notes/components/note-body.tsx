import { parseListLine } from '@recto/core';
import { Text } from '@recto/ui';
import { StyleSheet, View } from 'react-native';

/** Previews show only the first lines; the note page shows everything. */
const PREVIEW_LINES = 3;

/** A note's text line by line, list items with their marker in its own column (rule 42). */
export function NoteBody({ text }: { text: string }) {
  const lines = text
    .split('\n')
    .filter((line) => line.trim() !== '')
    .slice(0, PREVIEW_LINES);
  return (
    <View style={styles.body}>
      {lines.map((line, index) => {
        const item = parseListLine(line);
        if (!item) {
          return (
            <Text key={`${String(index)}:${line}`} tone="muted" numberOfLines={1}>
              {line}
            </Text>
          );
        }
        return (
          <View key={`${String(index)}:${line}`} style={styles.item}>
            <Text tone="accent" font="mono" style={styles.marker}>
              {item.marker}
            </Text>
            <Text tone="muted" numberOfLines={1} style={styles.itemText}>
              {item.text}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 2 },
  item: { flexDirection: 'row', gap: 6 },
  marker: { minWidth: 16, fontSize: 14 },
  itemText: { flex: 1 },
});
