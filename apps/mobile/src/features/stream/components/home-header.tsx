import Ionicons from '@expo/vector-icons/Ionicons';
import { Logo, Text, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

interface HomeHeaderProps {
  isSearching: boolean;
  onToggleSearch: () => void;
}

/**
 * Home's header (ADR 0039): the logo symbol at the left (the r alone; the wordmark was too much
 * for the maintainer), the motto in the middle with its "rec" in wine, and a magnifier at the
 * right that opens the search bar under it. A hairline separates it from the stream.
 */
export function HomeHeader({ isSearching, onToggleSearch }: HomeHeaderProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  // The motto is brand copy, the same in every language; "rec" is the product's syllable.
  const pieces = t('home.tagline').split(/(rec)/i);
  return (
    <View testID="home-header" style={[styles.header, { borderBottomColor: colors.border }]}>
      <Logo size={26} variant="symbol" />
      <Text variant="caption" tone="muted" numberOfLines={1} style={styles.tagline}>
        {pieces.map((piece, index) =>
          index % 2 === 1 ? (
            <Text key={String(index)} variant="caption" tone="late" font="bodyStrong">
              {piece}
            </Text>
          ) : (
            piece
          ),
        )}
      </Text>
      <Pressable
        testID="home-search"
        accessibilityRole="button"
        accessibilityLabel={isSearching ? t('home.searchClose') : t('home.searchOpen')}
        accessibilityState={{ expanded: isSearching }}
        onPress={onToggleSearch}
        hitSlop={8}
        style={({ pressed }) => [styles.icon, pressed && styles.pressed]}
      >
        <Ionicons name={isSearching ? 'close' : 'search'} size={22} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tagline: { flex: 1, textAlign: 'center' },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});
