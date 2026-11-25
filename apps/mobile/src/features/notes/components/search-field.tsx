import Ionicons from '@expo/vector-icons/Ionicons';
import { TextField, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';

interface SearchFieldProps {
  query: string;
  onChangeQuery: (query: string) => void;
}

/** The search box under Home's header: typing swaps the stream for the matching notes. */
export function SearchField({ query, onChangeQuery }: SearchFieldProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <TextField
      testID="search-query"
      label={t('search.label')}
      labelHidden
      placeholder={t('search.label')}
      leading={<Ionicons name="search" size={18} color={colors.muted} />}
      value={query}
      onChangeText={onChangeQuery}
      autoCorrect={false}
      returnKeyType="search"
    />
  );
}
