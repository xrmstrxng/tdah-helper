import { Text, TextField, useTheme } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet } from 'react-native';
import { useSearch } from '../hooks/use-search';
import { NoteListItem } from './note-list-item';

/** Works offline: finds "aniversário" from "aniversario", and with a typo. */
export function SearchScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const search = useSearch();
  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      data={search.results}
      keyExtractor={(note) => note.id}
      ListHeaderComponent={
        <TextField
          testID="search-query"
          label={t('search.label')}
          value={search.query}
          onChangeText={search.setQuery}
          autoFocus
          autoCorrect={false}
          returnKeyType="search"
        />
      }
      ListEmptyComponent={
        search.hasQuery ? (
          <Text tone="muted" style={styles.empty}>
            {t('search.noResults')}
          </Text>
        ) : null
      }
      renderItem={({ item }) => (
        <NoteListItem
          note={item}
          onOpen={() => {
            router.push({ pathname: '/notes/[id]', params: { id: item.id } });
          }}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10, maxWidth: 640, width: '100%', alignSelf: 'center' },
  empty: { paddingVertical: 24, textAlign: 'center' },
});
