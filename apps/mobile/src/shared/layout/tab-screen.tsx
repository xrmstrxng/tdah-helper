import { useTheme } from '@recto/ui';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

/**
 * Frame of a tab. The status bar is cleared by the tabs layout (the phone header sits under
 * it), so the screen itself starts right below the header, with its title first.
 */
export function TabScreen({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={[styles.screen, { backgroundColor: colors.bg }]}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
