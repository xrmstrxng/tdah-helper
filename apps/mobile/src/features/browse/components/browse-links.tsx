import { Button } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

// Today, collections, people and search join here in Phases 3 and 4.
export function BrowseLinks() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <View style={styles.links}>
      <Button
        label={t('collections.inbox')}
        testID="browse-inbox"
        variant="secondary"
        onPress={() => {
          router.push('/inbox');
        }}
      />
      <Button
        label={t('collections.title')}
        testID="browse-collections"
        variant="secondary"
        onPress={() => {
          router.push('/collections');
        }}
      />
      <Button
        label={t('people.title')}
        testID="browse-people"
        variant="secondary"
        onPress={() => {
          router.push('/people');
        }}
      />
      <Button
        label={t('trash.title')}
        variant="secondary"
        onPress={() => {
          router.push('/trash');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  links: { gap: 12, padding: 24, maxWidth: 480, width: '100%', alignSelf: 'center' },
});
