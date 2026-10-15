import { Text, radius, useTheme } from '@echodump/ui';
import { Pressable, StyleSheet } from 'react-native';

interface CollectionRowProps {
  name: string;
  /** 0 for a top level collection; each level indents the row. */
  depth: number;
  onPress: () => void;
}

const INDENT_PER_LEVEL = 20;

export function CollectionRow({ name, depth, onPress }: CollectionRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          marginLeft: depth * INDENT_PER_LEVEL,
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        pressed && styles.pressed,
      ]}
    >
      <Text font="bodyStrong" numberOfLines={1}>
        {name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: radius.control,
    borderWidth: 1,
  },
  pressed: { opacity: 0.85 },
});
