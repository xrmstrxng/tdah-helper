import { useTheme } from '@recto/ui';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebSidebar } from './web-sidebar';

interface WebShellProps {
  /** The right rail, composed by the route. */
  rail: ReactNode;
  children: ReactNode;
}

/**
 * The wide web frame, like a social app's: the sidebar, a middle column where every screen
 * lives, the right rail; the three centered together. The column caps the screens at a
 * readable width instead of letting a sheet or a note spread across the window.
 */
export function WebShell({ rail, children }: WebShellProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: colors.bg }]}>
      <WebSidebar />
      <View style={[styles.column, { borderRightColor: colors.border }]}>{children}</View>
      {rail}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', justifyContent: 'center' },
  column: { flex: 1, maxWidth: 700, borderRightWidth: StyleSheet.hairlineWidth },
});
