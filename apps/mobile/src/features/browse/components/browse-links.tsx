import { automaticViews } from '@recto/core';
import { Chip, Text, useTheme } from '@recto/ui';
import { useRouter, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { viewTitleKeys } from '../../../shared/views/view-title-keys';

/** "More" under Spaces: the Inbox, every collection as a tree, automatic views and Trash. */
export function BrowseLinks() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const places: { label: string; href: Href; testID: string }[] = [
    { label: t('collections.inbox'), href: '/inbox', testID: 'browse-inbox' },
    { label: t('collections.title'), href: '/collections', testID: 'browse-collections' },
    { label: t('preferences.title'), href: '/preferences', testID: 'browse-preferences' },
    { label: t('trash.title'), href: '/trash', testID: 'browse-trash' },
  ];
  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('spaces.more')}
      </Text>
      <View>
        {places.map((place) => (
          <Pressable
            key={place.testID}
            testID={place.testID}
            accessibilityRole="link"
            onPress={() => {
              router.push(place.href);
            }}
            style={[styles.link, { borderBottomColor: colors.border }]}
          >
            <Text>{place.label}</Text>
          </Pressable>
        ))}
      </View>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('views.title')}
      </Text>
      <View style={styles.chips}>
        {automaticViews.map((view) => (
          <Chip
            key={view}
            label={t(viewTitleKeys[view])}
            onPress={() => {
              router.push({ pathname: '/views/[view]', params: { view } });
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  link: { minHeight: 48, justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
