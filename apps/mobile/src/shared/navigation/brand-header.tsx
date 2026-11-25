import { Logo } from '@recto/ui';
import { StyleSheet, View } from 'react-native';

/** The logo and the name at the top of Home (maintainer, 2026-11-25). */
export function BrandHeader() {
  return (
    <View testID="home-header" style={styles.header}>
      <Logo size={26} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 32 },
});
