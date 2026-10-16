import { automaticViews } from '@echodump/core';
import { Button, Chip, Text } from '@echodump/ui';
import { useRouter, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { viewTitleKeys } from '../../../shared/views/view-title-keys';

export function BrowseLinks() {
  const { t } = useTranslation();
  const router = useRouter();
  const places: { label: string; href: Href; testID: string }[] = [
    { label: t('today.title'), href: '/today', testID: 'browse-today' },
    { label: t('search.title'), href: '/search', testID: 'browse-search' },
    { label: t('collections.inbox'), href: '/inbox', testID: 'browse-inbox' },
    { label: t('collections.title'), href: '/collections', testID: 'browse-collections' },
    { label: t('people.title'), href: '/people', testID: 'browse-people' },
  ];
  return (
    <View style={styles.links}>
      {places.map((place) => (
        <Button
          key={place.testID}
          label={place.label}
          testID={place.testID}
          variant="secondary"
          onPress={() => {
            router.push(place.href);
          }}
        />
      ))}
      <Text font="bodyStrong">{t('views.title')}</Text>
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
      <Button
        label={t('trash.title')}
        variant="quiet"
        onPress={() => {
          router.push('/trash');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  links: { gap: 12, padding: 24, maxWidth: 480, width: '100%', alignSelf: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
