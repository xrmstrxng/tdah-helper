import { Button, Text } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSpaces } from '../hooks/use-spaces';
import { SpaceRow } from './space-row';

/** Spaces: People, Pets and Places, then every top-level collection, and "+ New space". */
export function SpacesList() {
  const { t } = useTranslation();
  const router = useRouter();
  const spaces = useSpaces();
  return (
    <View style={styles.list}>
      <View style={styles.heading}>
        <Text variant="display" accessibilityRole="header">
          {t('spaces.title')}
        </Text>
        <Text tone="muted">{t('spaces.subtitle')}</Text>
      </View>
      <View>
        {spaces.profiles.map((space) => (
          <SpaceRow
            key={space.model}
            testID={`space-${space.model}`}
            name={t(`spaces.model.${space.model}`)}
            detail={space.names.join(', ')}
            count={space.names.length}
            onPress={() => {
              router.push({ pathname: '/people', params: { model: space.model } });
            }}
          />
        ))}
        {spaces.collections.map((space) => (
          <SpaceRow
            key={space.id}
            name={space.name}
            detail={space.detail}
            count={space.noteCount}
            onPress={() => {
              router.push({ pathname: '/collections/[id]', params: { id: space.id } });
            }}
          />
        ))}
      </View>
      <Button
        testID="collections-new"
        label={t('spaces.newSpace')}
        variant="quiet"
        style={styles.newSpace}
        onPress={() => {
          router.push('/collections/new');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 16 },
  heading: { gap: 6 },
  newSpace: { alignSelf: 'flex-start' },
});
