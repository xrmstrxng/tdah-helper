import Ionicons from '@expo/vector-icons/Ionicons';
import { Logo, Text, useTheme } from '@recto/ui';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

interface AppHeaderProps {
  isSearching: boolean;
  onToggleSearch: () => void;
}

/**
 * The header above every tab on a phone (ADR 0039, amended the same day to cover every tab):
 * the logo symbol at the left (the r alone; the wordmark was too much for the maintainer),
 * the motto in the middle with its "rec" in wine, and a magnifier at the right that opens the
 * search pane under it. A hairline separates it from the tab's content.
 */
export function AppHeader({ isSearching, onToggleSearch }: AppHeaderProps) {
  const { t } = useTranslation();
  const { colors, reduceMotion } = useTheme();
  // The magnifier turns a quarter and fades into the X (and back).
  const turn = useSharedValue(isSearching ? 1 : 0);
  useEffect(() => {
    turn.set(
      reduceMotion ? (isSearching ? 1 : 0) : withTiming(isSearching ? 1 : 0, { duration: 200 }),
    );
  }, [isSearching, reduceMotion, turn]);
  const searchStyle = useAnimatedStyle(() => ({
    opacity: 1 - turn.get(),
    transform: [{ rotate: `${String(turn.get() * 90)}deg` }],
  }));
  const closeStyle = useAnimatedStyle(() => ({
    opacity: turn.get(),
    transform: [{ rotate: `${String((turn.get() - 1) * 90)}deg` }],
  }));
  // The motto is brand copy, the same in every language; "rec" is the product's syllable.
  const pieces = t('home.tagline').split(/(rec)/i);
  return (
    <View testID="home-header" style={[styles.header, { borderBottomColor: colors.border }]}>
      <Logo size={26} variant="symbol" blink />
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
        <Animated.View style={[styles.iconLayer, searchStyle]}>
          <Ionicons name="search" size={22} color={colors.text} />
        </Animated.View>
        <Animated.View style={[styles.iconLayer, closeStyle]}>
          <Ionicons name="close" size={24} color={colors.text} />
        </Animated.View>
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
  iconLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
});
