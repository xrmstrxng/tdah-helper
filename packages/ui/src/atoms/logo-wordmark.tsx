import { StyleSheet, Text as NativeText, View } from 'react-native';
import { useTheme } from '../theme/theme-provider';

/** "rec.to" with a round accent dot sitting on the baseline. */
export function LogoWordmark({ fontSize }: { fontSize: number }) {
  const { colors, fonts } = useTheme();
  const textStyle = {
    fontFamily: fonts.title,
    fontSize,
    lineHeight: fontSize * 1.1,
    letterSpacing: fontSize * -0.05,
    color: colors.text,
  };
  const dot = fontSize * 0.2;
  return (
    <View style={styles.row} importantForAccessibility="no-hide-descendants">
      <NativeText style={textStyle} allowFontScaling={false}>
        rec
      </NativeText>
      <View
        style={{
          width: dot,
          height: dot,
          borderRadius: dot / 2,
          backgroundColor: colors.now,
          // Optically equal gaps to "c" and "t"; "t" sits a little tighter.
          marginBottom: fontSize * 0.24,
          marginLeft: fontSize * 0.06,
          marginRight: fontSize * 0.03,
        }}
      />
      <NativeText style={textStyle} allowFontScaling={false}>
        to
      </NativeText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
});
