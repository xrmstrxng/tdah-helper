import { useTheme } from '@recto/ui';
import { ScrollView, StyleSheet } from 'react-native';
import { useTabBarInset } from '../../../shared/navigation/tab-bar-inset';
import { useSearch } from '../hooks/use-search';
import { SearchField } from './search-field';
import { SearchResults } from './search-results';

/**
 * The search pane the header's magnifier opens, over whatever tab is showing: the box with
 * the keyboard up, then the matching notes. Closing it (unmounting) forgets the query.
 */
export function SearchPane() {
  const { colors } = useTheme();
  const tabBarInset = useTabBarInset();
  const search = useSearch();
  return (
    <ScrollView
      testID="search-pane"
      style={[styles.pane, { backgroundColor: colors.bg }]}
      contentContainerStyle={[styles.content, { paddingBottom: 32 + tabBarInset }]}
      keyboardShouldPersistTaps="handled"
      // iOS: the list makes room for the keyboard, so a typed date stays in view.
      automaticallyAdjustKeyboardInsets
    >
      <SearchField query={search.query} onChangeQuery={search.setQuery} autoFocus />
      {search.hasQuery ? <SearchResults results={search.results} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pane: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 12,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
});
