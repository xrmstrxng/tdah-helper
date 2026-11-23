import { TextField } from '@recto/ui';
import { useTranslation } from 'react-i18next';

interface SearchFieldProps {
  query: string;
  onChangeQuery: (query: string) => void;
}

/** The search box on Recaps: typing swaps the recaps for the matching notes. */
export function SearchField({ query, onChangeQuery }: SearchFieldProps) {
  const { t } = useTranslation();
  return (
    <TextField
      testID="search-query"
      label={t('search.label')}
      value={query}
      onChangeText={onChangeQuery}
      autoCorrect={false}
      returnKeyType="search"
    />
  );
}
