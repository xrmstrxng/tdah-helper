import { Text, useTheme } from '@recto/ui';
import { Pressable, StyleSheet, View } from 'react-native';

interface SpaceRowProps {
  name: string;
  /** What is inside, in plain words. */
  detail: string;
  count: number;
  testID?: string;
  onPress: () => void;
}

/** A space: its name and what is inside on the left, a big serif count on the right. */
export function SpaceRow({ name, detail, count, testID, onPress }: SpaceRowProps) {
  const { colors, fonts } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="link"
      accessibilityLabel={`${name}, ${String(count)}`}
      onPress={onPress}
      style={[styles.row, { borderBottomColor: colors.border }]}
    >
      <View style={styles.text}>
        <Text variant="title" font="bodyStrong" numberOfLines={1}>
          {name}
        </Text>
        {detail ? (
          <Text tone="muted" variant="caption" numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
      </View>
      <Text style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 32 }}>
        {String(count)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { flex: 1, gap: 4 },
});
