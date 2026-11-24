import { Text, radius, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useComfortCards } from '../hooks/use-comfort-cards';

const CARD_GAP = 12;

/** One calm card at a time, swiped sideways; tapping opens the note (rule 23). */
export function ComfortCards() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const comfort = useComfortCards();
  const cardWidth = Math.min(width, 640) - 48;

  if (comfort.isLoading) return null;
  if (comfort.cards.length === 0) {
    return (
      <View style={styles.empty}>
        <Text variant="title" accessibilityRole="header">
          {t('comfort.title')}
        </Text>
        <Text tone="muted">{t('comfort.empty')}</Text>
      </View>
    );
  }
  return (
    <View style={styles.screen}>
      <Text tone="muted" style={styles.intro}>
        {t('comfort.intro')}
      </Text>
      <ScrollView
        horizontal
        snapToInterval={cardWidth + CARD_GAP}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.track}
      >
        {comfort.cards.map((card) => (
          <Pressable
            key={card.id}
            testID="comfort-card"
            accessibilityRole="link"
            onPress={() => {
              router.push({ pathname: '/notes/[id]', params: { id: card.id } });
            }}
            style={[
              styles.card,
              { width: cardWidth, backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {card.collection_name ? (
              <Text variant="label" tone="muted">
                {card.collection_name}
              </Text>
            ) : null}
            {card.title ? (
              <Text variant="title" numberOfLines={3}>
                {card.title}
              </Text>
            ) : null}
            <Text numberOfLines={12}>{card.content ?? ''}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingVertical: 24, gap: 16 },
  intro: { paddingHorizontal: 24 },
  track: { paddingHorizontal: 24, gap: CARD_GAP },
  card: {
    minHeight: 280,
    padding: 24,
    gap: 12,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
  },
  empty: { padding: 24, gap: 12 },
});
