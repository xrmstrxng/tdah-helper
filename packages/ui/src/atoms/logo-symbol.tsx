import { View } from 'react-native';
import { useTheme } from '../theme/theme-provider';

/** The straight r and its dot, drawn on the logo's 100 unit grid. */
export function LogoSymbol({ size }: { size: number }) {
  const { colors } = useTheme();
  const unit = size / 100;
  const box = (x: number, y: number, width: number, height: number) => ({
    position: 'absolute' as const,
    left: x * unit,
    top: y * unit,
    width: width * unit,
    height: height * unit,
  });
  return (
    <View style={{ width: size, height: size }}>
      <View style={[box(9, 15, 20, 70), { backgroundColor: colors.text }]} />
      <View style={[box(9, 15, 46, 20), { backgroundColor: colors.text }]} />
      <View
        style={[box(65, 59, 26, 26), { backgroundColor: colors.record, borderRadius: 13 * unit }]}
      />
    </View>
  );
}
