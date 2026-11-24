import { useTheme } from '@recto/ui';
import { View } from 'react-native';
import { ComfortCards } from '../src/features/comfort/components/comfort-cards';

/** Hard day mode: the comfort collections as cards (notes and collections rule 23). */
export default function ComfortRoute() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ComfortCards />
    </View>
  );
}
